// Load the rejected experiment for replay. The V1 hook uses a separate URL.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const target=new URL('../../adventure/quest-engine.js',import.meta.url).href
const source=readFileSync(new URL('v2-engine.txt',import.meta.url),'utf8')
assert.equal(createHash('sha256').update(source).digest('hex'),
  '49b576da5fc1f90eac6ee61f6f8d07bc7965bb70891f9647656b86726572b65a')
registerHooks({
  load(url,context,next){
    if(url===target)return {format:'module',source,shortCircuit:true}
    return next(url,context)
  }
})
