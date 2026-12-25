import test from 'node:test'
import assert from 'node:assert/strict'
import {readCents,checkTotal} from '../src/maths.js'
import {understand} from '../src/learning.js'
import {recap,coaching,workedStep,facts} from '../adventure/study.js'
import {scraps,missing,complete} from '../adventure/scraps.js'

const cafe={id:'cafe',base:160,rise:25,cut:10}
const market={id:'market',base:60,cut:15,rise:0}
const bank={id:'bank',base:400,rise:5,cut:0}

test('A return reminder only draws on the current step, including legacy and replay saves',()=>{
  for(let receipt=0;receipt<complete;receipt++){
    const message=recap(cafe,{cafe:2,receipt},['cafe'])
    assert.match(message,new RegExp(missing(receipt).length===1?'One receipt piece':missing(receipt).length+' receipt pieces'))
    for(const item of scraps)assert.ok(!message.includes(item.value(cafe)))
  }
  assert.match(recap(cafe,{cafe:2},[]),/repair/)
  assert.equal(recap(cafe,{cafe:2},[]),recap(cafe,{cafe:2,receipt:complete},[]))
  assert.match(recap(cafe,{cafe:3},[]),/10% off \$200/)
  assert.match(recap(market,{},['cafe']),/Café.*Pip/)
  assert.match(recap(market,{market:1},[]),/\$60/)
  assert.match(recap(bank,{bank:2},[]),/\$400.*5%/)
  assert.equal(recap(undefined,{},['cafe','market','bank']),'')
})

test('Focus sheet reflects the active example, without inserting a final answer',()=>{
  assert.deepEqual(facts(cafe).map(x=>x[1]),['$160','+25%','−10%'])
  assert.deepEqual(facts(cafe,true).map(x=>x[1]),['$160','$200','−$20'])
  assert.deepEqual(facts(bank).map(x=>x[1]),['$400','+5%','2 years'])
  assert.deepEqual(facts(market).map(x=>x[1]),['$60','−15%'])
  for(const [m,sum,total] of [[cafe,'$200 − $20','180'],[bank,'$420 + $21','441'],[market,'$60 − $9','51']]){
    assert.ok(workedStep(m).includes(sum))
    assert.ok(!workedStep(m).includes('$'+total))
    assert.equal(checkTotal(m,total),'')
  }
})

test('Coach adapts to a confirmed choice or uncertainty without treating raw model output as a hint',async()=>{
  for(const [m,correct] of [[cafe,'current'],[market,'original'],[bank,'current']]){
    assert.match(coaching(m,'unclear'),/\?$/)
    assert.match(coaching(m,correct),/right/)
    assert.doesNotMatch(coaching(m,correct==='current'?'original':'current'),/right/)
  }
  const bad=await understand('Use the original $160',cafe,async()=>'<script>unknown()</script>')
  assert.equal(bad.engine,'local')
  assert.equal(bad.rule,'original')
  assert.match(coaching(cafe,bad.rule),/after the 25% rise/)
  const good=await understand('Use the new price of 200',cafe,async()=>'CURRENT')
  assert.equal(good.engine,'model')
  assert.match(coaching(cafe,good.rule),/10% of \$200/)
})

test('Cash input and helper maths handle decimal rounding and distinguish bad formatting',()=>{
  assert.equal(readCents('HK$ 1,234.50'),123450)
  assert.equal(readCents('0'),0)
  for(const text of ['0..0','-$3','1,00','12.995','abc'])assert.equal(readCents(text),null)
  const item={...cafe,base:10.14}
  assert.match(workedStep(item),/10.14 × 1.25 × 0.9.*Round/)
  assert.equal(checkTotal(item,'11.41'),'')
})
