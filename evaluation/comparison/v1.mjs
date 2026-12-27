// Map only the story engine to its original bytes. The game never loads this hook.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const engine=new URL('../../adventure/quest-engine.js',import.meta.url).href
const source=readFileSync(new URL('v1-engine.txt',import.meta.url),'utf8')
assert.equal(createHash('sha256').update(source).digest('hex'),
  'ce22b906a61128ac2b5ff7abe323c946577b8bd4c1960b8b0de445acfdd7bd85')
const hook=registerHooks({
  resolve(specifier,context,next){
    const result=next(specifier,context)
    if(result.url===engine)return {...result,url:engine+'?v1'}
    return result
  },
  load(url,context,next){
    if(url===engine+'?v1')return {format:'module',source,shortCircuit:true}
    return next(url,context)
  }
})
export const restore=()=>hook.deregister()
