import {festivalReady} from './chapter.js'
import * as T from 'three'
import {tables} from './places.js'
import {delivery} from './restoration.js'
import {ease,restoredAge} from './story.js'

const {sin,cos,PI,abs,hypot,max}=Math
const cream=0xfff4d9,ink=0x302337,melon=0xff654b,gold=0xffbb24,teal=0x068575,navy=0x244069
const oval=(a,b,c)=>new T.SphereGeometry(1,14,10).scale(a,b,c)

// The post duck and her little parade, plus the shop regulars. Each head,
// jacket and pair of feet share the town's material and contact shadow.
function resident(root,m,shadow,kind,coat,size=1){
  const duck=kind==='duck'||kind==='chick',small=kind==='chick',panda=kind==='panda'
  const fur=small?0xffd54a:duck||panda?cream:0xf2aa5c
  const feet=duck?0xf68324:panda?ink:0x7e4534
  const group=new T.Group(),body=new T.Group(),shade=shadow.clone()
  root.add(group);group.scale.setScalar(size);group.add(body,shade)
  shade.scale.set(.53,1,.46);shade.position.set(0,.02,0)
  const shoes=[]
  for(const s of [-1,1]){
    m.add(oval(.119,.093,.17),feet,s*.144,.09,.05)
    shoes.push(m.bake(group))
  }
  m.add(oval(.32,.327,.31),small?fur:coat,0,.443,0)
  m.add(oval(.224,.24,.137),cream,0,.451,.17)
  m.add(oval(.144,.128,.204),fur,0,.4,-.282)
  for(const s of [-1,1])m.add(oval(.109,.193,.122).rotateZ(s*.32),duck?fur:feet,s*.31,.445,.009)
  if(!small){
    m.drum(coat,0,.616,0,.332,.127,.32)
    m.add(oval(.064,.064,.04),gold,0,.553,.306)
    if(duck){
      m.box(0x9c5333,-.28,.374,.18,.32,.255,.19)
      m.box(0xffd590,-.28,.427,.27,.31,.105,.054)
    }
  }
  m.bake(body)
  m.add(oval(.471,.405,.422),fur,0,0,0)
  for(const s of [-1,1]){
    if(!duck){
      m.add(oval(.159,.168,.105),feet,s*.324,.284,-.038)
      m.add(oval(.079,.079,.062),0xf08d79,s*.328,.306,.017)
      if(panda)m.add(oval(.142,.14,.085).rotateZ(s*.4),0x543e47,s*.187,-.007,.347)
    }
    m.add(oval(.051,.076,.046),ink,s*.18,.006,panda?.409:.391)
    m.add(oval(.018,.025,.014),0xffffff,s*.18-.01,.035,panda?.451:.431)
    m.add(oval(.071,.036,.026),0xf68a6c,s*.268,-.105,.334)
  }
  if(duck){
    m.add(oval(.158,.069,.139),0xff8a17,0,-.084,.436)
    if(!small){
      m.drum(navy,0,.348,0,.307,.114,.299)
      m.add(oval(.33,.135,.31),teal,0,.416,-.02)
      m.add(oval(.265,.036,.165),navy,0,.318,.233)
      m.add(oval(.061,.061,.035),gold,0,.4,.295)
    }else m.add(oval(.067,.092,.058).rotateZ(-.6),gold,0,.399,0)
  }else{
    m.add(oval(.141,.103,.087),cream,0,-.1,.413)
    m.add(oval(.062,.044,.044),ink,0,-.063,.485)
    for(let i=0;i<5;i++)m.add(oval(.06,.06,.05),coat,.28+.082*cos(i*1.257),.252+.082*sin(i*1.257),.23)
    m.add(oval(.055,.055,.042),gold,.28,.252,.274)
  }
  const head=m.bake(body)
  head.position.y=.993
  // Filled baskets appear only when the market has a working price tag.
  let basket
  if(!duck){
    m.drum(0xa3572d,0,.396,.417,.264,.207,.182,12)
    m.drum(0xf1a642,0,.491,.417,.271,.067,.264,12)
    for(let i=-1;i<=1;i++)m.add(oval(.106,.119,.106),[melon,0xa1d83d,gold][i+1],i*.141,.54+(i===0?.09:0),.425)
    basket=m.bake(body)
  }
  return function pose(player,t,x,z,angle,speed=0,seated=false,fruit=false){
    const dx=player.x-x,dz=player.z-z,d=hypot(dx,dz)
    // Background characters never obscure or intercept a player or an interaction.
    group.visible=d<21&&(seated||d>.8)
    if(!group.visible)return
    const beat=t*9,rock=sin(beat)*speed
    group.position.set(x,seated?.418:.107,z);group.rotation.y=angle
    shade.visible=!seated
    body.position.y=.011*sin(t*3)+abs(rock)*.053
    body.rotation.z=rock*.085
    const look=Math.atan2(dx,dz)-angle
    head.rotation.y=d<3.4?Math.max(-.66,Math.min(.66,Math.atan2(sin(look),cos(look)))):.18*sin(t*1.6)
    head.rotation.x=seated?.12+.17*sin(t*2.4):-.086+cos(t*2.35)*.055
    head.rotation.z=.075*sin(t*2)
    if(basket)basket.visible=fruit
    shoes.forEach((shoe,i)=>{
      const sign=i?1:-1
      shoe.position.z=seated?.17:sign*rock*.129
      shoe.position.y=seated?.07:max(0,sign*cos(beat))*.096*speed
    })
  }
}

