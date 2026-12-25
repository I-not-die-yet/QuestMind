import * as T from 'three'
import {lamps,stalls} from './places.js'
import {blocks,altitude} from '../greybox/layout.js'
import {ease,restoredAge} from './story.js'
import {festivalReady} from './chapter.js'

const {sin,cos,PI}=Math
const ink=0x243e50,amber=0xffb82d,teal=0x128577,oak=0x984724,cream=0xfff1c3
const sides=[-1,1]
const building=id=>blocks.find(([name])=>id===name)

function glowMap(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#fffffe');g.addColorStop(.23,'#ffe69aa6')
  g.addColorStop(.58,'#ffab402f');g.addColorStop(1,'#f0812300')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  return map
}

// A power cut at the fountain in the prologue. The bank star restores the
// same lights, from Finn's door through the square and out to the bridge.
function illumination(scene,m,glow){
  const lights=[],lamp=new T.MeshBasicMaterial({color:0xfff8ae})
  const sphere=new T.SphereGeometry(.135,10,8)
  function bulb(x,y,z,delay,post=false){
    const light=new T.Mesh(sphere,lamp),aura=new T.Sprite(glow)
    light.position.set(x,y,z);scene.add(light);light.add(aura)
    light.scale.setScalar(post?1.85:1.055)
    if(!post){
      m.drum(ink,x,y+.183,z,.075,.11,.097,8)
      m.add(sphere.clone(),0x799797,x,y,z)
    }
    lights.push({light,aura,delay})
  }
  function festoon(x,y,z,width,n,delay){
    const dx=width/n
    for(let i=0;i<n;i++){
      const p=(i+.5)/n,dy=-.39*sin(p*PI),rotation=Math.atan(-.39*PI*cos(PI*p)/width)
      const left=x+(p-.5)*width
      m.add(new T.BoxGeometry(dx+.025,.039,.042).rotateZ(rotation),ink,left,y+dy,z)
      bulb(left,y+dy-.218,z,delay+.095*i)
    }
  }
  festoon(18.45,3.98,-1.17,7.72,11,.17)
  festoon(0,3.76,2.68,9.7,13,1.43)
  for(const s of sides)m.drum(ink,s*4.85,3.49,2.7,.037,.66)
  for(const [x,z] of lamps)bulb(x,altitude(x,z)+2.66,z,x>13?.17:z<0?2.6:1.28,true)
  m.bake(scene,false)
  return (age,key,time)=>{
    for(const {light,aura,delay} of lights){
      const start=.55+delay*.55
      const lit=key==='sea'?1:key==='square'?1-ease(time,start,start+.29):ease(age,delay,delay+.28)
      light.visible=lit>0
      if(!light.visible)continue
      aura.scale.setScalar(lit*(1.33+.67*sin(lit*PI)))
    }
  }
}

function gates(scene,m,glow){
  const [,x,z,,d]=building('castle'),y=altitude(x,z),front=z+d/2+.215
  const doors=sides.map(s=>{
    for(let j=0;j<4;j++)m.box(j%2?oak:0xb56030,-s*(j+.5)*.261,1.31,0,.255,2.47,.12,.022)
    for(const height of [.48,2.15]){
      m.box(ink,-s*.476,height,.084,1,.148,.078)
      for(let i=0;i<3;i++)m.add(new T.SphereGeometry(.05,8,5),amber,-s*(.14+.32*i),height,.128)
    }
    m.add(new T.TorusGeometry(.13,.037,6,16),amber,-s*.82,1.19,.128)
    const door=m.bake(scene);door.position.set(x+s*1.047,y,front)
    return door
  })
  const welcome=new T.Group()
  scene.add(welcome);welcome.position.set(x,y,front)
  const interior=new T.Mesh(new T.PlaneGeometry(2.06,2.48),new T.MeshBasicMaterial({color:0xffed9c}))
  interior.position.set(0,1.32,-.08);welcome.add(interior)
  const halo=new T.Sprite(glow)
  halo.position.set(0,1.47,.17);welcome.add(halo)
  m.box(0xbc3645,0,.112,1.67,1.97,.038,3.42,.01)
  for(const s of sides){
    m.box(amber,s*.88,.134,1.67,.07,.016,3.4,0)
    for(let i=0;i<3;i++){
      m.drum(ink,s*1.23,.38,.39+i*1.27,.085,.58,.136,8)
      m.add(new T.SphereGeometry(.159,12,8),amber,s*1.23,.7,.39+i*1.27)
    }
  }
  const carpet=m.bake(welcome)
  return (open,age)=>{
    const p=open?ease(age,.35,2.42):0
    doors.forEach((door,i)=>door.rotation.y=sides[i]*1.54*p)
    welcome.visible=p>0
    carpet.scale.z=.01+.99*ease(age,1.1,2.76)
    halo.scale.setScalar(p*(3.2+2*sin(PI*p)))
  }
}

