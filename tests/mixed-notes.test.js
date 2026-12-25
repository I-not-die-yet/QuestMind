import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {File} from 'node:buffer'
import {parseFile} from '../src/notes.js'
import {prepareAdventure} from '../adventure/import-cases.js'
import {prepareCases,decision} from '../adventure/casebook.js'
import {generateFieldCases} from '../adventure/ai/field.js'
import {stock} from '../adventure/places.js'

const sample=await readFile(new URL('../play/Mixed-notes.txt',import.meta.url))
const pages=await parseFile(new File([sample],'Mixed-notes.txt'))
const ids=cases=>cases.missions.map(m=>m.id)

test('One TXT import keeps the receipt alongside two competing food chains and a storage example',async t=>{
  // Compare the same input through all three entry points. A future improvement
  // to the standalone parser should not make this integration test fail.
  const maths=await prepareCases(pages)
  const field=await generateFieldCases(pages)
  const combined=await prepareAdventure(pages)
  t.diagnostic('Maths alone: '+JSON.stringify(ids(maths))+' | Field alone: '+JSON.stringify(ids(field))+
    ' | Adventure: '+JSON.stringify(ids(combined)))
  assert.deepEqual(ids(combined),['forest','academy','market'])
  const [fern,byte,pip]=combined.missions
  assert.deepEqual(fern.chain,['Grass','Rabbit','Fox'])
  assert.deepEqual([byte.volatile,byte.persistent],['RAM','SSD'])
  assert.equal(pip.quote,'Paid $60 after a 25% discount.')
  for(const m of combined.missions){
    assert.equal(m.page,1)
    assert.ok(m.quote&&pages[0].includes(m.quote))
    assert.equal(m.engine,'local')
  }
})

test('Only the receipt changes. Pip moves the correct basket from pears to plums',async t=>{
  const update=rate=>prepareAdventure([pages[0].replace('25%',rate+'%')])
  const original=await update(25)
  for(const [rate,fruit,tag] of [[25,'Pears',80],[20,'Plums',75]]){
    const {missions}=rate===25?original:await update(rate)
    assert.deepEqual(missions.slice(0,2),original.missions.slice(0,2))
    const pip=missions[2]
    assert.equal(pip.mode,'reverse')
    assert.equal(pip.paid,60)
    assert.equal(pip.verifiedAnswer,tag)
    assert.deepEqual(stock(pip).filter(b=>b.match).map(b=>[b.name,b.price]),[[fruit,tag]])
    const puzzle=decision(pip)
    const calculation=puzzle.options[puzzle.index][1]
    assert.equal(calculation,'$60 ÷ '+(100-rate)+'%')
    t.diagnostic(rate+'% off: '+calculation+' = $'+tag+' ('+fruit+')')
  }
  // $119.99 and $120.00 can both round to $60.00 after a 50% discount.
  const ambiguous=await update(50)
  assert.deepEqual(ambiguous.missions,original.missions.slice(0,2))
})

test('A simulated selector can switch Fern’s evidence but cannot rewrite Pip’s receipt',async()=>{
  const local=await prepareAdventure(pages)
  let request
  const selected=await prepareAdventure(pages,{askField:prompt=>{
    request=prompt
    return '{"forest":2}'
  }})
  assert.match(request,/Wheat -> Mouse -> Owl/)
  assert.doesNotMatch(request,/RAM|\$60/)
  const fern=selected.missions[0]
  assert.equal(fern.engine,'model')
  assert.equal(fern.quote,'Food chain: Wheat -> Mouse -> Owl')
  assert.deepEqual(fern.chain,['Wheat','Mouse','Owl'])
  assert.deepEqual(selected.missions.slice(1),local.missions.slice(1))
  const invalid=await prepareAdventure(pages,{askField:()=>'{"forest":7}'})
  assert.deepEqual(invalid.missions,local.missions)
})
