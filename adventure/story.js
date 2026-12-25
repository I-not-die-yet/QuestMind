import {stories} from './field.js'
import {archiveTrip} from './places.js'

export const length=13.8
export function ease(time,start,end){
  const u=Math.min(1,Math.max(0,(time-start)/(end-start)))
  return u*u*(3-2*u)
}

// One clock drives captions, camera cuts and props. Only the selected shop
// and chapter size affect the film. No notes or saved prices appear here.
export function shot(time,id,chapter,mode){
  const trip=id==='archive'?archiveTrip(mode):null
  const name=stories[id].name,place=trip?.start??stories[id].place
  if(time<3.35)return {key:'sea',age:time,tag:'Little Harbour',line:chapter?'The Missing Numbers':'A case for Nori'}
  if(time<6.25)return {key:'square',age:time-3.35,tag:'Town Square',line:chapter?'Three numbers vanished. The festival went dark.':'The numbers have gone missing!'}
  if(time<9.8)return {key:'shop',age:time-6.25,tag:name+' · '+place,line:{
    archive:'“'+trip?.call+'”',
    forest:'“The trail went quiet. Who eats what?”',academy:'“One blackout and my delivery list vanished!”',
    cafe:'“My receipt flew away!”',market:'“Which basket is on sale?”',bank:'“Can we still pay for the lights?”'
  }[id]}
  return {key:'detective',age:time-9.8,tag:'You’re Nori · Apprentice Detective',line:'Meet '+name+' at '+place+'.'}
}

// Settled scenery is derived from the existing stars, including in older saves.
// Only the reward camera gets the brief transition into that state.
export function restoredAge(id,stars,scene,age){
  if(!stars?.includes(id))return -1
  return scene===id?age:Infinity
}
