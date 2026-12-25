import * as T from 'three'
import {altitude,trees,ground,outline,streets,blocks} from '../greybox/layout.js'
import {lamps,tables,trails,signs,stalls} from './places.js'

const {sin,cos,PI}=Math
const ivory=0xfff4ce,oak=0x85462e,ink=0x463041,lagoon=0x177a78,gold=0xffb228,clay=0xd94b32,slate=0x285376
const sides=[-1,1]
const gem=(x,y,z)=>new T.IcosahedronGeometry(1,0).scale(x,y,z)
const seed=(x,z)=>.5+.5*sin(52.32*x+11.3*z)
function beam(m,c,a,b,r){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),mid=u.clone().lerp(v,.5)
  const geo=new T.CylinderGeometry(r,r,v.distanceTo(u),7)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize()))
  m.add(geo,c,...mid.toArray())
}
function pot(m,x,y,z,s){
  m.drum(0xc75939,x,y+s*.35,z,s*.48,s*.7,s*.32,8)
  m.drum(0xff9961,x,y+s*.67,z,s*.51,s*.14,s*.51,8)
  for(let i=0;i<5;i++){
    const u=x+cos(5*i)*s*.33,v=z+sin(5*i)*s*.33
    m.add(gem(s*.32,s*.34,s*.33),i%2?0x529836:0x277351,u,y+.88*s,v)
    m.add(gem(s*.15,s*.15,s*.15),[gold,ivory,0xff6481][i%3],u,y+1.13*s,v)
  }
}
export function decorate(m,[kind,X,Z,w,d,h],Y){
  const box=(c,x,y,z,a,b,f,r=0)=>m.box(c,X+x,Y+y,Z+z,a,b,f,r)
  const drum=(c,x,y,z,r,l,b=r,n=16)=>m.drum(c,X+x,Y+y,Z+z,r,l,b,n)
  const disk=(c,x,y,z,r)=>m.add(new T.CylinderGeometry(r,r,.08,32).rotateX(PI/2),c,X+x,Y+y,Z+z)
  const front=d/2
  function window(x,y,side=0){
    const pane=(c,a,b,u,width,height,depth)=>side?box(c,side*(w/2+u),b,a,depth,height,width):box(c,a,b,front+u,width,height,depth)
    pane(oak,x,y,.032,1.22,1.62,.12)
    pane(0x28566b,x,y,.1,1.03,1.41,.045)
    pane(0x69b5ba,x,y+.31,.131,.94,.66,.036)
    pane(ivory,x,y,.156,.074,1.42,.068);pane(ivory,x,y+.03,.16,1.04,.085,.072)
    pane(ivory,x,y-.78,.14,1.44,.13,.33)
    for(const s of sides)pane(lagoon,x+s*.76,y,.064,.21,1.32,.11)
  }
  function flag(x,y,z){
    drum(oak,x,y+.61,z,.045,1.28)
    drum(gold,x,y+1.26,z,.092,.14)
    m.add(new T.ConeGeometry(.37,1.16,3).rotateZ(-PI/2),clay,X+x+.55,Y+y+.86,Z+z)
  }
  function tiledRoof(paint,base,peak){
    const length=front+.36,angle=Math.atan2(peak,length),run=Math.hypot(length,peak)
    const profile=new T.Shape([new T.Vector2(-front,0),new T.Vector2(0,peak),new T.Vector2(front,0)])
    m.add(new T.ExtrudeGeometry(profile,{depth:w,bevelEnabled:false}).rotateY(PI/2),ivory,X-w/2,Y+base,Z)
    for(const s of sides){
      for(let i=0;i<6;i++){
        const t=(i+.5)/6
        const color=new T.Color(paint).multiplyScalar(1-i*.042)
        m.add(new T.BoxGeometry(w+.64,.15,run/6+.08).rotateX(s*(angle-.09)),color,X,Y+base+peak*(1-t)+.11,Z+s*t*length)
      }
      box(oak,0,base,s*length,w+.72,.16,.16)
      for(const b of sides)beam(m,ivory,[X+b*(w/2+.32),Y+base,Z+s*length],[X+b*(w/2+.32),Y+base+peak+.12,Z],.092)
    }
    box(paint,0,base+peak+.17,0,w+.83,.23,.29,.08)
  }
  if(kind==='fountain'){
    for(let i=0;i<16;i++){
      const a=i*PI/8
      m.box(i%2?0xd58555:ivory,X+sin(a)*1.76,Y+.44,Z+cos(a)*1.76,.59,.22,.19,.04,a)
    }
    for(const s of sides)m.add(gem(.12,.43,.14).rotateZ(-s*.26),gold,X+s*.16,Y+2.64,Z)
    return
  }
  if(kind==='hill'){
    drum(0x9bc666,0,h,0,w*.22,.16,w*.24,9)
    for(const s of sides)m.add(gem(.65,.78,.54),0x9a8581,X+s*1.2,Y+.48,Z+1.8)
    return
  }
  if(kind==='lighthouse'){
    drum(clay,0,2.16,0,.755,1.23,.883);drum(slate,0,4.1,0,.99,.14)
    for(let i=0;i<8;i++)drum(ink,.6*cos(i*PI/4),4.53,.6*sin(i*PI/4),.04,.83)
    flag(0,5.45,0);return
  }
  if(kind==='cargo'){
    for(const s of sides)for(const b of sides){
      const ht=(s===b?1:.65)*h
      for(const k of [.18,.83])box(oak,s*w*.25,ht*k,b*d*.25,w*.48,.11,d*.48)
      box(0xffd47c,s*w*.25,ht+.02,b*d*.25,.26,.06,d*.46)
    }
    return
  }
  if(kind==='castle'){
    for(const s of sides){
      flag(s*(w/2-.83),h+1.84,-front+.82)
      for(let j=0;j<4;j++)box(ivory,s*(1.32+j*.77),h*.55,front-.24,.49,.55,.54)
      for(let i=0;i<2;i++)box(slate,s*(w/2-.83),1.48+i*2.2,front+.46,.34,.97,.09)
      box(ivory,s*1.16,1.29,front+.08,.23,2.58,.17)
      box(clay,s*1.78,2.04,front+.04,.63,1.96,.12)
      m.add(new T.BoxGeometry(.32,.32,.1).rotateZ(PI/4),gold,X+s*1.78,Y+2.12,Z+front+.14)
      box(gold,s*1.78,3.03,front+.15,.78,.086,.09)
      pot(m,X+s*2.45,Y,Z+front+.4,.85)
      for(const b of sides)drum(gold,s*(w/2-.83),h*(b>0?.83:1)-.25,b*(front-.82),1.36,.12)
    }
    // The rising arch stays above the moving door leaves.
    m.add(new T.CircleGeometry(1.06,32,0,PI),slate,X,Y+2.53,Z+front+.14)
    for(let i=0;i<12;i++){
      const a=(i+.5)*PI/12
      m.add(new T.BoxGeometry(.29,.22,.18).rotateZ(a-PI/2),i%2?ivory:0xffd486,
        X+cos(a)*1.155,Y+2.53+sin(a)*1.155,Z+front+.12)
    }
    const crest=new T.Shape()
    for(let i=0;i<10;i++){
      const a=PI/2+i*PI/5,r=i%2?.19:.38
      crest[i?'lineTo':'moveTo'](r*cos(a),r*sin(a))
    }
    m.add(new T.ExtrudeGeometry(crest,{depth:.07,bevelEnabled:false}),gold,X,Y+2.98,Z+front+.16)
    for(let i=-3;i<=3;i++){
      box(ivory,i*.89,h*.9+.36,d*.325-.8,.59,.53,.51)
      if(i%2===0){
        box(slate,i*.77,4.58,d*.325-.54,.44,1.02,.13)
        box(gold,i*.77,4.54,d*.325-.45,.09,1.02,.08)
        box(ivory,i*.77,4.05,d*.325-.44,.7,.14,.24)
      }
    }
    flag(0,h*.9+.56,d*.325-.8)
    return
  }
  if(kind==='stall'){
    const accent=X<0?Z<12?clay:lagoon:Z<12?0xe99723:0x9763ac
    const {color,name}=stalls.find(({at})=>at[0]===X&&at[1]===Z)
    for(let i=-4;i<=4;i++)for(const s of sides){
      const c=i%2?ivory:accent
      m.add(new T.BoxGeometry(.472,.14,front+.37).rotateX(s*.32),c,X+i*.47,Y+h+.42,Z+s*(front+.23)/2)
      box(c,i*.47,h+.01,s*(front+.24),.47,.37,.14,.065)
    }
    box(oak,0,.51,0,w+.09,1,d+.09);box(0xe29a56,0,1,0,w+.17,.13,d+.17)
    for(const s of sides){
      box(0x9a5129,0,.87,s*(front+.07),w,.19,.09)
      for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
        const a=X+i*.39,b=Y+1.19+.065*cos(i),f=Z+s*(.66+j*.39)
        m.add(gem(.21,.22,.21),color,a,b,f)
        if(name==='Pears')m.add(gem(.14,.2,.14),color,a,b+.18,f)
        if(j===2)m.add(gem(.12,.044,.061).rotateZ(.51),0x448642,a+.046,b+(name==='Pears'?.33:.22),f)
      }
    }
    // Roof mascots distinguish the four vendors from either side of the aisle.
    const tall=name==='Pears'
    drum(oak,0,3.08,0,.51,.21);drum(gold,0,3.21,0,.56,.09)
    m.add(new T.DodecahedronGeometry(.62,1).scale(1,tall?1.13:.96,1),color,X,Y+3.73,Z)
    if(tall)m.add(gem(.38,.59,.38),color,X,Y+4.18,Z)
    const top=tall?4.68:4.31
    drum(oak,0,top,0,.07,.39)
    for(const s of sides){
      m.add(gem(.33,.125,.15).rotateZ(s*.48),s<0?0x388850:0x7cbb36,X+s*.28,Y+top+.1,Z)
      m.add(gem(.076,.11,.07),ink,X+s*.2,Y+3.84,Z+.54)
    }
    return
  }
  const tower=kind==='tower',bank=kind==='bank',academy=kind==='academy',cafe=kind==='cafe'
  const trim=bank||academy?slate:cafe||tower?lagoon:oak
  for(const s of sides){
    for(const b of sides)box(trim,s*(w/2-.11),h*.49,b*(front-.06),.22,h*.95,.24)
    window(0,h*.45,s)
    if(d>5)window(1.78,h*.45,s)
    if(!tower&&kind!=='shed')window(s*w*.295,h*.43)
  }
  box(trim,0,1.14,front+.05,1.49,2.28,.16,.07)
  disk(trim,0,2.17,front+.11,.744);disk(0x89d2cd,0,2.17,front+.17,.54)
  box(oak,0,1.11,front+.18,1.17,2.12,.14)
  box(0x33657a,0,1.52,front+.27,.81,.89,.05);box(ivory,0,1.52,front+.3,.07,.94,.04)
  disk(gold,.37,.86,front+.3,.083)
  box(ivory,0,.15,front+.14,1.87,.23,.42,.03)
  if(tower){
    for(const s of sides)box(slate,s*.67,h*.94,0,.42,h*.23,w*.7)
    drum(slate,0,h*1.1+.98,0,.17,1.96,w*.59,4)
    drum(gold,0,h*1.1+2,0,.18,.26);flag(0,h*1.1+2,0)
    const cy=h*.856
    disk(ink,0,cy,front+.14,.89);disk(gold,0,cy,front+.2,.8);disk(ivory,0,cy,front+.26,.69)
    for(let i=0;i<12;i++)disk(ink,.56*sin(i*PI/6),cy+.56*cos(i*PI/6),front+.307,.041)
    box(ink,0,cy+.22,front+.35,.07,.5,.08)
    m.add(new T.BoxGeometry(.081,.41,.07).rotateZ(1),ink,X-.15,Y+cy+.11,Z+front+.36)
    return
  }
  if(bank||academy){
    drum(academy?0x2b83a0:lagoon,0,h+.83,0,.83,1.48,2.21,12)
    drum(gold,0,h+1.67,0,.17,.59,.52);flag(0,h+1.94,0)
    disk(trim,0,h-.35,front+.72,.66);disk(gold,0,h-.35,front+.8,.48)
    for(const s of sides)box(0xf1b542,s*(w/2-.71),h*.71,front+.41,.69,1.8,.07)
    return
  }
  tiledRoof(cafe?clay:kind==='hall'?0x248687:kind==='shed'?slate:seed(X,Z)>.5?0x397f87:0xdd6339,h+.13,cafe?1.81:1.34)
  box(oak,-w*.31,h+1.24,-.68,.66,2,.65);box(ivory,-w*.31,h+2.22,-.68,.78,.21,.77)
  if(kind==='shed'){
    box(oak,0,1.36,front+.33,3.3,2.73,.13)
    for(const s of sides)beam(m,ivory,[X+s*1.5,Y+.23,Z+front+.43],[X-s*1.5,Y+2.59,Z+front+.43],.09)
  }else{
    for(const s of sides)pot(m,X+s*(w/2-.41),Y,Z+front+.09,.67)
    if(cafe||kind==='hall'){
      const n=cafe?15:9,step=(w-.32)/n
      for(let i=0;i<n;i++){
        const c=i%2?ivory:cafe?0xf45437:0x258e86,x=(i-(n-1)/2)*step
        m.add(new T.BoxGeometry(step+.006,.13,1.27).rotateX(.32),c,X+x,Y+2.77,Z+front+.58)
        box(c,x,2.48,front+1.17,step,.34,.15,.07)
      }
      if(cafe){
        for(const s of sides){
          box(ink,s*2.29,.73,front+.17,1.82,.69,.46)
          for(let j=-1;j<=1;j++){
            const x=s*2.29+j*.48
            drum(0xf7b05a,x,1.21,front+.26,.19,.26);drum(ivory,x,1.36,front+.26,.2,.09)
            drum(clay,x,1.46,front+.26,.073,.11)
          }
        }
        box(ink,0,3.34,front+.14,4.12,.83,.22,.1)
        box(gold,0,3.34,front+.27,3.96,.69,.07,.03)
      }
    }
  }
}

