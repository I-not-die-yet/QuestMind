import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {play} from '../play.mjs'
import {replay} from './release.mjs'
import {clueKey} from '../../adventure/ai/knowledge-source.js'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8').trim()
const hash=s=>createHash('sha256').update(s).digest('hex')
const median=a=>{
  const b=a.toSorted((x,y)=>x-y)
  return (b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2
}
const splits=['development','independent','new']
const [arg,option]=process.argv.slice(2)
const [filter,mode]=arg==='--routes'?[null,arg]:[arg,option]
const routes={}
assert(!filter||splits.includes(filter))
for(const split of filter?[filter]:splits){
  const fresh=split==='new'
  const arms=fresh?['offline','v1','current']:['offline','v1','v2','release']
  const notes=JSON.parse(read(split==='development'?'../notes.json':split+'-notes.json'))
  const rows=read(split+'.jsonl').split('\n').map(l=>JSON.parse(l))
  assert.equal(rows.length,notes.length*3)
  for(const r of rows.filter(r=>r.arm==='v1')){
    const screened=await replay(r,notes.find(t=>t.id===r.id))
    if(!fresh)rows.push(screened)
    // Check the reported same-reply result on the published capture only.
    // The scores below always use the actual live current arm for this set.
    else if(mode==='--same-replies'){
      const live=rows.find(t=>t.id===r.id&&t.arm==='current')
      assert.deepEqual(screened.missions,live.missions,r.id)
    }
  }
  if(fresh&&mode==='--same-replies')console.log('Matched all '+notes.length+' live mission lists using only V1 replies.')
  const review=new Map(),cards=new Map()
  if(mode!=='--cards'){
    for(const line of read(split+'.tsv').split('\n').slice(1)){
      const [id,application,fidelity,leak,reason]=line.split('\t')
      assert(!review.has(id)&&/^[01]{3}$/.test(application+fidelity+leak)&&reason)
      review.set(id,{application:+application,fidelity:+fidelity,leak:+leak,pass:+(application+fidelity+leak==='110')})
    }
  }
  const stats={},byGroup={}
  for(const arm of arms){
    const count={routes:0,groups:0,quoted:0,lines:0,eligible:0,accepted:0,mechanics:0,
      application:0,fidelity:0,leak:0,pass:0,groupsWithPass:0,wireGroups:0,requests:0,errors:0}
    const data=rows.filter(r=>r.arm===arm)
    assert.deepEqual(data.map(r=>r.id),notes.map(t=>t.id))
    const times=[]
    for(const [i,t] of notes.entries()){
      const {id,input,calls,missions,ms}=data[i]
      assert.equal(input,hash(t.lines.join('\n')))
      if(arm==='offline')assert.equal(calls.length,0)
      count.requests+=calls.length
      count.errors+=calls.filter(c=>c.status!==200).length
      const safeguard=t.expected.startsWith('no-')
      const m=missions[0],eligible=t.expected==='wire'
      if(!safeguard){
        if(arm!=='release')times.push(ms)
        count.groups++
        count.lines+=t.lines.length
        count.routes+=Number(missions.length===1&&t.expected===m?.mode)
      }
      if(eligible){
        count.eligible+=t.lines.length
        count.wireGroups++
      }
      if(t.expected==='no-mission')assert.equal(missions.length,0)
      if(!missions.length){
        ;(byGroup[id]??={})[arm]='missing'
        continue
      }
      assert.equal(missions.length,1)
      assert.deepEqual(m.solution,m.items.map(r=>r.id))
      assert.equal(new Set(m.solution).size,m.items.length)
      const generated=m.items.filter(r=>r.origin==='generated')
      if(arm==='offline'||safeguard)assert.equal(generated.length,0)
      if(generated.length)assert.equal(m.mode,'wire')
      const played=m.mode==='wire'?play(m):0
      assert.equal(played,generated.length)
      let passed=0
      for(const item of m.items){
        assert.equal(item.page,1)
        assert.equal(item.quote,item.label+': '+item.target+'.')
        assert(t.lines.includes(item.quote))
        if(!safeguard)count.quoted++
        if(item.origin!=='generated'){
          if(m.mode==='wire')assert.equal(item.report,item.target)
          continue
        }
        assert(m.items.every(row=>!clueKey(item.report).includes(clueKey(row.label))))
        assert(calls.some(c=>c.role==='writeScene'&&c.status===200&&c.reply.includes(item.report)))
        assert(calls.some(c=>c.role==='checkScene'&&c.status===200))
        // Identical drafts against the same meanings receive one grade across versions.
        const key=hash(JSON.stringify([t.lines,item.quote,item.report])).slice(0,8)
        if(!cards.has(key))cards.set(key,[t.id,item.label,item.report,[]])
        cards.get(key)[3].push(arm)
        if(!eligible||mode==='--cards')continue
        const grade=review.get(key)
        assert(grade,'Missing grade '+key)
        for(const k of Object.keys(grade))count[k]+=grade[k]
        passed+=grade.pass
      }
      if(eligible){
        count.accepted+=generated.length
        count.mechanics+=played
        count.groupsWithPass+=Number(passed>0)
      }
      ;(byGroup[id]??={})[arm]=m.mode+' '+passed+'/'+generated.length
    }
    stats[arm]={...count,medianMs:times.length?+median(times).toFixed(2):null}
  }
  if(mode==='--cards'){
    for(const [key,card] of [...cards].sort())console.log([key,...card.slice(0,3)].join('\t'))
  }else{
    assert.equal(review.size,cards.size)
    for(const key of cards.keys())assert(review.has(key),'Missing review '+key)
    if(mode==='--routes'){
      const find=(id,arm)=>rows.find(r=>r.id===id&&r.arm===arm).missions[0]?.mode
      for(const {id,expected} of notes){
        if(expected.startsWith('no-'))continue
        const off=find(id,'offline')===expected
        const on=find(id,fresh?'current':'release')===expected
        for(const label of [expected,split,'all']){
          const totals=routes[label]??={sets:0,offline:0,assisted:0,gained:0,lost:0}
          totals.sets++
          totals.offline+=Number(off)
          totals.assisted+=Number(on)
          totals.gained+=Number(on&&!off)
          totals.lost+=Number(off&&!on)
        }
      }
      continue
    }
    if(mode==='--reports'){
      for(const [key,card] of [...cards].sort())console.log([key,...card,review.get(key).pass?'PASS':'FAIL'].join('\t'))
      continue
    }
    console.log(split,JSON.stringify(stats))
    if(mode==='--detail')console.table(byGroup)
  }
}
if(mode==='--routes')console.table(routes)
