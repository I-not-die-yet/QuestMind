import {test} from 'node:test'
import assert from 'node:assert/strict'
import {districts,blocks,bridges,altitude,open,spawn,lineClear,route} from './layout.js'

const target=({x,z})=>[x,z]
test('Every marker has a navigable approach from spawn and every other marker',()=>{
  assert.ok(open(...spawn))
  for(const from of [spawn,...districts.map(target)]){
    for(const p of districts){
      if(from[0]===p.x&&from[1]===p.z)continue
      const to=target(p)
      const path=route(from,to)
      assert.deepEqual(path.at(-1),to,'Unreachable '+p.name+' from '+from)
      let previous=from
      for(const point of path){
        assert.ok(lineClear(previous,point),'Blocked segment from '+previous+' to '+point)
        // Independently test the swept path, including corners at bridge approaches.
        const dx=point[0]-previous[0],dz=point[1]-previous[1]
        const n=Math.ceil(Math.hypot(dx,dz)/.02)
        for(let i=1;i<n;i++)assert.ok(open(previous[0]+dx*i/n,previous[1]+dz*i/n))
        previous=point
      }
    }
  }
})
test('The three ramps, forest ascent and pier can be crossed without jumps',()=>{
  const segments=[...bridges.map(([x])=>[x,-17,-8]),[0,-40,-17],[0,19,36]]
  for(const [x,start,end] of segments){
    assert.ok(lineClear([x,start],[x,end]))
    for(let z=start;z<end;z+=.05)assert.ok(Math.abs(altitude(x,z+.05)-altitude(x,z))<.021)
  }
})
test('Water and building interiors are out of bounds',()=>{
  for(const p of [[-7,-12.5],[7,-12.5],[10,27],[0,-48],[30,0],...blocks.map(([,x,z])=>[x,z])]){
    assert.equal(open(...p),false,'Expected obstacle at '+p)
    assert.deepEqual(route(spawn,p),[])
  }
})
test('No isolated pockets on the half-metre navigation grid',()=>{
  const unvisited=new Set()
  const key=(x,z)=>x*1000+z
  for(let x=-60;x<=60;x++)for(let z=-94;z<=94;z++){
    if(open(x/2,z/2,.05))unvisited.add(key(x,z))
  }
  const queue=[spawn.map(v=>Math.round(v*2))]
  assert.ok(unvisited.delete(key(...queue[0])))
  for(const [x,z] of queue)for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
    const k=key(i,j)
    if(unvisited.has(k)&&lineClear([x/2,z/2],[i/2,j/2])){
      unvisited.delete(k)
      queue.push([i,j])
    }
  }
  assert.equal(unvisited.size,0)
})
