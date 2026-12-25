import {trailFor,archiveTrip} from './places.js'
import {stories} from './field.js'
import {money} from '../src/maths.js'
import {missing,scraps} from './scraps.js'

// One destination for the card, navigation, map and NPC prompts. Searches point
// to the public area, never to a hidden scrap or the matching basket.
export function destination(m,step,mask,shopping){
  if(!m)return null
  const {id}=m,story=stories[id],trail=trailFor(m),item=trail[step]
  const warehouse=id==='academy'&&step===2
  const trip=id==='archive'?archiveTrip(m.mode):null
  const hunt=id==='cafe'&&step===2&&missing(mask).length>0&&mask!==undefined
  const market=id==='market'&&step===1
  const stop=hunt?{x:-17.8,z:7.6}:market?trail[0]:item
  const task=m.mode==='reverse'&&step===1?'Find the tag · '+money(m.paid)+' after '+m.cut+'% off':
    m.mode==='reverse'&&step===2?'Check the till slip':hunt?'Find receipt pieces · '+(scraps.length-missing(mask).length)+'/'+scraps.length:
    market?(shopping?'Pick the '+money(m.base)+' basket':'Compare the baskets'):item.name
  return {
    x:stop.x,z:stop.z,at:stop.at,area:trip?trip.areas[step]:warehouse?'warehouse':hunt?'village':id,
    name:trip?.title??story.quest,place:trip?(step===trail.length-1?trip.end:trip.start):warehouse?'Warehouse':hunt?'Village':story.place,task,step:step+1,steps:trail.length,
    prompt:hunt?'Find a piece':market?'Compare baskets':step===0?'Talk to '+story.name:task,
    hunt,shopping,npc:step===0||market
  }
}

export function routeLength([x,z],points){
  let length=0
  for(const [a,b] of points){length+=Math.hypot(a-x,b-z);x=a;z=b}
  return length
}

// Cast from the character towards the destination in screen space, independent
// of camera rotation. Keep the arrow clear of the HUD in the corners.
export function edgePoint([x,y],[u,v],w,h,touch){
  const short=h<=550,top=short?94:touch?151:156,bottom=short?88:touch?197:115
  const dx=u-x,dy=v-y
  const tx=(dx<0?x-41:w-41-x)/Math.abs(dx||.001)
  const ty=(dy<0?y-42:h-115-y)/Math.abs(dy||.001)
  const t=Math.max(0,Math.min(tx,ty))
  let left=x+dx*t,up=y+dy*t
  const clamp=(a,b,c)=>Math.max(a,Math.min(b,c))
  if(tx<=ty){
    up=clamp(top,up,Math.max(top,h-(dx<0?bottom:short?88:touch?211:256)))
  }else if(dy<0){
    const room=w>(touch?480:570)
    left=room?clamp(touch?232:298,left,w-(touch?140:190)):w*.5
    if(!room||short)up=top
  }else{
    if(w<640||touch){left=w*.52;up=h-(short?92:136)}
    else left=clamp(120,left,w-120)
  }
  return {left,top:up,angle:Math.atan2(dy,dx)}
}

export function handoff(m){
  if(!m)return ''
  if(m.id==='archive'&&archiveTrip(m.mode).start==='High Bridge')return 'Meet Reed on High Bridge for a job at the '+archiveTrip(m.mode).end+'.'
  return {
    archive:'Reed is waiting by the lighthouse. Follow the path south past the market.',
    forest:'Fern needs help restoring a food chain. Cross High Bridge and follow the mountain path.',
    academy:'Byte lost the delivery list. Meet at the Academy, west of High Bridge.',
    market:'Pip needs help pricing fruit at Orchard Market. Look for the striped stalls!',
    bank:'Finn is checking a savings account at Harbour Bank. Look for the columns out front.',
    cafe:'Milo has a mystery at Sunrise Café. Look for the red and white awning!'
  }[m.id]
}
