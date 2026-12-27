// Fern's field guide. The animals have separate joints, with contact points
// in the same viewBox as the ground. No downloaded art or additional renderer.
const pines=Array.from({length:14},(_,i)=>{
  const x=12+i*48,scale=.65+.38*Math.cos(i*1.9)
  return `<use href="#fern-pine" transform="translate(${x} 153) scale(${scale})"/>`
}).join('')
const flowers=[[19,220,1.3],[57,220,.85],[104,246,1.25],[136,254,.68],[205,262,.62],[292,246,.9],[481,241,.7],[526,217,1.2],[556,230,.82],[603,200,1.4]]
  .map(([x,y,s],i)=>`<use href="#fern-bloom" fill="${i%3?'#fffde2':'#ff9879'}" transform="translate(${x} ${y}) scale(${s})"/>`).join('')

const glade=`<defs>
  <linearGradient id="fern-sky" x2="0" y2="1"><stop stop-color="#74d5e3"/><stop offset=".58" stop-color="#fff3af"/></linearGradient>
  <linearGradient id="fern-lawn" x2=".2" y2="1"><stop stop-color="#e4ec83"/><stop offset=".6" stop-color="#b5d75e"/><stop offset="1" stop-color="#6db75e"/></linearGradient>
  <linearGradient id="fern-fringe" x2="0" y2="1"><stop stop-color="#87c94d"/><stop offset="1" stop-color="#287d58"/></linearGradient>
  <path id="fern-pine" d="M-5 5V-18L-34-14L-16-41L-27-39L-10-66L-20-61L0-105L20-62L11-66L27-39L16-41L34-15L5-18V5Z"/>
  <g id="fern-bloom">
    <path d="M0 1Q5 16-1 31M2 19Q-10 18-14 9Q-3 9 2 19M2 24Q6 15 16 14Q13 23 2 24" stroke="#3e8650" stroke-width="3" fill="#65ad4d"/>
    <path d="M0-3C-10-17-15-2-6 0C-17 10-1 12 0 5C6 16 15 7 6 1C18-5 6-14 3-4Q2-8 0-3"/>
    <circle r="4" fill="#ffb935"/>
  </g>
  <g id="fern-tree">
    <path fill="#655341" d="M-30 244L8 114L-22 0H93L59 88L74 68L127 37L88 84L58 114L53 172L91 217Z"/>
    <path fill="#96714c" d="M71 14L40 93L43 130L29 175L48 166L53 112L86 80L59 89L89 10Z"/>
    <path fill="#296950" d="M-10 68V-8H224Q211 17 170 17Q160 46 122 38Q121 78 74 70Q50 93-10 68Z"/>
    <path fill="#569455" d="M28-5H238Q206 20 181 11Q170 32 136 24Q113 60 91 44Q65 69 29 42Q37 17 28-5Z"/>
    <path fill="#99c950" d="M90-8H238Q208 16 181 5Q161 26 131 9Q111 28 90-8Z"/>
    <path fill="#246c50" d="M-10 218V114Q26 98 36 135Q64 113 79 147Q111 140 124 182Z"/>
    <path fill="#56a853" d="M41 160Q80 131 93 158Q128 135 142 170Q158 163 163 179L38 196Z"/>
    <path fill="#43905e" d="M128 25Q149 65 125 75Q111 56 128 25M100 84Q72 87 73 115Q94 109 100 84"/>
  </g>
</defs>
<rect width="640" height="272" fill="url(#fern-sky)"/>
<circle cx="218" cy="55" r="53" fill="#fff9d3" opacity=".34"/><circle cx="218" cy="55" r="34" fill="#fffaca"/>
<path fill="#fffde8" opacity=".8" d="M270 62Q276 51 289 53Q301 31 321 50Q337 45 349 62ZM405 29Q419 22 431 24Q447 4 461 23Q484 16 490 29Z"/>
<path fill="#a6d9bd" d="M0 49Q111 24 227 120Q316 43 375 88L420 65Q457 37 603 80L640 168H0Z"/>
<path fill="#71bc9c" d="M0 55Q112 23 286 125Q352 142 406 106Q526 40 640 69V167H0Z"/>
<g fill="#509d84">${pines}</g>
<path fill="#6bc6b1" d="M0 150Q313 130 640 142V196H0Z"/>
<path fill="none" stroke="#c9f5cf" stroke-width="3" d="M111 154H197M242 149H287M261 158H330M381 146H480M464 155H535"/>
<use href="#fern-tree"/><use href="#fern-tree" transform="translate(640 0) scale(-1 1)"/>
<path fill="#fff3ac" opacity=".22" d="M198 0L90 205L133 206L230 0ZM244 0L160 224H181L248 0Z"/>
<path fill="url(#fern-lawn)" d="M0 193Q97 161 205 173T367 171Q535 148 640 191V272H0Z"/>
<path fill="#eff298" d="M93 205Q154 177 352 186T569 211Q487 226 215 216Z"/>
<path fill="#87be59" d="M49 191l-7-13 14 7 1-18 9 17 14-10-6 17M484 190l-9-15 15 8 4-14 5 12 14-7-8 17M316 199l-9-11 12 5 4-8 4 7 12-5-8 13"/>
<ellipse cx="379" cy="224" rx="65" ry="7" fill="#75a04c"/>
<path d="M325 222L335 206 369 197 415 199 436 224Z" fill="#868f72"/>
<path d="M335 206L368 196 415 199 417 208 353 215Z" fill="#bdc291"/>
<path d="M346 205Q365 192 411 199" stroke="#75af4c" stroke-width="9" fill="none"/>`

