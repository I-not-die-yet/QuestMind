import {offers,newPost,edition,turnPage} from './startup.js'

const badge={
  news:'<path fill="#fffef4" d="M9 9h30v32H10a5 5 0 0 1-5-5V17h4"/><path d="M10 17v19m5-21h18M15 32h18m-5-10h5m-5 5h5"/><path fill="#2eae97" d="M15 21h8v6h-8z"/>',
  ads:'<path fill="#ffbf5e" d="m12 27 5 14h7l-4-15z"/><rect x="5" y="16" width="15" height="14" rx="4" fill="#f38351"/><path d="M17 16 35 6v34L17 30z" fill="#fff7db"/><path d="M34 7v32M40 15l3-3m-3 11h5m-5 7 3 3"/>',
  pro:'<rect x="6" y="11" width="36" height="29" rx="5" fill="#4e93ce"/><path d="m24 5 4 10 11 1-8 8 2 11-9-5-10 5 3-11-8-8 11-1z" fill="#ffdc68"/>',
  shop:'<rect x="8" y="21" width="32" height="21" rx="2" fill="#ec845e"/><path d="M24 15C5 15 12-3 24 15c12-18 19 0 0 0" fill="#ffed9a"/><rect x="5" y="14" width="38" height="9" rx="2" fill="#fff6d7"/><path fill="#ffd055" d="M20 14h8v28h-8z"/>'
}
const art=key=>'<svg aria-hidden="true" viewBox="0 0 48 48">'+badge[key]+'</svg>'
// Drawn on the masthead. The boat departs as the edition goes to press.
const harbour=`<svg aria-hidden="true" class="post-sea" viewBox="0 0 480 80" preserveAspectRatio="xMidYMid slice" stroke="none">
 <path fill="#99dedb" d="M0 0h480v80H0z"/><circle fill="#ffec99" cx="363" cy="31" r="22"/>
 <path fill="#66b7ac" d="M0 38Q20-7 70 35T165 46L290 53Q345 24 369 48Q441-4 480 31V80H0Z"/>
 <path fill="#228898" d="M0 49h480v31H0z"/><path stroke="#acf0de" opacity=".8" d="M17 58h44m-20 8h45m253-9h49m-35 6h21m46 8h80M221 75h60"/>
 <g fill="#fff9d6"><path d="M403 51 410 8h14l8 43z"/><path fill="#e05e47" d="M407 25h20l2 11h-24zM404 9l13-8 13 8z"/><path fill="#2e505d" d="M408 10h18v6h-18zM393 50h50l9 6h-68z"/>
 <g class="post-boat"><path fill="#235062" d="M61 52h66l-13 12H71z"/><path d="M72 39h39l8 13H72z"/><path fill="#f9a750" d="M79 31h23v8H79z"/><path stroke="#2b6579" stroke-width="4" stroke-dasharray="4 5" d="M80 46h30"/></g></g></svg>`
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const sign=n=>(n>0?'+':'')+n

// Explain the printed ledger, without inferring what the player understood.
export function printFeedback(d,slots){
  const short=d.bill-d.income,lost=950-d.readers
  const title=[short>0?'$'+short+' short':'',lost>0?'Need '+lost+' more reader'+(lost===1?'':'s'):''].filter(Boolean).join(' · ')
  const offer={ads:'ad space',pro:'Pro tools',shop:'a gift shop item'}[d.row.channel]
  const used=slots.filter(k=>k===d.row.channel).length
  const unpaid=used-d.buyers
  let hint
  if(unpaid>0){
    hint=(d.buyers===1?'Only one buyer wanted ':'Only two buyers wanted ')+offer+'. '+
      (unpaid===1?'The extra tile earned $0.':'Both extra tiles earned $0.')
  }else if(short>0&&used<d.buyers){
    hint=used?'A second buyer would pay $'+d.rate+' for '+offer+'.':
      'You missed '+(d.buyers===1?'one order':'two orders')+' for '+offer+' at $'+d.rate+(d.buyers===1?'':' each')+'.'
  }else if(short>0){
    hint='You filled the only order for '+offer+'. Free news brings readers but earns $0.'
  }else{
    hint='You covered printing, but every paid tile costs readers.'
  }
  if(short>0){
    hint+=d.buyers===2?' Fill both orders and leave room for Free news.':
      ' Pair that order with a different $'+d.base+' tile and Free news.'
  }else hint+=' Replace '+(unpaid?'an unpaid':'a lower-paying')+' tile with Free news (+90 readers).'
  return {title,hint}
}

