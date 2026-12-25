import {specimen} from './specimens.js'
import {fieldRule,stories,subject} from './field.js'
import {fieldTrails} from './places.js'

// Shuffled cards and device slots live only on the current desk. Leaving the
// desk retains the checkpoint and any earned star, never an incorrect answer.
export function fieldEncounter(m,step,{show,btn,source,dialog,advance,finish,repeat}){
  const bio=m.id==='forest',story=stories[m.id],notes=source(m)
  const link=(i,title)=>btn('next',title||fieldTrails[m.id][i].name)
  const hint='<p role="status" id="tip"></p>'
  const tip=s=>{dialog.querySelector('#tip').textContent=s}
  function desk(title,body,actions){
    show(title,body+notes,actions,m.id)
    dialog.className='study field-study'
    dialog.querySelector('.heading small').textContent=subject(m)+' · '+(bio?'Mountain Forest':step===2?'Warehouse':'Academy')
  }
  function meet(reply=false){
    const problem=bio?'Our forest trail went silent! Two trail posts still show who eats what. Can you put the links back together?':
      'The power cut wiped out my delivery list! If I add more '+m.volatile+', will it be safe next time?'
    const question=bio?'Which way do the arrows point?':'Did you save the list?'
    const answer=bio?'Follow the energy. An arrow goes from the food to the animal that eats it.':'I only had a working copy open. Let’s compare it with a file saved to '+m.persistent+'.'
    const line=reply?'Nori · '+question:problem
    show(story.quest,`<p>${line}</p>${reply?'<p>'+answer+'</p>':''}${link(1)}${reply?'':btn('ask',question,'secondary')}`,
      {next:advance,ask:()=>meet(true)},m.id)
    dialog.dataset.speaker=m.id
    if(reply)dialog.dataset.reply='true'
  }
  if(!step)return meet()

  function explain(title,question,choices,correct,why,feedback){
    const actions={}
    let solved=false
    const options=choices.map((label,i)=>{
      actions['reason'+i]=button=>{
        if(solved)return
        if(correct!==i){tip(feedback);return}
        solved=true
        button.classList.add('chosen')
        for(const option of dialog.querySelectorAll('.reason'))option.disabled=true
        tip(why)
        const end=dialog.querySelector('.seal')
        end.innerHTML=btn('finish',repeat?'Back to discoveries':bio?'Wake the forest':'Restart the conveyor')
        end.firstChild.focus()
      }
      return btn('reason'+i,label,'secondary reason')
    }).join('')
    actions.finish=()=>{if(solved)finish()}
    desk(title,`<p>${question}</p>${options}${hint}<div class="seal"></div>`,actions)
  }

  if(bio){
    const {chain}=m,n=chain.length
    if(step<=2){
      const left=step===1,part=left?chain.slice(0,2):chain.slice(1)
      const text=left?'The producer captures energy from light. Follow the arrow to its first consumer.':
        'These tracks continue from the first consumer. Each animal gets energy from the organism just before it.'
      desk(left?'West post · Bite marks':'East post · Tracks',
        `<div class="specimen"><small>${left?'01   /   Meadow edge':'02   /   Forest floor'}</small><strong>${part.map(word=>'<span>'+specimen(word)+word+'</span>').join(' → ')}</strong></div>
        <p>${text}</p>${link(step+1)}`,{next:advance})
      return
    }
    const picks=[],cards=n===4?[2,0,3,1]:[1,2,0]
    const actions={
      undo:()=>{picks.pop();draw();tip('')},
      check:()=>{
        if(picks.length!==n)return
        const wrong=picks.findIndex((value,i)=>value!==i)
        if(wrong!==-1){
          picks.length=wrong
          draw()
          tip(wrong===0?'Start with the producer. Which one captures energy from light?':
            'Keep the links that fit. What eats '+chain[wrong-1]+' directly? Check the two posts below.')
          return
        }
        const mid=n-2
        const choices=[chain[0],chain[n-1],chain[mid-1]].slice(0,n===3?2:3)
        explain('One missing link',`<b>${chain.join(' → ')}</b><br><br>Suppose <b>${chain[mid]}</b> disappears. Which organism loses a direct food source in this chain?`,
          choices,1,'Exactly. The arrow from '+chain[mid]+' points to '+chain[n-1]+'.',
          'Follow the arrow out of '+chain[mid]+'. The next animal gets energy from it.')
      }
    }
    cards.forEach((v,i)=>actions['card'+i]=()=>{if(!picks.includes(v)){picks.push(v);tip('');draw()}})
    desk('Rebuild the food chain',`<p>Tap in energy order. Start with the producer.</p>
      <div class="chain-bench" aria-live="polite"></div>
      <div class="organisms">${cards.map((v,i)=>btn('card'+i,specimen(chain[v])+chain[v],'token')).join('')}</div>
      <div class="field-actions">${btn('undo','Undo','secondary')}${btn('check','Check links')}</div>${hint}
      <details><summary>Read both posts</summary><p>West · ${chain.slice(0,2).join(' → ')}<br>East · ${chain.slice(1).join(' → ')}</p></details>`,actions)
    function draw(){
      const slots=chain.map((_,i)=>`<b class="${i<picks.length?'set':''}">${chain[picks[i]]||i+1}</b>`)
      dialog.querySelector('.chain-bench').innerHTML=slots.join('<span>→</span>')
      dialog.querySelectorAll('.token').forEach((b,i)=>b.disabled=picks.includes(cards[i]))
      dialog.querySelector('[data-do=undo]').disabled=!picks.length
      dialog.querySelector('[data-do=check]').disabled=picks.length!==n
    }
    draw()
    return
  }

  const ram=m.volatile,disk=m.persistent
  const chip=(label,data,lit=true)=>`<div class="chip ${lit?'on':''}"><i></i><b>${label}</b><span>${data}</span></div>`
  if(step===1){
    let off=false
    desk('Power-cut test',`<p>Byte has a working copy in ${ram} and a saved copy on ${disk}. Cut power to this simulator, then inspect both.</p>
      <div class="devices">${chip(ram,'Working copy')+chip(disk,'Saved copy')}</div>${hint}<div class="seal">${btn('power','Cut simulator power')}</div>`,{
      power:()=>{
        off=true
        dialog.querySelector('.devices').innerHTML=chip(ram,'Copy lost',false)+chip(disk,'Copy retained')
        tip(fieldRule(m))
        dialog.querySelector('.seal').innerHTML=link(2,'Go to the Warehouse')
        dialog.querySelector('[data-do=next]').focus()
      },
      next:()=>{if(off)advance()}
    })
    return
  }
  const units=[disk,ram],tasks=['Dispatch list · Keep after shutdown','Live route calculation · Working memory']
  const slots=[null,null]
  const actions={test:()=>{
    if(slots.includes(null))return
    if(slots[0]!==0||slots[1]!==1){
      tip(slots[0]!==0?'Power cut! The list was in working memory and vanished. Save it on a device that keeps files without power.':
        'The list survived. For the running calculation, choose working memory. Try the test again.')
      return
    }
    explain('Teach Byte',`“Would adding more ${ram} keep my list safe through a power cut?”`,
      ['Yes. More working space makes the copy permanent.','No. Save the list to '+disk+' before power goes off.'],
      1,'Right. More '+ram+' increases working space. It still needs power to keep its data.',
      'At the Academy, which copy was still there after we cut power?')
  }}
  const rows=tasks.map((task,i)=>{
    const options=units.map((label,j)=>{
      const key='slot'+i+j
      actions[key]=button=>{
        slots[i]=j
        for(const b of button.parentNode.children)b.setAttribute('aria-pressed',String(b===button))
        dialog.querySelector('[data-do=test]').disabled=slots.includes(null)
        tip('')
      }
      return btn(key,specimen(label)+label,'device-pick')
    }).join('')
    return `<div class="allocation"><b>${task}</b><div role="group" aria-label="${task}">${options}</div></div>`
  }).join('')
  desk('Save the delivery',`<p>Pick a device for each job, then test a blackout.</p>${rows}${hint}${btn('test','Run blackout test')}`,actions)
  for(const b of dialog.querySelectorAll('.device-pick'))b.setAttribute('aria-pressed','false')
  dialog.querySelector('[data-do=test]').disabled=true
}
