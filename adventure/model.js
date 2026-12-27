import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ground,bridges,streets,blocks,trees,altitude,slope} from '../greybox/layout.js'
import {decorate,plant,streetLife} from './art.js'
import {neighbours} from './neighbours.js'
import {fieldArt} from './field-art.js'
import {restoration} from './restoration.js'

const white=0xfffcf1, wall=0xffdfac, grey=0x387f84, roof=0xd26a43, dark=0x684442, plinth=0xc69775
const V=(x,y,z)=>new T.Vector3(x,y,z)
const material=new T.MeshStandardMaterial({roughness:.98,vertexColors:true})
const ghost=material.clone()
ghost.transparent=true;ghost.opacity=.16;ghost.depthWrite=false
const ghostTree=ghost.clone()
ghostTree.opacity=.13

// Stage a separate batch per building, so it can fade if it blocks the player.
class Mass {
  pieces=[]
  add(geo,c,x,y,z,yaw=0){
    geo=geo.index?geo.toNonIndexed():geo
    geo.rotateY(yaw).translate(x,y,z)
    geo.deleteAttribute('uv')
    const color=new T.Color(c),arr=new Float32Array(geo.attributes.position.count*3)
    for(let i=0;i<arr.length;i+=3)color.toArray(arr,i)
    geo.setAttribute('color',new T.BufferAttribute(arr,3))
    this.pieces.push(geo)
  }
  box(c,x,y,z,w,h,d,r=.04,yaw=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
    this.add(g,c,x,y,z,yaw)
  }
  drum(c,x,y,z,r,h,base=r,n=24){
    this.add(new T.CylinderGeometry(r,base,h,n),c,x,y,z)
  }
  bake(scene,cast=true){
    const obj=new T.Mesh(mergeGeometries(this.pieces),material)
    this.pieces=[]
    obj.castShadow=cast;obj.receiveShadow=true
    scene.add(obj)
    return obj
  }
}
// One reusable mesh in the Café close-up, independent of the town's food props.
export function lunchTray(root){
  const m=new Mass()
  m.drum(0x178782,0,0,0,.36,.039,.31)
  m.drum(white,0,.023,0,.328,.015)
  m.drum(0xf6af4a,-.076,.106,0,.166,.15)
  m.drum(0xd74644,-.076,.105,0,.17,.033)
  m.drum(white,-.076,.186,0,.173,.048)
  m.add(new T.SphereGeometry(.062,12,8),0xe64135,-.076,.244,0)
  m.drum(0x6dbb4f,-.076,.299,0,.041,.017)
  m.drum(0xfff1c2,.18,.11,0,.092,.158,.073)
  m.drum(0x833b26,.18,.19,0,.076,.004)
  m.add(new T.TorusGeometry(.045,.015,6,10),0xfff1c2,.274,.12,0)
  return m.bake(root)
}

