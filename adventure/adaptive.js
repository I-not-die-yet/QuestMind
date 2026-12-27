import {calculate,cents,money,transfer} from '../src/maths.js'
import {progress} from './rounds.js'
import {practicePost,offers} from './startup.js'
import {opportunities} from './ai/business.js'
import {incidentFor} from './incidents.js'

// Tickets live on the original mission. Two Reed missions can both have a
// card "a". Neither a global ID nor the current archive slot identifies it.
export function remember(game,m,key){
  const tickets=m.revisits??=[]
  if(!tickets.some(t=>t.key===key))tickets.push({key,turn:0,at:progress(game).solved})
}

export function suggest(game){
  const completed=[...(game.steps.filed||[]).map(f=>f.mission),
    ...game.missions.filter(m=>game.done.includes(m.id))]
  const queue=completed.flatMap(m=>(m.revisits||[]).map(ticket=>({m,ticket})))
  // Offer an earlier difficulty again after a later stop. At the same stop
  // prefer a fresh question over one the student just reviewed with help.
  return queue.sort((a,b)=>a.ticket.at-b.ticket.at||a.ticket.turn-b.ticket.turn)[0]
}

export function resolvePractice(game,{m,ticket},assisted){
  m.revisits=m.revisits.filter(t=>t!==ticket)
  if(assisted)m.revisits.push({key:ticket.key,turn:ticket.turn+1,at:progress(game).solved})
  if(!m.revisits.length){
    delete m.revisits
    delete m.review
  }
}

const skills={base:'Coupon base',share:'Share paid',saving:'Savings',total:'Final price',
  reverse:'Original price',interest:'Year two',save:'Saved files',work:'Working memory'}
const topics={startup:'Funding',order:'Sequence',restore:'Missing word',incident:'Market report',
  kit:'Equipment',signal:'Signals',wire:'Headlines',match:'Labels',audit:'Proofs'}

export function focusName({m,ticket:{key}}){
  if(m.id==='archive')return topics[m.mode]
  if(m.id==='forest')return 'Food chain'
  if(m.id==='bank'&&key==='total')return 'Balance'
  return skills[key]
}

export function postPractice({m,ticket}){
  const p=practicePost(m)
  const day=p.days.find(d=>d.id===ticket.key)
  // A fresh edition for this payer only. Vary the order size after help.
  if(ticket.turn%2)day.buyers=3-day.buyers
  return {...p,days:[day]}
}

// Only suggest a specific misconception when the submitted amount matches it.
export function mathSkill(m,amount){
  if(m.mode==='reverse')return 'reverse'
  if(m.id!=='bank'&&amount===cents(calculate(m).change))return 'saving'
  if(m.id!=='market'&&amount===cents(calculate(m,'original').total))return m.id==='bank'?'interest':'base'
  return 'total'
}

function maths(m,{key,turn}){
  const ex=transfer(m,turn),{base,rise,cut,id}=ex
  const {now,total,change}=calculate(ex),paid=100-cut
  const tag=money(base),current=money(now),price=money(total),saved=money(change)
  const deal='A '+tag+' basket is on sale for '+cut+'% off'
  const before=tag+' → '+current
  const cheaper=current+' − '+saved+' = '+price
  const options=(...values)=>[...new Set(values)]
  if(key==='share')return {prompt:'Pip gives a shopper '+cut+'% off. What percentage of the original price does the shopper still pay?',
    answers:[paid+'%',cut+'%','100%'],why:'100% − '+cut+'% = '+paid+'% to pay.'}
  if(key==='reverse')return {prompt:'A shopper paid '+price+' after a '+cut+'% discount. What was the original price?',
    answers:[tag,price,money(total*(1+cut/100))],why:price+' is '+paid+'% of the tag. Divide by '+paid+'% to get '+tag+'.'}
  if(key==='base')return {prompt:'Milo raised the price of a '+tag+' lunch by '+rise+'%. Which price should he use to calculate today’s '+cut+'% discount?',
    answers:[current,tag,price],why:before+'. The coupon applies to the raised price of '+current+'.'}
  if(key==='interest')return {prompt:'Finn deposits '+tag+' at '+rise+'% a year and keeps the interest. Set the starting balance for year two.',
    answers:[current,tag,price],why:tag+' + '+money(base*rise/100)+' = '+current+'. This whole amount earns interest.'}
  if(id==='bank')return {prompt:'Deposit '+tag+' at '+rise+'% compound interest. Stamp the balance after two years.',
    answers:[price,money(calculate(ex,'original').total),current],why:before+' → '+price+'. Year two earns '+saved+'.'}
  const saving=key==='saving'
  return {prompt:(id==='market'?deal:'Lunch now costs '+current+' and the customer has a '+cut+'% discount coupon')+
      (saving?'. How much does the customer save?':'. How much does the customer pay?'),
    answers:options(...(saving?[saved,price,current]:[price,saved,current])),
    why:cut+'% of '+current+' saves '+saved+'. '+cheaper+'.'}
}

