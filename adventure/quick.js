import {calculate,money,problem,guidance,readCents} from '../src/maths.js'
import {mathSkill} from './adaptive.js'
import {fieldRule,missingLink} from './field.js'
import {remaining} from './casebook.js'

// Deduplicate after formatting. Equal savings and payments are common at 50% off.
export function amounts(answer,others){
  const rounded=money(answer)
  return [...new Set([rounded,...others.filter(x=>x>=0).map(money),money(answer+1),money(answer+2)])].slice(0,3)
}

export function question(m){
  if(m.id==='forest'){
    const {chain}=m
    const {prompt,choices}=missingLink(chain)
    return {prompt:chain.join(' → ')+'\n'+prompt,choices,hint:fieldRule(m)}
  }
  if(m.id==='academy'){
    const {volatile:ram,persistent:disk}=m
    return {prompt:'Byte lost an unsaved delivery list during a power cut. Where should Byte save the new list so it stays safe if the power goes out again?',
      choices:['Save the file to '+disk,'Keep it open in '+ram,'Add more '+ram+' and leave it unsaved'],hint:fieldRule(m)}
  }
  if(m.mode==='reverse')return {prompt:'After '+m.cut+'% off, Pip collected '+money(m.paid)+'. What was the original price?',
    choices:amounts(m.base,[m.paid*(1+m.cut/100),m.paid,m.paid*(1-m.cut/100)]),
    hint:'The receipt is '+remaining(m)+'% of the original price. Divide by that fraction.'}
  const {total,change,now}=calculate(m)
  return {prompt:problem(m),hint:guidance(m),
    choices:amounts(total,[m.id==='market'?change:calculate(m,'original').total,now,m.base,change])}
}

export function quickRound(m,{show,btn,dialog,escape,source,finish,review,cue}){
  const {prompt,choices,hint}=question(m)
  const order=[0,1,2],actions={}
  for(let i=2;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[order[i],order[j]]=[order[j],order[i]]
  }
  let assisted=false
  const buttons=order.map((n,i)=>{
    actions['abc'+i]=button=>{
      cue?.(n===0?'correct':'retry')
      if(n===0)return finish(assisted)
      assisted=true
      const skill=m.id==='forest'?'link'+(m.chain.length-1):m.id==='academy'?'save':
        mathSkill(m,readCents(choices[n]))
      review(hint,skill)
      button.classList.add('retry')
      dialog.querySelector('#tip').textContent=hint
    }
    return btn('abc'+i,escape(choices[n]),'token')
  })
  show('Quick quiz','<p class="quiz-prompt">'+escape(prompt)+'</p><div class="archive-options">'+buttons.join('')+'</div><p id="tip" role="status"></p>'+source(m),actions,m.id)
  dialog.className='study quick-quiz'
}