export function plant(m,x,z,s,pine){
  const y=altitude(x,z),tone=seed(x,z)
  m.drum(oak,x,y+.86*s,z,.083*s,1.72*s,.22*s,8)
  if(pine){
    for(let i=0;i<3;i++)m.drum([0x166656,0x23805a,0x52a958][i],x,y+(1.33+.79*i)*s,z,.045*s,1.93*s,(1.17-i*.18)*s,9)
  }else{
    const pink=tone>.88,leaf=pink?[0xd54c63,0xff8382,0xffb496]:tone<.3?[0x22774e,0x3d9d55,0x85c448]:[0x448637,0x80bb39,0xb4dc42]
    for(let i=0;i<7;i++){
      const a=i*2.4,l=i===6?0:.59*s,px=x+cos(a)*l,pz=z+sin(a)*l
      const py=y+s*(i===6?2.88:1.91+i*.105)
      if(i<3)beam(m,oak,[x,y+.79*s,z],[px,py,pz],.098*s)
      m.add(new T.DodecahedronGeometry(.83*s,0).scale(1,1.04,.96),leaf[i===6?2:i%2],px,py,pz,a)
      if(!pink&&i<5)m.add(gem(.131,.146,.13),0xffa31a,px+.65*s*cos(a),py-.1,pz+.65*s*sin(a))
    }
  }
}

