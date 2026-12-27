import * as T from 'three'
import {fieldTrails,archiveTrip} from './places.js'
import {altitude} from '../greybox/layout.js'
import {ease,restoredAge} from './story.js'

const ink=0x23385a,cream=0xfff7d1,teal=0x16857c,leaf=0x79b834,amber=0xffb43a,oak=0x934734,aqua=0x4ceddd
const {sin,cos,PI}=Math
export function fieldArt(scene,m){
  const ball=(c,x,y,z,w,h,d,roll=0)=>m.add(new T.SphereGeometry(1,10,7).scale(w,h,d).rotateZ(roll),c,x,y,z)
  const leafPair=(x,y,z,size)=>{
    for(const side of [-1,1])ball(side<0?leaf:0xb4d432,x+side*size*.48,y,z,size*.42,size*.85,size*.23,-.83*side)
  }
  const forest=fieldTrails.forest.slice(1)
  // The carved signs face the walking path. The centre totem uses a seed motif.
  for(const [i,{at:[x,z]}] of forest.entries()){
    const y=altitude(x,z),center=i===2
    m.drum(0x906049,x,y+.17,z,.53,.23,.59,10)
    m.drum(0xe5a85f,x,y+.31,z,.49,.1,.51,10)
    m.drum(oak,x,y+.72,z,.14,1,.2,9)
    m.box(oak,x,y+1.18,z,1.46,1,.36,.09)
    m.box(center?0x245250:0x246f62,x,y+1.2,z+.17,1.25,.78,.09)
    m.box(amber,x,y+1.69,z,1.53,.115,.52)
    m.box(teal,x,y+1.78,z,1.36,.12,.44)
    for(const s of [-1,1]){
      ball(amber,x+s*.54,y+1.19,z+.225,.045,.045,.035)
      leafPair(x+s*.36,y+.46,z+.25,.22)
    }
    if(center){
      m.add(new T.OctahedronGeometry(.28).scale(.83,1.11,.35),amber,x,y+1.2,z+.25)
      leafPair(x,y+1.97,z,.36)
    }else if(i===0){
      leafPair(x,y+1.27,z+.245,.34)
      m.box(cream,x,y+1.11,z+.25,.048,.35,.048)
    }else{
      ball(cream,x,y+1.1,z+.247,.21,.14,.036)
      for(let j=-1;j<=1;j++)ball(cream,x+j*.201,y+1.345-.069*Math.abs(j),z+.25,.081,.1,.035,-j*.48)
    }
  }
  // Toadstools and low foliage frame the glade without obscuring the paths.
  for(let i=0;i<34;i++){
    const a=i*2.4,r=3.68+(i%4)*.42,x=cos(a)*r,z=-40+sin(a)*r*.7
    if(z>-40&&Math.abs(x)<2.3||Math.abs(z+40)<1.24)continue
    const y=altitude(x,z)+.09,s=.25+.086*(i%3)
    ball(i%2?0x30986b:0x459b58,x,y+.12,z,.58,.4,.5)
    leafPair(x,y+.47,z+.13,s)
    for(const j of [-1,1]){
      const u=x+.32*j,v=z+.35,h=s*(j>0?1.3:.81)
      m.drum(cream,u,y+h/2,v,.073,h,.105,7)
      ball(i%3?0xfa6640:amber,u,y+h,v,h*.58,h*.41,h*.58)
      ball(cream,u-.05,y+h*1.28,v+h*.27,.045,.035,.038)
    }
  }
  m.bake(scene)
  const [cx,cz]=fieldTrails.academy[1].at,cy=altitude(cx,cz)
  function monitor(x,y,z){
    m.box(ink,x,y+.54,z,1.1,1,.64,.11)
    m.box(0x5c81c7,x,y+.7,z,1.22,.34,.72,.08)
    m.box(ink,x,y+1.44,z-.07,1.52,1.07,.42,.11)
    m.box(0x22465e,x,y+1.45,z+.142,1.32,.82,.04)
    for(const s of [-1,1]){
      m.box(s===1?0xb89bff:aqua,x+s*.32,y+1.46,z+.185,.47,.37,.046)
      for(let i=-1;i<=1;i++)m.box(ink,x+s*.32+i*.116,y+1.46,z+.218,.071,.19,.03,.007)
      m.box(amber,x+s*.31,y+.95,z+.31,.27,.09,.17)
    }
    m.box(cream,x,y+.28,z+.32,.77,.066,.019)
  }
  monitor(cx,cy,cz)
  const [bx,bz]=fieldTrails.academy[2].at
  for(const s of [-1,1]){
    m.box(ink,bx+s*1.36,.4,bz,.28,.77,.65)
    m.box(amber,bx,.72,bz+s*.43,3.55,.23,.12)
    for(let i=0;i<9;i++)m.box(ink,bx-1.58+i*.39,.715,bz+s*.493,.18,.115,.012,0)
  }
  m.box(ink,bx,.69,bz,3.6,.24,.92)
  for(let i=0;i<17;i++)m.add(new T.CylinderGeometry(.093,.093,.76,8).rotateX(PI/2),0x83a1ae,bx-1.66+i*.207,.8,bz)
  m.box(ink,bx-1.52,1.36,bz-.31,.15,1.52,.16)
  m.box(0x414474,bx-1.52,2.12,bz-.31,.63,.65,.34,.08)
  ball(0x9b3e4d,bx-1.52,2.12,bz-.13,.212,.212,.09)
  // Reed’s dock chest and the open-front bookcase on New Island.
  // Mark both reserved stopping places even while Reed is at the other one.
  for(const mode of ['order','match']){
    const [x,z]=archiveTrip(mode).trail[0].at,y=altitude(x,z)
    m.drum(oak,x,y+.035,z,.47,.14,.5,8)
    m.drum(amber,x,y+.104,z,.44,.04,.47,8)
    m.drum(teal,x,y+.125,z,.362,.018,.362,8)
  }
  const [dx,dz]=fieldTrails.archive[1].at,[ax,az]=fieldTrails.archive[2].at
  m.box(oak,dx,.52,dz,1.39,.9,.77,.08)
  m.box(teal,dx,.98,dz,1.46,.29,.82,.09)
  for(const s of [-1,1]){
    m.box(amber,dx+s*.48,.64,dz,.105,1.02,.86,.03)
    m.box(oak,ax+s*.98,1.18,az,.16,2.27,.76,.04)
  }
  m.box(amber,dx,.82,dz+.43,.28,.33,.07,.02)
  ball(ink,dx,.8,dz+.48,.042,.077,.024)
  m.box(ink,ax,1.16,az-.32,1.96,2.15,.14)
  for(const y of [.25,1.2,2.15])m.box(oak,ax,y,az,2.14,.13,.79,.03)
  m.box(teal,ax,2.29,az,2.32,.21,.99,.058)
  m.box(amber,ax,2.44,az,2.06,.115,.78,.05)
  m.drum(ink,ax,2.57,az,.24,.17,.24,8)
  m.drum(ink,ax,3.06,az,.065,.18,.29,8)
  m.bake(scene)

  const restored=new T.Group()
  scene.add(restored)
  restored.position.set(ax,0,az)
  m.drum(0xffef88,0,2.81,0,.19,.38,.19,8)
  const lantern=m.bake(restored,false)
  const volumes=[]
  for(let i=0;i<12;i++){
    const x=(i%6-2.5)*.293,y=i<6?.32:1.27,h=.55+.074*(i%4)
    m.box([teal,0xe65b48,amber,0x6886d9,0x65c7c5][i%5],x,y+h/2,.04,.27,h,.52,.035)
    for(const offset of [.11,h-.1])m.box(cream,x,y+offset,.302,.202,.045,.015)
    if(i%3===2)volumes.push(m.bake(restored))
  }

  // The Academy catalogue and castle press face the same public paths
  // as their interaction points. Only the finished work is animated.
  function station(mode){
    const trip=archiveTrip(mode),[x,z]=trip.trail.at(-1).at
    const group=new T.Group()
    group.name=trip.scene
    group.position.set(x,altitude(x,z),z)
    scene.add(group)
    return group
  }
  const cabinet=station('match'),blue=0x3978ad,red=0xc74837
  m.box(ink,0,.85,0,1.95,1.46,.73,.065)
  for(const y of [.17,1.55]){
    m.box(0x245984,0,y,0,2.09,.19,.86,.05)
    m.box(amber,0,y+.1,0,2.03,.046,.8,.018)
  }
  const drawers=[-.6,0,.6].flatMap(x=>[.59,1.16].map(y=>[x,y]))
  for(const [x,y] of drawers){
    m.box(blue,x,y,.33,.55,.51,.17,.035)
    m.box(ink,x,y+.075,.417,.38,.17,.031,.018)
    m.box(amber,x,y-.113,.45,.21,.07,.1,.03)
  }
  for(const [i,c] of [teal,red,amber].entries()){
    const x=-.41+.045*i,y=1.74+.15*i
    m.box(c,x,y,0,.84,.15,.56,.03)
    m.box(cream,x,y,.265,.74,.083,.042,.01)
  }
  m.bake(cabinet)
  for(const [x,y] of drawers){
    m.box(cream,x,y+.075,.44,.335,.126,.02,.01)
    m.box(teal,x,y+.075,.455,.2,.027,.013,0)
  }
  const labels=m.bake(cabinet,false)
  const references=[red,teal,blue].map((c,i)=>{
    const h=.62+.1*i
    m.box(c,0,h/2,0,.23,h,.54,.028)
    m.box(cream,0,h,.01,.167,.02,.437,.008)
    for(const y of [.13,h-.12])m.box(amber,0,y,.27,.19,.04,.015,0)
    const book=m.bake(cabinet)
    book.position.set(.27+i*.242,1.675,0)
    return book
  })

  const press=station('restore')
  for(const s of [-1,1]){
    m.box(oak,.79*s,.13,0,.39,.25,.88)
    m.box(red,.79*s,.96,0,.23,1.69,.42)
    for(const y of [.33,1.66])m.box(amber,.79*s,y,0,.3,.1,.48)
    ball(amber,s*.7,2.18,0,.096,.096,.096)
  }
  m.box(red,0,1.81,0,2.07,.23,.55)
  m.box(oak,0,.62,0,1.99,.2,.85)
  m.box(ink,0,.76,0,1.31,.095,.78)
  m.box(ink,0,1.27,0,1.24,.17,.69)
  m.drum(ink,0,1.76,0,.096,.93,.096,12)
  for(let i=0;i<4;i++)m.drum(0x547082,0,1.38+i*.09,0,.145,.055,.145,12)
  m.box(oak,0,2.18,0,1.41,.09,.095)
  m.drum(amber,0,2.18,0,.15,.23,.15,10)
  m.bake(press)
  // Fold the proof over the platen so the seal is visible from the path.
  m.box(cream,0,.823,.075,.98,.035,.79,.01)
  m.box(cream,0,.455,.455,.98,.74,.036,.01)
  for(let i=0;i<4;i++)m.box(ink,-.07,.712-i*.1,.479,i===3?.39:.63,.027,.012,0)
  ball(red,.29,.28,.483,.12,.12,.027)
  ball(amber,.29,.28,.512,.054,.054,.014)
  const proof=m.bake(press,false)
  // One folded edition, shared by the three copies that slide off the press.
  m.box(cream,0,0,0,.93,.112,.72,.026)
  m.box(teal,0,.059,-.22,.76,.012,.109,0)
  m.box(red,-.222,.059,.084,.3,.012,.283,0)
  for(let i=0;i<3;i++)m.box(ink,.167,.059,-.022+i*.102,.39,.012,.037,0)
  const edition=m.bake(press)
  const copies=[edition,edition.clone(),edition.clone()]
  press.add(copies[1],copies[2])

  const meadow=new T.Group(),delivery=new T.Group()
  scene.add(meadow,delivery)
  meadow.position.set(0,3.53,-40)
  delivery.position.set(bx,0,bz)
  for(let i=0;i<37;i++){
    const a=i*2.4,r=2.65+(i%4)*.51,x=cos(a)*r,z=sin(a)*r*.7
    if(Math.abs(z)<.94||z>0&&Math.abs(x)<1.45)continue
    const h=.25+(i%4)*.087
    m.drum(teal,x,h/2,z,.032,h,.033,5)
    leafPair(x,h*.56,z,.16)
    for(let j=0;j<5;j++){
      const u=j*2*PI/5
      ball([0xff6992,cream,amber,0xba8dfe][i%4],x+.14*sin(u),h+.1*cos(u),z-.075*cos(u),.106,.12,.097,-u)
    }
    ball(0xffb81a,x,h+.038,z+.08,.11,.1,.09)
  }
  const flowers=m.bake(meadow)
  // Both wings share a hinge. A phase offset keeps the flock out of sync.
  const swarm=[]
  for(let i=0;i<7;i++){
    const root=new T.Group(),wings=[]
    meadow.add(root)
    for(const side of [-1,1]){
      const color=[0xffb122,0x2cddff,0xf479cd][i%3]
      ball(ink,side*.146,0,-.072,.158,.032,.19)
      ball(color,side*.153,.015,-.073,.131,.028,.155)
      ball(color,side*.13,0,.114,.117,.03,.113)
      ball(cream,side*.215,.043,-.116,.04,.013,.057)
      wings.push(m.bake(root,false))
    }
    swarm.push({root,wings})
  }
  ball(0x83ff99,-1.52,2.12,-.11,.219,.219,.114)
  for(let i=0;i<8;i++)m.box(aqua,-1.4+i*.4,.72,.507,.146,.085,.02,.01)
  m.bake(delivery,false)
  const parcels=[0xf4973d,0x61ccc9,0xe56853].map((color,i)=>{
    const h=.48+i*.073
    m.box(color,0,h/2,0,.71,h,.6,.04)
    m.box(cream,0,h/2,0,.127,h+.018,.618,.01)
    m.box(cream,.186,h*.57,.305,.192,.127,.018,.01)
    return m.bake(delivery)
  })
  return (stars,key,age,t)=>{
    const labelAge=restoredAge(cabinet.name,stars,key,age)
    labels.visible=labelAge>=0
    if(labels.visible)labels.position.y=.14*(1-ease(labelAge,0,.45))
    for(let i=0;i<references.length;i++){
      const book=references[i],u=ease(labelAge,.14+i*.17,.64+i*.17)
      book.visible=u>0
      if(book.visible){
        book.scale.y=u
        book.position.y=1.675+.25*sin(PI*u)
      }
    }
    const printAge=restoredAge(press.name,stars,key,age)
    proof.visible=printAge>=0
    if(proof.visible){
      proof.scale.y=ease(printAge,0,.77)
      proof.position.y=.82*(1-proof.scale.y)
    }
    for(let i=0;i<copies.length;i++){
      const paper=copies[i],u=ease(printAge,.16+i*.24,.89+i*.24)
      paper.visible=u>0
      if(!paper.visible)continue
      const arc=sin(PI*u)
      paper.position.set(1.49*u,.89*(1-u)+(.065+i*.114)*u+arc*.52,.24+.32*u+.72*arc)
      paper.rotation.set(.36*arc,(i-1)*.07*u,-.28*arc)
    }
    const archiveAge=restoredAge('archive',stars,key,age)
    restored.visible=archiveAge>=0
    if(restored.visible){
      for(let i=0;i<volumes.length;i++){
        const u=ease(archiveAge,i*.17,i*.17+.56)
        volumes[i].visible=u>0
        volumes[i].position.z=(1-u)*1.23
        volumes[i].position.y=sin(PI*u)*.1
      }
      lantern.visible=archiveAge>=.92
    }
    const forestAge=restoredAge('forest',stars,key,age)
    meadow.visible=forestAge>=0
    if(meadow.visible){
      flowers.scale.y=ease(forestAge,0,.76)
      for(let i=0;i<swarm.length;i++){
        const {root,wings}=swarm[i],a=i*2.4+t*.41
        const k=ease(forestAge,.1+i*.085,1.31+i*.09)
        root.scale.setScalar(k)
        root.position.set(cos(a)*(2.43+i*.24)*k,.5+k*(1.31+.67*sin(a*2.36)),sin(a)*1.91)
        root.rotation.y=-a
        wings[0].rotation.z=-(wings[1].rotation.z=.56+.48*sin(t*12+i*1.66))
      }
    }
    const dispatchAge=restoredAge('academy',stars,key,age)
    delivery.visible=dispatchAge>=0
    if(delivery.visible){
      for(let i=0;i<3;i++){
        const box=parcels[i],u=(i/3+.14+t*.178)%1
        box.position.set(3.54*(u-.5),.89,0)
        box.scale.setScalar(ease(dispatchAge,i*.19,i*.19+.46)*ease(Math.min(u,1-u),0,.104))
      }
    }
  }
}
