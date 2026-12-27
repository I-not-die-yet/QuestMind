import {districts} from '../greybox/layout.js'
import {renderEffect,surface} from './effects.js'

// Radius in metres and gain matched to the three recordings' RMS levels.
const zones={harbour:[11,.65],forest:[14,.92],cafe:[9,1.65]}
const locations=districts.filter(d=>Object.hasOwn(zones,d.id))
export function nearby(x,z){
  for(const place of locations){
    const [radius,level]=zones[place.id]
    const distance=Math.hypot(x-place.x,z-place.z)
    if(distance<radius)return {id:place.id,level:level*Math.min(1,(radius-distance)/(radius-2))}
  }
  return null
}

// Blend the start into the tail once, then let the audio clock repeat from
// the first unblended sample. No timers or extra sources at loop boundaries.
export function prepareLoop(buffer,track){
  const rate=buffer.sampleRate
  const start=track==='town'?Math.round(.08*rate):0
  const end=buffer.length-Math.round((track==='town' ? .22 : .01)*rate)
  const overlap=Math.round((track==='town' ? 2.4 : track==='study' ? .12 : .6)*rate)
  for(let c=0;c<buffer.numberOfChannels;c++){
    const samples=buffer.getChannelData(c)
    for(let i=0;i<overlap;i++){
      const angle=i/(overlap-1)*Math.PI/2,index=end-overlap+i
      samples[index]=samples[index]*Math.cos(angle)+samples[start+i]*Math.sin(angle)
    }
  }
  return {start:start/rate,loopStart:(start+overlap)/rate,loopEnd:end/rate}
}

export function musicScene(dialog){
  if(!dialog.open)return 'town'
  if(dialog.dataset.speaker==='festival')return 'festival'
  if(dialog.matches('.study,.focus-game,.bank-machine,.counter,[data-abc]'))return 'study'
  if(dialog.matches('.notebook,.desk'))return 'reading'
  return dialog.dataset.speaker||dialog.querySelector('.heading .face')?'dialogue':'town'
}

export function playhead(loop,seconds){
  return seconds<loop.loopEnd?seconds:loop.loopStart+(seconds-loop.loopEnd)%(loop.loopEnd-loop.loopStart)
}

export function volume(prefs,id){
  const value=prefs[id+'Volume']
  return Number.isFinite(value)?Math.max(0,Math.min(value,100)):75
}