const blades=`<g data-part="grass" stroke="#265f42" stroke-width="3">
  <path fill="#77ba39" d="M142 221Q135 190 109 176Q129 175 145 193Q133 157 139 152Q159 162 162 205Q176 192 198 193Q180 202 173 222Z"/>
  <path data-part="bite" fill="#8bd83e" d="M150 217Q144 171 197 157Q182 171 178 186L167 217Z"/>
  <path fill="#a6e446" d="M139 222Q131 203 122 199Q143 201 148 211Q151 187 163 181L162 214Q178 205 186 207L173 222"/>
  <path fill="none" stroke="#def575" d="M146 166L153 187M132 208L141 216"/>
</g>`

const insect=`<g data-part="bug" stroke="#29432c" stroke-width="3.5">
  <path fill="none" d="M-14-19L-26-6V0H-33M-3-17L-2-4L-9 0"/>
  <path fill="#a8d534" d="M-24-33Q0-49 48-20Q15-10-22-19Z"/>
  <path fill="#44965f" d="M-17-32Q4-45 46-21Q3-19-17-32Z"/>
  <path d="M-11-32L26-25" stroke="#a9e87b" stroke-width="3"/>
  <g data-part="knee">
    <path d="M8-23L25-52L39-2H28" stroke-width="4" fill="none"/>
    <path d="M6-21Q3-31 23-53Q29-55 26-47L13-21Z" fill="#d6ed59"/>
  </g>
  <g data-part="head">
    <path fill="none" d="M-34-40Q-40-61-54-60M-29-42Q-28-63-42-70"/>
    <path fill="#bef05e" d="M-43-23Q-43-47-30-48Q-15-50-14-31Q-17-14-36-16Q-43-16-43-23Z"/>
    <circle cx="-33" cy="-34" r="8" fill="#fff9df"/><circle cx="-36" cy="-34" r="3.5" fill="#182d30" stroke="none"/>
    <path d="M-42-21Q-37-19-32-23" fill="none" stroke-width="2"/>
  </g>
</g>`

