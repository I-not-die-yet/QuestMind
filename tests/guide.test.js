import test from 'node:test'
import assert from 'node:assert/strict'
import {destination,edgePoint,routeLength,handoff} from '../adventure/guide.js'
import {trails,route,open} from '../adventure/places.js'
import {spawn} from '../greybox/layout.js'
import {scraps,complete} from '../adventure/scraps.js'
import {stories} from '../src/maths.js'

test('Each quest starts with a named NPC, a reachable destination and a handoff',()=>{
  for(const [id,story] of Object.entries(stories)){
    const guide=destination({id},0)
    assert.equal(guide.task,'Meet '+story.name)
    assert.equal(guide.steps,trails[id].length)
    assert.equal(guide.place,story.place)
    assert.ok(handoff({id}).includes(story.name))
    const stop=[guide.x,guide.z]
    const path=route(spawn,stop)
    assert.deepEqual(path.at(-1),stop)
    assert.ok(routeLength(spawn,path)>=Math.hypot(guide.x-spawn[0],guide.z-spawn[1])-.001)
  }
  assert.equal(destination(undefined,0),null)
  assert.equal(handoff(undefined),'')
  assert.equal(routeLength([0,0],[[3,4],[3,9]]),10)
})

test('The guide directs a search to the lane, with no automatic spoiler for missing clues',()=>{
  const cafe={id:'cafe'}
  for(let mask=0;mask<complete;mask++){
    const g=destination(cafe,2,mask)
    assert.equal(g.area,'village')
    assert.ok(open(g.x,g.z))
    assert.ok(!scraps.some(s=>s.x===g.x&&s.z===g.z))
    assert.ok(g.task.endsWith(scraps.filter(s=>s.bit&mask).length+'/3'))
  }
  for(const mask of [complete,undefined]){
    const g=destination(cafe,2,mask)
    assert.equal(g.area,'cafe');assert.equal(g.task,'Check the receipt')
  }
  const m={id:'market',base:60}
  assert.equal(destination(m,1,undefined,false).task,'Compare the baskets')
  assert.equal(destination(m,1,undefined,true).task,'Pick the $60 basket')
})

test('Off-screen arrows follow the projected direction and keep their label in view',()=>{
  for(const [w,h,touch] of [[1200,740,false],[390,844,true],[320,568,true],[844,390,true]]){
    const x=w/2,y=.61*h
    for(let i=0;i<32;i++){
      const theta=i*Math.PI/16,dx=Math.cos(theta),dy=Math.sin(theta)
      const {left,top,angle}=edgePoint([x,y],[x+dx*2000,y+dy*2000],w,h,touch)
      assert.ok(left>=24&&left<=w-24)
      assert.ok(top>=22&&top<=h-50)
      assert.ok(Math.abs(Math.cos(angle)-dx)<1e-6&&Math.abs(Math.sin(angle)-dy)<1e-6)
    }
  }
})
