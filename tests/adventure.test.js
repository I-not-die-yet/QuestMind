import test from 'node:test'
import assert from 'node:assert/strict'
import {trails,open,route,lineClear,props,stalls,stock} from '../adventure/places.js'
import {buildMissions} from '../src/learning.js'
import {spawn,districts} from '../greybox/layout.js'
import {scraps,complete,missing,closest} from '../adventure/scraps.js'

test('Adventure props block walking but leave the whole trail reachable',()=>{
  for(const [x,z] of props)assert.ok(!open(x,z))
  const stops=[...districts,...Object.values(trails).flat(),...stalls]
  let from=spawn
  for(const {name,x,z} of stops){
    const path=route(from,[x,z])
    assert.deepEqual(path.at(-1),[x,z],name)
    for(const point of path){assert.ok(lineClear(from,point),name);from=point}
  }
})

test('The four stands offer exactly one matching tag, including small cent values',()=>{
  for(const base of [.01,.07,1.49,50,60,120.04,1_000_000]){
    const items=stock({base,cut:15})
    assert.equal(new Set(items.map(i=>i.price)).size,4)
    assert.deepEqual(items.filter(i=>i.match).map(i=>i.price),[base])
    for(const item of items)assert.ok(item.price>0)
  }
})

test('Note practice excludes duplicates, headings and other topics, respecting the model choice',async()=>{
  const pages=['A $50 bag is 10% off.','A $60 bag is 15% off.','A $50 bag is 10% off.','Discounts','Deposit $200 at 5% compound interest for 2 years.']
  const {missions}=await buildMissions(pages,async()=>'{"market":2}',{includePractice:true})
  const order=missions.find(m=>m.id==='market')
  assert.equal(order.engine,'model')
  assert.equal(order.practice.length,1)
  const [extra]=order.practice
  assert.notEqual(order.base,extra.base)
  assert.equal(extra.quote,pages[extra.page-1]);assert.equal(extra.engine,'local')
  assert.ok(!missions.find(m=>m.id==='bank').practice)
  assert.ok(!(await buildMissions(pages)).missions.some(m=>m.practice))
})

test('Local practice is bounded and uses complete examples only',async()=>{
  const pages=Array.from({length:7},(_,i)=>`A $${10+i} bag is 10% off.`)
  const {missions:[m]}=await buildMissions(pages,undefined,{includePractice:true})
  assert.equal(m.practice.length,3)
  const {missions:[partial]}=await buildMissions(['Discounts','A 20% discount'],undefined,{includePractice:true})
  assert.ok(!partial.practice)
})

test('All orders of pickup are reachable and the nearest guide skips recovered pieces',()=>{
  function visit(from,mask){
    const left=missing(mask)
    if(!left.length){
      assert.equal(mask,complete)
      assert.equal(closest(mask,from),undefined)
      assert.deepEqual(route(from,[trails.cafe[3].x,trails.cafe[3].z]).at(-1),[trails.cafe[3].x,trails.cafe[3].z])
      return
    }
    const distance=s=>Math.hypot(s.x-from[0],s.z-from[1])
    assert.equal(distance(closest(mask,from)),Math.min(...left.map(distance)))
    for(const {x,z,bit} of left){
      assert.deepEqual(route(from,[x,z]).at(-1),[x,z])
      visit([x,z],mask|bit)
    }
  }
  visit([trails.cafe[1].x,trails.cafe[1].z],0)
})

test('The recovered receipt uses the selected example and keeps the two rates separate',async()=>{
  const pages=['A $100 set goes up by 20%, then gets a 20% discount.','A $160 set goes up by 25%, then gets a 10% discount.']
  const {missions:[m]}=await buildMissions(pages,async()=>'{"cafe":2}')
  assert.equal(m.engine,'model')
  assert.deepEqual(scraps.map(s=>s.value(m)),['$160','+25%','−10%'])
})
