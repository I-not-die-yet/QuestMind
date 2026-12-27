import {opportunities} from './ai/business.js'
import {icon} from '../src/icons.js'
import {stories,isField,fieldSource} from './field.js'
import {money} from '../src/maths.js'
import {plan} from './casebook.js'
import {archiveEvidence} from './archive.js'
import {archiveTrip} from './places.js'
import {incidentFor} from './incidents.js'
import {districts,ground,bridges} from '../greybox/layout.js'

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const folder=`<svg class="folder" aria-hidden="true" viewBox="0 0 114 88" stroke-width="3.4" stroke-linejoin="round">
  <path fill="#e7a545" stroke="#784a27" d="M10 66V20q0-6 6-6h26l9 8h40q6 0 6 6v38z"/>
  <g class="page" transform="rotate(-8 48 41)">
    <path d="M26 9h38l11 12v45H26z" fill="#fffdf3" stroke="#285258"/>
    <path d="M64 9v13h11" stroke="#285258" fill="#afd7ce"/>
    <path stroke="#448c85" d="M36 24h15M36 33h28M36 42h20"/>
  </g>
  <path fill="#ffcc58" stroke="#76461b" d="M7 40q0-5 5-5h27l8 8h49l-6 27q-1 6-7 6H20q-6 0-7-6Z"/>
  <path stroke="#fff0be" d="M17 44h18"/>
  <g class="lens"><path stroke="#254953" stroke-width="10" d="m86 58 16 17"/><circle fill="#a9f2eb" stroke="#254953" cx="74" cy="46" r="19" stroke-width="5"/>
    <path stroke="#fff" stroke-width="5" d="M64 45q2-9 11-9"/>
  </g>
</svg>`

export function deskForm(model,personal){
  return `<div class="entry">
    <p>Turn your notes into games. Choose where to start before you play.</p>
    <label class="drop" for="file">${folder}<span><b id="filename">Choose a file or drop it here</b><small id="file-info">Text PDF up to 40 pages, TXT or MD · 12 MB</small></span>
    <input type="file" id="file" accept=".pdf,.txt,.md" aria-label="Choose a PDF, TXT or Markdown file"></label>
    <div class="paste"><label for="text">Or paste notes</label><button data-do="edit-copy" hidden>Edit a copy</button><button data-do="clear" hidden>Clear</button></div>
    <textarea id="text" rows="3" maxlength="200000" placeholder="Paste a passage, definitions or steps…"></textarea>
    <label class="story-switch"><input id="stories" type="checkbox" checked> Pick games to fit my notes</label>
    <p role="status" id="tip"></p>
    <button class="primary" data-do="preview">${icon('magic')} Preview missions</button>
    <small class="privacy">${icon('lock')}<span>${model?'Apple AI on this Mac':'Local rules'} · Notes stay on this device.</span></small>
    <div class="try-notes"><button data-do="studio">${icon('book')} Mixed notes</button><button data-do="signals">Island signals</button>
    <details><summary>More samples</summary><div class="examples">
      <button data-do="weather">Ferry survey</button><button data-do="trade">Market deals</button><button data-do="gazette">ICT news</button>
      <button data-do="forces">${icon('pin')} Run Pip’s stall · Five Forces</button><button data-do="startup">Harbour Post</button>
      <button data-do="timeline">Timeline</button><button data-do="glossary">Glossary</button><button data-do="passage">Missing words</button>
      <button data-do="sample">Maths PDF</button><button data-do="field">Biology + ICT PDF</button><button data-do="slip">Till slip</button></div></details></div>
    ${personal?'<button class="secondary" data-do="restore">Clear notes and resume starter quests</button>':''}</div>
    <div id="reading" hidden>${folder}<div role="status"><h3></h3><p></p></div>
      <button class="quiet" data-do="cancel">Back to notes</button></div>`
}

const games={
  startup:['Run the Post','Funding models','Choose what goes in the paper so you can pay for printing and keep your readers.'],
  order:['Sort records','Ordered records','Swap the mixed-up records, then lock them into the island bookshelf.'],
  match:['Label drawers','Definitions','Read each drawer’s description and put its missing label back.'],
  audit:['Proofread','Descriptions','Turn the heading wheel, then stamp each correct proof.'],
  kit:['Pack a kit','Measurements','Pack the right instrument for each reading the ferry crew needs.'],
  signal:['Send signals','If–then rules','Read the incoming calls and radio back the matching action.'],
  wire:['Edit reports','Terms and uses','Restore the missing headline for each report in the Gazette.'],
  incident:['Solve cases','Examples','Identify the idea behind each of Pip’s reports.'],
  restore:['Fill gaps','Missing words','Supply the missing words to get the press running.'],
  forest:['Rebuild trail','Food chain','Rebuild the food chain, then predict what happens if one link disappears.'],
  academy:['Save delivery','Memory and storage','Help Byte save the delivery list so it survives a power cut.'],
  cafe:['Run the till','Price changes','Fix Milo’s receipt and charge the right price after the discount.'],
  bank:['Grow savings','Compound interest','Run the Money Machine for two years and check the ledger.'],
  market:['Price fruit','Discounts','Find the right basket and fix its sale tag.']
}
const activity=m=>games[m.id==='archive'?m.mode:m.id]
const topicFor=m=>m.mode==='order'?(m.objective.includes('step')?'Numbered steps':'Dated events'):
  m.mode==='reverse'?'Reverse discount':activity(m)[1]