// A distinct string of pennants and a gold star mark each restored shop.
function bunting(root,m,x,y,z,width,accent){
  const count=10,step=width/count
  for(const s of [-1,1]){
    m.drum(0x895032,s*width/2,-.53,0,.049,1.09)
    m.add(oval(.117,.131,.117),gold,s*width/2,.065,0)
  }
  for(let i=0;i<count;i++){
    const u=(i+.5)/count,dy=-.41*sin(PI*u),a=Math.atan(-.41*PI*cos(PI*u)/width)
    m.add(new T.BoxGeometry(step*1.045,.04,.048).rotateZ(a),ink,width*(u-.5),dy,0)
    const tri=new T.Shape([new T.Vector2(-step*.41,0),new T.Vector2(0,-.49),new T.Vector2(step*.41,0)])
    m.add(new T.ExtrudeGeometry(tri,{depth:.032,bevelEnabled:false}).rotateZ(a),[accent,cream,gold,teal][i%4],width*(u-.5),dy,0)
  }
  const star=new T.Shape(Array.from({length:10},(_,i)=>{
    const r=i%2?.216:.391
    return new T.Vector2(sin(i*PI/5)*r,cos(i*PI/5)*r)
  }))
  m.add(new T.CylinderGeometry(.46,.46,.084,24).rotateX(PI/2),navy,0,-.49,.081)
  m.add(new T.ExtrudeGeometry(star,{depth:.05,bevelThickness:.018,bevelSize:.02,bevelSegments:1}),gold,0,-.49,.144)
  const banner=m.bake(root);banner.position.set(x,y,z)
  return banner
}

function lunch(root,m){
  const steam=new T.Group()
  root.add(steam)
  const material=new T.MeshBasicMaterial({color:cream,transparent:true,opacity:.58,depthWrite:false})
  const puff=oval(.062,.102,.056)
  for(const [x,z] of tables){
    m.drum(0x326170,x,.942,z+.13,.23,.045,.196)
    m.drum(0xf69851,x,1.032,z+.13,.172,.14)
    m.drum(cream,x,1.108,z+.13,.182,.055)
    m.add(oval(.088,.101,.088),melon,x,1.203,z+.13)
    for(let i=0;i<3;i++){
      const wisp=new T.Mesh(puff,material)
      wisp.position.set(x+.29,1.19,z);steam.add(wisp)
    }
  }
  const cakes=m.bake(root)
  return (open,t)=>{
    steam.visible=cakes.visible=open
    if(!open)return
    steam.children.forEach((p,i)=>{
      const f=(t*.57+i*.333)%1
      p.position.y=1.17+f*.53
      p.position.x=tables[Math.floor(i/3)][0]+.29+.05*sin(f*6+t)
      p.scale.setScalar(sin(f*PI))
    })
  }
}

function savings(root,m){
  const pink=0xfa8d89
  m.drum(navy,0,.108,0,.45,.214,.5)
  m.drum(gold,0,.234,0,.457,.062)
  m.add(oval(.47,.413,.42),pink,0,.713,0)
  for(const s of [-1,1]){
    for(const d of [-1,1])m.drum(pink,s*.22,.36,d*.195,.096,.198)
    m.add(new T.ConeGeometry(.157,.3,5).rotateZ(-s*.4),pink,s*.285,1.043,0)
    m.add(oval(.038,.055,.038),ink,s*.19,.758,.39)
    m.add(oval(.034,.045,.031),0xa44047,s*.07,.627,.523)
  }
  m.add(oval(.194,.131,.097),0xffb796,0,.627,.424)
  m.box(ink,0,1.114,0,.31,.04,.07,.01)
  const pig=m.bake(root)
  m.add(new T.CylinderGeometry(.19,.19,.06,16).rotateX(PI/2),gold,0,0,0)
  m.add(new T.CylinderGeometry(.123,.123,.07,16).rotateX(PI/2),cream,0,0,0)
  const coin=m.bake(pig)
  pig.position.set(16.07,.1,-1.41)
  return (open,t)=>{
    pig.visible=open
    if(!open)return
    const f=(t%4)/4
    coin.rotation.y=t*2.4;coin.position.y=1.61+.064*sin(t*3)-.76*Math.pow(f,8)
    coin.scale.setScalar(Math.min(1,(1-f)*9,.65+f*3))
  }
}

