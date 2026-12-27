// Load the first filter for replay. The V1 hook uses a separate URL.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const target=new URL('../../adventure/quest-engine.js',import.meta.url).href
const source=readFileSync(new URL('v3-engine.txt',import.meta.url),'utf8')
assert.equal(createHash('sha256').update(source).digest('hex'),
  '9244dac30a691776ac027d8af0da1b7b6d9c5d47fbcf8538c87f1a63d9e4b0af')
registerHooks({
  load(url,context,next){
    if(url===target)return {format:'module',source,shortCircuit:true}
    return next(url,context)
  }
})
