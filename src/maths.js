export const stories={
  cafe:{name:'Milo',place:'Sunrise Café',quest:'The café mix-up',concept:'Changing prices',reward:'Café',task:'Lunch set'},
  market:{name:'Pip',place:'Orchard Market',quest:'The fruit sale',concept:'Single discount',reward:'Market',task:'Fruit basket'},
  bank:{name:'Finn',place:'Harbour Bank',quest:'The savings puzzle',concept:'Compound interest',reward:'Bank',task:'Savings account'}
}
export const starter=[
  'A $100 lunch set goes up by 20%, then gets a 20% discount.',
  'A $80 basket is 25% off.',
  'Deposit $200 at 10% compound interest for 2 years.'
]
export const cents=n=>Math.round((n+Number.EPSILON)*100+1e-7)
export const money=n=>'$'+(cents(n)%100===0?String(cents(n)/100):(cents(n)/100).toFixed(2))
export function calculate({id,base,rise,cut},rule){
  const bank=id==='bank',market=id==='market'
  const now=market?base:base*(1+rise/100)
  const adjusted=market?base*(1-cut/100):now
  const correct=market?'original':'current'
  const source=(rule||correct)==='original'?base:adjusted
  const rate=bank?rise:cut
  const change=source*rate/100
  const total=now+(bank?change:-change)
  return {now,adjusted,correct,source,rate,change,total}
}
// Keep the concept, but use a fresh base and rate with a clean amount in cents.
export function transfer(m,turn=0){
  const options={
    cafe:[[80,25,10],[120,10,25],[200,15,20],[300,20,15]],
    market:[[120,0,30],[50,0,20],[200,0,15],[160,0,25]],
    bank:[[400,5,0],[300,10,0],[500,4,0],[800,5,0]]
  }[m.id].filter(([base,rise,cut])=>base!==m.base&&cents(calculate({id:m.id,base,rise,cut}).total)!==cents(calculate(m).total))
  const [base,rise,cut]=options[turn%options.length]
  return {id:m.id,base,rise,cut}
}
export function problem(m){
  const {base,rise,cut,id}=m
  if(id==='cafe')return 'Yesterday, lunch cost '+money(base)+'. Today, Milo raised the price by '+rise+'%. A customer has a coupon for '+cut+'% off the new price. How much do they pay?'
  if(id==='market')return 'Pip sells a fruit basket for '+money(base)+'. A shopper uses a '+cut+'% discount coupon. How much do they pay?'
  return 'A saver deposits '+money(base)+' at '+rise+'% compound interest per year. How much will they have after two years?'
}
export function guidance(m){
  const {id,base,rise,cut}=m
  if(id==='bank')return 'Year one earns '+money(base*rise/100)+'. Add it to the deposit before calculating the next year’s interest.'
  if(id==='market')return 'The tag is '+money(base)+'. Take '+cut+'% of that amount, then subtract the saving once.'
  return 'Today’s menu lists lunch at '+money(calculate(m).now)+'. Find '+cut+'% of that price and subtract the saving.'
}
export function readCents(text){
  const clean=text.trim().replace(/^(?:hk)?\$\s*/i,'')
  if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(clean))return null
  return cents(Number(clean.replaceAll(',','')))
}
export function checkTotal(m,text){
  const value=readCents(text)
  if(value===null)return 'Enter a price in dollars, with up to two decimal places.'
  const right=calculate(m)
  if(value===cents(right.total))return ''
  if(value===cents(right.change))return 'That’s the size of the change. What will the final amount be?'
  if(m.id!=='market'&&value===cents(right.now))return 'You’ve worked out the first step. What happens next?'
  if(value===cents(calculate(m,right.correct==='current'?'original':'current').total))return 'Check which amount you used as the base. '+guidance(m)
  return 'That amount doesn’t balance yet. '+guidance(m)
}
