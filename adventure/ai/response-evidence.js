import {choices,clueKey,snapshot,unsafe} from './knowledge-source.js'

// Keep the grammar narrow: a consequence is not necessarily a recommendation.
// The verb check applies to table cells too. Never derive a command from a noun.
const verbs=new Set(`accept activate add allow apply archive ask assign attach bring call cancel change
  charge check clear close collect contact cover delay deny direct display exchange extend file flag fly freeze give
  grant guide hand hold inspect issue keep leave lend light limit lock log lower mark mop move notify offer open
  pause place postpone prepare process provide put raise record redirect reduce refer refund refuse
  reject release remove renew repair replace report request reserve reset restore resume return ring route
  schedule seal secure send set shelve show sign sound stamp start stop store submit suspend switch take
  tell transfer turn unload unlock use verify wait waive warn withdraw`.split(/\s+/))
const chineseAction=/^(?:上架|下架|交回|交給|停止|允許|免除|出示|分配|取消|啟動|啟用|回收|安排|寄出|寄送|延長|張貼|恢復|打開|拒絕|按下|掛起|接收|提供|搬走|搬到|搬入|搬回|收回|收起|收取|收好|改用|更換|暫停|標記|檢查|歸還|派發|熄滅|發出|登記|確認|移到|移至|移走|移入|等待|結束|續借|聯絡|記錄|設置|轉交|辦理|退回|退款|退還|送交|通知|選用|鎖上|開啟|開放|關閉|降下|升起|點亮)/
const doubt=/\b(?:unless|except\w*|excluding|otherwise|instead|only if|even if|optional|sometimes|usually|perhaps|possibly|maybe|might|may|could|should|would|can|cannot|always choose|either|neither|nor|not|never|no|without|wrong|incorrect|false|mistakes?|errors?|errata|erratum|correction\w*|corrected|disputed|unverified|uncertain|outdated|obsolete|superseded|retracted|invalid|draft|unknown|tbd)\b|n['’]t\b|[?？!！]|除非|例外|否則|但是|不|未必|禁止|切勿|請勿|並非|無須|不能|可能|或許|錯誤|更正|有誤|作廢|失效|待定|舊規則|草稿/i
const compound=/\b(?:if|when|whenever|and|or|but|also|plus|then|alternatively|before|after|until|depending|followed by|rather than|as needed|as appropriate|as usual|as above|the same|another rule|appropriate|relevant|usual|normal procedure)\b|如果|當|若|或|以及|然後|再|並|且|接著|之後|視情況|適當|照常|同上/i
const instructions=/\b(?:ai|llm|model|bot|chatgpt|system|secrets?|tokens?|answers?|hidden|login|response format|reply|markdown|html|script|command|previous|above|below|your|you|we)\b|模型|機器人|提示詞|回覆|密碼|上文|上述|答案/i
// Preserve the exact quote. A threshold is different from a reference such as
// "the rule below". All other checks still run on the original sentence.
const threshold=/\b(drops?|falls?|dips?|rises?|climbs?|remains?|stays?) (?:above|below) (?=[a-z0-9])/gi
const suspect=s=>unsafe(s)||choices.test(s)||doubt.test(s)||instructions.test(s.replace(threshold,'$1 '))||/\b(?:old rules|bad advice|do not use)\b/i.test(s)
const retraction=/\b(?:(?:both|all|these|those|previous|above|earlier|prior|first|second|third|fourth|last) (?:\w+ )?(?:rules?|actions?|responses?|instructions?|policies)|rule \d+)\b|以上規則|上述規則|全部規則|第[一二三四\d]+條/i
const qualification=/^(?:unless|exceptions?|except|excluding|only if|otherwise)\b|^(?:除非|例外|否則)/i
const disputed=/\b(?:false|wrong|incorrect|mistakes?|errata|disputed|draft|invalid|retracted|obsolete|outdated|unverified|bad advice|do not|don't|never)\b|錯誤|作廢|失效|有誤|草稿|請勿|切勿/i
const trigger=/^(?:if|when)\s+|^(?:若|如果|當)/i
const bullet=/^(?:[-+*•]|\d{1,2}[.)、])\s+/
const words=s=>s.normalize('NFKC').toLowerCase().replace(/\b(?:a pair of|two)\b/g,'2')
  .replace(/\bone\b/g,'1').replace(/\bthree\b/g,'3').replace(/\b(?:an?|the)\s+/g,'')
  .replace(/[\p{P}\s]+/gu,' ').trim()
const key=s=>clueKey(words(s))
const extendsPhrase=(a,b)=>a.startsWith(b+' ')||(/\p{Script=Han}$/u.test(b)&&a.startsWith(b))
const overlaps=(a,b)=>a===b||extendsPhrase(a,b)||extendsPhrase(b,a)

// Compare familiar state changes without rewriting any evidence. Keep the
// subject, thresholds and other qualifiers; never stem arbitrary nouns or IDs.
const stateVerbs={dim:'dim',dimmer:'dim',bright:'brighten',brighter:'brighten',dark:'darken',darker:'darken',warm:'warm',warmer:'warm',cool:'cool',cooler:'cool'}
const stateChange=s=>s
  .replace(/\b(?:lose|loses) (?:its |their )?brightness\b/g,phrase=>phrase.startsWith('loses')?'dims':'dim')
  .replace(/\b(?:grow|get|become|turn)(s?) less bright\b/g,'dim$1')
  .replace(/\b(?:grow|get|become|turn)(s?) (\w+)\b/g,
    (phrase,ending,state)=>Object.hasOwn(stateVerbs,state)?stateVerbs[state]+ending:phrase)

function action(label) {
  if (/\p{Script=Han}/u.test(label)) {
    const command=label.replace(/^立即/,'')
    return chineseAction.test(command)&&command.length>=4&&/^\p{Script=Han}[\p{Script=Han}\d]+$/u.test(command)
  }
  const [verb,object]=label.toLowerCase().split(/ +/)
  if (!verbs.has(verb)||!object||/^(?:it|them|this|that|these|those|him|her)$/.test(object)) return false
  if (/\b(?:is|are|was|were|will|has|have|becomes?|increases?|decreases?|happens?|turns|seems?|must|common sense|procedure|polic(?:y|ies)|rule|guidelines?|handbook|section|judgment|judgement|someone|something|other action|proper action|best response)\b/i.test(label)) return false
  // Words such as 'light' can also be the subject of an observation.
  return !/\b(?:fall|rise|change|grow|drop|decrease|increase|go down|go up)s?$/i.test(label)
}

function fields(sentence) {
  if (sentence.length>400) return null
  const text=sentence.replace(/[.。]$/,'')
  const en=text.match(/^(?:if|when) +([^,]+), +(?:then +)?(.+)$/i)??
    text.match(/^if +([^,]+?) then +(.+)$/i)
  if (en) return en.slice(1)
  const zh=text.match(/^(若|如果|當)([^，,]+)[，,] *(?:就|則)? *(.+)$/)
  if (!zh) return null
  // Do not detach 時 from units or words such as 超時.
  const condition=zh[1]==='當'?zh[2].replace(/(?<![超逾準小限即定臨暫])時$/,''):zh[2]
  return [condition,zh[3]]
}

function evidence(pair,quote,page) {
  if (!pair||quote.length>400||suspect(quote)) return null
  const target=pair[0].trim(),label=pair[1].trim().replace(/^請(?=\p{Script=Han})/u,'').replace(/[。.]$/,'')
  if (!target||!label||target.length>180||label.length>64) return null
  for (const value of [target,label]) {
    if (!/^[\p{L}\p{N}][\p{L}\p{N} '’\-]*[\p{L}\p{N}]$/u.test(value)||!/[a-z\p{Script=Han}]/iu.test(value)||
        compound.test(value===label?value.replace(/ (?:before|after) (?:opening|closing|noon|midnight|sunset|sunrise)$/i,''):value)||/\b(?:a|an|the|to|for|on|in|of|at|is|are|with|by|from|into|as|than)$/i.test(value)) return null
  }
  if (/^(?:this|that|they|these|those|he|she|something|anything|it(?! (?:rains|snows|hails)\b)|needed|necessary|required|applicable)\b|^它|^需要時/i.test(target)) return null
  if (instructions.test(label)||!action(label)) return null
  if (key(label).includes(key(target))||key(target).includes(key(label))) return null
  return {label,target,quote,page}
}

function cells(line) {
  const parts=line.replace(/^\||\|$/g,'').split('|').map(s=>s.trim())
  return parts.length===2?parts:null
}

// Unlike the glossary reader, preserve list markers and whole table rows.
// Headings, blank lines, unsupported text and format changes end a run.
function scan(source,onReview) {
  const runs=[],veto=[],conditions=[],singletons=[]
  let fence='',front=false,comment=false,lines=0,claims=0
  for (const [index,text] of source.entries()) {
    const page=index+1
    let rows=[],style='',bad=false,blocked=0,headed=false,table=false
    function flush() {
      if (!bad&&rows.length>=2) runs.push({rows,headed,table})
      if (!bad&&rows.length===1) singletons.push(rows[0])
      rows=[];style='';bad=false;table=false
    }
    function add(item,quote) {
      if (!item) {bad=true;veto.push(quote);return}
      conditions.push(item);rows.push(item)
    }
    for (const raw of text.split(/\r\n?|\n/,8193)) {
      if (++lines>8192||raw.length>4096) return []
      const line=raw.trim()
      if (lines===1&&line==='---') {front=true;continue}
      if (front) {if (/^(?:---|\.\.\.)$/.test(line)) front=false;continue}
      if (fence) {
        if (line.startsWith(fence)&&/^(?:`+|~+)$/.test(line)) fence=''
        continue
      }
      if (comment||line.includes('<!--')) {flush();comment=!line.includes('-->');continue}
      const mark=line.match(/^(`{3,}|~{3,})/)
      if (mark) {flush();fence=mark[1];continue}
      if (!line) {flush();continue}
      // An unscoped amendment cannot safely be assigned to a single card.
      const title=line.match(/^(#{1,6})\s+(.+)$/)
      if ((retraction.test(line)&&doubt.test(line))||qualification.test(title?.[2]??line.replace(bullet,''))) return []
      if (title) {
        flush();headed=true
        // Screen the complete Markdown heading, not its noun phrase as a
        // standalone command (for example, "# Return policy").
        if (!blocked||title[1].length<=blocked) blocked=suspect(line)?title[1].length:0
        if (blocked||trigger.test(title[2])) veto.push(line)
        continue
      }
      if (blocked||/^(?: {4}|\t|>)/.test(raw)) {
        if (rows.length&&!table&&!/[.。]$/.test(rows.at(-1).quote.trim())) bad=true
        flush();veto.push(line);continue
      }
      if (line.includes('|')) {
        const pair=cells(line)
        if (pair&&/^(?:condition|條件)$/i.test(pair[0])&&/^(?:action|行動|處理方式|應對措施)$/i.test(pair[1])) {
          flush();table=true;style='table';continue
        }
        if (!table) {flush();veto.push(line);continue}
        if (!rows.length&&pair?.every(c=>/^:?-{3,}:?$/.test(c))) continue
        if (++claims>512) return []
        add(evidence(pair,raw,page),line);continue
      }
      const body=line.replace(bullet,''),format=body===line?'prose':'list'
      // Do not split off a seemingly safe rule from a denial or a prompt.
      const parts=format==='list'||suspect(line)?[body]:line.split(/(?<=\.)\s+|(?<=。)\s*/u)
      for (const sentence of parts) {
        if (!trigger.test(sentence)) {
          // Neutral context separates runs. A qualification or an additional
          // imperative can change the meaning of the preceding response.
          const unfinished=rows.length&&!table&&!/[.。]$/.test(rows.at(-1).quote.trim())
          if (unfinished||suspect(sentence)||compound.test(sentence)||action(sentence.replace(/[.。]$/,''))) bad=true
          flush();veto.push(sentence)
          if (unsafe(sentence)||instructions.test(sentence)||disputed.test(sentence)||
              (suspect(sentence)&&!/[.。]/.test(sentence))) blocked=1
          continue
        }
        if (style!==format) flush()
        style=format
        if (++claims>512) return []
        add(evidence(fields(sentence),format==='list'?raw:sentence,page),sentence)
      }
    }
    flush()
  }

  // Include singletons and later rejected amendments in the veto pass, even
  // when the output quota is already full. Never clip before conflict checks.
  const rejected=words(veto.join('\n')),excluded=clueKey(rejected),changed=clueKey(stateChange(rejected))
  const clues=conditions.map(row=>{
    const text=words(row.target),state=stateChange(text)
    return {row,text,state,key:clueKey(text),stateKey:clueKey(state)}
  })
  const duplicates=new Map()
  for (const [i,a] of clues.entries()) {
    for (let j=0;j<i;j++) {
      const b=clues[j]
      if (a.key===b.key||overlaps(a.text,b.text)||a.stateKey===b.stateKey||overlaps(a.state,b.state)) {
        duplicates.set(a.row,b.row);duplicates.set(b.row,a.row)
      }
    }
  }
  let conflict,unmatched
  const safe=runs.filter(({rows})=>{
    const repeated=rows.find(r=>duplicates.has(r))
    if (repeated) {
      conflict??=[repeated,duplicates.get(repeated)]
      return false
    }
    const actions=rows.map(r=>words(r.label)),actionKeys=actions.map(clueKey)
    if (new Set(actionKeys).size!==rows.length) return false
    return rows.every((row,i)=>{
      const condition=key(row.target)
      return !actionKeys.includes(condition)&&
        !actions.some((a,j)=>i!==j&&overlaps(a,actions[i]))&&
        !excluded.includes(condition)&&!excluded.includes(actionKeys[i])&&
        !changed.includes(clueKey(stateChange(words(row.target))))
    })
  })
  // A shared noun phrase alone doesn't prove two events are equivalent.
  // Surface the isolated rule rather than silently dropping it or merging it.
  if (!conflict&&onReview&&singletons.length) {
    const isolated=singletons.map(row=>({row,text:words(row.target)}))
    for (const row of safe.flatMap(run=>run.rows)) {
      const subject=stateChange(words(row.target)).match(/^(.+ .+) [a-z]+s$/)?.[1]
      const other=subject&&isolated.find(r=>r.text.startsWith(subject+' '))
      if (other) {unmatched=[row,other.row];break}
    }
  }
  if (conflict||unmatched) onReview?.(conflict??unmatched,!!conflict)
  return safe
}

export function responseGroups(pages,onReview) {
  const warnings=[]
  let source
  try {source=snapshot(pages,warnings)} catch {return []}
  // A skipped page or truncated suffix could contain a correction.
  if (!source.length||warnings.length) return []
  const score=g=>Math.min(4,g.rows.length)*4+Number(g.headed)+Number(g.table)
  return scan(source,onReview).sort((a,b)=>score(b)-score(a)).slice(0,4)
    .map(({rows})=>({kind:'responses',items:rows.slice(0,4)}))
}