const amphibian=`<g data-part="frog" stroke="#174941" stroke-width="4">
  <ellipse cx="4" cy="-34" rx="41" ry="33" fill="#6bbf63"/>
  <ellipse data-part="throat" cx="-11" cy="-25" rx="29" ry="23" fill="#f9f5b2"/>
  <path fill="#55aa56" d="M20-12Q29-52 46-31Q58-17 36-8Q56-11 57 0H10L6-28Q1-5 12-6Z"/>
  <path fill="#8cda5b" d="M-20-27L-25-5Q-37-7-38 0H-10L-4-25"/>
  <path fill="#81d754" d="M-50-52Q-55-73-41-87Q-23-99-12-79L5-78Q20-99 34-84Q44-75 39-55Q50-37 28-33Q-27-23-52-36Q-61-41-50-52Z"/>
  <g data-part="eyes">
    <circle cx="-33" cy="-68" r="16" fill="#fffbe3"/><circle cx="20" cy="-66" r="16" fill="#fffbe3"/>
    <path d="M-39-67V-63M14-65V-61" stroke-width="12" stroke="#143438"/>
    <path d="M-37-69h.5M16-67h.5" stroke-width="4" stroke="white"/>
  </g>
  <path d="M-32-45Q-20-35-9-45" stroke-width="3.4" fill="none"/>
  <path d="M-48-46h5M10-42h8" stroke="#ffad76" stroke-width="6"/>
  <path d="M33-24l3-4" stroke-width="7" stroke="#368750"/>
</g>`

const raptor=`<g data-part="hawk" stroke="#472f32" stroke-width="3.5">
  <g data-part="farWing"><path fill="#784434" d="M12 2Q-38-76-92-71L-77-57L-93-56L-68-41L-84-39Q-67-22-12 11Z"/></g>
  <path fill="#dc8844" d="M28-7L91-12L86 0L94 6L81 14L85 22L21 15Z"/>
  <path fill="#673732" d="M70-10L91-12L86 0L94 6L81 14L85 22L66 20Z"/>
  <path fill="#cd7841" d="M-49-17Q-8-29 56 8Q7 37-37 23Q-57 16-49-17Z"/>
  <path fill="#ffdd96" d="M-34 7Q1 24 37 15Q-6 42-41 21Z"/>
  <path fill="#ffbb31" d="M-10 22L-17 38L-31 41L-25 32L-21 21M6 24L4 43L-9 44L-4 36L-4 25"/>
  <path fill="#fff0c9" d="M-71 5Q-68-37-35-28L-4-19L-17-11L-6-6L-25 0L-15 8L-36 11L-29 20Q-51 25-71 5Z"/>
  <path fill="#834635" d="M-68-13Q-55-39-19-22L-36-15L-24-12L-46-6Z"/>
  <path fill="#ffb22c" d="M-65-2Q-85-2-81 20Q-74 10-60 11Z"/>
  <circle cx="-54" cy="-2" r="5" fill="#2c2533"/><circle cx="-55" cy="-4" r="2" fill="white" stroke="none"/>
  <g data-part="wing">
    <path fill="#623934" d="M-14-4Q-6-58 38-70L132-80L113-61L129-62L99-41L117-41L90-24L101-22Q69 8 29 11Z"/>
    <path fill="#b25a34" d="M-14-4Q-6-58 38-70L85-74L62-55L81-57L58-34L70-33L40-16L53-14L24 11Q7 16-14-4Z"/>
    <path fill="#e19147" stroke="none" d="M-7-10Q-1-52 46-64L25-44L49-48L17-24L28-25L9-8Z"/>
  </g>
</g>`

