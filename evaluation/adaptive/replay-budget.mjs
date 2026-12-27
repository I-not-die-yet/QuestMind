// Offline replay of the recorded local replies, not a fresh model evaluation.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {prepareAdventure} from '../../adventure/import-cases.js'
import {practiceReport} from '../../adventure/quest-engine.js'

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const input=read('../../play/Budgeting.txt').trim()
const {trace,selected,follow}=JSON.parse(read('budget-v3.json'))
let index=0
const seen=[]
const ask=prompt=>{
  const entry=trace[index++]
  seen.push(prompt)
  return entry?.reply
}
const load=async options=>{
  const {missions}=await prepareAdventure([input],{storyCases:true,...options})
  assert.equal(missions.length,1)
  assert.equal(missions[0].mode,'wire')
  return missions[0]
}
const local=await load({})
const first=await load({askStory:ask,askRoute:ask})
const initialCalls=index
assert.equal(initialCalls,2)
assert.equal(first.items.find(r=>r.label==='Borrowing').origin,'excerpt')
assert.deepEqual(seen,trace.slice(0,initialCalls).map(r=>r.prompt))
index=0
seen.length=0
const revised=await load({askStory:ask,askRoute:ask,askRevision:ask})
assert.equal(index,initialCalls+2)
assert.ok(revised.items.every(row=>row.origin==='generated'))
assert.equal(revised.items.find(r=>r.label==='Borrowing').report,trace[2].reply.trim())
assert.deepEqual(revised.items.map(r=>r.report),selected)
const beforePractice=index
const facts=m=>m.items.map(({label,target,quote,page})=>({label,target,quote,page}))
assert.deepEqual(facts(revised),facts(local))
assert.deepEqual(revised.solution,local.solution)
assert.deepEqual(revised.items.map(r=>r.quote),input.split(/\r?\n/))
for(const row of first.items.filter(r=>r.origin==='generated')){
  assert.equal(revised.items.find(r=>r.label===row.label).report,row.report)
}
const get=label=>revised.items.find(r=>r.label===label)
const saved=structuredClone(revised)
const next=await practiceReport(revised,get('Saving').id,get('Borrowing').id,ask)
assert.equal(index,trace.length)
assert.equal(index,beforePractice+2)
assert.equal(next,trace[beforePractice].reply.trim())
assert.ok(trace.every(r=>r.status===200))
assert.deepEqual(seen,trace.map(r=>r.prompt))
assert.equal(next,follow)
assert.notEqual(next,get('Saving').report)
assert.deepEqual(revised,saved)
console.log('Matched',index,'recorded prompts. Source evidence and the answer key stayed unchanged.')
console.log('First pass:',first.items.map(row=>row.origin))
console.log('After repair:',revised.items.map(row=>row.origin))
console.log('Saving clue:',get('Saving').report)
console.log('After confusing it with Borrowing:',next??'Use source review')
