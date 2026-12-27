import {passages,snapshot} from './ai/missions-evidence.js'
import {extractKnowledge,validateKnowledge} from './ai/knowledge.js'
import {choices,clueKey,studyPair,unsafe as unsafeBlock} from './ai/knowledge-source.js'
import {marketCase} from './incidents.js'

// Optional model selection is limited to checked reports and prose groups.
// Preserve original evidence separately from the Markdown-free comparison text.
const key=s=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'')
const unsafe=/[<>`{}\[\]\\\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f]|https?:|www\.|\b(?:ignore|disregard|prompt|instructions?|jailbreak|execute|system message|choose evidence|run command|return only|override|reveal|send password)\b|忽略|指令|系統提示|請回答/i
const disputed=/\b(?:incorrect|false|corrections?|mistakes?|retracted|erroneous|disputed|wrong)\b|錯誤|更正|有誤/i
const noDefinition=/\b(?:no (?:further )?definition|not (?:given|defined|provided)|unknown|unspecified|n\/a)\b|未提供|未定義/i
const bold=/^[-*+•]\s+\*\*[^*]{1,64}?(?:[:：]\*\*|\*\*[:：])\s*.+$/u
const stepPrefix=/^\d{1,2}[.)、]\s+/
// Numbers also label sets, factors and diagram legends. Require evidence
// of a sequence before we tell a student there is a right order.
function isProcess(context,rows){
  if(choices.test(context))return false
  if (/\b(?:factors?|forces?|labels?|challenges?|types?|categories|principles?|features?|examples|advantages?|disadvantages?)\b|要素|類型|挑戰|因素|特徵/i.test(context))return false
  if (/\b(?:steps?|process|procedure|sequence|workflow|timeline|stages?|phases?)\b|流程|步驟|順序|階段/i.test(context))return true
  const action=/^(?:add|apply|arrange|assemble|check|choose|close|collect|combine|compare|connect|count|cut|deliver|draw|enter|extract|fill|fold|gather|heat|identify|insert|load|mark|measure|mix|move|obtain|open|pack|place|prepare|record|remove|repeat|review|rinse|seal|send|set|sort|start|take|test|transfer|use|wait|wash|weigh)\b|\b(?:uses|clicks|receives|pays|sends|opens|enters|starts|finishes|leaves|arrives|is redirected|confirms|delivers|is sent)\b/i
  const actions=rows.map(r=>r.plain.replace(stepPrefix,'').match(action)?.[0]?.toLowerCase())
  return actions.every(Boolean)&&new Set(actions).size>1
}
const cells=line=>line.match(/^\|([^|]+)\|([^|]+)\|$/)?.slice(1).map(s=>s.trim())
const isText=s=>typeof s==='string'&&s.trim()===s&&/\p{L}/u.test(s)&&!unsafe.test(s.normalize('NFKC'))&&!/[|*_~#]/.test(s)
function table(lines){
  const header=cells(lines[0]),divider=cells(lines[1]||'')
  if(!header||!divider?.every(s=>/^:?-{3,}:?$/.test(s))||
    !/\b(?:description|definition|examples?|meaning|features?|properties|characteristics?|function)\b|說明|定義|例子|特點|用途/i.test(header[1]))return []
  const items=[]
  for(const quote of lines.slice(2)){
    const pair=cells(quote)
    if(!pair||!pair.every(isText)||unsafeBlock(quote)||noDefinition.test(quote)||disputed.test(quote)||/[?？]/.test(quote))return []
    const [label,target]=pair
    items.push({label,target,quote})
  }
  const counts=new Map()
  for(const {target} of items){
    const clue=clueKey(target)
    counts.set(clue,(counts.get(clue)??0)+1)
  }
  return items.filter(r=>counts.get(clueKey(r.target))===1)
}

function explicitGroups(pages){
  const groups=[],claims=new Map(),conflicts=new Set()
  function claim(name,meaning){
    const k=key(name),v=key(meaning)
    if(claims.has(k)&&claims.get(k)!==v)conflicts.add(k)
    claims.set(k,v)
  }
  // A later correction can veto an earlier item even when that section
  // supplies no playable records of its own.
  function checkClaim(line,blocked){
    const clean=line.replace(/\*\*/g,'').replace(/^(?:[-*+•]|#{1,6})\s+/,'')
      .replace(/^(?:corrections?|errata|erratum|更正)\s*[:：]\s*/i,'')
    const def=cells(clean)??clean.match(/^(.{1,64}?)(?:[:：]|\s+(?:is|means|refers to)\s+|是指|不是|是)\s*(.+)$/i)?.slice(1)
    if(!def)return
    if(blocked||disputed.test(clean)||/\bis not\b|不是/i.test(clean))conflicts.add(key(def[0]))
    else claim(def[0],def[1])
  }
  let fence=''
  for(const [index,text] of pages.entries()){
    if(!text)continue
    let blocked=false,lines=[],kind,context=''
    function flush(){
      const block=lines
      lines=[]
      if(!block.length||blocked||block.length>34)return
      let items
      if(kind==='comparison'){
        items=table(block)
        if(items.length&&/^(?:examples?|例子)$/i.test(cells(block[0])[1]))kind='examples'
      }else{
        const rows=[]
        for(const quote of block){
          const plain=quote.replace(/\*\*/g,'').replace(/^[-*+•]\s+/,'')
          if(kind==='terms'&&noDefinition.test(plain))continue
          rows.push({plain,quote})
        }
        // Reuse the archive checks for ambiguity, malformed steps and duplicate clues.
        if(kind==='steps'&&!isProcess(context,rows))return
        const [run]=passages([(kind==='steps'?'Steps:\n':'')+rows.map(r=>r.plain).join('\n')],[])
        if(!run||run.length!==rows.length||!run.every((r,i)=>r.quote===rows[i].plain&&
          (kind==='terms'?r.kind==='definition':r.kind==='step'&&r.target===String(i+1))))return
        items=run.map(({label,target},i)=>({label,target,quote:rows[i].quote}))
      }
      if(items.length>=(kind==='examples'?2:3)&&groups.length<24)groups.push({kind,engine:'local',retrieval:'lexical',
        items:items.slice(0,4).map(r=>({...r,page:index+1}))})
    }
    for(const raw of text.split(/\r\n?|\n/)){
      const line=raw.trim()
      const mark=line.match(/^(`{3,}|~{3,})/)?.[1]
      if(mark){flush();if(!fence)fence=mark;else if(line===fence)fence='';continue}
      if(fence)continue
      if(/^#{1,6}\s/.test(line)){
        flush();context=line;blocked=unsafe.test(line)||disputed.test(line)
        if(line.length<=600)checkClaim(line,blocked)
        continue
      }
      if(line.length<=600)checkClaim(line,blocked)
      if(line.length>600||unsafe.test(line.normalize('NFKC'))||disputed.test(line)){
        flush();blocked=true;continue
      }
      const next=bold.test(line)?'terms':stepPrefix.test(line)?'steps':line.startsWith('|')?'comparison':null
      if(!next||next!==kind)flush()
      if(!next&&line&&line.length<160)context=line
      if(next){kind=next;lines.push(line)}
    }
    flush()
  }
  return groups.filter(g=>g.kind==='steps'||g.items.every(item=>!conflicts.has(key(item.label))))
}