export function soundtrack(dialog,enabled,prefs){
  const cache=new Map()
  const offsets=new Map(),sounds=new Map()
  let effects,environment,cinematic
  let context,master,current,requested,scene=musicScene(dialog),celebrated=false
  async function decode(track){
    const data=atob(document.getElementById('music-'+track).textContent)
    const bytes=new Uint8Array(data.length)
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
    const buffer=await context.decodeAudioData(bytes.buffer)
    return {buffer,loop:track==='festival'?null:prepareLoop(buffer,track)}
  }
  function fade(param,value,seconds){
    const now=context.currentTime
    const valueNow=param.value
    param.cancelScheduledValues(now)
    param.setValueAtTime(valueNow,now)
    param.linearRampToValueAtTime(value,now+seconds)
  }
  function stopTrack(seconds){
    if(!current)return
    const {source,gain,loop,started,offset,track}=current
    if(loop)offsets.set(track,playhead(loop,offset+context.currentTime-started))
    fade(gain.gain,0,seconds)
    source.stop(context.currentTime+seconds+.01)
    current=null
  }
  function levels(){
    if(!context)return
    fade(environment.gain,prefs.ambient===false?0:volume(prefs,'ambient')/75,.06)
    fade(effects.gain,prefs.interfaceSound===false?0:volume(prefs,'interfaceSound')/75,.04)
    mix()
  }
  async function mix(){
    if(!context)return
    const level=scene==='study' ? .35 : ['dialogue','reading'].includes(scene) ? .6 : 1
    fade(master.gain,enabled ? .18*level*volume(prefs,'music')/75 : 0,enabled ? .35 : .08)
    const track=scene==='study'?'study':scene==='festival'&&!celebrated?'festival':'town'
    requested=enabled?track:null
    if(!enabled)return stopTrack(.08)
    if(current?.track===track)return
    if(!cache.has(track))cache.set(track,decode(track))
    try{
      const {buffer,loop}=await cache.get(track)
      if(requested!==track||current?.track===track)return
      const source=context.createBufferSource(),gain=context.createGain()
      source.buffer=buffer
      if(loop)Object.assign(source,{loop:true,loopStart:loop.loopStart,loopEnd:loop.loopEnd})
      source.connect(gain).connect(master)
      gain.gain.value=0
      const offset=offsets.get(track)??loop?.start??0,started=context.currentTime
      source.start(started,offset)
      fade(gain.gain,1,.4)
      stopTrack(.4)
      current={track,source,gain,loop,started,offset}
      source.onended=()=>{
        gain.disconnect()
        if(current?.source!==source)return
        current=null
        if(scene==='festival')celebrated=true
        mix()
      }
    }catch{cache.delete(track)} // Audio failures must not block gameplay.
  }
  let ambient,lastUpdate=-1,stride=0
  function silenceZone(){
    if(ambient?.source){
      ambient.gain.gain.setTargetAtTime(0,context.currentTime,.12)
      ambient.source.stop(context.currentTime+.9)
    }
    ambient=null
  }
  function update(x,z,quiet,distance){
    if(!quiet&&!dialog.open&&distance>0&&distance<1.1){
      stride+=distance
      if(stride>=1.58){stride-=1.58;play(surface(x,z),0,.92+Math.random()*.16)}
    }else stride=0
    if(!context||context.state!=='running'||context.currentTime-lastUpdate<.08)return
    lastUpdate=context.currentTime
    const zone=!quiet&&!dialog.open&&prefs.ambient!==false?nearby(x,z):null
    if(ambient&&ambient.id!==zone?.id)silenceZone()
    if(!zone)return
    if(ambient){
      if(ambient.level!==zone.level){
        ambient.level=zone.level
        ambient.gain?.gain.setTargetAtTime(zone.level,lastUpdate,.15)
      }
      return
    }
    ambient=zone
    if(!cache.has(zone.id))cache.set(zone.id,decode(zone.id))
    cache.get(zone.id).then(({buffer,loop})=>{
      if(ambient!==zone)return
      if(dialog.open||prefs.ambient===false){ambient=null;return}
      const source=context.createBufferSource(),gain=context.createGain()
      Object.assign(source,{buffer,loop:true,loopStart:loop.loopStart,loopEnd:loop.loopEnd})
      gain.gain.value=0
      source.connect(gain).connect(environment)
      source.onended=()=>gain.disconnect()
      source.start(0,loop.loopStart+Math.random()*(loop.loopEnd-loop.loopStart))
      gain.gain.setTargetAtTime(zone.level,context.currentTime,.25)
      Object.assign(zone,{source,gain})
    }).catch(()=>cache.delete(zone.id))
  }
  function unlock(){
    if(document.hidden||!window.AudioContext)return
    try{
      if(!context){
        context=new AudioContext()
        master=context.createGain();master.gain.value=0;master.connect(context.destination)
        effects=context.createGain();effects.connect(context.destination)
        environment=context.createGain();environment.connect(context.destination)
        levels()
      }
      if(context.state!=='running')context.resume().catch(()=>{})
    }catch{} // Retry on a later gesture if the browser refused playback.
  }
  for(const event of ['pointerdown','keydown','click'])window.addEventListener(event,unlock,true)
  document.addEventListener('visibilitychange',()=>{
    if(!context)return
    if(document.hidden)context.suspend().catch(()=>{})
    else unlock()
  })
  // Dialog renderers assign their class and speaker after showModal().
  new MutationObserver(()=>{
    if(dialog.open)silenceZone()
    if(cinematic&&(!dialog.open||cinematic.scene!==(dialog.dataset.scene||dialog.dataset.speaker))){
      cinematic.source.stop();cinematic=null
    }
    const next=musicScene(dialog)
    if(next===scene)return
    scene=next;celebrated=false;mix()
  }).observe(dialog,{childList:true,attributeFilter:['open','class','data-speaker','data-scene','data-abc']})
  let cueCount=0
  function play(kind,delay=0,rate=1){
    if(!context||document.hidden||prefs.interfaceSound===false||!volume(prefs,'interfaceSound'))return
    try{
      if(!sounds.has(kind)){
        const samples=renderEffect(kind,context.sampleRate)
        const buffer=context.createBuffer(1,samples.length,context.sampleRate)
        buffer.copyToChannel(samples,0);sounds.set(kind,buffer)
      }
      const source=context.createBufferSource()
      source.buffer=sounds.get(kind);source.playbackRate.value=rate
      source.connect(effects);source.start(context.currentTime+delay)
      if(kind==='lights'||kind==='gate'){
        cinematic?.source.stop()
        cinematic={source,scene:kind==='lights'?'bank':'festival'}
        source.onended=()=>{if(cinematic?.source===source)cinematic=null}
      }
      cueCount++
    }catch{} // Optional effects must never interrupt the action they accompany.
  }
  window.addEventListener('click',event=>{
    const button=event.target.closest?.('button,summary')
    if(!button||button.closest('.counter,.bank-machine')||button.id==='journal')return
    const paper=button.closest('.notebook,summary'),before=cueCount
    // Give answer handlers and native form submission priority over a UI tap.
    setTimeout(()=>{if(cueCount===before)play(paper?'page':'click')},0)
  },true)
  return {update,play,levels,setMusic(on){enabled=on;unlock();mix()}}
}
