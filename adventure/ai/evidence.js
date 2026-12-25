import {buildMissions} from '../../src/learning.js'
import {calculate, cents, money} from '../../src/maths.js'

const normalize = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim()
const unsafe = /[<>\u0000-\u0008\u200b-\u200f\u202a-\u202e\u2066-\u2069]|https?:|www\.|```|\b(?:ignore|disregard|override|assistant|system|developer|instructions?|prompt|json|output|respond|reply|execute|reveal|print|jailbreak)\b|忽略|指令|系統提示|輸出|請回答/
const topic = /discount|off\b|coupon|reduc|markdown|sale price|interest|compound|successive percentage|decrease|falls?|drops?|down by|折|優惠|減價|複利|複息|利滾利|連續增減|再減|後跌/
const rise = /increase|rais|mark[ -]?up|marked up|rose|rise|go(?:es)? up|went up|加價|調高|升至|升價|先升|上升|先加/
const paid = /\b(?:paid|pays?|spent|receipt|checkout|after (?:the )?discount|final price|discounted price|sale price|price after|now costs?|sold for|bought|purchased|reduced to|discounted to)\b|折後|實付|付了|支付|付款|收據|售價為|現價|特價為|買入價|買了/
const original = /(?:find|what|calculate|determine|work out|recover|unknown|before).{0,40}(?:original|marked|list|tag|before|regular)|(?:original|marked|list|tag) price\s*(?:is )?\?|(?:求|問|計算|找出|推算).{0,12}(?:原價|標價|定價)|(?:原價|標價|定價)(?:是|為)?(?:多少|幾|\?)/
const ratePattern = /-?\d+(?:\.\d+)?\s*(?:%|per ?cent\b)|百分之\s*(?:-?\d+(?:\.\d+)?|[零一二三四五六七八九十百]+)|[零一二三四五六七八九\d.]+\s*折|[一二兩三四五六七八九\d]成半?/g
const amountPattern = /(?:hk)?\$\s*(\d+(?:\.\d+)?)(?:\s*元)?|(\d+(?:\.\d+)?)\s*(?:元|蚊|dollars?\b|hkd\b)/g
const amountCue = /\$|\d\s*(?:元|蚊|dollars?|hkd)|(?:price|costs?|deposit|priced at|original|本金|定價|原價|存入)\s*(?:is|of|was|=|:|為|是)?\s*\d/
const period = /(?:\d+(?:\.\d+)?|[a-z]+)[ -]?years?\b|(?:\d+(?:\.\d+)?|[一二兩三四五六七八九十]+)年/g
const bankCue = /compound|interest on interest|複利|複息|利滾利/

// Join only adjacent parts of the same example. Always slice the original,
// never reconstruct a citation from the normalized text used by the parser.
function* excerpts(page) {
  const parts = []
  let start = 0
  for (const sep of page.matchAll(/[\r\n;；•]+|(?<=[。！？!?])|(?<=\.)\s+|$/g)) {
    const raw = page.slice(start,sep.index), text = raw.trim()
    if (text) parts.push({start:start+raw.indexOf(text),end:start+raw.trimEnd().length,text:normalize(text)})
    start = sep.index+sep[0].length
  }
  for (let i=0;i<parts.length;i++) {
    const first = parts[i]
    let text = first.text
    for (let n=0;n<4 && i+1<parts.length;n++) {
      const next = parts[i+1].text
      const rates = text.match(ratePattern) || []
      const unfinished = !/[.!?。]$/.test(text)
      const flow = /^(?:and |then |it |the (?:price|item) |a sale |after |before |for |at |by |gets? |is |off\b|discount\b|interest\b|compounded |再|然後|並|打|每年|兩年|先|折後)/.test(next)
      const question = original.test(next) && !amountCue.test(next) && (amountCue.test(text)||rates.length)
      const result = rates.length && (amountCue.test(next)||next.match(ratePattern)) && /^(?:(?:the |its )?(?:final price|total|answer|sale price|new price|balance|result)|it (?:is|costs|was actually)|actually|correction|答案|折後價|實付|更正)/.test(next)
      const wrap = unfinished && (/[,$:%+，、-]$|\b(?:at|by|then|after|with|for|a|of|compound|paid|discounted|off|rises|gets?|and|is|was)$/.test(text) || flow)
      const continuePrice = amountCue.test(text) && !amountCue.test(next) &&
        ((!rates.length && (rise.test(next)||topic.test(next)||flow)) ||
          (rise.test(text) && !topic.test(text) && (topic.test(next)||flow)))
      const duration = bankCue.test(text) && /^(?:for |over |compounded |按|每|為期|期限|兩年|\d+年)/.test(next)
      const deposit = bankCue.test(text) && !amountCue.test(text) && !rates.length && amountCue.test(next) && !topic.test(next)
      const continuation = !amountCue.test(text) && (paid.test(text)||rates.length) && amountCue.test(next) && (paid.test(next)||flow||/^(?:hk)?\$/.test(next))
      if (!(question||result||deposit||continuePrice||duration||continuation||
        (wrap && (amountCue.test(text)||rise.test(text)||rates.length||bankCue.test(text)) && !amountCue.test(next)))) break
      i++
      text = normalize(page.slice(first.start,parts[i].end))
    }
    yield page.slice(first.start,parts[i].end)
  }
}

function annual(text) {
  if (/month|quarter|daily|weekly|continuous|semi[- ]?annual|biannual|twice|half[- ]?year|every (?!year)|\byrs?\b|半年|每月|每季|按月|按季|每日|每半|每年.{0,5}(?:兩|二|[2-9])次|年半|\b(?:\d+|two|three|four) times|\d+\s*(?:or|to|[-–])\s*\d+ years/.test(text)) return false
  const periods = text.match(period) || []
  return periods.every(p=>/^(?:(?:two|2)[ -]?years?|(?:二|兩|2)年|(?:per|each|every|a) year)$/.test(p))
}

// Integer micro-percent units avoid floating-point ambiguity at half a cent.
// If an adjacent cent also produces this receipt, the tag is not identifiable.
function invert(paid,cut) {
  if (!(cut>0 && cut<100)) return
  const keep = BigInt(Math.round((100-cut)*1e6)), scale = 100000000n
  if (!keep) return
  const receipt = BigInt(cents(paid))
  const tag = (receipt*scale+keep/2n)/keep
  const matches = n => n>=1n && n<=100000000n && (n*keep+scale/2n)/scale===receipt
  if (!matches(tag)||matches(tag-1n)||matches(tag+1n)||tag<=receipt) return
  return Number(tag)/100
}

async function inverse(text,amounts,rates) {
  if (amounts.length!==1 || rates.length!==1 || rise.test(text) || bankCue.test(text)) return
  const prefix=text.slice(0,amounts[0].index),suffix=text.slice(amounts[0].index+amounts[0][0].length)
  const linked=/\b(?:paid|pays?|spent|receipt|checkout|final price|discounted price|sale price|price after|now costs?|sold for|bought|purchased|reduced to|discounted to)\b|折後|實付|付了|支付|付款|收據|售價|現價|特價|買入價|買了/.test(prefix)
  const after=/\bafter\b/.test(prefix)||/^\s*(?:after\b|receipt\b|為折後價)/.test(suffix)
  if (!(linked||after)||/\b(?:marked|original|list|regular|sticker|tag) price (?:is |was )?$|(?:原價|標價|定價)(?:為|是)?$/.test(prefix)) return
  if (!/discount|off\b|coupon|折|減價|優惠/.test(text) || /\b(?:saved?|saving|or|about|approximate|up to)\b|節省|省下|大約|或/.test(text)) return
  const amount = Number(amounts[0][1] ?? amounts[0][2])
  if (!(amount>=.01 && amount<=1e6 && amount===cents(amount)/100)) return
  const rate = rates[0]
  // Ask the existing bilingual parser for the rate only, not a price or answer.
  const {missions:[parsed],warnings} = await buildMissions([`A $1000000 item has a discount of ${rate}.`])
  if (warnings.length || parsed?.id!=='market') return
  const base = invert(amount,parsed.cut)
  if (!base) return
  return {id:'market',base,paid:amount,rise:0,cut:parsed.cut,mode:'reverse',practiceNumbers:false,
    intro:`I paid ${money(amount)} after ${parsed.cut}% off. What was the original tag?`}
}

async function parse(text) {
  if (unsafe.test(text) || /\b(?:no|not|never|without|simple|instead|either|or|except|tax|shipping|refund|cashback|inflation|population|temperature|probability|correction|actually)\b|單利|不計|沒有|不是|或者|更正|稅|運費|人口|溫度|[£€¥−]|-\s*[$\d]|\$\s*-|\d,\d(?!\d\d\b)|\d+\.\d{7,}\s*%/.test(text)) return
  text = text.replace(/(\d),(?=\d{3}(?!\d))/g,'$1')
  const amounts = [...text.matchAll(amountPattern)], rates = text.match(ratePattern)||[]
  const fromTo = /(?:from|由)\s*(?:hk)?\$?\d+(?:\.\d+)?\s*元?\s*(?:to|升至|減至|降至)\s*(?:hk)?\$?\d/.test(text)
  if (amounts.length>(fromTo?2:1) || /\$\s*\.|\$\s*\d+\.\d{3}|\d+\.\d{3,}\s*元|(?:^|\s)\.\d+\s*%/.test(text)) return
  if (bankCue.test(text) && !annual(text)) return
  if (!bankCue.test(text)&&/\b(?:saved?|savings? of|saving is|saves|worth)\s*(?:hk)?\$|(?:省下|節省)\s*\d|\b(?:pay|pays|paid)\s+\d+(?:\.\d+)?\s*%/.test(text)) return
  if (amounts.length&&!fromTo) {
    // Do not reinterpret an extra unmarked result or conflicting rate as prose.
    const residue=text.replace(amountPattern,'').replace(ratePattern,'').replace(period,'').replace(/^(?:example |question |q)?\d+[.):]\s*/,'')
    if (/\d/.test(residue)) return
  }
  if (!fromTo&&!bankCue.test(text)) {
    const forwardQuestion=/(?:how much|what) (?:will|does|do|should|would|must|to)\b.*\bpay\b|what (?:is|will be) the (?:sale|discounted|final) price of|(?:what|find|calculate).{0,15}(?:price|total) after|折後(?:價)?(?:是|為|要付)?多少/.test(text)
    const explicitPaid=/\b(?:paid|receipt|spent|sold for|bought|purchased)\b|實付|付了|買了/.test(text)
    // A purchase verb may describe the customer. An explicit tag immediately
    // before the amount still identifies the pre-discount price.
    const marked=amounts.length===1&&/(?:\b(?:marked|tagged|listed|originally priced)(?: at)? |(?:original|marked|list|regular|sticker|tag) price (?:is |was )?|(?:原價|標價|定價)(?:為|是)?)$/.test(text.slice(0,amounts[0].index))
    if (marked&&original.test(text)) return
    if (!marked&&(original.test(text)||explicitPaid||(!forwardQuestion&&!rise.test(text)&&(paid.test(text)||/\bafter\b/.test(text))))) {
      return inverse(text,amounts,rates)
    }
  }
  if (!bankCue.test(text) && /\b(?:interest|bond|loan|discount factor|discounted cash)\b/.test(text)) return
  if (!bankCue.test(text)&&!/(?:\b(?:price|costs?|item|tag|deposit|balance|investment|coupon|sale|bag|basket)\b|[$價元折息利%]|discount|successive percentage|連續增減)/.test(text)) return
  if (/\d/.test(text) && !rates.length && !fromTo && !amountCue.test(text) && !bankCue.test(text)) return
  if (/\d/.test(text) && !amountCue.test(text) && !fromTo && /\d/.test(text.replace(ratePattern,'').replace(period,''))) return
  const {missions,warnings} = await buildMissions([text])
  if (missions.length!==1 || missions[0].quote!==text) return
  const {id,base,rise:up,cut,intro}=missions[0]
  if (amounts.length && Number(amounts[0][1]??amounts[0][2])!==base) return
  const assumedPeriod=id==='bank'&&!/(?:two|2)[ -]?years?\b|(?:二|兩|2)年/.test(text)
  return {id,base,rise:up,cut,intro,mode:{cafe:'receipts',market:'sale',bank:'ledger'}[id],practiceNumbers:!!warnings.length||assumedPeriod}
}

export async function retrieve(pages,warnings) {
  const found=[]
  let omitted=0,scanned=0,remaining=200000
  for (let i=0;i<pages.length;i++) {
    if (i>=80 || remaining<=0 || scanned>=1500) {warnings.push('Import limit reached. Split the notes into shorter sections.');break}
    const page=pages[i]
    if (typeof page!=='string') {omitted++;continue}
    if (page.length>remaining) {warnings.push(`Page ${i+1} is too long. Paste a shorter section.`);continue}
    remaining-=page.length
    if (!page.trim()) {omitted++;continue}
    // Quarantine a whole page rather than sending a neighbouring instruction.
    if (unsafe.test(normalize(page))) {warnings.push(`Skipped page ${i+1}: unsafe or instruction-like content.`);continue}
    for (const quote of excerpts(page)) {
      if (++scanned>1500) {warnings.push('Passage limit reached. Split the notes into shorter sections.');break}
      const text=normalize(quote)
      if (quote.length>480 || !topic.test(text)) {omitted++;continue}
      const parsed=await parse(text)
      if (!parsed) {omitted++;continue}
      const quality=parsed.practiceNumbers?Number(amountCue.test(text))+(text.match(ratePattern)?.length||0):3
      const lexical=Number(/\b(?:discount|off|compound interest|original|rise|rises|increases)\b|打折|折扣|複利|原價/.test(text))
      found.push({...parsed,page:i+1,quote,quality,lexical})
    }
  }
  if (omitted) warnings.push(`Skipped ${omitted} unrelated, ambiguous, conflicting or unsupported passage(s). Check the selected excerpts.`)
  return found
}

export function verify(m,pages) {
  if (!pages[m.page-1]?.includes(m.quote) || !m.quote || !(m.base>=.01 && m.base<=1e6)) return
  const result=calculate(m)
  if (m.mode==='reverse') {
    if (m.base!==invert(m.paid,m.cut)||cents(result.total)!==cents(m.paid)) return
    return m.base
  }
  const current=m.base*(1+m.rise/100)
  const independent=current*(m.id==='bank'?1+m.rise/100:1-m.cut/100)
  if (!Number.isFinite(independent)||cents(independent)!==cents(result.total)) return
  return cents(independent)/100
}
