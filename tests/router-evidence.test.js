import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareAdventure} from '../adventure/import-cases.js'
import {edition,newPost} from '../adventure/startup.js'
import {harbourNotes,pressNotes,signalNotes} from '../adventure/quest-engine.js'

const run=(...pages)=>prepareAdventure(pages,{storyCases:true})
const pro='Freemium: Readers use the basic service for free and pay for premium features.'
const ads='Advertising: Local cafés buy space in the paper to promote their menus, keeping it free for readers.'
const shop='Cross-subsidy: Our bookstore uses the money it makes on postcards to fund free newspapers.'
const pair=line=>line+'\n'+pro

for(const [line,channel,event] of [
  [ads,'ads',1],
  [shop,'shop',5],
  ['Advertising: Bakeries purchase ad space to keep the weekly bulletin free.','ads',1],
  ['Cross-subsidy: Revenue from selling calendars pays for free lessons.','shop',5],
  ['Advertising: Local shops pay to show ads so readers use the service for free.','ads',1],
  ['Cross-subsidy: Profits from paid printing cover the cost of the free service.','shop',5]
])test('Verified payer and playable events: '+line,async()=>{
  const {missions:[m],warnings}=await run(pair(line))
  assert.equal(m.mode,'startup')
  assert.equal(m.engine,'local')
  assert.deepEqual(warnings,[])
  assert.deepEqual(m.items.map(r=>[r.id,r.page,r.quote,r.channel]),[['a',1,line,channel],['b',1,pro,'pro']])
  assert.deepEqual(m.days,[{id:'a',event,buyers:2},{id:'b',event:4,buyers:1}])
  for(const day of [0,1]){
    const result=edition(m,{...newPost(),day,slots:[channel,'pro','news']})
    assert.equal(result.row,m.items[day])
    assert.match(result.headline,day?/Skippers/:channel==='ads'?/Pier shops/:/Tourists/)
    assert.deepEqual(result.sales,day?[14,35,0]:[35,14,0])
  }
})

const notices=result=>result.warnings.filter(w=>/Harbour Post/.test(w))
test('Unverified funding preserves the alternative and explains the omission once',async()=>{
  for(const line of [
    'Advertising: Local shops pay for printing and readers get free news.',
    'Advertising: Companies buy chairs for the free reading room.',
    'Advertising: Advertisers pay nothing to reach users of a free service.',
    'Advertising: Local cafés fail to buy space to promote menus in the free paper.',
    'Advertising: Local cafés buy space to promote their free desserts.',
    'Advertising: Cafés buy space in the free paper to promote menus and readers pay for extras.',
    'Advertising: Readers buy space to promote their clubs in the free paper.',
    'Cross-subsidy: The club uses the money it makes on tickets to fund free tickets.',
    'Cross-subsidy: Sales of postcards fund free postcards for all readers.',
    'Cross-subsidy: Sales of prints fund free lessons and readers pay monthly fees.',
    'Cross-subsidy: Sales of another product increase alongside free visits.',
    'Cross-subsidy: Our store uses the money it makes on ads to fund free newspapers.'
  ]){
    const result=await run(pair(line))
    assert.deepEqual(result.missions.map(m=>m.mode),['wire'],line)
    assert.equal(result.missions[0].items[0].quote,line)
    assert.equal(notices(result).length,1,line)
    assert.doesNotMatch(notices(result)[0],/\bAI\b|Freemium|Advertising|Cross-subsidy/i)
  }
})

test('Rejected paragraphs get one reason, not a guessed payer or a new mission',async()=>{
  for(const line of [ads.replace('buy','never buy'),shop.replace('uses','does not use'),
    'Advertising: Readers pay for premium features and no ads are sold.']){
    const result=await run(pair(line))
    assert.deepEqual(result.missions,[])
    assert.equal(notices(result).length,1,line)
  }
})

test('Business warnings stay scoped to attempted groups; Studio keeps all routes',async()=>{
  for(const text of [pressNotes,pro+'\n'+pressNotes,'```\n'+pair(ads)+'\n```\n'+pressNotes]){
    assert.deepEqual(notices(await run(text)),[])
  }
  const studio=await run(harbourNotes)
  assert.deepEqual(studio.missions.map(m=>m.mode),['startup','order','match'])
  assert.deepEqual(notices(studio),[])
  assert.deepEqual(notices(await prepareAdventure([pair(ads)],{storyCases:false})),[])
})

const lens='When the Orlin lens dims, light the copper lamp.'
const signals=['If the Veyra coil hums, lower the glass shield.',lens,'If the Surna dial spins, lock the west hatch.'].join('\n')
const opposite=event=>`If the Orlin lens ${event}, keep the copper lamp off.`
for(const event of ['loses brightness','grows dim','becomes less bright','loses its brightness']){
  test('Withhold conflicting group and cite both sources: '+event,async()=>{
    const extra=opposite(event)
    for(const pages of [[signals+'\n\n'+extra],[signals,extra]]){
      const {missions,warnings,ruleReview}=await run(...pages)
      assert.deepEqual(missions.map(m=>m.mode),[])
      assert.match(ruleReview,/skipped this group/)
      assert.deepEqual(ruleReview.split('\n').slice(1),['Page 1: '+lens,`Page ${pages.length}: ${extra}`])
      assert.doesNotMatch(warnings.join(' '),/Orlin|copper lamp/)
    }
  })
}

test('A distinct event on the same lens does not invalidate clean signals',async()=>{
  const clean=await run(signals)
  assert.equal(clean.missions[0].mode,'signal')
  assert.equal(clean.ruleReview,undefined)
  const other=await run(signals,'When the Orlin lens gains brightness, open the east gate.')
  assert.deepEqual(other.missions,clean.missions)
  assert.match(other.ruleReview,/on its own/)
})

test('A late conflict leaves the independent signal group and glossary playable',async()=>{
  const {missions,ruleReview}=await run(signals,signalNotes,pressNotes,opposite('loses brightness'))
  assert.deepEqual(missions.map(m=>m.mode),['signal','wire'])
  assert.ok(missions[0].items.every(r=>r.page===2&&signalNotes.includes(r.quote)))
  assert.match(ruleReview,/Page 4: If the Orlin lens loses brightness/)
  assert.match(ruleReview,/skipped this group/)
})

test('An amendment beyond the four visible cards still blocks the whole group',async()=>{
  const long=signals+'\nIf the red flag rises, ring the pier bell.\nIf the water glows, open the river gate.'
  assert.equal((await run(long)).missions[0].items.length,4)
  const result=await run(long,opposite('loses brightness'))
  assert.deepEqual(result.missions,[])
  assert.match(result.ruleReview,/Page 2: If the Orlin lens loses brightness/)
})
