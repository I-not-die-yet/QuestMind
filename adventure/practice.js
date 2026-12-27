import {exercise,focusName,postPractice} from './adaptive.js'
import {runPost} from './post.js'
import {stories} from './field.js'
import {icon} from '../src/icons.js'

const normal=text=>text.trim().normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').replace(/’/g,"'")

// A single optional ticket. The original puzzle and its checkpoint stay intact.
export function focusPractice(pick,{show,btn,dialog,escape,letters,quick,save,resolve,back,cue}){
  const {m,ticket}=pick
  const {prompt,answers,why,proof}=exercise(pick)
  const name=focusName(pick)
  const assisted=()=>{
    if(!ticket.help){ticket.help=true;save()}
  }
  const line=proof?'<details class="focus-source"><summary>Check my notes · Page '+escape(proof.page)+'</summary><blockquote>'+escape(proof.quote)+'</blockquote></details>':''
  function watchSource(){
    const source=dialog.querySelector('.focus-source')
    if(source)source.querySelector('summary').onclick=assisted
  }
  function finish(){
    const helped=!!ticket.help
    resolve(helped)
    show(helped?'Reviewed together':'First try!', '<div class="focus-slip solved"><small>✓ '+name+'</small><strong>'+escape(why)+'</strong></div>'+
      '<p>'+(helped?'I saved this for another try in Discoveries.':'You got this one without help. I’ve crossed it off your practice list.')+'</p>'+
      btn('return','Continue '+icon('right'))+line,{return:back},m.id,true)
    dialog.className='focus-game'
    dialog.querySelector('.heading small').textContent=stories[m.id].name+' · Practice'
  }
  if(m.mode==='startup'&&!quick){
    return runPost(postPractice(pick),{show:(...args)=>{show(...args);watchSource()},btn,dialog,repeat:true,
      source:()=>line,miss:assisted,finish,cue})
  }
  const recall=answers.length===1
  const options=[...answers],actions={}
  for(let i=options.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[options[i],options[j]]=[options[j],options[i]]
  }
  function answer(text,button){
    if(normal(text)===normal(answers[0])){cue?.('correct');return finish()}
    cue?.('retry')
    assisted()
    if(button)button.disabled=true
    const hint=dialog.querySelector('#tip')
    hint.textContent=why+' Try again.'
    hint.scrollIntoView({block:'nearest'})
  }
  const choices=options.map((text,i)=>{
    actions['fit'+i]=button=>answer(text,button)
    return btn('fit'+i,escape(text),'token')
  }).join('')
  const controls=recall?'<form class="answer"><input aria-label="Missing word" required maxlength="128" autocomplete="off" placeholder="Missing word"><button class="primary">Check</button></form>':
    '<div class="focus-tokens'+(answers.some(x=>x.length>10)?' long':'')+'">'+choices+'</div>'
  const origin=m.mode==='startup'||m.mode==='incident'?'Practice report':proof?'From your notes':'New numbers'
  const caption=stories[m.id].name+' · '+(ticket.turn?'Try once more':'A step you retried')
  show(name,'<div class="focus-slip"><small>'+origin+'</small><strong>'+escape(prompt)+'</strong>'+
    (quick||recall?'':'<div class="fit-slot">'+icon('pin')+'Tap a tile or drop it here</div>')+'</div>'+
    controls+'<p role="status" id="tip"></p>'+line,actions,m.id)
  dialog.className='focus-game'
  dialog.querySelector('.heading small').textContent=caption
  watchSource()
  if(recall){
    const input=dialog.querySelector('form input')
    input.maxLength=Math.max(input.maxLength,answers[0].length)
    input.form.onsubmit=e=>{e.preventDefault();if(input.value.trim()){input.select();answer(input.value)}}
  }else if(quick)letters()
  else{
    const slot=dialog.querySelector('.fit-slot')
    let dragged
    for(const el of dialog.querySelectorAll('.token')){
      el.draggable=true
      el.ondragstart=e=>{dragged=el;e.dataTransfer.setData('text/plain','tile');slot.classList.add('ready')}
      el.ondragend=()=>{dragged=null;slot.classList.remove('ready')}
    }
    slot.ondragover=e=>{if(dragged)e.preventDefault()}
    slot.ondrop=e=>{e.preventDefault();dragged?.click()}
  }
}
