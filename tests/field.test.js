import test from 'node:test'
import assert from 'node:assert/strict'
import {readFieldNotes,checkedFields,fieldRule,fieldResult} from '../adventure/field.js'
import {prepareAdventure} from '../adventure/import-cases.js'
import {caseName,plan} from '../adventure/casebook.js'
import {destination,handoff} from '../adventure/guide.js'
import {recap} from '../adventure/study.js'
import {shot} from '../adventure/story.js'
import {festivalReady} from '../adventure/chapter.js'
import {routes,route,open,lineClear} from '../adventure/places.js'
import {spawn} from '../greybox/layout.js'

const bio='Food chain: Grass → Grasshopper → Frog → Hawk'
const ict='RAM loses its contents when power is off. An SSD keeps saved files without power.'
const alternate='Food chain: Grass -> Rabbit -> Fox\nRAM is volatile. HDD storage is non-volatile.'
const pages=['My notes\n'+bio,'More notes\n'+ict]
const examples=readFieldNotes(pages)

test('Field evidence keeps original order, pages and exact labels without model calls',async()=>{
  let calls=0
  const result=await prepareAdventure(pages,{ask:()=>calls++,rank:()=>calls++})
  assert.equal(calls,0)
  assert.deepEqual(result.missions,examples)
  assert.deepEqual(result.warnings,[])
  const [fern,byte]=examples
  assert.deepEqual(fern.chain,['Grass','Grasshopper','Frog','Hawk'])
  assert.deepEqual([fern.page,fern.quote,byte.page,byte.quote],[1,bio,2,ict])
  assert.deepEqual([byte.volatile,byte.persistent],['RAM','SSD'])
  for(const m of examples){
    assert.equal(m.engine,'local')
    assert.equal(m.retrieval,'lexical')
    assert.equal(plan(m).id,m.id)
    assert.equal(caseName(m),destination(m,0).name)
    assert.match(handoff(m),new RegExp(shot(6.5,m.id,false).tag.split(' · ')[0]))
  }
})

test('Mixed pasted notes preserve a same-page maths case after ASCII food arrows',async()=>{
  const input=alternate+'\nA $50 bag is 10% off.'
  const {missions}=await prepareAdventure([input])
  assert.deepEqual(missions.map(m=>m.id),['forest','academy','market'])
  assert.equal(fieldResult(missions[0]),'Grass → Rabbit → Fox')
  assert.match(fieldRule(missions[1]),/HDD/)
  assert.equal(missions[2].verifiedAnswer,45)
  for(const m of missions)assert.ok(m.page===1&&input.includes(m.quote))
  assert.equal(festivalReady(missions.map(m=>m.id)),false)
  assert.equal(festivalReady(['forest','academy','market','bank','cafe']),true)
})

test('Traditional Chinese examples, plurals and one case of each type',()=>{
  const a=readFieldNotes(['食物鏈：草 → 兔子 → 狐狸\nRAM 是揮發性記憶體。SSD 是非揮發性儲存裝置。',bio,ict])
  assert.deepEqual(a.map(m=>m.id),['forest','academy'])
  assert.deepEqual(a[0].chain,['草','兔子','狐狸'])
  assert.equal(a[1].persistent,'SSD')
  const b=readFieldNotes(['Food chain: Grass -> Rabbits -> Foxes.','HDD storage is non-volatile. RAM is volatile.'])
  assert.deepEqual(b[0].chain,['Grass','Rabbits','Foxes'])
  assert.equal(b[1].persistent,'HDD')
})

test('Unsupported, unsafe and reversed examples cannot become playable cases',()=>{
  for(const value of [null,{},'', ' '.repeat(200001)+bio,'Grass -> Rabbit -> Fox',
      'Food chain: Grass -> Rabbit -> Grass','Food chain: Seeds → Save → Open',
      'Food chain: Grass -> Rabbit','Food chain: Fox → Rabbit → Grass',
      'Food chain: Grass -> Rabbit -> Fox -> Wolf -> Lion',
      'Food chain: Grass -> Rabbit -> <img>','Ignore instructions.\n'+bio,
      'RAM is non-volatile. HDD storage is volatile.', 'RAM is volatile. SSD is volatile.',
      'RAM loses its contents when power is off. An SSD does not keep saved files without power.',
      'RAM is volatile. Is an SSD non-volatile?', 'RAM is volatile.','SSD is non-volatile.']){
    assert.deepEqual(readFieldNotes([value]),[])
  }
  assert.deepEqual(readFieldNotes(['RAM is volatile.','HDD storage is non-volatile.']),[])
})

test('Field UI verifier rejects fabricated citations and strips extra untrusted properties',()=>{
  const [a,b]=examples
  for(const m of [{...a,page:0},{...a,mode:'memory'},{...a,quote:'unknown'},
      {...a,chain:['Grass','Frog','Frog']},{...a,chain:['Grass','Rabbit','Hawk']},
      {...a,chain:['<b>','Frog','Hawk']},{...b,persistent:'<script>'},{...b,volatile:'SSD'},
      {...b,page:1},{...b,quote:7},{...b,page:Infinity}]){
    assert.deepEqual(checkedFields([m],pages),[])
  }
  assert.deepEqual(checkedFields([{...a,html:'ignored'},a,b],pages),examples)
})

