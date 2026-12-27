import test from 'node:test'
import assert from 'node:assert/strict'
import {settings,ledger} from '../adventure/machine.js'
import {prepareCases} from '../adventure/casebook.js'
import {cents,money} from '../src/maths.js'

test('Both paths keep the principal and the first payment, only the vault compounds',()=>{
  const {now,first,change,pocket,total,gap,books}=ledger({id:'bank',base:200,rise:10})
  assert.deepEqual([cents(now),first,cents(change),cents(pocket),cents(total),gap],[22000,20,2200,24000,24200,2])
  assert.equal(books.options[books.index][1],'$242')
  assert.equal(books.options[1-books.index][1],'$240')
})

test('A verified note changes both the machine and its ledgers',async()=>{
  const {missions}=await prepareCases(['Deposit $400 at 5% compound interest for 2 years.'])
  const order=missions.find(m=>m.id==='bank')
  const {books,total,pocket}=ledger(order)
  assert.equal(money(total),'$441')
  assert.equal(money(pocket),'$440')
  assert.equal(books.options[books.index][1],money(order.verifiedAnswer))
})

test('No rounding before year two and no identical book choices',()=>{
  const {total,now}=ledger({id:'bank',base:10.05,rise:10})
  assert.equal(money(now),'$11.06')
  assert.equal(money(total),'$12.16')
  assert.equal(ledger({id:'bank',base:1,rise:.1}).books,null)
})

test('Imported rates always have an exact, reachable dial setting',()=>{
  for(const rate of [1.25,3.33333333333333,6.2,10,90,100]){
    const stops=settings(rate)
    assert.ok(stops.includes(rate))
    assert.ok(stops.every((v,i)=>v>=0&&v<=100&&(!i||v>stops[i-1])))
  }
})
