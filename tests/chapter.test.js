import {test} from 'node:test'
import assert from 'node:assert/strict'
import {briefing,discovery,festivalBudget,festivalReady,nextPractice,practiceResult} from '../adventure/chapter.js'

const cafe={id:'cafe',base:100,rise:20,cut:20}
const fruit={id:'market',base:80,rise:0,cut:25}
const bank={id:'bank',base:200,rise:10,cut:0}

test('Milo only names a real discrepancy when the two rates match',()=>{
  assert.match(briefing(cafe),/\$4</)
  assert.match(briefing({...cafe,base:75}),/\$3</)
  assert.doesNotMatch(briefing({...cafe,rise:25,cut:10}),/short|\$4/)
})
test('The notebook follows the exact lesson, not the starter prices',()=>{
  assert.equal(discovery({...cafe,base:160,rise:25,cut:10}).trail,'$160 → $200 → $180')
  assert.equal(discovery(fruit).trail,'$80 → $60')
  assert.equal(discovery(bank).trail,'$200 → $220 → $242')
})
test('The festival requires three distinct cases regardless of replay order',()=>{
  assert.ok(festivalReady(['bank','market','cafe']))
  assert.ok(!festivalReady(['market','market','bank']))
  assert.ok(!festivalReady(['cafe']))
})
test('Budget reconciles the displayed totals to the cent, including shortfalls',()=>{
  assert.equal(festivalBudget([bank,fruit,cafe]).difference,8600)
  assert.equal(festivalBudget([fruit,cafe,{...bank,base:100}]).difference,-3500)
  assert.equal(festivalBudget([fruit,cafe,{...bank,base:100.03}]).difference,-3496)
})
test('A transfer follows personal examples and always uses the original case as reference',()=>{
  const extra={...cafe,base:50}
  const orig={...cafe,practice:[extra]}
  assert.equal(nextPractice(orig),extra)
  assert.notEqual(nextPractice({...orig,turn:1}).base,cafe.base)
  assert.equal(practiceResult({}),'Solved solo')
  for(const key of ['attempts','helpUsed','fromNotes','guided']) assert.equal(practiceResult({[key]:1}),'Reviewed')
})
