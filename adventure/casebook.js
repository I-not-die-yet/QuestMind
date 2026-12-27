import {generateCases} from './ai/index.js'
import {archiveTrip} from './places.js'
import {calculate,cents,money,stories} from '../src/maths.js'

const plans={
  chain:['forest','The silent forest','Biology · Food chains','Help Fern reconnect a broken food chain and bring life back to the forest.'],
  memory:['academy','The lost delivery','ICT · Memory and storage','Test a power cut with Byte, then save the dispatch list at the Warehouse.'],
  receipts:['cafe','Two receipts, one lunch','Changing prices','Find the torn receipt and flag the overcharge.'],
  sale:['market','The missing sale tag','Single discount','Track down a basket and fix the sale tag.'],
  reverse:['market','A tag in the wind','Reverse percentages','Use the till slip to find the original price.'],
  ledger:['bank','The rival ledgers','Compound interest','Check two years of interest and audit the ledger.']
}
const modes={cafe:'receipts',market:'sale',bank:'ledger'}
export function plan(m){
  if(m.id==='archive')return {id:m.id,title:archiveTrip(m.mode).title,topic:{
    startup:'Business simulator',signal:'Respond to signals',kit:'Field equipment',wire:'News desk',order:'Record order',match:'Term matching',restore:'Missing words',audit:'Check the proofs',incident:'Apply a concept'
  }[m.mode],goal:m.objective}
  const [id,title,topic,goal]=plans[m.mode]||plans[modes[m.id]]
  return {id,title:m.title||title,topic,goal}
}
export const caseName=m=>m.mode?plan(m).title:stories[m.id].quest
export const remaining=m=>Number((100-m.cut).toFixed(6))
export function assignment(m){
  const {base,cut,rise}=m
  if(m.mode==='reverse')return 'Nori, I found a receipt for '+money(m.paid)+' after '+cut+'% off. Which basket did we sell? The stalls still show the old prices.'
  if(m.mode==='sale')return 'Nori, the '+money(base)+' basket has a '+cut+'% coupon. The till has mixed up the saving and the price. Can you fix both labels?'
  if(m.mode==='ledger')return 'Nori, I left '+money(base)+' in the account at '+rise+'% a year. Two ledgers disagree over the second year. Which one can we trust?'
  return 'Nori, two guests ordered the same lunch. After a '+rise+'% rise and a '+cut+"% coupon, their receipts don't match. Can you find the overcharge?"
}

// The game accepts only supported, checkable case data. Story text is escaped at render time.
export function checkedCases(result,pages){
  const missions=[],seen=new Set()
  const warnings=(Array.isArray(result?.warnings)?result.warnings:[]).filter(w=>typeof w==='string').slice(0,4)
  const rows=Array.isArray(result?.missions)?result.missions:[]
  const sourced=m=>Number.isInteger(m.page)&&m.page>0&&typeof m.quote==='string'&&m.quote.trim().length>0&&
    m.quote.length<=600&&pages[m.page-1]?.includes(m.quote)
  function valid(m){
    if(!m||!Object.hasOwn(modes,m.id)||!sourced(m))return false
    const {base,rise,cut,id}=m
    return [base,rise,cut].every(Number.isFinite)&&base>=.01&&base<=1e6&&cents(base)/100===base&&
      (id==='market'?rise===0:rise>0&&rise<=100)&&(id==='bank'?cut===0:cut>0&&cut<=100)
  }
  const clean=(v,max)=>typeof v==='string'&&v.length<=max&&!/[0-9<>$%{}\u0000-\u001f]|https?:|www\.|ignore previous/i.test(v)?v.trim():''
  const fields=m=>({id:m.id,base:m.base,rise:m.rise,cut:m.cut,page:m.page,quote:m.quote,engine:m.engine==='model'?'model':'local'})
  for(const m of rows){
    if(!valid(m)||seen.has(m.id)||!Object.hasOwn(plans,m.mode)||plans[m.mode][0]!==m.id)continue
    const reverse=m.mode==='reverse',answer=reverse?m.base:cents(calculate(m).total)/100
    if(!Number.isFinite(m.verifiedAnswer)||answer!==m.verifiedAnswer)continue
    if(reverse&&(!Number.isFinite(m.paid)||m.paid<=0||m.cut>=100||m.practiceNumbers||
      !uniqueTag(m.base,m.paid,m.cut)))continue
    if(m.id!=='market'&&cents(answer)===cents(calculate(m,'original').total))continue
    const order={...fields(m),mode:m.mode,verifiedAnswer:answer,practiceNumbers:!!m.practiceNumbers,
      retrieval:m.retrieval==='hybrid'?'hybrid':'lexical',title:clean(m.title,48),hook:clean(m.hook,150)}
    if(reverse)order.paid=m.paid
    order.misconception={receipts:'wrong_base',sale:'saving_vs_total',reverse:'reverse_base',ledger:'simple_interest'}[m.mode]
    if(!reverse&&Array.isArray(m.practice)){
      const choices=m.practice.filter(p=>valid(p)&&p.id===m.id&&p.mode!=='reverse').slice(0,3)
      if(choices.length)order.practice=choices.map(fields)
    }
    missions.push(order);seen.add(m.id)
  }
  if(missions.length<rows.length)warnings.push('A case failed its source or maths check and was left out.')
  if(!missions.length&&!warnings.some(w=>w.startsWith('Try a note')))warnings.unshift('Try a note with a price and a discount, a price rise followed by a sale, or two years of compound interest.')
  return {missions,warnings}
}

