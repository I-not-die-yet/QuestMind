// A missing mask means a pre-hunt save. Keep those players at the receipt.
import {money} from '../src/maths.js'

export const scraps=[
  {bit:1,x:-17.8,z:5.6,label:'Old menu',value:m=>money(m.base),color:0x0c9487},
  {bit:2,x:-19.95,z:12.1,label:'Price rise',value:m=>'+'+m.rise+'%',color:0xdc532b},
  {bit:4,x:-14.1,z:11.65,label:'Coupon',value:m=>'−'+m.cut+'%',color:0x6756af}
]
export const complete=scraps.reduce((mask,s)=>mask|s.bit,0)
export const missing=mask=>scraps.filter(s=>!(s.bit&mask))
export function closest(mask,[x,z]){
  const dist=s=>Math.hypot(s.x-x,s.z-z)
  return missing(mask).sort((a,b)=>dist(a)-dist(b))[0]
}
