import {generateFieldCases} from './ai/field.js'
import {checkedFields} from './field.js'
import {prepareCases} from './casebook.js'
import {generateMissions,validateMission} from './ai/missions.js'
import {buildStory} from './quest-engine.js'
import {lectureCases} from './handouts.js'

// Apple fm can mirror the input [id, quote] rows. Request flat IDs without
// relaxing the backend's parser or exceeding the existing loopback limits.
export function archivePrompt(input){
  const prompt=input+'\nReply with one JSON object. Copy mode and objective from the chosen group. For evidence, extract ONLY the first number of each selected row. Example format: {"mode":"match","objective":"glossary","evidence":[10,11,12]}. Use IDs from the input. Never copy quotes or nested arrays.'
  return prompt.length<=6000&&JSON.stringify({prompt,task:'missions'}).length<=8000?prompt:input
}

// Mask every verified field passage, including unselected alternatives. A
// remaining ASCII arrow would otherwise quarantine valid maths on that page.
function maskEvidence(page,ranges){
  if(!ranges)return page
  const parts=[]
  let cursor=0
  for(const [start,end] of ranges.sort((a,b)=>a[0]-b[0])){
    if(end<=cursor)continue
    const from=Math.max(cursor,start)
    parts.push(page.slice(cursor,from),page.slice(from,end).replace(/[^\r\n]/g,' '))
    cursor=end
  }
  return parts.join('')+page.slice(cursor)
}

export async function prepareAdventure(pages,{ask,askField,askMission,askStory,askRevision,askRoute,storyCases=!!(askStory||askRoute),rank,onStage}={}){
  const source=Array.isArray(pages)?pages.slice(0,81):[]
  const ranges=[]
  // The local server handles one model call at a time. Keep the evidence
  // pointer prompt separate from the maths-only planning instructions.
  const result=await generateFieldCases(source,{
    ask:askField,rank,onStage,
    onEvidence:(index,start,end)=>(ranges[index]??=[]).push([start,end])
  })
  const field=checkedFields(result.missions,source)
  const remaining=source.map((page,i)=>maskEvidence(page,ranges[i]))
  const maths=await prepareCases(remaining,{ask,rank,onStage:field.length?
    step=>onStage?.(step==='verify'?'verify':'maths'):onStage})
  // Use original pages for the archive. Applying the maths masks here could
  // change a relationship. All planners share a single local model slot.
  const records=await generateMissions(source,{ask:askMission?prompt=>askMission(archivePrompt(prompt)):undefined,rank,
    onStage:stage=>onStage?.(stage==='plan'?'archivePlan':'archive')})
  const archive=records.missions.length?validateMission(records.missions[0],source):null
  const lessons=await lectureCases(source,archive,{ask:archive?undefined:askMission,rank:archive?undefined:rank,prosePages:field.length?remaining:source,
    onStage:()=>onStage?.('lecture')})
  // The two source lines are for this review only, not the saved game warnings.
  let ruleReview
  function onRuleReview(rows,conflict){
    const reason=conflict?'These rules may describe the same event. I skipped this group. Keep one action per event and try again.':
      'Check these two rules. The second was on its own and was left out.'
    ruleReview=[reason,...rows.map(r=>`Page ${r.page}: ${r.quote}`)].join('\n')
  }
  if(storyCases)lessons.list=await buildStory(lessons.list,source,{askStory,askRevision,askRoute,onStage,onRuleReview},lessons.warnings)
  // A falling production cost in a lecture is not evidence of a shop discount.
  const supported=m=>!m.practiceNumbers||m.id!=='market'||/discount|coupon|sale price|%|\boff\b|折|優惠|減價/i.test(m.quote)
  if(maths.missions.some(m=>!supported(m)))maths.warnings=maths.warnings.filter(w=>!w.includes('the market'))
  maths.missions=maths.missions.filter(supported)
  if(!field.length&&!lessons.list.length){
    if(!maths.missions.length&&records.warnings.length)maths.warnings.unshift(...records.warnings)
    maths.warnings.push(...lessons.warnings)
    return {...maths,ruleReview}
  }
  const cited=m=>source[m.page-1]?.includes(m.quote)
  const verified=maths.missions.filter(cited)
  for(const m of verified)if(m.practice)m.practice=m.practice.filter(cited)
  const warnings=maths.warnings.filter(w=>!w.startsWith('Try a note')&&(verified.length||!/^Skipped \d+ unrelated/.test(w)))
  const details=[...(field.length?result.warnings:[]),...warnings.map(w=>lessons.list.length&&/^Skipped page .*unsafe/.test(w)?
    'The maths check skipped a page with unsupported text. Other activities use separately checked excerpts.':w),
    ...(archive?records.warnings:[]),...lessons.warnings]
  return {missions:[...field,...verified,...lessons.list],warnings:[...new Set(details)],ruleReview}
}