function uniqueTag(base,paid,cut){
  if(!(paid<base&&paid===cents(paid)/100))return false
  const matches=n=>n>0&&n<=1e8&&Math.round(n*(100-cut)/100+1e-8)===cents(paid)
  const tag=cents(base)
  return matches(tag)&&!matches(tag-1)&&!matches(tag+1)
}

export async function prepareCases(pages,options={}){
  const result=await generateCases(pages,options)
  return checkedCases(result,pages)
}

// A second, physical decision using the student's figures. Never use model text as a key.
export function decision(m){
  const {total,change,now}=calculate(m),other=calculate(m,'original').total
  const right=money(total)
  let data
  switch(m.mode){
    case 'receipts':
      data=['Who needs a refund?', 'The correct lunch price is '+right+'. Pick the receipt that charged too much.',
        ['Window seat',money(other)],['Patio seat',right],
        'The coupon came off the old menu. Refund '+money((cents(other)-cents(total))/100)+'.',
        'That guest paid the right amount. Compare each slip with the new price.'];break
    case 'ledger':
      data=['Stamp the right ledger','Which balance includes interest earned on the first year’s interest?',
        ['Blue book',right],['Red book',money(other)],
        'The second year starts at '+money(now)+'.',
        'That book used the original deposit twice. Year one’s interest stayed in the account.'];break
    case 'sale':
      if(cents(change)===cents(total)){
        data=['Label the saving','Which tag shows the saving as a fraction of the original price?',
          ['Saving',m.cut+'%'],['Saving',m.cut/2+'%'],
          'The coupon applies once to the full price.','Read the coupon again. What fraction comes off the full price?']
        break
      }
      data=['Label the saving','The shopper pays '+right+'. Which amount belongs on the “You saved” sticker?',
        ['Sticker A',money(change)],['Sticker B',right],
        'Tag price minus what the shopper paid gives the saving.','That is what the shopper paid. Subtract it from the original price.'];break
    case 'reverse':
      data=['Rebuild the price tag','Pip collected '+money(m.paid)+' after '+m.cut+'% off. Which calculation recovers the tag?',
        ['Tag A',money(m.paid)+' ÷ '+remaining(m)+'%'],['Tag B',money(m.paid)+' × '+Number((100+m.cut).toFixed(6))+'%'],
        'The receipt shows '+remaining(m)+'% of '+money(m.base)+'.','Adding the discount back as a percentage of the smaller amount changes the base.'];break
    default:return null
  }
  const [title,question,correct,wrong,reason,hint]=data
  const index=(Math.floor(m.base)+Math.round(m.cut+m.rise)+m.page)%2
  return {title,question,options:index?[wrong,correct]:[correct,wrong],index,reason,hint}
}