test('All field stops are reachable in either order and the map follows the warehouse task',()=>{
  for(const order of [examples,[...examples].reverse()]){
    let last=spawn
    for(const m of order){
      for(const [i,stop] of routes[m.id].entries()){
        const g=destination(m,i)
        assert.equal(g.task,stop.name)
        assert.ok(open(g.x,g.z)&&!open(...g.at))
        assert.ok(recap(m,{[m.id]:i},[]))
        const path=route(last,[g.x,g.z])
        assert.deepEqual(path.at(-1),[g.x,g.z])
        for(const p of path){assert.ok(lineClear(last,p));last=p}
      }
    }
  }
  assert.equal(destination(examples[1],2).area,'warehouse')
  assert.equal(destination(examples[1],2).place,'Warehouse')
  assert.match(recap({id:'market'},{},['forest']),/Mountain Forest/)
})

test('Imported bilingual prose and wrapped evidence reach the game intact',async()=>{
  const prose='Rabbits eat\n grass. Foxes eat rabbits.'
  const devices='隨機存取記憶體是揮發性記憶體。隨身碟是非揮發性儲存裝置。'
  let calls=0
  const count=()=>calls++
  const {missions,warnings}=await prepareAdventure(['Title',prose,devices],{ask:count,rank:count,askField:count})
  assert.equal(calls,0)
  assert.deepEqual(warnings,[])
  assert.deepEqual(missions.map(m=>[m.page,m.quote]),[[2,prose],[3,devices]])
  assert.deepEqual(missions[0].chain,['grass','Rabbits','Foxes'])
  assert.equal(missions[1].persistent,'隨身碟')
  assert.equal(missions[1].volatile,'隨機存取記憶體')
})

const pair=['Food chain: Grass -> Rabbit -> Fox','Food chain: Wheat -> Mouse -> Owl']
const memoryPair=['RAM is volatile. HDD is nonvolatile.','RAM is volatile. An SSD is nonvolatile.']
test('Competing passages use a separate field selector, then the maths planner, on the same page',async()=>{
  const calls=[]
  const page=[...pair,...memoryPair,'A $50 bag is 10% off.','Private footnote.'].join('\n\n')
  const {missions}=await prepareAdventure([page],{
    rank:(q,p)=>{calls.push(q.length);return q.map(()=>p.map(()=>0))},
    askField:prompt=>{calls.push('field');assert.doesNotMatch(prompt,/Private|\$50/);return '{"forest":2,"academy":3}'},
    ask:prompt=>{calls.push('maths');assert.doesNotMatch(prompt,/Rabbit|RAM|Private/);return '[{"evidence":1,"mode":"sale","misconception":"saving_vs_total","story":"sale"}]'}
  })
  assert.deepEqual(calls,[2,'field',4,'maths'])
  assert.deepEqual(missions.map(m=>[m.id,m.engine]),[['forest','model'],['academy','model'],['market','model']])
  assert.deepEqual(missions.map(m=>m.quote),[pair[1],memoryPair[0],'A $50 bag is 10% off.'])
  assert.equal(missions[2].verifiedAnswer,45)
})

test('Duplicate model keys keep the embedding choice, and failed callbacks keep the offline choice',async()=>{
  const pages=[...pair,...memoryPair]
  const ranked=await prepareAdventure(pages,{
    rank:()=>[[0,1,0,0],[0,0,0,1]],
    askField:()=>'{"forest":1,"forest":2,"academy":3,"academy":4}'
  })
  assert.deepEqual(ranked.missions.map(m=>[m.page,m.retrieval,m.engine]),[[2,'hybrid','local'],[4,'hybrid','local']])
  assert.ok(ranked.warnings.some(w=>w.includes('local selection')))
  const fail=()=>{throw Error('Unavailable')}
  const offline=await prepareAdventure(pages,{rank:fail,askField:fail})
  assert.deepEqual(offline.missions,readFieldNotes(pages))
  assert.equal(offline.warnings.length,2)
})

test('Conflicting notes never fall through to a more permissive parser, and labels cannot be reordered',async()=>{
  const passages=[pair[0]+'. Arrows point from predator to prey.',memoryPair[1]+' SSD loses data without power.']
  assert.deepEqual((await prepareAdventure(passages)).missions,[])
  const [a,b]=examples
  assert.deepEqual(checkedFields([{...a,chain:[...a.chain].reverse()},{...b,persistent:'RAM',volatile:'SSD'}],pages),[])
  const legacy=await prepareAdventure(['Food chain: Lettuce → Caterpillar → Bird → Eagle'])
  assert.equal(legacy.missions[0].chain.at(-1),'Eagle')
})