function field(m,{key,turn}){
  if(m.id==='academy'){
    const work=key==='work'
    const tasks=work?['Which memory does Byte’s computer use while it updates the boats’ positions?','Which type of memory loses its contents when the power goes out?']:
      ['Where should Byte save the ferry timetable so it survives a power cut?','A storm cut the power. Which device kept a saved map?']
    return {prompt:tasks[turn%2],answers:work?[m.volatile,m.persistent]:[m.persistent,m.volatile],
      why:m.volatile+' needs power. A file saved to '+m.persistent+' survives a shutdown.'}
  }
  const i=Number(key.slice(4)),chain=m.chain
  const backwards=i>0&&turn%2===0
  const answer=chain[backwards?i-1:i]
  const prompt=i===0?'Which organism gets its energy from sunlight and starts this food chain?':
    backwards?'Look at “'+chain[i]+'” in Fern’s food chain. What does it eat?':
    'Which animal eats “'+chain[i-1]+'” in Fern’s food chain?'
  return {prompt,answers:[answer,...chain.filter(x=>x!==answer)],why:chain.join(' → ')+'. Arrows point from food to consumer.'}
}

function archive(pick){
  const {m,ticket:{key,turn}}=pick
  const row=m.items.find(r=>r.id===key)
  const {label,target}=row
  const choices=field=>[...new Set([row,...m.items.filter(r=>r!==row)].map(r=>r[field]))]
  const pair={proof:row,why:row.quote}
  if(m.mode==='startup'){
    const day=postPractice(pick).days[0]
    return {...pair,prompt:opportunities[day.event-1]+' Which funding model would help pay for the paper?',answers:choices('label'),why:offers[row.channel].why}
  }
  if(m.mode==='order'){
    const i=m.solution.indexOf(key),next=i===0||turn%2===1&&i<m.solution.length-1
    const anchor=m.items.find(r=>r.id===m.solution[i+(next?1:-1)])
    return {...pair,prompt:'Which record goes immediately '+(next?'before':'after')+' “'+anchor.label+'” in this set?',
      answers:choices('label').filter(x=>x!==anchor.label),why:(next?label+' → '+anchor.label:anchor.label+' → '+label)}
  }
  const report=m.mode==='incident'&&incidentFor(row,true)
  if(report)return {...pair,prompt:report.text+' '+report.goal,answers:[report.act,report.miss],why:report.reason}
  if(m.mode==='restore'||m.items.length===1||turn%2||choices('target').length!==m.items.length)
    return {...pair,prompt:target,answers:choices('label')}
  const ask={signal:'Which signal calls for this action?',kit:'Which reading needs this instrument?',
    incident:'Which example fits?',wire:'Which line supports this heading?'}
  return {...pair,prompt:label+' · '+(ask[m.mode]||'Which description fits this label?'),answers:choices('target')}
}

// Correctness comes from checked mission data. Shuffle only when rendering.
export function exercise(pick){
  const {m,ticket}=pick
  if(m.id==='archive')return archive(pick)
  if(m.id==='academy'||m.id==='forest')return {...field(m,ticket),proof:m}
  return maths(m,ticket)
}
