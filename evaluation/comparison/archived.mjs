// Preload only for historical replays. Later V2 and V3 hooks override the engine.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const archive=new Map()
for(const [path,file,hash] of [
  ['ai/knowledge-evidence.js','archived-evidence.txt','ad247e7d2b6f4f1859bd465134a8340798ec4f5beb7d1575c85b2901c69609cf'],
  ['quest-engine.js','v4-engine.txt','7c2bd7b343ec9e617d891226472b22f8518111ef3bca56d04bdda5886d965203']
]){
  const source=readFileSync(new URL(file,import.meta.url),'utf8')
  assert.equal(createHash('sha256').update(source).digest('hex'),hash)
  archive.set(new URL('../../adventure/'+path,import.meta.url).href,source)
}
registerHooks({
  load(url,context,next){
    if(archive.has(url))return {format:'module',source:archive.get(url),shortCircuit:true}
    return next(url,context)
  }
})
