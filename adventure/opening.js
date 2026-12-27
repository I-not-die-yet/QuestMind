import {altitude} from '../greybox/layout.js'
import * as T from 'three'
import {lunchTray} from './model.js'
import {actor} from '../src/actors.js'
import {prologue} from './prologue.js'
import {archiveTrip} from './places.js'
import {ease as smooth} from './story.js'

// One short shower behind the group, leaving faces and buttons clear.
function confetti(group){
  const pieces=new T.InstancedMesh(new T.BoxGeometry(.086,.143,.018),
    new T.MeshBasicMaterial(),48)
  const pose=new T.Object3D(),colors=[0xf04e50,0xffba22,0xffed89,0x008e90,0xff8e7a]
  for(let i=0;i<pieces.count;i++)pieces.setColorAt(i,new T.Color(colors[i%colors.length]))
  pieces.frustumCulled=false
  group.add(pieces)
  return (age,bankX=0,bankZ=0)=>{
    pieces.visible=age>=0&&age<2.75
    if(!pieces.visible)return
    for(let i=0;i<pieces.count;i++){
      const u=(age-(i%7)*.053)/(1.94+.42*Math.sin(i*2.6))
      const side=i%2?1:-1
      const size=u<=0||u>=1?0:1-smooth(u,.72,1)
      if(bankX){
        pose.position.set(bankX+side*(1.72-.58*Math.sin(i*13)*u),.12+(8.4+3.6*Math.cos(i*4.2))*u*(1-u),bankZ+.3*Math.sin(i*5))
      }else pose.position.set(side*(4.6-u*(3.3+3*Math.cos(i*7.36))),.88+(9.4+4*Math.cos(i*4.2))*u*(1-u),2.92+.23*Math.sin(i*5))
      pose.rotation.set(u*12+i,u*7,i+side*u*9)
      pose.scale.setScalar(size);pose.updateMatrix()
      pieces.setMatrixAt(i,pose.matrix)
    }
    pieces.instanceMatrix.needsUpdate=true
  }
}

