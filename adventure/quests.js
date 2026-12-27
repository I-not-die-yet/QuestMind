import {runPost} from './post.js'
import {soundtrack,volume} from './music.js'
import {remember,suggest,resolvePractice,focusName} from './adaptive.js'
import {focusPractice} from './practice.js'
import {practicePost} from './startup.js'
import {stall} from './stall.js'
import {quickRound} from './quick.js'
import {machine} from './machine.js'
import {counter} from './counter.js'
import {chapter,festivalReady,briefing,discovery,practiceResult,nextPractice,festivalBudget} from './chapter.js'
import * as T from 'three'
import {shot,length as filmLength} from './story.js'
import {actor,portrait} from '../src/actors.js'
import {icon,logo} from '../src/icons.js'
import {buildMissions,understand} from '../src/learning.js'
import {stories,fieldSource,fieldRule,fieldResult,isExcursion} from './field.js'
import {archiveEncounter,archiveEvidence,timelineSample,glossarySample,passageSample} from './archive.js'
import {businessNotes} from './ai/business.js'
import {weatherNotes,tradeNotes,pressNotes,signalNotes,harbourNotes,practiceReport} from './quest-engine.js'
import {prepareAdventure} from './import-cases.js'
import {startRounds,fileRound,progress} from './rounds.js'
import {fieldEncounter} from './field-play.js'
import {altitude} from '../greybox/layout.js'
import {starter,calculate,money,cents,problem,guidance,checkTotal,readCents} from '../src/maths.js'
import {embeddedPDF,samplePDF} from './pdf.js'
import {caseName,assignment,decision,plan,remaining} from './casebook.js'
import {deskForm,caseFiles,routeButtons,importNotice,importCoverage} from './desk.js'
import {parseFile} from '../src/notes.js'
import {routes as trails,signs,stock,archiveTrip,trailFor} from './places.js'
import {scraps,complete,missing,closest} from './scraps.js'
import {flyingTicket} from './model.js'
import {destination} from './guide.js'
import {recap,facts,coaching,workedStep,restored} from './study.js'

