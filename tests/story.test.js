import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shot,length as duration,restoredAge,ease} from '../adventure/story.js'
import {stories} from '../src/maths.js'

test('A short opening visits the selected shop before giving control to Nori',()=>{
  assert.ok(duration>=12&&duration<=15)
  for(const [id,{place,name}] of Object.entries(stories)){
    const beats=[0,3.35,6.25,9.8].map(t=>shot(t,id,true))
    assert.deepEqual(beats.map(b=>b.key),['sea','square','shop','detective'])
    assert.ok(beats.every(b=>b.age===0))
    assert.equal(beats[2].tag,name+' · '+place)
    assert.equal(beats[3].line,'Meet '+name+' at '+place+'.')
    assert.ok(shot(duration-.01,id,true).age<4)
  }
})

test('A short personal route does not promise a whole festival',()=>{
  for(const id of Object.keys(stories)){
    for(let t=0;t<duration;t+=.5){
      const beat=shot(t,id,false)
      assert.doesNotMatch(beat.line,/festival|three cases/i)
    }
  }
})

test('Only the newly earned star animates. Loading or leaving a reward shows the finished town',()=>{
  const stars=['bank','cafe']
  assert.equal(restoredAge('market',stars,'market',.6),-1)
  assert.equal(restoredAge('bank',stars,'cafe',.3),Infinity)
  assert.equal(restoredAge('cafe',stars,'cafe',.3),.3)
  assert.equal(restoredAge('cafe',stars,undefined,0),Infinity)
  assert.equal(restoredAge('bank',undefined,'bank',.1),-1)
  assert.equal(restoredAge('cafe',[],'cafe',1),-1)
  assert.equal(ease(-1,.2,1),0)
  assert.equal(ease(Infinity,.2,1),1)
  assert.ok(Math.abs(ease(.6,.2,1)-.5)<1e-6)
})
