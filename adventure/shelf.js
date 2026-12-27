// Keep only IDs. Already verified cards stay locked when returning from ABC.
export function shelfOrder(state){
  const fixed=state.order.slice(0,state.index)
  return [...fixed,...(state.shelf||state.deck).filter(id=>!fixed.includes(id))]
}

export function arrangeShelf(m,state,{show,dialog,btn,source,escape,persist,place,draw,cue}){
  const card=id=>m.items.find(r=>r.id===id)
  const steps=m.objective.includes('step')
  const label=id=>(steps?'Step ':'')+card(id).target
  const order=shelfOrder(state)
  let selected
  const actions={}
  const buttons=order.map((id,i)=>{
    const fixed=i<state.index
    if(!fixed)actions['swap'+i]=()=>choose(i)
    const text='<span>'+escape(label(state.order[i]))+'</span><b>'+escape(card(id).label)+'</b>'
    return fixed?'<div class="bound">'+text+'<i>✓</i></div>':
      '<button type="button" draggable="true" aria-pressed="false" data-do="swap'+i+'" data-slot="'+i+'">'+text+'<i aria-hidden="true">⇅</i></button>'
  }).join('')
  actions.check=()=>{
    // Stop at the first mismatch. A correct prefix is safe to keep.
    const before=state.index
    while(state.index<order.length){
      const result=place(order[state.index])
      if(!result?.correct){
        cue?.('retry')
        const word=state.index===1?' record is':' records are'
        const progress=state.index>before?state.index+word+' locked in. ':''
        persist()
        draw()
        const tip=dialog.querySelector('#tip')
        tip.textContent=progress+label(state.order[state.index])+' · '+result.hint
        dialog.querySelector('[data-slot="'+state.index+'"]').classList.add('rethink')
        if(state.wrong>=2){
          const proof=dialog.querySelector('.archive-proof')
          proof.hidden=false
          proof.textContent=card(state.order[state.index]).quote
        }
        tip.scrollIntoView({block:'nearest'})
        return
      }
    }
    delete state.shelf
    cue?.('correct')
    persist()
    draw()
  }
  show(steps?'Restore the steps':'Restore the timeline',
    '<div class="shelf-top"><b>'+(steps?'First to last':'Earliest to latest')+'</b><span>'+state.index+' / '+order.length+' locked</span></div>'+
    '<p>Tap two records to swap them, or drag one onto another.</p>'+
    '<div class="shelf">'+buttons+'</div><p id="tip" role="status"></p><blockquote class="archive-proof" hidden></blockquote>'+
    btn('check','Check the shelf')+source(m),actions,m.id)
  dialog.className='study archive-study bindery'
  const shelf=dialog.querySelector('.shelf')
  function swap(a,b){
    if(a===b||a<state.index||b<state.index||!order[a]||!order[b])return
    ;[order[a],order[b]]=[order[b],order[a]]
    state.shelf=order
    persist()
    const y=dialog.scrollTop
    draw()
    dialog.scrollTop=y
    for(const slot of [a,b]){
      const el=dialog.querySelector('[data-slot="'+slot+'"]')
      el.classList.add('shelved')
      if(slot===b)el.focus({preventScroll:true})
    }
    dialog.querySelector('#tip').textContent='Swapped '+label(state.order[a])+' and '+label(state.order[b])+'.'
  }
  function choose(i){
    if(selected!==undefined&&selected!==i)return swap(selected,i)
    selected=selected===i?undefined:i
    for(const el of shelf.querySelectorAll('button'))el.setAttribute('aria-pressed',Number(el.dataset.slot)===selected)
    dialog.querySelector('#tip').textContent=selected===undefined?'':'Now choose a second record.'
  }
  let dragging
  for(const el of shelf.querySelectorAll('button')){
    const i=Number(el.dataset.slot)
    el.ondragstart=e=>{
      dragging=i
      e.dataTransfer.effectAllowed='move'
      e.dataTransfer.setData('text/plain',String(i))
    }
    el.ondragover=e=>{if(dragging!==undefined){e.preventDefault();el.classList.add('over')}}
    el.ondragleave=()=>el.classList.remove('over')
    el.ondragend=()=>{dragging=undefined;for(const target of shelf.querySelectorAll('.over'))target.classList.remove('over')}
    el.ondrop=e=>{e.preventDefault();el.classList.remove('over');if(dragging!==undefined)swap(dragging,i)}
  }
}
