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
const arms=['offline','v1','v2','release']
const [filter,mode]=process.argv.slice(2)
assert(!filter||['development','independent'].includes(filter))
for(const split of filter?[filter]:['development','independent']){
  const notes=JSON.parse(read(split==='development'?'../notes.json':'independent-notes.json'))
  const rows=read(split+'.jsonl').split('\n').map(l=>JSON.parse(l))
  for(const r of rows.filter(r=>r.arm==='v1'))rows.push(await replay(r,notes.find(t=>t.id===r.id)))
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
      if(!missions.length)continue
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
        cards.set(key,[t.id,item.label,item.report])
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
    for(const [key,card] of [...cards].sort())console.log([key,...card].join('\t'))
  }else{
    assert.equal(review.size,cards.size)
    console.log(split,JSON.stringify(stats))
    if(mode==='--detail')console.table(byGroup)
  }
}
