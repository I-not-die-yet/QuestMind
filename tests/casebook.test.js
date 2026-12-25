import assert from 'node:assert/strict'
import test from 'node:test'
import {checkedCases,prepareCases,decision,assignment} from '../adventure/casebook.js'
import {discovery,nextPractice} from '../adventure/chapter.js'
import {destination} from '../adventure/guide.js'
import {recap} from '../adventure/study.js'
import {stock} from '../adventure/places.js'

const notes=['A $160 gift box goes up by 25%, then gets a 10% discount.','A $60 bag is 15% off.','Deposit $400 at 5% compound interest for 2 years.']
const till=['Paid $60 after a 25% discount.']

test('note import produces three distinguishable actions with verified amounts',async()=>{
  const {missions}=await prepareCases(notes)
  assert.deepEqual(missions.map(m=>m.verifiedAnswer),[180,51,441])
  assert.deepEqual(missions.map(m=>m.mode),['receipts','sale','ledger'])
  assert.deepEqual(missions.map(m=>decision(m).options[decision(m).index][1]),['$184','$9','$441'])
  assert.ok(missions.every(m=>m.quote===notes[m.page-1]&&m.engine==='local'))
  const {missions:[half]}=await prepareCases(['A $100 bag is 50% off.'])
  const {options}=decision(half)
  assert.notEqual(options[0][1],options[1][1])
})

test('marked prices in a shopping sentence stay distinct from paid amounts',async()=>{
  for(const line of ['A customer pays for an item marked $75 with a 20% discount.',
    'A customer paid for a bag originally priced at $75 with a 20% discount.']){
    const {missions:[m]}=await prepareCases([line])
    assert.equal(m?.mode,'sale',line)
    assert.equal(m.verifiedAnswer,60)
    assert.equal(m.quote,line)
  }
  const {missions:[receipt]}=await prepareCases(['A customer paid $75 after a 20% discount.'])
  assert.equal(receipt.mode,'reverse')
  assert.equal(receipt.verifiedAnswer,93.75)
})

test('inverse receipt stays a mystery through navigation, journal and dialogue',async()=>{
  const {missions:[m]}=await prepareCases(till)
  assert.equal(m.verifiedAnswer,80)
  assert.equal(stock(m).filter(s=>s.match).length,1)
  for(const line of [assignment(m),destination(m,1,undefined,true).task,recap(m,{market:1},[])]){
    assert.match(line,/60/)
    assert.doesNotMatch(line,/\$80/)
  }
  assert.equal(discovery(m).trail,'$60 ÷ 75% = $80')
  const extra=nextPractice(m)
  assert.equal(extra.mode,'reverse')
  assert.notEqual(extra.base,m.base)
  assert.equal(Math.round(extra.base*(100-extra.cut)),Math.round(extra.paid*100))
  const chinese=await prepareCases(['打八折後實付80元。'])
  assert.equal(chinese.missions[0].verifiedAnswer,100)
})

test('the client rejects stale citations, altered answers, mixed actions and ambiguous tags',async()=>{
  const {missions:[m]}=await prepareCases(till)
  for(const patch of [{quote:'other'},{page:2},{mode:'ledger'},{cut:100},{verifiedAnswer:0},{paid:100},{base:120,verifiedAnswer:120,cut:50}]){
    assert.equal(checkedCases({missions:[{...m,...patch}]},till).missions.length,0)
  }
  const order=checkedCases({missions:[{...m,title:'<svg>',hook:'Pay $80',practice:[m]},m]},till)
  assert.equal(order.missions.length,1)
  assert.equal(order.missions[0].title,'')
  assert.equal(order.missions[0].hook,'')
  assert.equal(order.missions[0].practice,undefined)
})

test('invalid model and rank responses leave a local trail and no fictional source',async()=>{
  const pages=['A $50 bag is 10% off.','A $70 bag is 20% off.']
  const result=await prepareCases(pages,{ask:async()=>'invalid',rank:async()=>[[NaN]]})
  assert.equal(result.missions[0].retrieval,'lexical')
  assert.equal(result.missions[0].engine,'local')
  assert.equal(result.missions[0].practice[0].page,2)
  assert.equal((await prepareCases(['Paid $60 after a 100% discount.'])).missions.length,0)
  assert.equal((await prepareCases(['Biology chapter'])).missions.length,0)
})

test('model selection and rank provenance remain independent and preserve page numbers',async()=>{
  const pages=['A $50 bag is 10% off.','A $70 bag is 20% off.']
  const {missions:[m]}=await prepareCases(pages,{
    rank:async queries=>queries.map(()=>[0,1]),
    ask:async()=>JSON.stringify([{evidence:1,mode:'sale',story:'sale',misconception:'saving_vs_total'}])
  })
  assert.equal(m.page,2)
  assert.equal(m.engine,'model')
  assert.equal(m.retrieval,'hybrid')
  assert.equal(m.practice[0].page,1)
  assert.equal(m.verifiedAnswer,56)
})