function chimney(scene){
  const [,x,z,w,,h]=building('cafe')
  const ball=new T.DodecahedronGeometry(1,1)
  const cloud=new T.MeshBasicMaterial({color:0xfffaec,transparent:true,opacity:.7,depthWrite:false})
  const smoke=new T.Group();scene.add(smoke)
  smoke.position.set(x-.31*w,h+2.31,z-.68)
  for(let i=0;i<6;i++)smoke.add(new T.Mesh(ball,cloud))
  return (age,t)=>{
    smoke.visible=age>=0
    if(!smoke.visible)return
    smoke.children.forEach((p,i)=>{
      const f=(t*.36+i/6)%1
      p.position.set(.17*sin(f*8)+f*f*1.36,f*2.83,.146*cos(f*5))
      p.scale.setScalar((.16+.46*f)*sin(PI*f)**.54*ease(age,f*1.64,f*1.64+.24))
    })
  }
}

// Park along the west edge of the aisle, in view of the stalls and clear of Pip.
export function delivery(root,m,driver){
  const cart=new T.Group();root.add(cart)
  m.box(teal,0,.62,0,1.13,.52,1.46)
  m.box(amber,0,.88,0,1.18,.094,1.51)
  for(const side of sides){
    m.box(oak,side*.41,.63,-.92,.086,.089,.92)
    m.box(cream,side*.566,.612,0,.021,.112,1.43,.01)
  }
  const stock=[]
  for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
    const x=i*.322,y=.98+.055*cos(i*2+j),z=j*.274
    const color=stalls[(j+3)%4].color
    m.add(new T.DodecahedronGeometry(.209),color,x,y,z)
    m.add(new T.OctahedronGeometry(.11).scale(1,.53,.58).rotateZ(.43),0x448642,x+.04,y+.18,z)
  }
  m.bake(cart)
  const wheels=sides.map(s=>{
    m.add(new T.TorusGeometry(.31,.075,7,16).rotateY(PI/2),ink,0,0,0)
    for(let i=0;i<4;i++)m.add(new T.BoxGeometry(.08,.63,.069).rotateX(i*PI/4),amber,0,0,0)
    m.add(new T.CylinderGeometry(.12,.12,.16,10).rotateZ(PI/2),oak,0,0,0)
    const wheel=m.bake(cart);wheel.position.set(.61*s,.41,0);return wheel
  })
  for(const {at:[x,z],color} of stalls){
    for(let j=-3;j<=3;j++){
      m.add(new T.DodecahedronGeometry(.218),color,j*.39,1.55,0)
      m.add(new T.OctahedronGeometry(.11).scale(1,.46,.67).rotateZ(.4),0x36904e,j*.39+.05,1.75,0)
    }
    const pile=m.bake(root);pile.position.set(x,0,z+1.24);stock.push(pile)
  }
  const road=new T.CatmullRomCurve3([[-.94,19.96],[-1.09,15.84],[-1.58,13.72],[-1.87,12.37],[-1.87,11.26]].map(([x,z])=>new T.Vector3(x,.08,z)))
  const tangent=new T.Vector3(),roll=road.getLength()/.38
  return (age,player,t)=>{
    stock.forEach((pile,i)=>pile.scale.y=.66+.34*ease(age,1.45+.13*i,1.95+.13*i))
    const u=1-(1-Math.min(age/3.28,1))**1.45
    road.getPointAt(u,cart.position);road.getTangentAt(u,tangent)
    const {x,z}=cart.position
    cart.rotation.y=Math.atan2(tangent.x,tangent.z)
    wheels.forEach(w=>w.rotation.x=u*roll)
    cart.visible=Math.hypot(x-player.x,z-player.z)>1.02
    driver(player,t,x-1.39*tangent.x,z-1.39*tangent.z,cart.rotation.y,u<1?1:0)
  }
}

export function restoration(scene,m){
  const glow=new T.SpriteMaterial({map:glowMap(),opacity:.7,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const lights=illumination(scene,m,glow),castle=gates(scene,m,glow),smoke=chimney(scene)
  return (stars,key,age,t)=>{
    lights(restoredAge('bank',stars,key,age),key,age)
    castle(stars&&festivalReady(stars),key==='gate'?age:Infinity)
    smoke(restoredAge('cafe',stars,key,age),t)
  }
}
