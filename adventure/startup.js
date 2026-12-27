import {opportunities} from './ai/business.js'

// A placement is one of three spaces in the free edition. A paying placement
// displaces reporting. Demand is capped, so three identical ads can lose readers
// without bringing in a third payment. The ledger never uses figures from notes.
export const offers={
  news:{name:'Free news',readers:90},
  ads:{name:'Sell an ad',readers:-50,why:'Advertisers pay to reach your readers, so the paper can stay free.'},
  pro:{name:'Pro tools',readers:-40,why:'Readers pay for extra tools while the basic paper stays free.'},
  shop:{name:'Gift shop',readers:-30,why:'Selling a separate product helps pay for the free paper.'}
}
export function practicePost(m){
  return {...m,practice:true,engine:'local',days:m.days.map(d=>({...d,event:d.event%2?d.event+1:d.event-1,buyers:3-d.buyers}))}
}
export function newPost(){
  return {day:0,readers:1000,profit:0,slots:[],printed:false}
}
export function edition(m,state){
  const {id,event,buyers}=m.days[state.day]
  const row=m.items.find(r=>r.id===id)
  const rate=m.practice?45:35,base=m.practice?18:14
  const bill=buyers===2?rate*2-5:rate+base-4
  const present=new Set(m.items.map(r=>r.channel))
  const choices=Object.keys(offers).filter(key=>key==='news'||present.has(key))
  const {slots}=state
  if(slots.length>3||!slots.every(k=>choices.includes(k)))throw Error('Unknown placement')
  let demand=buyers,readers=state.readers
  const sales=slots.map(key=>{
    readers+=offers[key].readers
    if(key==='news')return 0
    if(key!==row.channel)return base
    return demand-- > 0?rate:0
  })
  const income=sales.reduce((n,v)=>n+v,0)
  const ok=slots.length===3&&readers>=950&&income>=bill
  return {row,choices,rate,base,bill,buyers,headline:opportunities[event-1],sales,income,readers,ok}
}
export function turnPage(m,state){
  if(!state.printed)return
  const day=edition(m,state)
  state.printed=false
  if(!day.ok)return 'retry'
  state.day++
  state.readers=day.readers
  state.profit+=day.income-day.bill
  state.slots=[]
  return state.day===m.days.length?'complete':'next'
}
