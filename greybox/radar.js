import {blocks,ground,bridges,streets,districts} from './layout.js'
export function radar(canvas){
  const atlas=document.createElement('canvas')
  atlas.width=1056;atlas.height=1296
  const buffer=atlas.getContext('2d')
  buffer.translate(528,648);buffer.scale(10,10)
  const slab=(x,z,w,d,r,c)=>{
    buffer.fillStyle=c
    buffer.beginPath();buffer.roundRect(x-w/2,z-d/2,w,d,r);buffer.fill()
  }
  for(const rect of [...ground,...bridges])slab(...rect,'#cbdbd3')
  for(const [x,z,w,d] of [...streets,...bridges])slab(x,z,w,d,.25,'#fffff7')
  for(const [,x,z,w,d] of blocks)slab(x,z,w,d,.45,'#8ca6a7')
  const ctx=canvas.getContext('2d')
  return (x,z,angle,yaw,path,seen,guide)=>{
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#86c5d2';ctx.fillRect(0,0,358,358)
    ctx.translate(179,179)
    ctx.drawImage(atlas,-528-10*x,-648-10*z)
    ctx.save()
    ctx.rotate(-yaw)
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,97,-Math.PI*.73,-Math.PI*.27);ctx.closePath()
    ctx.fillStyle='#07536d30';ctx.fill()
    ctx.restore()
    if(path.length){
      ctx.beginPath();ctx.moveTo(0,0)
      for(const [a,b] of path)ctx.lineTo(10*(a-x),10*(b-z))
      ctx.strokeStyle='#008d94';ctx.lineWidth=6;ctx.stroke()
    }
    for(const p of districts){
      ctx.fillStyle=seen.has(p.id)?'#3b9a91':'#456770'
      ctx.strokeStyle='white';ctx.lineWidth=3
      ctx.beginPath();ctx.arc(10*(p.x-x),10*(p.z-z),8,0,Math.PI*2);ctx.fill();ctx.stroke()
    }
    if(guide){
      const dx=guide.x-x,dz=guide.z-z,d=Math.hypot(dx,dz)
      if(d>4){
        const scale=Math.min(10,143/d)
        ctx.save();ctx.translate(dx*scale,dz*scale)
        ctx.beginPath();ctx.arc(0,0,22,0,Math.PI*2)
        ctx.fillStyle='#ffcb43';ctx.fill()
        ctx.strokeStyle='#224550';ctx.lineWidth=5;ctx.stroke()
        ctx.textAlign='center';ctx.fillStyle='#224550';ctx.font='1000 35px system-ui'
        ctx.fillText('!',0,12);ctx.restore()
      }
    }
    ctx.rotate(-angle)
    ctx.beginPath();ctx.moveTo(0,22);ctx.lineTo(17,-15);ctx.lineTo(0,-10);ctx.lineTo(-17,-15);ctx.closePath()
    ctx.lineWidth=7;ctx.strokeStyle='#234552';ctx.lineJoin='round';ctx.stroke();ctx.fillStyle='#ffbe32';ctx.fill()
  }
}
