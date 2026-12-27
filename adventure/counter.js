import {calculate,cents,money,checkTotal,readCents} from '../src/maths.js'
import {icon} from '../src/icons.js'
import {mathSkill} from './adaptive.js'

// All amounts come from the same order as the price board and the notebook.
export function breakdown(m){
  const {now,change,total}=calculate(m)
  const oldSaving=calculate(m,'original').change
  const exact=cents(now)-cents(change)===cents(total)
  return {now,change,total,oldSaving,exact}
}
export function digit(value,key){
  if(key==='back')return value.slice(0,-1)
  if(key==='clear')return ''
  if(key==='.'&&!value)return '0.'
  if(key!=='.'&&!/^[0-9]$/.test(key))return value
  const next=value==='0'&&key!=='.'?key:value+key
  return /^\d{1,7}(\.\d{0,2})?$/.test(next)?next:value
}

const lunch=`<svg class="lunch" viewBox="0 0 180 88" aria-hidden="true" stroke-linejoin="round">
  <ellipse fill="#e9cf98" stroke="none" cx="92" cy="74" rx="82" ry="12"/>
  <g stroke="#703d29" stroke-width="3">
    <ellipse fill="#79c7bf" cx="124" cy="62" rx="47" ry="12"/>
    <path fill="#fff7df" fill-rule="evenodd" d="M143 29c32-8 31 30-3 30v-8c23 1 24-20 3-13Z"/>
    <path fill="#fff8dd" d="M94 25h56q-1 41-28 41T94 25Z"/>
    <ellipse fill="#bd6c38" cx="122" cy="26" rx="28" ry="8"/>
    <path fill="#fff3c7" stroke="none" d="M122 31q-23-8-9-8l9 2q15-5 13 0Z"/>
    <path class="steam" stroke="#b88055" fill="none" d="M114 13q-5-5 0-10m12 10q-5-6 0-10"/>
    <ellipse fill="#fffdf0" cx="61" cy="69" rx="55" ry="13"/>
    <path fill="#f9bf5b" d="M19 40l81 5v24q-50 8-81-3Z"/>
    <path fill="#ff7e74" d="M19 51q30 7 81 4v6q-51 6-81-4Z"/>
    <path fill="#fff9e9" d="M18 39l57-15q19 2 26 16v11q-4 10-12 0l-30 1q-9 15-15-2l-25-3Z"/>
    <path fill="#ec5148" d="M54 26q-4-14 11-14 19-2 15 13-8 19-26 1Z"/>
    <path fill="#65ac65" d="M65 15l-9-8 8 1 6-6 1 9 9 2Z"/>
  </g></svg>`
export const speaker=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h3l6-5v16l-6-5H3Z M16 9${on?'q3 3 0 6M19 5q7 7 0 14':'l6 6m0-6-6 6'}"/></svg>`

