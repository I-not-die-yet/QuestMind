// One local pass per glossary. Both AI configurations see the exact same
// initial draft and verifier replies. Never retry the holdout for a better score.
import {readFileSync,writeFileSync,existsSync,appendFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {prepareAdventure} from '../../adventure/import-cases.js'
import {practiceReport} from '../../adventure/quest-engine.js'

const [mode,dir]=process.argv.slice(2)
const live=mode==='--live'
assert(dir&&(live||mode==='--replay'),'Use --live or --replay and a folder of synthetic test notes')
const path=name=>resolve(dir,name)
const digest=s=>createHash('sha256').update(s).digest('hex')
const read=name=>readFileSync(path(name),'utf8')
const notes=JSON.parse(read('notes.json'))
assert.equal(notes.length,12)
for(const [i,t] of notes.entries()){
  assert.equal(t.id,'G'+String(i+1).padStart(2,'0'))
  assert.equal(t.lines.length,3)
  assert(t.lines.every(s=>typeof s==='string'&&s.length<250&&!/[\r\n]/.test(s)))
  assert(t.lines[t.target]&&t.lines[t.confusion]&&t.target!==t.confusion)
}
const root='http://127.0.0.1:4179'
const rows=name=>read(name).trim().split('\n').map(s=>JSON.parse(s))
const old=live?[]:rows('calls.jsonl')
const expected=live?[]:rows('results.jsonl')
if(live){
  for(const file of ['calls.jsonl','results.jsonl'])assert(!existsSync(path(file)),'Refusing to overwrite '+file)
}else{
  assert.equal(old.length,12)
  assert.equal(expected.length,36)
}
async function run(t,record){
  const input=t.lines.join('\n')
  const trace={id:t.id,input:digest(input),calls:[]}
  if(record)assert.equal(trace.input,record.input)
  let cursor,stage,requestError
  const post=async(route,obj,role)=>{
    const body=JSON.stringify(obj)
    const call={role,request:digest(body)}
    const i=cursor++
    const prev=trace.calls[i]??record?.calls[i]
    if(prev){
      if(prev.role!==role||prev.request!==call.request)throw requestError=Error('Request mismatch '+t.id+' '+i)
      trace.calls[i]=prev
    }else if(!live)throw requestError=Error('Unexpected request '+t.id+' '+i)
    else{
      trace.calls.push(call)
      try{
        const res=await fetch(root+route,{method:'POST',headers:{origin:root,'content-type':'application/json'},
          body,signal:AbortSignal.timeout(route==='/rank'?2950:15000)})
        call.status=res.status
        call.reply=await res.text()
      }catch(e){call.status=0;call.error=e.name}
    }
    const saved=trace.calls[i]
    if(saved.status!==200)throw Error('Unavailable')
    return route==='/rank'?JSON.parse(saved.reply):saved.reply
  }
  const ask=(role,task='missions')=>prompt=>post('/ask',{prompt,task},role)
  const results=[]
  let originalCount=0,originalMs=0
  for(const arm of ['offline','original','revised']){
    cursor=0
    const opts={storyCases:true,onStage:value=>{stage=value}}
    if(arm!=='offline')Object.assign(opts,{
      ask:ask('maths','plan'),askField:ask('field','field'),askMission:ask('mission'),
      askRoute:ask('route'),askStory:p=>ask(stage)(p),
      rank:(queries,passages)=>post('/rank',{queries,passages},'rank')
    })
    let extraStart
    if(arm==='revised')opts.askRevision=p=>{
      if(!extraStart)extraStart=performance.now()
      return ask(stage)(p)
    }
    const start=performance.now()
    const {missions}=await prepareAdventure([input],opts)
    const reports=t.lines.map(()=>null)
    let sourceOK=true,followUp=null
    for(const m of missions.filter(m=>m.mode==='wire')){
      const index=r=>t.lines.indexOf(r.quote)
      const pairs=m.items.map(index)
      sourceOK&&=pairs.length===new Set(pairs).size&&m.items.every((r,i)=>
        pairs[i]>=0&&r.page===1&&r.quote.includes(r.label)&&r.quote.includes(r.target)&&r.id===m.solution[i])
      for(const r of m.items)if(index(r)>=0&&r.origin==='generated')reports[index(r)]=r.report
      const row=m.items[pairs.indexOf(t.target)],other=m.items[pairs.indexOf(t.confusion)]
      if(arm==='revised'&&row&&other&&sourceOK){
        extraStart??=performance.now()
        const before=JSON.stringify(m)
        followUp=(await practiceReport(m,row.id,other.id,ask('practice')))??null
        assert.equal(JSON.stringify(m),before)
      }
    }
    if(requestError)throw requestError
    const ms=arm==='revised'?originalMs+(extraStart?performance.now()-extraStart:0):performance.now()-start
    if(arm==='original'){originalCount=cursor;originalMs=ms}
    if(arm==='revised'){
      assert(cursor>=originalCount&&cursor<=originalCount+4)
      assert(trace.calls.slice(originalCount).every(c=>['reviseScene','checkRevision','practice'].includes(c.role)))
      for(const [i,text] of results[1].reports.entries())if(text)assert.equal(reports[i],text)
    }
    const result={id:t.id,arm,reports,followUp,calls:cursor,ms:Math.round(ms*100)/100,sourceOK}
    if(record){
      const prior=expected.shift()
      result.ms=prior.ms
      assert.deepEqual(result,prior)
    }
    results.push(result)
  }
  if(record)assert.deepEqual(trace,record)
  if(live){
    appendFileSync(path('calls.jsonl'),JSON.stringify(trace)+'\n')
    appendFileSync(path('results.jsonl'),results.map(r=>JSON.stringify(r)).join('\n')+'\n')
  }
  console.log(t.id,mode,trace.calls.length,'service requests,',trace.calls.filter(c=>c.status!==200).length,'failed')
}
let server
try{
  if(live){
    server=spawn(process.execPath,['server.mjs','--play'],{cwd:new URL('../../',import.meta.url),stdio:['ignore','pipe','inherit']})
    assert.match(String((await Promise.race([once(server.stdout,'data'),once(server,'exit')]))[0]),/QuestMind is ready/)
    assert.equal(await (await fetch(root+'/ready')).text(),'fm')
  }
  for(const [i,t] of notes.entries())await run(t,old[i])
}finally{if(server&&server.exitCode===null)server.kill()}
