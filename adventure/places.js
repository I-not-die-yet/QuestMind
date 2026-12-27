import {navigation,blocks} from '../greybox/layout.js'
import {cents} from '../src/maths.js'

// Stops pair an object in the world with a clear approach on its public side.
const stop=(name,x,z,dx=0,dz=1.2)=>({name,x:x+dx,z:z+dz,at:[x,z]})
const produce=[['Apples',0xf44432],['Pears',0xb6d943],['Oranges',0xff9718],['Plums',0x924eae]]
export const stalls=blocks.filter(([kind])=>kind==='stall').map(([,x,z],i)=>({
  ...stop(produce[i][0],x,z,-Math.sign(x)*2.64,z<12?(x>0?.52:1.77):-1.8),color:produce[i][1]
}))
// Only the matching price comes from the lesson. The other baskets are shop scenery.
export function stock(m){
  const price=cents(m.base),slot=(Math.round(m.cut)+Math.floor(price/100))%stalls.length
  const gap=Math.max(1,Math.round(price/10))
  return stalls.map((stall,i)=>{
    const offset=(i-slot+stalls.length)%stalls.length
    const value=offset===3&&price>gap?price-gap:price+gap*offset
    return {...stall,price:value/100,match:offset===0}
  })
}
export const trails={
  cafe:[stop('Meet Milo',-18.25,-.76,-1.28,1),stop('Read the old menu',-21.15,-1.54,1.07,1.25),stop('Check the receipt',-15.98,-.85,-.81,1.3),stop('Run the till',-17.14,-1.41,-2.35,1.56)],
  market:[stop('Meet Pip',1.36,11.91,-1.2,0),stop('Find the basket',3.85,10.88,0,1),stop('Set the sale price',1.36,11.91,-1.2,0)],
  bank:[stop('Meet Finn',18.45,-.76,-1.24,1.11),stop('Read the ledger',21.32,-1.11,-.94,1.22),stop('Run the Money Machine',19.86,-1.07,-2.53,1.58)]
}
export const fieldTrails={
  forest:[stop('Meet Fern',-.85,-38.65),stop('Inspect the west post',-4.35,-40.6),stop('Read the east post',3.8,-40.95),stop('Repair the forest trail',-.35,-41.2)],
  academy:[stop('Meet Byte',-18,-20.8),stop('Run the power test',-14.5,-20.8),stop('Rescue the delivery',18,10.05,0,1.55)],
  archive:[stop('Meet Reed',-1.82,20.35),stop('Open the dock chest',-4.55,24.65,0,1.18),stop('Sort the bookshelf',3.56,37.12,0,1.45)]
}
export const routes={...trails,...fieldTrails}
// One travelling archivist and one save ID. The relationship in the notes
// determines the destination, even when two passages share a subject.
const bridge=stop('Meet Reed',1.7,-14.25)
const trips={
  signal:{title:'The signal desk',scene:'archive',start:'Harbour',end:'New Island',
    areas:['harbour','island'],trail:[routes.archive[0],{...routes.archive[2],name:'Answer the signals'}],
    call:'Messages are piling up on New Island!',finish:'Light the signal lamp',
    result:'The island has its instructions. The logbooks are filed and the lamp is lit.'},
  kit:{title:'The ferry survey',scene:'catalogue',start:'High Bridge',end:'Academy',
    areas:['bridge','academy'],trail:[bridge,stop('Pack the survey kit',-21.4,-20.72,1.17,1.36)],
    call:'The ferry is waiting for its survey kit!',finish:'Send the kit',
    result:'The crew can finish the survey. Reed has restocked the Academy drawers.'},
  startup:{title:'Save the Harbour Post',scene:'press',start:'High Bridge',end:'Castle',
    areas:['bridge','castle'],trail:[bridge,stop('Run the newspaper',21.35,-20.7,-1.17,1.36)],
    call:'Nori, will you edit the Harbour Post today? Our readers get the paper for free, but we still have to pay the printer.',finish:'Check the edition',
    result:'You matched the funding models behind the free paper.'},
  wire:{title:'Hold the press',scene:'press',start:'High Bridge',end:'Castle',
    areas:['bridge','castle'],trail:[bridge,stop('Repair the reports',21.35,-20.7,-1.17,1.36)],
    call:'The Gazette lost the headings on today’s reports!',finish:'Print the Gazette',
    result:'The press is running. The town can read the corrected reports.'},
  incident:{title:'Market dispatch',scene:'market',start:'High Bridge',end:'Market',
    areas:['bridge','market'],trail:[bridge,{...trails.market[0],name:'Read Pip’s reports'}],
    call:'Pip needs a second opinion at the market!',finish:'Send the reports',
    result:'Pip has the reports. The market is ready for the next ferry!'},
  order:{title:'The harbour archive',scene:'archive',start:'Harbour',end:'New Island',
    areas:['harbour','harbour','island'],trail:routes.archive,
    call:'The tide washed the labels off my records!',finish:'Reopen the archive',
    result:'The shelf is full and the lamp is lit. Reed can lend the records again!'},
  match:{title:'The lost labels',scene:'catalogue',start:'High Bridge',end:'Academy',
    areas:['bridge','academy'],trail:[bridge,stop('Label the drawers',-21.4,-20.72,1.17,1.36)],
    call:'Nori, the labels fell off the Academy drawers. Students can still read the descriptions, but they need your help to find the right cards.',finish:'Open the catalogue',
    result:'The Academy drawers have their labels back. Students can find their cards again!'},
  restore:{title:'The missing ink',scene:'press',start:'High Bridge',end:'Castle',
    areas:['bridge','castle'],trail:[bridge,stop('Repair the manuscript',21.35,-20.7,-1.17,1.36)],
    call:'The castle press skipped a word on every line!',finish:'Run the press',
    result:'The castle press is printing complete pages again!'},
  audit:{title:'The mixed-up proofs',scene:'press',start:'High Bridge',end:'Castle',
    areas:['bridge','castle'],trail:[bridge,stop('Check the proofs',21.35,-20.7,-1.17,1.36)],
    call:'The printer mixed up some headings. We need a proofreader!',finish:'Print the corrected edition',
    result:'The castle press is running. Every description has the right heading!'}
}
export const archiveTrip=mode=>trips[mode]??trips.order
export const trailFor=m=>m.id==='archive'?archiveTrip(m.mode).trail:routes[m.id]
export const lamps=[[-3.1,-6.8],[3.1,-6.8],[-4.85,2.72],[4.85,2.72],[-10,-1.55],[10,-1.55],[-23.5,3.25],[23.5,3.25],[-2.85,-17.2],[2.85,-17.2]]
export const tables=[[-20.45,3.75],[-15.55,3.68]]
export const signs={cafe:trails.cafe.at(-1).at,market:[2.55,10.94],bank:trails.bank.at(-1).at}
export const props=[
  [...bridge.at,.72,.72,.2],
  ...[trips.match,trips.restore].map(t=>[...t.trail.at(-1).at,2.12,.88,.13]),
  [...fieldTrails.archive[2].at,2.32,1,.14],
  ...Object.values(fieldTrails).flatMap(t=>t.map(({at},i)=>[...at,i?1.26:.72,i?.68:.72,.2])),
  [18,10.05,3.6,.88,.22],
  ...Object.values(trails).flatMap(t=>t.slice(0,-1).map(({at},i)=>[...at,i?1.04:.72,i?.53:.72,.23])),
  ...Object.values(signs).map(at=>[...at,1.16,.38,.13]),
  ...lamps.map(at=>[...at,.27,.27,.135]),...tables.map(at=>[...at,2.1,1.2,.49])
]
export const {open,route,lineClear}=navigation(props)
