// One layout for walking, drawing and route planning. Units are in metres.
// North is negative Z. Each marker has a walkable arrival point in front of it.
export const spawn=[0,4.2]
export const districts=[
  ['square','Town Square',0,3.1,0,-.7,2.8],
  ['cafe','Café',-17.5,.6,-17.5,-4.7,4.2],
  ['bank','Bank',17.5,.6,17.5,-4.7,5.2],
  ['market','Market',0,12,4.8,11.9,3.25],
  ['village','Village',-18,12,-20,9,4.4],
  ['warehouse','Warehouse',18,12,20,7.6,4.25],
  ['bridge','High Bridge',0,-12.5,0,-12.5,1.45],
  ['academy','Academy',-18,-19.8,-18,-25.2,6.4],
  ['castle','Castle',18,-19.8,18,-25,7.6],
  ['forest','Mountain Forest',0,-40,0,-43.3,4.6],
  ['harbour','Harbour',0,23.7,-3.7,20.6,3.2],
  ['island','New Island',7,38.5,10.2,35.5,3.5]
].map(([id,name,x,z,lx,lz,high])=>({id,name,x,z,lx,lz,high}))
// Rounded rectangular footprints [x, z, width, depth, corner radius].
export const ground=[
  [0,5.75,59.2,29.5,5.7], [0,-23,57.6,14,4.4],
  [0,-28,12,5.6,1], [0,-38.3,24.5,16.8,6.5],
  [0,24.5,6.8,10.5,1], [0,29.5,3.85,9.5,.6],
  [-5,25,14,3.4,.55],[6.4,39,23.6,14.5,5.85],
  [-8.6,19.6,15,4.2,1.2],[9.4,19.6,8.8,4.2,1.2]
]
export const bridges=[[-12.04,-12.5,3.7,7.8,0],[0,-12.5,6.7,7.8,0],[12.04,-12.5,3.7,7.8,0]]
const all=[...ground,...bridges]
export const outline=(px,pz,[x,z,w,d,r])=>{
  const a=Math.abs(px-x)-w/2+r,b=Math.abs(pz-z)-d/2+r
  return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b))-r
}
export function altitude(x,z){
  if(z>=-9)return 0
  if(z>-16){
    const f=(-z-9)/7
    return 1.2*f+.34*Math.sin(f*Math.PI)
  }
  return 1.2+Math.min(1,Math.max(0,(-z-31)/5.6))*2.24
}
export function slope(x,z){
  return Math.atan((altitude(x,z-.04)-altitude(x,z+.04))/.08)
}
export const blocks=[
  ['fountain',0,-.7,3.6,3.6,2.5],
  ['cafe',-18.3,-4.84,7.6,5.1,3.6],
  ['bank',18.45,-4.75,8.12,5.45,4.3],
  ['hall',-7.75,-5.55,4.35,4.8,3.8],['tower',7.75,-5.54,4.35,4.8,4.4],
  ['house',-25,-3.85,4,4.3,3.15],['house',25,-3.85,4.5,4.3,3.7],
  ['house',-25.6,6.7,4,5.4,3.2],['house',-20.4,7.75,4.1,4.15,3.1],
  ['house',-13.35,7.27,5.5,4.56,3.3],['house',-24,15.06,4.2,4.9,3.35],
  ['house',-15.3,16.7,5.2,4.42,2.72],['house',-9.42,16.4,4.6,4.8,3.5],
  ['stall',-4.98,9.5,3.74,3.1,2.4],['stall',-4.98,14.4,3.74,3.1,2.4],
  ['stall',4.98,9.5,3.74,3.1,2.4],['stall',4.98,14.4,3.74,3.1,2.4],
  ['shed',19.9,6.67,10.22,5.16,4.1],['shed',21.2,16.03,8.9,5.1,3.25],
  ['cargo',12.3,6.75,2.6,4.2,1.68],['cargo',12.86,15.82,4.16,4.4,2.1],
  ['lighthouse',-5.45,19.58,1.95,1.95,5],
  ['academy',-18,-25.15,12.4,6.2,5.3],['castle',18,-25,12.1,6.5,6.4],
  ['tower',-6.56,-26,3.95,4.45,4],['tower',6.56,-26,3.95,4.45,4],
  ['hill',-7.7,-42.97,5.1,5.1,4.3],['hill',1.57,-43.85,4.9,4.9,3.3],
  ['hill',8.2,-40.8,5.1,5.1,4.6],
  ['house',10.42,35.64,5.2,4.05,3.1],['tower',-1.75,40.5,3.26,3.26,4.1],
  ['hill',8.24,43.45,4.06,4.06,2.6]
]
// Simple street ribbons, with gaps around the public squares.
export const streets=[
  [-15,.95,25,3.9],[15,.95,25,3.9],[0,-6.65,5.1,5.55],
  [-12.04,-4.5,3.22,9.15],[12.04,-4.5,3.22,9.15],
  [0,12.7,4.45,17.3],[-17.96,7.37,2.85,8.7],[17.96,10.49,3.15,3.46],
  [0,11.62,51,3],[9.04,10.48,2.73,15.25],[-8.91,10.48,2.65,15.25],
  [-18,18.98,12,1.85],[0,-19.74,50,3.42],[0,-22.8,4.55,15],
  [-12.04,-18.53,3.31,5.66],[12.04,-18.53,3.31,5.66],
  [0,-34.5,4.22,9.1],[0,-40,10,2.3],[0,35.05,3.32,6.18],[5.52,38.95,13.3,2.7]
]
// Green masses stand in for rows of trees in the eventual art pass.
export const trees=[]
const grove=(x,z,size=1,evergreen=false)=>trees.push([x,z,size,evergreen])
for(const sign of [-1,1]){
  for(const [x,z,s] of [[4.79,-3.46,1.08],[5.49,3.52,1],[7.12,4.06,.74],[14.9,-1.36,.75],
    [22.8,-1.36,.94],[26.74,3.65,.92],[3.88,6.45,.82],[3.7,17.84,.96],
    [26.11,-21.9,1.22],[25.23,-24.76,.85],[10.29,-26.76,1.16],[9.38,-21.88,.79],
    [5.4,-17.74,.9],[3.26,-28.8,.85],[8.91,-17.7,.82],[15.24,-17.84,.67],
    [3.13,-21.96,1.11],[3.8,-8.08,.95],[13.6,4,.94]])grove(sign*x,z,s,z< -15)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    if(i===3&&j===1||i===2&&j===1)continue
    const x=(3.55+j*3.24+Math.sin(i+j)*.71)*sign,z=-30.71-i*1.94+Math.cos(i+sign)*.55
    if(outline(x,z,ground[3])<-1)grove(x,z,.78+((i*3+j)%4)*.16,true)
  }
  grove(sign*5.4,-44.1,.83,true)
}
for(const v of [[-11.3,19.17,.68],[-24,11.17,.65],[-21.15,15.69,1],[-11,4.37,.86],[27.23,10.8,1.01],[26.3,14.1,.84],[14.1,18.54,.68],[5.8,35.8,1],[14.8,38,1.15],[12.8,42.8,1.15],[3.34,44,1.33],[-2.5,36.55,.9]])grove(...v)

