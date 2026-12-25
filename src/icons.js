const drawings = {
  star:'<path fill="#ffbb2e" stroke="#ce701e" stroke-width="1.4" d="M10.5 3Q12 .3 13.5 3l2.42 4.9 5.24.83q3.29.42 1.04 2.73l-3.84 3.87.83 5.45q.4 2.8-2.33 1.47L12 19.72l-4.86 2.53q-2.73 1.33-2.33-1.47l.83-5.45L1.8 11.46Q-.45 9.15 2.84 8.73l5.24-.83Z"/><path d="m10.2 9.3 1.83-3.8" stroke="#fff5b0" stroke-width="2.2"/>',
  book:'<path d="M12 6c-3-2-6.1-2.6-10-2v15c4-1 7-.4 10 1.3 3-1.7 6-2.3 10-1.3V4c-3.9-.6-7 0-10 2Z" fill="#fff4cf"/><path d="M12 6v14M5 9l3 .6M5 13l3 .6M19 9l-3 .6M19 13l-3 .6"/>',
  cog:'<path d="m9.5 3 .6-1h3.8l.6 2.6 2.1 1.2 2.6-.8 1.9 3.4-1.9 2v2.9l1.9 2-1.9 3.5-2.7-.8-2 1.2-.6 2.8h-3.8l-.6-2.8-2-1.2-2.7.8-1.9-3.5 1.9-2v-2.9l-1.9-2L4.8 5l2.6.8 2.1-1.2Z"/><circle cx="12" cy="12" r="3.4"/>',
  pin:'<path fill="currentColor" d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.4" fill="#166478" stroke="none"/>',
  right:'<path d="M4 12h15m-7-7 7 7-7 7" stroke-width="3"/>',
  close:'<path stroke-width="3" d="M6 6l12 12M6 18 18 6"/>',
  check:'<path stroke-width="3" d="m4 13 5 5L20 6"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M8.7 9a3.3 3.3 0 1 1 5.8 2.2Q12 13 12 14.3m0 2.9v.02"/>',
  chat:'<path d="M9 19.4c-4.1-.9-7.1-4-7.1-8.2C1.9 6 6.1 2.5 12 2.5S22.1 6 22.1 11.2c0 4.9-4.3 8.4-10.1 8.4l-5.9 2.2.8-3.1" fill="currentColor" stroke="none"/><path d="M7.8 11h.1m4.2 0h.1m4.2 0h.1" stroke="#fff" stroke-width="2.6"/>',
  click:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v3"/>',
  upload:'<path d="M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 16V3M6 9l6-6 6 6"/>',
  magic:'<path d="M10 3q0 9-8 9 8 0 8 9 0-9 8-9-8 0-8-9Zm9-1v6m-3-3h6m-2 11v5m-2.5-2.5h5"/>',
  restart:'<path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 .9 6.5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  home:'<path d="M3 10.5 12 3l9 7.5M5 10v11h5v-7h4v7h5V10"/>'
}
export const icon=key=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">'+drawings[key]+'</svg>'
export const logo=`<div class="logo" aria-label="QuestMind">
  <svg viewBox="0 0 273 68" aria-hidden="true">
    <g transform="translate(5 2) rotate(-4 120 34)" stroke-linejoin="round">
      <g stroke="#183d54" stroke-width="3.5">
        <path d="M8 24Q-5 1 9 3Q15 4 19 20M29 20Q31 -2 42 2Q49 6 38 23" fill="#fff8dc"/>
        <circle cx="24" cy="36" r="23" fill="#ffb126"/>
        <circle cx="24" cy="35" r="18.8" fill="#fff9df" stroke-width="2.3"/>
        <path d="m35 22-5 17-17 9 6-18Z" fill="#27bcb3" stroke-width="2.2"/>
        <path d="m35 22-5 17-11-9Z" fill="#ff6644" stroke-width="2.2"/>
        <circle cx="24" cy="34.6" r="3" fill="#fff" stroke-width="2"/>
      </g>
      <g font-family="Arial Rounded MT Bold, ui-rounded, system-ui, sans-serif" font-weight="1000" font-size="45" letter-spacing="-2">
        <text x="49" y="53" textLength="210" lengthAdjust="spacingAndGlyphs" stroke="#15364a" stroke-width="9" fill="#15364a">QuestMind</text>
        <text x="49" y="49" textLength="210" lengthAdjust="spacingAndGlyphs" stroke="#193f55" stroke-width="8.5" fill="#193f55">QuestMind</text>
        <text x="49" y="49" textLength="210" lengthAdjust="spacingAndGlyphs" stroke-width="1.5"><tspan fill="#ffcd40" stroke="#ffcd40">Quest</tspan><tspan fill="#fffbe9" stroke="#fffbe9">Mind</tspan></text>
      </g>
    </g>
  </svg>
  <span>${icon('pin')}Little Harbour</span>
</div>`