const short=s=>s.length>64?s.slice(0,61)+'…':s

// A schematic of the selected case, drawn from the same islands and stops as the town.
const land=parts=>parts.map(([x,z,w,h,r])=>
  `<rect x="${x-w/2}" y="${z-h/2}" width="${w}" height="${h}" rx="${r}"/>`).join('')
const coast=land(ground)
const town=`<path d="M-37-29h6m48-10h13M-36 29h15m-9 7h9M18 24h20m-13 5h7M-29-37h7" stroke="#d4faf1" stroke-linecap="round" stroke-width="2"/>
  <g fill="#4d9f91" transform="translate(0 2)">${coast}</g>
  <g fill="#f9df9c">${coast}${land(bridges)}</g>
  <g fill="#a9d983" transform="scale(.94 .96)">${coast}</g>
  <path stroke="#ffefb8" stroke-width="2.6" fill="none" d="M0-40V33L7 40M-21-20H20M-20 1H20M-20 12H20"/>
  <path fill="#387b60" d="M-9-37l4-8 4 8zm9 0 4-9 4 9zm-3 5 4-10 4 10z"/>
  ${districts.filter(d=>!['forest','square','bridge','harbour'].includes(d.id)).map(d=>
    `<g transform="translate(${d.x} ${d.z})"><path fill="#ffffdc" stroke="#bc8456" d="M-3-3h6v5h-6z"/><path fill="#ca6544" d="M-5-2l5-5 5 5z"/></g>`).join('')}`
function routeMap(m,trip){
  const areas=trip?.areas??(m.id==='academy'?['academy','warehouse']:m.id==='cafe'?['cafe','village']:[m.id])
  const [start,end]=[areas[0],areas.at(-1)].map(id=>districts.find(d=>d.id===id))
  const via=start.id==='academy'?'L0 -20L0 12':start.id==='bridge'&&end.id!=='market'?'L0 -20':''
  const link=start===end?'':`<path d="M${start.x} ${start.z}${via}L${end.x} ${end.z}" fill="none" stroke="#153f49" stroke-width="2.6" stroke-dasharray="3 2"/>
    <circle cx="${end.x}" cy="${end.z}" r="4" fill="#fff" stroke="#153f49" stroke-width="2"/>`
  return `<svg aria-hidden="true" class="in-world route-map" data-start="${start.id}" data-end="${end.id}" viewBox="-42 -58 84 110">
    ${town}${link}<g transform="translate(${start.x} ${start.z})">
    <path fill="#ffbd36" stroke="#153f49" stroke-width="2" d="M0 1Q-8-6-8-11a8 8 0 1 1 16 0Q8-6 0 1Z"/>
    <circle fill="#153f49" cy="-11" r="3"/></g></svg>`
}

export function importNotice(warnings){
  return warnings.find(w=>/Harbour Post|funding model|business plan|chose review for these definitions/i.test(w))
}

// Count the same source rows as View source lines, across all mission tabs.
export function importCoverage(missions,pageCount){
  if(!(pageCount>1))return 'Only selected excerpts are used for practice.'
  const pages=new Set()
  for(const m of missions){
    for(const row of m.items??[m,...m.practice??[]]){
      if(row.quote&&Number.isInteger(row.page)&&row.page>0&&row.page<=pageCount)pages.add(row.page)
    }
  }
  return 'Selected excerpts from '+pages.size+' of '+pageCount+' pages.'+
    (pages.size<pageCount?' Try pasting a missing topic separately.':'')
}

// Read the accepted mission only. An available model or a discarded draft
// tells us nothing about the example the student is about to play.
function missionTrace(m){
  const day=m.days?.[0]
  const drafts=m.items?.filter(r=>r.origin==='generated')||[]
  const source=day?m.items.find(r=>r.id===day.id):drafts[0]||m.items?.[0]||m
  const model=m.engine==='model',routed=m.routeBy==='model'
  const step=(glyph,title,body)=>'<li>'+icon(glyph)+'<div><b>'+escape(title)+'</b>'+escape(body)+'</div></li>'
  let decision=routed?'Apple AI picked '+activity(m)[0]:
    model&&!m.story?'Apple AI selected evidence':'Local rules · '+activity(m)[0]
  let example=m.practiceNumbers?'The topic comes from your notes. The numbers are for practice.':
    m.mode==='order'?'The order in your notes becomes the answer key.':
    m.id==='archive'?'Each clue stays paired with its source.':
    isField(m)?'The game checks the relationship in your notes.':'The game calculates the answer from the figures.'
  let check='The game checks your answer. A missed step can return in practice.'
  if(day){
    decision=(model?'Apple AI':'Local rules')+' picked the first offer from a set of game events'
    example=opportunities[day.event-1]
    check='The game sets costs and buyer limits. You can retry an edition with a different offer.'
  }else if(m.story){
    if(drafts.length)decision='Apple AI '+(routed?'picked the game and ':'')+'wrote '+drafts.length+' of '+m.items.length+' reports'
    example=(drafts.length?'AI practice draft':source.origin==='excerpt'?'Note clue':'Local example')+' · '+source.report
    if(drafts.length)check='Drafts can miss the point. Compare each draft with its original line in View source lines.'
  }else if(m.mode==='incident'&&incidentFor(source)){
    decision=(model?'Apple AI':'Local rules')+' picked practice reports'
    example=incidentFor(source).text
  }
  const ai=day?model:routed||drafts.length||(!m.story&&model)
  return '<details class="mission-trace"><summary>How it works</summary><ol>'+
    step('book','Your notes · Page '+source.page+(m.retrieval==='hybrid'?' · Embedding search':''),'“'+(source.quote.length>124?source.quote.slice(0,121)+'…':source.quote)+'”')+
    step(ai?'magic':'cog',decision,example)+
    step('restart','Feedback & practice',check)+'</ol></details>'
}

