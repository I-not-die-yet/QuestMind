import {calculate,money,cents,transfer} from '../src/maths.js'

export const chapter='The Missing Numbers'
export function festivalReady(done){
  return ['cafe','market','bank'].every(id=>done.includes(id))
}
export function briefing(m){
  const {id,base,rise,cut}=m
  if(id==='market')return `Nori, the festival fruit order has lost its label! Find the basket marked <b>${money(base)}</b>. Then we can use the ${cut}% coupon.`
  if(id==='bank')return 'Nori, we saved up for the festival lights. My ledger shows the same interest payment twice. Can you check the balance?'
  const difference=cents(calculate(m,'original').total)-cents(calculate(m).total)
  if(rise===cut&&difference>0)return `Nori, I raised the lunch price by <b>${rise}%</b>. A guest used a <b>${cut}%</b> coupon, but I charged them <b>${money(difference/100)}</b> too much. Can you check my receipt? My old menu is outside.`
  return 'Nori, two receipts for the same festival lunch show different prices! Did I use the wrong discount? My old menu is outside.'
}

export function discovery(m){
  const {id,base,rise,cut}=m
  const {now,total}=calculate(m)
  if(m.mode==='reverse'){
    const share=Number((100-cut).toFixed(6))
    return {rule:'The receipt shows '+share+'% of the original tag. Divide by that fraction to undo the discount.',trail:money(m.paid)+' ÷ '+share+'% = '+money(base)}
  }
  const rule={
    cafe:`After a ${rise}% rise, take ${cut}% off the new price. The two percentages use different starting amounts.`,
    market:`A ${cut}% coupon leaves ${Number((100-cut).toFixed(6))}% of the tag price to pay.`,
    bank:`The first year’s interest stays in the account. It earns ${rise}% too in year two.`
  }[id]
  return {rule,trail:[base,...(id==='market'?[]:[now]),total].map(money).join(' → ')}
}

export function practiceResult({guided,helpUsed,attempts,fromNotes}){
  if(guided||helpUsed||attempts||fromNotes)return 'Reviewed'
  return 'Solved solo'
}
export function nextPractice(order){
  const i=order.turn||0
  if(order.mode==='reverse'){
    const next=transfer(order,i)
    return {...next,mode:'reverse',paid:cents(calculate(next).total)/100}
  }
  return order.practice?.[i]||transfer(order,i)
}

export function festivalBudget(missions){
  const prices=Object.fromEntries(missions.map(m=>[m.id,cents(calculate(m).total)]))
  const {cafe,market,bank}=prices
  return {lunch:cafe/100,basket:market/100,balance:bank/100,difference:bank-cafe-market}
}
