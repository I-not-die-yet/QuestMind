import {calculate,cents,money} from '../src/maths.js'
import {decision} from './casebook.js'
import {speaker} from './counter.js'
import {icon} from '../src/icons.js'
import {vaultArt} from './vault.js'

// Match the lesson engine: never round year one's interest before applying year two.
export function ledger(m){
  const {now,total,change}=calculate(m)
  const first=m.base*m.rise/100
  const pocket=calculate(m,'original').total
  const gap=(cents(total)-cents(pocket))/100
  const books=gap>0?decision({...m,mode:'ledger',cut:0,page:m.page||1}):null
  return {now,total,first,change,pocket,gap,books}
}

// Small detents keep decimal rates from imported notes selectable without typing.
export function settings(rate){
  return [...new Set([0,+(rate/2).toPrecision(12),rate,Math.min(100,+(rate*1.5).toPrecision(12))])].sort((a,b)=>a-b)
}

export function machine(m,{show,dialog,prefs,saveSound,sound=()=>{},source,portrait,resume,repeated,checkpoint,review,complete,celebrate}){
  const {now,total,first,change,pocket,gap,books}=ledger(m)
  const rates=settings(m.rise),target=rates.indexOf(m.rise)
  let stage=resume?.stage||'load',index=resume?.index??1,help=!!resume?.help
  const $=s=>dialog.querySelector(s)
  const btn=(name,label,cls='')=>`<button type="button" data-bank="${name}" class="${cls}">${label}</button>`
  const save=()=>checkpoint({stage,index,help})
  const area=`<div class="bank-body" data-repeat="${!!repeated}">
    <div class="finn-line"><span class="finn-mini"></span><div role="status" id="bank-tip"></div></div>
    <div class="engine-room">
      <div class="safe">${vaultArt}
        <div class="readout"><span></span><output></output></div>
        ${btn('pull','<span>Pull</span>','lever')}
        <div class="shower" aria-hidden="true"></div>
      </div>
      <div class="bank-deck"></div>
    </div>
    ${source(m)}
  </div>`
  show('Money Machine',area)
  dialog.className='bank-machine'
  dialog.dataset.speaker='bank'
  $('.heading small').textContent='HARBOUR BANK  ·  FINN'
  $('.close').insertAdjacentHTML('beforebegin',btn('sound','','bank-sound'))
  const root=$('.bank-body'),deck=$('.bank-deck'),safe=$('.safe'),handle=$('.lever')
  function audioButton(){
    const on=prefs.tillSound!==false,el=$('.bank-sound')
    el.innerHTML=speaker(on)
    el.setAttribute('aria-label','Machine sound')
    el.setAttribute('aria-pressed',on)
  }
  audioButton()
  $('.bank-sound').onclick=()=>{prefs.tillSound=prefs.tillSound===false;saveSound();audioButton();sound('tap')}
  function say(text,mood=''){
    root.dataset.mood=mood
    $('.finn-mini').innerHTML=portrait('bank',mood==='good')
    $('#bank-tip').textContent=text
  }
  function screen(text,value){
    $('.readout span').textContent=text
    $('.readout output').textContent=value
    $('.readout').classList.toggle('compact',value.length>8)
  }
  function fly(from,to){
    if(prefs.calm)return
    const box=safe.getBoundingClientRect()
    const point=el=>{const b=el.getBoundingClientRect();return [b.left+b.width/2-box.left,b.top+b.height/2-box.top]}
    const [x,y]=point(from),[a,b]=point(to)
    for(let i=0;i<6;i++){
      const coin=document.createElement('i')
      $('.shower').append(coin)
      const frames=Array.from({length:17},(_,n)=>{
        const t=n/16,h=4*t*(1-t),dx=x+(a-x)*t+(i-2.5)*7*h,dy=y+(b-y)*t-(44+i*5)*h
        return {transform:'translate('+dx+'px,'+dy+'px) rotateY('+t*720+'deg)',opacity:Math.min(1,(1-t)*5)}
      })
      coin.animate(frames,{duration:560,delay:i*57,fill:'backwards'}).onfinish=()=>coin.remove()
    }
  }
  function note(text){
    help=true;save();review(text,'total');say(text,'oops');sound('retry')
  }
  function draw(focus=false){
    root.dataset.stage=stage
    handle.disabled=!['rate','inside','outside'].includes(stage)
    handle.setAttribute('aria-label',stage==='rate'?'Pull lever for year one':'Pull lever for year two')
    if(stage==='load'){
      screen('VAULT EMPTY','$0')
      say('Help me fund the town lights! Tap the deposit bag or drag it into the vault.')
      deck.innerHTML=btn('load',`<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#ffd16c" stroke="#733c25" stroke-width="3" d="M23 16 17 4Q23 1 31 5Q39 1 47 4L41 16C70 41 59 60 32 60S-5 41 23 16Z"/><path stroke="#af4327" stroke-width="6" d="M22 17H42"/><text x="32" y="49" font-size="30" text-anchor="middle" fill="#904826">$</text></svg><span>Deposit ${money(m.base)}<small>${m.rise}% per year · 2 years</small></span>`,'bag')
    }else if(stage==='rate'){
      screen('YEAR 1  ·  IN VAULT',money(m.base))
      say(index===target?'Rate locked in. Pull the red lever to run year one!':'Set the annual rate to '+m.rise+'% with − or +, then pull the red lever.')
      deck.innerHTML=`<div class="dial">${btn('minus','−')}<span><small>ANNUAL RATE</small>${rates[index]}%</span>${btn('plus','+')}</div>`
      for(const [name,label,limit] of [['minus','Decrease rate',0],['plus','Increase rate',rates.length-1]]){
        const key=$('[data-bank='+name+']')
        key.setAttribute('aria-label',label);key.disabled=index===limit
      }
    }else if(stage==='split'){
      screen('YEAR 1  ·  EARNED','+'+money(first))
      say('We earned '+money(first)+'! Where should it go before year two? Try either path.','good')
      deck.innerHTML=btn('inside','<span>↶ Reinvest<small>Back into the vault</small></span>','route')+btn('outside','<span>Take cash<small>Keep in pocket</small></span>','route')
    }else if(stage==='inside'||stage==='outside'){
      const kept=stage==='inside'
      screen('YEAR 2  ·  IN VAULT',money(kept?now:m.base))
      say((kept?'The vault now holds '+money(now)+'. ':money(first)+' is in your pocket. ')+'Pull the lever to earn '+m.rise+'% on the vault.')
      deck.innerHTML=`<span class="route-info">${kept?'Reinvested':'In pocket'}<strong>${money(first)}</strong></span>`+btn('switch','Change path')
    }else if(stage==='retry'){
      screen('VAULT + POCKET',money(pocket))
      say('Only '+money(m.base)+' earned interest again. The '+money(first)+' in your pocket earned nothing. Try putting it back.','oops')
      deck.innerHTML=btn('again','↶ Rewind to year two','bag')
    }else if(stage==='audit'){
      screen('YEAR 2  ·  EARNED','+'+money(change))
      const rounded=cents(now)+cents(change)!==cents(total)
      say(rounded?'Stamp the ledger for '+money(m.base)+' × (1 + '+m.rise+'/100)². Round only the final balance to cents.':
        'Year two started with '+money(now)+'. Add the new interest and stamp the ledger with the final balance.','good')
      deck.innerHTML=books.options.map(([,value],i)=>{
        const blue=(i+Math.round(m.base*100)+Math.round(m.rise))%2===0
        return btn('book'+i,'<span><small>'+(blue?'Blue':'Red')+' book</small>'+value+'</span>','ledger '+(blue?'blue':'red'))
      }).join('')
    }else{
      screen('BALANCE VERIFIED',money(total))
      say(gap>0?'Taking cash gives '+money(pocket)+'. Reinvesting gives '+money(total)+' — an extra '+money(gap)+' in interest!':'The interest earned interest too. Both totals round to the same amount.','good')
      deck.innerHTML='<span class="bank-seal">Verified</span>'+btn('lights',(repeated?'Back to Finn':'Light the town')+' '+icon('right'),'bag')
    }
    if(focus){
      const el=!handle.disabled&&index===target?handle:deck.querySelector('button:not(:disabled)')
      el.focus({preventScroll:true})
    }
  }
  function go(next,kind='fit'){
    stage=next
    if(next==='won')complete(help)
    else save()
    sound(kind);draw(true)
  }
  function win(){go('won','paid')}
  function pull(){
    if(handle.disabled)return
    if(stage==='rate'&&index!==target){
      say('The ledger says '+m.rise+'% per year. Adjust the rate before pulling.','oops');sound('retry');return
    }
    const cash=stage==='outside'
    if(cash){help=true;review('Leave year one’s interest in the account to earn interest on it.','interest')}
    if(stage==='rate')go('split')
    else if(cash)go('retry','retry')
    else if(books)go('audit')
    else win()
    if(!prefs.calm){
      $('.handle').animate([{translate:'0 0'},{translate:'0 106px',offset:.38},{translate:'0 0'}],{duration:460})
      fly($('.wheel'),$('.readout'))
    }
  }
  root.onclick=e=>{
    const button=e.target.closest('[data-bank]')
    if(!button||button.disabled||!root.contains(button)||(e.detail&&cancelled===button))return
    const action=button.dataset.bank
    if(action==='load'){
      fly(button,$('.wheel'));go('rate')
    }else if(action==='plus'||action==='minus'){
      index+=action==='plus'?1:-1
      sound('tap');save();draw()
      const next=$('[data-bank='+action+']')
      ;(index===target?handle:next.disabled?$('.dial button:not(:disabled)'):next).focus({preventScroll:true})
    }else if(action==='pull')pull()
    else if(action==='inside'||action==='outside'){
      fly($('.readout'),action==='inside'?$('.wheel'):button);go(action)
    }else if(action==='switch'||action==='again')go('split','tap')
    else if(action.startsWith('book')){
      if(action==='book'+books.index)win()
      else note(books.hint)
    }else if(action==='lights')celebrate()
  }
  // Tap and keyboard activation use native buttons. A drag commits on release only.
  let drag,cancelled
  root.onpointerdown=e=>{
    const el=e.target.closest('[data-bank=load],.lever:not(:disabled)')
    if(!el||!e.isPrimary||e.button!==0)return
    cancelled=null
    el.setPointerCapture(e.pointerId)
    drag={el,id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  root.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const x=e.clientX-drag.x,y=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(x,y)<7)return
    drag.moved=true
    if(drag.el===handle)$('.handle').style.translate='0 '+Math.max(0,Math.min(106,y*500/safe.clientWidth))+'px'
    else drag.el.style.translate=x+'px '+y+'px'
  }
  root.onpointercancel=root.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const {el,moved,y}=drag;drag=null
    el.style.translate='';$('.handle').style.translate=''
    if(!moved||e.type==='pointercancel')return
    const box=safe.getBoundingClientRect()
    const valid=el===handle?e.clientY-y>box.height*.21:
      e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom
    if(!valid)cancelled=el
  }
  draw()
}
