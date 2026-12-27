import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareLoop,musicScene,nearby,playhead,volume} from '../adventure/music.js'
import {renderEffect,surface} from '../adventure/effects.js'

test('Music resumes at elapsed time, skipping the blended head on repeat',()=>{
  const loop={loopStart:2,loopEnd:12}
  assert.equal(playhead(loop,1),1)
  assert.equal(playhead(loop,12),2)
  assert.equal(playhead(loop,33.25),3.25)
  for(const type of ['notebook','desk']){
    assert.equal(musicScene({open:true,dataset:{},matches:s=>s.includes('.'+type)}),'reading')
  }
})

test('Saved channel levels retain zero and safely handle invalid values',()=>{
  assert.equal(volume({},'music'),75)
  assert.equal(volume({musicVolume:0},'music'),0)
  assert.equal(volume({ambientVolume:170},'ambient'),100)
  assert.equal(volume({interfaceSoundVolume:-3},'interfaceSound'),0)
})

test('Footsteps follow the plaza, paths, bridge deck, pier and grass',()=>{
  assert.equal(surface(0,4.2),'stone')
  assert.equal(surface(-18,1),'stone')
  assert.equal(surface(12,-12.5),'wood')
  assert.equal(surface(0,27),'wood')
  assert.equal(surface(4,-36),'grass')
})

test('Every synthesized prop has finite samples, headroom and quiet ends',()=>{
  for(const kind of ['stone','wood','grass','page','clue','correct','star','print','lights','gate','paid','fit','tap','retry','click']){
    const samples=renderEffect(kind,44100)
    const peak=samples.reduce((max,s)=>Math.max(max,Math.abs(s)),0)
    assert.ok(peak>.002&&peak<.2,kind)
    assert.equal(Math.abs(samples[0]),0)
    assert.ok(Math.abs(samples.at(-1))<.00001,kind)
  }
})

test('Ambience fades with distance and stays out of the square and market',()=>{
  for(const [id,x,z] of [['cafe',-17.5,.6],['forest',0,-40],['harbour',0,23.7]]){
    assert.equal(nearby(x,z).id,id)
    assert.ok(nearby(x+5,z).level<nearby(x,z).level)
  }
  assert.equal(nearby(0,4.2),null)
  assert.equal(nearby(0,12),null)
})

for(const track of ['town','study','cafe','harbour','forest'])test(track+' loop joins adjacent samples in both channels',()=>{
  const channels=[1,-1].map(sign=>Float32Array.from({length:8000},(_,i)=>sign*Math.sin(i*.03)))
  const original=channels.map(c=>c.slice())
  const loop=prepareLoop({sampleRate:1000,length:8000,numberOfChannels:2,getChannelData:i=>channels[i]},track)
  assert.ok(loop.start<loop.loopStart&&loop.loopStart<loop.loopEnd&&loop.loopEnd<8)
  channels.forEach((samples,i)=>{
    const end=Math.round(loop.loopEnd*1000),start=Math.round(loop.loopStart*1000)
    assert.equal(samples[end-1],original[i][start-1])
    assert.equal(samples[start],original[i][start])
  })
})

test('Study overrides speaker portraits and closing a dialog restores exploration',()=>{
  const panel={open:true,dataset:{speaker:'pip'},matches:()=>false,querySelector:()=>null}
  assert.equal(musicScene(panel),'dialogue')
  panel.matches=()=>true
  assert.equal(musicScene(panel),'study')
  panel.dataset.speaker='festival'
  assert.equal(musicScene(panel),'festival')
  panel.open=false
  assert.equal(musicScene(panel),'town')
})
