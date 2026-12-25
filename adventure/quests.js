import {chapter,festivalReady,briefing,discovery,practiceResult,nextPractice,festivalBudget} from './chapter.js'
import * as T from 'three'
import {shot,length as filmLength} from './story.js'
import {actor,portrait} from '../src/actors.js'
import {icon,logo} from '../src/icons.js'
import {buildMissions,understand} from '../src/learning.js'
import {stories,fieldSource,fieldRule,fieldResult,isExcursion} from './field.js'
import {archiveEncounter,archiveEvidence,timelineSample,glossarySample,passageSample} from './archive.js'
import {weatherNotes,tradeNotes,pressNotes,signalNotes} from './quest-engine.js'
import {prepareAdventure} from './import-cases.js'
import {startRounds,fileRound,progress} from './rounds.js'
import {fieldEncounter} from './field-play.js'
import {altitude} from '../greybox/layout.js'
import {starter,calculate,money,cents,problem,guidance,checkTotal,readCents} from '../src/maths.js'
import {embeddedPDF,samplePDF} from './pdf.js'
import {caseName,assignment,decision,plan,remaining} from './casebook.js'
import {deskForm,caseFiles,routeButtons} from './desk.js'
import {parseFile} from '../src/notes.js'
import {routes as trails,signs,stock,archiveTrip,trailFor} from './places.js'
import {scraps,complete,missing,closest} from './scraps.js'
import {flyingTicket} from './model.js'
import {destination,handoff} from './guide.js'
import {recap,facts,coaching,workedStep,restored} from './study.js'

