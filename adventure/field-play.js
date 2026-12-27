import {specimen} from './specimens.js'
import {chainScene} from './food-chain.js'
import {fieldRule,stories,subject,missingLink} from './field.js'
import {fieldTrails} from './places.js'

// Shuffled cards and device slots live only on the current desk. Leaving the
// desk retains the checkpoint and any earned star, never an incorrect answer.
export function fieldEncounter(m,step,{show,btn,source,dialog,advance,finish,repeat,checkpoint,save,miss,cue}){
  function draft(initial){
    const key=m.id+'Picks'
    return repeat?initial:(checkpoint[key]??=initial)
  }
  const persist=()=>{if(!repeat)save()}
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
    const problem=bio?'Nori, the food chain on our forest sign has faded. Can you follow the clues at both trail posts and put the animals back in order?':
      'I was updating the delivery list when the power went out. Now my changes are gone, and the drivers need their routes. Can you help?'
    const question=bio?'Which way do the arrows point?':'Did you save the list?'
    const answer=bio?'Follow the energy. An arrow goes from the food to the animal that eats it.':'I forgot to save my changes. Let’s see what happens if I save a copy on '+m.persistent+'.'
    const line=reply?'Nori · '+question:problem
    show(story.quest,`<p>${line}</p>${reply?'<p>'+answer+'</p>':''}${link(1)}${reply?'':btn('ask',question,'secondary')}`,
      {next:advance,ask:()=>meet(true)},m.id)
    dialog.dataset.speaker=m.id
    if(reply)dialog.dataset.reply='true'
  }
  if(!step)return meet()

  function explain(title,question,choices,correct,why,feedback,scene){
    const actions=scene?{watch:scene.toggle}:{}
    let solved=false
    const options=choices.map((label,i)=>{
      actions['reason'+i]=button=>{
        if(solved)return
        cue?.(correct===i?'correct':'retry')
        if(correct!==i){miss?.(bio?'link'+(m.chain.length-1):'save');tip(feedback);return}
        solved=true
        scene?.restore()
        button.classList.add('chosen')
        for(const option of dialog.querySelectorAll('.reason'))option.disabled=true
        tip(why)
        const end=dialog.querySelector('.seal')
        end.innerHTML=btn('finish',repeat?'See result':bio?'Wake the forest':'Restart the conveyor')
        end.firstChild.focus()
      }
      return btn('reason'+i,label,'secondary reason')
    }).join('')
    actions.finish=()=>{if(solved)finish()}
    desk(title,`${scene?.html||''}<div class="prediction"><p>${question}</p><div class="predictions">${options}</div>${hint}<div class="seal"></div></div>`,actions)
    scene?.mount(dialog)
  }

  if(bio){
    const {chain}=m,n=chain.length
    if(step<=2){
      const left=step===1,part=left?chain.slice(0,2):chain.slice(1)
      const text=left?'The first organism gets energy from sunlight. The arrow points to the animal that eats it.':
        'Look for the animal you saw on the west post. Follow the arrows to see what eats it next.'
      desk(left?'West post · Bite marks':'East post · Tracks',
        `<div class="specimen"><small>${left?'01   /   Meadow edge':'02   /   Forest floor'}</small><strong>${part.map(word=>'<span>'+specimen(word)+word+'</span>').join(' → ')}</strong></div>
        <p>${text}</p>${link(step+1)}`,{next:advance})
      return
    }
    const picks=draft([]),cards=n===4?[2,0,3,1]:[1,2,0]
    const actions={
      undo:()=>{picks.pop();draw();tip('')},
      check:()=>{
        if(picks.length!==n)return
        const wrong=picks.findIndex((value,i)=>value!==i)
        cue?.(wrong===-1?'correct':'retry')
        if(wrong!==-1){
          miss?.('link'+wrong)
          picks.length=wrong
          draw()
          tip(wrong===0?'Start with the producer. Which one captures energy from light?':
            'Keep the links that fit. What eats '+chain[wrong-1]+' directly? Check the two posts below.')
          return
        }
        const {meadow,prompt,why,choices}=missingLink(chain)
        const options=[choices[1],choices[0],choices[2]].slice(0,n-1)
        explain('Who eats what?',prompt,options,1,why,
          'Look at the broken arrow. Which animal used to eat “'+chain[n-2]+'”?',chainScene(chain,meadow))
      }
    }
    cards.forEach((v,i)=>actions['card'+i]=()=>{if(!picks.includes(v)){picks.push(v);tip('');draw()}})
    desk('Rebuild the food chain',`<p>Which one gets energy from sunlight? Tap it first, then follow the clues to show who eats what.</p>
      <div class="chain-bench" aria-live="polite"></div>
      <div class="organisms">${cards.map((v,i)=>btn('card'+i,specimen(chain[v])+chain[v],'token')).join('')}</div>
      <div class="field-actions">${btn('undo','Undo','secondary')}${btn('check','Check links')}</div>${hint}
      <details><summary>Read both posts</summary><p>West · ${chain.slice(0,2).join(' → ')}<br>East · ${chain.slice(1).join(' → ')}</p></details>`,actions)
    function draw(){
      persist()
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
    desk('Power-cut test',`<p>Byte now has the list open in ${ram} and a copy saved on ${disk}. Switch off the simulator to see which copy survives.</p>
      <div class="devices">${chip(ram,'Working copy')+chip(disk,'Saved copy')}</div>${hint}<div class="seal">${btn('power','Switch off the simulator')}</div>`,{
      power:()=>{
        off=true
        dialog.querySelector('.devices').innerHTML=chip(ram,'Copy lost',false)+chip(disk,'Still saved')
        tip(fieldRule(m))
        dialog.querySelector('.seal').innerHTML=link(2,'Go to the Warehouse')
        dialog.querySelector('[data-do=next]').focus()
      },
      next:()=>{if(off)advance()}
    })
    return
  }
  const units=[disk,ram],tasks=['Where should Byte save the list for tomorrow?', 'Which memory does the computer use while it calculates a route?']
  const slots=draft([null,null])
  const actions={test:()=>{
    if(slots.includes(null))return
    cue?.(slots[0]===0&&slots[1]===1?'correct':'retry')
    if(slots[0]!==0||slots[1]!==1){
      if(slots[0]!==0)miss?.('save')
      if(slots[1]!==1)miss?.('work')
      tip(slots[0]!==0?'The list disappeared when the power went out. Where can you save it so it stays there without power?':
        'The list is safe. Now choose the working memory the computer uses while it plans a route.')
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
        slots[i]=j;persist()
        for(const b of button.parentNode.children)b.setAttribute('aria-pressed',String(b===button))
        dialog.querySelector('[data-do=test]').disabled=slots.includes(null)
        tip('')
      }
      return btn(key,specimen(label)+label,'device-pick')
    }).join('')
    return `<div class="allocation"><b>${task}</b><div role="group" aria-label="${task}">${options}</div></div>`
  }).join('')
  desk('Save the delivery',`<p>The drivers need their routes. Choose a device for each job, then test what happens if the power goes out again.</p>${rows}${hint}${btn('test','Run blackout test')}`,actions)
  dialog.querySelectorAll('.device-pick').forEach((b,k)=>b.setAttribute('aria-pressed',slots[Math.floor(k/2)]===k%2))
  dialog.querySelector('[data-do=test]').disabled=slots.includes(null)
}
