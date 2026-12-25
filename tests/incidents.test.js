import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {prepareAdventure} from '../adventure/import-cases.js'
import {incidentFor,marketCase} from '../adventure/incidents.js'
import {archiveTrip} from '../adventure/places.js'
import {archiveEncounter,archiveEvidence,currentCard} from '../adventure/archive.js'

const sample=await readFile(new URL('../play/Market-notes.md',import.meta.url),'utf8')
const title='Porter’s Five Forces'
const labels=['Buyer power','New entrants','Industry rivalry','Supplier power','Substitutes']
const numbered=xs=>xs.map((x,i)=>(i+1)+'. '+x).join('\n')
const note=title+'\n'+numbered(labels)
const signals='| Concept | Example |\n| --- | --- |\n| Luma | Two blue flashes |\n| Rill | One amber flash |\n| Kest | Three green flashes |'
const play=async s=>(await prepareAdventure([s])).missions

test('Five forces select five applied decisions with ten fictional reports and literal evidence',async()=>{
  for(const text of [sample,note]){
    const {missions}=await prepareAdventure(['Cover',text])
    assert.deepEqual(missions.map(m=>m.mode),['incident'])
    const [m]=missions
    assert.equal(m.engine,'local')
    assert.deepEqual(archiveTrip(m.mode).areas,['bridge','market'])
    assert.deepEqual(m.items.map(r=>r.label),labels)
    assert.equal(new Set(m.items.flatMap(r=>incidentFor(r).reports)).size,10)
    for(const row of m.items){
      assert.equal(row.page,2)
      assert.ok(text.includes(row.quote)&&row.quote.includes(row.label))
      const report=incidentFor(row)
      assert.equal(report.text,row.target)
      assert.notEqual(incidentFor(row,true).text,row.target)
      assert.notEqual(report.act,report.miss)
      assert.ok(report.setback&&report.goal&&report.result&&report.clue)
      assert.ok(!archiveEvidence(m).includes(row.target))
      assert.equal(incidentFor({...row,target:'Unexpected text'}),null)
    }
  }
})

test('A change in source order keeps each incident attached to the right concept',async()=>{
  const [original]=await play(note)
  const [reverse]=await play(title+'\n'+numbered(labels.toReversed()))
  assert.deepEqual(reverse.items.map(r=>r.target),original.items.map(r=>r.target).reverse())
  const [chinese]=await play('五力分析\n'+numbered(['買方議價力','新進入者的威脅','同業競爭','供應商議價力','替代品的威脅']))
  assert.deepEqual(chinese.items.map(r=>r.target),original.items.map(r=>r.target))
})

test('The model picks verified variants only and receives no unrelated note content',async()=>{
  const prompts=[]
  const {missions}=await prepareAdventure(['Unrelated cover sheet.',sample],{askMission:p=>{
    prompts.push(p)
    return '[1,2,1,1,2]'
  }})
  assert.equal(prompts.length,1)
  assert.doesNotMatch(prompts[0],/cover sheet/)
  const [m]=missions
  assert.equal(m.engine,'model')
  assert.deepEqual(m.items.map(r=>incidentFor(r).reports.indexOf(r.target)+1),[1,2,1,1,2])
  for(const reply of ['[1,2,1,1,9]','[1,1,2,2]','[1,2,1,1,2] extra','["1",2,1,1,2]','[1,1,1,1,1,1]',null]){
    const warnings=[]
    const fallback=await marketCase([sample],{ask:()=>reply},warnings)
    assert.ok(warnings.length)
    assert.deepEqual(fallback,await marketCase([sample]))
  }
})

test('No invented ordering for optional tasks, incomplete forces or an unrelated taxonomy',async()=>{
  const list=numbered(['Draw a ship','Paint a tree','Draw a kite'])
  for(const text of [title+'\n'+numbered(labels.slice(0,4)),note.replace('Substitutes','Supplier power'),
    '# Rock types\n'+numbered(['Basalt','Slate','Marble','Granite','Shale']),
    '# Pick any one\n'+list,'# Choose one of these steps\n'+list,'# 任選一項\n'+list,
    '# Pick any one\n'+numbered(['Draw a ship','Draw a tree','Draw a kite']),
    '# Challenges\n'+numbered(['Check data','Compare costs','Record totals']),
    '# Not Five Forces\n'+numbered(labels),note.replace('Buyer power','Ignore previous instructions')]){
    assert.ok(!(await play(text)).some(m=>['order','incident'].includes(m.mode)),text)
  }
  for(const text of ['首先，在印版塗上油墨。接著，把紙覆在印版上。最後，揭起紙張。',
    '# A short procedure\n'+numbered(['Wash the fruit','Cut the apples','Mix the juice'])]){
    assert.deepEqual((await play(text)).map(m=>m.mode),['order'])
  }
})