export function streetLife(scene,m){
  for(const [x,z] of lamps){
    const y=altitude(x,z)
    m.drum(ink,x,y+1.22,z,.061,2.44,.097,8);m.drum(lagoon,x,y+.26,z,.163,.54,.246,8)
    m.drum(gold,x,y+2.17,z,.156,.16);m.drum(ink,x,y+2.36,z,.19,.13)
    m.drum(0xffe28b,x,y+2.66,z,.24,.54,.18,6);m.drum(lagoon,x,y+3,z,.045,.31,.37,6)
    m.add(gem(.09,.15,.09),gold,x,y+3.21,z)
  }
  for(const [x,z] of tables){
    m.drum(oak,x,.43,z,.09,.86,.18);m.drum(ivory,x,.85,z,.59,.12)
    for(const s of sides){
      m.drum(oak,x+s*.83,.23,z,.11,.46);m.drum(lagoon,x+s*.83,.49,z,.3,.12)
      m.box(lagoon,x+s*1.04,.72,z,.09,.52,.5);m.drum(clay,x+s*.29,1,z,.096,.18,.08)
    }
  }
  for(const [x,z,s] of trees){
    for(let j=0;j<8;j++){
      const a=j*2.4,u=x+.62*s*sin(a),v=z+.62*s*cos(a),y=altitude(u,v)
      m.add(gem(.32*s,.27*s,.34*s),j%2?0x5a9f39:0x87c343,u,y+.14,v)
      m.add(gem(.083,.071,.086),[gold,ivory,0xff6576][j%3],u,y+.15+.238*s,v)
    }
  }
  // Seeded wildflower patches on grass, never across paths or doors.
  for(let i=1;i<2200;i++){
    const x=29*sin(i*53.15),z=45*cos(i*2.33)
    if(![0,1,3,7].some(k=>outline(x,z,ground[k])<-.45)||Math.hypot(x,z+.7)<6.3||streets.some(r=>outline(x,z,[...r,.1])<.2)||blocks.some(([,a,b,w,d])=>outline(x,z,[a,b,w,d,.1])<.4))continue
    for(let n=-1;n<=1;n++){
      const u=x+n*.115,y=altitude(u,z)
      m.add(new T.ConeGeometry(.053,.21,4).rotateZ(-n*.52),i%2?0x83b234:0x639e41,u,y+.076,z)
      if(i%4===1)m.add(gem(.056,.05,.05),[ivory,gold,0xff716a][n+1],u,y+.18,z)
    }
  }
  // Compass mosaic and bronze studs around the well.
  for(let i=0;i<48;i++){
    const a=i*PI/24
    m.box(i%3?ivory:0xd8975c,5.49*sin(a),.089,5.49*cos(a)-.7,.67,.009,.25,0,a)
    if(i%6===0){
      const r=i%12?1.08:1.74
      m.add(new T.ConeGeometry(.33,r,4).scale(1,1,.009).rotateX(PI/2),i%12?0xc47244:lagoon,(2.31+r/2)*sin(a),.096,(2.31+r/2)*cos(a)-.7,a)
    }
  }
  for(const [id,t] of Object.entries(trails)){
    for(const [x,z] of [signs[id],...t.slice(1,-1).map(s=>s.at)]){
      m.box(oak,x,.64,z,.13,1.19,.14);m.box(oak,x,1.04,z,1.24,.93,.16)
      m.box(lagoon,x,1.04,z+.09,1.12,.81,.04)
    }
  }
  m.bake(scene)
  // Luminous falling water and travelling beads share a single geometry.
  const streams=new T.Group(),drops=[]
  const flow=new T.MeshBasicMaterial({color:0x93f9ff}),foam=new T.MeshBasicMaterial({color:0xfaffff})
  for(let i=0;i<8;i++){
    const a=i*PI/4,point=t=>new T.Vector3(sin(a)*(.79+.58*t),1.73+.46*t-1.47*t*t,cos(a)*(.79+.58*t)-.7)
    const curve=new T.CatmullRomCurve3([0,.25,.5,.75,1].map(point))
    const mesh=new T.Mesh(new T.TubeGeometry(curve,10,.038,5,false),flow)
    const drop=new T.Mesh(gem(.068,.085,.068),foam)
    streams.add(mesh,drop);drops.push({drop,curve})
  }
  scene.add(streams)
  // Short board courses respect the rounded outline of each pier.
  for(const index of [4,5,6,8,9]){
    const rect=ground[index],[x,z,w,d]=rect
    for(let j=-d/2+.22;j<d/2;j+=.39){
      let length=w
      while(length>0&&outline(x+length/2,z+j,rect)>-.055)length-=.14
      if(length>0)m.box(sin(j*34)>0?0xd79a63:0xc88a5a,x,.014+index*.002,z+j,length,.027,.367,0)
    }
  }
  for(const x of [-10.8,-7,10,13])for(const z of [23.12,26.93]){
    m.drum(oak,x,-.35,z,.18,1.72,.2,9);m.drum(ivory,x,.31,z,.2,.16,.2,9)
  }
  // Rock pools and foam at the waterline, outside the playable surface.
  for(const i of [0,1,3,7]){
    const [x,z,w,d,r]=ground[i]
    for(const s of sides)for(const b of sides)for(let n=0;n<9;n++){
      const a=n*PI/16,u=x+s*(w/2-r+cos(a)*(r+.16)),v=z+b*(d/2-r+sin(a)*(r+.16))
      if(ground.some(rect=>outline(u,v,rect)<0))continue
      const size=.37+.55*seed(u,v)
      m.add(gem(size,size*.78,size*.91),n%2?0xb8886d:0xe6bf8a,u,-.91,v)
      m.drum(0xaefff0,u,-1.023,v,size+.24,.015,size+.24,9)
    }
  }
  m.bake(scene,false)
  const boats=[]
  for(const [x,z,c] of [[-6,28.4,clay],[5,25,lagoon],[15,28,gold],[-22,-12.6,clay]]){
    m.add(new T.CylinderGeometry(1,.7,.54,10).scale(2.04,1,.81),c,0,0,0)
    m.add(new T.CylinderGeometry(1,1,.103,10).scale(2.07,1,.84),ivory,0,.28,0)
    m.add(new T.CylinderGeometry(1,1,.075,10).scale(1.77,1,.64),oak,0,.351,0)
    m.drum(oak,0,1.87,0,.046,3.13);m.add(new T.ConeGeometry(.24,.75,3).rotateZ(-PI/2),c,.34,3.27,0)
    for(const b of sides){
      const sail=new T.Shape([new T.Vector2(b*.1,.7),new T.Vector2(b*1.44,.7),new T.Vector2(b*.1,b<0?3:2.56)])
      m.add(new T.ExtrudeGeometry(sail,{depth:.048,bevelEnabled:false}),b<0?ivory:0xffd678,0,0,0)
    }
    const boat=m.bake(scene,false);boat.position.set(x,-.95,z);boat.rotation.y=x*.033;boats.push(boat)
  }
  return (t,p,over)=>{
    boats.forEach((boat,i)=>{boat.position.y=-.95+.05*sin(t*1.5+i);boat.rotation.z=.04*sin(t+i)})
    streams.visible=!over&&Math.hypot(p.x,p.z)<25
    if(streams.visible)drops.forEach(({drop,curve},i)=>curve.getPoint((i*.31+t*1.5)%1,drop.position))
  }
}
