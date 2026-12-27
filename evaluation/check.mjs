// Replay the original requests before running this check (see README).
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {play} from './play.mjs'
import {clueKey} from '../adventure/ai/knowledge-source.js'
import notes from './notes.json' with {type:'json'}

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8').trim().split('\n').map(l=>JSON.parse(l))
const rows=read('capture.jsonl')
const arms=['A','B','C']
assert.deepEqual(rows.map(r=>r.id+r.arm),notes.flatMap(t=>arms.map(arm=>t.id+arm)))
const initial=read('baseline.jsonl')
assert.deepEqual(initial.map(r=>r.id+r.arm),rows.slice(0,18).map(r=>r.id+r.arm))
assert.equal(initial.flatMap(r=>r.missions).flatMap(m=>m.items).filter(i=>i.origin==='generated').length,0)

const stats={}
for(const {id,arm,missions,calls} of rows){
  const t=notes.find(t=>t.id===id)
  const generated=missions.flatMap(m=>m.items).filter(i=>i.origin==='generated')
  if(arm==='A')assert.equal(calls.length,0)
  if(arm==='B')assert.ok(calls.every(c=>c.role==='route'))
  if(arm!=='C')assert.equal(generated.length,0)
  if(t.expected==='no-mission'){
    assert.equal(missions.length,0)
    continue
  }
  assert.equal(missions.length,1,id+arm)
  const [m]=missions
  assert.deepEqual(m.solution,m.items.map(row=>row.id))
  assert.equal(new Set(m.solution).size,t.lines.length)
  assert.deepEqual(m.items.map(row=>row.quote),t.lines)
  for(const item of m.items){
    assert.equal(item.page,1)
    assert.equal(item.quote,item.label+': '+item.target+'.')
    if(item.origin==='generated'){
      assert.equal(m.mode,'wire')
      assert.notEqual(item.report,item.target)
      assert.ok(m.items.every(row=>!clueKey(item.report).includes(clueKey(row.label))))
      assert.ok(calls.some(c=>c.role==='writeScene'&&c.status===200&&c.reply.includes(item.report)))
      assert.ok(calls.some(c=>c.role==='checkScene'&&c.status===200))
    }else if(m.mode==='wire')assert.equal(item.report,item.target)
  }
  const proofs=m.mode==='wire'?play(m):0
  assert.equal(proofs,generated.length)
  if(t.expected==='no-draft'){
    assert.equal(proofs,0)
    continue
  }
  const stat=stats[id[0]+arm]??={routes:0,quotes:0,eligible:0,drafts:0,proofs:0,sets:0}
  stat.routes+=Number(t.expected===m.mode)
  stat.quotes+=m.items.length
  stat.drafts+=generated.length
  if(t.expected==='wire'){
    stat.eligible+=t.lines.length
    stat.proofs+=proofs
    stat.sets+=Number(proofs>0)
  }
}
console.table(stats)
console.log('Both safeguards passed in all three arms. Quality review is separate.')
