import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareAdventure} from '../adventure/import-cases.js'
import {extractKnowledge,validateKnowledge} from '../adventure/ai/knowledge.js'
import {generateMissions} from '../adventure/ai/missions.js'
import {newDesk,typeWord} from '../adventure/archive.js'

const play=async (pages,storyCases=true)=>(await prepareAdventure(pages,{storyCases})).missions
const scale='The scale bar lets us convert a length on the map into a distance on the ground.'
const tasks=['Petition: bring a copy from the library.',"Referendum: find one in last year's newspaper.",'Ordinance: ask the town clerk for the latest one.']

test('The printed answer stops before the function, including the words preceding the action',async()=>{
  const pages=['Map symbols. '+scale]
  const [m]=await play(pages)
  assert.equal(m.mode,'restore')
  assert.deepEqual(m.items[0],{id:'a',page:1,quote:scale,label:'scale bar',
    target:'___ — lets us convert a length on the map into a distance on the ground'})
  const state=newDesk(m)
  assert.equal(typeWord(m,state,'scale bar lets us').correct,false)
  assert.equal(typeWord(m,state,'scale bar').correct,true)
  assert.equal(typeWord(m,state,'Scale Bar').complete,true)
  const [group]=(await extractKnowledge(pages)).groups
  assert.deepEqual(validateKnowledge(group,pages),group)
  const stale={...group.items[0],label:'scale bar lets us',target:group.items[0].target.slice(8)}
  assert.equal(validateKnowledge({...group,items:[stale]},pages),null)
})

test('Student tasks cannot become definitions through the archive, prose, Markdown or table paths',async()=>{
  const homework=["For Friday's civics tutorial",...tasks,'Be ready to explain what each of these does.'].join('\n')
  const bold=tasks.map(s=>'- **'+s.replace(':',':**')).join('\n')
  const table=['| Term | Definition |','| --- | --- |',...tasks.map(s=>'| '+s.replace(':',' |')+' |')].join('\n')
  for(const input of [homework,bold,table,...tasks]){
    assert.deepEqual((await generateMissions([input])).missions,[])
    assert.deepEqual((await extractKnowledge([input])).groups,[])
    for(const story of [true,false])assert.deepEqual(await play([input],story),[])
  }
})

test('Purpose clauses can describe tools without admitting separate instructions',async()=>{
  const text='Legend: uses symbols to help hikers find a shelter.\nCompass: indicates the direction of magnetic north.\nAltimeter: shows elevation above sea level.'
  const [m]=await play([text])
  assert.deepEqual(m.items.map(r=>r.quote),text.split('\n'))
  for(const clue of ['Find the sign to help hikers find a shelter.',
    'Uses symbols to help students read your homework.', 'Shows trails to help hikers find a shelter and answer the questions.']){
    const input=['Legend: '+clue]
    assert.deepEqual((await extractKnowledge(input)).groups,[])
  }
})

test('A relative clause describes the named tool, not the room that contains it',async()=>{
  const quote='Every kitchen has an orvella that spins the water into long strands of ice.'
  const pages=['A town in the clouds.',quote+' Down in the market, a brinlo keeps the strands frozen until sunset.']
  const [m]=await play(pages)
  assert.deepEqual(m.items,[{id:'a',label:'orvella',target:'___ — spins the water into long strands of ice',page:2,quote}])
  assert.equal(typeWord(m,newDesk(m),'orvella').complete,true)
  assert.deepEqual(await play([...pages,'Correction: An orvella is a measuring cup.']),[])
  assert.deepEqual(await play(['Each workshop has a saw and a jig that holds the wood.']),[])
})

test('No pronoun-only clue, even with several naming sentences, a page break or a heading',async()=>{
  const link='This process is known as evaporation.'
  for(const pages of [[link],['Liquid water turns into vapour.',link],['## Evaporation\n'+link],
    ['When sunlight warms the ocean, some of the water gradually turns into vapour and rises into the atmosphere. '+link]]){
    assert.deepEqual(await play(pages),[])
  }
  const mixed=await play(['Meltwater flows across the ground. This process is known as runoff. Liquid water turns into vapour. This process is called evaporation. Water vapour forms droplets. This process is called condensation.'])
  assert.deepEqual(mixed.flatMap(m=>m.items.map(i=>i.quote)),['Water vapour forms droplets.'])
  const [m]=await play(['The change from liquid water to vapour is called evaporation.'])
  assert.equal(m.items[0].label,'evaporation')
  assert.match(m.items[0].target,/liquid water to vapour/)
})

test('Keep real definitions alongside a recap and homework and avoid possessives in answers',async()=>{
  const notes=['Geometry recap: parts of a circle','Radius: a line from the centre to the circle.',
    'Chord: a segment joining two points on the circle.','Tangent: a line touching the circle at one point.',...tasks].join('\n')
  for(const story of [false,true]){
    const [m]=await play([notes],story)
    assert.deepEqual(m.items.map(r=>r.label),['Radius','Chord','Tangent'])
  }
  const [m]=await play(['Its mouth is the place where a river empties into another body of water.'])
  assert.equal(m.items[0].label,'mouth')
})

test('Retain function qualifiers and never send assignment rows to the knowledge selector',async()=>{
  const pages=[tasks.join('\n'),'A water meter lets you measure consumption during a single visit.','A pump has two inlet valves.']
  let prompt
  const {groups}=await extractKnowledge(pages,{ask:p=>{prompt=p;return '{"group":1}'}})
  assert.doesNotMatch(prompt,/Petition|Referendum|Ordinance/)
  assert.deepEqual(groups.flatMap(g=>g.items.map(r=>[r.label,r.target])),[
    ['water meter','lets you measure consumption during a single visit'],['pump','has two inlet valves']])
  assert.equal(groups[0].engine,'model')
  for(const g of groups)assert.deepEqual(validateKnowledge(g,pages),g)
  assert.deepEqual(await play([scale,'The scale bar does not convert distances.']),[])
})

test('Keep adverbs with the action, decline incomplete functions and ambiguous relative clauses',async()=>{
  const [m]=await play(['The compass also lets us measure a bearing against north.'])
  assert.equal(m.items[0].label,'compass')
  assert.equal(m.items[0].target,'___ — also lets us measure a bearing against north')
  for(const note of ['Every cabin has a lamp near a window that overlooks the bay.',
    'A switch lets us.','Stencil: get one from the cupboard.','反射：請找出一個例子。']){
    assert.deepEqual(await play([note]),[])
  }
})

test('A verb inside a function differs from an assignment to perform that action',async()=>{
  const action='compare distances at a fixed latitude'
  const [m]=await play(['A projection grid lets cartographers '+action+'.'])
  assert.equal(m.items[0].label,'projection grid')
  assert.equal(m.items[0].target,'___ — lets cartographers '+action)
  assert.deepEqual(await play(['Projection grid: '+action+'.']),[])
})