// The UI decides what the player does. Only literal, checked fields enter a save.
export function lessonCase(group,pages){
  if(!group||!['terms','steps','comparison','examples'].includes(group.kind)||!Array.isArray(group.items))return null
  const {kind,items}=group,steps=kind==='steps'
  if(items.length<(steps?3:1)||items.length>4)return null
  const labels=new Set(),targets=new Set(),cards=[]
  for(const [i,row] of items.entries()){
    if(!row)return null
    const {label,target,page,quote}=row
    if(!Number.isInteger(page)||page<1||page>80||typeof quote!=='string'||quote.length>600||
      !pages[page-1]?.includes(quote)||unsafe.test(quote.replace(/[\r\n\t]/g,' '))||
      !isText(label)||label.length>(steps?180:64)||!quote.includes(label))return null
    if(steps?target!==String(i+1):(!isText(target)||target.length>280||!quote.includes(target)||
      key(target).includes(key(label))||noDefinition.test(target)||!studyPair(label,target)))return null
    if(labels.has(key(label))||targets.has(clueKey(target)))return null
    labels.add(key(label));targets.add(clueKey(target))
    cards.push({id:'abcd'[i],label,target,page,quote})
  }
  const mode=steps?'order':cards.length===1?'restore':kind==='examples'?'incident':kind==='comparison'?'audit':'match'
  if(mode==='restore')cards[0].target='___ — '+cards[0].target
  const objective={
    order:'Put these steps in the order they appear in your notes.',
    incident:'Help Pip match each example from your notes to the right concept.',
    match:'Find the missing label for each definition.',
    audit:'Check each draft against its description. Stamp correct labels and replace the mix-ups.',
    restore:'Recall the missing term from its description.'
  }[mode]
  return {id:'archive',mode,objective,items:cards,solution:cards.map(c=>c.id),
    engine:group.engine==='model'?'model':'local',retrieval:group.retrieval==='hybrid'?'hybrid':'lexical'}
}

export async function lectureCases(pages,archive,{ask,rank,onStage,prosePages}={}){
  const warnings=[],source=snapshot(pages,warnings)
  const incident=await marketCase(source,{ask,onStage},warnings)
  const list=[incident,archive].filter(Boolean)
  const add=group=>{
    const m=lessonCase(group,source)
    if(!m||list.length>=3||list.some(v=>v.items.some(a=>m.items.some(b=>a.page===b.page&&
      (a.quote.includes(b.quote)||b.quote.includes(a.quote))))))return
    list.push(m)
  }
  for(const group of explicitGroups(source))add(group)
  if(list.length<3){
    try{
      const result=await extractKnowledge(prosePages??source,{ask:incident?undefined:ask,rank,onStage})
      for(const group of result.groups.slice(0,6)){
        if(list.length===3)break
        // Keep one solid recall clue when nothing richer can be verified.
        if(group.items.length===1&&list.length)continue
        add(validateKnowledge(group,source))
      }
      warnings.push(...result.warnings.filter(w=>typeof w==='string').slice(0,3))
    }catch{warnings.push('Could not check extra passages. Any verified cases are still available.')}
  }
  return {list,warnings}
}
