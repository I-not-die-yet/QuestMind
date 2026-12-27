import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {prepareAdventure} from '../adventure/import-cases.js'
import {caseFiles,importCoverage} from '../adventure/desk.js'
import {harbourNotes,weatherNotes} from '../adventure/quest-engine.js'
import {opportunities} from '../adventure/ai/business.js'

const load=async(text,opts={})=>(await prepareAdventure([text],{storyCases:true,...opts})).missions
const render=m=>caseFiles([m],()=>'')
const trace=m=>render(m).split('class="mission-trace"')[1]

test('The first offer cites its own payer after a reordered model plan',async()=>{
  const [paper,shelf,proof]=await load(harbourNotes,{askStory:()=>'[6,1,4]',askRoute:()=>'2'})
  assert.match(trace(paper),/Cross-subsidy: Sales/)
  assert.ok(trace(paper).includes(opportunities[5]))
  assert.match(trace(paper),/Apple AI picked the first offer/)
  assert.doesNotMatch(trace(paper),/Advertising:/)
  assert.match(trace(shelf),/Local rules · Sort records/)
  assert.match(trace(proof),/Apple AI picked Proofread/)
})

test('Offline and rejected plans never credit the model for a game or an offer',async()=>{
  for(const opts of [{},{askStory:()=>'[1,1,1]',askRoute:()=>'9'}]){
    const missions=await load(harbourNotes,opts)
    assert.equal(missions.length,3)
    for(const m of missions){
      assert.doesNotMatch(render(m),/Apple AI/)
      assert.match(trace(m),/Local rules/)
    }
  }
})

test('A partial draft pairs the accepted report with its own source',async()=>{
  const replies=['1. The sailor checks air temperature.\n2. The crew checks wind speed.\n3. Ada logs the rainfall on deck.','[1]']
  const [kit]=await load(weatherNotes,{askStory:()=>replies.shift()})
  assert.match(trace(kit),/Rain gauge: measures rainfall/)
  assert.match(trace(kit),/Apple AI wrote 1 of 3 reports/)
  assert.match(trace(kit),/Ada logs the rainfall/)
  assert.doesNotMatch(trace(kit),/The sailor/)
  const preview=render(kit)
  assert.match(preview,/AI practice drafts · 1 of 3 reports/)
  assert.equal(preview.match(/class="draft-text"/g).length,1)
  assert.match(preview,/Ada logs the rainfall on deck\.<\/p><small>Page 1<\/small><blockquote>Rain gauge:/)
})

test('An accepted story can miss the concept. Keep the actual note next to it and escape both.',()=>{
  const row={label:'Consolidation',page:2,origin:'generated',report:'The bakery owner stacked the flour sacks in the back room to free space for the new shipment of apples.',
    quote:'Consolidation: Combine small shipments to save cargo space.'}
  const m={id:'archive',mode:'wire',story:true,engine:'model',items:[row,{page:1,label:'Diversion',origin:'excerpt',quote:'Diversion: Reroute shipments.'}]}
  const html=render(m)
  assert.ok(html.includes('AI practice draft</b> · '+row.report+'</p><small>Page 2</small><blockquote>'+row.quote))
  assert.doesNotMatch(html,/verified explanation/i)
  const inert=render({...m,items:[{...row,report:'<aside>',quote:'<script>'},m.items[1]]})
  assert.match(inert,/&lt;aside&gt;.*&lt;script&gt;/)
  assert.doesNotMatch(inert,/<aside>|<script>/)
})

test('Coverage counts cited pages once across games and practice, even without import warnings',async()=>{
  const pages=['Kelmora: a sheltered basin beneath a cliff.\nWestrin: a raised path across a marsh.\nTollis: a stone tower beside a canal.',
    'Derive the minimum canal width using the curve in Figure 4.']
  const {missions}=await prepareAdventure(pages,{storyCases:true})
  assert.match(importCoverage(missions,2),/Selected excerpts from 1 of 2 pages.*missing topic/)
  const extra={page:1,quote:'Price',practice:[{page:2,quote:'Another price'}]}
  assert.equal(importCoverage([...missions,extra],2),'Selected excerpts from 2 of 2 pages.')
  assert.match(importCoverage(missions,1),/selected excerpts/)
})

test('An authored Five Forces example is rendered as text and is never called a draft',async()=>{
  const sample=await readFile(new URL('../play/Market-notes.md',import.meta.url),'utf8')
  const [m]=await load(sample)
  assert.match(trace(m),/Local rules picked practice reports/)
  assert.ok(trace(m).includes(m.items[0].target))
  assert.doesNotMatch(trace(m),/wrote|\[object Object\]/)
})

test('Practice figures and ranking are distinct from model authorship. Source HTML stays inert.',()=>{
  const m={id:'market',page:2,base:100,cut:25,quote:'Discounts <img src=x> & offers',retrieval:'hybrid',practiceNumbers:true}
  assert.match(trace(m),/Page 2 · Embedding search/)
  assert.match(trace(m),/numbers are for practice/)
  assert.match(trace(m),/&lt;img src=x&gt; &amp; offers/)
  assert.doesNotMatch(render(m),/<img|Apple AI/)
})
