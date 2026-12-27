import test from 'node:test'
import assert from 'node:assert/strict'
import {sale} from '../adventure/stall.js'
import {question} from '../adventure/quick.js'
import {missingLink,readFieldNotes} from '../adventure/field.js'
import {prepareAdventure} from '../adventure/import-cases.js'
import {calculate,money} from '../src/maths.js'
import {readFileSync} from 'node:fs'

test('Both modes predict the same missing link and only the matching chain uses the meadow',()=>{
  for(const [text,meadow] of [
    ['Food chain: Grass → Grasshopper → Frog → Hawk',true],
    ['Food chain: Grass → Grasshoppers → Frogs → Hawks',true],
    ['食物鏈：青草 → 蚱蜢 → 青蛙 → 老鷹',true],
    ['Food chain: Grass → Grasshopper → Frog → Snake',false],
    ['Food chain: Wheat → Mouse → Owl',false],
    ['Food chain: Algae → Fish → Eagle',false]
  ]){
    const [m]=readFieldNotes([text])
    const scene=missingLink(m.chain),quiz=question(m)
    assert.equal(scene.meadow,meadow,text)
    assert.ok(quiz.prompt.endsWith(scene.prompt))
    assert.deepEqual(quiz.choices,scene.choices)
    assert.equal(quiz.choices[0],m.chain.at(-1))
    assert.equal(new Set(quiz.choices).size,3)
    if(!meadow){
      assert.ok(scene.prompt.includes(m.chain.at(-2)))
      assert.ok(scene.why.includes(m.chain.at(-1)))
      assert.doesNotMatch(scene.why,/hawk/i)
    }
  }
})

test('A sale always has reachable tags and unique quiz choices after rounding',()=>{
  for(const cut of [12.5,17.35,25,50,99,100]){
    for(const base of [.01,1.99,80,999.99]){
      const m={id:'market',mode:'sale',base,rise:0,cut}
      const {marks,keep,correct,prices}=sale(m)
      assert.ok(marks.includes(keep))
      assert.ok(correct.every(p=>prices.includes(p)))
      assert.equal(new Set(prices).size,3)
      const {choices}=question(m)
      assert.equal(new Set(choices).size,3)
      assert.equal(choices[0],correct[1])
      assert.equal(correct[1],money(calculate(m).total))
      if(cut===50)assert.equal(correct[0],correct[1])
    }
  }
})

test('A receipt asks for the original tag in both modes',()=>{
  const m={id:'market',mode:'reverse',base:80,cut:25,paid:60,rise:0}
  assert.deepEqual(sale(m).correct,['$20','$80'])
  assert.equal(question(m).choices[0],'$80')
  assert.ok(!question(m).prompt.includes('$80'))
})

test('Changing prices and compound interest use the same base as the machines',()=>{
  for(const [id,base,rise,cut,total] of [['cafe',160,25,10,'$180'],['bank',400,5,0,'$441']]){
    const q=question({id,base,rise,cut})
    assert.equal(q.choices[0],total)
    assert.equal(new Set(q.choices).size,3)
  }
})

test('Mixed lecture notes keep the source organisms, devices and reverse sale',async()=>{
  const text=readFileSync(new URL('../play/Mixed-notes.txt',import.meta.url),'utf8')
  const {missions}=await prepareAdventure([text])
  assert.equal(missions.length,3)
  for(const m of missions){
    const q=question(m)
    assert.equal(new Set(q.choices).size,3)
    if(m.id==='forest')assert.equal(q.choices[0],m.chain.at(-1))
    if(m.id==='academy')assert.ok(q.choices[0].includes(m.persistent))
    if(m.id==='market')assert.equal(q.choices[0],money(m.base))
  }
})
