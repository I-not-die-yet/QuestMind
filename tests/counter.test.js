import test from 'node:test'
import assert from 'node:assert/strict'
import {breakdown,digit} from '../adventure/counter.js'
import {checkTotal} from '../src/maths.js'
import {decision} from '../adventure/casebook.js'

test('Lunch uses today’s menu, even when the two percentages match',()=>{
  const order={id:'cafe',base:100,rise:20,cut:20}
  assert.deepEqual(breakdown(order),{now:120,change:24,total:96,oldSaving:20,exact:true})
  assert.ok(checkTotal(order,'100'))
  assert.equal(checkTotal(order,'96.00'),'')
})
test('An imported receipt sends the refund to the overcharged guest',()=>{
  const order={id:'cafe',mode:'receipts',page:1,base:160,rise:25,cut:10}
  const {options,index}=decision(order)
  assert.equal(options[index][1],'$184')
  assert.equal(breakdown(order).total,180)
})
test('Use the unrounded result for fractional cents and support a free lunch',()=>{
  const order={id:'cafe',base:1.02,rise:10,cut:30}
  assert.equal(breakdown(order).exact,false)
  assert.equal(checkTotal(order,'0.79'),'')
  assert.equal(checkTotal({...order,cut:100},'0'),'')
})
test('Till accepts a decimal point once, supports corrections and caps precision',()=>{
  const enter=text=>[...text].reduce(digit,'')
  assert.equal(enter('.2.375'),'0.23')
  assert.equal(enter('0009.60'),'9.60')
  assert.equal(enter('2000000.00'),'2000000.00')
  assert.equal(digit('120','back'),'12')
  assert.equal(digit('12.07','clear'),'')
  assert.equal(digit('1','-'),'1')
})