const obstacles=blocks.map(([kind,x,z,w,d])=>[x,z,w,d,['hill','lighthouse','fountain'].includes(kind)?w/2:.23])
for(const [kind,x,z,w,d] of blocks){
  if(kind==='castle')for(const a of [-1,1])for(const b of [-1,1])
    obstacles.push([x+a*(w/2-.83),z+b*(d/2-.82),2.56,2.56,1.28])
  if(kind==='academy'||kind==='bank')obstacles.push([x,z+d/2+.1,w-.8,.54,.25])
}
for(const [x,z,s] of trees)obstacles.push([x,z,.64*s,.64*s,.32*s])
export function nearest(x,z){
  let best,d=Infinity
  for(const area of districts){
    const r=Math.hypot(area.x-x,area.z-z)
    if(r<d){best=area;d=r}
  }
  return {area:best,distance:d}
}
// Each edition keeps its own obstacle index and clearance grid.
export function navigation(extra=[]){
const buckets=new Map(), bucket=(x,z)=>Math.floor(x/4)*100+Math.floor(z/4)
for(const shape of [...obstacles,...extra]){
  const [x,z,w,d]=shape
  for(let i=Math.floor((x-w/2-1)/4);i<=Math.floor((x+w/2+1)/4);i++)
    for(let j=Math.floor((z-d/2-1)/4);j<=Math.floor((z+d/2+1)/4);j++){
      const k=i*100+j
      if(!buckets.has(k))buckets.set(k,[])
      buckets.get(k).push(shape)
    }
}
function open(x,z,pad=0){
  // The player has a 0.4 m collision radius. Allow seam crossings at ramps.
  if(z< -8.55+pad&&z> -16.45-pad){
    if(!bridges.some(([a,,w])=>Math.abs(x-a)<w/2-.52-pad))return false
  }else if(!all.some(rect=>outline(x,z,rect)<-.4-pad))return false
  for(const rect of buckets.get(bucket(x,z))||[])if(outline(x,z,rect)<.43+pad)return false
  return true
}
function lineClear(start,end){
  const dx=end[0]-start[0],dz=end[1]-start[1],n=Math.ceil(Math.hypot(dx,dz)/.085)
  // Reserve clearance between samples, tapering only at a manual start or end.
  for(let i=1;i<n;i++)if(!open(start[0]+dx*i/n,start[1]+dz*i/n,.048))return false
  if(!open(...end))return false
  return true
}
// Search the half-metre grid only when a direct route is blocked.
const step=.5, side=128, nav=new Uint8Array(side*192)
const index=(x,z)=>Math.round(x/step)+64+(Math.round(z/step)+96)*side
const point=i=>[(i%side-64)*step,(Math.floor(i/side)-96)*step]
for(let i=0;i<nav.length;i++)nav[i]=Number(open(...point(i),.05))
function route(from,destination){
  if(!open(...destination))return []
  if(lineClear(from,destination))return [destination]
  const queue=[],back=new Int32Array(nav.length).fill(-1)
  const start=index(...from)
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const idx=start+a+b*side
    if(nav[idx]&&lineClear(from,point(idx))){queue.push(idx);back[idx]=-2}
  }
  for(let i=0;i<queue.length;i++){
    const cur=queue[i],p=point(cur)
    if(Math.hypot(p[0]-destination[0],p[1]-destination[1])<.84&&lineClear(p,destination)){
      const path=[destination]
      let k=cur
      while(k>=0){path.unshift(point(k));k=back[k]}
      let prev=from
      const short=[]
      for(let n=0;n<path.length;n++){
        let end=n
        while(end+1<path.length&&lineClear(prev,path[end+1]))end++
        short.push(path[end]);prev=path[end];n=end
      }
      return short
    }
    for(const delta of [-1,1,-side,side,-side-1,-side+1,side-1,side+1]){
      const k=cur+delta
      if(nav[k]&&back[k]===-1&&lineClear(p,point(k))){
        queue.push(k);back[k]=cur
      }
    }
  }
  return []
}
return {open,lineClear,route}
}
export const {open,lineClear,route}=navigation()