export function counter(m,{dialog,show,source,portrait,prefs,saveSound,sound=()=>{},stage,checkpoint,review,puzzle,complete,celebrate}){
  const {now,change,total,oldSaving,exact}=breakdown(m)
  const $=s=>dialog.querySelector(s)
  const button=(name,label,cls='')=>`<button type="button" class="${cls}" data-till="${name}">${label}</button>`
  let value='',replace=false,attempts=0,help=false,drag=null,dragged=false
  const rate='+'+m.rise+'%',off='−'+m.cut+'%'
  const wrap=`<div class="counter-body">
    <div class="milo-line"><span class="milo-mini">${portrait('cafe')}</span><div id="till-tip" role="status"></div></div>
    <div class="worktop"></div>
  </div>`
  show('Sunrise Café',wrap)
  dialog.className='counter'
  dialog.dataset.speaker='cafe'
  $('.heading small').textContent='MILO’S LUNCH COUNTER'
  $('.close').insertAdjacentHTML('beforebegin',button('sound','','till-sound'))
  const root=$('.counter-body'),work=$('.worktop')
  function soundIcon(){
    const el=$('.till-sound'),on=prefs.tillSound!==false
    el.innerHTML=speaker(on)
    el.setAttribute('aria-label','Cash register sound')
    el.setAttribute('aria-pressed',on)
  }
  soundIcon()
  function say(line,mood=''){
    $('#till-tip').textContent=line
    root.dataset.mood=mood
    $('.milo-mini').innerHTML=portrait('cafe',mood==='good')
    if(mood==='oops'){
      sound('retry')
      if(!prefs.calm)work.animate([0,-4,4,-2,0].map(x=>({transform:'translateX('+x+'px)'})),{duration:240})
    }
  }
  function focus(selector){
    $(selector)?.focus({preventScroll:true})
  }
  function slip(){
    const raised=stage!=='sort',applied=!['sort','coupon'].includes(stage)
    const price=(name,text,n)=>button(name,'<span>'+text+'</span><strong>'+money(n)+'</strong>','price')
    return `<section class="order-slip" aria-label="Lunch receipt">
      <div class="dish">${lunch}<strong>Lunch set</strong></div>
      ${price('old','Old menu',m.base)}
      ${raised?price('today','Today · '+rate,now):button('slot','Drop here','tear')}
      ${applied?'<div class="discount"><span>Coupon · '+off+'</span><strong>−'+money(change)+'</strong></div>':''}
      ${applied&&!exact?'<small>Rounded display. Only round the final price.</small>':''}
      ${applied?'<div class="due">Total <strong>'+(stage==='charge'?'?':money(total))+'</strong></div>':''}
      </section>`
  }
  function pieces(){
    const first=stage==='sort'
    work.innerHTML=slip()+`<div class="loose">
      ${button('coupon','<span>Coupon</span><strong>'+off+'</strong><span>Today only</span>','piece purple')}
      ${first?button('rise','<span>Menu update</span><strong>'+rate+'</strong><span>Price rise</span>','piece orange'):
        '<div class="matched">'+icon('check')+' Price updated</div>'}
      </div>`
    say(first?'Lunch used to cost '+money(m.base)+'. I raised the price by '+m.rise+'% before the sale. Tap the piece that goes on the receipt first.':
      'Today’s lunch costs '+money(now)+'. Which price gets the '+m.cut+'% discount? Tap it or drag the coupon onto it.')
  }
  function attach(piece,target){
    if(stage==='sort'){
      if(piece!=='rise'){
        if(piece==='coupon')review('Apply the price rise before the coupon.','base')
        say(piece==='coupon'?'The price went up first. Tap the menu update, then apply the coupon.':'Which happened first, the price rise or the discount? Tap that piece.','oops')
        return
      }
      sound('fit');stage='coupon';checkpoint(stage);pieces();focus('[data-till=old]');return
    }
    if(!target){say('Tap the price on today’s menu to apply the coupon.');return}
    if(target!=='today'){
      review('Take the coupon off the raised price.','base')
      say('That would save '+money(oldSaving)+' on yesterday’s lunch. This coupon is for today’s price.','oops')
      $('.order-slip').classList.add('show-old');return
    }
    sound('fit');stage='charge';checkpoint(stage);till();focus('.screen')
  }
  function till(){
    const keys=['7','8','9','4','5','6','1','2','3','.','0','back']
    work.innerHTML=slip()+`<div class="register">
      <div class="screen" role="status" tabindex="0"><small>TO PAY</small><output></output></div>
      <div class="keys">${keys.map(k=>button(k,k==='back'?'<span aria-label="Delete last digit">⌫</span>':k)).join('')}</div>
      <div class="bar">${button('clear','C')}${button('charge','Charge '+icon('right'))}</div>
      <div class="drawer" aria-hidden="true"></div>
    </div>`
    for(const el of work.querySelectorAll('.price'))el.disabled=true
    const helper=document.createElement('div')
    helper.className='till-help'
    helper.innerHTML=button('hint',icon('help')+' Hint')+source(m)
    work.querySelector('.order-slip').append(helper)
    say('The coupon saves the customer '+money(change)+'. How much do they owe? Enter the total and press Charge.','good')
    display()
  }
  function display(){
    $('output').textContent=value?'$'+value:'$ —'
    $('.screen').classList.toggle('long',value.length>7)
  }
  function key(k){
    if(replace&&k!=='back')value=''
    replace=false;value=digit(value,k);display();sound('tap')
    if(root.dataset.mood==='oops')say('I kept the coupon in place. Try the total again.')
  }
  function hint(mood){
    help=true
    if(!mood)review('Subtract the saving from today’s price.','total')
    say(exact?'Start at '+money(now)+' and take away '+money(change)+'. The difference goes into the till.':
      'Use '+money(m.base)+' × (1 + '+m.rise+'/100) × (1 − '+m.cut+'/100). Round the result to cents.',mood)
  }
  function charge(){
    const error=checkTotal(m,value)
    if(error){
      replace=true
      const amount=readCents(value)
      if(amount!==null){
        attempts++
        review(amount===cents(change)?'Subtract the saving to find the final price.':
          amount===cents(now)?'Apply the coupon after the rise.':'Check the price the coupon applies to.',
          mathSkill(m,amount))
      }
      if(amount===null)say('Use the keys to enter the price in dollars and cents.','oops')
      else if(attempts>=2)hint('oops')
      else if(amount===cents(change))say('That’s the saving. Take it off today’s menu price.','oops')
      else if(amount===cents(now))say('That’s the full price. Remember the coupon!','oops')
      else if(amount===cents(m.base)&&m.rise===m.cut)say('Equal percentages, different prices. The coupon takes off more than the rise added.','oops')
      else say(exact?'The till is '+(amount>cents(total)?'too high.':'too low.')+' Subtract the coupon from today’s price.':error,'oops')
      return
    }
    if(puzzle){
      stage='refund';checkpoint(stage);sound('fit');refund()
    }else settle()
  }
  function refund(){
    work.innerHTML=slip()+'<div class="loose refunds">'+puzzle.options.map(([label,price],i)=>
      button('guest'+i,'<span>'+label+'</span><strong>'+price+'</strong><span>Refund</span>','piece')).join('')+'</div>'
    for(const el of work.querySelectorAll('.price'))el.disabled=true
    say('Both guests ordered the same lunch. Who paid too much? Tap their receipt.','good')
    focus('[data-till=guest0]')
  }
  function settle(){
    stage='paid'
    complete(help||attempts>0)
    sound('paid')
    work.innerHTML=`<div class="served"><div class="pickup">${lunch}</div>
      <div class="thank"><span class="star-pop">${icon('star')}</span><strong>Order served!</strong></div></div>
      <div class="register paid">
        <div class="screen"><small>PAID</small><output>${money(total)}</output></div>
        <div class="printer"><div class="printed"><strong>Sunrise Café</strong><div>Lunch · ${money(now)}</div><div>Coupon · −${money(change)}</div>
        <strong>Total · ${money(total)}</strong><span>PAID</span></div></div>
        <div class="cash-box" aria-hidden="true"><i></i><i></i><i></i></div><div class="drawer"></div>
      </div>`
    say(puzzle?puzzle.reason:'Just right! The guest saved '+money(change)+' and paid '+money(total)+'. Lunch is back on!','good')
    root.insertAdjacentHTML('beforeend',button('serve','See the café '+icon('right'),'serve'))
    focus('.serve')
  }
  function render(){
    root.dataset.stage=stage
    if(stage==='charge')till()
    else if(stage==='refund')refund()
    else pieces()
  }
  function handle(name){
    if(name==='sound'){
      prefs.tillSound=prefs.tillSound===false
      saveSound();soundIcon();sound('tap');return
    }
    if(stage==='paid'){if(name==='serve')celebrate();return}
    if(stage==='sort'||stage==='coupon'){
      if(['old','today','slot'].includes(name))attach(stage==='coupon'?'coupon':'',name)
      else attach(name)
    }else if(stage==='charge'){
      if(name==='charge')charge()
      else if(name==='hint')hint()
      else key(name)
    }else if(stage==='refund'&&name.startsWith('guest')){
      if(name==='guest'+puzzle.index)settle()
      else{attempts++;review(puzzle.hint,'total');say(puzzle.hint,'oops')}
    }
    root.dataset.stage=stage
  }
  // Listeners belong to the transient counter, never to the shared modal.
  $('.till-sound').onclick=()=>handle('sound')
  root.onclick=e=>{
    const el=e.target.closest('[data-till]')
    if(el&&(!dragged||!e.detail))handle(el.dataset.till)
  }
  root.onpointerdown=e=>{
    dragged=false
    const el=e.target.closest('.piece')
    if(!el||stage==='refund'||e.button!==0||!e.isPrimary)return
    el.setPointerCapture(e.pointerId)
    const x=e.clientX,y=e.clientY
    const target=event=>{
      const hit=document.elementFromPoint(event.clientX,event.clientY)
      return hit?.closest('.price,.tear')||(stage==='sort'?hit?.closest('.order-slip'):null)
    }
    const reset=()=>{
      el.style.translate='';el.classList.remove('lifting')
      work.querySelector('.over')?.classList.remove('over')
      el.onpointermove=el.onlostpointercapture=el.onpointerup=null
      drag=null
    }
    el.onpointermove=event=>{
      const dx=event.clientX-x,dy=event.clientY-y
      if(!drag&&Math.hypot(dx,dy)<6)return
      drag=el.dataset.till
      el.classList.add('lifting');el.style.translate=dx+'px '+dy+'px'
      work.querySelector('.over')?.classList.remove('over')
      target(event)?.classList.add('over')
    }
    el.onlostpointercapture=reset
    el.onpointerup=event=>{
      const drop=target(event),piece=drag
      reset()
      if(!piece)return
      // The synthetic click following a drag must never spend the next piece.
      dragged=true
      if(drop){attach(piece,drop.dataset.till);root.dataset.stage=stage}
    }
  }
  root.tabIndex=-1
  root.onkeydown=e=>{
    if(stage!=='charge'||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('details'))return
    const k=e.key==='Backspace'?'back':e.key==='Delete'?'clear':e.key==='Enter'?'charge':e.key
    if(k==='charge'&&e.target.closest('button'))return
    if(!/^(?:[0-9.]|back|clear|charge)$/.test(k))return
    e.preventDefault()
    if(!e.repeat){focus('.screen');handle(k)}
  }
  render()
  focus(stage==='charge'?'.screen':stage==='refund'?'[data-till=guest0]':'.counter-body')
}
