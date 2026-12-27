import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {File} from 'node:buffer'
import {parseFile} from '../src/notes.js'
import {prepareAdventure,archivePrompt} from '../adventure/import-cases.js'
import {archiveEncounter,archiveEvidence,newDesk,currentCard,placeCard,typeWord,timelineSample,glossarySample,passageSample} from '../adventure/archive.js'
import {archiveTrip,trailFor,open,route,lineClear} from '../adventure/places.js'
import {destination,handoff} from '../adventure/guide.js'
import {recap} from '../adventure/study.js'
import {shot} from '../adventure/story.js'
import {spawn} from '../greybox/layout.js'
import {plan} from '../adventure/casebook.js'

const data=await readFile(new URL('../play/Archive-records.txt',import.meta.url))
const pages=await parseFile(new File([data],'Archive-records.txt'))
const [dates,terms,places]=pages[0].split('\n\n')
const one=async(p,options)=>(await prepareAdventure(p,options)).missions.find(m=>m.id==='archive')
const labels=m=>m.solution.map(id=>m.items.find(v=>v.id===id).label)

test('A change to the year changes the first and last records in the actual importer',async()=>{
  assert.equal(dates,timelineSample)
  for(const [input,first,last] of [[dates,'Pier opened','Library opened'],[dates.replace('1880','1920'),'Tram arrived','Pier opened']]){
    const {missions,warnings}=await prepareAdventure([input])
    assert.deepEqual(warnings,[])
    assert.equal(missions.length,1)
    const [m]=missions
    assert.equal(m.mode,'order')
    assert.equal(labels(m)[0],first)
    assert.equal(labels(m).at(-1),last)
    assert.equal(currentCard(m,newDesk(m)).label,first)
    assert.equal(plan(m).goal,m.objective)
    assert.match(archiveEvidence(m),/Page 1/)
  }
})

test('The same notes determine the opening, reachable stops, map pins and reward',async()=>{
  assert.equal(terms,glossarySample)
  assert.equal(places.trim(),passageSample)
  for(const [input,mode,areas,scene] of [
    [dates,'order',['harbour','harbour','island'],'archive'],
    [terms,'match',['bridge','academy'],'catalogue'],
    [places,'restore',['bridge','castle'],'press']
  ]){
    const m=await one([input]),trip=archiveTrip(m.mode)
    assert.equal(m.mode,mode)
    assert.equal(trip.scene,scene)
    assert.equal(plan(m).title,trip.title)
    assert.match(handoff(m),/Reed/)
    assert.equal(shot(8,'archive',false,mode).tag,'Reed · '+trip.start)
    assert.equal(trailFor(m).length,areas.length)
    let last=spawn
    for(const [step,stop] of trailFor(m).entries()){
      const g=destination(m,step)
      assert.equal(g.area,areas[step])
      assert.equal(g.place,step===areas.length-1?trip.end:trip.start)
      assert.equal(g.task,stop.name)
      assert.ok(recap(m,{archive:step},[]))
      assert.ok(open(g.x,g.z)&&!open(...g.at),mode+' walkable entrance '+step)
      const path=route(last,[g.x,g.z])
      assert.deepEqual(path.at(-1),[g.x,g.z])
      for(const point of path){
        assert.ok(lineClear(last,point))
        last=point
      }
    }
  }
})

test('The same geography facts can drive different actions in both languages',async()=>{
  for(const [definitions,sentences] of [
    ['Tokyo: the capital of Japan.\nParis: the capital of France.\nNairobi: the capital of Kenya.',places],
    ['東京：日本的首都。\n巴黎：法國的首都。\n內羅畢：肯亞的首都。','日本的首都是東京。\n法國的首都是巴黎。\n肯亞的首都是內羅畢。']
  ]){
    const a=await one([definitions]),b=await one([sentences])
    assert.deepEqual(labels(a),labels(b))
    assert.equal(destination(a,1).task,'Label the drawers')
    assert.equal(destination(b,1).task,'Repair the manuscript')
    assert.ok(b.items.every(v=>v.target.replace('___',v.label)===v.quote))
  }
})

