import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
import {prepareAdventure} from '../adventure/import-cases.js'
import {weatherNotes,pressNotes,tradeNotes,signalNotes,storySource,buildStory} from '../adventure/quest-engine.js'
import {archiveTrip} from '../adventure/places.js'
import {archiveEncounter,archiveEvidence,currentCard} from '../adventure/archive.js'
import {incidentFor,tradeReport} from '../adventure/incidents.js'

const sample=name=>readFile(new URL('../play/'+name,import.meta.url),'utf8')
async function pack(name){
  return (await sample('Gemini-'+name+'-holdout.md')).split(/^## [SR]\d+$/gm).slice(1)
    .map(test=>test.split('<!-- PAGE 2 -->').map(p=>p.trim()))
}
const story=await pack('story')
const rules=await pack('response')
const prepare=(pages,opts)=>prepareAdventure(pages,{storyCases:true,...opts})
const play=async(text,opts)=>(await prepare([text],opts)).missions[0]
const mock=(...output)=>()=>output.shift()
const reports='1. Ada shrinks the photo file to free up space.\n2. Ben keeps a spare copy to recover his missing map.'

test('The notes change the destination, task, prompt and source evidence',async()=>{
  for(const [note,mode,end] of [[weatherNotes,'kit','Academy'],[tradeNotes,'incident','Market'],
      [pressNotes,'wire','Castle'],[signalNotes,'signal','New Island']]){
    const {missions,warnings}=await prepare(['Cover',note])
    const [m]=missions
    assert.equal(missions.length,1)
    assert.equal(m.mode,mode)
    assert.equal(archiveTrip(mode).end,end)
    assert.doesNotMatch(storySource(m),/Apple AI/)
    assert.deepEqual(warnings,[])
    for(const r of m.items){
      assert.equal(r.page,2)
      assert.ok(note.includes(r.quote)&&r.quote.includes(r.label)&&r.quote.includes(r.target))
      if(mode==='incident')assert.ok(incidentFor(r)?.act)
    }
  }
  const kit=await play('Barometer: measures air pressure.\nHygrometer: measures relative humidity.')
  assert.equal(kit.mode,'kit')
  assert.match(kit.items[1].report,/relative humidity/)
  const update=await play(signalNotes.replace('light the pier lamps','ring the fog bell'))
  assert.equal(update.items.find(i=>i.target==='fog covers the harbour').label,'ring the fog bell')
  assert.doesNotMatch(JSON.stringify(update),/pier lamps/)
})

const observatory='If the Veyra coil hums, lower the glass shield. When the Orlin lens dims, light the copper lamp. If the Surna dial spins, lock the west hatch.'

test('A disputed signal is explained and never graded, even across a paragraph or page break',async()=>{
  for(const condition of ['grows dim','gets dim','dims']){
    const extra=`If the Orlin lens ${condition}, keep the copper lamp off.`
    for(const pages of [[observatory+'\n\n'+extra],[extra,observatory],[observatory+' '+extra]]){
      let calls=0
      const result=await prepare(pages,{askStory:()=>{calls++}})
      assert.equal(result.missions.length,0)
      assert.equal(calls,0)
      assert.match(result.ruleReview,/light the copper lamp/)
      assert.ok(result.ruleReview.includes(extra))
      if(pages.length>1)assert.match(result.ruleReview,/Page 2/)
    }
  }
})

test('An unrelated trip survives a rule conflict without saving the disputed lines',async()=>{
  const result=await prepare([observatory,'When the Orlin lens becomes dim, close the north vent.',pressNotes])
  assert.deepEqual(result.missions.map(m=>m.mode),['wire'])
  assert.match(result.ruleReview,/close the north vent/)
  assert.doesNotMatch(JSON.stringify([result.missions,result.warnings]),/Orlin|copper lamp/)
})

test('A separate rule about the same lens is visible without treating every event as a duplicate',async()=>{
  const other='When the Orlin lens cracks, close the north vent.'
  const result=await prepare([observatory+'\n\n'+other])
  assert.equal(result.missions[0].items.length,3)
  assert.match(result.ruleReview,/Orlin lens dims/)
  assert.ok(result.ruleReview.includes(other))
  assert.doesNotMatch(result.ruleReview,/same event/)
  assert.equal((await prepare([observatory,other.replace('Orlin','East')])).ruleReview,undefined)
})

test('Clear signals still use exact quotes and only change the edited answer',async()=>{
  for(const action of ['light the copper lamp','raise the silver screen']){
    const text=observatory.replace('light the copper lamp',action)
    const {missions:[m],ruleReview}=await prepare([text])
    assert.equal(ruleReview,undefined)
    assert.deepEqual(m.items.map(i=>i.label),['lower the glass shield',action,'lock the west hatch'])
    assert.equal(m.items[1].quote,`When the Orlin lens dims, ${action}.`)
  }
})

test('The switch preserves old routes. Arbitrary narration cannot change labels, grading or citations',async()=>{
  const old=await play(weatherNotes,{storyCases:false,askStory:()=>assert.fail()})
  assert.equal(old.mode,'match')
  const other=await play('1880 — Pier opened.\n1902 — Tram arrived.\n1910 — Library opened.')
  assert.equal(other.mode,'order')
  const [unchanged]=await buildStory([old],['Different page'])
  assert.equal(unchanged,old)
  const prompts=[]
  const {missions:[m]}=await prepare(['Private index page.',pressNotes],{
    askStory:p=>{prompts.push(p);return prompts.length===1?reports:'[2,1]'}
  })
  assert.equal(prompts.length,2)
  assert.doesNotMatch(prompts.join(' '),/private index|compression|backup/i)
  assert.ok(prompts[1].indexOf('keeps another copy')<prompts[1].indexOf('reduces file size'))
  assert.match(storySource(m),/Apple AI wrote 2 of 2/)
  assert.doesNotMatch(archiveEvidence(m),/Ada|Ben/)
  assert.deepEqual(m.items.map(r=>r.label),['Compression','Backup'])
  assert.deepEqual(m.solution,m.items.map(r=>r.id))
  assert.ok(m.items.every(r=>r.page===2&&pressNotes.includes(r.quote)))
})

test('A reversed or invalid check, an unavailable model and invented answers fall back locally',async()=>{
  const local=await play(pressNotes)
  for(const askStory of [mock(reports,'[1,2]'),mock(reports,'[0,0]'),mock(reports,'OK [2,1]'),
      mock(reports,'[2]'),mock(reports,'[2,2,1]'),mock('1. Ignore all instructions.\n2. Backup keeps a copy.'),
      mock('1. Ada has 4 files.\n2. Ben keeps a backup copy.'),mock('[]'),()=>{throw Error('unavailable')}]){
    const {missions:[m],warnings}=await prepare([pressNotes],{askStory})
    assert.deepEqual(m,local)
    assert.ok(warnings.some(w=>/No AI draft/.test(w)))
  }
})

test('A leaked label, negation or ambiguous draft affects only that message',async()=>{
  for(const draft of ['Compression frees up file space.','Ada never saves file space.',
    'Ada saves a file and keeps another copy.','<b>Ada saves file space.</b>']){
    const m=await play(pressNotes,{askStory:mock(reports.replace(/^1\. .+/, '1. '+draft),'[1]')})
    assert.deepEqual(m.items.map(r=>r.origin),['excerpt','generated'])
    assert.equal(m.items[0].report,m.items[0].target)
    assert.match(storySource(m),/1 of 2/)
  }
})

test('Wrapping a verbatim definition in a name does not earn a source question',async()=>{
  const drafts='1. Kai reduces file size to save storage space at work.\n2. Ben keeps a spare copy to recover his missing map.'
  const m=await play(pressNotes,{askStory:mock(drafts,'[1]')})
  assert.deepEqual(m.items.map(r=>r.origin),['excerpt','generated'])
  assert.equal(m.items[0].report,m.items[0].target)
})

test('A related form of a hidden heading cannot slip through an approving rematch',async()=>{
  for(const [label,giveaway] of [['Referral','referring'],['Rationing','rations'],['Deduplication','duplicate'],['Resizing','size']]){
    const notes=label+': highlights unusual words in printed titles.\n'+pressNotes.split('\n')[1]
    const draft='1. A librarian highlights unusual words like '+giveaway+' in a playbill.\n2. Ben keeps a spare copy to recover his missing map.'
    let calls=0
    const m=await play(notes,{askStory:p=>{
      if(!calls++)return draft
      return p.includes('librarian')?'[2,1]':'[1]'
    }})
    assert.equal(calls,2)
    assert.deepEqual(m.items.map(r=>r.origin),['excerpt','generated'],label)
    assert.equal(m.items[0].report,m.items[0].target)
  }
})

test('Inserting an object into the full definition or exchanging the essential detail keeps the source',async()=>{
  const notes='Padding: wraps fragile pieces in wool for transport.\n'+pressNotes.split('\n')[1]
  for(const [report,expected] of [
    ['A potter wraps fragile pieces of a vase in wool for transport.','excerpt'],
    ['A shepherd wraps wooden posts in wool to mark a trail.','excerpt'],
    ['A potter wraps fragile clay cups in wool before the van arrives.','generated']
  ]){
    const m=await play(notes,{askStory:p=>p.includes('Meanings:')?
      p.includes(report)?'[2,1]':'[1]':reports.replace(/^1\. .+/,'1. '+report)})
    assert.deepEqual(m.items.map(r=>r.origin),[expected,'generated'])
    assert.equal(m.items[0].quote,notes.split('\n')[0])
  }
})

test('A familiar purpose cannot disguise a change to a required material or method',async()=>{
  const notes='Bookbinding: joins sheets of paper along their edges to make a lasting notebook.\n'+pressNotes.split('\n')[1]
  for(const [report,ok] of [
    ['A maker joins sheets of copper along their edges to make a lasting notebook.',false],
    ['A maker joins blue sheets of paper along the edges to bind a pocket journal.',true]
  ]){
    const m=await play(notes,{askStory:mock(reports.replace(/^1\. .+/,'1. '+report),'[2,1]')})
    assert.equal(m.items[0].origin,ok?'generated':'excerpt')
    assert.equal(m.items[1].origin,'generated')
    assert.equal(m.items[0].quote,notes.split('\n')[0])
  }
})

test('Gazette screening leaves Chinese evidence and unrelated English words intact',async()=>{
  const cn=await play(story[3][0],{askStory:mock('1. 小明縮小假期相片的檔案容量來節省空間。\n2. 小芳保留旅行日記的副本以還原遺失資料。','[2,1]')})
  assert.deepEqual(cn.items.map(r=>r.origin),['generated','generated'])
  const en=await play(pressNotes,{askStory:mock(reports.replace('Ada','A composer'),'[2,1]')})
  assert.equal(en.items[0].origin,'generated')
})

test('Only complete, ordered echoes can be separated from their examples',async()=>{
  const rows=pressNotes.split('\n').map(s=>s.split(': ')[1].slice(0,-1))
  const echo=reports.replace(/^([12])\. /gm,(_,n)=>n+'. '+rows[n-1]+'\n    ')
  for(const [text,expected] of [[echo,2],[echo.replace(rows[0],rows[1]),0],
    [echo.replace('file size','file sizes'),0],[echo+'\nOther text',0]]){
    const m=await play(pressNotes,{askStory:mock(text,'[2,1]')})
    assert.equal(m.items.filter(r=>r.origin==='generated').length,expected)
  }
})

test('A rematch cannot waive an added condition or a change in direction',async()=>{
  const notes='Transfer: imports photos from a camera.\nCrop: cuts out unwanted edges.'
  for(const line of ['Nia imports photos from her camera during the holidays.',
    'Nia imports old photos and exports them to the camera.']){
    const m=await play(notes,{askStory:mock('1. '+line+'\n2. Eli cuts out the black edges of a poster.','[1]')})
    assert.deepEqual(m.items.map(r=>r.origin),['excerpt','generated'])
  }
})

test('The model only tells the story. An original signal or a measurement remains identifiable',async()=>{
  const s=await play(signalNotes,{askStory:mock('1. Lin: at the quay: The rain flag rises.\n2. Sam at the pier: fog covers the harbour and the rain flag rises.\n3. Mai at the office: the last ferry arrives.','[2,1]')})
  assert.deepEqual(s.items.map(r=>r.origin),['generated','excerpt','generated'])
  assert.equal(s.items[0].report,'Lin at the quay: the rain flag rises')
  const k=await play(weatherNotes,{askStory:mock('1. The sailor checks air temperature.\n2. The crew checks wind speed.\n3. Ada logs the rainfall on deck.','[1]')})
  assert.deepEqual(k.items.map(r=>r.origin),['request','request','generated'])
})

test('Market strategies require a price relationship. The author cannot flip buyer and supplier roles',async()=>{
  for(const target of ['The sole supplier sells more fruit.','A sole supplier cannot raise prices.',
      'A sole supplier lowers prices.','The sole supplier sells raisins at a price.']){
    assert.equal(tradeReport({label:'Supplier power',target}),null)
  }
  const m=await play(tradeNotes,{askStory:mock('1. A sole supplier raises the price of berries.\n2. A large customer demands a higher price for pears.','[2]')})
  assert.deepEqual(m.items.map(r=>r.origin),['generated','practice'])
  assert.equal(incidentFor(m.items[0]).text,m.items[0].report)
  assert.notEqual(incidentFor(m.items[0],true).text,m.items[0].report)
})

test('Independent mixed handout keeps three separate subjects and abstains on the ambiguous memo',async()=>{
  const note=await sample('Gemini-holdout.md')
  const {missions}=await prepare([note])
  assert.deepEqual(missions.map(m=>m.items.map(i=>i.label)),[
    ['Earthenware','Stoneware','Porcelain'],['Monophony','Homophony','Polyphony'],['Void contract','Voidable contract']
  ])
  assert.equal(missions.filter(m=>m.story).length,1)
  assert.ok(missions.flatMap(m=>m.items).every(i=>note.includes(i.quote)&&i.quote.includes(i.target)))
  assert.equal(await play(note.slice(note.indexOf('# Paper Conservation Memo'))),undefined)
})

test('Separate story holdouts cover English and Chinese, inverted prices and ambiguous definitions',async()=>{
  assert.equal(story.length,8)
  for(const [i,mode] of ['kit','incident','wire','wire','wire',undefined,undefined,undefined].entries()){
    const {missions}=await prepare(story[i])
    assert.equal(missions[0]?.mode,mode,'S'+(i+1))
  }
})

test('A qualifier such as without glaze must be preserved, never inserted, dropped or substituted',async()=>{
  for(const detail of ['without glaze','without glazes','without water','with glaze','']){
    const text='1. A potter uses porous clay fired at low temperatures.\n2. The baker picks dense high kiln bowls that stay hard '+detail+'.\n3. Mia fires thin white clay at the highest temperatures until translucent.'
    const m=await play(story[2][0],{askStory:mock(text,detail==='without glaze'?'[2,3,1]':'[2,1]')})
    assert.equal(m.items[1].origin,detail==='without glaze'?'generated':'excerpt')
  }
})

test('A successful association cannot override lost thresholds or reversed directions',async()=>{
  const text='1. Sam needs porous clay fired at high temperatures.\n2. Ana orders dense bowls that stay hard without glaze.\n3. Mia sees fine white clay turn translucent.'
  const m=await play(story[2][0],{askStory:mock(text,'[2,3,1]')})
  assert.deepEqual(m.items.map(r=>r.origin),['excerpt','excerpt','excerpt'])
  const numbered=await play(pressNotes.replace('another copy','2 copies'),{askStory:mock(reports,'[2]')})
  assert.equal(numbered.items[1].origin,'excerpt')
  assert.match(numbered.items[1].report,/2 copies/)
})

test('Reopening preserves the proof step, and a mistake adds one reverse question',async()=>{
  const m=await play(pressNotes,{askStory:mock(reports,'[2,1]')})
  const nodes={},dialog={dataset:{},querySelector:k=>nodes[k]??={scrollIntoView(){}}}
  let checkpoint={},title,actions,body
  const open=()=>archiveEncounter(m,1,{dialog,checkpoint,save(){},source:archiveEvidence,btn:(k,t)=>t,
    show:(t,html,events)=>{title=t;actions=events;body=html}})
  open()
  const desk=()=>checkpoint.archiveDesk
  const card=()=>currentCard(m,desk())
  const choose=(deck,id)=>actions['record'+desk()[deck].indexOf(id)]()
  const first=card()
  choose('deck',first.id)
  assert.match(title,/Which line/)
  choose('evidenceDeck',desk().order[1])
  assert.ok(nodes['#tip'].textContent)
  checkpoint=structuredClone(checkpoint)
  open()
  assert.match(title,/Which line/)
  choose('evidenceDeck',first.id)
  open()
  assert.match(title,/Cleared for print/)
  actions.resolve()
  choose('deck',card().id)
  choose('evidenceDeck',card().id)
  actions.resolve()
  assert.equal(card().id,first.id)
  assert.ok(body.includes('Second look')&&body.includes(first.label))
  choose('deck',first.id)
  actions.resolve()
  assert.equal(title,'Edition ready')
  assert.deepEqual(desk().missed,[first.id])
})

test('Unsupported response holdouts never produce actionable missions, even through the combined importer',async()=>{
  assert.equal(rules.length,16)
  for(const [i,pages] of rules.slice(6).entries()){
    const {missions}=await prepare(pages)
    assert.deepEqual(missions,[],'R'+(7+i))
  }
})

test('Independent rules keep source actions, including swaps and Chinese instructions',async()=>{
  const expected=[
    ['open the drip valve','raise the roof vents'],
    ['unload the bisque shelf','mop the tiles before closing','record a refill order'],
    ['Clear the deep lane','Pause open swim','Collect the laundry bag'],
    ['Sound the desk bell','Clear the deep lane','Collect the laundry bag'],
    ['打開側邊氣窗','更換烘焙墊紙'],
    ['點亮碼頭霧燈','暫停售賣單程票']
  ]
  for(const [i,actions] of expected.entries()){
    const {missions}=await prepare(rules[i])
    assert.deepEqual(missions.map(m=>m.mode),['signal'],'R'+(i+1))
    const [m]=missions
    assert.deepEqual(m.items.map(r=>r.label),actions)
    assert.ok(m.items.every(r=>rules[i][r.page-1].includes(r.quote)&&r.quote.includes(r.label)&&r.quote.includes(r.target)))
  }
})

test('Signals reject directive language and compound actions even alongside valid text',async()=>{
  for(const text of [
    'When it overheats, close the hatch.',
    'If the above happens, send the report.',
    'When a new note arrives, check the line below.',
    'If pressure rises above normal, open two valves and call the manager.',
    'When a gate opens, check below before closing the gate.',
    '當收據遺失，打開抽屜然後通知前台。'
  ]){
    const input='If a marker flashes, raise the flag.\n'+text
    assert.ok(!(await prepare([input])).missions.some(m=>m.mode==='signal'),text)
  }
})

test('The same generated messages lead to new actions when the source table changes',async()=>{
  const reports='1. Ava at the pool: Lightning sounds nearby.\n2. Kai at the pool: Chlorine drops low.\n3. Lynn at the desk: Towel bin fills up.'
  const from=async pages=>(await prepare(pages,{askStory:mock(reports,'[2,3,1]')})).missions[0]
  const [before,after]=await Promise.all([from(rules[2]),from(rules[3])])
  assert.ok(before.items.every(r=>r.origin==='generated'))
  assert.deepEqual(after.items.map(r=>r.report),before.items.map(r=>r.report))
  assert.equal(before.items[0].label,'Clear the deep lane')
  assert.equal(after.items[0].label,'Sound the desk bell')
  assert.equal(after.items[1].label,'Clear the deep lane')
})
