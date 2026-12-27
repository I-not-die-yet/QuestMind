import {meadowArt,drawMeadow} from './meadow.js'
import {specimen} from './specimens.js'

// The edited 12.5 s film follows just this one verified chain. Every other
// chain still uses the student's own labels, diagram and prediction.
export function chainScene(chain,meadow){
  const calm=document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches
  const media=meadow&&!calm&&document.getElementById('fern-clip')
  const clip=media?.textContent
  const mid=chain.length-2
  const links=chain.map(name=>`<span>${specimen(name)}<b>${name}</b></span>`).join('<i aria-hidden="true">→</i>')
  const html=`<section class="food-web">
    ${meadow?meadowArt():''}
    ${clip?'<video class="meadow-film" muted playsinline disablepictureinpicture aria-hidden="true" hidden></video>':''}
    <div class="energy-line">${links}</div>
    <div class="watch-controls"><span role="status"></span><button type="button" data-do="watch"></button></div>
  </section>`
  let draw,root,controls,caption,button,question,dialog,film,svg,playing=false,frame=0,stage=-1
  const lines=meadow?['The grasshopper eats the grass.','The frog catches the grasshopper.','The hawk swoops down and catches the frog.']:
    chain.slice(1).map((name,i)=>`Energy passes from ${chain[i]} to ${name}.`)
  function highlight(count,gap=false){
    const line=root.querySelector('.energy-line')
    Array.from(line.children).forEach((node,i)=>{
      node.classList.toggle('lit',i<=count*2)
      node.classList.toggle('broken',gap&&Math.abs(i-mid*2)<=1)
    })
  }
  function stop(solved=false){
    playing=false
    cancelAnimationFrame(frame)
    dialog.classList.remove('watching')
    if(film){
      film.pause()
      if(film.readyState>=1&&Number.isFinite(film.duration)){
        // The full chain is visible at 10.6 s. The final shot has the gap.
        film.currentTime=solved?10.6:film.duration-.06
      }else fallback()
    }
    draw?.(solved?6.45:7.25)
    highlight(chain.length-1,!solved)
    controls.hidden=solved
    question.hidden=false
    caption.textContent='One link is missing.'
    button.textContent=calm?'Show full chain':'Watch again'
  }
  function cue(next){
    if(stage===next)return
    stage=next
    caption.textContent=lines[stage]||'The arrows show how energy moves.'
    highlight(Math.min(stage+1,lines.length))
  }
  // Keep the original illustration playable on browsers that cannot decode H.264.
  function fallback(){
    if(!film||!root.isConnected||!dialog.open)return
    cancelAnimationFrame(frame)
    film.pause()
    film.hidden=true
    film=null
    dialog.classList.remove('watching')
    svg.removeAttribute('hidden')
    if(playing)start()
    else draw(controls.hidden?6.45:7.25)
  }
  function start(){
    playing=true
    question.hidden=true
    button.textContent='Skip'
    const startTime=performance.now()
    stage=-1
    if(film){
      dialog.classList.add('watching')
      film.currentTime=0
      const active=film
      active.play().catch(()=>{if(playing&&film===active)fallback()})
    }
    function tick(now){
      if(!playing||!root.isConnected||!dialog.open){
        film?.pause()
        playing=false
        return
      }
      if(film){
        const t=film.currentTime
        if(film.ended||t>=12.47)return stop()
        if(t===0&&now-startTime>2000)return fallback()
        cue(t<2.45?0:t<5?1:t<9?2:3)
      }else{
        const t=Math.max(0,(now-startTime)/1000)
        if(t>=(meadow?7.25:lines.length*1.85+1))return stop()
        draw?.(t)
        cue(meadow?(t<1.82?0:t<3.43?1:t<5.86?2:3):Math.floor(t/1.85))
      }
      frame=requestAnimationFrame(tick)
    }
    tick(startTime)
  }
  function mount(host){
    dialog=host
    dialog.classList.add('forest-study')
    root=dialog.querySelector('.food-web')
    question=dialog.querySelector('.prediction')
    controls=root.querySelector('.watch-controls')
    caption=controls.querySelector('span')
    button=controls.querySelector('button')
    if(meadow){
      svg=root.querySelector('.forest-window')
      draw=drawMeadow(svg)
      film=root.querySelector('video')
      if(film){
        film.muted=true
        if(media.dataset.poster)film.poster=media.dataset.poster
        film.hidden=false
        svg.setAttribute('hidden','')
        film.addEventListener('error',fallback,{once:true})
        film.src='data:video/mp4;base64,'+clip
      }
    }
    if(calm)stop()
    else start()
  }
  function toggle(){
    if(playing)return stop()
    if(!calm)return start()
    playing=true
    draw?.(6.45)
    highlight(chain.length-1)
    caption.textContent='Follow the arrows from food to animal.'
    button.textContent='Show missing link'
  }
  return {html,mount,toggle,restore:()=>stop(true)}
}
