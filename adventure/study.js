import {stories} from './field.js'
import {archiveTrip} from './places.js'
import {calculate,cents,money} from '../src/maths.js'
import {complete,missing} from './scraps.js'

// Use only facts the player has already seen. In particular, a partial
// ticket never names the missing rate or points to the remaining pieces.
export function recap(m,steps,done){
  if(!m)return ''
  const {id,base,rise,cut}=m,i=steps[id]||0
  if(id==='archive'){
    const trip=archiveTrip(m.mode)
    if(!i)return 'Meet Reed at '+trip.start+'.'
    if(i===1&&trip.trail.length===3)return 'Open Reed’s chest on the west pier.'
    return trip.trail.at(-1).name+' at '+trip.end+'.'
  }
  if(!i){
    const last=done.at(-1)
    return last&&last!=='archive'?stories[last].place+' is ready. '+stories[id].name+' needs a hand.':
      'Your next stop is '+stories[id].place+'.'
  }
  if(id==='forest')return ['','Check the west post for the first link.','Find the final link on the east post.','Follow the energy from food to consumer.'][i]
  if(id==='academy')return i===1?'Test the two devices at the Academy.':'Keep the delivery list safe at the Warehouse.'
  if(id==='cafe'){
    if(i===1)return 'Milo needs the price on the old menu.'
    if(i===2){
      if(steps.receipt===undefined||steps.receipt===complete)return 'Use today’s price to repair Milo’s receipt.'
      const left=missing(steps.receipt).length
      return left===1?'One receipt piece left in the Village.':left+' receipt pieces left in the Village.'
    }
    return 'Receipt fixed. Take '+cut+'% off '+money(calculate(m).now)+'.'
  }
  if(m.mode==='reverse')return i===1?'Find the tag that gives '+money(m.paid)+' after '+cut+'% off.':'Explain how to recover the original price.'
  if(id==='market')return i===1?'Pip needs the basket tagged '+money(base)+'.':
    'Basket found. Apply the '+cut+'% coupon once.'
  return i===1?'Finn needs the opening balance.':
    'Start with '+money(base)+'. Add '+rise+'% each year for two years.'
}

export function facts(m,repaired=false){
  const {id,base,rise,cut}=m
  if(id==='bank')return [['Deposit',money(base)],['Per year','+'+rise+'%'],['Time','2 years']]
  if(id==='market')return [['Tag price',money(base)],['Coupon','−'+cut+'%']]
  if(repaired){
    const {now,change,total}=calculate(m)
    if(cents(now)-cents(change)===cents(total))
      return [['Old menu',money(base)],['After +'+rise+'%',money(now)],['Coupon','−'+money(change)]]
  }
  return [['Old menu',money(base)],['Price rise','+'+rise+'%'],['Coupon','−'+cut+'%']]
}

// Model output is limited to a choice of base. All explanations, hints and
// sums come from the supported lesson and the same calculator as the board.
export function coaching(m,choice){
  const {id,base,rise,cut}=m
  const {now,correct}=calculate(m)
  if(choice==='unclear')return {
    cafe:'Does the coupon apply to yesterday’s price or today’s price?',
    market:'What does the tag say before the customer uses the coupon?',
    bank:'What happened to the first interest payment?'
  }[id]
  if(choice!==correct)return {
    cafe:'Lunch used to cost '+money(base)+'. How much did it cost after the '+rise+'% rise, before the coupon?',
    market:'That price already includes a discount. Start with the '+money(base)+' tag and apply the coupon once.',
    bank:'The saver kept the first year’s interest. Add it to the '+money(base)+' deposit before starting year two.'
  }[id]
  return id==='bank'?'That’s the right balance. Add '+rise+'% of '+money(now)+' for year two.':
    'That’s the right price. Subtract '+cut+'% of '+money(now)+' from it.'
}

export function workedStep(m){
  const {now,change,rate,total}=calculate(m),bank=m.id==='bank'
  // Display a single unrounded expression if showing a rounded intermediate
  // would send the player to a different answer.
  if(cents(now)+(bank?1:-1)*cents(change)!==cents(total)||
     Math.abs(now*100-cents(now))>1e-6){
    const first=m.id==='market'?'':' × '+Number((1+m.rise/100).toFixed(8))
    return 'Try '+money(m.base)+first+' × '+Number((1+(bank?1:-1)*rate/100).toFixed(8))+'. Round only your final answer to cents.'
  }
  return rate+'% of '+money(now)+' is '+money(change)+'. Try '+money(now)+(bank?' + ':' − ')+money(change)+'.'
}

export const restored={
  cafe:'Lunch is back on! Your new price is on the board and the guests have their cakes.',
  market:'The fruit cart is here! Pip can refill the stalls and open the sale.',
  bank:'The ledger balances! Finn can light the way from the bank to Town Square.'
}
