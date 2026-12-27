import test from 'node:test'
import assert from 'node:assert/strict'
import {remember,suggest,resolvePractice,exercise,postPractice,mathSkill} from '../adventure/adaptive.js'
import {caseFiles,importNotice} from '../adventure/desk.js'
import {startRounds,fileRound,progress} from '../adventure/rounds.js'
import {prepareAdventure} from '../adventure/import-cases.js'
import {harbourNotes,signalNotes} from '../adventure/quest-engine.js'
import {edition,newPost} from '../adventure/startup.js'
import {calculate,money} from '../src/maths.js'

const load=async text=>(await prepareAdventure([text],{storyCases:true})).missions
const setup=missions=>({...startRounds(missions),done:[]})

test('Only completed cases offer practice. Two mistakes on one skill count once. A later win still offers the earlier skill.',()=>{
  const a={id:'cafe',base:100,rise:20,cut:20},b={id:'market',base:80,rise:0,cut:25}
  const g=setup([a,b])
  assert.equal(suggest(g),undefined)
  remember(g,a,'base');remember(g,a,'base')
  assert.equal(suggest(g),undefined)
  g.done.push('cafe')
  const first=suggest(g)
  assert.equal(first.m,a)
  assert.match(exercise(first).prompt,/25%/)
  remember(g,b,'share')
  g.done.push('market')
  assert.equal(suggest(g).m,a)
  const stars=progress(g)
  resolvePractice(g,first,true)
  assert.equal(suggest(g).m,b)
  resolvePractice(g,suggest(g),false)
  const next=suggest(g)
  assert.equal(next.m,a)
  assert.notEqual(exercise(next).prompt,exercise(first).prompt)
  resolvePractice(g,next,false)
  assert.equal(suggest(g),undefined)
  assert.deepEqual(progress(g),stars)
})

test('A wrong final price only triggers a specific skill if the amount is evidence for it',()=>{
  const cafe={id:'cafe',base:100,rise:20,cut:20}
  const bank={id:'bank',base:200,rise:10,cut:0}
  assert.equal(mathSkill(cafe,10000),'base')
  assert.equal(mathSkill(cafe,2400),'saving')
  assert.equal(mathSkill(cafe,12000),'total')
  assert.equal(mathSkill(bank,24000),'interest')
  assert.equal(mathSkill(bank,22000),'total')
  assert.equal(mathSkill({id:'market',mode:'reverse'},8000),'reverse')
})

test('The mixed upload previews the route for each game alongside its own source lines',async()=>{
  const html=caseFiles(await load(harbourNotes),()=>'')
  assert.deepEqual([...html.matchAll(/data-start="(\w+)" data-end="(\w+)"/g)].map(m=>m.slice(1)),
    [['bridge','castle'],['harbour','island'],['bridge','academy']])
  assert.equal(html.match(/View source lines/g).length,3)
})

test('Unclear funding surfaces the backend explanation, leaving unrelated warnings in import details',()=>{
  const note='Harbour Post needs two or three distinct funding models with clear evidence of who pays.'
  assert.equal(importNotice(['Another warning',note]),note)
  assert.equal(importNotice(['Another warning']),undefined)
})

test('A fresh market example targets percentages, savings, or a lost price separately',()=>{
  const m={id:'market',base:80,rise:0,cut:25}
  const get=key=>exercise({m,ticket:{key,turn:0}})
  assert.equal(get('share').answers[0],'70%')
  assert.equal(get('saving').answers[0],'$36')
  assert.equal(get('total').answers[0],'$84')
  assert.equal(get('reverse').answers[0],'$120')
  assert.match(get('reverse').prompt,/\$84/)
  assert.doesNotMatch(get('reverse').prompt,/\$120/)
  for(const key of ['share','saving','total','reverse'])assert.equal(new Set(get(key).answers).size,3)
  const bank={id:'bank',base:200,rise:10,cut:0}
  assert.equal(exercise({m:bank,ticket:{key:'interest',turn:0}}).answers[0],'$420')
  assert.equal(exercise({m:bank,ticket:{key:'total',turn:0}}).answers[0],money(calculate({...bank,base:400,rise:5}).total))
})

test('Shared archive IDs stay tied to their original source across filing, reload and a new upload',async()=>{
  const g=setup(await load(harbourNotes))
  const post=g.missions[0],id=post.days[0].id
  remember(g,post,id)
  assert.ok(fileRound(g,post))
  const order=g.missions[0]
  remember(g,order,'a')
  assert.ok(fileRound(g,order))
  const copy=JSON.parse(JSON.stringify(g))
  const chosen=suggest(copy)
  assert.equal(chosen.m.mode,'startup')
  const original=JSON.stringify(chosen.m)
  const p=postPractice(chosen)
  assert.equal(p.days.length,1)
  assert.equal(p.days[0].id,id)
  assert.notEqual(p.days[0].event,post.days[0].event)
  const day=edition(p,newPost())
  assert.equal(day.row.channel,post.items.find(x=>x.id===id).channel)
  assert.equal(JSON.stringify(chosen.m),original)
  resolvePractice(copy,chosen,false)
  const record=exercise(suggest(copy))
  assert.equal(record.proof.quote,order.items[0].quote)
  assert.equal(record.answers[0],order.items[0].label)
  assert.ok(record.answers.length>=2)
  assert.ok(!record.answers.includes(order.items[1].label))
  assert.deepEqual(progress(copy),{solved:2,total:3})
  assert.equal(suggest(setup(await load(harbourNotes))),undefined)
})

test('Reversal uses only the missed row and choices in the same group. Single gaps require recall.',async()=>{
  const [m]=await load(signalNotes)
  const check=exercise({m,ticket:{key:m.items[1].id,turn:0}})
  assert.ok(check.prompt.includes(m.items[1].label))
  assert.equal(check.answers[0],m.items[1].target)
  assert.ok(check.answers.every(text=>m.items.some(row=>row.target===text)))
  const row={id:'a',label:'Harbour',target:'A ___ shelters ships.',quote:'A Harbour shelters ships.',page:3}
  const gap=exercise({m:{id:'archive',mode:'restore',items:[row]},ticket:{key:'a',turn:0}})
  assert.deepEqual(gap.answers,['Harbour'])
  assert.equal(gap.proof.page,3)
})

test('Field practice varies the missed link or device without borrowing another note',()=>{
  const m={id:'forest',chain:['Grass','Rabbit','Fox']}
  const link=exercise({m,ticket:{key:'link2',turn:0}})
  assert.match(link.prompt,/Fox/)
  assert.equal(link.answers[0],'Rabbit')
  const device={id:'academy',persistent:'SSD',volatile:'RAM'}
  assert.equal(exercise({m:device,ticket:{key:'save',turn:0}}).answers[0],'SSD')
  assert.equal(exercise({m:device,ticket:{key:'work',turn:0}}).answers[0],'RAM')
})