// The balloon ties sit beside existing lamp posts.
function festival(root,m){
  const group=new T.Group()
  root.add(group)
  bunting(group,m,0,3.94,2.68,9.7,melon)
  const balloons=[]
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const y=1.93+.56*i,dx=side*(i-1)*.42
      m.add(oval(.302,.38,.302),[teal,melon,gold][i],dx,y,0)
      m.add(new T.CylinderGeometry(.066,0,.12,6),gold,dx,y-.39,0)
      m.add(new T.CylinderGeometry(.012,.012,hypot(dx,y-.35),5).rotateZ(-Math.atan2(dx,y-.35)),ink,dx/2,(y+.35)/2,0)
    }
    const bunch=m.bake(group)
    bunch.position.set(side*4.74,.1,2.8);balloons.push(bunch)
  }
  return (open,t)=>{
    group.visible=open
    if(open)balloons.forEach((obj,i)=>obj.rotation.z=.066*sin(t*1.7+i*PI))
  }
}

export function neighbours(scene,m,shadow){
  const root=new T.Group()
  scene.add(root)
  const ducks=[resident(root,m,shadow,'duck',teal,.94),resident(root,m,shadow,'chick',gold,.57),resident(root,m,shadow,'chick',gold,.52)]
  const guests=[resident(root,m,shadow,'panda',melon),resident(root,m,shadow,'pup',teal)]
  const shoppers=[resident(root,m,shadow,'pup',0x7257ac),resident(root,m,shadow,'panda',0x4097db)]
  const serve=lunch(root,m),deposit=savings(root,m),celebrate=festival(root,m)
  const post=new T.Group(),crowd=new T.Group()
  root.add(post,crowd)
  const deliver=delivery(post,m,resident(post,m,shadow,'duck',melon))
  const people=[resident(crowd,m,shadow,'pup',gold),resident(crowd,m,shadow,'panda',0x9872bf),
    resident(crowd,m,shadow,'duck',0x4097db),resident(crowd,m,shadow,'pup',teal)]
  const banners={
    cafe:bunting(root,m,-18.3,4.98,-1.72,7.18,melon),
    market:bunting(root,m,0,3.48,9.8,6.86,0x954cb2),
    bank:bunting(root,m,18.45,5.63,-1.26,7.5,0x3992ce)
  }
  return (player,t,stars,showcase,age)=>{
    root.visible=!!stars
    if(!stars)return
    const cafe=stars.includes('cafe'),market=stars.includes('market'),bank=stars.includes('bank')
    const lunchTime=restoredAge('cafe',stars,showcase,age)
    for(const [id,banner] of Object.entries(banners)){
      banner.visible=stars.includes(id)
      banner.scale.y=ease(restoredAge(id,stars,showcase,age),.05,.76)
    }
    post.visible=market
    if(market)deliver(restoredAge('market',stars,showcase,age),player,t)
    serve(cafe&&lunchTime>.88,t);deposit(bank,t)
    crowd.visible=festivalReady(stars)
    celebrate(crowd.visible,t)
    if(crowd.visible)people.forEach((pose,i)=>{
      const side=i%2?1:-1
      const back=i>1
      pose(player,t+.65*i,side*(back?2.67:showcase==='festival'?3.69:3.93),back?1.44:3.38,-side*.86,t?.55:0,false,back)
    })
    ducks.forEach((pose,i)=>{
      const a=.72-t*.371+i*.298
      pose(player,t+i*.46,3.29*sin(a),-.7+3.29*cos(a),a-PI/2,t?1:0)
    })
    guests.forEach((pose,i)=>{
      const [x,z]=tables[i],s=i?1:-1
      if(!cafe)pose(player,t+i,x+s*1.14,1.43+.32*i,-s*1.08)
      else{
        const u=ease(lunchTime,.14+i*.14,1.72+i*.19)
        const start=1.43+.32*i
        pose(player,t+i,x+s*1.14*(1-u)-.8*u,start+(z-start)*u,
          u===1?1.17:Math.atan2(-.8-s*1.14,z-start),u<1?1:0,u===1)
      }
    })
    shoppers.forEach((pose,i)=>{
      const s=i?1:-1,a=t*.48+i*PI
      const walk=Math.min(1,abs(sin(a))*1.6)
      // Keep the east shopper north of Pip and his price board.
      const z=showcase==='festival'?12:market?(s>0?8.35+1.39*cos(a):8.15+1.18*cos(a)):8.1+1.04*cos(a)
      const angle=Math.atan2(s*.74*cos(a),-sin(a))
      pose(player,t+i,s*(1.91+.37*sin(a)),z,angle,t?walk:0,false,market)
    })
  }
}
