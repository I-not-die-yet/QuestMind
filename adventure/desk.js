import {icon} from '../src/icons.js'
import {stories,isField,subject,fieldSource} from './field.js'
import {money} from '../src/maths.js'
import {portrait} from '../src/actors.js'
import {plan} from './casebook.js'
import {archiveEvidence} from './archive.js'
import {archiveTrip} from './places.js'
import {incidentFor} from './incidents.js'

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
    <p>Try two definitions or two if–then rules.</p>
    <label class="drop" for="file">${folder}<span><b id="filename">Choose a file or drop it here</b><small>Text PDF up to 40 pages, TXT or MD · 12 MB</small></span>
    <input type="file" id="file" accept=".pdf,.txt,.md" aria-label="Choose a PDF, TXT or Markdown file"></label>
    <label for="text">Or paste your notes</label><textarea id="text" rows="3" maxlength="15000" placeholder="If fog settles, light the pier lamps.&#10;When the ferry leaves, close the gate."></textarea>
    <small class="privacy">${icon('lock')}<span>${model?'Apple AI can write fictional reports on this Mac.':'Local matching on this device.'} Matched notes stay in this tab.</span></small>
    <label class="story-switch"><input id="stories" type="checkbox" checked> Turn definitions and rules into missions</label>
    <p role="status" id="tip"></p>
    <button class="primary" data-do="preview">${icon('magic')} Create my cases</button>
    <small class="sample-title">Or try an example</small>
    <div class="examples">
      <button data-do="weather">Ferry survey</button><button data-do="trade">Market deals</button><button data-do="gazette">ICT news</button>
      <button data-do="forces">${icon('pin')} Run Pip’s stall · Five Forces</button><button data-do="signals">Island signals</button>
      <button data-do="timeline">Try a timeline</button><button data-do="glossary">Try a glossary</button><button data-do="passage">Missing words</button>
      <button data-do="sample">${icon('book')} Maths PDF</button><button data-do="field">Biology + ICT PDF</button><button data-do="slip">${icon('pin')} Try a till slip</button></div>
    ${personal?'<button class="secondary" data-do="restore">Clear notes and resume starter quests</button>':''}</div>
    <div id="reading" role="status" hidden>${folder}<h3></h3><p></p></div>`
}

export function caseFiles(missions){
  return missions.map((m,i)=>{
    const {title,topic,goal}=plan(m)
    if(m.id==='archive')return `<section class="filed" data-case="${i}" ${i?'hidden':''}>
      <div class="file-head"><span class="face">${portrait(m.id)}</span><div><small>Reed · ${archiveTrip(m.mode).start} → ${archiveTrip(m.mode).end}</small><h3>${escape(title)}</h3></div></div>
      <p>${escape(goal)}</p>
      <div class="lesson-preview"><small>From your notes</small>${escape(m.mode==='order'?m.items[0].label+'…':m.items.map(v=>v.label).join(' · '))}</div>
      <div class="slip"><span>${topic}</span><span>${m.items.length} ${m.items.length===1?'record':'records'}</span></div>
      ${m.story?'<div class="wire-preview"><small>Sample message · '+(m.items[0].origin==='excerpt'?'Note excerpt':m.items[0].origin==='generated'?'AI practice story':'Local practice story')+'</small>'+escape(m.items[0].report)+'</div>':''}
      <small class="origin">${fieldSource(m)}${m.story?'':m.mode==='incident'&&incidentFor(m.items[0])?' · Concepts from your notes · Fictional practice reports':' · Each record checked against your notes'}</small>
      ${archiveEvidence(m)}</section>`
    const figures=isField(m)?[subject(m),m.id==='forest'?m.chain.length+' organisms':escape(m.volatile)+' + '+escape(m.persistent)]:m.mode==='reverse'?[money(m.paid)+' paid',m.cut+'% off']:
      [money(m.base),...(m.rise?['+'+m.rise+'%'+(m.id==='bank'?' each year':'')]:[]),...(m.cut?[m.cut+'% off']:['2 years'])]
    return `<section class="filed" data-case="${i}" ${i?'hidden':''}>
      <div class="file-head"><span class="face">${portrait(m.id)}</span><div><small>${stories[m.id].name} · ${stories[m.id].place}</small><h3>${escape(title)}</h3></div></div>
      <p>${m.hook?escape(m.hook):goal}</p>
      <div class="slip">${figures.map(f=>' <b>'+f+'</b>').join('')}</div>
      <small class="origin">${m.practiceNumbers?'Practice figures · Topic from':'From'} page ${m.page} · ${isField(m)?fieldSource(m):m.engine==='model'?'Apple on-device AI':'Local rules'}</small>
      <details><summary>Inspect the evidence</summary>
        <b>${topic}</b><p>${goal}</p><blockquote>${escape(m.quote)}</blockquote>
        <small>${m.retrieval==='hybrid'?'Keyword and embedding search':'Text matching'} · Source located · ${isField(m)?'Relationships checked':'Maths checked'}</small>
        ${(m.practice||[]).map(ex=>`<small>Extra practice · Page ${ex.page}</small><blockquote>${escape(ex.quote)}</blockquote>`).join('')}
      </details>
    </section>`
  }).join('')
}
export function routeButtons(missions){
  const routes=missions.filter(m=>m.id==='archive').length>1
  const tab=m=>{
    if(routes&&m.id==='archive'){
      const verb={signal:'Respond',kit:'Pack',wire:'Publish',incident:'Investigate',audit:'Proofread',match:'Match',order:'Sort',restore:'Recall'}[m.mode]
      const same=missions.filter(v=>v.id==='archive'&&v.mode===m.mode)
      if(same.length>1){
        const topic=m.items[0].label
        return '<span>'+verb+' '+(same.indexOf(m)+1)+'<small>'+escape(topic.length>12?topic.slice(0,11)+'…':topic)+'</small></span>'
      }
      return '<span>'+verb+'<small>'+archiveTrip(m.mode).end+'</small></span>'
    }
    return '<span class="face">'+portrait(m.id)+'</span><span>'+stories[m.id].name+'<small>'+subject(m)+'</small></span>'
  }
  return `<div class="route-list" role="group" aria-label="Choose your first case">`+missions.map((m,i)=>
    `<button data-do="pick${i}" aria-pressed="${!i}">${tab(m)}</button>`).join('')+'</div>'
}
