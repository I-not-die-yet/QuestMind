// Evaluate the release filter on exactly the same raw model output as V1.
// No network or model. Fail if the actual importer wants a different request.
import {prepareAdventure} from '../../adventure/import-cases.js'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

export async function replay(original,note){
  const {calls,input,id}=original
  const digest=s=>createHash('sha256').update(s).digest('hex')
  const source=note.lines.join('\n')
  assert.equal(digest(source),input)
  const observed=[]
  let stage
  function reply(role,params){
    const call=calls[observed.length]
    observed.push([role,digest(JSON.stringify(params))])
    if(call?.status!==200)throw Error('Unavailable')
    return role==='rank'?JSON.parse(call.reply):call.reply
  }
  const ask=(role,task='missions')=>prompt=>reply(role,{prompt,task})
  const {missions,warnings}=await prepareAdventure([source],{
    storyCases:true,onStage:s=>{stage=s},askRoute:ask('route'),askMission:ask('mission'),
    ask:ask('maths','plan'),askField:ask('field','field'),askStory:p=>ask(stage)(p),
    rank:(queries,passages)=>reply('rank',{queries,passages})
  })
  assert.deepEqual(observed,calls.map(c=>[c.role,c.request]),id)
  for(const [i,m] of missions.entries()){
    const v1=original.missions[i]
    assert.equal(m.mode,v1.mode)
    assert.deepEqual(m.solution,v1.solution)
    for(const [j,row] of m.items.entries()){
      const before=v1.items[j]
      if(row.origin==='generated'||before.origin!=='generated')assert.deepEqual(row,before)
      else assert.deepEqual(row,{...before,report:before.target,origin:'excerpt'})
    }
  }
  assert.equal(missions.length,original.missions.length)
  return {id,input,calls,missions,warnings,arm:'release'}
}