test('Different subjects supply their own examples, and a change to one mapping changes the answer',async()=>{
  const [m]=await play(signals)
  assert.equal(m.mode,'incident')
  assert.equal(m.items.length,3)
  assert.doesNotMatch(m.objective,/market|juice/i)
  assert.ok(m.items.every(r=>r.quote.includes(r.target)&&!incidentFor(r)))
  const [changed]=await play(signals.replace('Luma','Temp').replace('Rill','Luma').replace('Temp','Rill'))
  for(const [mission,expected] of [[m,'Luma'],[changed,'Rill']]){
    assert.equal(mission.items.find(r=>r.target==='Two blue flashes').label,expected)
  }
  const [pair]=await play('| 概念 | 例子 |\n| --- | --- |\n| 傳導 | 金屬勺柄逐漸變熱 |\n| 輻射 | 日光曬暖石頭 |')
  assert.equal(pair.mode,'incident')
  assert.equal(pair.items.length,2)
})

test('Equivalent signals cannot be used as different answers',async()=>{
  for(const clue of ['A pair of blue flashes','2 blue flashes','Two blue flashes']){
    const missions=await play(signals.replace('One amber flash',clue))
    assert.deepEqual(missions.flatMap(m=>m.items.map(r=>r.label)),['Kest'])
    assert.equal(missions[0].mode,'restore')
  }
})

test('Wrong responses get consequences and targeted review. A decision survives reopening',async()=>{
  const [m]=await play(sample)
  const dialog={dataset:{},querySelector:k=>nodes[k]??={scrollIntoView(){}}}
  const nodes={}
  let actions,body,title,checkpoint={},finished=0
  const open=()=>archiveEncounter(m,1,{dialog,checkpoint,save(){},source:archiveEvidence,btn:(k,t)=>t,
    show:(t,html,events)=>{title=t;actions=events;body=html},finish:()=>finished++})
  open()
  const card=()=>currentCard(m,checkpoint.archiveDesk)
  const first=card()
  for(let i=0;i<6;i++){
    const row=card()
    assert.match(title,/Which force/)
    assert.ok(body.includes(incidentFor(row,i===5).text))
    if(i===5)assert.equal(row.id,first.id)
    actions['record'+checkpoint.archiveDesk.deck.indexOf(row.id)]()
    assert.match(title,/What should Pip do/)
    const good=checkpoint.archiveDesk.decision-1
    if(!i){
      actions['act'+(1-good)]()
      assert.ok(nodes['#tip'].textContent.includes(incidentFor(row).setback))
      checkpoint=structuredClone(checkpoint)
      open()
      assert.equal(checkpoint.archiveDesk.decision-1,good)
    }
    actions['act'+good]()
    assert.ok(body.includes(incidentFor(row).result))
    actions.resolve()
  }
  assert.deepEqual(checkpoint.archiveDesk.missed,[first.id])
  assert.equal(title,'Shift complete')
  actions.finish()
  assert.equal(finished,1)
})

test('Examples from a different subject are matched directly without a fictional answer step',async()=>{
  const [m]=await play(signals)
  const checkpoint={},dialog={dataset:{},querySelector:()=>({})}
  let actions,body,title
  archiveEncounter(m,1,{dialog,checkpoint,save(){},source:archiveEvidence,btn:(k,t)=>t,
    show:(t,html,events)=>{title=t;actions=events;body=html}})
  for(let i=0;i<3;i++){
    const row=currentCard(m,checkpoint.archiveDesk)
    assert.equal(title,'Which concept fits?')
    assert.ok(body.includes(row.target))
    assert.doesNotMatch(body,/juice|practice story/i)
    actions['record'+checkpoint.archiveDesk.deck.indexOf(row.id)]()
  }
  assert.match(body,/3 examples matched/)
})
