// Live capture is opt-in. Replay calls the same importer with recorded service replies.
import {prepareAdventure} from '../adventure/import-cases.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import notes from './notes.json' with {type:'json'}

const [mode,source]=process.argv.slice(2)
const root='http://127.0.0.1:4179'
const live=mode==='--live'
if(live) assert(['D','H','N','all'].includes(source),'Choose D, H, N or all')
else assert(mode==='--replay'&&source,'Use --replay FILE or --live D|H|N|all')
const records=live?[]:readFileSync(source,'utf8').trim().split('\n').map(s=>JSON.parse(s))
const inputs=live?notes.filter(t=>source==='all'||t.id.startsWith(source)):records.map(r=>notes.find(t=>t.id===r.id))
const digest=s=>createHash('sha256').update(s).digest('hex')

async function trial(t,arm,previous){
  const calls=[],errors=[]
  const post=async (path,params,role)=>{
    const body=JSON.stringify(params)
    const entry={role,request:digest(body)}
    const old=previous?.calls[calls.length]
    calls.push(entry)
    if(live){
      try{
        const res=await fetch(root+path,{method:'POST',headers:{origin:root,'content-type':'application/json'},
          body,signal:AbortSignal.timeout(path==='/rank'?2950:15000)})
        entry.status=res.status
        entry.reply=await res.text()
      }catch(e){entry.status=0;entry.error=e.name}
    }else{
      if(!old||old.request!==entry.request||old.role!==role){
        errors.push('Unmatched request '+role)
        throw Error('Unexpected request')
      }
      Object.assign(entry,old)
    }
    if(entry.status!==200)throw Error('Unavailable')
    return path==='/rank'?JSON.parse(entry.reply):entry.reply
  }
  const ask=(role,task='missions')=>prompt=>post('/ask',{prompt,task},role)
  let stage
  const opts={storyCases:true,onStage:s=>{stage=s}}
  if(arm!=='A')opts.askRoute=ask('route')
  if(arm==='C')Object.assign(opts,{
    ask:ask('maths','plan'),askField:ask('field','field'),askMission:ask('mission'),
    askStory:prompt=>ask(stage)(prompt),
    rank:(queries,passages)=>post('/rank',{queries,passages},'rank')
  })
  const input=t.lines.join('\n')
  const {missions,warnings}=await prepareAdventure([input],opts)
  assert.deepEqual(errors,[])
  const row={id:t.id,arm,input:digest(input),calls,missions,warnings}
  if(previous)assert.deepEqual(JSON.parse(JSON.stringify(row)),previous)
  console.log(JSON.stringify(row))
}

let server
try{
  if(live){
    server=spawn(process.execPath,['server.mjs','--play'],{cwd:new URL('../',import.meta.url),stdio:['ignore','pipe','inherit']})
    const ready=await Promise.race([once(server.stdout,'data'),once(server,'exit')])
    assert.match(String(ready[0]),/QuestMind is ready/)
    assert.equal(await (await fetch(root+'/ready')).text(),'fm')
  }
  if(live){
    for(const t of inputs)for(const arm of ['A','B','C'])await trial(t,arm)
  }else for(const [i,r] of records.entries())await trial(inputs[i],r.arm,r)
}finally{
  if(server&&server.exitCode===null)server.kill()
}
