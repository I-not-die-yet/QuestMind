import * as T from 'three'
import {actor} from '../src/actors.js'
import {createTown} from './model.js'
import {spawn,districts,altitude,slope,nearest} from '../greybox/layout.js'
import {radar} from '../greybox/radar.js'
import {open,route,archiveTrip} from './places.js'
import {adventure} from './quests.js'
import {opening} from './opening.js'
import {edgePoint,routeLength} from './guide.js'

const $=s=>document.querySelector(s)
const {PI,sin,cos,min,max,hypot,abs}=Math
const V=(...args)=>new T.Vector3(...args)
const clamp=(n,a,b)=>max(a,min(b,n))
const turn=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k
async function boot(){
  const field=$('#scene'),renderer=new T.WebGLRenderer({canvas:field,antialias:true,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.2,420)
  scene.background=new T.Color(0x99d4dc)
  const town=createTown(scene)
  const title=opening(scene)
  const bunny=actor('player')
  bunny.scale.setScalar(1.18)
  scene.add(bunny)
  const p=bunny.position
  const baseYaw=.24
  p.set(spawn[0],.11,spawn[1])
  const xy=()=>[p.x,p.z]
  const modal=$('dialog')
  const halo=new T.Mesh(new T.RingGeometry(.652,.738,60),new T.MeshBasicMaterial({color:0xf69025,side:T.DoubleSide}))
  const halo2=new T.Mesh(new T.RingGeometry(.736,.79,60),new T.MeshBasicMaterial({color:0xfffefa,side:T.DoubleSide}))
  halo.add(halo2);scene.add(halo)
  const destination=new T.Mesh(new T.RingGeometry(.46,.595,40),new T.MeshBasicMaterial({color:0x0a908e,side:T.DoubleSide}))
  destination.visible=false;scene.add(destination)
  const dots=new T.InstancedMesh(new T.SphereGeometry(.118,10,8),new T.MeshBasicMaterial({color:0x078484}),300)
  dots.count=0;dots.frustumCulled=false;scene.add(dots)
  const preview=radar($('#mini'))
  const seen=new Set(),markers={}
  const input=new Set(),analog={x:0,z:0,run:false}
  let w,h,zoom=1,yaw=baseYaw,heading=baseYaw,face=baseYaw,span=0,over=false,view=0
  let path=[],goal=null,last=0,clock=0,walkTime=0,flash=0,previous='',nextMini=0,placed=false
  const center=V(0,0,0),aim=V(0,0,0),temp=V()
  const basePitch=.59
  let pitch=basePitch,lane=0,leadUntil=0,revealUntil=0
  const village=V(-17.5,1,9.35)
  const here=$('#location'),routeBox=$('#route'),notice=$('#route span')
  const how=$('#how'),target=$('#target'),pointer=$('#target svg'),label=$('#target span')
  const game=await adventure(scene,go,()=>{stop();input.clear();analog.x=analog.z=0;how.hidden=true},xy,()=>switchView(false),restorePosition)
  function restorePosition(position){
    const [x,z]=position&&open(...position)?position:spawn
    p.set(x,altitude(x,z)+.109,z)
    span=lane=0
  }
  function resize(){
    w=innerWidth;h=innerHeight
    renderer.setPixelRatio(min(devicePixelRatio||1,1.8,Math.sqrt(3400000/(w*h))))
    renderer.setSize(w,h,false);span=0
  }
  addEventListener('resize',resize);resize()
  function switchView(value){
    over=value
    document.body.classList.toggle('overview',over)
    $('#map span').textContent=over?'Back to walk':'Full map'
    $('#map use').setAttribute('href',over?'#i-close':'#i-map')
    $('#map').setAttribute('aria-pressed',String(over))
    if(over){game.dismiss();input.clear();analog.x=analog.z=0;analog.run=false;how.hidden=true}
  }
  function reset(){
    game.leaveMarket();stop();switchView(false);input.clear()
    p.set(spawn[0],.11,spawn[1]);span=0;zoom=1;heading=yaw=face=baseYaw;pitch=basePitch
    setZoom(1);message('Back in Town Square')
  }
  function setZoom(value){
    zoom=clamp(value,.54,1.75)
    $('#in').disabled=zoom>=1.75
    $('#out').disabled=zoom<=.54
  }
  function orient(){heading=0;pitch=basePitch}
  $('#north').onclick=orient
  $('#home').onclick=reset
  $('#map').onclick=()=>switchView(!over)
  $('#radar').onclick=()=>switchView(true)
  $('#cancel').onclick=()=>stop()
  $('#in').onclick=()=>setZoom(zoom*1.19)
  $('#out').onclick=()=>setZoom(zoom/1.19)
  for(const area of districts){
    const pin=document.createElement('div')
    pin.className='pin';pin.dataset.area=area.id
    pin.innerHTML='<button aria-label="Walk to '+area.name+'"><i><svg><use href="#i-check"/></svg></i>'+area.name+'</button>'
    pin.firstChild.onclick=()=>{if(!game.visit(area.id,true))go(area.x,area.z,area)}
    $('#labels').append(pin);markers[area.id]=pin
  }
  function stop(){
    path=[];goal=null;destination.visible=false;dots.count=0;flash=0;leadUntil=0
    routeBox.className=''
  }
  function message(str){
    routeBox.className='visible message';notice.textContent=str;flash=clock+2.1
  }
  function go(x,z,place){
    game.dismiss()
    how.hidden=true
    game.leaveMarket()
    if(!open(x,z)){
      let alternative
      outer:for(let r=.35;r<=2.2;r+=.32)for(let i=0;i<20;i++){
        const a=x+cos(i*PI/10)*r,b=z+sin(i*PI/10)*r
        if(open(a,b)){alternative=[a,b];break outer}
      }
      if(!alternative){if(!over&&!path.length)message('Choose a path or a place name');return}
      ;[x,z]=alternative
    }
    const points=route(xy(),[x,z])
    if(!points.length){stop();switchView(false);message('Choose a reachable path');return}
    stop()
    path=points;goal=place||null
    if(goal?.lead&&!game.calm)leadUntil=clock+1.65
    switchView(false)
    routeBox.className='visible'
    destination.visible=true
    destination.position.set(x,altitude(x,z)+.145,z)
    destination.rotation.x=-PI/2+slope(x,z)
  }
  const drawingMatrix=new T.Matrix4()
  function drawPath(points,gold){
    let [a,b]=xy(),count=0,total=0,next=.96
    const stride=gold?.86:.69
    dots.material.color.setHex(gold?0xffbe19:0x078484)
    for(const [x,z] of points){
      const dx=x-a,dz=z-b,d=hypot(dx,dz)
      while(next<d&&count<300){
        const u=a+dx*next/d,v=b+dz*next/d
        dots.setMatrixAt(count++,drawingMatrix.makeTranslation(u,altitude(u,v)+.185,v))
        next+=stride
      }
      next-=d;total+=d;a=x;b=z
    }
    if(gold&&!path.length&&clock<revealUntil)count=min(count,1+Math.floor((1+clock-revealUntil)*24))
    dots.count=count;dots.instanceMatrix.needsUpdate=true
    if(!path.length)return
    const desc=(goal?.name||'Walking')+'  ·  '+Math.ceil(total)+' m'
    if(notice.textContent!==desc)notice.textContent=desc
  }
  // Hit-test the actual stepped terrain, including the slope above the canal.
  const ray=new T.Raycaster(),floor=new T.Plane(V(0,1,0),0)
  function clickGround(event){
    if(abs(view-(over?1:0))>.08)return
    ray.setFromCamera({x:event.clientX/w*2-1,y:1-event.clientY/h*2},camera)
    if(!over&&game.pick(ray))return
    for(let i=0;i<7;i++){
      if(!ray.ray.intersectPlane(floor,temp))return
      floor.constant=-altitude(temp.x,temp.z)
    }
    go(temp.x,temp.z)
  }
  field.oncontextmenu=e=>e.preventDefault()
  field.onwheel=e=>{
    e.preventDefault()
    if(!game.menu&&!over&&!game.shopping)setZoom(zoom*Math.exp(-clamp(e.deltaY,-140,140)*.00165))
  }
  const pointers=new Map()
  const pinch=()=>{const [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y)}
  field.onpointerdown=e=>{
    if(game.menu||e.button===1)return
    field.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false})
    if(pointers.size>=2)for(const pt of pointers.values())pt.moved=true
  }
  field.onpointermove=e=>{
    const pt=pointers.get(e.pointerId)
    if(!pt)return
    const before=pointers.size===2?pinch():0
    const dx=e.clientX-pt.x,dy=e.clientY-pt.y
    pt.x=e.clientX;pt.y=e.clientY
    pt.moved||=hypot(pt.x-pt.startX,pt.y-pt.startY)>5
    if(!pt.moved||over||game.shopping)return
    if(before){setZoom(zoom*pinch()/before);return}
    heading-=dx*.008
    pitch=clamp(pitch+dy*.004,.43,1.19)
  }
  field.onpointerup=e=>{
    const pt=pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if(!game.menu&&pt&&!pt.moved&&e.button===0)clickGround(e)
  }
  field.onlostpointercapture=e=>pointers.delete(e.pointerId)
  const stick=$('#stick')
  function steer(e){
    if(!stick.hasPointerCapture(e.pointerId))return
    const box=stick.getBoundingClientRect(),dx=e.clientX-box.left-box.width/2,dz=e.clientY-box.top-box.height/2
    const r=hypot(dx,dz),scale=1/max(r,31)
    analog.x=r>5?dx*scale:0;analog.z=r>5?dz*scale:0;analog.run=r>38
    stick.classList.toggle('run',analog.run)
    stick.firstChild.style.transform='translate('+analog.x*29+'px,'+analog.z*29+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stop();steer(e)}
  stick.onpointermove=steer
  stick.onlostpointercapture=()=>{analog.x=analog.z=0;analog.run=false;stick.classList.remove('run');stick.firstChild.style.transform=''}
  const movement=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']
  window.addEventListener('keydown',e=>{
    if(game.menu||modal.open||e.metaKey||e.altKey||e.ctrlKey)return
    const k=e.key.toLowerCase()
    if(movement.includes(k)){
      e.preventDefault();game.leaveMarket();if(over)switchView(false);stop();input.add(k);return
    }
    if(['shift','q','e'].includes(k)){input.add(k);return}
    if(e.repeat)return
    if(k==='f'&&!over)game.act()
    if(k==='m')switchView(!over)
    if(k==='n'&&!over)game.journal()
    if(k==='escape'){if(over)switchView(false);else{game.leaveMarket();stop()}}
    if(k==='h')reset()
    if(k==='r')orient()
    if(k==='+'||k==='=')setZoom(zoom*1.19)
    if(k==='-')setZoom(zoom/1.19)
  })
  window.addEventListener('keyup',e=>input.delete(e.key.toLowerCase()))
  window.addEventListener('blur',()=>{input.clear();pointers.clear();analog.x=analog.z=0})
  const key=(a,b)=>Number(input.has(a)||input.has(b))
  function move(dt){
    if(over||modal.open)return 0
    heading+=dt*1.8*(key('q')-key('e'))
    const start=xy(),x=key('d','arrowright')-key('a','arrowleft')+analog.x,z=key('s','arrowdown')-key('w','arrowup')+analog.z
    const run=input.has('shift')||analog.run
    if(x||z){
      if(path.length)stop()
      const scale=dt*(run?8.45:4.51)/max(1,hypot(x,z))
      const dx=(x*cos(yaw)+z*sin(yaw))*scale,dz=(-x*sin(yaw)+z*cos(yaw))*scale
      const slices=Math.ceil(hypot(dx,dz)/.093)
      for(let i=0;i<slices;i++){
        if(open(p.x+dx/slices,p.z))p.x+=dx/slices
        if(open(p.x,p.z+dz/slices))p.z+=dz/slices
      }
    }else if(path.length){
      let step=(run?8.45:6.4)*dt
      while(path.length&&step>0){
        const [a,b]=path[0],r=hypot(p.x-a,p.z-b)
        if(step>=r){p.x=a;p.z=b;step-=r;path.shift()}
        else{p.x+=(a-p.x)*step/r;p.z+=(b-p.z)*step/r;step=0}
      }
      if(!path.length){const arrived=goal;stop();arrived?.arrive?.()}
    }
    const d=hypot(p.x-start[0],p.z-start[1])
    if(d>.00001)face=Math.atan2(p.x-start[0],p.z-start[1])
    return d
  }
  function project(x,y,z){
    temp.set(x,y,z).project(camera)
    return [(temp.x+1)*.5*w,(1-temp.y)*.5*h]
  }
  const compact=matchMedia('(max-width:720px),(pointer:coarse)')
  let tracked,anchor,trail=[],distance
  function guidance(){
    const g=game.guide
    dots.count=0
    if(over||modal.open){target.hidden=true;return}
    if(path.length)drawPath(path,!!goal?.arrive)
    if(!g||g.shopping){target.hidden=true;return}
    const automatic=!!goal?.arrive
    if(g!==tracked){
      tracked=g;anchor=null;distance=$('#distance')
    }
    // A closed ABC quiz leaves a resume button with no walking distance.
    if(!distance){target.hidden=true;return}
    if(!automatic&&(!anchor||hypot(p.x-anchor[0],p.z-anchor[1])>.65)){
      anchor=xy();trail=route(anchor,[g.x,g.z])
    }
    // Use the walkable approach, especially across the canal and around stalls.
    const points=automatic?path:trail
    const metres=points.length?routeLength(xy(),points):hypot(g.x-p.x,g.z-p.z)
    const near=metres<=(g.hunt?5.8:2.35),value=Math.ceil(metres)+' m'
    const suffix=near?(g.hunt?' · Search here':' · Nearby'):' · '+value
    if(distance.textContent!==suffix)distance.textContent=suffix
    if(automatic)anchor=null
    if(automatic||g.hunt&&near){target.hidden=true;return}
    if(!near&&!path.length&&game.trail)drawPath(trail,true)
    const [x,z]=g.at||[g.x,g.z]
    const point=project(x,altitude(x,z)+(g.npc?2.4:1.85),z)
    const [u,v]=point,touch=compact.matches
    const margin=near?96:30
    const off=u<margin||u>w-margin||v<50||v>h-110||
      (v<148&&(u<255||u>w-155))||(touch&&v>h-217&&(u<115||u>w-75))
    let left=u,top=v,css=near?'near':'pinpoint',text=near?g.prompt:'!'
    if(off){
      const edge=edgePoint(project(p.x,p.y+1,p.z),point,w,h,touch)
      left=edge.left;top=edge.top;css='edge';text=value
      pointer.style.transform='rotate('+(edge.angle+PI/2)+'rad)'
    }
    if(label.textContent!==text)label.textContent=text
    if(target.className!==css)target.className=css
    const action=near?g.prompt:'Follow quest to '+g.place
    if(target.getAttribute('aria-label')!==action)target.setAttribute('aria-label',action)
    target.style.left=Math.round(left)+'px';target.style.top=Math.round(top)+'px'
    target.hidden=false
  }
  function updatePins(){
    const {area,distance}=nearest(p.x,p.z)
    if(distance<3.12&&!seen.has(area.id)){
      seen.add(area.id)
      markers[area.id].classList.add('visited')
      $('#count').textContent=seen.size+' / '+districts.length+' explored'
      if(seen.size===districts.length&&!path.length)message('All 12 places explored')
    }
    const name=over?'Little Harbour':area.name
    if(name!==previous){here.textContent=name;previous=name}
    if(!over)return
    const [u,v]=project(p.x,p.y+.3,p.z)
    $('#you').style.transform='translate('+Math.round(u)+'px,'+Math.round(v)+'px)'
    for(const district of districts){
      const {id,x,z}=district,el=markers[id]
      const [a,b]=project(x,altitude(x,z)+.4,z)
      let left=a,top=b-12
      if(abs(x)>14){
        // Offset the outer pins a little on short viewports to keep all targets usable.
        const gap=w<=720?min(w*.3,98):h<=550?96:120
        left=w/2+Math.sign(x)*max(gap,abs(a-w/2))
      }
      if(id==='market')top+=clamp(61-h/span*8.1,0,18)
      if(id==='island'&&area!==district)top+=10
      if(id==='harbour'&&area!==district)top+=5
      if(id==='forest'&&area!==district)top+=10
      if(id==='bridge'&&h<560)top-=9
      const margin=el.firstChild.offsetWidth*.5
      left=clamp(left,margin+6,w-margin-6)
      el.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)'
      el.classList.toggle('here',area===district)
      el.classList.toggle('chosen',goal===district)
      el.classList.toggle('objective',game.guide?.area===id)
    }
  }
  // Hold a clear view of the restored shop beside (or above) the result.
  // Keep the player's camera settings intact when the card is dismissed.
  const scenes={archive:[3.56,1.58,37.12,9.8],forest:[0,4.36,-39.45,12.1],academy:[18,1.5,10.5,10.25],cafe:[-18.3,2.57,-.5,12.1],market:[0,1.8,11.2,15.6],bank:[18.45,2.6,-1.04,11.4]}
  for(const mode of ['match','restore']){
    const trip=archiveTrip(mode),[x,z]=trip.trail.at(-1).at
    scenes[trip.scene]=[x,altitude(x,z)+1.23,z,6.4]
  }
  function positionCamera(dt,showcase){
    if(showcase){
      const [x,y,z,width]=scenes[showcase],side=w>=850
      const reserve=side?min(448,w*.4)+32:0
      const closeUp=showcase==='catalogue'||showcase==='press'
      const minHeight=closeUp?(side?6:13):showcase==='cafe'?(side?14.7:31):(side?11:25)
      const height=max(width*h/(w-reserve),minHeight)
      camera.top=height/2;camera.bottom=-height/2;camera.left=-height*w/(2*h);camera.right=-camera.left
      camera.position.set(x+4,y+(showcase==='market'?148:109),z+121)
      camera.lookAt(x,y,z)
      const fieldScene=closeUp||['forest','academy','archive'].includes(showcase)
      camera.setViewOffset(w,h,reserve/2,side?0:h*(fieldScene?.215:.275),w,h)
      camera.updateMatrixWorld()
      return
    }
    if(camera.view?.enabled)camera.clearViewOffset()
    const k=game.calm||!span?1:1-Math.exp(-dt*11)
    view+=((over?1:0)-view)*k
    if(view<.0005)view=0
    if(view>.9995)view=1
    yaw=turn(yaw,heading,k)
    const shop=game.shopping&&!over
    // Lift above the cottages as we enter the lane. Leave the player's camera
    // controls live and ease back to their own view when they leave the area.
    const nearby=game.collecting?clamp((10-hypot(p.x-village.x,p.z-village.z))/4,0,1):0
    lane+=(nearby-lane)*k
    const angle=shop?0:turn(yaw,0,view),tilt=shop?.9:clamp(pitch+.42*lane,.43,1.3)*(1-view)+1.15*view
    const aspect=w/h,walkSpan=max(12.8,min(21,15/aspect))
    const lead=goal&&leadUntil>clock&&!over?sin(PI*(leadUntil-clock)/1.65):0
    const normal=shop?max(14.5,16/aspect):(walkSpan+lane*(max(13,13.6/aspect)-walkSpan))/zoom+lead*2.4
    const wide=max(102,70/aspect)
    span+=((normal*(1-view)+wide*view)-span)*k
    if(shop)aim.set(0,1.9,11.88)
    else aim.set(p.x,p.y+2.04,p.z-1.05).lerp(village,.82*lane/min(1.75,max(1,zoom))).lerp(V(0,1,0),view)
    if(lead)aim.lerp(temp.set(goal.x,aim.y,goal.z),.13*lead)
    center.lerp(aim,k)
    camera.top=span/2;camera.bottom=-span/2;camera.left=-span*aspect/2;camera.right=span*aspect/2
    camera.position.set(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)).multiplyScalar(155).add(center)
    camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld()
    $('#north svg').style.transform='rotate('+-yaw+'rad)'
  }
  document.addEventListener('visibilitychange',()=>{last=performance.now()})
  function frame(ms){
    requestAnimationFrame(frame)
    if(document.hidden||ms-last<14)return
    const elapsed=min(.5,(ms-last)/1000),dt=min(.105,elapsed)
    last=ms
    // The focus sheet keeps the last frame. Redraw after a screen resize.
    if(span&&modal.open&&modal.classList.contains('study'))return
    clock+=dt
    if(game.advance(elapsed)){
      revealUntil=clock+1
      face=bunny.rotation.y=Math.atan2(game.guide.x-p.x,game.guide.z-p.z)
    }
    const speaker=modal.open&&modal.dataset.speaker
    bunny.visible=halo.visible=!game.menu&&!speaker
    if(speaker){
      game.hideCast()
      title.focus(renderer,town,w,h,game.calm?0:clock,speaker,game.scenery,modal,game.film)
      return
    }
    title.leave()
    if(game.menu){
      title.render(renderer,town,w,h,game.calm?0:clock)
      if(!placed){placed=true;document.body.classList.add('ready')}
      return
    }
    const d=move(dt)
    if(d){how.hidden=true;game.dismiss()}
    p.y=altitude(p.x,p.z)+.109
    halo.position.copy(p)
    halo.rotation.x=-PI/2+slope(p.x,p.z)
    bunny.rotation.y=turn(bunny.rotation.y,face,min(1,dt*17))
    walkTime+=d/4.4
    bunny.userData.tick(d>.001?walkTime:game.calm?0:clock,d>.001,false)
    const showcase=modal.open?modal.dataset.scene:undefined
    positionCamera(dt,showcase)
    if(flash&&clock>=flash){flash=0;routeBox.className=''}
    updatePins()
    game.frame(project,over,game.calm?0:clock,camera,d)
    guidance()
    if(!over&&ms>nextMini){preview(p.x,p.z,bunny.rotation.y,yaw,path,seen,game.guide);nextMini=ms+70}
    town(p,camera,game.calm?0:clock,over,game.scenery,showcase)
    renderer.render(scene,camera)
  }
  frame(performance.now()+15)
}
boot().catch(error=>{
  $('#loading').textContent='Little Harbour needs WebGL 2. Try opening the file in a desktop browser with hardware acceleration enabled.'
  console.error(error)
})