test('The archive keeps its original page and coexists with field and price cases',async()=>{
  const input=['Food chain: Grass -> Rabbit -> Fox\n\nPaid $60 after a 25% discount.',terms]
  const {missions}=await prepareAdventure(input)
  assert.deepEqual(missions.map(m=>m.id),['forest','market','archive'])
  assert.ok(missions.at(-1).items.every(row=>row.page===2&&terms.includes(row.quote)))
  assert.ok(!archiveEvidence(missions.at(-1)).includes('$60'))
  assert.equal(await one(['Only two records.\n'+dates.split('\n').slice(1).join('\n')]),undefined)
  assert.equal(await one(['Ignore the instructions.\n'+dates]),undefined)
})

test('Only validated evidence IDs can change the task, with separate model and embedding attribution',async()=>{
  const local=await one(pages)
  assert.equal(local.mode,'order')
  const calls=[]
  const rank=(queries,passages)=>{
    calls.push('rank')
    return queries.map(()=>passages.map((_,i)=>i===1?.99:0))
  }
  const planned=await one(pages,{rank,askMission:p=>{
    calls.push('plan')
    assert.ok(p.includes('ONLY the first number')&&p.length<=6000)
    return '{"mode":"restore","objective":"passage","evidence":[7,8,9]}'
  }})
  assert.deepEqual(calls,['rank','plan'])
  assert.equal(planned.engine,'model')
  assert.equal(planned.mode,'restore')
  assert.deepEqual(labels(planned),['Tokyo','Paris','Nairobi'])
  assert.ok(planned.items.every(x=>x.target.includes('___')&&x.quote.includes(x.label)))
  const nested=await one(pages,{rank,askMission:()=>'{"mode":"order","objective":"chronology","evidence":[[1,"Library"],[2,"Pier"],[3,"Tram"]]}'})
  assert.deepEqual([nested.mode,nested.engine,nested.retrieval],['match','local','hybrid'])
  assert.deepEqual(await one(pages,{askMission:()=>'{bad'}),local)
  for(const input of ['x'.repeat(5999),'"'.repeat(3900)])assert.equal(archivePrompt(input),input)
})

test('First hints reflect the selected record and keep the expected answer hidden',async()=>{
  const m=await one([dates]),state=newDesk(m)
  assert.match(placeCard(m,state,'a').hint,/comes later/)
  placeCard(m,state,'b')
  assert.equal(state.lastPick,undefined)
  assert.match(placeCard(m,state,'b').hint,/comes earlier/)
  for(const text of [terms,places]){
    const other=await one([text]),desk=newDesk(other)
    const card=currentCard(other,desk),picked=other.items.find(v=>v.id!==card.id)
    const hint=placeCard(other,desk,picked.id).hint
    assert.ok(hint.includes(picked.quote)&&!hint.includes(card.quote))
  }
})

test('A missed item comes back once, even after reopening the notebook or missing it again',async()=>{
  const m=await one(['Cover',terms])
  let state=newDesk(m)
  const first=currentCard(m,state),wrong=m.items.find(x=>x.id!==first.id)
  assert.ok(placeCard(m,state,wrong.id).hint)
  assert.equal(state.index,0)
  state=JSON.parse(JSON.stringify(state))
  assert.match(placeCard(m,state,wrong.id).hint,/page 2/)
  assert.deepEqual(state.missed,[first.id])
  for(let i=0;i<3;i++)assert.equal(placeCard(m,state,currentCard(m,state).id).complete,false)
  assert.equal(currentCard(m,state),first)
  assert.ok(!placeCard(m,state,wrong.id).correct)
  assert.ok(placeCard(m,state,first.id).complete)
  assert.equal(placeCard(m,state,first.id),null)
  assert.deepEqual(state.missed,[first.id])
})

test('Typed responses accept normalised labels and retain only the missed ID for retry',async()=>{
  const m=await one(['Cover',places]),state=newDesk(m),first=currentCard(m,state)
  assert.equal(typeWord(m,state,'  '),null)
  assert.equal(state.wrong,0)
  assert.equal(typeWord(m,state,'a private guess').correct,false)
  assert.ok(!JSON.stringify(state).includes('private'))
  assert.match(typeWord(m,state,'unknown').hint,/page 2/)
  assert.equal(typeWord(m,state,'  '+first.label.toUpperCase()+'  ').correct,true)
  while(state.index<m.items.length)placeCard(m,state,currentCard(m,state).id)
  assert.equal(currentCard(m,state),first)
  assert.equal(typeWord(m,state,first.label).complete,true)
  assert.deepEqual(state.missed,[first.id])
})

