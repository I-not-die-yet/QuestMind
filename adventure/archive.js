import {arrangeShelf} from './shelf.js'
import {hintFor} from './ai/missions.js'
import {archiveTrip} from './places.js'
import {incidentFor} from './incidents.js'

export const timelineSample='1910 — Library opened.\n1880 — Pier opened.\n1902 — Tram arrived.'
export const glossarySample='Cove: a sheltered inlet.\nStrait: a narrow waterway between larger bodies of water.\nCape: a pointed headland.'
export const passageSample='The capital of Japan is Tokyo.\nThe capital of France is Paris.\nThe capital of Kenya is Nairobi.'
const clean=s=>s.normalize('NFKC').trim().replace(/\s+/gu,' ').replace(/’/g,"'").toLowerCase()
export const archiveMode=m=>m.mode==='incident'?'Market dispatch':m.mode==='audit'?'Proofread the edition':m.mode==='match'?'Match the labels':m.mode==='restore'?'Repair the passage':'Sort the records'
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const item=(m,id)=>m.items.find(v=>v.id===id)
const shuffled=(ids,avoid)=>{
  const cards=[...ids]
  for(let i=cards.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[cards[i],cards[j]]=[cards[j],cards[i]]
  }
  if(cards.join('')===avoid.join(''))cards.push(cards.shift())
  return cards
}

// Keep only IDs and counters in the tab's existing step checkpoints. The
// mission and its source evidence never change as the player practises.
export function newDesk(m){
  if(m.story)return {order:shuffled(m.solution,[]),deck:shuffled(m.solution,[]),missed:[],index:0,wrong:0}
  const order=m.mode==='order'?[...m.solution]:shuffled(m.solution,m.solution)
  return {order,deck:shuffled(m.solution,order),missed:[],index:0,wrong:0}
}
export function currentCard(m,state){
  return item(m,state.order[state.index]??state.missed[state.index-state.order.length])
}
function deskHint(m,state,expected){
  const picked=item(m,state.lastPick)
  if(m.mode==='incident'&&state.wrong===1)return incidentFor(expected)?.clue||'Check the detail that distinguishes this example from the others.'
  if(state.wrong>=2)return 'Check the original wording on page '+expected.page+'.'
  if(m.mode==='audit'&&picked&&picked.quote===expected.quote)return 'Look for the difference between the two descriptions. Which detail belongs to this heading?'
  if(m.mode==='audit'&&picked)return 'That heading belongs with “'+picked.target+'” Try another heading.'
  if(state.wrong===1&&picked){
    if(m.mode==='order'){
      const later=Number(picked.target)>Number(expected.target)
      return later?'That record comes later. Look for an earlier one.':'That record comes earlier. Look for a later one.'
    }
    if(picked.quote.length<=105)return 'Compare your pick with its own clue. “'+picked.quote+'” Try the highlighted clue again.'
  }
  return hintFor(m,expected.id,state.wrong)||(m.mode==='restore'?'Recall the term or open the word bank.':'Look for the detail that sets this clue apart.')
}
function missed(m,state,expected,id){
  if(!state.missed.includes(expected.id))state.missed.push(expected.id)
  state.wrong++
  state.lastPick=id
  return {correct:false,hint:deskHint(m,state,expected)}
}
// Compare locally. Neither the draft nor an unknown guess enters the save.
export function typeWord(m,state,text){
  const expected=currentCard(m,state)
  if(m.mode!=='restore'||!expected||!text.trim())return null
  const value=clean(text),pick=m.items.find(row=>clean(row.label)===value)
  return pick?placeCard(m,state,pick.id):missed(m,state,expected,null)
}
export function placeCard(m,state,id){
  const expected=currentCard(m,state)
  if(!expected||!item(m,id))return null
  if(expected.id!==id)return missed(m,state,expected,id)
  delete state.lastPick
  delete state.drawer
  delete state.proof
  delete state.decision
  delete state.confirmed
  delete state.evidenceDeck
  state.wrong=0
  state.index++
  if(state.index===state.order.length&&state.missed.length)state.deck=shuffled(m.solution,state.deck)
  return {correct:true,complete:!currentCard(m,state)}
}
const draftLabel='AI practice draft'
const draftText=row=>'<p class="draft-text"><b>'+draftLabel+'</b> · '+escape(row.report)+'</p>'
// Keep the heading hidden until the student chooses it. The full quote is in My notes.
const clue=row=>'<details class="source-clue"><summary>Compare with my notes · Page '+escape(row.page)+
  '</summary><p>'+escape(row.target)+'</p></details>'
