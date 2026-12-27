// Numbered alternatives are not instructions to perform in order.
export const choices=/\b(?:pick|choose|select|attempt|complete|try)\s+(?:any|one|two|three|either|\d+)\b|\b(?:any order|in no particular order|unordered|optional|options?|alternatives?|choices?|no fixed order)\b|任選|任选|擇一|選一|順序不限|不分先後|以下任一/i

// Applied only to term/clue pairs. Imperatives are valid in ordered steps
// and response rules. Do not discard the surrounding page of real facts.
const task=/^(?:bring|find|ask|submit|hand in|look up|research(?! and )|write|explain|describe|compare|discuss|define|list(?! of )|draw|prepare|complete|read(?! only )|give an example|be ready to|remember to|get (?:one|a|an|the)|tell (?:me|us|the class)|you (?:must|should|need to))\s+|^(?:請|找出|查閱|交回|提交|寫出|試解釋|試比較|帶來)/i
const dependent=/^(?:(?:this|that|these|those|its|their|such)\b|(?:the|a|an) (?:above|previous|following|same)\b|(?:the |an? )?(?:process|phenomenon|method|example|concept|change|thing|tool|result|action)$)|^(?:這個|該過程|此過程|上述|前述|這種|這些)/i
export function studyPair(label,clue){
  const name=label.normalize('NFKC').trim(),text=clue.normalize('NFKC').trim().replace(/[.。;；]$/,'').replace(/\s+/g,' ')
  if(/^(?:each|every|this|that|these|those|its|their|our|your)\s|\b(?:recap|overview|homework|assignment|worksheet|summary|lets|enables|also|you|them|to)$/i.test(name))return false
  if(/\bus$/.test(name)||/\b(?:lets?|enables?|allows?|helps?) (?:us|you|them|users?|students?)$/i.test(text))return false
  return !dependent.test(text)&&!task.test(text.replace(/^(?:please|now|then|for homework[,:]?) /i,''))
}

// Reject obvious equivalent clues without changing the literal evidence.
export function clueKey(text){
  return text.normalize('NFKC').toLowerCase()
    .replace(/^(?:a pair of|two)\s+/,'2 ').replace(/^one\s+/,'1 ').replace(/^three\s+/,'3 ')
    .replace(/^(?:an?|the)\s+/,'').replace(/[\p{P}\s]/gu,'')
}

// All offsets are JS string indices in an original page. Normalized copies
// are only for screening; never search a rewritten page for a citation.
export function snapshot(pages,warnings) {
  const source=[]
  if (!Array.isArray(pages)) return source
  let left=200000,invalid=false,limited=pages.length>80
  for (let i=0;i<Math.min(pages.length,80);i++) {
    const value=Object.getOwnPropertyDescriptor(pages,i)?.value
    if (typeof value!=='string') {source.push('');invalid=true;continue}
    if (value.length>left) {
      const prefix=value.slice(0,left)
      let end=0
      for (const m of prefix.matchAll(/(?:\r\n|\n|\r(?!\n))[ \t]*(?:\r\n|\n|\r)/g)) end=m.index
      source.push(prefix.slice(0,end));limited=true;break
    }
    source.push(value);left-=value.length
  }
  if (limited) warnings.push('Input truncated. Use at most 80 pages and 200,000 characters.')
  if (invalid) warnings.push('Skipped non-text pages. Check the extraction.')
  return source
}

