import assert from 'node:assert/strict'
import test from 'node:test'
import {prepareAdventure} from '../adventure/import-cases.js'
import {harbourNotes,pressNotes,weatherNotes,signalNotes,buildStory} from '../adventure/quest-engine.js'
import {glossarySample} from '../adventure/archive.js'
import {archiveTrip} from '../adventure/places.js'

const run=(text,options)=>prepareAdventure([text],{storyCases:true,...options})
const modes=result=>result.missions.map(m=>m.mode)

test('A single upload retains three distinct trips and cites the original sections',async()=>{
  const mixed=await run(harbourNotes)
  assert.deepEqual(modes(mixed),['startup','order','match'])
  assert.deepEqual(mixed.missions.map(m=>archiveTrip(m.mode).end),['Castle','New Island','Academy'])
  const withKit=harbourNotes.split('# Coastal')[0]+'# Equipment\n'+weatherNotes.split('\n').map(s=>'- **'+s.replace(': ',':** ')).join('\n')
  const kit=await run(withKit)
  assert.deepEqual(modes(kit),['startup','order','kit'])
  assert.ok(kit.missions.every(m=>m.items.every(r=>withKit.includes(r.quote))))
  const signals=await run(harbourNotes.split('# Coastal')[0]+signalNotes)
  assert.deepEqual(modes(signals),['startup','signal','order'])
  assert.deepEqual(modes(await run(harbourNotes,{storyCases:false,askRoute:()=>{throw Error('disabled')}})),['order','match','match'])
})

test('Apple route suggestions only affect eligible pairs, never citations, templates or answer keys',async()=>{
  const prompts=[]
  const result=await run(harbourNotes,{askRoute:q=>{prompts.push(q);return '2'}})
  assert.deepEqual(modes(result),['startup','order','audit'])
  assert.equal(prompts.length,1)
  assert.match(prompts[0],/Strait/)
  assert.doesNotMatch(prompts[0],/Freemium|Unlock/)
  const last=result.missions[2],base=(await run(harbourNotes)).missions[2]
  assert.deepEqual(last.items,base.items)
  assert.deepEqual(last.solution,base.solution)
  assert.equal(last.routeBy,'model')
  assert.equal(last.engine,'local')
  let calls=0
  assert.deepEqual(await buildStory([base],['Unrelated'],{askRoute:()=>calls++}),[base])
  assert.equal(calls,0)
})

test('A single lesson accepts one activity word and rejects mixed instructions',async()=>{
  for(const [word,mode] of [[' Apply\n','wire'],['identify','match'],['COMPARE','audit'],['unclear'],['identify or apply'],['compare.']]){
    const {missions:[m]}=await run(pressNotes,{askRoute:prompt=>{
      assert.match(prompt,/one word/)
      return word
    }})
    assert.equal(m.mode,mode||'wire')
    assert.equal(m.routeBy,mode?'model':undefined)
    assert.deepEqual(m.items.map(r=>r.quote),pressNotes.split('\n'))
  }
})

test('A sole verb-led press case spends the model call on examples and keeps local routing credit',async()=>{
  const calls=[]
  const runWithWriter=text=>run(text,{askRoute:()=>{calls.push('pick');return 'identify'},
    askStory:()=>{calls.push('draft');return '[]'}})
  const {missions:[m]}=await runWithWriter(pressNotes)
  assert.deepEqual(calls,['draft'])
  assert.equal(m.routeBy,undefined)
  assert.equal(m.mode,'wire')
  assert.equal(m.engine,'local')
  assert.deepEqual(m.items.map(r=>r.report),m.items.map(r=>r.target))
  await runWithWriter(glossarySample)
  assert.deepEqual(calls,['draft','pick'])
})

test('One batched choice per group. Malformed output defers to local play',async()=>{
  const notes=[pressNotes,glossarySample]
  const missions=await Promise.all(notes.map(async s=>(await prepareAdventure([s])).missions[0]))
  const askRoute=()=>'[2,3]'
  const text=notes.join('\n\n')
  const route=askRoute=>buildStory(missions,[text],{askRoute})
  assert.deepEqual((await route(askRoute)).map(m=>m.mode),['audit','wire'])
  const baseline=await route()
  for(const raw of ['[2]','[1,2,3]','[1,-1]','[2,4]','[2,2] junk','[2,"startup"]',null]){
    assert.deepEqual(await route(()=>raw),baseline)
  }
  assert.deepEqual(await route(()=>{throw Error('offline')}),baseline)
  const parts=await route(()=>'[0,2]')
  assert.equal(parts[0].routeBy,undefined)
  assert.equal(parts[1].routeBy,'model')
})

test('A paid ad or a distinct paid service can fund the paper. A word alone cannot',async()=>{
  const runPair=async s=>(await run(s+'\nFreemium: Readers use the basic service for free and pay for premium features.')).missions[0]
  for(const [text,channel] of [
    ['Advertising: Local shops pay to show ads so readers use the service for free.','ads'],
    ['Cross-subsidy: Profits from paid printing cover the cost of the free service.','shop']
  ]){
    const m=await runPair(text)
    assert.equal(m.mode,'startup')
    assert.deepEqual(m.items.map(r=>r.channel),[channel,'pro'])
    assert.equal(m.items[0].quote,text)
  }
  for(const text of [
    'Advertising: Local shops pay for printing and readers get free news.',
    'Advertising: Local shops never pay to show ads in the free service.',
    'Advertising: Readers pay for premium features and no ads are sold.',
    'Cross-subsidy: Profits from paid printing never cover the cost of the free service.',
    'Cross-subsidy: Free printing competes with a paid service.'
  ])assert.notEqual((await runPair(text))?.mode,'startup')
})

test('Preview names the selected activity and keeps source text inside the evidence disclosure',async()=>{
  const {caseFiles,routeButtons}=await import('../adventure/desk.js')
  const {missions}=await run(harbourNotes,{askRoute:()=>'1'})
  const html=caseFiles(missions,()=>'')
  assert.match(routeButtons(missions),/Numbered steps/)
  assert.match(html,/Reed · High Bridge → Castle/)
  assert.match(html,/Apple AI picked the game · Answers from notes/)
  assert.equal((html.match(/View source lines/g)||[]).length,3)
  const signal=await run(signalNotes)
  const [summary,proof]=caseFiles(signal.missions,()=>'').split('<details')
  assert.match(summary,/rain flag/)
  assert.doesNotMatch(summary,/move the crates/)
  assert.match(proof,/move the crates/)
})
