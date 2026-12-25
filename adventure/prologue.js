import * as T from 'three'
import {flyingTicket} from './model.js'
import {altitude} from '../greybox/layout.js'
import {trailFor} from './places.js'
import {ease} from './story.js'
import {scraps} from './scraps.js'

const {sin,cos,atan,max,PI}=Math
const mix=T.MathUtils.lerp

// A numbered seal on each of the same three winged slips found in the village.
// These are stage props, separate from the playable receipt and its hit targets.
function slip(group,item,index){
  const ticket=flyingTicket(group,item)
  ticket.ring.visible=false
  const stamp=document.createElement('canvas')
  stamp.width=stamp.height=128
  const pen=stamp.getContext('2d')
  pen.fillStyle='#174151';pen.font='900 108px system-ui';pen.textAlign='center'
  pen.fillText(index+1,64,105)
  const map=new T.CanvasTexture(stamp)
  map.colorSpace=T.SRGBColorSpace
  const number=new T.Mesh(new T.PlaneGeometry(.64,.58),new T.MeshBasicMaterial({map,transparent:true}))
  number.position.set(-.056,-.043,.119)
  ticket.paper.add(number)
  const panel=new T.Mesh(new T.PlaneGeometry(.78,.48),new T.MeshBasicMaterial({color:0xfff6d3}))
  panel.position.set(-.02,-.04,.105)
  ticket.paper.add(panel)
  return ticket
}

export function prologue(cast,scout,guests,shade,pose){
  const props=new T.Group(),camera=new T.PerspectiveCamera(40,1,.09,310)
  const fog=new T.Fog(0xb6e4ed,8,48),aim=new T.Vector3(),subject=new T.Vector3()
  const tickets=scraps.map((item,i)=>slip(props,item,i))
  cast.add(props);props.visible=false
  function flutter(i,t,x,y,z,size,roll){
    const piece=tickets[i]
    piece.update(true,t,camera)
    piece.root.position.set(x,y-size*1.32,z)
    piece.root.scale.setScalar(size)
    piece.paper.rotateZ(roll)
  }
  return function render(renderer,scene,town,w,h,t,{beat:{key,age:a},id,mode}){
    const aspect=w/h,portrait=aspect<.85
    function frame(x,y,z,tx,ty,tz,span,width){
      camera.position.set(x,y,z);aim.set(tx,ty,tz)
      camera.aspect=aspect
      camera.fov=2*atan(max(span,width/aspect)/(2*aim.distanceTo(camera.position)))*180/PI
      camera.lookAt(aim);camera.updateProjectionMatrix()
    }
    props.visible=true;scout.visible=shade.visible=false
    tickets.forEach(piece=>piece.root.visible=false)
    subject.set(0,-4,0)
    fog.near=7;fog.far=39
    if(key==='sea'){
      // Cross the pier, keeping the bridge on the horizon and the lighthouse in view.
      const u=a/3.35
      fog.near=29;fog.far=86
      frame(-12+14*u,17-6*u,45-21*u,0,1.4,17-17*u,26-10*u,17-6*u)
    }else if(key==='square'){
      const u=a/2.9,k=portrait?.8:1
      frame(1.05-1.76*u,3.35-.98*u,10.8-1.86*u,0,1.86,2.8,5.7-1.65*u,4.35)
      for(let i=0;i<3;i++){
        const f=ease(a,.86+i*.24,2.13+i*.24)
        const x=(i-1)*1.57*k+.058*sin(a*3+i)
        flutter(i,t,x+f*(3.45+i*.72),2.29+.23*(i%2)+1.32*f+.35*sin(f*PI),3.2+f*2.3,
          (.87+.15*sin(PI*f))*k,(1-i)*.14-f*1.33)
      }
    }else if(key==='shop'){
      const [x,z]=trailFor({id,mode})[0].at,guest=guests[id]
      const u=ease(a,0,3.5),market=id==='market'
      const dir=market?-1:1,dx=dir*(.52-u*.93)
      const sx=x-(market?.88:0),sz=z+(market?.36:1.31)
      const level=altitude(sx,sz)
      subject.set(sx,level+.11,sz)
      frame(sx+dx,level+3.3-1.7*u,sz+6.96-3.46*u,sx+.24*(1-u),level+1.37-u*.64,sz,5.23-1.98*u,3.36-1.27*u)
      pose(guest,sx,sz,.14-.48*ease(a,1.1,2.8),1.34)
      guest.userData.tick(t,false,false,a)
      if(id==='cafe'){
        for(let i=0;i<3;i++){
          const f=ease(a,.23+i*.37,2.32+i*.46)
          if(f>0&&f<1)flutter(i,t,sx+1.11-3.3*f,1.11+1.35*sin(f*PI)+.83*f,sz+.7+1.53*f,.49*ease(f,0,.18),.28-f*.9)
        }
      }
    }else{
      const lead=trailFor({id,mode})[0]
      const turn=ease(a,1.67,2.7),pull=ease(a,1.94,4)
      const angle=Math.atan2(lead.x,lead.z-4.2)
      const size=mix(1.32,1.18,pull)
      pose(scout,0,4.2,mix(.05,angle,turn),size)
      scout.userData.tick(t,false,false,null,false,ease(a,.08,.67)-ease(a,1.39,1.93))
      subject.copy(scout.position)
      // Widen into the same azimuth, elevation and framing as the walking camera.
      const span=mix(3.32-.31*ease(a,0,1.85),max(12.8,Math.min(21,15/aspect)),pull)
      const d=3.65+9*pull+142*pull**6,tilt=.105+.485*pull,yaw=-.17+.41*pull
      const y=mix(.94,2.149,pull),z=4.2-1.05*pull
      fog.near=7+165*pull**5;fog.far=39+196*pull**5
      frame(d*sin(yaw)*cos(tilt),y+d*sin(tilt),z+d*cos(yaw)*cos(tilt),0,y,z,span,1.85)
    }
    scene.fog=fog
    town(subject,camera,t,false,undefined,key==='shop'?id:key,a)
    renderer.render(scene,camera)
    props.visible=false;scout.visible=true
  }
}
