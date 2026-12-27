import {bridges,streets} from '../greybox/layout.js'

const plazas=[[0,-.7,6.12],[0,-19.8,3.4],[0,-40,3.4],[7,38.55,2.8]]
export function surface(x,z){
  const inside=([cx,cz,w,d])=>Math.abs(x-cx)<=w/2&&Math.abs(z-cz)<=d/2
  if(bridges.some(inside)||(z>20.5&&z<32))return 'wood'
  if(streets.some(inside)||plazas.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<=r))return 'stone'
  return 'grass'
}

// One small PCM buffer per prop. Attacks, filtered friction and damped
// resonances share a clock, so the animation never needs a JS timer.
export function renderEffect(kind,rate){
  const layers=[]
  const strike=(start,length,volume,hz,end=hz)=>layers.push({start,length,volume,hz,end})
  const rub=(start,length,volume,filter)=>layers.push({start,length,volume,filter})
  switch(kind){
    case 'stone':
      strike(0,.093,.034,192,90);rub(0,.043,.054,.5);rub(.037,.068,.028,.24);break
    case 'wood':
      strike(0,.155,.043,155,131);strike(.005,.09,.019,367,328);rub(0,.047,.04,.32);break
    case 'grass':
      strike(0,.09,.024,110,62);rub(0,.132,.049,.23);rub(.041,.08,.017,.63);break
    case 'page':rub(0,.18,.085,.28);break
    case 'clue':rub(0,.14,.07,.38);strike(.055,.24,.038,1280,1325);break
    case 'correct':strike(0,.21,.049,740,765);strike(0,.13,.015,1695);break
    case 'star':
      strike(0,.53,.055,1018);strike(.017,.35,.022,2330,2301);strike(.062,.45,.012,3071);break
    case 'print':
      strike(0,.095,.061,264,68);rub(.03,.27,.064,.31)
      for(let i=0;i<5;i++)strike(.046+i*.042,.04,.022,430,217)
      strike(.276,.105,.054,188,85);break
    case 'lights':
      for(const offset of [0,.23,.46,.69]){
        strike(offset,.055,.04,500,142);strike(offset+.014,.19,.016,1512,1499)
      }
      break
    case 'gate':
      strike(0,.27,.07,142,54);rub(.06,1.91,.078,.042)
      for(let i=0;i<11;i++)strike(.15+i*.153,.165,.022,98,70)
      strike(1.91,.27,.065,105,51);break
    // Retain the till's existing pulse envelopes for all three machines.
    case 'paid':strike(0,.13,.09,270,72);strike(.12,.59,.052,1880,1874);strike(.12,.22,.012,3980,3973);strike(.64,.105,.09,175,56);break
    case 'fit':strike(0,.06,.04,490,220);strike(.055,.18,.035,1200,1196);break
    case 'retry':strike(0,.15,.05,240,138);break
    case 'tap':strike(0,.044,.044,420,138);break
    case 'click':strike(0,.04,.055,610,515);rub(0,.026,.04,.28);break
    default:throw new Error('Unknown sound effect: '+kind)
  }
  const samples=new Float32Array(Math.ceil(rate*Math.max(...layers.map(l=>l.start+l.length))))
  for(const {start,length,volume,hz,end,filter} of layers){
    let noise=0,phase=0
    const first=Math.floor(start*rate),count=Math.floor(length*rate)
    for(let i=0;i<count;i++){
      const u=i/count
      if(filter){
        noise+=filter*(Math.random()*2-1-noise)
        samples[first+i]+=noise*volume*Math.sin(Math.PI*u)**2
      }else{
        phase+=2*Math.PI*hz*(end/hz)**u/rate
        const envelope=Math.min(1,i/(rate*.003),(count-1-i)/(rate*.005))*Math.exp(-6*u)
        samples[first+i]+=volume*envelope*Math.sin(phase)
      }
    }
  }
  return samples
}
