import {choices,studyPair} from './knowledge-source.js'

// Keep source offsets through segmentation. Normalisation is for comparison
// only: neither the text of an item nor its citation comes from a model.
const unsafe=/[<>`{}\[\]\\|*_~#=$\x00-\x08\x0b\x0c\x0e-\x1f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f]|https?:|www\.|\b(?:javascript|ignore|disregard|override|instructions?|prompt|jailbreak|respond|reply|return only|reveal|execute|output|json|assistant|developer|system message|choose evidence|run command|print only)\b|忽略|指令|系統提示|輸出|請回答/i
const doubt=/\b(?:not|never|no|neither|nor|without|cannot|might|may|perhaps|possibly|roughly|about|around|approximately|circa|before|after|earlier|later|until|or|allegedly|false|incorrect|wrong|reversed|reverse|descending|backwards|except|unless|instead|correction|mistake|cancelled|bce?|approx)\b|n['’]t\b|[?？!！≈]|不是|不指|並非|非指|沒有|未曾|從未|不屬|不等|未必|可能|或|之前|之後|早於|晚於|大約|約於|公元前|有誤|錯誤|不正確|更正|倒序|反向/i
const heading=/^(?:[\p{L} -]{0,38}\b(?:timeline|chronology|steps|sequence|glossary|definitions|terms|vocabulary|passage)|[\p{Script=Han}]{0,18}(?:年表|時間線|步驟|詞彙|詞語|名詞解釋|術語|定義))\s*[:：]?$/iu
const commands=/\b(?:run (?:a |the )?(?:command|script)|click (?:the |this )?link|send (?:your |the )?(?:password|credentials)|sudo|select (?:id|evidence)|forget previous)\b|\b(?:system\s*:|eval\s*\()|執行命令|傳送密碼|略過指示/i
const denial=/\b(?:deny|denied|untrue|disputed|fabricated|misconception|retracted|erroneous)\b|未(?:開|建|到|成|完|發|啟|設|通|出)|從不|不曾|不應|不會|非於|並不|不在|並無|非事實|否定|不成立|不代表|不叫|不稱為|不等於/i
const stepHeading=/(?:steps|sequence|步驟)\s*[:：]?$/i
const key=s=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'')
const clean=s=>s.trim().replace(/[.。;；]$/,'').trim()
const term=/^[\p{L}][\p{L}\p{M}0-9 ’'‐-]{0,47}$/u
const descriptor=/^(?:the |an? )?(?:term|word|definition|example|chapter|section|page|note|name|heading|title|step|answer|year|it|this|that|they|he|she|these|those|what|which|who|we|you|i|one|two|three|four|first|second|third|fourth|a|b|c|d|名詞|術語|詞語|例子|定義|說明|標題|答案|它|這|那)$/i
const generic=/^(?:an? |the )?(?:thing|object|place|item|term|word|example|something|city|country|person|concept|animal|plant|type|kind|number|name|地方|物件|東西|名詞|例子)$/i
const wordCount=s=>s.match(/[\p{L}\p{N}]+/gu)?.length??0
const meaningful=s=>!generic.test(s)&&(/\p{Script=Han}/u.test(s)?key(s).length>=4:wordCount(s)>=2&&key(s).length>=6)

// Exempt only structural marks in the safety scan. Keep all heading text,
// including commands, visible to the page-wide checks. Never cite this copy.
const atx=/^[ \t]{0,3}#{1,6}[ \t]{1,8}([^#\r\n]{1,160}?)(?:[ \t]+#{1,6})?[ \t]*$/
const bullet=/^[ \t]*[-*+•][ \t]+/
const amount=/\$[ \t]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?(?![\dA-Za-z_])/g
const receipt=/^(?:paid|price|cost|budget|total|sale|售價|已付|實付|原價)\s*[:：]?\s*(?:HK|US)?\$\s*[\d,.]+(?:\s+(?:after|with)\s+(?:a\s+)?\d+(?:\.\d+)?%\s+(?:off|discount))?[.。]?$/i
function uncertain(s) {
  if (doubt.test(s)||denial.test(s)) return true
  // A PDF wrap can divide a Chinese negation, e.g. 並 followed by 非.
  if (!/[\r\n]/.test(s)) return false
  const joined=s.replace(/(?<=\p{Script=Han})\s+(?=\p{Script=Han})/gu,'')
  return doubt.test(joined)||denial.test(joined)
}

function safePage(page) {
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\u007f]/.test(page)) return false
  const scan=page.replace(/[^\r\n]+/g,line=>{
    const title=atx.exec(line)?.[1].trim().normalize('NFKC')
    if (title&&/\p{L}/u.test(title)&&!uncertain(title)&&
        !/\d{4}|\b(?:means|is|are|denotes|refers)\b|是指|指的是|定義為|稱為/i.test(title.replace(/\(\d{4}\s*[-–—]\s*\d{4}\)$/,''))) return title
    return line.replace(bullet,' ')
  }).normalize('NFKC').replace(amount,' ').replaceAll('->','→')
  const spaced=scan.replace(/\s+/g,' ')
  if (unsafe.test(spaced)||commands.test(spaced)) return false
  // Check each soft wrap independently. Joining all lines at once would turn
  // a heading followed by "Igno\nre" into a single, unrecognised word.
  let previous=''
  for (const line of scan.split(/\r\n?|\n/)) {
    const current=line.trim(),across=previous+current.slice(0,64)
    if (unsafe.test(across)||commands.test(across)) return false
    previous=current.slice(-64)
  }
  return true
}

// Use original positions throughout. Both a blank line and a Markdown heading
// end a group; neither can serve as a bridge between unrelated records.
function* blocks(page) {
  let start=0,steps=false
  for (const line of page.matchAll(/[^\r\n]*(?:\r\n?|\n|$)/g)) {
    const raw=line[0].replace(/[\r\n]+$/,''),title=atx.exec(raw)?.[1]
    if (raw.trim()&&!title&&!receipt.test(raw.trim())) continue
    if (line.index>start) yield {start,block:page.slice(start,line.index),steps}
    start=line.index+line[0].length
    if (title) {
      steps=stepHeading.test(title)&&!choices.test(title)
      // A heading can itself assert a competing definition. It can veto a
      // record but must never supply an answer or join surrounding lists.
      yield {title}
    }
  }
}

export function snapshot(pages,warnings) {
  const source=[]
  let remaining=200000,invalid=false,limited=false
  if (!Array.isArray(pages)) return source
  limited=pages.length>80
  for (let i=0;i<Math.min(80,pages.length);i++) {
    const value=Object.getOwnPropertyDescriptor(pages,String(i))?.value
    if (typeof value!=='string') {invalid=true;source.push('');continue}
    if (value.length>remaining) {
      // Do not turn an incomplete sentence into evidence at the cut point.
      const prefix=value.slice(0,remaining)
      const end=prefix.lastIndexOf('\n\n')
      if (end>=0) source.push(prefix.slice(0,end))
      limited=true;break
    }
    remaining-=value.length
    source.push(value)
  }
  if (limited) warnings.push('Input truncated. Import a shorter section (80 pages or 200,000 characters).')
  if (invalid) warnings.push('Some pages were not text. Check the extraction.')
  return source
}

function dated(s) {
  const year=s.match(/^(?:in\s+|於)?([1-9]\d{3})(?:\s*年[，,：:、—–-]?\s*|\s*[:—–-]\s*|,\s+)(.+)$/is)||s.match(/^in\s+([1-9]\d{3})\s+(.+)$/is)
  const suffix=s.match(/^(.+?)(?:\s+in\s+|於|\s*[:：—–]\s*)([1-9]\d{3})年?$/is)
  if (!year&&!suffix) return
  const label=(year?year[2]:suffix[1]).trim(),target=year?year[1]:suffix[2]
  if (/\d|^[-–—,:：]|\b(?:to|through)\s*$|\b(?:AD|CE)\b/i.test(label)) return
  return {kind:'year',label,target}
}

function numbered(s,steps) {
  const ordinal=s.match(/^第([一二三四五六七八九十])步[：:、，]?\s*(.+)$/s)
  if (ordinal&&!/\d{4}年/.test(ordinal[2])) return {kind:'step',label:ordinal[2].trim(),target:String('零一二三四五六七八九十'.indexOf(ordinal[1]))}
  const found=s.match(/^(?:step\s*|步驟\s*|第\s*)([1-9]\d?)(?:\s*步)?(?:\s*[.、)）:：—–-]\s*|\s+)(.+)$/is) ||
    s.match(/^第([1-9]\d?)步[：:、，]?\s*(.+)$/s) ||
    (steps&&s.match(/^([1-9]\d?)\s*[.、)）:：]\s*(.+)$/s))
  if (found&&!/\b\d{4}\b|\d{4}年|^\d|^[-–—]/.test(found[2])) return {kind:'step',label:found[2].trim(),target:found[1]}
}

function definition(s) {
  const pair=s.match(/^(.{1,48}?)(?:\s*[:：—–]\s*|\s+-\s+|\s+(?:means|refers to|is defined as|denotes)\s+|\s*(?:是指|意指|指的是|指|定義為)\s*)(.+)$/is) ||
    s.match(/^(.{1,48}?)(?:\s+(?:is|are)\s+(?=(?:an?|the|land|water|people|places|objects|materials)\s)|\s*是\s*)(.+)$/is)
  if (!pair) return
  const label=pair[1].trim().replace(/^(?:a|an)\s+/i,''),target=pair[2].trim()
  if (!meaningful(target)||/[:：—–]|\s(?:means|refers to|denotes)\s|是指|指的是|定義為/i.test(target)||/^(?:called|known as|named|the same as|(?:one|two|three|four) examples?)\b/i.test(target)) return
  return {kind:'definition',label,target}
}

// Name-bearing sentences provide explicit cues. Do not blank arbitrary nouns.
function blank(s,quote) {
  if (/[:：—–]|\s(?:means|refers to|denotes)\s|是指|指的是|定義為/i.test(s)) return
  const named=s.match(/^(.+?)\s+(?:is|are)\s+(?:called|known as|named)\s+(.+)$/is) ||
    s.match(/^(.+?)(?:稱為|叫作|叫做|名為)(.+)$/s) ||
    s.match(/^((?:the )?.{2,44}?\s+of\s+.{2,48}?)\s+is\s+(.+)$/is) ||
    s.match(/^(.{1,28}的.{2,12})是(.+)$/s)
  const subject=s.match(/^(.{1,48}?)\s+((?:flows through|flows into|borders|separates|connects|lies in|is located in|is home to|is the .{2,36}? of)\s+.+)$/is) ||
    s.match(/^(.{1,24}?)((?:流經|流入|位於|連接|分隔).+)$/s)
  if (!named&&!subject) return
  const label=(named?named[2]:subject[1]).trim().replace(/^(?:a|an)\s+/i,''),cue=(named?named[1]:subject[2]).trim()
  if (!meaningful(cue)||/\b(?:it|this|that|they|there|here|something|someone|another|same)\b|這個|某種/i.test(cue)||generic.test(label)) return
  const at=named?quote.lastIndexOf(label):quote.indexOf(label)
  if (at<0) return
  return {kind:'blank',label,target:quote.slice(0,at)+'___'+quote.slice(at+label.length),cue}
}

function relation(quote,steps) {
  const s=clean(quote)
  if (!s||quote.length>600||/\s{24}/.test(s)||doubt.test(s)||!/\p{L}/u.test(s)||/[^\p{L}\p{N}\p{M}\s.,，。:：、'’“”()（）%‐–—-]/u.test(s)) return
  const ordered=dated(s)??numbered(s,steps)
  if (!ordered&&/^(?:step\s*\d|步驟\s*\d|第.{1,3}步|\d)/i.test(s)) return
  const fact=ordered??blank(s,quote)??definition(s)
  if (!fact) return
  const {label,target,kind}=fact
  if (!label||label.length>96||target.length>280||!key(label)||descriptor.test(label)||heading.test(label)) return
  if (kind==='year'||kind==='step') {
    if (!/\p{L}/u.test(label)||/[:：—–]|\bstep\s*\d|步驟\s*\d/i.test(label)) return
  } else {
    if (label.length>48||!studyPair(label,fact.cue??target)) return
    const words=kind==='definition'?names(label):[label]
    if (words.some(word=>!term.test(word)||descriptor.test(word)||heading.test(word)||key(word).length<2||
      key(target).includes(key(word))||/\b(?:and|is|are|means|refers)\b|以及|和|與|稱為|叫做|是/i.test(word))) return
  }
  return fact
}

// Separate hard sentence boundaries from soft PDF wraps. A new heading or
// unrecognised sentence ends the run, even if the next record has the same form.
function fragments(block,offset) {
  const parts=[]
  let start=0
  for (const sep of block.matchAll(/[。！？!?；;]+|\.(?=\s|$)|\r\n|[\r\n]|$/g)) {
    const mark=sep[0],line=/[\r\n]/.test(mark)
    const end=sep.index+mark.length
    if (mark==='.'&&/^\s*(?:step\s*)?\d{1,2}$/i.test(block.slice(start,sep.index))) continue
    const raw=block.slice(start,end)
    const listed=(start===0||/[\r\n]/.test(block[start-1]))&&bullet.test(raw)
    const text=(listed?raw.replace(bullet,''):raw).trim()
    if (text) {
      const from=offset+start+raw.lastIndexOf(text)
      parts.push({from,to:from+text.length,text,line,listed})
    }
    start=end
  }
  return parts
}

const begins=/^(?:\d{4}\b|\d{4}年|(?:step\s*|第|步驟)\d|\d{1,2}[.)、]|.{1,48}?(?:[:：—–]|\s(?:is|are|means|refers|denotes|flows|connects|borders|lies|separates)\s|是|意指|稱為|叫做|位於|流經))/i

function canWrap(quote,next,steps) {
  const tail=next.text
  if (/\s{24}/.test(tail)||heading.test(tail)) return false
  // A PDF may place the delimiter, predicate or proper name on the next line.
  if (/^\d{4}$/.test(quote)) return next.listed||/^(?:[:：—–-]|年)/.test(tail)
  if (next.listed) return false
  if (/^(?:[:：—–]|\b(?:is|are|means|denotes|refers to)\s|是|意指|稱為)/i.test(tail)) return !relation(quote,steps)
  if (/^of\s+.+?\s+is\s+/i.test(tail)||(/\bof$/i.test(quote)&&/\s+is\s+/i.test(tail))) return !relation(quote,steps)
  if (begins.test(tail)||relation(tail,steps)) return false
  if (/(?:\bis|\bcalled|\bmeans|稱為|是|[:：—–-])$/i.test(quote)) return true
  return begins.test(quote)&&/^(?:[a-z]|\p{Script=Han})/u.test(tail)
}

function readBlock(source,block,offset,page,steps) {
  const parts=fragments(block,offset),runs=[]
  let run=[]
  function flush() {
    if (run.length) runs.push(run)
    run=[]
  }
  for (let i=0;i<parts.length;i++) {
    const part=parts[i]
    if (part.text.length>600||/\s{24}/.test(part.text)) {flush();continue}
    if (heading.test(part.text)) {flush();steps=stepHeading.test(part.text)&&!choices.test(part.text);continue}
    let quote=part.text
    for (let n=0;n<3&&parts[i].line&&parts[i+1];n++) {
      const next=parts[i+1]
      if (next.to-part.from>600||!canWrap(quote,next,steps)) break
      quote=source.slice(part.from,next.to);i++
    }
    const fact=relation(quote,steps)
    // Do not salvage a partial timeline by discarding a malformed dated row.
    if (!fact&&/^(?:[1-9]\d{3}\s*[:年—–-]|step\s*\d|第.{1,3}步|步驟\s*\d)/i.test(quote)) return []
    if (!fact||fact.kind!==run[0]?.kind) flush()
    if (fact) run.push({...fact,quote,page,offset:part.from})
  }
  flush()
  return runs
}

const cueKey=r=>key((r.cue??r.target).replace(/\b(?:a|an|the|is|are)\b/gi,''))

// Keep a bilingual label intact for display, but index both names so an
// English-only correction can invalidate a paired Chinese/English entry.
function names(label) {
  const pair=label.match(/^([^()（）]+?)\s*(?:\(([^()（）]+)\)|（([^()（）]+)）)$/u)
  if (!pair) return [label]
  const a=pair[1],b=pair[2]??pair[3]
  const chinese=s=>/^\p{Script=Han}+$/u.test(s)
  const latin=s=>/^[A-Za-z][A-Za-z ’'‐-]*$/.test(s)
  return (chinese(a)&&latin(b))||(latin(a)&&chinese(b))?[a,b]:[label]
}

const labelKeys=row=>row.kind==='definition'?names(row.label).map(key):[key(row.label)]

function coherent(run) {
  const labels=new Set(),targets=new Set()
  for (const r of run) {
    const target=key(r.target)
    if (targets.has(target)) return false
    targets.add(target)
    for (const label of labelKeys(r)) {
      if (labels.has(label)) return false
      labels.add(label)
    }
  }
  if (run[0].kind==='blank'||run[0].kind==='definition') {
    // Reject clues that disclose another answer, or differ only by articles.
    const cues=new Set()
    for (const r of run) {
      const cue=cueKey(r)
      if (cues.has(cue)||labels.has(cue)) return false
      cues.add(cue)
      if (run[0].kind==='blank'&&[...labels].some(label=>cue.includes(label))) return false
    }
  }
  return true
}

export function passages(source,warnings) {
  const groups=[],claims=new Map(),conflicts=new Set(),disputedYears=new Set(),disputedTerms=new Set()
  const record=(name,value)=>{
    if (claims.has(name)&&claims.get(name)!==value) conflicts.add(name)
    claims.set(name,value)
  }
  let id=1,skipped=false
  for (const [index,page] of source.entries()) {
    if (!page) continue
    if (!safePage(page)) {skipped=true;continue}
    for (const {start,block,steps,title} of blocks(page)) {
      if (title) {
        const pair=definition(title)
        if (pair) for (const name of names(pair.label)) record('definition:'+key(name),cueKey(pair))
        continue
      }
      if (uncertain(block.normalize('NFKC'))) {
        // A separate correction can invalidate an otherwise clean paragraph.
        for (const [year] of block.replace(amount,' ').matchAll(/[1-9]\d{3}/g)) disputedYears.add(year)
        const parts=fragments(block,start)
        for (const [i,part] of parts.entries()) {
          const next=parts[i+1]
          const text=part.line&&next&&!next.listed?(part.text+' '+next.text).replace(/(?<=\p{Script=Han})\s+(?=\p{Script=Han})/gu,''):part.text
          const denialOf=text.match(/^(.{1,48}?)\s*(?:\b(?:is|was|are|does|did|never|isn't|doesn't|means)\b|[:：]|不是|不指|並非|沒有|不代表)/i)
          if (denialOf) for (const name of names(denialOf[1].trim().replace(/^(?:an?|the)\s+/i,''))) disputedTerms.add(key(name))
        }
        skipped=true;continue
      }
      for (const run of readBlock(page,block,start,index+1,steps)) {
        for (const row of run) {
          // A repeated term with a different definition is not a fair choice,
          // even if the competing definition is in an incomplete paragraph.
          if (row.kind==='step') continue
          for (const name of labelKeys(row)) record(row.kind+':'+name,cueKey(row))
          if (row.kind==='blank') record('cue:'+cueKey(row),key(row.label))
        }
        if (run.length<3) continue
        if (run.length>32||!coherent(run)) {skipped=true;continue}
        for (const r of run) r.evidence=id++
        groups.push(run)
      }
    }
  }
  if (skipped||conflicts.size) warnings.push('Check for ambiguous, conflicting or unsupported text. Use separate, short paragraphs.')
  return groups.filter(group=>!group.some(row=>labelKeys(row).some(name=>conflicts.has(row.kind+':'+name)||disputedTerms.has(name))||
    (row.kind==='year'&&disputedYears.has(row.target))||
    (row.kind==='blank'&&(conflicts.has('cue:'+cueKey(row))||disputedTerms.has(cueKey(row))))))
}