const $=s=>document.querySelector(s)
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='qm-adventure-1',hosted=location.origin==='http://127.0.0.1:4178'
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
  if(id==='cafe')return i===1?`Lunch used to cost <b>${money(base)}</b>. The wind blew my receipt down the lane to the Village! Walk into the three winged pieces or tap them to put it back together.`:`The coupon says “${cut}% off today’s price”. I used yesterday’s price by mistake. Which amount should I use?`
  if(m.mode==='reverse')return `You traced the ${money(m.paid)} receipt to the <b>${money(base)}</b> basket! Take it to the till to show me how you worked backwards.`
  if(id==='market')return `The crate is tagged ${money(base)}. Pip’s coupon takes ${cut}% off once. The basket needs a new sale tag.`
  return `The ledger opens with ${money(base)}. At ${rise}% a year, the first interest payment stays in the account. What will be there after year two?`
}
export async function adventure(scene,go,pause,xy,exitMap,restorePosition){
  const dialog=$('dialog'),quest=$('#quest'),target=$('#target'),reminder=$('#recap')
  const defaults=await buildMissions(starter)
  const prefs=read('localStorage',key+'-prefs')||{calm:matchMedia('(prefers-reduced-motion: reduce)').matches,ai:true}
  const previous=read('sessionStorage')||read('localStorage')
  let game=previous||fresh(defaults),revision=0,available=false,saved=true
  let menu=true,started=!!previous,guide,film,scenery
  restorePosition(game.position)
  if(hosted)fetch('/ready').then(r=>r.text()).then(t=>{available=t==='fm'}).catch(()=>{})
  const ask=task=>hosted&&available&&prefs.ai?async prompt=>{
    const r=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,task}),signal:AbortSignal.timeout(15000)})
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
  const ready=()=>festivalReady(game.done)
  // A pre-update catalogue or manuscript save may still point to island step 2.
  const step=id=>id==='archive'?Math.min(game.steps.archive||0,archiveTrip(mission(id)?.mode).trail.length-1):game.steps[id]||0
  const hunt=id=>id==='cafe'&&step(id)===2&&game.steps.receipt!==undefined&&game.steps.receipt<complete
  const replay=id=>id==='cafe'&&game.done.includes(id)&&game.steps.receipt!==undefined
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
    save();refresh()
    if(game.steps.receipt===complete)receipt(m,clue(m,2))
    else ticket.querySelector('[data-bit="'+s.bit+'"]').classList.add('found')
  }
  function seek(s){
    go(s.x,s.z,{name:'Receipt piece',arrive:()=>collect(s)})
  }
  function startHunt(m){
    close()
    game.focus=m.id;game.steps.cafe=2;game.steps.receipt=0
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
    const collecting=hunt(m?.id)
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
    $('#journal').innerHTML=icon('book')+solved+' / '+total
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
  function walk(m,lead=false){
    if(dialog.open)close()
    game.focus=m.id;save();refresh()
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
      if(offer.match){encounter(m);return}
      if(m.mode==='reverse'){
        m.review='The paid amount is '+remaining(m)+'% of the original price.'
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
    if(!searching()){walk(m);return}
    if(!shopping){walk(m);return}
    const match=offers.find(item=>item.match)
    if(m.mode==='reverse'){
      show('Pip’s till slip',`<p>Paid <b>${money(m.paid)}</b> after <b>${m.cut}% off</b>. Which tag leaves that total?</p><details><summary>Show a hint</summary>Divide the receipt amount by ${remaining(m)}% to work backwards.</details>${btn('close','Keep looking')}${btn('guide','Show me the basket','secondary')}`,{guide:()=>inspectBasket(m,match)},'market')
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
    const line=clue(m,i)
    const following=m.mode==='reverse'?'Check the till slip':trail[i+1].name
    if(id==='cafe'&&i===2){receipt(m,line);return}
    if(id==='cafe'&&i===1){
      show(trail[i].name,`<p>${line}</p>${source(m)}${btn('next','Follow the first piece '+icon('right'))}`,{next:()=>startHunt(m)},id)
      return
    }
    show(trail[i].name,`<p>${line}</p>${source(m)}${btn('next',following+' '+icon('right'))}`,{
      next:()=>{game.steps[id]=i+1;walk(m)}
    },id)
  }
  function playField(m,i,repeat=false){
    const play=m.id==='archive'?archiveEncounter:fieldEncounter
    play(m,i,{show,btn,source,dialog,repeat,checkpoint:game.steps,save,
      advance:()=>{game.steps[m.id]=i+1;walk(m,true)},
      finish:()=>{
        if(repeat){journal(true);return}
        const another=fileRound(game,m)
        if(!another&&!game.done.includes(m.id))game.done.push(m.id)
        game.focus=another?'archive':null;save();refresh()
        fieldReward(m,true)
      }
    })
  }
  function fieldReward(m,celebrate=false){
    const {id}=m,bio=id==='forest',upcoming=next()
    const trip=id==='archive'?archiveTrip(m.mode):null
    const place=trip?.end??(bio?'Mountain Forest':'Warehouse')
    const line=trip?.result??(bio?'The trail is alive again. Look for the butterflies!':'The saved list is back. Parcels are moving again!')
    const rule=trip?trip.title:fieldRule(m)
    const result=trip?m.items.length+({signal:' signals answered',kit:' instruments packed',wire:' reports published',match:' labels matched',restore:m.items.length===1?' line repaired':' lines repaired',audit:' proofs checked',incident:' reports resolved'}[m.mode]??' records restored'):fieldResult(m)
    show(celebrate?stories[id].reward+' star earned':caseName(m),
      `<p>${rule}</p><strong class="result">${icon('star')}${result}</strong>
      <p>${line}</p>${upcoming?'<p class="lead">'+handoff(upcoming)+'</p>':''}
      ${upcoming?btn('next',objective(upcoming).name+' '+icon('right')):btn('learn','Review discoveries')}
      ${celebrate?'':source(m)+btn('again','Replay the challenge','secondary')}`,
      {next:()=>walk(upcoming,true),learn:()=>journal(true),again:()=>playField(m,trailFor(m).length-1,true)},id,true)
    $('.heading small').textContent=stories[id].name+' · '+place
    if(celebrate)dialog.dataset.scene=trip?.scene??id
  }
  function conversation(m,review=false,reply=false){
    const id=m.id
    const [question,answer]={
      cafe:['Which price did you use?', 'I took the discount off the old price. The coupon says “today’s price”. Do those mean the same thing?'],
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
    if(reply)dialog.dataset.reply='true'
  }
  function receipt(m,line){
    const {now,change}=calculate(m),old=calculate(m,'original').change
    show('Repair the receipt',`<p>${line}</p><div class="receipt"><b>Sunrise Café</b>
      <span>Old menu <b>${money(m.base)}</b></span><span>Price rise (+${m.rise}%) <b>${money(now)}</b></span>
      <span>Coupon (−${m.cut}%) <b id="cut">−${money(old)}</b></span></div>
      <label for="base">Apply the coupon to ($)</label><form class="answer"><input inputmode="decimal" id="base" autocomplete="off" maxlength="18" placeholder="0.00" required><button class="primary">Apply</button></form>${tip}${source(m)}<div id="continue"></div>`,{
      next:()=>walk(m)
    },'cafe')
    dialog.classList.add('study')
    $('dialog form').onsubmit=e=>{
      e.preventDefault()
      if(readCents($('#base').value)!==cents(now)){
        $('#tip').textContent='Look for the price after the rise. That’s what the customer would pay without a coupon.'
        $('#base').select();return
      }
      $('#cut').textContent='−'+money(change);$('#cut').className='correct'
      if(cents(old)!==cents(change))$('#cut').insertAdjacentHTML('beforebegin','<s>−'+money(old)+'</s>')
      $('#tip').textContent=`That’s right. ${m.cut}% of ${money(now)} saves the customer ${money(change)}.`
      game.steps.cafe=3;save();refresh()
      e.target.hidden=true;$('label[for=base]').hidden=true
      $('#continue').innerHTML=btn('next','Fix the price board '+icon('right'))
      $('#continue button').focus()
    }
  }
  function decide(m,puzzle,finish){
    const {title,question,options,index,reason,hint}=puzzle
    const choices=options.map(([label,value],i)=>btn('pick'+i,`<small>${label}</small><b>${value}</b>`,'stub')).join('')
    let assisted=false,solved=false
    function pick(i){
      if(solved)return
      if(i!==index){
        m.review=hint;assisted=true;save()
        $('#tip').textContent=hint;return
      }
      solved=true
      const actions=dialog.querySelectorAll('.stub')
      for(const el of actions)el.disabled=true
      actions[i].classList.add('marked')
      $('#tip').textContent=reason
      $('#seal').innerHTML=btn('stamp',icon('check')+' Close the case')
      $('#seal button').focus()
    }
    show(title,`<p>${question}</p><div class="proof">${choices}</div>${tip}<div id="seal"></div>${source(m)}`,{
      pick0:()=>pick(0),pick1:()=>pick(1),stamp:()=>{if(solved)finish(assisted)}
    },m.id)
    dialog.className='study decision'
  }
  function challenge(m,practice=false,guided=false){
    const id=m.id
    let attempts=0,helpUsed=false
    function finish(assisted=false){
      const repeated=replay(id)
      if(!practice&&(!game.done.includes(id)||repeated)){
        if(!repeated)game.done.push(id)
        if(id==='cafe')delete game.steps.receipt
        game.focus=null;save();refresh()
      }
      if(practice){
        const order=mission(id)
        order.practiceStatus=practiceResult({guided,helpUsed,attempts,fromNotes:!!m.quote})
        if(order.practiceStatus==='Solved solo')delete order.review
        order.turn=(order.turn||0)+1;save()
      }
      reward(m,{practice,repeated,celebrate:!practice&&!repeated,assist:assisted||helpUsed||attempts>=2})
    }
    const puzzle=!practice&&decision(m)
    if(m.mode==='reverse'&&!practice){decide(m,puzzle,finish);return}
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
          attempts++;$('#tip').textContent='Try dividing '+money(m.paid)+' by '+remaining(m)+'%.';return
        }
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
      if(puzzle)decide(m,puzzle,finish)
      else finish()
    }
  }
  function reward(m,{practice,repeated,celebrate,assist}={}){
    const {now,total,change}=calculate(m),id=m.id
    const order=mission(id),turn=order.turn||0,extra=order.practice?.[turn]
    const exact=cents(now)+(id==='bank'?1:-1)*cents(change)===cents(total)
    const result=m.mode==='reverse'?discovery(m).trail:`${money(now)} ${id==='bank'?'+':'−'} ${money(change)} ${exact?'=':'≈'} ${money(total)}`
    const upcoming=next(),other=upcoming&&upcoming.id!==id
    const introduction=other&&step(upcoming.id)===0?handoff(upcoming):''
    show(practice?'That balances!':repeated?'Receipt restored':stories[id].reward+' star earned',`<p>${m.mode==='reverse'?discovery(m).rule:guidance(m)}</p><strong class="result">${icon('star')}${result}</strong>
      <p>${practice?'You used the same idea with different numbers.':restored[id]}</p>
      ${introduction?`<div class="handoff">${face(upcoming.id)}<span>${introduction}</span></div>`:''}
      ${upcoming?btn('next',objective(upcoming).name+' '+icon('right')):ready()?btn('festival','Join the Harbour Festival '+icon('right')):btn('learn','Review discoveries')}${btn('practice',extra?`Try my notes · Page ${extra.page}`:'Try practice numbers','secondary')}
      ${!celebrate&&!practice?btn('talk','Replay conversation with '+stories[id].name,'secondary'):''}
      ${id==='cafe'&&!practice?btn('replay','Replay the receipt hunt','secondary'):''}`,
      {next:()=>walk(upcoming,true),festival,talk:()=>conversation(order,true),learn:()=>journal(true),replay:()=>startHunt(order),practice:()=>challenge(nextPractice(order),true,assist)},id,true)
    if(celebrate)dialog.dataset.scene=id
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
      budget:()=>budget(),resume:()=>{close();remind()}
    })
    dialog.dataset.speaker=key
    $('.heading small').textContent=tag
    $('.heading').insertAdjacentHTML('afterbegin',face('player',key==='festival'))
  }
  function intro(first=false){
    const {id,mode}=game.missions[0],lead=stories[id]
    if(!prefs.calm){
      show(chapter,`<div class="subtitle" role="status"><small></small><strong></strong></div>
        <div class="duration" aria-hidden="true"><i></i></div>${btn('skip','Skip '+icon('right'))}`,
        {skip:()=>{close();if(!first)remind()}})
      dialog.dataset.speaker='brief'
      dialog.className='prologue'
      const start=isExcursion(game.missions[0])?6.25:0
      film={id,mode,first,start,time:start}
      advance(0)
      dialog.querySelector('.primary').focus({preventScroll:true})
      return
    }
    const firstStop='Find '+lead.name+' at '+(id==='archive'?archiveTrip(mode).start:lead.place)+'.'
    if(!fullChapter()){
      cinematic('brief','A case for Nori','Little Harbour  ·  Apprentice Detective',
        'You’re <b>Nori</b>, Little Harbour’s newest detective.<br><b>First lead</b> · '+firstStop,first?'close':'resume',first?'Take the case':'Back to my case')
      return
    }
    cinematic('brief',chapter,'Chapter 01  ·  Apprentice Detective',
      'You’re <b>Nori</b>, Little Harbour’s newest detective. Three mix-ups have put the Harbour Festival on hold. Solve them to open the festival!<br><b>First lead</b> · '+firstStop,
      first?'close':'resume',first?'Take the case':'Back to my case')
  }
  function advance(delta){
    if(!film)return
    film.time+=delta
    if(film.time>=filmLength){
      const {first}=film
      close()
      if(!first)remind()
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
        $('#tip').textContent='Add lunch and fruit first. Which is larger, the bill or the savings?'
        return
      }
      $('dialog form').hidden=true
      $('#tip').textContent='Budget checked! '+money(balance)+' − '+money(lunch)+' − '+money(basket)+' = '+(difference<0?'−':'')+money(amount/100)+(difference<0?' short.':' left.')
    }
  }
  function journal(knowledge=false){
    const actions={notes:()=>notes(),cases:()=>journal(),knowledge:()=>journal(true),festival,brief:()=>intro()}
    const history=(game.steps.filed||[]).map(({mission:m,missed},i)=>{
      const action='filed'+i
      actions[action]=()=>playField(m,trailFor(m).length-1,true)
      return knowledge?`<article><div class="topic"><b>${plan(m).topic}</b><small>Case solved</small></div>
        <p>${missed?missed+' reviewed twice':'First pass complete'}</p>${source(m)}${btn(action,'Review with Reed','secondary')}</article>`:
        btn(action,face('archive',true)+'<span>'+escape(caseName(m))+'<small>Replay · '+archiveTrip(m.mode).end+'</small></span>'+icon('star'),'row')
    }).join('')
    const pending=(game.steps.pending||[]).map(m=>'<small class="up-next">Up next with Reed · '+escape(caseName(m))+' · '+archiveTrip(m.mode).end+'</small>').join('')
    const rows=game.missions.map((m,index)=>{
      const id=m.id,done=game.done.includes(id),story=stories[id]
      actions[id]=()=>visit(id)
      const place=id==='archive'?destination(m,step(id)).place:story.place
      if(!knowledge)return btn(id,face(id,done)+'<span><small>'+(game.steps.filed?story.name:'Case 0'+(index+1))+' · '+place+'</small>' +escape(caseName(m))+'<small>'+(done&&!replay(id)?'Review solution':objective(m).name)+'</small></span>'+icon(done?'star':'right'),'row'+(next()===m?' current':''))+(id==='archive'?pending:'')
      const status=done?(m.practiceStatus||'Case solved'):step(id)?'Investigating':'New'
      const heading=`<div class="topic"><b>${m.mode?plan(m).topic:story.concept}</b><small>${status}</small></div>`
      if(!done)return '<article>'+heading+btn(id,objective(m).name+' '+icon('right'),'secondary')+'</article>'
      if(id==='archive'){
        const missed=game.steps.archiveDesk?.missed.length||0
        const unit=m.mode==='signal'?'signals answered':m.mode==='kit'?'instruments packed':m.mode==='incident'||m.mode==='wire'?'reports resolved':'records restored'
        return `<article>${heading}<p>${m.items.length} ${unit} · ${missed?missed+' reviewed twice':'First pass complete'}</p>${source(m)}${btn(id,'Review with Reed','secondary')}</article>`
      }
      if(isExcursion(m))return `<article>${heading}<p>${fieldRule(m)}</p><strong>${fieldResult(m)}</strong>${source(m)}${btn(id,'Review with '+story.name,'secondary')}</article>`
      const {rule,trail}=discovery(m)
      const extra=m.practice?.[m.turn||0]
      actions['test-'+id]=()=>challenge(nextPractice(m),true)
      return `<article>${heading}<p>${rule}</p><strong>${trail}</strong>
        ${m.review?'<p class="review">Check next time · '+escape(m.review)+'</p>':''}
        ${source(m)}${btn('test-'+id,extra?'Try my notes · Page '+extra.page:'Try new numbers','secondary')}</article>`
    }).join('')
    const summary=recap(next(),game.steps,game.done)
    const goal=fullChapter()?(ready()?'Festival open':chapter):'Cases from my notes'
    const tabs=`<div class="tabs"><button data-do="cases" aria-pressed="${!knowledge}">Cases</button><button data-do="knowledge" aria-pressed="${knowledge}">Discoveries</button><button data-do="notes">My notes</button></div>`
    const lead=knowledge&&game.missions.some(isExcursion)?'Revisit a clue or replay a challenge with your guide.':knowledge?'Solve a new example on your first try without hints to earn “Solved solo”.':
      (summary||'All cases solved. Open Discoveries to practise again.')
    show('Detective Notebook',tabs+`<p class="lead">${lead}</p>`+rows+history+
      (!knowledge&&ready()?btn('festival','Join the Harbour Festival'):'')+
      (!knowledge?btn('brief','Replay opening','secondary'):'')+
      `<small class="storage">${!saved?'Storage blocked. Keep this page open.':game.personal?'Notes and progress stay in this tab only.':'Starter cases save in this browser.'}</small>`,actions)
    dialog.className='notebook'
    $('.heading small').textContent=goal+' · '+score()
    $('.heading').insertAdjacentHTML('afterbegin',face('player',ready()))
  }
  function deskHeading(label){
    dialog.className='desk'
    $('.heading small').textContent=label
    $('.heading').insertAdjacentHTML('afterbegin',face('player'))
  }
  function casePreview({missions,warnings},draft,count){
    let first=0
    const actions={
      back:()=>notes(draft),
      begin:()=>{
        leaveMarket();save()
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
      $('[data-do=begin] span').textContent='Meet '+stories[missions[first].id].name+' first'
    })
    const multiple=missions.length>1
    show(multiple?'Choose your first case':'Your case is ready',
      (multiple?routeButtons(missions):'')+caseFiles(missions)+
      (warnings.length?'<details class="omitted"><summary>Import details ('+warnings.length+')</summary>'+warnings.map(w=>'<p class="caution">'+escape(w)+'</p>').join('')+'</details>':'')+
      (game.personal?'<small>Starting replaces your current notes and their progress.</small>':'')+
      btn('begin','<span>Meet '+stories[missions[0].id].name+(multiple?' first':'')+'</span>'+icon('right'))+
      btn('back','Change notes','quiet'),actions)
    deskHeading(count+' page'+(count===1?'':'s')+' · '+missions.length+' case'+(multiple?'s':''))
  }
  function notes(draft={},fieldSample=false){
    function example(sample,story=true){text.value=sample;choose(null);$('#stories').checked=story;text.focus()}
    show('Create an adventure',deskForm(!!ask(),game.personal),{
      preview:()=>scan(false),sample:()=>scan(true),field:()=>scan('field'),
      signals:()=>example(signalNotes),weather:()=>example(weatherNotes),trade:()=>example(tradeNotes),gazette:()=>example(pressNotes),
      forces:()=>example('Porter’s Five Forces\n1. Buyer power\n2. New entrants\n3. Industry rivalry\n4. Supplier power\n5. Substitutes'),
      timeline:()=>example(timelineSample),glossary:()=>example(glossarySample,false),passage:()=>example(passageSample),
      slip:()=>{text.value='Paid $60 after a 25% discount.';choose(null);scan(false)},
      restore:()=>{
        leaveMarket();write('sessionStorage',key,null)
        const starterSave=read('localStorage')
        game=starterSave||fresh(defaults)
        restorePosition(game.position)
        refresh();close()
        if(menu){started=!!starterSave;titleScreen()}else save()
      }
    })
    deskHeading('Nori’s desk')
    const input=$('#file'),text=$('#text'),drop=$('.drop')
    function choose(file){
      draft.file=file
      $('#filename').textContent=file?.name||'Choose a file or drop it here'
      if(!file)input.value=''
      else text.value=''
      $('#tip').textContent=''
    }
    $('#stories').checked=draft.storyCases??true
    text.value=draft.text||''
    choose(draft.file)
    input.onchange=()=>choose(input.files[0])
    text.oninput=()=>choose(null)
    drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag')}
    drop.ondragleave=()=>drop.classList.remove('drag')
    drop.ondrop=e=>{
      e.preventDefault();drop.classList.remove('drag')
      if(!input.disabled)choose(e.dataTransfer.files[0])
    }
    if(fieldSample)scan('field')
    async function scan(sample){
      if(!sample&&!draft.file&&!text.value.trim()){
        $('#tip').textContent='Choose a file, paste an example or try the sample PDF.'
        return
      }
      draft.text=text.value
      draft.storyCases=$('#stories').checked
      const version=revision
      const entry=$('.entry'),reading=$('#reading')
      function status(stage,detail){
        if(version!==revision)return
        reading.querySelector('h3').textContent=stage
        reading.querySelector('p').textContent=detail
      }
      entry.hidden=true;reading.hidden=false
      status('Reading your notes…','Looking for selectable text.')
      try{
        const file=sample?await samplePDF(sample==='field'):draft.file
        const pages=file?await parseFile(file,hosted?undefined:embeddedPDF):[draft.text.trim()]
        if(version!==revision)return
        const stages={
          retrieve:'Finding examples…',
          plan:ask()?'Matching clues on this Mac…':'Matching clues to residents…',
          maths:'Checking for maths cases…',
          archive:'Checking for archive records…',
          writeScene:'Writing a story on this Mac…',
          checkScene:'Checking each report against your notes…',
          lecture:'Connecting ideas from your notes…',
          archivePlan:ask()?'Choosing an archive task on this Mac…':'Sorting the archive records…',
          verify:'Checking the evidence…'
        }
        // A dismissed import must not start any further local model calls.
        const active=fn=>fn&&((...args)=>version===revision?fn(...args):undefined)
        const result=await prepareAdventure(pages,{
          ask:active(ask('plan')),askField:active(ask('field')),askMission:active(ask('missions')),
          storyCases:draft.storyCases,askStory:active(ask('missions')),
          rank:hosted&&prefs.ai&&available?active(rank):undefined,
          onStage:step=>status(stages[step],pages.length+' page'+(pages.length===1?'':'s')+' read')
        })
        if(version!==revision)return
        if(!result.missions.length)throw Error(!pages.some(p=>p.trim())?
          'I couldn’t read any text. Try a PDF with selectable text or paste a passage here.':
          'I read your notes but couldn’t verify a puzzle yet. Try two definitions, two if–then rules or three steps in order. Your current game is safe.')
        casePreview(result,draft,pages.length)
      }catch(error){
        if(version!==revision)return
        entry.hidden=false;reading.hidden=true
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
    if(!resuming)intro(true)
    const how=$('#how')
    how.hidden=started||prefs.calm
    how.innerHTML=(matchMedia('(pointer:coarse)').matches?
      'Tap to walk or use the stick.':
      'Walk with <kbd>WASD</kbd> or click the ground.')+(prefs.trail===false?'':' Follow the gold trail.')
    started=true;save();refresh()
    if(resuming)remind()
  }
  function titleScreen(){
    if(dialog.open)close()
    pause();exitMap();leaveMarket();save()
    menu=true
    hideCast()
    document.body.classList.add('menu')
    const label=started?'Continue Journey':'Start Adventure'
    const summary=started?(game.personal?'My notes':'Starter quests')+' · '+score()+' stars':'Nori’s first case · 3 maths mysteries'
    $('#start').innerHTML=icon(started?'star':'pin')+'<span>'+label+'<small>'+summary+'</small></span>'+icon('right')
  }
  $('#brand').innerHTML=logo
  $('#identity').innerHTML=face('player')
  $('#start').onclick=()=>enter(started)
  $('#field').innerHTML='<span class="duo">'+face('forest')+face('academy')+'</span><span>Biology &amp; ICT<small>Play two sample cases</small></span>'+icon('right')
  $('#field').onclick=()=>notes({},true)
  $('#import').innerHTML=icon('book')+'<span>Create My Adventure<small>Upload notes or try a sample</small></span>'+icon('right')
  $('#import').onclick=()=>notes()
  $('#settings').innerHTML=$('#prefs').innerHTML=icon('cog');$('#notes').innerHTML=icon('upload')+'My notes'
  $('#settings').onclick=$('#prefs').onclick=()=>{
    show('Play settings',`<label><input type="checkbox" id="calm" ${prefs.calm?'checked':''}> Reduce motion and hide map tools</label>
      <label><input type="checkbox" id="trail" ${prefs.trail===false?'':'checked'}> Show the gold quest trail</label>
      <label><input type="checkbox" id="reminders" ${prefs.reminders===false?'':'checked'}> Show a reminder when I return</label>
      ${hosted?`<label><input type="checkbox" id="ai" ${prefs.ai?'checked':''}> Use Apple AI when available</label>`:''}
      <p>Follow the gold trail or tap the portrait to walk automatically. Tap the ground to walk, drag to turn and pinch or scroll to zoom.</p><p>WASD to move, Shift to run, F for your quest, M for the map, N for the notebook, H for home. Q and E rotate the view. Escape cancels a route.</p>${btn('close',menu?'Back to menu':'Back to town')}${menu?'':btn('menu','Save & return to menu','secondary')}`,{menu:titleScreen})
    dialog.onchange=()=>{
      if(!$('#calm'))return
      prefs.calm=$('#calm').checked;prefs.trail=$('#trail').checked;prefs.ai=$('#ai')?.checked??prefs.ai
      prefs.reminders=$('#reminders').checked
      write('localStorage',key+'-prefs',prefs);refresh()
    }
  }
  $('#journal').onclick=()=>journal();$('#notes').onclick=()=>notes();target.onclick=quest.onclick=act
  refresh();titleScreen()
  function hideCast(){
    for(const npc of Object.values(actors))npc.visible=false
    for(const paper of papers)paper.update(false)
  }
  return {act,visit,leaveMarket,dismiss,hideCast,journal,advance,get film(){return film},get shopping(){return shopping},get calm(){return prefs.calm},
    get stars(){return game.done},
    get scenery(){return scenery},
    get guide(){return guide},get menu(){return menu},get trail(){return prefs.trail!==false},
    get collecting(){return hunt(next()?.id)},
    pick(ray){
      if(hunt(next()?.id)){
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
    frame(project,over,t,camera){
      const [x,z]=xy(),m=next(),collecting=hunt(m?.id)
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