const $=s=>document.querySelector(s)
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const preview=location.hash==='#market'?'market':location.hash==='#bank'?'bank':location.hash==='#cafe'?'cafe':null
const key=preview==='market'?'qm-market-preview':preview==='bank'?'qm-bank-preview':preview?'qm-counter-preview':'qm-adventure-1',hosted=['http://127.0.0.1:4178','http://127.0.0.1:4179'].includes(location.origin)
function read(store,name=key){try{return JSON.parse(window[store].getItem(name))}catch{return null}}
function write(store,name,data){
  try{if(data)window[store].setItem(name,JSON.stringify(data));else window[store].removeItem(name);return true}catch{return false}
}
function fresh({missions,warnings},personal=false){return {...startRounds(missions),warnings,personal,done:[],focus:missions[0].id}}
const btn=(action,text,css='primary')=>`<button type="button" class="${css}" data-do="${action}">${text}</button>`
const engine=m=>isExcursion(m)?fieldSource(m):m.engine==='model'?'Apple on-device AI':'Local rules'
const face=(id,happy=false)=>`<span class="face">${portrait(id,happy)}</span>`
const tip='<p role="status" id="tip"></p>'
function board(scene,x,y,z,w,h,color='#fff5cf'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.round(512*h/w)
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
  mesh.position.set(x,y,z);scene.add(mesh)
  return text=>{
    ctx.clearRect(0,0,512,canvas.height);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color
    ctx.font=`900 ${Math.floor(canvas.height*.71)}px system-ui`;ctx.fillText(text,256,canvas.height*.47,488);map.needsUpdate=true
  }
}
function clue(m,i){
  const {id,base,rise,cut}=m
  if(id==='cafe')return i===1?`Lunch used to cost <b>${money(base)}</b>. The wind blew my receipt down the lane to the Village! Walk into the three winged pieces or tap them to put it back together.`:`I used yesterday’s price by mistake. Which price should I use for today’s ${cut}% discount?`
  if(m.mode==='reverse')return `That basket matches the ${money(m.paid)} receipt! Bring it to the stall and make a replacement tag.`
  if(id==='market')return `You found the ${money(base)} basket. Pip is offering ${cut}% off. Can you make a new price tag?`
  return `The ledger opens with ${money(base)}. At ${rise}% a year, the first interest payment stays in the account. What will be there after year two?`
}
export async function adventure(scene,go,pause,xy,exitMap,restorePosition){
  const dialog=$('dialog'),quest=$('#quest'),target=$('#target'),reminder=$('#recap')
  const defaults=await buildMissions(starter)
  const prefs=read('localStorage',key+'-prefs')||{calm:matchMedia('(prefers-reduced-motion: reduce)').matches,ai:true}
  let music=read('localStorage','qm-music')?.enabled!==false
  const audio=soundtrack(dialog,music,prefs)
  const {play:cue}=audio
  const machineCue=kind=>{if(prefs.tillSound!==false)cue(kind)}
  const previous=preview?null:read('sessionStorage')||read('localStorage')
  let game=previous||fresh(defaults),revision=0,available=false,saved=true
  let menu=true,started=!!previous,guide,film,scenery
  restorePosition(game.position)
  const modelReady=hosted&&fetch('/ready',{signal:AbortSignal.timeout(1500)}).then(r=>r.text()).then(t=>{available=t==='fm'}).catch(()=>{})
  const ask=(task,cancel)=>hosted&&available&&prefs.ai?async prompt=>{
    const timeout=AbortSignal.timeout(15000)
    const signal=cancel?AbortSignal.any([cancel,timeout]):timeout
    const r=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,task}),signal})
    if(!r.ok)throw Error('Local AI unavailable')
    return r.text()
  }:undefined
  const rank=async(queries,passages)=>{
    const response=await fetch('/rank',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({queries,passages}),signal:AbortSignal.timeout(2950)})
    if(!response.ok)throw Error('Local ranking unavailable')
    return response.json()
  }
  const mission=id=>game.missions.find(m=>m.id===id)
  const score=()=>{const {solved,total}=progress(game);return solved+'/'+total}
  const next=()=>mission(game.focus)||game.missions.find(m=>!game.done.includes(m.id))
  const fullChapter=()=>['cafe','market','bank'].every(id=>mission(id))&&!isExcursion(game.missions[0])
  const ready=()=>festivalReady(game.done)&&progress(game).solved===progress(game).total
  // A pre-update catalogue or manuscript save may still point to island step 2.
  const step=id=>id==='archive'?Math.min(game.steps.archive||0,archiveTrip(mission(id)?.mode).trail.length-1):game.steps[id]||0
  const hunt=id=>id==='cafe'&&step(id)===2&&game.steps.receipt!==undefined&&game.steps.receipt<complete
  const replay=id=>game.done.includes(id)&&(id==='cafe'&&game.steps.receipt!==undefined||id==='bank'&&!!game.steps.machine||id==='market'&&!!game.steps.stall)
  function objective(m){
    if(hunt(m.id))return {name:'Find the receipt pieces'}
    const item=trailFor(m)[step(m.id)]
    return m.mode==='reverse'&&step(m.id)===2?{...item,name:'Check the till slip'}:item
  }
  const searching=()=>next()?.id==='market'&&step('market')===1
  const baskets=$('#baskets')
  const ticket=$('#ticket')
  const papers=scraps.map(s=>flyingTicket(scene,s))
  function collect(s){
    const m=next()
    if(!hunt(m?.id)||game.steps.receipt&s.bit)return
    game.steps.receipt|=s.bit
    cue('clue')
    save();refresh()
    if(game.steps.receipt===complete)walk(m,true)
    else ticket.querySelector('[data-bit="'+s.bit+'"]').classList.add('found')
  }
  function seek(s){
    go(s.x,s.z,{name:'Receipt piece',arrive:()=>collect(s)})
  }
  function startHunt(m){
    close()
    game.focus=m.id;game.steps.cafe=2;game.steps.receipt=0
    delete game.steps.counter
    save();refresh()
    seek(closest(0,xy()))
  }
  let shopping=false,offers=[]
  function leaveMarket(){
    if(!shopping)return
    shopping=false;baskets.hidden=true;document.body.classList.remove('shopping')
    updateCard()
  }
  function save(){
    if(menu)return
    game.position=xy();saved=write(game.personal?'sessionStorage':'localStorage',key,game)
  }
  addEventListener('pagehide',save)
  function dismiss(){reminder.hidden=true}
  function remind(){
    if(menu||dialog.open||shopping||prefs.reminders===false||document.body.classList.contains('overview'))return
    const text=recap(next(),game.steps,game.done)
    if(!text)return
    $('#how').hidden=true
    $('#reminder').textContent=text
    reminder.hidden=false
  }
  // One transient timestamp, never stored or sent. Leave an open task and
  // its answer intact when the player switches tabs.
  let away
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){away=Date.now();save()}
    else{
      if(away!==undefined&&Date.now()-away>=60000)remind()
      away=undefined
    }
  })
  $('#dismiss-recap').onclick=dismiss
  $('#resume').onclick=()=>{dismiss();act()}
  const signsById={},actors={},hits=[]
  board(scene,-18.3,3.34,-1.96,3.78,.65,'#552837')('SUNRISE CAFÉ')
  for(const [id,trail] of Object.entries(trails)){
    const npc=actors[id]=actor(id),[x,z]=trail[0].at
    npc.scale.setScalar(1.19);npc.position.set(x,altitude(x,z)+.09,z);scene.add(npc)
    if(signs[id]){
      const [u,v]=signs[id]
      signsById[id]=board(scene,u,1.04,v+.124,1.09,.67)
    }
    for(const [index,item] of trail.entries()){
      const last=index===trail.length-1,[a,b]=last&&signs[id]?signs[id]:item.at
      const proxy=new T.Mesh(new T.BoxGeometry(1.25,1.8,.88),new T.MeshBasicMaterial({visible:false}))
      proxy.position.set(a,altitude(a,b)+.98,b);proxy.userData={id,index};scene.add(proxy);hits.push(proxy)
      if(index&&!last&&signs[id])item.label=board(scene,a,1.04,b+.124,1.08,.64)
    }
  }
  function updateCard(){
    dismiss()
    const m=next()
    guide=destination(m,step(m?.id),game.steps.receipt,shopping)
    if(!guide){
      quest.innerHTML=icon('star')+(ready()?'Join the festival':'Review discoveries')
      quest.setAttribute('aria-label',quest.textContent)
      return
    }
    const {task,place,step:i,steps}=guide
    const name=escape(caseName(m))
    if(prefs.quick&&!replay(m.id)){
      quest.innerHTML=face(m.id)+'<span class="mission"><small>'+name+'</small><b>Continue quick quiz</b></span>'+icon('right')
      quest.setAttribute('aria-label','Continue quick quiz (F)')
      return
    }
    const action=shopping?'Hint':guide.hunt?'Guide':'Follow'
    quest.innerHTML=face(m.id)+`<span class="mission"><small>${name} · ${i}/${steps}</small><b>${task}</b>
      <span class="where">${icon('pin')}${place}<span id="distance" aria-hidden="true"></span></span></span>
      <span class="assist"><kbd>F</kbd>${action}</span>`
    quest.setAttribute('aria-label',`${name}, step ${i} of ${steps}. ${task} at ${place}. ${action} (F)`)
  }
  function refresh(){
    const trip=archiveTrip(mission('archive')?.mode)
    scenery=game.done.map(id=>id==='archive'?trip.scene:id)
    for(const entry of game.steps.filed||[])scenery.push(archiveTrip(entry.mission.mode).scene)
    const [x,z]=trip.trail[0].at
    actors.archive.position.set(x,altitude(x,z)+.09,z)
    for(const hit of hits){
      if(hit.userData.id!=='archive')continue
      const stop=trip.trail[hit.userData.index]
      // Raycasting includes hidden objects. Disable the unused third stop.
      hit.layers.set(stop?0:1)
      if(stop){
        const [a,b]=stop.at
        hit.position.set(a,altitude(a,b)+.98,b)
      }
    }
    const m=next()
    const collecting=!prefs.quick&&hunt(m?.id)
    ticket.hidden=!collecting
    document.body.classList.toggle('collecting',collecting)
    ticket.innerHTML=collecting?scraps.map(s=>{
      const found=game.steps.receipt&s.bit
      return `<span data-bit="${s.bit}" class="${found?'filled':''}"><small>${s.label}</small>${found?s.value(m):'?'}</span>`
    }).join(''):''
    $('#rank').textContent=ready()?'Harbour Detective':'Apprentice Detective'
    $('#journal').title='Detective Notebook (N)'
    const {solved,total}=progress(game)
    $('#journal').setAttribute('aria-label','Detective Notebook. '+solved+' of '+total+' cases solved')
    $('#journal').innerHTML=icon('star')+solved+' / '+total
    $('#swap').hidden=!m||replay(m.id)
    $('#swap').textContent=prefs.quick?'Play':'ABC'
    $('#swap').title=prefs.quick?'Resume adventure':'Switch to quick quiz'
    updateCard()
    for(const [id,sign] of Object.entries(signsById)){
      const order=mission(id)
      sign(!order?'—':game.done.includes(id)?money(calculate(order).total):'?')
      trails[id][1].label(order?id==='market'?`−${order.cut}%`:money(order.base):'—')
      if(id==='cafe')trails.cafe[2].label(order?`−${order.cut}%`:'—')
    }
    document.body.classList.toggle('calm',prefs.calm)
  }
  function close(){film=null;revision++;dialog.close()}
  dialog.oncancel=()=>{film=null;revision++}
  function show(title,body,actions={},id=null,happy=false){
    pause();dismiss();revision++
    film=null;dialog.className=''
    delete dialog.dataset.abc
    delete dialog.dataset.scene
    delete dialog.dataset.speaker
    delete dialog.dataset.reply
    delete dialog.dataset.trip
    dialog.innerHTML=`<div class="heading">${id?face(id,happy):''}<div><small>${id?stories[id].name+' · '+stories[id].place:'Little Harbour'}</small><h2 id="title" tabindex="-1">${title}</h2></div>${btn('close',icon('close'),'close')}</div>${body}`
    dialog.querySelector('.close').setAttribute('aria-label',menu?'Back to main menu':'Back to town')
    dialog.onclick=e=>{
      const button=e.target.closest('[data-do]');if(!button)return
      const action=button.dataset.do
      if(action==='close')close();else actions[action]?.(button)
    }
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0;$('#title').focus({preventScroll:true})
  }
  function source(m){
    if(m.id==='archive')return archiveEvidence(m,'My notes · '+engine(m))
    if(!game.personal||!m.quote)return ''
    const caution=m.practiceNumbers?'<small>Practice figures. The topic comes from your notes.</small>':''
    return caution+`<details><summary>My notes · Page ${m.page} · ${engine(m)}</summary><blockquote>${escape(m.quote)}</blockquote></details>`+game.warnings.filter(w=>w.includes(' '+m.id+' ')).map(w=>`<small>${escape(w)}</small>`).join('')
  }
  function starStrip({solved,total}=progress(game),earned=false){
    const stars=Array.from({length:total},(_,i)=>'<i class="'+(i<solved?'lit':'empty')+(earned&&i===solved-1?' pop':'')+'">'+icon('star')+'</i>').join('')
    return `<div class="star-strip${total&&solved===total?' full':''}" role="status"><span aria-hidden="true">${stars}</span><b>${solved} / ${total} ${total===1?'star':'stars'}</b></div>`
  }
  function setMode(quick){
    prefs.quick=quick
    write('localStorage',key+'-prefs',prefs)
  }
  function picker(container,update,current=!!prefs.quick){
    container.innerHTML=`<div class="pick-mode" role="group" aria-label="Choose how to play">
      <button type="button" data-mode="game">${icon('pin')} Adventure</button>
      <button type="button" data-mode="quiz">ABC Quiz</button></div>`
    const choices=container.querySelectorAll('[data-mode]')
    const draw=()=>choices.forEach((el,i)=>el.setAttribute('aria-pressed',Boolean(i)===current))
    choices.forEach((el,i)=>el.onclick=()=>{current=!!i;draw();update(current)})
    draw()
  }
  function flip(m){
    setMode(!prefs.quick)
    walk(m,true)
  }
  function switchControl(m){
    if(game.done.includes(m.id)||dialog.querySelector('.swap-mode'))return
    const button=document.createElement('button')
    button.className='swap-mode'
    button.type='button'
    button.textContent=prefs.quick?'Play':'ABC'
    button.title=prefs.quick?'Resume the adventure':'Switch to quick quiz'
    button.setAttribute('aria-label',button.title)
    button.onclick=()=>flip(m)
    dialog.querySelector('.heading>div').after(button)
    if(prefs.quick)letters()
  }
  dialog.addEventListener('keydown',e=>{
    if(!dialog.dataset.abc||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||
      e.target.closest('input,textarea,details')||!/^[a-z]$/i.test(e.key))return
    const choice=dialog.querySelectorAll('.token')[e.key.toUpperCase().charCodeAt(0)-65]
    if(choice&&!choice.closest('[hidden],details:not([open])')){e.preventDefault();choice.click()}
  })
  function letters(){
    dialog.dataset.abc='true'
    dialog.querySelectorAll('.token').forEach((el,i)=>{
      const badge=document.createElement('b')
      badge.className='letter'
      badge.textContent=String.fromCharCode(65+i)
      el.setAttribute('aria-keyshortcuts',badge.textContent)
      el.prepend(badge)
    })
  }
  function quizReview(m){
    if(m.id==='archive')return playField(m,trailFor(m).length-1,true,true)
    quickRound(m,{show,btn,dialog,escape,source,cue,review:()=>{},
      finish:()=>isExcursion(m)?fieldReward(m):reward(m,{repeated:true})})
    letters()
  }
  function quick(m){
    if(isExcursion(m))playField(m,trailFor(m).length-1,false,true)
    else challenge(m,false,false,true)
  }
  function walk(m,lead=false){
    if(dialog.open)close()
    game.focus=m.id;save();refresh()
    if(prefs.quick&&!replay(m.id)){leaveMarket();exitMap();quick(m);return}
    if(searching()){
      const start=trails.market[0]
      go(start.x,start.z,{...start,arrive:()=>browse(m)})
      return
    }
    if(hunt(m.id)){seek(closest(game.steps.receipt,xy()));return}
    const item=objective(m)
    go(item.x,item.z,{...item,lead,arrive:()=>encounter(m)})
  }
  function browse(m){
    pause();exitMap();save();shopping=true;document.body.classList.add('shopping')
    updateCard()
    offers=stock(m);baskets.replaceChildren()
    for(const offer of offers){
      const button=document.createElement('button')
      button.innerHTML=`<small>${offer.name}</small>${money(offer.price)}`
      button.onclick=()=>inspectBasket(m,offer)
      baskets.append(button)
    }
  }
  function inspectBasket(m,offer){
    if(dialog.open)close()
    go(offer.x,offer.z,{name:offer.name,arrive:()=>{
      if(offer.match){cue('clue');encounter(m);return}
      cue('retry')
      if(m.mode==='reverse'){
        m.review='The paid amount is '+remaining(m)+'% of the original price.'
        remember(game,m,'reverse')
        save()
        show('Check the till slip',`<p>After ${m.cut}% off, the ${money(offer.price)} basket costs ${money(offer.price*(1-m.cut/100))}. The receipt says ${money(m.paid)}.</p>${btn('retry','Try another stall')}${btn('guide','Show me the basket','secondary')}`,{retry:()=>walk(m),guide:()=>inspectBasket(m,offers.find(item=>item.match))},'market')
        return
      }
      show('A different basket',`<p>The ${offer.name.toLowerCase()} cost ${money(offer.price)}. We need the basket marked ${money(m.base)} <b>before</b> the discount.</p>${btn('retry','Compare the stalls')}${btn('guide','Show me the basket','secondary')}`,{
        retry:()=>walk(m),guide:()=>inspectBasket(m,offers.find(item=>item.match))
      },'market')
    }})
  }
  function act(){
    const m=next()
    if(!m){if(ready())festival();else journal(true);return}
    if(prefs.quick||!searching()){walk(m);return}
    if(!shopping){walk(m);return}
    const match=offers.find(item=>item.match)
    if(m.mode==='reverse'){
      show('Pip’s till slip',`<p>A shopper paid <b>${money(m.paid)}</b> after a <b>${m.cut}% discount</b>. Which basket did they buy?</p><details><summary>Show a hint</summary>Divide the receipt amount by ${remaining(m)}% to work backwards.</details>${btn('close','Keep looking')}${btn('guide','Show me the basket','secondary')}`,{guide:()=>inspectBasket(m,match)},'market')
      return
    }
    show('Pip’s shopping list',`<p>Look for the ${money(m.base)} tag. The ${m.cut}% coupon comes off at checkout, not before.</p>${btn('close','Keep looking')}${btn('guide','Show me the basket','secondary')}`,{guide:()=>inspectBasket(m,match)},'market')
  }
  function encounter(m){
    const id=m.id,i=step(id),trail=trails[id]
    save()
    if(isExcursion(m))return playField(m,i)
    if(i===trail.length-1){challenge(m);return}
    if(!i){conversation(m);return}
    if(id==='cafe'&&i===2){challenge(m);return}
    const line=clue(m,i)
    const following=m.mode==='reverse'?'Check the till slip':trail[i+1].name
    if(id==='cafe'&&i===1){
      show(trail[i].name,`<p>${line}</p>${source(m)}${btn('next','Follow the first piece '+icon('right'))}`,{next:()=>startHunt(m)},id)
      switchControl(m)
      return
    }
    show(trail[i].name,`<p>${line}</p>${source(m)}${btn('next',following+' '+icon('right'))}`,{
      next:()=>{game.steps[id]=i+1;walk(m)}
    },id)
    switchControl(m)
  }
  function playField(m,i,repeat=false,quiz=false,original=m){
    const play=m.id==='archive'?archiveEncounter:fieldEncounter
    const options={show:(...args)=>{show(...args);if(!repeat)switchControl(m);else if(quiz)letters()},btn,source,dialog,repeat,quick:quiz,checkpoint:game.steps,save,
      makePractice:!repeat&&m.mode==='wire'&&hosted&&available&&prefs.ai?(id,wrong,signal)=>
        practiceReport(m,id,wrong,prompt=>dialog.open&&mission(m.id)===m?ask('missions',signal)?.(prompt):undefined):undefined,
      cue,miss:key=>{if(!repeat){remember(game,m,key);save()}},
      advance:()=>{game.steps[m.id]=i+1;walk(m,true)},
      finish:totals=>{
        if(repeat){
          if(m.mode==='startup')postReward(original,false,totals)
          else fieldReward(original)
          return
        }
        if(m.mode==='startup'){
          delete game.steps.post
          m.outcome=totals||{quiz:true}
        }
        delete game.steps[m.id+'Picks']
        if(m.id==='archive')for(const key of game.steps.archiveDesk?.missed||[])remember(game,m,key)
        const another=fileRound(game,m)
        if(!another&&!game.done.includes(m.id))game.done.push(m.id)
        game.focus=another?'archive':null;save();refresh()
        if(m.mode==='startup')postReward(m,true,totals)
        else fieldReward(m,true)
      }
    }
    if(m.mode==='startup'&&i>0&&!quiz)return runPost(m,options)
    if(quiz&&m.id!=='archive'){
      quickRound(m,{...options,show,escape,review:(line,key)=>{m.review=line;options.miss(key)}})
      switchControl(m)
    }else play(m,i,options)
  }
  function nextStop(upcoming){
    if(!upcoming)return '<p class="next-stop complete">✓ All missions complete</p>'
    const trip=upcoming.id==='archive'?archiveTrip(upcoming.mode):null
    const title=trip?.title??stories[upcoming.id].quest
    const place=trip?.start??stories[upcoming.id].place
    return '<p class="next-stop">Next · '+escape(title)+(prefs.quick?'':'<span>'+escape(place)+'</span>')+'</p>'
  }
  function practise(pick,back){
    focusPractice(pick,{show,btn,dialog,escape,letters,quick:!!prefs.quick,save,back,cue,
      resolve:helped=>{resolvePractice(game,pick,helped);save()}})
  }
  // Keep one primary destination and two alternatives on every result.
  function resultCard(m,{title,result,detail,earned,scene,place,practiceLabel,practice}){
    const upcoming=next(),festivalOpen=!upcoming&&ready()
    const resume=upcoming?(prefs.quick?'Next quiz':objective(upcoming).name):festivalOpen?'Join the Harbour Festival':'Back to town'
    const forward=upcoming?()=>walk(upcoming,true):festivalOpen?festival:close
    const pick=suggest(game)
    const focus=()=>practise(pick,()=>isExcursion(m)?fieldReward(m):reward(m,{repeated:true}))
    const middle=pick?btn('focus','Practise · '+focusName(pick),'secondary focus-pick'):
      practice?btn('practice',practiceLabel,'secondary'):btn('learn','Review discoveries','secondary')
    function chooseReplay(){
      show('Replay',btn('game','Adventure')+btn('quiz','ABC Quiz','secondary'),{
        game:()=>isExcursion(m)?playField(m,trailFor(m).length-1,true):challenge(m),
        quiz:()=>quizReview(m)
      },m.id)
    }
    show(escape(title),(detail?'<p>'+escape(detail)+'</p>':'')+
      '<strong class="result">'+escape(result)+'</strong>'+starStrip(progress(game),earned)+nextStop(upcoming)+
      '<div class="result-actions">'+btn(festivalOpen?'festival':'next',resume)+middle+btn('replay','Replay','secondary')+'</div>',
      {next:forward,festival,focus,practice,learn:()=>journal(true),replay:chooseReplay},m.id,true)
    if(place)dialog.querySelector('.heading small').textContent=stories[m.id].name+' · '+place
    dialog.querySelector('.close').remove()
    dialog.dataset.scene=scene
    if(earned){
      cue('star',.16)
      if(scene==='bank')cue('lights',.54)
    }
  }
  function postReward(m,earned=false,totals){
    const result=totals&&!totals.quiz?totals.readers+' readers · $'+totals.profit+' saved':
      m.items.length+' funding models matched'
    resultCard(m,{title:earned?'Press star earned':'Harbour Post',result,earned,scene:'press',place:'Castle',
      practiceLabel:'Try new numbers',practice:()=>playField(practicePost(m),1,true,false,m)})
  }
  function fieldReward(m,celebrate=false){
    if(m.mode==='startup')return postReward(m,false,m.outcome)
    const {id}=m,bio=id==='forest'
    const trip=id==='archive'?archiveTrip(m.mode):null
    const place=trip?.end??(bio?'Mountain Forest':'Warehouse')
    const line=trip?.result??(bio?'The trail is alive again. Look for the butterflies!':'The saved list is back. Parcels are moving again!')
    const result=trip?m.items.length+({signal:' signals answered',kit:' instruments packed',wire:' reports published',match:' labels matched',restore:m.items.length===1?' line repaired':' lines repaired',audit:' proofs checked',incident:' reports resolved'}[m.mode]??' records restored'):fieldResult(m)
    resultCard(m,{title:celebrate?stories[id].reward+' star earned':caseName(m),
      result,detail:line,earned:celebrate,scene:trip?.scene??id,place})
  }
  function conversation(m,review=false,reply=false){
    const id=m.id
    const [question,answer]={
      cafe:['Which price did you use?', 'I used the old price, but the coupon is for today’s menu. I think that’s why the guest paid too much.'],
      market:m.mode==='reverse'?['What does the till slip tell us?', 'We paid '+money(m.paid)+'. That is '+remaining(m)+'% of the original tag. Try dividing by that fraction.']:['How do I recognise the basket?', 'The fruit is mixed up. Look at the price tags before the sale. Only one matches the order.'],
      bank:['Did you withdraw the interest?', 'No, we left it in the account. Would that change how much we earn in year two?']
    }[id]
    const line=m.mode?escape(assignment(m)):briefing(m)
    const text=reply?`<div class="question">Nori · ${question}</div><p>${answer}</p>`:`<p>${line}</p>`
    show(escape(caseName(m)),text+source(m)+btn('next',(review?'Back to cases':trails[id][1].name)+' '+icon('right'))+
      (reply?'':btn('ask',icon('chat')+question,'secondary')),{
        ask:()=>conversation(m,review,true),
        next:()=>{
          if(review){journal();return}
          game.steps[id]=1;walk(m)
        }
      },id)
    dialog.dataset.speaker=id
    if(!review)switchControl(m)
    if(reply)dialog.dataset.reply='true'
  }
  function challenge(m,practice=false,guided=false,quiz=false){
    const id=m.id
    // A fresh replay starts at the mini-game and leaves the active quest untouched.
    const retry=!practice&&game.done.includes(id)&&!replay(id)
    const review=(line,key)=>{
      if(retry||replay(id)||practice)return
      m.review=line;remember(game,m,key);save()
    }
    let attempts=0,helpUsed=false
    function finish(assisted=false,deferReward=false){
      const repeated=retry||replay(id)
      dialog.querySelector('.swap-mode')?.remove()
      if(!practice&&!retry){
        if(!repeated)game.done.push(id)
        if(id==='cafe'){delete game.steps.receipt;delete game.steps.counter}
        if(id==='bank')delete game.steps.machine
        if(id==='market')delete game.steps.stall
        if(quiz)game.steps[id]=trails[id].length-1
        game.focus=null;save();refresh()
      }
      if(practice){
        const order=mission(id)
        order.practiceStatus=practiceResult({guided,helpUsed,attempts,fromNotes:!!m.quote})
        if(order.practiceStatus==='Solved solo'&&!order.revisits?.length)delete order.review
        order.turn=(order.turn||0)+1;save()
      }
      const showReward=()=>reward(m,{practice,repeated,celebrate:!practice&&!repeated,assist:assisted||helpUsed||attempts>=2})
      if(deferReward)return showReward
      showReward()
    }
    if(quiz){
      quickRound(m,{show,btn,dialog,escape,source,finish,review,cue})
      switchControl(m)
      return
    }
    if((id==='bank'||id==='market')&&!practice){
      let showReward
      const run=id==='bank'?machine:stall,slot=id==='bank'?'machine':'stall'
      run(m,{show,dialog,prefs,portrait,source,sound:machineCue,repeated:retry||replay(id),resume:retry?undefined:game.steps[slot],
        saveSound:()=>write('localStorage',key+'-prefs',prefs),
        checkpoint:state=>{if(!retry){game.steps[slot]=state;save()}},
        review,
        complete:assisted=>{showReward=finish(assisted,true)},
        celebrate:()=>showReward()
      })
      switchControl(m)
      return
    }
    const puzzle=!practice&&decision(m)
    if(id==='cafe'&&!practice){
      let showReward
      const stage=retry?'sort':game.steps.counter||(step(id)===3?'charge':'sort')
      counter(m,{dialog,show,source,portrait,prefs,puzzle,stage,sound:machineCue,
        saveSound:()=>write('localStorage',key+'-prefs',prefs),
        checkpoint:phase=>{
          if(retry)return
          game.steps.counter=phase
          if(phase==='charge'||phase==='refund')game.steps.cafe=3
          save();refresh()
        },
        review,
        complete:assisted=>{showReward=finish(assisted,true)},
        celebrate:()=>showReward()
      })
      switchControl(m)
      return
    }
    if(m.mode==='reverse'){
      const prompt='A shopper paid '+money(m.paid)+' after '+m.cut+'% off. Find the original tag.'
      show('Recover the original price',`<p>${prompt}</p><form><label for="amount">Original tag ($)</label>
        <div class="answer"><input id="amount" inputmode="decimal" maxlength="18" required><button class="primary">Check</button></div></form>${tip}
        <details id="hint" ${guided?'open':''}><summary>Show a hint</summary>The receipt is ${remaining(m)}% of the tag. Divide by that percentage.</details>`,{},id)
      dialog.className='study'
      $('#hint').ontoggle=()=>{if($('#hint')?.open)helpUsed=true}
      $('dialog form').onsubmit=e=>{
        e.preventDefault()
        if(readCents($('#amount').value)!==cents(m.base)){
          cue('retry')
          attempts++;$('#tip').textContent='Try dividing '+money(m.paid)+' by '+remaining(m)+'%.';return
        }
        cue('correct')
        finish()
      }
      return
    }
    const clues=facts(m,!practice).map(([name,value])=>`<span><small>${name}</small><b>${value}</b></span>`).join('')
    show(practice?(m.quote?'From your notes':'Practice order'):trails[id].at(-1).name,`<p>${problem(m)}</p><div class="facts">${clues}</div>${source(m)}
      <form><label for="amount">${id==='bank'?'Final balance':'Customer pays'} ($)</label>
      <div class="answer"><input id="amount" inputmode="decimal" autocomplete="off" maxlength="18" required placeholder="0.00"><button class="primary">Check</button></div></form>${tip}
      <details id="hint" ${guided?'open':''}><summary>${guided?'A starting hint':'Show a hint'}</summary><p>${guidance(m)}</p>${btn('step','Work through one step','secondary')}</details>
      <details><summary>Check my reasoning</summary><label for="why">Which amount should the ${id==='bank'?'second interest payment':'discount'} use, and why?</label><textarea id="why" maxlength="400" rows="2"></textarea>${btn('why','Ask '+stories[id].name,'secondary')}<p id="reply" role="status"></p></details>`,{
      step:button=>{helpUsed=true;$('#hint p').textContent=workedStep(m);button.hidden=true},
      why:async button=>{
        const text=$('#why').value.trim(),version=revision
        if(!text){$('#reply').textContent='Try naming the price or balance you would use.';return}
        button.disabled=true;$('#reply').textContent='Checking your explanation…'
        if(practice)helpUsed=true
        const result=await understand(text,m,ask())
        if(version!==revision)return
        if(result.rule!==calculate(m).correct){
          helpUsed=true
          if(result.rule!=='unclear'){
            mission(id).review=practice?'Check which amount the percentage applies to.':coaching(m,result.rule)
            save()
          }
        }
        button.disabled=false;$('#reply').textContent=coaching(m,result.rule)+' · '+engine(result)
      }
    },id)
    dialog.classList.add('study')
    const hint=$('#hint')
    hint.ontoggle=()=>{if(hint.open)helpUsed=true}
    $('dialog form').onsubmit=e=>{
      e.preventDefault()
      const error=checkTotal(m,$('#amount').value)
      if(error){
        const valid=readCents($('#amount').value)!==null
        if(valid){
          cue('retry')
          attempts++
          const order=mission(id)
          order.review=error.startsWith('That’s the size')?'Tell the change apart from the final amount.':
            error.startsWith('Check which')?'Check the starting amount for the percentage.':
            error.startsWith('You’ve worked')?'Remember the second step.':'Check the arithmetic and the starting amount.'
          save()
        }
        $('#tip').textContent=valid&&attempts>=2?workedStep(m):error
        $('#amount').select();return
      }
      helpUsed||=hint.open
      cue('correct')
      finish()
    }
  }
  function reward(m,{practice,repeated,celebrate,assist}={}){
    const {now,total,change}=calculate(m),id=m.id
    const order=mission(id),turn=order.turn||0,extra=order.practice?.[turn]
    const exact=cents(now)+(id==='bank'?1:-1)*cents(change)===cents(total)
    const result=m.mode==='reverse'?discovery(m).trail:`${money(now)} ${id==='bank'?'+':'−'} ${money(change)} ${exact?'=':'≈'} ${money(total)}`
    const title=practice?'That balances!':repeated?(id==='bank'?'Ledger verified':id==='market'?'Basket delivered':'Receipt restored'):stories[id].reward+' star earned'
    const detail=practice||repeated?(m.mode==='reverse'?discovery(m).rule:guidance(m)):restored[id]
    resultCard(order,{title,result,detail,earned:celebrate,scene:id,
      practiceLabel:extra?'Try my notes · Page '+extra.page:'Try practice numbers',
      practice:()=>challenge(nextPractice(order),true,assist)})
  }
  function visit(id,fromMap=false){
    if(id==='warehouse'&&next()?.id==='academy'&&step('academy')===2)id='academy'
    // The Academy map pin can serve Byte or Reed. An explicit notebook
    // selection or a tap on either resident must keep its original identity.
    if(fromMap&&next()?.id==='archive'&&guide?.area===id)id='archive'
    const m=mission(id);if(!m)return false
    if(game.done.includes(id)&&!replay(id)){
      if(fromMap)return false
      if(isExcursion(m))fieldReward(m)
      else reward(m)
    }else walk(m)
    return true
  }
  function cinematic(key,title,tag,copy,action,label){
    show(title,`<p>${copy}</p>${btn(action,label+' '+icon('right'))}`,{
      home:()=>{close();restorePosition();save();refresh()},
      budget:()=>budget(),resume:()=>{close();remind()},follow:()=>finishIntro(true)
    })
    dialog.dataset.speaker=key
    $('.heading small').textContent=tag
    $('.heading').insertAdjacentHTML('afterbegin',face('player',key==='festival'))
  }
  function finishIntro(first){
    close()
    if(!first)remind()
    else if(game.personal&&next())walk(next(),true)
  }
  function intro(first=false){
    const {id,mode}=game.missions[0],lead=stories[id]
    if(!prefs.calm){
      show(chapter,`<div class="subtitle" role="status"><small></small><strong></strong></div>
        <div class="duration" aria-hidden="true"><i></i></div>${btn('skip','Skip '+icon('right'))}`,
        {skip:()=>finishIntro(first)})
      dialog.dataset.speaker='brief'
      dialog.className='prologue'
      const start=isExcursion(game.missions[0])?6.25:0
      film={id,mode,first,start,time:start}
      advance(0)
      dialog.querySelector('.primary').focus({preventScroll:true})
      return
    }
    const firstStop='Find '+lead.name+' at '+(id==='archive'?archiveTrip(mode).start:lead.place)+'.'
    const action=first?(game.personal?'follow':'close'):'resume'
    const label=first?(game.personal?'Meet '+lead.name:'Take the case'):'Back to my case'
    if(!fullChapter()){
      cinematic('brief','A case for Nori','Little Harbour  ·  Apprentice Detective',
        'You’re <b>Nori</b>, Little Harbour’s newest detective.<br><b>First lead</b> · '+firstStop,action,label)
      return
    }
    cinematic('brief',chapter,'Chapter 01  ·  Apprentice Detective',
      'You’re <b>Nori</b>, Little Harbour’s newest detective. Three mix-ups have put the Harbour Festival on hold. Solve them to open the festival!<br><b>First lead</b> · '+firstStop,
      action,label)
  }
  function advance(delta){
    if(!film)return
    film.time+=delta
    if(film.time>=filmLength){
      const {first}=film
      finishIntro(first)
      return first
    }
    const beat=shot(film.time,film.id,fullChapter(),film.mode)
    if(beat.key!==film.beat?.key){
      const caption=dialog.querySelector('.subtitle')
      caption.firstChild.textContent=beat.tag
      caption.lastChild.textContent=beat.line
      caption.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'})
    }
    film.beat=beat
    dialog.querySelector('.duration i').style.transform='scaleX('+(film.time-film.start)/(filmLength-film.start)+')'
  }
  function festival(){
    cinematic('festival','Harbour Festival','Chapter 01  ·  Case closed',
      'The castle gates are open! You brought lunch, fruit and lights back to the festival.<br><b>Badge earned · Harbour Detective</b>',
      'home','Explore Town Square')
    if(!prefs.calm)cue('gate',.35)
    dialog.insertAdjacentHTML('beforeend',btn('budget','Bonus case · Festival budget','secondary'))
  }
  function budget(){
    const {balance,lunch,basket,difference}=festivalBudget(game.missions.filter(m=>!isExcursion(m)))
    show('Festival budget',`<p>Buy one lunch set and one fruit basket with the festival savings. How much will be left, or how much more do we need?</p>
      <div class="facts"><span><small>Savings</small><b>${money(balance)}</b></span><span><small>Lunch</small><b>${money(lunch)}</b></span><span><small>Fruit</small><b>${money(basket)}</b></span></div>
      <form><label for="kind">After shopping</label><select id="kind"><option value="left">Money left (or exact)</option><option value="short">Money needed</option></select>
      <label for="amount">Amount ($)</label><div class="answer"><input id="amount" required inputmode="decimal" maxlength="18" placeholder="0.00"><button class="primary">Check</button></div></form>${tip}${btn('festival','Back to the festival','secondary')}`,{festival})
    dialog.classList.add('study')
    $('dialog form').onsubmit=e=>{
      e.preventDefault()
      const amount=readCents($('#amount').value)
      if(amount!==Math.abs(difference)||($('#kind').value==='short')!==(difference<0)){
        cue('retry')
        $('#tip').textContent='Add lunch and fruit first. Which is larger, the bill or the savings?'
        return
      }
      cue('correct')
      $('dialog form').hidden=true
      $('#tip').textContent='Budget checked! '+money(balance)+' − '+money(lunch)+' − '+money(basket)+' = '+(difference<0?'−':'')+money(amount/100)+(difference<0?' short.':' left.')
    }
  }
  function journal(knowledge=false){
    const actions={notes:()=>notes(),cases:()=>journal(),knowledge:()=>journal(true),festival,brief:()=>intro()}
    const pick=knowledge&&suggest(game)
    if(pick)actions.focus=()=>practise(pick,()=>journal(true))
    const recommendation=pick?'<article class="focus-card"><b>One more try with '+stories[pick.m.id].name+'</b>'+
      '<p>'+(pick.ticket.turn?'This step is still on your list. Try it on your own.':
        pick.m.mode==='startup'&&!prefs.quick?'Try a new edition for the funding model you retried.':
        'You retried this step. Try it once more on its own.')+' Your stars are safe.</p>'+btn('focus','Practise · '+focusName(pick),'secondary focus-pick')+'</article>':''
    const history=(game.steps.filed||[]).map(({mission:m,missed},i)=>{
      const action='filed'+i
      actions['quiz-'+action]=()=>quizReview(m)
      actions[action]=()=>m.mode==='startup'?postReward(m,false,m.outcome):playField(m,trailFor(m).length-1,true)
      if(m.mode==='startup')return knowledge?'<article><b>Business simulator</b>'+source(m)+btn(action,'Review the Post','secondary')+'</article>':
        btn(action,face('archive',true)+'<span>Harbour Post</span>'+icon('star'),'row')
      return knowledge?`<article><div class="topic"><b>${plan(m).topic}</b><small>Case solved</small></div>
        <p>${missed?missed+' reviewed twice':'First pass complete'}</p>${source(m)}${btn(action,'Review with Reed','secondary')}${btn('quiz-'+action,'ABC Quiz','secondary')}</article>`:
        btn(action,face('archive',true)+'<span>'+escape(caseName(m))+'<small>Replay · '+archiveTrip(m.mode).end+'</small></span>'+icon('star'),'row')
    }).join('')
    const pending=(game.steps.pending||[]).map(m=>'<small class="up-next">Up next with Reed · '+escape(caseName(m))+' · '+archiveTrip(m.mode).end+'</small>').join('')
    const rows=game.missions.map((m,index)=>{
      const id=m.id,done=game.done.includes(id),story=stories[id]
      actions[id]=()=>visit(id)
      actions['quiz-'+id]=()=>quizReview(m)
      const quizButton=btn('quiz-'+id,'ABC Quiz','secondary')
      const place=id==='archive'?destination(m,step(id)).place:story.place
      if(!knowledge)return btn(id,face(id,done)+'<span><small>'+(game.steps.filed?story.name:'Case 0'+(index+1))+' · '+place+'</small>' +escape(caseName(m))+'<small>'+(done&&!replay(id)?'Review solution':objective(m).name)+'</small></span>'+icon(done?'star':'right'),'row'+(next()===m?' current':''))+(id==='archive'?pending:'')
      const status=done?(m.practiceStatus||'Case solved'):step(id)?'Investigating':'New'
      const heading=`<div class="topic"><b>${m.mode?plan(m).topic:story.concept}</b><small>${status}</small></div>`
      if(!done)return '<article>'+heading+btn(id,objective(m).name+' '+icon('right'),'secondary')+'</article>'
      if(m.mode==='startup')return '<article>'+heading+source(m)+btn(id,'Review the Post','secondary')+'</article>'
      if(id==='archive'){
        const missed=game.steps.archiveDesk?.missed.length||0
        const unit=m.mode==='signal'?'signals answered':m.mode==='kit'?'instruments packed':m.mode==='incident'||m.mode==='wire'?'reports resolved':'records restored'
        return `<article>${heading}<p>${m.items.length} ${unit} · ${missed?missed+' reviewed twice':'First pass complete'}</p>${source(m)}${btn(id,'Review with Reed','secondary')}${quizButton}</article>`
      }
      if(isExcursion(m))return `<article>${heading}<p>${fieldRule(m)}</p><strong>${fieldResult(m)}</strong>${source(m)}${btn(id,'Review with '+story.name,'secondary')}${quizButton}</article>`
      const {rule,trail}=discovery(m)
      const extra=m.practice?.[m.turn||0]
      actions['talk-'+id]=()=>conversation(m,true)
      actions['test-'+id]=()=>challenge(nextPractice(m),true)
      return `<article>${heading}<p>${rule}</p><strong>${trail}</strong>
        ${m.review?'<p class="review">Check next time · '+escape(m.review)+'</p>':''}
        ${source(m)}${btn('talk-'+id,'Talk to '+story.name,'secondary')}${btn('test-'+id,extra?'Try my notes · Page '+extra.page:'Try new numbers','secondary')}${quizButton}</article>`
    }).join('')
    const summary=recap(next(),game.steps,game.done)
    const goal=fullChapter()?(ready()?'Festival open':chapter):'Cases from my notes'
    const tabs=`<div class="tabs"><button data-do="cases" aria-pressed="${!knowledge}">Cases</button><button data-do="knowledge" aria-pressed="${knowledge}">Discoveries</button><button data-do="notes">My notes</button></div>`
    const lead=knowledge&&!next()?'All stars earned! Review a case or retry an ABC Quiz.':knowledge&&game.missions.some(isExcursion)?'Revisit a clue or replay a challenge with your guide.':knowledge?'Solve a new example on your first try without hints to earn “Solved solo”.':
      (summary||'All cases solved. Open Discoveries to practise again.')
    show('Detective Notebook',starStrip()+tabs+(recommendation||`<p class="lead">${lead}</p>`)+rows+history+
      (!knowledge&&ready()?btn('festival','Join the Harbour Festival'):'')+
      (!knowledge?btn('brief','Replay opening','secondary'):'')+
      `<small class="storage">${!saved?'Storage blocked. Keep this page open.':game.personal?'Notes and progress stay in this tab only.':'Starter cases save in this browser.'}</small>`,actions)
    dialog.className='notebook'
    cue('page')
    $('.heading small').textContent=goal+' · '+score()
    $('.heading').insertAdjacentHTML('afterbegin',face('player',ready()))
  }
  function deskHeading(label){
    dialog.className='desk'
    $('.heading small').textContent=label
    $('.heading').insertAdjacentHTML('afterbegin',face('player'))
  }
  // Unsubmitted text stays in memory only.
  let pendingNotes={}
  function casePreview({missions,warnings,ruleReview},sourceLabel,sample,pageCount){
    let first=0,quick=!!prefs.quick
    const notice=importNotice(warnings)
    const others=warnings.filter(w=>w!==notice)
    const actions={
      back:()=>notes(),
      begin:()=>{
        setMode(quick);leaveMarket();save()
        if(!sample)pendingNotes={}
        const ordered=[missions[first],...missions.filter((_,i)=>i!==first)]
        game=fresh({missions:ordered,warnings},true)
        if(menu){restorePosition();enter(false)}
        else{save();refresh();act()}
      }
    }
    missions.forEach((_,index)=>actions['pick'+index]=()=>{
      first=index
      for(const el of dialog.querySelectorAll('[data-case]'))el.hidden=Number(el.dataset.case)!==first
      for(const button of dialog.querySelectorAll('.route-list button'))button.setAttribute('aria-pressed',button.dataset.do==='pick'+first)
      updateLabel()
    })
    const multiple=missions.length>1
    const updateLabel=()=>{
      dialog.classList.toggle('quiz-plan',quick)
      const m=missions[first],place=m.id==='archive'?archiveTrip(m.mode).start:stories[m.id].place
      $('[data-do=begin] span').textContent=quick?'Start ABC Quiz':'Meet '+stories[m.id].name+' · '+place
    }
    show(multiple?'Pick your first mission':'Your mission is ready',
      '<div class="target-stars">'+starStrip({solved:0,total:missions.length})+'<small>One star per mission</small></div>'+
      '<small class="coverage">'+importCoverage(missions,pageCount)+'</small>'+
      (multiple?routeButtons(missions):'')+caseFiles(missions,face)+
      (notice?'<p class="caution rule-review">'+escape(notice)+'</p>':'')+
      '<div id="note-mode"></div>'+
      (game.personal?'<small>Starting replaces your current notes and their progress.</small>':'')+
      (ruleReview?'<p class="caution rule-review">'+escape(ruleReview)+'</p>':'')+
      btn('begin','<span></span>'+icon('right'))+
      '<div class="desk-links">'+btn('back','Change notes','quiet')+
      (others.length?'<details class="omitted"><summary>Import details ('+others.length+')</summary>'+others.map(w=>'<p class="caution">'+escape(w)+'</p>').join('')+'</details>':'')+'</div>',actions)
    deskHeading(sourceLabel+' · '+missions.length+' mission'+(multiple?'s':''))
    dialog.classList.add('mission-plan')
    for(const panel of dialog.querySelectorAll('.insight details')){
      panel.name='insight-'+panel.closest('[data-case]').dataset.case
      panel.ontoggle=()=>{
        if(panel.open&&panel.closest('.filed:not([hidden])')){
          panel.parentElement.scrollIntoView({block:'nearest'})
        }
      }
    }
    picker($('#note-mode'),value=>{quick=value;updateLabel()});updateLabel()
  }
  function notes(fieldSample=false){
    const draft=pendingNotes
    let editable=''
    const replaceWith=source=>!(text.value||draft.file)||(!draft.file&&text.value===draft.example)||window.confirm(`Replace your current notes with ${source}? Cancel to keep your draft.`)
    function example(sample,story=true){
      if(!replaceWith('this example'))return false
      text.value=draft.example=sample;choose(null);storiesSwitch.checked=draft.storyCases=story;text.focus()
      return true
    }
    show('Notes to missions',deskForm(!!ask(),game.personal),{
      cancel:()=>notes(),
      preview:()=>scan(false),sample:()=>scan(true),field:()=>scan('field'),
      clear:()=>{text.value='';choose(null);text.focus()},
      'edit-copy':()=>{
        if(!editable)return
        text.value=editable;draft.example=undefined
        choose(null);text.focus();text.setSelectionRange(0,0)
      },
      studio:()=>example(harbourNotes),startup:()=>example(businessNotes),
      signals:()=>example(signalNotes),weather:()=>example(weatherNotes),trade:()=>example(tradeNotes),gazette:()=>example(pressNotes),
      forces:()=>example('Porter’s Five Forces\n1. Buyer power\n2. New entrants\n3. Industry rivalry\n4. Supplier power\n5. Substitutes'),
      timeline:()=>example(timelineSample),glossary:()=>example(glossarySample),passage:()=>example(passageSample),
      slip:()=>{if(example('Paid $60 after a 25% discount.',storiesSwitch.checked))scan(false)},
      restore:()=>{
        if(!replaceWith('the starter quests'))return
        pendingNotes={}
        leaveMarket();write('sessionStorage',key,null)
        const starterSave=read('localStorage')
        game=starterSave||fresh(defaults)
        restorePosition(game.position)
        refresh();close()
        if(menu){started=!!starterSave;titleScreen()}else save()
      }
    })
    deskHeading('Nori’s desk')
    const input=$('#file'),text=$('#text'),drop=$('.drop'),storiesSwitch=$('#stories')
    const info=$('#file-info').textContent
    function choose(file){
      draft.file=file
      editable=''
      $('[data-do=edit-copy]').hidden=true
      $('#filename').textContent=file?.name||'Choose a file or drop it here'
      $('#file-info').textContent=file?Math.ceil(file.size/1024)+' KB · Choose another file':info
      drop.classList.toggle('loaded',!!file)
      if(file)text.value=''
      draft.text=text.value
      $('[data-do=clear]').hidden=!(file||text.value)
      $('.paste label').textContent=file?'Ready to preview':'Or paste notes'
      $('.paste label').htmlFor=file?'file':'text'
      text.hidden=!!file
      $('#tip').textContent=''
    }
    function selectFile(file){
      // The picker already changed its FileList. Keep the accepted File in
      // the draft and allow picking the same file again after a cancellation.
      input.value=''
      if(!file)return
      const error=!/\.(pdf|md|txt)$/i.test(file.name)?'Choose a PDF, Markdown or TXT file.':
        !file.size?'This file is empty. Choose another file or paste notes.':
        file.size>12*1024*1024?'This file exceeds 12 MB. Choose a smaller file or paste one section.':''
      if(error){
        $('#tip').textContent=error
        $('#tip').scrollIntoView({block:'nearest'})
      }else if(replaceWith('this file'))choose(file)
    }
    storiesSwitch.checked=draft.storyCases??true
    storiesSwitch.onchange=()=>{draft.storyCases=storiesSwitch.checked}
    text.value=draft.text||''
    choose(draft.file)
    input.onchange=()=>selectFile(input.files[0])
    text.oninput=()=>choose(null)
    drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag')}
    drop.ondragleave=()=>drop.classList.remove('drag')
    drop.ondrop=e=>{
      e.preventDefault();drop.classList.remove('drag')
      if(!input.disabled)selectFile(e.dataTransfer.files[0])
    }
    if(fieldSample)scan('field')
    async function scan(sample){
      if(!sample&&!draft.file&&!text.value.trim()){
        $('#tip').textContent='Choose a file, paste an example or try the sample PDF.'
        return
      }
      draft.text=text.value
      draft.storyCases=storiesSwitch.checked
      const version=revision
      const entry=$('.entry'),reading=$('#reading')
      function status(stage,detail){
        if(version!==revision)return
        reading.querySelector('h3').textContent=stage
        reading.querySelector('p').textContent=detail
      }
      entry.hidden=true;reading.hidden=false;dialog.scrollTop=0
      editable=''
      $('[data-do=edit-copy]').hidden=true
      status('Reading your notes…','Looking for selectable text.')
      try{
        const file=sample?await samplePDF(sample==='field'):draft.file
        const pages=file?await parseFile(file,hosted?undefined:embeddedPDF):[draft.text.trim()]
        if(version!==revision)return
        // Only offer editing when the whole text fits without losing page references.
        if(!sample&&file&&pages.length===1&&pages[0].length<=text.maxLength)editable=pages[0].trim()
        const pdf=file&&/\.pdf$/i.test(file.name)
        const sourceLabel=pdf?(sample?'Sample PDF':'PDF')+' · '+pages.length+' page'+(pages.length===1?'':'s'):
          file?(/\.md$/i.test(file.name)?'Markdown':'Text file'):draft.text===draft.example?'Sample notes':'Pasted notes'
        const stages={
          retrieve:'Finding examples…',
          plan:ask()?'Matching clues on this Mac…':'Matching clues to residents…',
          maths:'Checking for maths cases…',
          archive:'Checking for archive records…',
          business:'Planning customer demand on this Mac…',
          route:'Choosing games for your notes…',
          writeScene:'Writing a story on this Mac…',
          checkScene:'Matching practice drafts to source lines…',
          reviseScene:'Rewriting unmatched examples on this Mac…',
          checkRevision:'Checking the revised examples against your notes…',
          lecture:'Connecting ideas from your notes…',
          archivePlan:ask()?'Choosing an archive task on this Mac…':'Sorting the archive records…',
          verify:'Checking the evidence…'
        }
        // A dismissed import must not start any further local model calls.
        const active=fn=>fn&&((...args)=>version===revision?fn(...args):undefined)
        const result=await prepareAdventure(pages,{
          ask:active(ask('plan')),askField:active(ask('field')),askMission:active(ask('missions')),
          storyCases:draft.storyCases,askStory:active(ask('missions')),askRevision:active(ask('missions')),askRoute:active(ask('missions')),
          rank:hosted&&prefs.ai&&available?active(rank):undefined,
          onStage:step=>status(stages[step]||'Matching your notes…',sourceLabel+' · Preview before you play')
        })
        if(version!==revision)return
        if(!result.missions.length&&result.ruleReview)throw Error(result.ruleReview)
        if(!result.missions.length&&importNotice(result.warnings))throw Error(importNotice(result.warnings))
        if(!result.missions.length)throw Error(!pages.some(p=>p.trim())?
          'I couldn’t read any text. Try a PDF with selectable text or paste a passage here.':
          'I read your notes but couldn’t verify a puzzle yet. Try two definitions, two if–then rules or three steps in order. Your current game is safe.')
        casePreview(result,sourceLabel,sample,pages.length)
      }catch(error){
        if(version!==revision)return
        entry.hidden=false;reading.hidden=true
        if(draft.file)$('.paste label').textContent='File selected'
        $('[data-do=edit-copy]').hidden=!editable
        $('#tip').textContent=error.message
        $('#tip').scrollIntoView({block:'nearest'})
      }
    }
  }
  function enter(resuming){
    if(dialog.open)close()
    menu=false
    document.body.classList.remove('menu')
    // Opening a dialogue pauses navigation and hides the movement tip.
    // Prepare it after the briefing so it returns when the card closes.
    if(!resuming&&!prefs.quick)intro(true)
    const how=$('#how')
    how.hidden=started||prefs.calm
    how.innerHTML=(matchMedia('(pointer:coarse)').matches?
      'Tap to walk or use the stick.':
      'Walk with <kbd>WASD</kbd> or click the ground.')+(prefs.trail===false?'':' Follow the gold trail.')
    started=true;save();refresh()
    if(prefs.quick&&!next())journal(true)
    else if(prefs.quick)walk(next())
    else if(resuming)remind()
  }
  function titleScreen(){
    if(dialog.open)close()
    pause();exitMap();leaveMarket();save()
    menu=true
    hideCast()
    document.body.classList.add('menu')
    picker($('#menu-mode'),quick=>{setMode(quick);startLabel()})
    startLabel()
  }
  function startLabel(){
    const label=prefs.quick?(!next()?'Review Quizzes':started?'Continue Quiz':'Start Quiz'):started?'Continue Journey':'Start Adventure'
    const summary=started?(game.personal?'My notes':'Starter quests')+' · '+score()+' stars':'Nori’s 3 maths mysteries'
    $('#start').innerHTML=icon(started?'star':'pin')+'<span>'+label+'<small>'+summary+'</small></span>'+icon('right')
  }
  $('#brand').innerHTML=logo
  $('#identity').innerHTML=face('player')
  $('#start').onclick=()=>enter(started)
  $('#field').innerHTML='<span class="duo">'+face('forest')+face('academy')+'</span><span>Biology &amp; ICT<small>Play two sample cases</small></span>'+icon('right')
  $('#field').onclick=()=>notes(true)
  $('#import').innerHTML=icon('book')+'<span>Create My Adventure<small>Upload notes or try a sample</small></span>'+icon('right')
  $('#import').onclick=()=>notes()
  $('#settings').innerHTML=$('#prefs').innerHTML=icon('cog');$('#notes').innerHTML=icon('upload')+'My notes'
  $('#settings').onclick=$('#prefs').onclick=()=>{
    const channel=(id,label,on)=>`<div class="audio-channel">
      <label><input type="checkbox" id="${id}" ${on?'checked':''}> ${label}</label>
      <output for="${id}Volume">${volume(prefs,id)}%</output>
      <input type="range" id="${id}Volume" aria-label="${label} volume" min="0" max="100" value="${volume(prefs,id)}" ${on?'':'disabled'}></div>`
    show('Play settings',`${channel('music','Background music',music)}
      ${channel('ambient','Ambient sounds',prefs.ambient!==false)}
      ${channel('interfaceSound','Sound effects',prefs.interfaceSound!==false)}
      <small>Music and ambience generated using Google Flow by Issac.</small>
      <label><input type="checkbox" id="calm" ${prefs.calm?'checked':''}> Reduce motion and hide map tools</label>
      <label><input type="checkbox" id="trail" ${prefs.trail===false?'':'checked'}> Show the gold quest trail</label>
      <label><input type="checkbox" id="reminders" ${prefs.reminders===false?'':'checked'}> Show a reminder when I return</label>
      ${hosted?`<label><input type="checkbox" id="ai" ${prefs.ai?'checked':''}> Use Apple AI when available</label>`:''}
      <p>Follow the gold trail or tap the portrait to walk automatically. Tap the ground to walk, drag to turn and pinch or scroll to zoom.</p><p>WASD to move, Shift to run, F for your quest, M for the map, N for the notebook, H for home. Q and E rotate the view. Escape cancels a route.</p>${btn('close',menu?'Back to menu':'Back to town')}${menu?'':btn('menu','Save & return to menu','secondary')}`,{menu:titleScreen})
    for(const slider of dialog.querySelectorAll('.audio-channel input[type=range]')){
      slider.oninput=()=>{
        slider.previousElementSibling.value=slider.value+'%'
        prefs[slider.id]=slider.valueAsNumber;audio.levels()
      }
    }
    dialog.onchange=event=>{
      if(!$('#calm'))return
      const input=event.target
      if(input.type==='range'){
        write('localStorage',key+'-prefs',prefs)
        if(input.id==='interfaceSoundVolume')cue('correct')
        return
      }
      if(input.closest('.audio-channel'))$('#'+input.id+'Volume').disabled=!input.checked
      if(music!==$('#music').checked){
        music=$('#music').checked;audio.setMusic(music)
        write('localStorage','qm-music',{enabled:music})
        return
      }
      prefs.ambient=$('#ambient').checked;prefs.interfaceSound=$('#interfaceSound').checked
      audio.levels()
      prefs.calm=$('#calm').checked;prefs.trail=$('#trail').checked;prefs.ai=$('#ai')?.checked??prefs.ai
      prefs.reminders=$('#reminders').checked
      write('localStorage',key+'-prefs',prefs);refresh()
    }
  }
  $('#swap').onclick=()=>{if(next())flip(next())}
  $('#journal').onclick=()=>journal();$('#notes').onclick=()=>notes();target.onclick=quest.onclick=act
  refresh();titleScreen()
  if(location.hash==='#startup'||location.hash==='#studio'){
    await modelReady
    const text=location.hash==='#studio'?harbourNotes:businessNotes
    pendingNotes={text,example:text}
    notes()
    // A reload should resume the tab's checkpoint, not reopen the sample.
    history.replaceState(null,'',location.href.split('#')[0])
  }
  if(preview){
    prefs.quick=false
    const {x,z}=trails[preview][2]
    restorePosition([x,z])
    menu=false;started=true
    document.body.classList.remove('menu')
    document.body.classList.add('ready')
    game.focus=preview;game.steps[preview]=2
    if(preview==='cafe')game.steps.receipt=complete
    refresh();encounter(mission(preview))
  }
  function hideCast(){
    for(const npc of Object.values(actors))npc.visible=false
    for(const paper of papers)paper.update(false)
  }
  return {act,visit,leaveMarket,dismiss,hideCast,journal,advance,get film(){return film},get shopping(){return shopping},get calm(){return prefs.calm},
    get stars(){return game.done},
    get scenery(){return scenery},
    get guide(){return guide},get menu(){return menu},get trail(){return prefs.trail!==false},
    get collecting(){return !prefs.quick&&hunt(next()?.id)},
    pick(ray){
      if(!prefs.quick&&hunt(next()?.id)){
        const s=missing(game.steps.receipt).find(s=>ray.intersectObject(papers[scraps.indexOf(s)].hit).length)
        if(s){seek(s);return true}
      }
      if(shopping){
        const point=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-2.55),new T.Vector3())
        const offer=point&&offers.find(({at:[x,z]})=>Math.abs(x-point.x)<2.1&&Math.abs(z-point.z)<2.2)
        if(offer)inspectBasket(next(),offer)
        return true
      }
      const hit=ray.intersectObjects(hits,false)[0];if(!hit)return false
      const {id,index}=hit.object.userData
      if(id==='market'&&!index&&next()?.mode==='incident'&&step('archive')===1)return visit('archive')
      if(index&&index!==step(id)&&!game.done.includes(id))return false
      return visit(id)
    },
    frame(project,over,t,camera,distance){
      const [x,z]=xy(),m=next(),collecting=!prefs.quick&&hunt(m?.id)
      audio.update(x,z,menu||over,distance)
      papers.forEach((paper,i)=>paper.update(collecting&&!over&&!(game.steps.receipt&scraps[i].bit),t,camera))
      for(const [id,npc] of Object.entries(actors)){
        const dx=x-npc.position.x,dz=z-npc.position.z,d=Math.hypot(dx,dz)
        npc.visible=!over&&d<27
        if(!npc.visible)continue
        npc.rotation.y=d<4?Math.atan2(dx,dz):id==='market'?-1.12:.15
        npc.userData.tick(t,false,game.done.includes(id)&&d<3)
      }
      if(collecting){
        if(!over&&!dialog.open){
          const found=scraps.find(s=>!(game.steps.receipt&s.bit)&&Math.hypot(s.x-x,s.z-z)<.86)
          if(found)collect(found)
        }
        return
      }
      baskets.hidden=!shopping||over||dialog.open
      if(!baskets.hidden){
        offers.forEach(({at:[x,z]},i)=>{
          const [a,b]=project(x,2.2,z),button=baskets.children[i]
          button.style.left=Math.round(a)+'px';button.style.top=Math.round(b)+'px'
        })
        return
      }
    }
  }
}
