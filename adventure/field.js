import {storySource} from './quest-engine.js'
import {readFieldNotes} from './ai/field.js'
import {stories as town} from '../src/maths.js'

export {readFieldNotes}
export const fieldSource=m=>m.story?storySource(m):m.engine==='model'?'Selected by Apple AI':m.retrieval==='hybrid'?'Selected by embedding search':'Local rules'
export const stories={
  ...town,
  forest:{name:'Fern',place:'Mountain Forest',quest:'The silent forest',reward:'Ecology'},
  academy:{name:'Byte',place:'Academy',quest:'The lost delivery',reward:'Systems'},
  archive:{name:'Reed',place:'Harbour',quest:'The harbour archive',reward:'Archivist'}
}
export const isField=m=>m?.id==='forest'||m?.id==='academy'
export const isExcursion=m=>isField(m)||m?.id==='archive'
export const subject=m=>m.id==='archive'?'Archive':m.id==='forest'?'Biology':m.id==='academy'?'ICT':'Maths'
export const fieldRule=m=>m.id==='forest'?'Each arrow points from the food to the organism that gets its energy.':
  'Working data in '+m.volatile+' disappears at power loss. Files saved to '+m.persistent+' survive.'
export const fieldResult=m=>m.id==='forest'?m.chain.join(' → '):m.volatile+' · working memory   /   '+m.persistent+' · storage'

// Every display label has to be safe and attributable to this exact passage.
export function checkedFields(rows,pages){
  const accepted=[]
  for(const row of Array.isArray(rows)?rows:[]){
    if(!isField(row)||accepted.some(m=>m.id===row.id))continue
    const {id,mode,quote,page,chain,volatile,persistent}=row
    if(!Number.isInteger(page)||page<1||typeof quote!=='string'||!quote.trim()||quote.length>600||typeof pages[page-1]!=='string'||!pages[page-1].includes(quote))continue
    const proof=readFieldNotes([quote]).find(m=>m.id===id&&m.mode===mode&&m.quote===quote)
    if(!proof)continue
    const label=s=>typeof s==='string'&&s===s.trim()&&/^[\p{L}][\p{L}\s‐‑-]{0,31}$/u.test(s)&&quote.includes(s)
    const m={id,mode,page,quote,engine:row.engine==='model'?'model':'local',retrieval:row.retrieval==='hybrid'?'hybrid':'lexical'}
    if(id==='forest'&&mode==='chain'&&Array.isArray(chain)&&[3,4].includes(chain.length)&&chain.every(label)&&chain.length===proof.chain.length&&proof.chain.every((v,i)=>v===chain[i]))
      accepted.push({...m,chain:[...chain]})
    if(id==='academy'&&mode==='memory'&&label(volatile)&&volatile===proof.volatile&&label(persistent)&&persistent===proof.persistent)
      accepted.push({...m,volatile,persistent})
  }
  return accepted
}


