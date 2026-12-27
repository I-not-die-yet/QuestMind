import {calculate,cents,money} from '../src/maths.js'
import {remaining} from './casebook.js'
import {speaker} from './counter.js'
import {stock} from './places.js'
import {icon} from '../src/icons.js'

export function sale(m){
  const {total,change}=calculate(m),reverse=m.mode==='reverse'
  const keep=remaining(m)
  const marks=[...new Set([0,10,20,25,30,40,50,60,70,75,80,90,100,m.cut,keep])].sort((a,b)=>a-b)
  const correct=[money(change),money(reverse?m.base:total)]
  const prices=[...new Set([...correct,money(reverse?m.paid:m.base),money(m.base+change),money(m.base+1),money(m.base+2)])]
    .slice(0,3).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)))
  return {marks,keep,correct,prices,total,change,reverse}
}

function basket({name,color}){
  const pear=name==='Pears',fill='#'+color.toString(16).padStart(6,'0')
  return `<svg class="hamper" viewBox="0 0 240 150" aria-hidden="true" stroke="#6b3621" stroke-width="3" stroke-linejoin="round">
    <ellipse cx="120" cy="139" rx="100" ry="9" stroke="none" fill="#58270750"/>
    <path fill="none" stroke-width="12" stroke="#ae622c" d="M44 102Q64 -58 193 68L200 100"/>
    ${[[69,71,-18],[115,55,13],[167,69,19],[98,86,-9],[143,85,-17]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})">
      <path fill="${fill}" d="${pear?'M-14 -19Q-9 -39 4 -34C22 -33 10 -21 26 -5C50 42 -39 42 -28 3Z':'M0 -23C40 -39 40 37 0 28C-44 38 -40 -42 0 -23Z'}"/>
      <path d="M0 -22L-3 -38" stroke-width="5" stroke-linecap="round"/><path fill="#649e35" d="M0 -31Q6 -49 26 -42Q23 -25 0 -31"/>
      <ellipse cx="-12" cy="-6" rx="5" ry="8" stroke="none" fill="#fffab48c"/></g>`).join('')}
    <path fill="#e89239" d="M23 86H217L199 138H41Z"/><path d="M31 107H209M40 125H200M64 92L73 137M176 92L167 137" stroke="#b95e28" stroke-width="5"/>
    <rect x="16" y="82" rx="8" width="208" height="17" fill="#ffc269"/>
    <path d="M28 87H210" stroke="#ffe19c" stroke-width="4"/>
    <rect x="80" y="100" width="80" height="33" rx="8" fill="#fff3cd"/>
    <text fill="#67361e" stroke="none" x="120" y="123" font-weight="900" font-size="18" text-anchor="middle">${name}</text></svg>`
}

export function stall(m,{show,dialog,prefs,saveSound,sound=()=>{},source,portrait,resume,repeated,checkpoint,review,complete,celebrate}){
  const {marks,keep,correct,prices,total,change,reverse}=sale(m)
  const $=sel=>dialog.querySelector(sel)
  const button=(key,text,cls='')=>`<button type="button" data-stall="${key}" class="${cls}">${text}</button>`
  let stage=resume?.stage||'cut',rate=resume?.rate??100,help=!!resume?.help
  const tags=resume?.tags?.slice()||[null,null]
  let active=tags[0]===null?0:1
  const save=()=>checkpoint({stage,rate,help,tags})
  const labels=['You save',reverse?'Original price':'You pay']
  show('Fruit stall',`<div class="bank-body stall-body" data-repeat="${!!repeated}">
    <div class="finn-line"><span class="finn-mini"></span><div role="status" id="pip-tip"></div></div>
    <div class="stall-window">
      <div class="orchard">${basket(stock(m).find(o=>o.match))}
        <div class="chalk"><small>${reverse?'Till slip':'Regular price'}</small><b>${money(reverse?m.paid:m.base)}</b><span>${m.cut}% off</span></div>
      </div>
      <div class="worktop"></div>
    </div>${source(m)}</div>`)
  dialog.className='bank-machine fruit-stall'
  dialog.dataset.speaker='market'
  $('.heading small').textContent='ORCHARD MARKET  ·  PIP'
  $('.close').insertAdjacentHTML('beforebegin',button('sound','','bank-sound'))
  const root=$('.stall-body'),deck=$('.worktop'),audio=$('.bank-sound')
  function speakerState(){
    const on=prefs.tillSound!==false
    audio.innerHTML=speaker(on)
    audio.setAttribute('aria-label','Stall sound')
    audio.setAttribute('aria-pressed',on)
  }
  speakerState()
  audio.onclick=()=>{prefs.tillSound=prefs.tillSound===false;saveSound();speakerState();sound('tap')}
  function say(line,mood=''){
    root.dataset.mood=mood
    $('.finn-mini').innerHTML=portrait('market',mood==='good')
    $('#pip-tip').textContent=line
  }
  function retry(line,skill){
    help=true;save();review(line,skill);sound('retry');say(line,'oops')
  }
  function cut(){
    say((reverse?'The shopper paid '+money(m.paid)+' after '+m.cut+'% off.':'This '+money(m.base)+' basket is '+m.cut+'% off.')+
      ' What percentage of the full price does the shopper pay? Set the slider.')
    deck.innerHTML=`<div class="fractions"><b></b><b></b></div>
      <div class="cutter">${button('less','−')}<input aria-label="Percentage paid" type="range" min="0" max="${marks.length-1}" value="${marks.indexOf(rate)}">${button('more','+')}</div>
      ${button('snip','Cut the coupon','primary')}`
    const slider=$('.cutter input')
    function set(i){
      rate=marks[i];slider.value=i
      const off=rate===keep?m.cut:+(100-rate).toFixed(6)
      slider.setAttribute('aria-valuetext',rate+'% paid')
      $('.fractions').style.setProperty('--share',rate+'%')
      $('.fractions b').textContent='Pay '+rate+'%'
      $('.fractions b+b').textContent='Save '+off+'%'
      $('[data-stall=less]').disabled=i===0
      $('[data-stall=more]').disabled=i===marks.length-1
    }
    set(marks.indexOf(rate))
    slider.oninput=()=>{set(+slider.value);save();sound('tap')}
    for(const [key,delta] of [['less',-1],['more',1]]){
      $('[data-stall='+key+']').onclick=()=>{set(+slider.value+delta);save();sound('tap')}
    }
    $('[data-stall=snip]').onclick=()=>{
      if(rate!==keep)return retry('The full price is 100%. Subtract the '+m.cut+'% discount and set “Pay” to what’s left.','share')
      stage='tag';save();sound('fit');tag();$('.price-slip').focus()
    }
  }
  function tag(){
    root.dataset.stage='tag'
    say((reverse?'The receipt shows '+money(m.paid)+', which is '+keep+'% of the original price.':'The shopper pays '+keep+'% of '+money(m.base)+'.')+
      ' Choose the amount for “'+labels[active]+'”. Tap a label to change it.')
    deck.innerHTML=`<div class="stickers">${prices.map((p,i)=>button('price'+i,p,'price-slip')).join('')}</div>
      <div class="tag-pair">${labels.map((text,i)=>button('tag'+i,'<small>'+text+'</small><b></b>','price-slot')).join('')}</div>
      ${button('stamp','Stamp the tags','primary')}`
    const slots=[...deck.querySelectorAll('.price-slot')],stamp=$('[data-stall=stamp]')
    function draw(){
      slots.forEach((el,i)=>{
        el.querySelector('b').textContent=tags[i]??'—'
        el.setAttribute('aria-pressed',i===active)
      })
      stamp.disabled=tags.includes(null)
    }
    function assign(value,i){
      tags[i]=value;active=1-i
      save();draw();sound('tap')
      say(tags.includes(null)?'Now set “'+labels[active]+'”.':'Check both tags, then stamp the order.')
    }
    slots.forEach((el,i)=>{
      el.onclick=()=>{active=i;draw()}
      el.ondragover=e=>e.preventDefault()
      el.ondrop=e=>{
        e.preventDefault()
        const price=e.dataTransfer.getData('text/plain')
        if(prices.includes(price))assign(price,i)
      }
    })
    deck.querySelectorAll('.price-slip').forEach((el,i)=>{
      el.draggable=true
      el.ondragstart=e=>e.dataTransfer.setData('text/plain',prices[i])
      el.onclick=()=>assign(prices[i],active)
    })
    draw()
    stamp.onclick=()=>{
      const wrong=tags.findIndex((p,i)=>p!==correct[i])
      if(wrong!==-1){
        active=wrong;draw()
        return retry(reverse?'Divide the till slip by '+keep+'% for the old price. The difference is the saving.':
          wrong===0?'The saving is '+m.cut+'% of '+money(m.base)+'.'+(correct[0]===correct[1]?' Use the same sticker twice.':''):'The customer pays the regular price minus the saving.',
          reverse?'reverse':wrong===0?'saving':'total')
      }
      stage='won';root.dataset.stage=stage
      complete(help);sound('paid')
      say('Sold! '+money(m.base)+' − '+money(change)+(cents(m.base)-cents(change)===cents(total)?' = ':' ≈ ')+money(total)+'.','good')
      deck.innerHTML=`<div class="sold-tag">SOLD</div><div class="market-bill">Saved ${money(change)} · Paid ${money(total)}</div>${button('deliver','Deliver the basket '+icon('right'),'primary')}`
      $('[data-stall=deliver]').onclick=celebrate
      $('[data-stall=deliver]').focus()
    }
  }
  root.dataset.stage=stage
  if(stage==='tag')tag()
  else cut()
}