export function runPost(m,{dialog,show,btn,checkpoint,repeat,save,finish,source,miss,cue}){
  const state=repeat?newPost():(checkpoint.post??=newPost())
  const persist=()=>{if(!repeat)save()}
  function draw(){
    const d=edition(m,state),printed=state.printed,slots=state.slots
    const spare=3-slots.length
    const slotsHTML=Array.from({length:3},(_,i)=>{
      const key=slots[i]
      if(!key)return '<span class="space">+ '+(i+1)+'</span>'
      const tile=art(key)+'<b>'+offers[key].name+'</b>'
      return printed?'<span class="'+key+'">'+tile+'<em>+$'+d.sales[i]+'</em></span>':
        '<button class="'+key+'" aria-label="Remove '+offers[key].name+'" data-remove="'+i+'">'+tile+'<i>×</i></button>'
    }).join('')
    const tools=d.choices.map(key=>'<button data-offer="'+key+'" class="'+key+'" '+(!spare?'disabled':'')+'>'+
      art(key)+'<b>'+offers[key].name+'</b><small>'+sign(offers[key].readers)+' readers</small></button>').join('')
    const failure=printed&&!d.ok?printFeedback(d,slots):null
    const change=d.income-d.bill
    const report='<div class="post-report" role="status"><b>'+(failure?failure.title:escape(d.row.label)+' · +$'+change+' saved')+'</b><p>'+
      (failure?failure.hint:offers[d.row.channel].why)+'</p></div>'
    const planning='<div class="post-tools">'+tools+'</div>'
    const label=!printed?'Print edition':!d.ok?'Edit this edition':state.day===m.days.length-1?'Finish the run':'Start day '+(state.day+2)
    show('Harbour Post',
      '<div class="newsroom '+(printed?(d.ok?'shipped':'held'):'')+'">'+
      '<div class="post-title">'+harbour+'<strong>Day '+(state.day+1)+' / '+m.days.length+'</strong></div>'+
      '<div class="post-stat" aria-live="polite"><div><small>'+(printed?'Income / cost':'Printing cost')+'</small><b>'+(printed?'$'+d.income+' / ':'')+'$'+d.bill+'</b></div>'+
      '<div><small>Readers · 950 minimum</small><b class="'+(d.readers<950?'danger':'')+'">'+d.readers+'</b></div>'+
      '<div><small>Savings</small><b>$'+(state.profit+(printed&&d.ok?change:0))+'</b></div></div>'+
      '<p class="post-brief">'+d.headline+'</p><div class="post-rate">'+(d.buyers===2?'Two buyers will each pay $'+d.rate:'One buyer will pay $'+d.rate)+' for this. Other paid offers earn $'+d.base+' each. Free news earns $0.</div>'+
      '<div class="post-slots">'+slotsHTML+'</div></div>'+
      (printed?report:'<p class="post-help" role="status">'+(spare===3?'Tap a tile to fill a space. You can use it again.':spare?'Fill '+spare+' more space'+(spare===1?'':'s')+'. Tap a placed tile to remove it.':'Ready to print. Tap a placed tile to remove it.')+'</p>'+planning)+
      btn('print',label)+source(m),
      {print:()=>{
        if(slots.length!==3)return
        if(printed){
          const result=turnPage(m,state)
          if(result==='complete'){
            if(!repeat)delete checkpoint.post
            finish({readers:state.readers,profit:state.profit})
            return
          }
        }else{
          state.printed=true
          cue?.('print')
          cue?.(d.ok?'correct':'retry',.35)
          if(!d.ok)miss?.(d.row.id)
        }
        persist();draw()
      }},'archive',printed&&d.ok)
    dialog.className='study post-game'
    dialog.querySelector('.heading small').textContent=(m.practice&&m.days.length===1?'Focus edition':m.practice?'Practice':repeat?'Replay':'Business')+' · Castle'
    const action=dialog.querySelector('[data-do=print]')
    action.disabled=!!spare
    if(failure)action.scrollIntoView({block:'nearest'})
    if(printed)return
    const place=key=>{
      if(slots.length===3||!d.choices.includes(key))return
      slots.push(key)
      persist();draw()
      dialog.querySelector(slots.length===3?'[data-do=print]':'[data-offer="'+key+'"]').focus({preventScroll:true})
    }
    for(const el of dialog.querySelectorAll('[data-offer]')){
      el.onclick=()=>place(el.dataset.offer)
      el.draggable=true
      el.ondragstart=e=>e.dataTransfer.setData('text/plain',el.dataset.offer)
    }
    for(const el of dialog.querySelectorAll('.post-slots .space')){
      el.ondragover=e=>e.preventDefault()
      el.ondrop=e=>{e.preventDefault();place(e.dataTransfer.getData('text/plain'))}
    }
    for(const el of dialog.querySelectorAll('[data-remove]'))el.onclick=()=>{
      const [key]=slots.splice(Number(el.dataset.remove),1)
      persist();draw()
      dialog.querySelector('[data-offer="'+key+'"]').focus({preventScroll:true})
    }
  }
  persist();draw()
}