function landShape([x,z,w,d,r]){
  const s=new T.Shape(),X=w/2,Z=d/2
  s.moveTo(-X+r,-Z);s.lineTo(X-r,-Z);s.absarc(X-r,-Z+r,r,-Math.PI/2,0)
  s.lineTo(X,Z-r);s.absarc(X-r,Z-r,r,0,Math.PI/2)
  s.lineTo(-X+r,Z);s.absarc(-X+r,Z-r,r,Math.PI/2,Math.PI)
  s.lineTo(-X,-Z+r);s.absarc(-X+r,-Z+r,r,Math.PI,1.5*Math.PI)
  return s
}
// Split sloping surfaces at regular intervals so their height matches navigation.
function warp(geo,x,z,lift=0){
  geo.translate(x,lift,z)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+altitude(p.getX(i),p.getZ(i)))
  geo.computeVertexNormals()
  return geo
}
function strip(set,c,x,z,w,d,lift){
  set.add(warp(new T.PlaneGeometry(w,d,1,Math.ceil(d*3)).rotateX(-Math.PI/2),x,z,lift),c,0,0,0)
}
function buildTerrain(scene){
  const surface=new Mass(),roads=new Mass(),structure=new Mass()
  for(const [i,f] of ground.entries()){
    const [x,z,w,d]=f,dock=i===4||i===5||i===6||i>7
    const color=dock?0xc48a59:i===3||i===7?0x73b976:0xa4cf68
    // Terrace the coast. The forest ramp is a continuous plane over the two levels.
    let y=altitude(x,z)
    if(i===2||i===3)y=1.2
    const solid=(depth,bevel)=>new T.ExtrudeGeometry(landShape(f),{depth,curveSegments:6,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2}).rotateX(-Math.PI/2)
    surface.add(solid(dock?.36:y+1.16,.07),dock?dark:0xaa7560,x,dock?-.54:-1.32,z)
    surface.add(solid(.12,.053),color,x,y-.174+i*.0008,z)
    if(dock)for(let side of [-1,1])for(let k=-1;k<2;k++)
      structure.drum(dark,x+side*(w*.5-.5),-.74,z+k*(d*.5-.55),.16,1.3)
    if(i===3){
      // Slice the forest into strips at each height so the ground follows the ramp.
      const band=[],rim=[],r=f[4]
      function row(at){
        const dist=Math.max(0,Math.abs(at-z)-(d/2-r))
        const extent=w/2-r+Math.sqrt(Math.max(0,r*r-dist*dist))
        const edge=altitude(0,at)+.015
        return [[-extent,edge,at],[extent,edge,at],[-extent,1.186,at],[extent,1.186,at]]
      }
      function quad(list,a,b,c,d){list.push(...a,...b,...c,...a,...c,...d)}
      let prev=row(z-d/2)
      for(let n=1;n<=84;n++){
        const p=row(z-d/2+n*.2)
        quad(band,prev[0],p[0],p[1],prev[1])
        quad(rim,prev[2],p[2],p[0],prev[0])
        quad(rim,prev[1],p[1],p[3],prev[3])
        prev=p
      }
      const a=row(z-d/2)
      quad(rim,a[2],a[0],a[1],a[3])
      for(const pts of [band,rim]){
        const shape=new T.BufferGeometry()
        shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
        shape.computeVertexNormals()
        surface.add(shape,pts===band?color:0x7f9961,0,0,0)
      }
    }
  }
  for(const [i,[x,z,w,d]] of streets.entries())strip(roads,0xf6d7a2,x,z,w,d,.034+i*.0008)
  for(const [x,z,r] of [[0,-.7,6.12],[0,-19.8,3.4],[0,-40,3.4],[7,38.55,2.8]]){
    for(const [n,c] of [0xb57152,0xffecbf,0xf3cd99].entries())
      roads.drum(c,x,altitude(x,z)+.043+n*.015,z,r-n*.21,.025,r-n*.21,64)
  }
  // Raised walkways. The edge rails leave the full entrance unobstructed.
  for(const [x,z,w] of bridges){
    const bed=warp(new T.BoxGeometry(w,.32,7.14,1,1,32),x,z,-.119)
    surface.add(bed,plinth,0,0,0)
    strip(roads,0xdfa56b,x,z,w-.53,7.11,.062)
    for(const s of [-1,1]){
      const xx=x+s*(w/2-.12)
      for(const [rise,paint] of [[.13,grey],[.74,white]])
        structure.add(warp(new T.BoxGeometry(.22,.16,7.19,1,1,32),xx,z,rise),paint,0,0,0)
      for(let i=0;i<=4;i++){
        const v=z+(i-2)*1.75,y=altitude(xx,v)
        structure.box(roof,xx,y+.44,v,.28,.88,.29)
        if(i%2)structure.box(dark,xx,y*.5-.6,v,.44,y+1.16,.78)
      }
    }
  }
  surface.bake(scene,false)
  // Offset sandstone courses, with anti-aliased joints at walking distance.
  const mat=material.clone()
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 slabPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nslabPosition=position;')
    shader.fragmentShader='varying vec3 slabPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 coord=slabPosition.xz*vec2(1.16,1.93);
      coord.x+=mod(floor(coord.y+.5),2.)*.5;
      float tile=fract(sin(dot(floor(coord+.5),vec2(47.11,71.51)))*347.21);
      vec2 grid=abs(fract(coord+.5)-.5)/max(fwidth(coord),vec2(.001));
      float line=1.-smoothstep(.12,.73,min(grid.x,grid.y));
      diffuseColor.rgb*=.93+.09*tile-.19*line;
    `)
  }
  roads.bake(scene,false).material=mat;structure.bake(scene)
}

function massing(scene,spec){
  const [kind,x,z,w,d,h]=spec,y=altitude(x,z)
  const m=new Mass()
  const box=(color,xx,yy,zz,width,height,depth,angle=0)=>m.box(color,x+xx,y+yy,z+zz,width,height,depth,.055,angle)
  const drum=(color,xx,yy,zz,r,height,rb=r,n=24)=>m.drum(color,xx+x,yy+y,zz+z,r,height,rb,n)
  const base=(body=wall,height=h)=>{
    box(plinth,0,.17,0,w+.24,.33,d+.24)
    box(body,0,height/2+.16,0,w,height-.24,d)
    box(white,0,height,0,w+.17,.2,d+.17)
  }
  if(kind==='fountain'){
    drum(0xbb8162,0,.17,0,1.88,.21,1.93,48)
    drum(white,0,.33,0,1.78,.22,1.84,48)
    drum(grey,0,.5,0,1.6,.18,1.67,48)
    drum(0xffda91,0,.62,0,1.74,.11,1.65,48)
    drum(0x49d9da,0,.69,0,1.56,.09,1.56,48)
    drum(white,0,1,0,.23,.68,.44)
    drum(0x29787e,0,1.44,0,.94,.34,.35)
    drum(0xffc358,0,1.63,0,1,.11)
    drum(0x53e3e7,0,1.7,0,.88,.07)
    drum(white,0,1.94,0,.14,.5,.26)
    m.add(new T.IcosahedronGeometry(.32,1),0xffb229,x,y+2.25,z)
  }else if(kind==='hill'){
    drum(0x706470,0,.24*h,0,.38*w,.52*h,.5*w,9)
    drum(0xbf9370,0,.74*h,0,.21*w,.5*h,.39*w,9)
  }else if(kind==='lighthouse'){
    drum(white,0,h*.4,0,.62,h*.8,1,16);drum(dark,0,h*.8,0,.91,.25)
    drum(0xfdbc40,0,h*.9,0,.58,.82);drum(roof,0,h+.2,0,.07,.55,.79)
  }else if(kind==='cargo'){
    for(const a of [-1,1])for(const b of [-1,1]){
      const height=(a===b?1:.65)*h
      box(a===1?0xb66b38:0xe19a52,a*w*.25,height/2,b*d*.25,w*.46,height,d*.46)
    }
  }else if(kind==='castle'){
    box(wall,0,h*.26,0,w,h*.52,d)
    box(plinth,0,h*.64,-.6,w*.5,h*.51,d*.65)
    box(white,0,h*.9,-.6,w*.52,.24,d*.68)
    for(const a of [-1,1])for(const b of [-1,1]){
      const ht=b>0?h*.83:h
      drum(wall,a*(w/2-.83),ht/2,b*(d/2-.82),1.28,ht)
      drum(white,a*(w/2-.83),ht,b*(d/2-.82),1.46,.47)
      drum(0x4666ad,a*(w/2-.83),ht+.96,b*(d/2-.82),.08,1.74,1.36)
    }
    box(dark,0,1.29,d/2,2.15,2.6,.16)
  }else if(kind==='academy'||kind==='bank'){
    base(wall,h-.39)
    const n=kind==='bank'?4:6
    for(let i=0;i<n;i++)drum(white,(i/(n-1)-.5)*(w-1.4),h*.45,d/2+.08,.245,h*.88,.29)
    box(white,0,h-.31,.32,w+.24,.49,d+.64)
    box(grey,0,h+.14,.28,w*.8,.43,d*.7)
    if(n===6){box(wall,0,h+.41,.74,2.5,1.87,2.24);box(white,0,h+1.48,.74,2.7,.33,2.4)}
  }else if(kind==='tower'){
    base(wall,h*.85)
    box(grey,0,h*.94,0,w*.68,h*.26,d*.68)
    box(white,0,h*1.1,0,w*.73,.18,d*.73)
  }else if(kind==='stall'){
    box(plinth,0,.5,0,w,1,d)
    for(const a of [-1,1])for(const b of [-1,1])box(white,a*(w/2-.2),1.51,b*(d/2-.2),.16,1.86,.16)
    box(white,0,h,0,w+.35,.29,d+.35)
  }else{
    base(kind==='cafe'?0xffcf7d:kind==='shed'?0xc66d42:kind==='hall'?0xffad76:x<-22?0xffedc7:0xffdda3)
  }
  decorate(m,spec,y)
  const obj=m.bake(scene)
  if(kind==='fountain')obj.name='fountain'
  return obj
}
function tree(scene,spec){
  const m=new Mass()
  plant(m,...spec)
  const tree=m.bake(scene)
  tree.position.set(spec[0],altitude(...spec),spec[1])
  tree.geometry.translate(-tree.position.x,-tree.position.y,-tree.position.z)
  return tree
}
function contactShadows(scene){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(48,48,3,48,48,48)
  g.addColorStop(0,'rgba(37,61,77,.46)');g.addColorStop(.62,'rgba(44,60,69,.21)');g.addColorStop(1,'rgba(32,66,65,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  const shape=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
  const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})
  const feet=new T.Mesh(shape,shade)
  scene.add(feet)
  feet.scale.set(.63,1,.56)
  const contacts=new T.InstancedMesh(shape,shade,trees.length+blocks.length)
  const helper=new T.Object3D()
  let i=0
  function shadow(x,z,w,d){
    helper.position.set(x,altitude(x,z)+.103,z)
    helper.scale.set(w,1,d)
    helper.rotation.x=slope(x,z)
    helper.updateMatrix()
    contacts.setMatrixAt(i++,helper.matrix)
  }
  for(const [,x,z,w,d] of blocks)shadow(x,z,w*.81+.42,d*.81+.42)
  for(const [x,z,s] of trees)shadow(x,z,s*1.33,s*1.33)
  scene.add(contacts)
  return feet
}
export function createTown(scene){
  const ocean=new T.Mesh(new T.PlaneGeometry(500,500),new T.ShaderMaterial({
    uniforms:{t:{value:0}},
    vertexShader:`varying vec2 pos;void main(){vec4 v=modelMatrix*vec4(position,1.);pos=v.xz;gl_Position=projectionMatrix*viewMatrix*v;}`,
    fragmentShader:`uniform float t;varying vec2 pos;
      float hash(vec2 v){return fract(sin(dot(v,vec2(17.92,74.69)))*4269.98);}
      void main(){
        vec2 p=pos;
        float h=sin(p.y*.25+cos(p.x*.14))*.45+sin(p.x*.23)*.24;
        vec3 c=mix(vec3(.109,.57,.71),vec3(.25,.843,.814),.56+.48*h);
        vec2 tile=p/vec2(2.78,1.88);
        float seed=hash(floor(tile)),phase=t*.69+seed*51.;
        vec2 q=fract(tile)-.5+vec2(.16*sin(phase),seed*.58-.3);
        float wave=length(q*vec2(1.,6.));
        c+=.52*(1.-smoothstep(.014,.14,wave))*step(.43,seed)*(.5+.42*sin(phase));
        gl_FragColor=vec4(c,1.);
      }`
  }))
  ocean.rotation.x=-Math.PI/2;ocean.position.y=-1.035
  scene.add(ocean)
  buildTerrain(scene)
  const occluders=[]
  function add(obj,leaf,kind){
    const bounds=new T.Box3().setFromObject(obj)
    occluders.push({obj,leaf,bounds,kind})
  }
  for(const b of blocks)add(massing(scene,b),false,b[0])
  for(const p of trees)add(tree(scene,p),true)
  const updateLife=streetLife(scene,new Mass())
  const feet=contactShadows(scene)
  const residents=neighbours(scene,new Mass(),feet)
  const fields=fieldArt(scene,new Mass())
  const restore=restoration(scene,new Mass())
  let lastReward,started
  const ray=new T.Ray(),probe=V(0,0,0)
  const sun=new T.DirectionalLight(0xffefd5,2.25)
  sun.position.set(-28,56,24)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-53,right:53,top:62,bottom:-62,near:.5,far:155})
  const resolution=matchMedia('(pointer:coarse)').matches?1536:3072
  sun.shadow.mapSize.set(resolution,resolution);sun.shadow.bias=-.00026;sun.shadow.normalBias=.026;sun.shadow.radius=3.4
  const bounce=new T.DirectionalLight(0xe0f1ff,.44)
  bounce.position.set(4,5,-2)
  scene.add(sun,bounce,new T.HemisphereLight(0xe0efff,0xffcba7,1.61))
  return function update(player,camera,t,overview,stars,showcase,elapsed){
    const reward=stars?.includes(showcase)?showcase:null
    if(lastReward!==reward){lastReward=reward;started=t}
    const age=elapsed??(reward&&t?t-started:Infinity)
    restore(stars,showcase,age,t)
    fields(stars,showcase,age,t)
    // Hide passers-by in dialogue close-ups while keeping earned lights and gates.
    const closeUp=elapsed===Infinity&&showcase!=='festival'
    residents(player,t,overview||closeUp?null:stars,showcase,age)
    updateLife(t,player,overview)
    ocean.material.uniforms.t.value=t
    feet.position.copy(player).y+=.018
    feet.rotation.x=slope(player.x,player.z)
    camera.getWorldDirection(ray.direction).negate()
    for(const {obj,bounds,leaf,kind} of occluders){
      obj.visible=!(showcase==='academy'&&kind==='shed'&&bounds.min.z>12||
        showcase==='cafe'&&kind==='house'&&bounds.min.z>3&&bounds.min.z<6||
        showcase==='bank'&&kind==='shed'&&bounds.min.z<6)
      if(!obj.visible)continue
      if(leaf)obj.rotation.z=t&&!overview?.026*Math.sin(t*1.55+obj.position.x*.69+obj.position.z*.3):0
      let blocked=false
      if(!overview&&showcase!=='sea'&&bounds.distanceToPoint(player)<13){
        for(const [dx,dy] of [[0,1.48],[0,.39],[.32,.86],[-.32,.86]]){
          ray.origin.copy(player)
          ray.origin.x+=dx;ray.origin.y+=dy
          if(ray.intersectBox(bounds,probe)){blocked=true;break}
        }
      }
      obj.material=blocked?(leaf?ghostTree:ghost):material
    }
  }
}

// A torn ticket with two hinged paper wings. The front stays legible as the camera turns.
export function flyingTicket(scene,{x,z,color,bit}){
  const root=new T.Group(),paper=new T.Group(),m=new Mass()
  root.position.set(x,0,z);root.visible=false;scene.add(root);root.add(paper)
  m.box(0xbc6831,0,0,-.05,.95,1.22,.1)
  m.box(0xfff6d3,0,0,.01,.89,1.16,.07)
  m.box(color,0,.4,.058,.78,.2,.03)
  for(let i=0;i<3;i++)m.box(0x624037,-.09+.04*(i%2),.13-i*.15,.06,.51+i*.06,.046,.028,.01)
  for(let i=-2;i<=2;i++)m.add(new T.BoxGeometry(.13,.13,.07).rotateZ(Math.PI/4),0xfff6d3,i*.17,-.55,.01)
  for(const [r,d,c] of [[.203,.087,0xad5821],[.18,.115,0xffbf24],[.1,.14,0xfff9bc]])
    m.add(new T.CylinderGeometry(r,r,.045,8).rotateX(Math.PI/2),c,.24,-.34,d)
  m.bake(paper)
  const wings=[-1,1].map(side=>{
    for(let i=0;i<3;i++){
      const geo=new T.SphereGeometry(1,10,6).scale(.36-i*.063,.11,.08).rotateZ(side*(.54-i*.24))
      m.add(geo,0xfff9df,side*(.26-i*.048),.13-i*.151,-.06)
    }
    const wing=m.bake(paper)
    wing.position.x=side*.42
    return wing
  })
  const ring=new T.Mesh(new T.RingGeometry(.55,.648,32),new T.MeshBasicMaterial({color:0xffca38}))
  ring.rotation.x=-Math.PI/2;ring.position.y=.15;root.add(ring)
  const hit=new T.Mesh(new T.BoxGeometry(1.75,2.2,1.42),new T.MeshBasicMaterial({visible:false}))
  hit.position.y=1.14;root.add(hit)
  return {hit,root,ring,paper,update(show,t,camera){
    root.visible=show
    if(!show)return
    const phase=t*2.6+bit
    paper.position.y=1.32+.115*Math.sin(phase)
    paper.quaternion.copy(camera.quaternion)
    paper.rotateZ(.115*Math.sin(phase+.5))
    wings[0].rotation.z=-.37*Math.cos(phase*2)
    wings[1].rotation.z=-wings[0].rotation.z
  }}
}
