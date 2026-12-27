// Live capture is opt-in. Replay calls the same importer with recorded service replies.
import {prepareAdventure} from '../../adventure/import-cases.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
// Load V2 first. Re-import only the importer and engine with V1's checked bytes.
const {restore}=await import('./v1.mjs')
const {prepareAdventure:previousImporter}=await import('../../adventure/import-cases.js?v1')
restore()
assert.notEqual(previousImporter,prepareAdventure)

const [mode,split,file]=process.argv.slice(2)
const archived=process.execArgv.some(v=>v.endsWith('/v2.mjs'))
assert.equal(archived,split!=='new','Load the V2 hook for the paired experiments only')
const root='http://127.0.0.1:4179'
const live=mode==='--live'
assert(live||mode==='--replay'&&file,'Use --live SPLIT or --replay SPLIT FILE')
assert(['development','independent','new'].includes(split))
const fresh=split==='new'
const independent=split==='independent'
const notes=JSON.parse(readFileSync(new URL(fresh?'new-notes.json':independent?'independent-notes.json':'../notes.json',import.meta.url)))
assert.equal(notes.length,independent||fresh?12:14)
for(const [i,t] of notes.entries()){
  assert.equal(t.lines.length,3)
  assert(t.lines.every(line=>typeof line==='string'&&line.length<=200&&!/[\r\n]/.test(line)))
  if(independent){
    assert.equal(t.id,'I'+String(i+1).padStart(2,'0'))
    assert.equal(t.expected,i<8?'wire':i<10?'match':'audit')
  }
}
const records=live?[]:readFileSync(file,'utf8').trim().split('\n').map(s=>JSON.parse(s))
if(!live)assert.equal(records.length,notes.length*3)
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
  if(arm!=='offline')Object.assign(opts,{
    askRoute:ask('route'),
    ask:ask('maths','plan'),askField:ask('field','field'),askMission:ask('mission'),
    askStory:prompt=>ask(stage)(prompt),
    rank:(queries,passages)=>post('/rank',{queries,passages},'rank')
  })
  const input=t.lines.join('\n')
  const run=arm==='v1'?previousImporter:prepareAdventure
  const start=performance.now()
  const {missions,warnings}=await run([input],opts)
  const ms=live?Math.round((performance.now()-start)*100)/100:previous.ms
  assert(Number.isFinite(ms)&&ms>=0)
  assert.deepEqual(errors,[])
  const row={id:t.id,arm,input:digest(input),ms,calls,missions,warnings}
  if(previous)assert.deepEqual(JSON.parse(JSON.stringify(row)),previous)
  console.log(JSON.stringify(row))
}

let server
try{
  if(live){
    server=spawn(process.execPath,['server.mjs','--play'],{cwd:new URL('../../',import.meta.url),stdio:['ignore','pipe','inherit']})
    const ready=await Promise.race([once(server.stdout,'data'),once(server,'exit')])
    assert.match(String(ready[0]),/QuestMind is ready/)
    assert.equal(await (await fetch(root+'/ready')).text(),'fm')
  }
  let i=0
  for(const [n,t] of notes.entries()){
    const candidate=fresh?'current':'v2'
    for(const arm of n%2?['offline',candidate,'v1']:['offline','v1',candidate]){
      await trial(t,arm,records[i++])
    }
  }
}finally{
  if(server&&server.exitCode===null)server.kill()
}
