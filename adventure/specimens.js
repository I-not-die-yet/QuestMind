// Small original field-guide illustrations. Unrecognised organisms keep their
// source label and a neutral magnifier rather than a guessed species.
export function specimen(label){
  const s=label.toLowerCase()
  let art
  if(/^(grass|grasses|clover|草|青草|牧草|野草)$/.test(s)){
    art='<path fill="#78bc4d" d="M11 36Q9 23 4 16Q13 17 18 25Q19 10 27 5Q26 15 28 24Q34 16 42 16Q35 25 34 36Z"/><path fill="#c4e54e" d="M20 37Q17 27 15 24Q23 25 24 30Q26 23 33 22L28 37Z"/>'
  }else if(/^(grasshoppers?|蚱蜢|草蜢|蝗蟲)$/.test(s)){
    art='<path d="M32 17Q26 8 22 8M35 16L39 6M23 28L17 37H12M32 27L37 37H41"/><path fill="#91c548" d="M4 27L22 16L34 21L31 29L15 30Z"/><circle cx="34" cy="20" r="8" fill="#bce865"/><circle cx="36" cy="18" r="1.6" fill="#142d36"/><path d="M26 29L20 21L10 35"/>'
  }else if(/^(frogs?|青蛙|蛙)$/.test(s)){
    art='<path fill="#8dcc68" d="M6 22Q4 9 14 9Q20 9 21 14H26Q29 9 34 9Q44 10 42 23Q46 37 24 37Q3 37 6 22Z"/><path fill="#eff4a2" stroke="none" d="M10 28Q23 22 38 28Q36 35 24 35Q12 35 10 28"/><path stroke-width="4" d="M14 17V18M34 17V18"/><path d="M18 25Q24 30 30 25"/>'
  }else if(/^(hawks?|eagles?|鷹|老鷹|金鵰|鵰)$/.test(s)){
    art='<path fill="#a75e36" d="M7 38L11 22Q10 4 27 7L37 18L30 38Z"/><path fill="#fffbdd" d="M9 26Q11 6 26 7Q36 7 36 21L27 32L23 28L18 32L16 26Z"/><path fill="#ffb424" d="M29 19Q45 16 41 28Q37 23 28 25Z"/><path d="M20 14L28 17M25 16V19" stroke-width="3.2"/>'
  }else if(/^(wheat|小麥)$/.test(s)){
    art='<path d="M24 43V10"/><path fill="#ffce57" d="M24 18Q15 11 24 3Q33 11 24 18ZM24 26Q11 25 11 12Q22 14 24 26ZM24 26Q37 25 37 12Q26 14 24 26ZM24 38Q10 37 9 24Q21 25 24 38ZM24 38Q38 37 39 24Q27 25 24 38Z"/>'
  }else if(/^(mouse|mice|老鼠|田鼠)$/.test(s)){
    art='<path d="M33 35Q45 38 44 25"/><circle fill="#f6b59b" cx="28" cy="13" r="8"/><path fill="#bb9581" d="M6 32Q14 15 24 17C42 14 45 37 34 37H13Z"/><circle fill="#ffbba5" cx="18" cy="14" r="8"/><circle cx="16" cy="26" r="1.5" fill="#253f44"/><circle cx="6" cy="32" r="2" fill="#253f44"/>'
  }else if(/^(owls?|貓頭鷹)$/.test(s)){
    art='<path fill="#bd7050" d="M8 7L18 12Q24 9 30 12L40 7L39 28C38 46 10 46 9 28Z"/><g fill="#fff7df"><circle cx="17" cy="22" r="8"/><circle cx="31" cy="22" r="8"/></g><path d="M17 21V23M31 21V23" stroke-width="4"/><path d="M20 28H28L24 34Z" fill="#ffc443"/>'
  }else if(/^(rabbits?|兔子?)$/.test(s)){
    art='<path fill="#fffbec" d="M14 19Q5 1 15 4Q19 5 22 17H26Q31 -2 36 5Q39 9 33 20Q48 39 24 39Q1 39 14 19Z"/><path d="M18 26V27M30 26V27M23 30L25 30" stroke-width="3"/>'
  }else if(/^(fox(es)?|狐狸)$/.test(s)){
    art='<path fill="#f88b3d" d="M6 7L19 15H29L42 7L39 24L42 29L24 40L6 29L9 22Z"/><path fill="#fffceb" d="M7 27L24 32L41 27L24 40Z"/><path d="M16 23V24M31 23V24M22 33H26" stroke-width="3"/>'
  }else if(s==='ram'||s==='隨機存取記憶體'){
    art='<path d="M10 31V35M16 31V35M22 31V35M28 31V35M34 31V35" stroke="#cd8530" stroke-width="4"/><rect x="3" y="12" width="42" height="19" rx="3" fill="#55cc98"/><path d="M11 18V25M20 18V25M29 18V25M38 18V25" stroke-width="5"/>'
  }else if(/ssd|hdd|drive|硬碟|硬盤|隨身碟|快閃磁碟/.test(s)){
    art='<rect x="9" y="4" width="30" height="38" rx="5" fill="#7398e9"/><circle cx="24" cy="20" r="10" fill="#fff6cb"/><circle cx="24" cy="20" r="3" fill="#64cecc"/><path d="M17 36H31"/>'
  }else{
    art='<circle cx="20" cy="20" r="13" fill="#a7ebdf"/><path d="M29 30L40 41" stroke-width="7"/><path d="M13 19Q13 14 19 13" stroke="white" stroke-width="3"/>'
  }
  return '<svg class="spec-icon" viewBox="0 0 48 48" fill="none" stroke="#253f44" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+art+'</svg>'
}