export function meadowArt(){
  return `<svg aria-hidden="true" class="forest-window" viewBox="0 0 640 272" stroke="none" stroke-linejoin="round" stroke-linecap="round">
    ${glade}
    <ellipse cx="154" cy="222" rx="49" ry="7" fill="#80a44d"/>
    <ellipse data-part="shadow" rx="45" ry="6" fill="#628c49" opacity=".62"/>
    ${blades}${raptor}${amphibian}
    <path data-part="tongue" stroke="#f46d78" stroke-width="11" fill="none"/>
    ${insect}
    <g data-part="gap"><circle cx="380" cy="157" r="42" fill="#24494d" stroke="#fbf4c8" stroke-width="4" stroke-dasharray="7 8"/>
      <text x="380" y="177" text-anchor="middle" font-size="58" font-weight="900" fill="#fff2ae">?</text></g>
    <path fill="url(#fern-fringe)" d="M0 171Q38 189 48 222L56 198Q81 211 87 244L120 220L115 243Q165 252 225 246L200 231Q258 245 285 265Q419 263 475 244L460 227Q492 231 501 243Q521 234 555 232Q565 202 591 184L581 216L615 201Q598 162 640 148V272H0Z"/>
    ${flowers}
    <path fill="#1e7457" d="M0 197Q32 218 41 249L66 230L58 255Q85 241 102 272H0ZM640 210Q609 213 595 251L584 235L579 259Q544 243 509 272H640Z"/>
  </svg>`
}
// All poses are sampled on one clock. Skipping or replaying needs no timers.
export function drawMeadow(svg){
  const parts=Object.fromEntries([...svg.querySelectorAll('[data-part]')].map(node=>[node.dataset.part,node]))
  function pose(name,transform,opacity=1){
    parts[name].setAttribute('transform',transform)
    parts[name].setAttribute('opacity',opacity)
  }
  const at=(x,y,scale=1)=>`translate(${x} ${y}) scale(${scale})`
  const arc=u=>4*u*(1-u)
  return t=>{
    const progress=(start,end)=>Math.min(1,Math.max(0,(t-start)/(end-start)))
    const smooth=(start,end)=>{
      const p=progress(start,end)
      return p*p*(3-2*p)
    }
    // Reveal the whole chain together, then isolate the missing link.
    const reset=smooth(5.85,6.35),gap=smooth(6.75,7.25)
    const jump=progress(.22,.96),nibble=smooth(1,1.38)-smooth(1.5,1.79)
    const reach=smooth(2.5,2.83),pull=smooth(2.87,3.33)
    const bite=smooth(1.24,1.5)*(1-reset)
    pose('bite',`translate(156 217) scale(${1-.45*bite} ${1-.52*bite}) translate(-156 -217)`)
    const bugX=reset?253:307-jump*74,bugY=219-70*arc(jump)
    const swallow=reset?0:pull
    pose('shadow',at(bugX,222,1-.48*arc(jump)),.51*(t<5.85?1-swallow:reset))
    pose('bug',at(bugX+(360-bugX)*swallow,bugY-56*swallow,1-swallow)+` rotate(${14*arc(jump)+9*nibble})`,t<5.85?1:reset)
    pose('head',`rotate(${18*nibble} -20 -29)`)
    pose('knee',`rotate(${27*arc(jump)} 8 -23)`)

    const hop=progress(1.84,2.45),dive=progress(3.42,4.74),lift=progress(4.74,5.86)
    const hawkX=737-347*dive-535*lift,hawkY=31+64*dive*dive-178*lift*lift
    const carry=smooth(4.74,5.13),frogScale=1-.53*carry
    const x=380+111*(1-hop)-535*lift,y=205+11*(1-hop)-74*arc(hop)-178*lift*lift-29*carry
    pose('frog',reset?at(380,205):at(x,y,frogScale),t<5.85?1:reset-gap)
    const blink=arc(progress(1.39,1.6))+arc(progress(3.28,3.52))
    pose('eyes',`translate(0 -67) scale(1 ${1-.94*blink}) translate(0 67)`)
    pose('throat',`translate(0 -25) scale(1 ${1+.11*arc(pull)}) translate(0 25)`)
    const length=reach-pull
    parts.tongue.setAttribute('d',length>0?`M360 163q${-68*length} ${-9*length} ${-127*length} ${26*length}`:'')
    const flap=.68+.32*Math.cos((t-4.74)*10)
    pose('hawk',reset?at(481,78,.74):at(hawkX,hawkY)+` rotate(${16*lift-9*arc(dive)})`,t<5.85?1:reset)
    pose('wing',`scale(1 ${reset?1:flap})`)
    pose('farWing',`scale(1 ${reset ? .88 : flap*.9})`)
    pose('gap','',gap)
  }
}
