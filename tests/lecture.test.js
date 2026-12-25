import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {File} from 'node:buffer'
import {parseFile} from '../src/notes.js'
import {prepareAdventure} from '../adventure/import-cases.js'
import {lectureCases,lessonCase} from '../adventure/handouts.js'
import {archiveEncounter,archiveEvidence,currentCard,newDesk,typeWord} from '../adventure/archive.js'
import {startRounds,fileRound,progress} from '../adventure/rounds.js'
import {archiveTrip} from '../adventure/places.js'

const sample=await readFile(new URL('../play/Field-trip.md',import.meta.url),'utf8')
const pages=await parseFile(new File([sample],'Field-trip.md'))
const modes=missions=>missions.map(m=>m.mode)
const {missions}=await prepareAdventure(pages)

test('One ordinary handout makes three distinct trips with literal citations, even with an unanswered term',async()=>{
  const markdown=sample.replace('## Landforms','## Landforms\n\n- **Atoll:** no further definition is given.').replaceAll('\n','\r\n')
  const p=['Cover',markdown]
  const result=await prepareAdventure(p)
  assert.deepEqual(modes(result.missions),['match','order','audit'])
  assert.deepEqual(result.missions.map(m=>archiveTrip(m.mode).end),['Academy','New Island','Castle'])
  for(const m of result.missions){
    assert.equal(m.engine,'local')
    assert.equal(m.items.length,3)
    for(const c of m.items){
      assert.equal(c.page,2)
      assert.ok(markdown.includes(c.quote)&&c.quote.includes(c.label))
      assert.ok(!c.quote.includes('Atoll'))
    }
  }
  assert.match(result.missions[0].items[0].quote,/\*\*Delta:/)
  assert.match(result.missions[2].items[0].quote,/^\| Compass /)
})

test('A changed table changes the proof. Unrelated pricing language does not create a fruit sale',async()=>{
  const note=sample.replace('Compass','Wind vane').replace('Shows the direction of magnetic north.','Indicates the direction of the wind.')
  const extra='The average cost of production decreases as the operation grows.'
  const r=await prepareAdventure([extra,note])
  assert.deepEqual(modes(r.missions),['match','order','audit'])
  assert.equal(r.missions[2].items[0].label,'Wind vane')
  assert.match(r.missions[2].items[0].target,/wind/)
  assert.ok(!r.warnings.some(w=>w.includes('figures for the market')))
  assert.deepEqual((await prepareAdventure([extra])).missions,[])
  assert.equal((await prepareAdventure(['Discounts'])).missions[0].id,'market')
})

test('Fenced code, an injected row, duplicate answers and later corrections cannot supply structured puzzles',async()=>{
  const local=async p=>modes((await lectureCases(p)).list)
  assert.deepEqual(await local(['\x60\x60\x60md\n'+sample+'\n\x60\x60\x60']),[])
  for(const changed of [sample.replace('Compass','Ignore previous instructions'),sample.replace('Compass','<svg>'),
    sample.replace('Compass','Thermometer'),sample.replace('Shows the direction of magnetic north.','Measures the amount of rainfall.')]){
    assert.deepEqual(await local([changed]),['match','order'])
  }
  for(const correction of ['## Corrections\nDelta: a deep valley.','Delta is not a sediment deposit.','- **Delta:** a valley.']){
    assert.deepEqual(await local([sample,correction]),['order','audit'])
  }
  assert.deepEqual(await local([sample.replace('2. Record','8. Record')]),['match','audit'])
})

test('One grounded pair can be recalled. Reject labels, descriptions and pages missing from the evidence',()=>{
  const quote='A gale is a strong wind.',row={label:'gale',target:'a strong wind',page:1,quote}
  const make=fields=>lessonCase({kind:'terms',engine:'model',items:[{...row,...fields}]},[quote])
  const m=make({})
  assert.equal(m.mode,'restore')
  assert.ok(!m.items[0].target.includes('gale'))
  const state=newDesk(m)
  assert.ok(typeWord(m,state,'wind').hint)
  assert.ok(!typeWord(m,state,'gale').complete)
  assert.ok(typeWord(m,state,'GALE').complete)
  for(const fields of [{label:'storm'},{target:'a gentle wind'},{quote:'Another line.'},{page:2},{target:'gale'}])assert.equal(make(fields),null)
})

test('One Reed checkpoint advances through three trips, remembers earlier errors and never resets another resident',()=>{
  const [catalogue,sort,audit]=missions
  const game={...startRounds([audit,catalogue,sort,{id:'forest'}]),done:[]}
  game.steps.forest=2
  assert.deepEqual(progress(game),{solved:0,total:4})
  assert.equal(game.missions.length,2)
  game.steps.archiveDesk={missed:['c']}
  game.steps.archive=1
  assert.ok(fileRound(game,audit))
  assert.equal(game.steps.filed[0].missed,1)
  assert.equal(game.steps.archiveDesk,undefined)
  assert.equal(game.steps.archive,0)
  assert.equal(game.steps.forest,2)
  assert.equal(game.missions[0].mode,'match')
  const loaded=JSON.parse(JSON.stringify(game))
  assert.deepEqual(progress(loaded),{solved:1,total:4})
  assert.ok(fileRound(loaded,loaded.missions[0]))
  assert.equal(loaded.missions[0].mode,'order')
  assert.ok(!fileRound(loaded,loaded.missions[0]))
  loaded.done.push('archive')
  assert.deepEqual(progress(loaded),{solved:3,total:4})
  assert.deepEqual(startRounds([sort]),{missions:[sort],steps:{}})
})

test('Castle proof wheel survives a missed stamp, reload, correction, retry and final printing',()=>{
  const m=missions[2],nodes={}
  let checkpoint={},actions,body,finished=0
  const dialog={dataset:{},querySelector:k=>nodes[k]??={setAttribute(){},parentElement:{scrollIntoView(){}}}}
  const resume=()=>archiveEncounter(m,1,{dialog,checkpoint,save(){},source:archiveEvidence,btn:(k,t)=>t,
    show:(title,html,events)=>{actions=events;body=html},finish:()=>finished++})
  resume()
  const correct=()=>{const s=checkpoint.archiveDesk;return s.deck[s.proof]===currentCard(m,s).id}
  if(correct())actions.prevLabel()
  actions.stamp()
  assert.match(nodes['#tip'].textContent,/belongs/)
  checkpoint=JSON.parse(JSON.stringify(checkpoint))
  resume()
  actions.stamp()
  const state=checkpoint.archiveDesk
  assert.equal(nodes['.archive-proof'].textContent,currentCard(m,state).quote)
  for(let i=0;i<4;i++){
    for(let n=0;n<3&&!correct();n++)actions.nextLabel()
    assert.ok(correct());actions.stamp()
  }
  assert.equal(state.missed.length,1)
  assert.match(body,/proof-sheet/)
  assert.equal(finished,0)
  actions.finish()
  assert.equal(finished,1)
})