export function caseFiles(missions,face){
  return missions.map((m,i)=>{
    const {title,topic,goal}=plan(m)
    const trip=m.id==='archive'?archiveTrip(m.mode):null
    const [,,how]=activity(m)
    const story=stories[m.id]
    const place=trip?trip.start+' → '+trip.end:story.place+(m.id==='academy'?' → Warehouse':m.id==='cafe'?' → Village':'')
    const reason=topicFor(m)
    const task=m.mode==='reverse'?'Work back from the till slip to replace the lost price tag.':how
    let facts,origin,evidence,sample=''
    if(trip){
      facts=m.mode==='order'?short(m.items[0].label)+'…':m.items.map(v=>m.mode==='signal'?v.target:v.label).join(' · ')
      origin=fieldSource(m)+(m.mode==='incident'&&!m.story&&incidentFor(m.items[0])?' · Practice reports':'')
      if(m.mode==='startup')sample='<p>First offer · '+opportunities[m.days[0].event-1]+'</p>'
      const count=m.items.filter(row=>row.origin==='generated').length
      if(count)origin='AI practice drafts · '+count+' of '+m.items.length+' reports. Check against your notes.'
      else if(m.story)sample='<p>'+(m.items[0].origin==='excerpt'?'Note excerpt':'Local practice story')+' · '+escape(m.items[0].report)+'</p>'
      evidence=archiveEvidence(m,'View source lines',sample,true)
    }else{
      facts=isField(m)?(m.id==='forest'?m.chain.length+' organisms':m.volatile+' + '+m.persistent):
        m.mode==='reverse'?money(m.paid)+' paid · '+m.cut+'% off':
        [money(m.base),...(m.rise?['+'+m.rise+'%'+(m.id==='bank'?' each year':'')]:[]),m.cut?m.cut+'% off':'2 years'].join(' · ')
      origin=(m.practiceNumbers?'Practice figures · Topic from':'From')+' page '+m.page+' · '+fieldSource(m)
      evidence=`<details><summary>View source lines</summary>
        <b>${topic}</b><p>${escape(m.hook||goal)}</p><blockquote>${escape(m.quote)}</blockquote>
        <small>${m.retrieval==='hybrid'?'Keyword and embedding search':'Text matching'} · ${isField(m)?'Relationships checked':'Maths checked'}</small>
        ${(m.practice||[]).map(ex=>`<small>Extra practice · Page ${ex.page}</small><blockquote>${escape(ex.quote)}</blockquote>`).join('')}
      </details>`
    }
    return `<section class="filed" data-case="${i}" ${i?'hidden':''}>
      <div class="file-head">${face(m.id)}<div><small class="in-world">${story.name} · ${place}</small><small class="in-quiz">${story.name} · ABC Quiz</small><h3>${escape(title)}</h3></div></div>
      <div class="route-body"><div><div class="route-facts"><b>${reason}</b> · ${escape(short(facts))}</div>
        <p class="in-world">${task}</p><p class="in-quiz">Skip the walk and answer directly. Earn the same star.</p></div>${routeMap(m,trip)}</div>
      <small class="origin">${m.routeBy==='model'?'Apple AI picked the game · '+(m.story?origin:'Answers from notes'):origin}</small>
      <div class="insight">${evidence}${missionTrace(m)}</div></section>`
  }).join('')
}

export function routeButtons(missions){
  return '<div class="route-list" role="group" aria-label="Choose your first mission">'+missions.map((m,i)=>{
    const [verb]=activity(m)
    const same=m.id==='archive'&&missions.some(v=>v!==m&&v.id===m.id&&v.mode===m.mode)
    const hint=same?(m.mode==='signal'?m.items[0].target:m.items[0].label):topicFor(m)
    const detail=hint.length>18?hint.slice(0,17)+'…':hint
    return `<button data-do="pick${i}" aria-pressed="${!i}"><span>${verb}<small${same?' class="distinct"':''}>${escape(detail)}</small></span></button>`
  }).join('')+'</div>'
}