// Frame the square independently of the saved player and the exploration camera.
export function opening(scene){
  const cast=new T.Group(),camera=new T.PerspectiveCamera(38,1,.12,115)
  const fog=new T.Fog(0xb8e5ec,6,38)
  const scout=actor('player'),milo=actor('cafe')
  const tray=lunchTray(cast)
  tray.visible=false
  const shade=new T.Mesh(new T.CircleGeometry(.6,40),new T.MeshBasicMaterial({color:0x4a2920,transparent:true,opacity:.21}))
  shade.rotation.x=-Math.PI/2
  cast.add(scout,milo,shade);scene.add(cast)
  const guests={cafe:milo,market:actor('market'),bank:actor('bank'),forest:actor('forest'),academy:actor('academy'),archive:actor('archive')}
  cast.add(guests.market,guests.bank,guests.forest,guests.academy,guests.archive)
  const positions={archive:[-1.22,21.64],forest:[0,-37.35],academy:[-18,-19.44],brief:[0,4.2],cafe:[-18.3,1.28],market:[0,13.8],bank:[18.4,1.29],festival:[0,4.2]}
  let previous,begin=0
  function pose(person,x,z,angle,size){
    person.visible=true
    person.position.set(x,altitude(x,z)+.11,z);person.rotation.y=angle;person.scale.setScalar(size)
  }
  const play=prologue(cast,scout,guests,shade,pose),shower=confetti(cast)
  return {
    // Cut to a two-shot. This cast never changes navigation or the saved walk position.
    focus(renderer,town,w,h,t,key,stars,dialog,film){
      const counter=key==='cafe'?dialog.querySelector('.counter-body'):null
      const device=counter||(['bank','market'].includes(key)?dialog.querySelector('.bank-body'):null)
      const mood=device?.dataset.mood,served=counter?.dataset.stage==='paid'
      const verified=device?.dataset.stage==='won',success=served||verified
      const reply=!!dialog.dataset.reply,cut=key+(reply?'-reply':'')+(device?device.dataset.stage+mood:'')
      if(previous!==cut){begin=t;previous=cut}
      const a=t?Math.max(0,t-begin):0
      const intro=key==='brief',party=key==='festival',solo=intro||party
      const bridge=key==='archive'&&archiveTrip(dialog.dataset.trip).areas[0]==='bridge'
      const [x,z]=bridge?[.61,-13.32]:positions[key],partner=guests[key]
      tray.visible=served
      if(served){
        const u=t?smooth(a,.72,1.46):1
        tray.position.set(x+.54-1.09*u,altitude(x,z)+.71+.16*4*u*(1-u),z+.49)
        tray.scale.setScalar(t?smooth(a,.49,.76):1)
      }
      if(verified&&t)shower(a-.1,x,z)
      else shower(party&&t?a-3.35:-1)
      for(const guest of Object.values(guests))guest.visible=false
      cast.visible=true;scene.fog=fog
      if(film){
        play(renderer,scene,town,w,h,t,film)
        cast.visible=false;scene.fog=null
        return
      }
      const ease=t&&!reply&&!device?Math.exp(-a*3.7):0
      pose(scout,solo?x:x-.84,z,solo?.15:.61-.36*ease,1.26)
      const asking=reply&&a<1.1
      scout.userData.tick(t,false,party||(success&&a<1.05),(intro||asking)&&t?a:null,!solo&&!asking&&!!t,0,served?(t?smooth(a,.82,1.41):1):0)
      shade.visible=!solo
      if(partner){
        pose(partner,x+.82,z-.05,-.46+.59*ease,1.34)
        shade.position.copy(partner.position).y+=.015
        const cheer=mood==='good'&&a<(success?1.35:.55)
        partner.userData.tick(t,false,cheer,t&&!asking&&!cheer?a-(reply?1.1:0):null,asking&&!!t)
        if(success&&t&&a<.55)partner.position.y+=.29*4*(a/.55)*(1-a/.55)
        if(mood==='oops'&&t&&a<.75)partner.rotation.y+=.14*Math.sin(16*a)*Math.sin(Math.PI*a/.75)
      }else if(party){
        const line=[[-1.52,.28],[1.51,-.3],[2.84,-.46]]
        ;[milo,guests.market,guests.bank].forEach((npc,i)=>{
          pose(npc,x+line[i][0],z-.25-.22*i,line[i][1],1.18)
          npc.userData.tick(t?t+i*.37:0,false,true)
        })
      }
      const side=device?w>=850||(w>=620&&h<=450):w>=850||w/h>1.42
      const space=side?w-dialog.offsetWidth-w*(device ? .025 : .04):w
      const height=side?h:Math.max(100,h-dialog.offsetHeight-28)
      if(party&&t&&a<3.35){
        // Festival postcard. The notebook and both buttons stay usable throughout.
        cast.visible=false
        const u=smooth(a,0,3.35),distance=14.6-6.48*u
        const span=Math.max((16.4-9.14*u)*h/space,(10.45-5.76*u)*h/height)
        camera.fov=2*Math.atan(span/(2*distance))*180/Math.PI
        camera.setViewOffset(w,h,(w-space)/2,(h-height)/2,w,h)
        camera.position.set(16.7+1.3*u,8.8-5.37*u,-21.63+distance)
        camera.lookAt(18,5.23-2.39*u,-21.63)
        town(scout.position,camera,t,false,stars,'gate',a)
        renderer.render(scene,camera);scene.fog=null
        return
      }
      const span=Math.max((party?9.22:solo?3.36:4.36)*h/space,(party?3.9:2.99)*h/height)
      const distance=4.37+ease*.74
      camera.fov=2*Math.atan(span/8.74)*180/Math.PI
      camera.setViewOffset(w,h,(w-space)/2,(h-height)/2,w,h)
      // A short arc moves the eye from the path to Fern. Finish before the reply.
      const approach=key==='forest'&&t&&!reply?1-smooth(a,0,2.25):0
      const arc=-.33*approach
      camera.position.set(x+(solo?.23:0)+Math.sin(arc)*distance,altitude(x,z)+1.68+.85*approach,z+Math.cos(arc)*distance)
      camera.lookAt(x+(party?.14:0),altitude(x,z)+1.22,z)
      // The first award is saved on stamping. Keep the bulbs dark until the switch is pressed.
      const pending=verified&&device.dataset.repeat==='false'
      town(scout.position,camera,t,false,pending?stars.filter(id=>id!==key):stars,key,Infinity)
      renderer.render(scene,camera)
      cast.visible=false;scene.fog=null
    },
    leave(){previous=null},
    render(renderer,town,w,h,t){
      tray.visible=false
      cast.visible=true;scene.fog=fog
      shower(-1)
      guests.forest.visible=guests.academy.visible=guests.market.visible=guests.bank.visible=false
      pose(scout,-.72,4.2,.26,1.25);pose(milo,.78,4,-.23,1.28)
      shade.visible=true;shade.position.copy(milo.position).y+=.015
      const portrait=w/h<.97
      const minimum=2*Math.atan((portrait?.235:.55)*h/w)*180/Math.PI
      camera.fov=Math.max(portrait?48:38,minimum)
      camera.setViewOffset(w,h,portrait?0:-.224*w,portrait?.026*h:0,w,h)
      camera.position.set(.085*Math.sin(t*.35),1.82,portrait?10.85:9.53)
      camera.lookAt(0,1.2,4.2)
      scout.userData.tick(t);milo.userData.tick(t+1.31)
      town(scout.position,camera,t,false)
      renderer.render(scene,camera)
      cast.visible=false;scene.fog=null
    }
  }
}