export const archiveEvidence=(m,label='Inspect the evidence',sample='',compare=false)=>
  `<details class="archive-pages"><summary>${label}</summary>${sample}${m.items.map(row=>
    (compare&&row.origin==='generated'?draftText(row):'')+
    `<small>Page ${escape(row.page)}</small><blockquote>${escape(row.quote)}</blockquote>`).join('')}</details>`

export function archiveEncounter(m,step,{show,btn,source,dialog,advance,finish,repeat,checkpoint,save,quick=false,cue,makePractice}){
  const count=m.items.length,trip=archiveTrip(m.mode)
  const startup=m.mode==='startup',match=m.mode==='match'||startup,printing=m.mode==='restore',audit=m.mode==='audit'
  const incident=m.mode==='incident',kit=m.mode==='kit',wire=m.mode==='wire',signal=m.mode==='signal'
  const heading=()=>{dialog.querySelector('.heading small').textContent='Reed · '+trip.end}
  if(!step){
    function speak(reply){
      const line=reply?'Nori · Where do I look first?':trip.call
      const help=startup?'At the castle press, read what people will pay for today. Tap a tile to fill a space. Free news brings in readers, but it earns no money.':
        signal?'Cross the pier to New Island. Read the signal and choose the action that goes with it.':
        kit?'Head west to the Academy. Read the crew’s request, then pack one instrument at a time.':
        wire?'Go east to the castle press. Match each message to a heading. If Reed asks for proof, find the line in your notes.':
        incident?'Follow the path south to Pip at the market. Read one report at a time and apply the idea that fits.':
        audit?'Head east to the castle press. Turn the heading wheel until the label fits, then stamp the proof.':
        match?'Go to the blue drawers beside the Academy. Read the description on a drawer, then choose the word it describes.':
        printing?'Follow the path east to the red press. Type the missing word or open the word bank.':
        'Look for a green lid and a gold lock. Take the records across the long pier to New Island.'
      const next=startup?'Run the newspaper':signal?'Cross to New Island':incident?'Meet Pip at the market':match||kit?'Go to the Academy':printing||audit||wire?'Go to the castle press':'Find the dock chest'
      const itinerary=[trip.start,...(m.mode==='order'?['Dock chest']:[]),trip.end]
      show(trip.title,`<div class="trip-path">${itinerary.join(' <span>→</span> ')}</div><p>${line}</p><p>${reply?help:escape(m.objective)}</p>`+
        btn('next',next)+(reply?'':btn('ask','Where do I look first?','secondary')),
        {next:advance,ask:()=>speak(true)},m.id)
      dialog.dataset.speaker=m.id
      dialog.dataset.trip=m.mode
      dialog.querySelector('.heading small').textContent='Reed · '+trip.start
      if(reply)dialog.dataset.reply='true'
    }
    return speak(false)
  }
  if(step===1&&m.mode==='order'){
    show('Inside the dock chest',`<p>Read these ${count} records. On New Island, swap them into ${m.objective.includes('step')?'step':'date'} order to refill the shelf.</p>
      <div class="archive-folio">${m.items.map(v=>`<blockquote>${escape(v.quote)}<small>Page ${v.page}</small></blockquote>`).join('')}</div>`+
      btn('next','Take the records to New Island'),{next:advance},m.id)
    dialog.querySelector('.heading small').textContent='Reed · Harbour'
    return
  }
  const state=repeat?newDesk(m):(checkpoint.archiveDesk??=newDesk(m))
  const persist=()=>{if(!repeat)save()}
  const byId=id=>item(m,id)
  function dispatch(card){
    const review=state.index>=count
    const alternate=!!repeat!==review
    const report=incidentFor(card,alternate)
    const label=review?'Second look · '+(state.index-count+1)+' of '+state.missed.length:
      (report?'Report ':'Example ')+(state.index+1)+' of '+count
    const origin=report?(card.origin==='generated'&&!alternate?draftLabel:'Practice story'):'From your notes'
    const slip='<div class="dispatch-slip"><small>'+label+' · '+origin+
      '</small><strong>'+escape(report?.text??card.target)+'</strong>'+
      (m.story?clue(card):'')+'</div>'
    function panel(title,body,actions,happy=false){
      show(title,body+source(m),actions,'market',happy)
      dialog.className='study field-study archive-study incident'
      dialog.querySelector('.heading small').textContent='Pip · Market'
    }
    function next(){
      if(currentCard(m,state)!==card)return
      placeCard(m,state,card.id)
      persist()
      draw()
    }
    if(state.decision&&report){
      const good=state.decision===1
      const actions={}
      const choices=(good?[report.act,report.miss]:[report.miss,report.act]).map((text,i)=>{
        const key='act'+i
        actions[key]=()=>{
          if(currentCard(m,state)!==card||!state.decision)return
          cue?.(text===report.act?'correct':'retry')
          if(text!==report.act){
            if(!state.missed.includes(card.id))state.missed.push(card.id)
            persist()
            const tip=dialog.querySelector('#tip')
            tip.textContent=report.setback+' Try another plan.'
            tip.scrollIntoView({block:'nearest'})
            return
          }
          panel('A plan for Pip','<div class="dispatch-slip accepted"><small>✓ Decision made</small><strong>'+
            escape(report.act)+'</strong><p>'+escape(report.result)+'</p></div>'+
            btn('resolve',state.index+1===count+state.missed.length?'Finish the shift':'Read the next report'),{resolve:next},true)
        }
        return btn(key,escape(text),'token')
      }).join('')
      panel('What should Pip do?',slip+'<p><b>'+escape(card.label)+'</b> · '+escape(report.reason)+'</p>'+
        '<p>'+escape(report.goal)+'</p><div class="dispatch-actions">'+choices+'</div><p role="status" id="tip"></p>',actions)
      return
    }
    const actions={}
    // A lone definition cannot borrow unrelated terms from another case.
    // Use words in this same clue as distractors, or keep recall if none fit.
    const lone=quick&&printing&&count===1
    const words=lone?[...new Set(card.target.match(/[\p{L}]{3,}/gu)||[])]
      .filter(word=>clean(word)!==clean(card.label)).sort((a,b)=>b.length-a.length).slice(0,2):[]
    const labels=words.length?shuffled([card.label,...words],[]):null
    const recall=printing&&(!quick||lone&&!labels)
    const options=(labels||state.deck).map((id,i)=>{
      const key='record'+i
      actions[key]=()=>{
        if(currentCard(m,state)!==card||state.decision)return
        cue?.(id===card.id?'correct':'retry')
        if(id!==card.id){
          missed(m,state,card,id)
          persist()
          feedback()
          return
        }
        if(!report)return next()
        state.decision=Math.random()<.5?1:2
        persist()
        dispatch(card)
      }
      return btn(key,escape(byId(id).label),'token')
    }).join('')
    function feedback(){
      const el=dialog.querySelector('#tip')
      el.textContent=state.wrong>=2?'Look again at this line from your notes. “'+card.quote+'”':deskHint(m,state,card)
      el.scrollIntoView({block:'nearest'})
    }
    panel(report?'Which force is at work?':'Which concept fits?',slip+'<div class="archive-options">'+options+'</div>'+
      '<p role="status" id="tip"></p>',actions)
    if(state.wrong)feedback()
  }
  // Start while the student continues filing. No new model text goes into
  // the checkpoint. Returning later still works with the source-only review.
  const confusions=new Map()
  let practice
  function preparePractice(card,wrong){
    if(!wire||repeat||state.index>=count)return
    // Keep the first comparison for each missed card, even when the player
    // skips the model. Only the first mistake can start a generation job.
    if(!confusions.has(card.id))confusions.set(card.id,wrong)
    if(!makePractice||state.missed.length||practice)return
    const job=practice={card,wrong,pending:true,controller:new AbortController()}
    job.done=Promise.resolve().then(()=>makePractice(card.id,wrong,job.controller.signal))
      .catch(()=>undefined).then(text=>{job.pending=false;job.text=text})
  }
  function waitForPractice(card){
    const job=practice
    show('Second look','<p role="status">Reed is checking a new example against your notes…</p>'+
      btn('useNotes','Practise with my notes now','secondary'),{useNotes:()=>{
        job.controller.abort()
        practice=undefined
        newsroom(card)
      }},m.id)
    heading()
    const button=dialog.querySelector('[data-do=useNotes]')
    job.done.then(()=>{
      if(practice===job&&dialog.open&&button&&dialog.querySelector('[data-do=useNotes]')===button&&
        currentCard(m,state)===card)newsroom(card)
    })
  }
  // The model never supplies a button, a correct choice or a source line.
  function newsroom(card){
    const review=state.index>=count
    const confused=review&&byId(confusions.get(card.id))
    const retry=review&&practice?.card===card
    if(retry&&practice.pending)return waitForPractice(card)
    const fresh=retry&&practice.text
    const example=fresh?{...card,report:fresh,origin:'generated'}:card
    const reverse=!fresh&&!!repeat!==review
    const generated=example.origin==='generated'
    const supporting=!!state.evidenceDeck
    const pickLine=reverse||supporting
    const position=review?'Second look · '+(state.index-count+1)+' of '+state.missed.length:
      (signal?'Signal ':kit?'Request ':'Report ')+(state.index+1)+' of '+count
    const origin=fresh?'New example · '+draftLabel:reverse?'From your notes':generated?draftLabel:kit?'Crew request':'Note excerpt'
    const title=pickLine?(signal?'Which signal calls for this?':kit?'What does it measure?':'Which line supports it?'):
      fresh?'Which of the two fits?':signal?'Send a response':kit?'Pack the survey kit':'Pick the missing heading'
    const headline=reverse?card.label:example.report
    const report='<div class="dispatch-slip"><small>'+position+' · '+origin+'</small>'+
      '<strong>'+escape(headline)+'</strong>'+
      (supporting?'<p class="note-strip">Heading · '+escape(card.label)+'</p>':
       generated&&!reverse?clue(card):'')+'</div>'
    const stamps='<div class="shipment" aria-label="Progress">'+state.order.map((id,i)=>
      '<span class="'+(i<state.index?'sent':id===card.id?'here':'')+'">'+(i<state.index?'✓':i+1)+'</span>').join('')+
      '<b>'+Math.min(count,state.index)+' / '+count+(signal?' sent':kit?' packed':' filed')+'</b></div>'
    const panel=(title,html,actions,happy)=>{
      show(title,stamps+html+source(m),actions,m.id,happy)
      dialog.className='study field-study archive-study incident '+m.mode
      heading()
    }
    if(state.confirmed){
      panel(signal?'Response sent':kit?'Ready for the ferry':'Cleared for print',
        '<div class="dispatch-slip accepted">'+(generated&&!reverse?draftText(example):'')+
        '<small>✓ '+escape(card.label)+' · Page '+card.page+'</small><strong>'+escape(card.quote)+'</strong>'+
        (confused?'<p>Compare with your earlier choice · Page '+confused.page+'<br>'+escape(confused.quote)+'</p>':'')+'</div>'+
        btn('resolve',state.index+1===count+state.missed.length?(signal?'Review the log':kit?'Check the kit':'Check the edition'):'Next message'),
        {resolve:()=>{
          if(!state.confirmed||currentCard(m,state)!==card)return
          placeCard(m,state,card.id);persist();draw()
        }},true)
      return
    }
    function feedback(){
      const picked=byId(state.lastPick)
      const tip=dialog.querySelector('#tip')
      tip.textContent=state.wrong>=2?'Look again at page '+card.page+'. “'+card.quote+'”':
        pickLine?'That line belongs to '+picked.label+'. Try a different line.':
        picked.label+' · '+picked.target+'. Look for the difference in this message.'
      tip.scrollIntoView({block:'nearest'})
    }
    const actions={}
    const headings=fresh?state.deck.filter(id=>id===card.id||id===practice.wrong):state.deck
    const options=(state.evidenceDeck||headings).map((id,i)=>{
      const key='record'+i
      actions[key]=()=>{
        if(currentCard(m,state)!==card||state.confirmed||supporting!==!!state.evidenceDeck)return
        cue?.(id===card.id?'correct':'retry')
        if(id!==card.id){
          preparePractice(card,id)
          missed(m,state,card,id);persist();feedback();return
        }
        if(wire&&generated&&!pickLine){
          state.evidenceDeck=shuffled(m.solution,[])
          state.wrong=0
          delete state.lastPick
        }else state.confirmed=true
        persist();draw()
      }
      const label=pickLine?byId(id).target:byId(id).label
      return btn(key,escape(label),'token')
    }).join('')
    panel(title,report+'<div class="'+(pickLine?'dispatch-actions':'archive-options')+'">'+options+'</div>'+
      '<p role="status" id="tip"></p>',actions,false)
    if(state.wrong)feedback()
  }
  function drawers(confirmation){
    const actions={}
    const rows=state.order.map((id,i)=>{
      const row=byId(id)
      if(i<state.index)return `<div class="labelled"><b>✓ ${escape(row.label)}</b> ${escape(row.target)}</div>`
      actions['drawer'+i]=()=>{
        // Only reorder unsolved targets. IDs, quotes and solved pairs stay intact.
        state.order.splice(i,1)
        state.order.splice(state.index,0,id)
        state.drawer=true
        persist();draw()
      }
      return btn('drawer'+i,'<span>'+escape(row.target)+'</span><b aria-hidden="true">+</b>','drawer')
    }).join('')
    show('The card catalogue',`<small role="status">${confirmation}${state.index} of ${count} labelled</small><p>Tap a description to open the drawer. Then choose the label that belongs on it.</p><div class="drawers">${rows}</div>`+source(m),actions,m.id)
    dialog.className='study archive-study'
    heading()
  }
  function draw(confirmation=''){
    const card=currentCard(m,state)
    if(startup&&!card)return finish()
    if(kit||wire||signal){
      if(card)return newsroom(card)
      const list=state.order.map(id=>'<li>✓ '+escape(byId(id).label)+'</li>').join('')
      const reviewed=state.missed.length?'<p>You revisited '+state.missed.length+' tricky '+(state.missed.length===1?'concept':'concepts')+'.</p>':''
      show(signal?'All signals answered':kit?'Kit packed':'Edition ready','<ul class="manifest">'+list+'</ul>'+reviewed+
        btn('finish',repeat?'See result':trip.finish)+source(m),{finish},m.id,true)
      heading()
      return
    }
    if(incident&&card)return dispatch(card)
    if(incident){
      const review=state.missed.length
      show('Shift complete','<p>All '+count+(incidentFor(m.items[0])?' reports solved.':' examples matched.')+(review?' You revisited '+review+' tricky '+(review===1?'concept':'concepts')+'.':'')+'</p>'+
        btn('finish',repeat?'See result':trip.finish)+source(m),{finish},'market',true)
      return
    }
    if(!card){
      const n=state.missed.length
      const detail=n?'You revisited '+n+' tricky '+(n===1?'record':'records')+' and placed every one.':'Every record is in place.'
      const proof=printing||audit?'<div class="proof-sheet">'+m.items.map(v=>audit?
        '<p><b>✓ '+escape(v.label)+'</b><br>'+escape(v.target)+'</p>':'<p>'+escape(v.quote)+'</p>').join('')+'</div>':''
      show(match?'Every drawer labelled':printing||audit?'Ready to print':'All records restored',`<p class="accepted" role="status">✓ ${detail}</p>`+proof+btn('finish',repeat?'See result':trip.finish)+source(m),
        {finish},m.id,true)
      heading()
      return
    }
    const review=state.index>=count
    if(!quick&&m.mode==='order'&&!review){
      arrangeShelf(m,state,{show,dialog,btn,source,escape,persist,place:id=>placeCard(m,state,id),draw,cue})
      heading()
      return
    }
    if(!quick&&match&&!review&&!state.drawer&&!state.wrong)return drawers(confirmation)
    const unit=startup?'Model':audit?'Proof':printing?'Line':match?'Drawer':'Record'
    const progress=review?'Second look · '+(state.index-count+1)+' of '+state.missed.length:unit+' '+(state.index+1)+' of '+count
    const question=m.mode==='order'?(m.objective.includes('step')?'Step ':'Year ')+card.target:card.target
    const prompt=audit?'Which heading fits this evidence?':m.mode==='order'?'Which record goes here?':match&&!quick?'Which label belongs on this drawer?':match?'Which term fits this definition?':'What belongs in the gap?'
    const actions={}
    function respond(result){
      if(!result)return
      cue?.(result.correct?'correct':'retry')
      persist()
      if(result.correct){
        const verb=quick?'Correct':audit?'Stamped':printing?'Repaired':match?'Label attached':'Filed'
        return draw('<span class="accepted seal">✓ '+verb+'</span>')
      }
      feedback(result.hint)
    }
    // A lone definition cannot borrow unrelated terms from another case.
    // Use words in this same clue as distractors, or keep recall if none fit.
    const lone=quick&&printing&&count===1
    const words=lone?[...new Set(card.target.match(/[\p{L}]{3,}/gu)||[])]
      .filter(word=>clean(word)!==clean(card.label)).sort((a,b)=>b.length-a.length).slice(0,2):[]
    const labels=words.length?shuffled([card.label,...words],[]):null
    const recall=printing&&(!quick||lone&&!labels)
    const options=(labels||state.deck).map((id,i)=>{
      const key='record'+i
      actions[key]=()=>{
        if(currentCard(m,state)!==card)return
        respond(labels?typeWord(m,state,id):placeCard(m,state,id))
      }
      return btn(key,escape(labels?id:byId(id).label),'token')
    }).join('')
    function feedback(message){
      if(match&&!review){
        const back=dialog.querySelector('[data-do=back]')
        if(back)back.hidden=true
      }
      const tip=dialog.querySelector('#tip')
      tip.textContent=message
      if(state.wrong>=2){
        const proof=dialog.querySelector('.archive-proof')
        proof.hidden=false
        proof.textContent=card.quote
      }
      tip.parentElement.scrollIntoView({block:'nearest'})
    }
    if(audit&&!quick){
      // A draft heading may already be right. Turning the wheel costs nothing.
      state.proof??=state.index%count
      const selected=()=>state.deck[state.proof]
      function turn(delta){
        state.proof=(state.proof+delta+count)%count
        dialog.querySelector('#draft-label').textContent=byId(selected()).label
        dialog.querySelector('#tip').textContent=''
        persist()
      }
      const slip=`<div class="press-slip"><small>Castle Gazette · Draft heading</small>
        <div class="print-wheel">${btn('prevLabel','‹','wheel-button')}
        <b id="draft-label" aria-live="polite">${escape(byId(selected()).label)}</b>
        ${btn('nextLabel','›','wheel-button')}</div><p>${escape(card.target)}</p></div>`
      show(startup?'How is it funded?':archiveMode(m),`<small role="status">${confirmation}${progress}</small><p>Turn the arrows to change the heading. Stamp it when it fits.</p>`+
        slip+btn('stamp','Stamp this proof')+
        '<div role="status"><p id="tip"></p><blockquote class="archive-proof" hidden></blockquote></div>'+source(m),
        {prevLabel:()=>turn(-1),nextLabel:()=>turn(1),stamp:()=>{
          if(currentCard(m,state)===card)respond(placeCard(m,state,selected()))
        }},m.id)
      dialog.className='study archive-study audit'
      dialog.querySelector('[data-do=prevLabel]').setAttribute('aria-label','Previous heading')
      dialog.querySelector('[data-do=nextLabel]').setAttribute('aria-label','Next heading')
      heading()
      if(state.wrong)feedback(deskHint(m,state,card))
      return
    }
    const filed=state.order.slice(0,state.index).map(id=>byId(id))
    const strip=m.mode==='order'&&filed.length&&!review?`<ol class="filed-strip">${filed.map(v=>
      `<li><b>${escape(v.target)}</b> ${escape(v.label)}</li>`).join('')}</ol>`:''
    const previous=state.index>0&&!strip?item(m,state.index<=count?state.order[state.index-1]:state.missed[state.index-count-1]):null
    const tiles=`<div class="archive-options">${options}</div>`
    const controls=recall?`<form class="answer"><input type="text" aria-labelledby="archive-clue" autocomplete="off" spellcheck="false" maxlength="128" placeholder="Missing word or phrase" required><button class="primary">Check</button></form>
      <details class="word-bank"><summary>Use the word bank</summary>${tiles}</details>`:tiles
    const back=!quick&&match&&!review&&!state.wrong?btn('back','Choose another drawer','secondary'):''
    if(back)actions.back=()=>{delete state.drawer;persist();draw()}
    show(startup?'How is it funded?':archiveMode(m),`<small role="status">${confirmation||(previous&&previous.id!==card.id?'Filed · '+escape(previous.label)+'<br>':'')}${progress}</small>
      ${strip}<div class="record-prompt" id="archive-clue"><small>${review?'Try this clue again. ':''}${prompt}</small><strong>${escape(question)}</strong></div>
      ${controls}<div role="status"><p id="tip"></p><blockquote class="archive-proof" hidden></blockquote></div>${back}${source(m)}`,actions,m.id)
    dialog.className='study field-study archive-study '+m.mode
    heading()
    if(recall){
      const form=dialog.querySelector('form')
      form.onsubmit=e=>{
        e.preventDefault()
        if(currentCard(m,state)!==card)return
        const input=form.querySelector('input')
        if(!input.value.trim()){input.focus();return}
        const result=typeWord(m,state,input.value)
        if(!result.correct)input.select()
        respond(result)
      }
    }
    if(state.wrong)feedback(deskHint(m,state,card))
  }
  persist()
  draw()
}
