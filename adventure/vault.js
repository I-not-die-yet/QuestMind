// The machine is drawn once. The door, gears, handle and bulbs move independently.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const circle=(r,fill,stroke='#193942',width=3)=>`<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const gold='url(#brass)',teal='url(#enamel)'
const gear=(x,y,scale,reverse)=>`<g transform="translate(${x} ${y}) scale(${scale})">
  <g class="cog ${reverse?'backwards':''}">
    ${repeat(12,i=>`<rect transform="rotate(${i*30})" x="-5" y="-34" width="10" height="11" rx="2" fill="#e99941"/>`)}
    ${circle(27,gold,'#ffd790',2)}${circle(19,'#85472f','#b9682b',2)}
    ${repeat(6,i=>`<path transform="rotate(${i*60})" d="M0 -20V0" stroke="#f6b754" stroke-width="6"/>`)}
    ${circle(9,'#ffc35f','#884524',2)}${circle(4,'#193942','none')}
  </g></g>`
const stack=(x,y,n)=>`<g transform="translate(${x} ${y})">${repeat(n,i=>`<g transform="translate(0 ${-7*i})">
 <rect x="-18" y="-5" width="36" height="10" rx="4" fill="#f39423" stroke="#86421f" stroke-width="1.5"/>
 <ellipse rx="18" ry="5" cy="-4" fill="#ffda52" stroke="#fff6ac" stroke-width="1.5"/></g>`)}</g>`
export const vaultArt=`<svg class="mint" viewBox="0 0 500 226" aria-hidden="true">
 <defs>
  <linearGradient id="brass" x2="0" y2="1"><stop stop-color="#fff8af"/><stop offset=".4" stop-color="#ffc955"/><stop offset="1" stop-color="#cd6828"/></linearGradient>
  <linearGradient id="enamel" x2=".24" y2="1"><stop stop-color="#83e3c7"/><stop offset=".4" stop-color="#3ba59c"/><stop offset="1" stop-color="#236372"/></linearGradient>
  <radialGradient id="cherry" cx=".32" cy=".2" r=".8"><stop stop-color="#ffac77"/><stop offset=".45" stop-color="#ff573b"/><stop offset="1" stop-color="#b92032"/></radialGradient>
 </defs>
 <rect x="4" y="10" width="492" height="212" rx="25" fill="#123d49" stroke="#102e37" stroke-width="4"/>
 <rect x="4" y="3" width="492" height="209" rx="25" fill="${teal}" stroke="#153641" stroke-width="4"/>
 <rect x="11" y="10" width="478" height="194" rx="19" stroke="#bff5d4" stroke-opacity=".68" stroke-width="2"/>
 ${[21,476].map(x=>[21,193].map(y=>`<g transform="translate(${x} ${y})">${circle(6,gold,'#214851',2)}<path d="M-2 2L2 -2" stroke="#9d5222" stroke-width="2"/></g>`).join('')).join('')}
 <g transform="translate(105 109)">
   ${circle(86,'#193843')}${circle(81,gold)}${circle(70,'#102f3a')}
   ${stack(-28,30,5)}${stack(30,30,6)}${stack(0,40,9)}
   <g class="hatch">
     ${circle(71,teal)}${circle(61,'#256572','#8ce4c3',3)}
     ${repeat(12,i=>`<g transform="rotate(${30*i}) translate(0 -65)">${circle(3,'#fff6bb','none')}</g>`)}
     <g class="wheel">${circle(43,'#1a4859','#1a3642',13)}${circle(44,'none','#ffc45b',7)}
       ${repeat(5,i=>`<g transform="rotate(${i*72+36})"><path d="M0 0V-44" stroke="#703f26" stroke-width="12"/><path d="M0 0V-44" stroke="#ffce60" stroke-width="8"/><circle cy="-44" r="7" fill="${gold}" stroke="#803d22" stroke-width="2"/></g>`)}
       ${circle(19,gold)}${circle(12,'#165365','#fff7a1',2)}
       <path d="M0 -9L3 -3 9 0 3 3 0 9 -3 3 -9 0 -3 -3Z" fill="#fff4ab"/>
     </g>
   </g>
   ${[-47,22].map(y=>`<rect x="-83" y="${y}" width="20" height="26" rx="5" fill="${gold}" stroke="#173945" stroke-width="3"/>`).join('')}
 </g>
 <rect x="197" y="24" width="207" height="89" rx="15" fill="${gold}" stroke="#153640" stroke-width="4"/>
 <rect x="204" y="31" width="193" height="75" rx="10" fill="#102e38" stroke="#7e4823" stroke-width="3"/>
 <path d="M213 36h128l-40 65h-88Z" fill="#c4ffed" opacity=".05"/>
 <rect x="199" y="123" width="205" height="69" rx="28" fill="#153846" stroke="#81d3bb" stroke-width="3"/>
 ${gear(236,157,.91,false)}${gear(284,164,.65,true)}
 <g>${repeat(3,i=>`<g class="bulb" transform="translate(${322+i*27} 157)">${circle(11,'#39606a','#10282e',4)}<circle cy="-3" cx="-3" r="3" fill="#fffce4" opacity=".7"/></g>`)}</g>
 <rect x="418" y="27" width="48" height="158" rx="23" fill="${gold}" stroke="#102e37" stroke-width="4"/>
 <rect x="426" y="35" width="32" height="142" rx="16" fill="#17333c"/>
 <path d="M434 112l8 7 8-7m-16 16 8 7 8-7m-16 16 8 7 8-7" stroke="#ffda76" stroke-width="5"/>
 <g class="handle" transform="translate(442 54)">
   <circle cy="6" r="30" fill="#6f201f" stroke="#352730" stroke-width="4"/>
   ${circle(29,'url(#cherry)','#732228',3)}
   <path d="M-17 -9Q-13 -18 -4 -18" stroke="#fff9d9" stroke-width="6"/>
 </g>
</svg>`