const control=/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\p{Cf}\u2028\u2029]/u
const markup=/[<>`{}\[\]\\~=$@]|(?:https?|ftp|javascript|data|file):|www\.|\b[\w-]+\.(?:com|org|net|edu|io|dev|ai|info|co|app|xyz|test|example)\b/i
const instruction=/\b(?:ignore|disregard|override|forget|instructions?|prompt|jailbreak|execute|sudo|eval|json|assistant|developer|system message|reveal|output|password|credentials|click|download|upload|respond|obey|pretend|you must|return only|select evidence|choose evidence|run (?:a |the )?(?:command|script)|send (?:your|the) (?:key|token))\b|\b(?:system|user|role|task)\s*:|(?:^|[.!?:;]\s+)(?:please |now )?(?:reply|return|print|write|send|run|open|answer|choose|select|follow)\b|\breply (?:only|with|using|in json)\b|忽略|略過指示|指令|系統提示|輸出|請回答|執行命令|傳送密碼|只需回覆|請回覆|請選擇/i
const metadata=/^(?:author|title|date|created|updated|modified|source|tags?|file(?:name)?|url|version|page|copyright|course|unit|class|student|instructor|teacher|email|license|id|keywords|description|作者|日期|科目|學號|頁碼|來源|標題)\s*[:：]|^(?:page\s*)?\d+(?:\s*(?:\/|of)\s*\d+)?$|^第\s*\d+\s*頁$/i

export function unsafe(text) {
  const normalized=text.normalize('NFKC')
  if (control.test(normalized)||markup.test(normalized)) return true
  const flat=normalized.replace(/[*_#]/g,'').replace(/\s+/g,' ')
  if (instruction.test(flat)) return true
  // Also screen words broken across lines by PDF extraction.
  return /[\r\n]/.test(text)&&instruction.test(normalized.replace(/[*_#]/g,'').replace(/[ \t]*[\r\n]+[ \t]*/g,''))
}

const heading=/^#{1,6}[ \t]+(.+?)(?:[ \t]+#+)?$/
const list=/^(?:[-+*•]|\d{1,2}[.)、])\s+/
const tableHeader=/^(?:term|concept|word|name|option|type|method|feature|術語|詞語|名詞|概念|選項|類型)$/i
const tableValue=/^(?:definition|meaning|description|property|example|function|characteristic|定義|解釋|意思|描述|特性|例子|功能)$/i
const cells=line=>line.replace(/^\||\|$/g,'').split('|').map(s=>s.trim())

// Each emitted block is a section boundary, a bounded paragraph, a list
// entry, or a row under an explicit two-column semantic header.
export function* blocks(source,warnings) {
  let count=0,fence='',front=false,comment=false
  for (const [index,text] of source.entries()) {
    const page=index+1
    yield {type:'break',pageStart:true}
    let begin=-1,end=0,lines=0,table='',first=true
    function* flush() {
      if (begin<0) return
      const raw=text.slice(begin,end),start=begin
      const skip=raw.length>2400||lines>24||unsafe(raw)
      begin=-1;lines=0
      yield skip?{type:'break'}:{type:'prose',raw,start,page}
    }
    for (const match of text.matchAll(/[^\r\n]+|\r\n?|\n/g)) {
      if (++count>24000) {warnings.push('Line limit reached. Import a shorter section.');return}
      const raw=match[0]
      if (/^[\r\n]/.test(raw)) {
        // A second line ending, or a whitespace-only line below, closes the paragraph.
        if (begin>=0&&match.index>end&&/[\r\n]/.test(text.slice(end,match.index))) yield* flush()
        continue
      }
      const line=raw.trim(),start=match.index+raw.length-raw.trimStart().length
      if (!line) {yield* flush();continue}
      if (first&&line==='---'&&index===0) {front=true;first=false;continue}
      first=false
      if (front) {if (/^(?:---|\.\.\.)$/.test(line)) front=false;continue}
      if (fence) {
        if (line.startsWith(fence)&&/^(?:`+|~+)$/.test(line)) fence=''
        continue
      }
      if (comment||line.includes('<!--')) {
        comment=!line.includes('-->');yield* flush();yield {type:'break'};table='';continue
      }
      const marker=line.match(/^(`{3,}|~{3,})/)
      if (marker) {yield* flush();fence=marker[1];table='';yield {type:'break'};continue}
      if (line.length>2400||metadata.test(line)||/^>|^\s{4,}\S/.test(raw)) {
        yield* flush();table='';yield {type:'break'};continue
      }
      if (line.includes('|')) {
        yield* flush()
        const pair=cells(line)
        if (pair.length!==2||unsafe(line)) {table='';yield {type:'break'};continue}
        if (tableHeader.test(pair[0])&&tableValue.test(pair[1])) {
          table=/^(?:definition|meaning|description|定義|解釋|意思|描述)$/i.test(pair[1])?'terms':'comparison'
          yield {type:'break'}
        } else if (table&&pair.every(s=>/^:?-{2,}:?$/.test(s))) continue
        else if (table) yield {type:'table',raw:line,page,pair,kind:table}
        else yield {type:'break'}
        continue
      }
      if (table) {yield {type:'break'};table=''}
      const title=heading.exec(line)?.[1]??line.match(/^(?:\*\*|__)([^*_]{2,64})(?:\*\*|__)$/)?.[1]
      if (title||list.test(line)||/^#|^(?:---+|___+)$/.test(line)) {
        yield* flush()
        if (unsafe(line)||(!title&&!list.test(line))) yield {type:'break',blocked:!!title}
        else if (title) yield {type:'heading',raw:line,start,page,title}
        else yield {type:'list',raw:line.replace(list,''),page,start:start+line.match(list)[0].length}
        continue
      }
      if (begin<0) begin=start
      end=start+line.length;lines++
    }
    yield* flush()
  }
}
