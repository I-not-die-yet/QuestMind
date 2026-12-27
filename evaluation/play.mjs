import assert from 'node:assert/strict'
import {archiveEncounter,archiveEvidence,currentCard} from '../adventure/archive.js'

export function play(m){
  const checkpoint={},nodes={},dialog={dataset:{},querySelector:k=>nodes[k]??={scrollIntoView(){}}}
  let title,actions,body,proofs=0
  archiveEncounter(m,1,{dialog,checkpoint,save(){},source:archiveEvidence,btn:(k,t)=>t,
    show:(t,html,events)=>{title=t;actions=events;body=html}})
  const state=checkpoint.archiveDesk
  const pick=(deck,id)=>actions['record'+state[deck].indexOf(id)]()
  for(let i=0;i<m.items.length;i++){
    const card=currentCard(m,state)
    assert.equal(title,'Pick the missing heading')
    assert.ok(body.includes(card.report))
    pick('deck',card.id)
    if(card.origin==='generated'){
      assert.equal(title,'Which line supports it?')
      const wrong=state.evidenceDeck.find(id=>id!==card.id)
      pick('evidenceDeck',wrong)
      assert.equal(state.index,i)
      assert.ok(!state.confirmed&&state.missed.includes(card.id))
      assert.match(nodes['#tip'].textContent,/Try a different line/)
      pick('evidenceDeck',card.id)
      proofs++
    }
    assert.equal(title,'Cleared for print')
    assert.ok(body.includes(card.quote)&&body.includes('Page 1'))
    actions.resolve()
  }
  for(let i=0;i<proofs;i++){
    assert.ok(body.includes('Second look'))
    pick('deck',currentCard(m,state).id)
    actions.resolve()
  }
  assert.equal(title,'Edition ready')
  return proofs
}