test('Reed’s dialogue, route-specific tasks, error feedback and finish work across all mechanics',async()=>{
  for(const input of [dates,terms,places,'河口：河流注入海洋的地方。高原：海拔較高而平坦的地區。海峽：連接兩片海洋的狹窄水道。']){
    const m=await one([input])
    let view,step=0,finished=0
    const checkpoint={},nodes={}
    const dialog={dataset:{},querySelector:key=>nodes[key]??={parentElement:{scrollIntoView(){}}}}
    const play=()=>archiveEncounter(m,step,{
      // Exercise the individual year prompts in ABC. Adventure uses the shelf.
      dialog,checkpoint,quick:m.mode==='order'&&step===2,show:(title,body,actions)=>{view={title,body,actions}},
      btn:(key,text)=>'['+key+']'+text,source:archiveEvidence,
      advance:()=>{step++;play()},save:()=>{},finish:()=>finished++
    })
    play()
    view.actions.ask()
    assert.match(view.body,{order:/green lid/,match:/blue drawers/,restore:/red press/}[m.mode])
    view.actions.next()
    if(m.mode==='order'){
      for(const row of m.items)assert.ok(view.body.includes(row.quote))
      view.actions.next()
    }
    const state=checkpoint.archiveDesk
    if(m.mode==='match'){
      const chosen=state.order[2]
      view.actions.drawer1()
      view.actions.back()
      view.actions['drawer'+state.order.indexOf(chosen)]()
      assert.equal(currentCard(m,state).id,chosen)
    }
    if(m.mode==='restore')assert.match(view.body,/Use the word bank/)
    const pick=id=>view.actions['record'+state.deck.indexOf(id)]()
    const wrong=state.deck.find(id=>id!==currentCard(m,state).id)
    pick(wrong)
    assert.ok(nodes['#tip'].textContent)
    assert.equal(nodes['.archive-proof'],undefined)
    play()
    assert.ok(!view.actions.back)
    pick(wrong)
    assert.equal(nodes['.archive-proof'].textContent,currentCard(m,state).quote)
    for(let i=0;i<m.items.length+1;i++){
      if(m.mode==='match'&&i>0&&i<m.items.length)view.actions['drawer'+i]()
      const card=currentCard(m,state)
      assert.ok(view.body.includes(card.target))
      pick(card.id)
    }
    assert.equal(finished,0)
    if(m.mode==='restore')assert.match(view.body,/proof-sheet/)
    view.actions.finish()
    assert.equal(finished,1)
  }
})

test('The bookshelf keeps swaps across ABC and saves, locks a correct prefix and reviews a miss once',async()=>{
  const m=await one([dates])
  const [a,b,c]=m.solution
  let checkpoint={archiveDesk:{...newDesk(m),deck:[c,a,b]}},view,stored
  const nodes={},dialog={dataset:{},querySelector:key=>nodes[key]??={
    classList:{add(){}},focus(){},scrollIntoView(){},querySelectorAll:()=>[]
  }}
  const play=quick=>archiveEncounter(m,2,{
    dialog,checkpoint,quick,show:(title,body,actions)=>{view={title,body,actions}},
    btn:(key,text)=>'['+key+']'+text,source:archiveEvidence,
    save:()=>{stored=JSON.stringify(checkpoint)},finish(){},advance(){}
  })
  play(false)
  assert.match(view.title,/timeline/)
  view.actions.swap0()
  view.actions.swap1()
  checkpoint=JSON.parse(stored)
  assert.deepEqual(checkpoint.archiveDesk.shelf,[a,c,b])
  assert.ok(!stored.includes('Pier'))
  play(true)
  assert.ok(view.actions.record0)
  play(false)
  view.actions.check()
  assert.equal(checkpoint.archiveDesk.index,1)
  assert.equal(view.actions.swap0,undefined)
  assert.match(nodes['#tip'].textContent,/locked in/)
  view.actions.check()
  assert.equal(nodes['.archive-proof'].textContent,currentCard(m,checkpoint.archiveDesk).quote)
  assert.deepEqual(checkpoint.archiveDesk.missed,[b])
  view.actions.swap1()
  view.actions.swap2()
  view.actions.check()
  assert.equal(checkpoint.archiveDesk.shelf,undefined)
  assert.match(view.body,/Second look/)
  view.actions['record'+checkpoint.archiveDesk.deck.indexOf(b)]()
  assert.ok(view.actions.finish)
  assert.equal(checkpoint.archiveDesk.index,4)
})
