import {blocks,unsafe,choices,studyPair,clueKey as cue} from './knowledge-source.js'

const key=s=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'')
const plain=s=>s.trim().replace(/^(\*\*|__)([^*_]+)\1$/,'$2').trim()
const clean=s=>plain(s.replace(/[.。;；]$/,'').trim())
const generic=/^(?:it|they|he|she|we|you|i|these|those|this|that|one|another|something|someone|thing|object|term|word|name|concept|process|step|type|example|note|notes|summary|overview|introduction|definition|description|key terms|glossary|vocabulary|comparison|question|answer|review|homework|revision|untitled|unknown|missing|tbd|todo|n\/a|例子|筆記|重點|定義|解釋|說明|標題|例題|它|這個|以下|答案|未知|待補)$/i
const doubtful=/\b(?:not|no|never|neither|nor|cannot|without|may|might|could|would|perhaps|possibly|probably|apparently|sometimes|allegedly|if|unless|or|either|except|instead|unclear|uncertain|disputed|misconception|false|incorrect|wrong|mistake|correction|corrected|retracted|untrue|fabricated|outdated|unconfirmed|reverse|backwards|optional|alternative|unknown|missing|tbd|todo)\b|n['’]t\b|[!?！？≈]|不是|沒有|並非|未必|未曾|不會|不應|無法|可能|也許|或|假如|錯誤|有誤|更正|不正確|不代表|不指|並不|並無|不屬|未確認|反向|倒序/i
// In a definition, a missing property and a lower bound can both be
// precise. Keep the nouns so a correction or a disputed claim still vetoes it.
function uncertain(s){
  const text=s.normalize('NFKC').replace(/(?<=\p{Script=Han})\s+(?=\p{Script=Han})/gu,'')
  if (/\b(?:corrections|mistakes|errata|erratum|no (?:further )?definition|without (?:a )?(?:definition|evidence|proof|confirmation))\b/i.test(text)) return true
  return doubtful.test(text
    .replace(/\b(one|two|three|four|five|\d+) or more\b/gi,'$1 more')
    .replace(/\bwithout ([a-z-]+)(?: or ([a-z-]+))?(?=[.,;|]|$)/gi,'$1 $2')
    .replace(/\b(has|carries|contains|requires) no (?=[a-z])/gi,'$1 ')
    .replace(/\bcannot be ([a-z]+ed) by (?:either )?([a-z]+)\b/gi,'$1 $2'))
}
const definition=/^(.{1,76}?)(?:\s+(?:is defined as|are defined as|refers to|refer to|can be defined as|is known as|means|denotes|describes|is|are)\s+|\s*(?:是指|指的是|意指|代表|定義為|是|指|[:：—–])\s*|\s+-\s+)(.+)$/is
const property=/^(.{1,76}?)(?:\s+(?=(?:(?:also|only|usually|always|often|directly|automatically) )?(?:uses?|stores?|keeps?|provides?|supports?|allows?|lets?|enables?|contains?|includes?|sends?|receives?|carries|transmits?|converts?|produces?|requires?|works?|holds?|tracks?|measures?|protects?|reduces?|prevents?|helps?|serves?|forms?|relies on|has|have|can)\s)|\s*(?=(?:用於|用來|可用|使用|儲存|保留|提供|包含|傳送|接收|負責|需要|具有|能夠|可以)))(.+)$/is
// A final "while drying" qualifies the same action, unlike "while B uses …".
const contrast=/\s*[,，]?\s+(?:whereas|while(?!\s+[a-z]+ing$)|but)\s+|[，,]\s*(?:而|但)/i
// "Basic access is free but readers pay for upgrades" is one labelled
// definition. Keep both halves together so the payer stays in the evidence.
function pricingContrast(quote){
  const text=quote.match(/^[^:：\n]{2,64}[:：]\s*([^:：\n]+)$/)?.[1]
  if(!text)return false
  const sides=text.split(contrast)
  return sides.length===2&&sides.some((part,i)=>/\bfree\b|免費/i.test(part)&&
    /\b(?:pay|pays|paid|charge|charges|revenue|profits?)\b|付費|收入|利潤/i.test(sides[1-i]))
}
const transition=/^(first(?:ly)?|second(?:ly)?|next|then|third(?:ly)?|after that|finally|last(?:ly)?)\b[,，:：]?\s+|^(首先|接著|然後|其次|最後)[，,、：:]?\s*/i

function concept(s) {
  const label=plain(plain(s).replace(/^(?:the |an? )/i,''))
  if (label.length<2||label.length>64||generic.test(label)||uncertain(label)) return
  if (/^(?:yes|no|visuals?|diagram|illustration|important note|pathways|course|sources?|photos?|figure|slides?|point|summary|find|what|how)\b|\b(?:pictured|shown|above|below|to|of|on|in|from|by|with|for|at|the|an?)$/i.test(label)) return
  if (!/^[\p{L}][\p{L}\p{M}\p{N} ’'‐-]*$/u.test(label)||label.split(/\s+/).length>7) return
  if (/\b(?:is|are|was|were|and|this|that|it|these|those|your|our|you|what|which|who|how|when|where|why|must|should|please|define|explain|describe|compare|read|write|answer|review|page|chapter|section|lesson|unit|step|example|notes|author|date|source|title)\b|以及|和|與|這是|什麼|請|如何/i.test(label)) return
  return label
}

function meaningful(s,action=false) {
  if (!s||generic.test(s)||uncertain(s)||unsafe(s)||/[\r\n*_#|:：]|\s{12}/.test(s)) return false
  if (/^(?:no (?:further )?definition|not provided|given as|described,|copyrighted|being|a diagram|a picture|a slide|a globe|a screenshot)\b|(?:\b(?:is|are) (?:shown|listed|pictured)|未提供|未定義)/i.test(s)) return false
  if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N}\s.,，、’'“”()（）%‐–—-]*$/u.test(s)) return false
  if (/^(?:the |an? )?(?:thing|object|concept|term|example|item|type|kind|word|name|definition|place|something|unknown|blank|missing|to be added|to be confirmed|see below|see above|not available|none|待補|略)$/i.test(s)) return false
  // "Compare the maps" is a task. In "lets readers compare the maps"
  // the same verb states a function. Keep the full text for the citation.
  // A purpose clause can describe a function too. Retain the preceding
  // words so a separate imperative earlier in the sentence still fails.
  const check=s.replace(/(?:^(?:(?:also|only) )?(?:lets?|helps?|allows?|enables?)| to (?:help|allow|enable)) [a-z-]+ (?:to )?(?:see|compare|read|find|check) (?!(?:page|chapter|above|below|your|homework)\b)/i,' ')
  if (/\b(?:and|the|an?|of|to|is|are|in|for|by|with|from|as|that|which|when|on|into|because)\s*$|[，,、-]$|的$|\b(?:see|please|refer to page|remember|discuss|give an example)\b/i.test(check)) return false
  if (!action&&/\b(?:read|write|answer|choose|find|check|explain|compare|describe|fill in)\b/i.test(check)) return false
  return /\p{Script=Han}/u.test(s)?key(s).length>=4:(s.match(/\p{L}+/gu)?.length??0)>=2&&key(s).length>=6
}

function pair(labelText,targetText,quote,page,kind='terms') {
  const label=concept(labelText),target=clean(targetText)
  if (!label||quote.length>600||target.length>280||!studyPair(label,target)||!meaningful(target)||key(target).includes(key(label))) return
  if (!quote.includes(label)||!quote.includes(target)||unsafe(quote)||uncertain(quote)) return
  if (/\b(?:means|refers to|denotes|defined as)\b|是指|指的是|定義為|[;；]/i.test(target)) return
  if (/\b(?:whereas|but)\b/i.test(target)&&!pricingContrast(quote)) return
  return {kind,item:{label,target,page,quote}}
}

// In "each room has a device that ...", the relative clause describes
// the device. Never fall back to testing the room if attachment is unclear.
function containedItem(s){
  const item=s.match(/^(?:an?|the|each|every) [\p{L}-]+(?: [\p{L}-]+){0,2} (?:has|contains) an? ([\p{L}-]+(?: [\p{L}-]+){0,2}) (?:that|which) ([a-z]+s .+)$/iu)
  if(item&&!/\b(?:a|an|the|at|by|in|near|of|on|with|for|under|over|beside|behind|from|to|and)\b/i.test(item[1]))return item
}

function relation(raw,quote,page,forceComparison=false) {
  const s=clean(raw).replace(/^\*\*([^*]+?)([:：])\*\*/,'$1$2')
  // Uppercase abbreviations and short metadata captions are not definitions.
  if (/\sIS\s/.test(s)||/^.{1,64}[:：]\s*[^.。]*[,，].*[,，]/.test(s)) return
  const named=s.match(/^(.+?)\s+(?:is called|is known as|is named)\s+(.{1,70})$/is)||s.match(/^(.+?)(?:稱為|叫做|名為)(.{1,64})$/s)
  if (named) return pair(named[2],named[1],quote,page)
  const item=containedItem(s)
  if (item) return pair(item[1],item[2],quote,page,'comparison')
  const d=s.match(definition)
  if (d) {
    // Only drop a possessive when the clue itself names the relationship.
    const label=/^the \w+ (?:where|in which|at which)\b/i.test(d[2])?d[1].replace(/^its /i,''):d[1]
    return pair(label,d[2],quote,page,forceComparison?'comparison':'terms')
  }
  const p=s.match(property)
  if (p&&/^(?:has|contains) an? .+?\b(?:that|which)\b/i.test(p[2])) return
  if (p) return pair(p[1],p[2],quote,page,'comparison')
  const apposition=s.match(/^(.{2,64}?),\s+((?:an?|the) [^,]+),\s+.+$/i)
  if (apposition) return pair(apposition[1],apposition[2],quote,page)
}

// Preserve punctuation and original line endings. Only join soft wraps where
// the field itself remains a single literal span. Never flatten a target.
function sentences(raw) {
  const out=[]
  let start=0
  for (const m of raw.matchAll(/[。！？!?；;]+|\.(?=\s|$)|$/g)) {
    const end=m.index+m[0].length,part=raw.slice(start,end).trim()
    start=end
    if (!part) continue
    let pending=''
    for (const line of part.split(/\r\n?|\n/)) {
      const s=line.trim()
      if (!s) continue
      if (pending&&(definition.test(s)||property.test(s)||transition.test(s))&&
          !/^(?:is|are|means|refers to)\b|^是/i.test(s)&&!/(?:\bis|\bare|\bmeans|是|[:：—–])$/i.test(pending)) {
        out.push(pending);pending=''
      }
      pending=pending?part.slice(part.indexOf(pending),part.indexOf(line,part.indexOf(pending)+pending.length)+line.length).trim():s
    }
    if (pending) out.push(pending)
  }
  return out
}

function processRows(rows,page) {
  if (rows.length<3||rows.length>4) return
  const items=[]
  for (const [i,quote] of rows.entries()) {
    const m=quote.match(transition)
    if (!m||quote.length>600||uncertain(quote)||unsafe(quote)) return
    const token=(m[1]??m[2]).toLowerCase()
    const position=/^first|首先/.test(token)?0:/^second|其次/.test(token)?1:/^third/.test(token)?2:
      /^(?:last|finally|最後)/.test(token)?rows.length-1:i
    const label=clean(quote.slice(m[0].length))
    if (position!==i||(!i&&!/^first|首先/.test(token))||label.length>180||!meaningful(label,true)||
        /\b(?:before|after|first|then|finally|next|lastly)\b|首先|接著|然後|最後/i.test(label)) return
    items.push({label,target:String(i+1),page,quote})
  }
  if (new Set(items.map(r=>key(r.label))).size===items.length) return items
}

// A glossary pasted without bullets can be one paragraph. Keep an ambiguous
// alternative local to its own line, just as with a bulleted list. Corrections,
// unsafe text, wrapped prose and dependent clauses still veto the whole block.
function* evidenceBlocks(source,warnings){
  for(const block of blocks(source,warnings)){
    const raw=block.raw
    if(block.type==='prose'&&/\b(?:or|without)\b/i.test(raw)&&uncertain(raw)&&
      !uncertain(raw.replace(/\b(?:or|without)\b/gi,' '))){
      const rows=[...raw.matchAll(/[^\r\n]+/g)]
      if(rows.length>=3&&rows.every(([s])=>{
        const parts=s.trim().match(/^([A-Za-z][A-Za-z '-]{1,46}): ([A-Za-z][^.:!?;]+)\.$/)
        return parts&&concept(parts[1])&&studyPair(parts[1],parts[2])
      })){
        for(const r of rows)yield {...block,type:'list',raw:r[0].trim(),start:block.start+r.index}
        continue
      }
    }
    yield block
  }
}

// Record even singleton and competing claims before choosing any groups.
// Section boundaries constrain grouping, not the scope of a contradiction.
export function candidates(source,warnings) {
  const groups=[],claims=new Map(),conflict=new Set()
  let pending=[],process=[],title,blocked=false,count=0,limited=false
  function flush() {
    if (process.length) {
      const items=processRows(process,process.page)
      if (items) groups.push({kind:'steps',items})
      process=[]
    }
    if (pending.length) groups.push({kind:pending[0].kind,items:pending.map(r=>r.item)})
    pending=[]
  }
  function add(row) {
    const {label,target}=row.item,k=key(label),value=cue(target)
    if (claims.has(k)) {
      if (claims.get(k)!==value) conflict.add(k)
      return
    }
    claims.set(k,value)
    if (process.length||pending.length===4||pending[0]?.kind!==row.kind) flush()
    pending.push(row)
  }
  for (const block of evidenceBlocks(source,warnings)) {
    if (++count>2400||groups.length>=256||claims.size>=512) {limited=true;break}
    const {type,raw,page}=block
    if (type==='heading'||type==='break') {
      flush();title=undefined
      if (type==='heading') {
        blocked=uncertain(block.title)||choices.test(block.title)
        if (!blocked&&concept(block.title)) title=block
      } else if (block.pageStart||block.blocked) blocked=!!block.blocked
      continue
    }
    const heading=title;title=undefined
    if (type==='list'&&/^\*\*[^*]{1,64}(?:[:：]\*\*|\*\*[:：])\s*(?:no (?:further )?definition|not (?:provided|defined))/i.test(raw)) continue
    if (blocked||uncertain(raw)) {
      flush()
      for (const sentence of sentences(raw)) {
        const claim=clean(sentence).replace(/\*\*/g,'').replace(/^(?:corrections?|errata|erratum|更正)\s*[:：]\s*/i,'').replace(/不是|並非/,'是')
        const denied=claim.match(/^(.{1,64}?)\s+(?:does|do|did)\s+(?:not|never)\b/i)
        const label=concept((containedItem(claim)??denied??claim.match(definition)??claim.match(property))?.[1]??'')
        if (label) conflict.add(key(label))
      }
      // An if–then block under a title belongs to the signal desk.
      // It does not dispute a definition of the title itself.
      if (heading&&!/^(?:if|when)\s+[^,]+,\s+/i.test(raw)) conflict.add(key(concept(heading.title)))
      continue
    }
    if (type==='table') {
      const row=pair(...block.pair,raw,page,block.kind)
      if (row) add(row);else flush()
      continue
    }
    const parts=sentences(raw)
    let found=false
    for (const [i,quote] of parts.entries()) {
      if (++count>2400||claims.size>=512||groups.length>=256) {limited=true;break}
      if (quote.length>600) {flush();continue}
      if (type==='prose'&&transition.test(quote)) {
        if (pending.length) flush()
        process.page=page
        process.push(...quote.split(/(?<=[,，])\s*(?=(?:then|next|second|third|finally|lastly)\b|接著|然後|最後|其次)/i))
        found=true;continue
      }
      if (process.length) flush()
      const sides=clean(quote).split(contrast)
      if (sides.length>1&&!pricingContrast(quote)) {
        flush()
        const rows=sides.map(s=>relation(s,quote,page,true))
        if (rows.length===2&&rows.every(Boolean)) {for (const row of rows) add(row);found=true}
        flush();continue
      }
      let row=relation(quote,quote,page)
      if (!row&&!i&&heading&&block.start-heading.start<=160) {
        const explanation=clean(quote).replace(/^(?:it (?:is|means|refers to) |這是|是指|指的是|是)/i,'')
        if (/^(?:an? |the |it |這是|是指|指的是|是|一種|用於|用來|指)/i.test(quote)) {
          const span=source[page-1].slice(heading.start,block.start+quote.length)
          row=pair(heading.title,explanation,span,page)
        }
      }
      if (row) {add(row);found=true}
      else if (!found||!/^it\b|^this\b|^它/i.test(quote)) flush()
    }
    if (limited) break
  }
  flush()
  if (limited) warnings.push('Evidence limit reached. Import a smaller section.')
  if (conflict.size) warnings.push('Excluded disputed or conflicting claims.')
  const valid=[]
  for (const group of groups) {
    if (group.kind==='steps') {valid.push(group);continue}
    // A disputed label can invalidate another distractor in the same set.
    // Do not republish a rejected glossary as a smaller question.
    const items=group.items
    if(items.some(r=>conflict.has(key(r.label))))continue
    const distinct=items.filter(r=>!items.some(other=>other!==r&&cue(other.target)===cue(r.target)))
    if (distinct.length) valid.push({kind:group.kind,items:distinct})
  }
  return valid.sort((a,b)=>b.items.length-a.items.length).slice(0,64)
}
