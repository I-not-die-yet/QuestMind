// Separate from the glossary study. Replay one recorded event selection and
// enumerate the first issue in both conditions. No model, network or browser.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {prepareAdventure} from '../adventure/import-cases.js'
import {newPost,edition} from '../adventure/startup.js'

const text=readFileSync(new URL('../play/Harbour-studio.md',import.meta.url),'utf8')
async function campaign(askStory){
  const result=await prepareAdventure([text],{storyCases:true,askStory})
  return result.missions.find(m=>m.mode==='startup')
}
const local=await campaign()
const selected=await campaign(()=>'[2,3,5]')
assert.equal(selected.engine,'model')
assert.deepEqual(local.items,selected.items)
assert.deepEqual([local,selected].map(m=>[m.days[0].event,m.days[0].buyers]),[[1,2],[2,1]])
const issue=(m,slots)=>edition(m,{...newPost(),slots})
const tiles=issue(local,[]).choices
assert.deepEqual(tiles,issue(selected,[]).choices)
const mixes=new Map()
for(const a of tiles)for(const b of tiles)for(const c of tiles){
  const slots=[a,b,c],key=[...slots].sort().join(' + ')
  const score=m=>{
    const {ok,readers,income,bill}=issue(m,slots)
    return {ok,readers,margin:income-bill}
  }
  const result={offline:score(local),festival:score(selected)}
  assert.equal(result.offline.readers,result.festival.readers)
  if(mixes.has(key))assert.deepEqual(mixes.get(key),result)
  mixes.set(key,result)
}
assert.equal(mixes.size,20)
const wins=arm=>[...mixes].filter(([,v])=>v[arm].ok).map(([name])=>name)
const offline=wins('offline'),festival=wins('festival')
assert.deepEqual(offline,['ads + ads + news'])
assert.deepEqual(festival.sort(),['ads + news + pro','ads + news + shop'])
for(const name of [...offline,...festival]){
  const {offline:a,festival:b}=mixes.get(name)
  assert.deepEqual([a.margin,b.margin],offline.includes(name)?[5,-10]:[-16,4])
}
console.log(JSON.stringify({ordered:tiles.length**3,mixes:mixes.size,offline,festival,
  common:offline.filter(v=>festival.includes(v))},null,2))
console.table([...mixes].map(([mix,{offline:a,festival:b}])=>({mix,readers:a.readers,
  pierMargin:a.margin,pierPass:a.ok,festivalMargin:b.margin,festivalPass:b.ok})))
