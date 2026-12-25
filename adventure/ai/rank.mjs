import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'

let busy=false
function valid(items,max) {
  return Array.isArray(items)&&items.length>0&&items.length<=max&&
    Array.from(items).every(s=>typeof s==='string'&&s.trim()&&s.length<=320&&!/[\u3400-\u9fff]/.test(s))
}

// Optional Node adapter. Never import this module in the browser bundle.
export async function rank(queries,passages) {
  if (!valid(queries,4)||!valid(passages,32)) throw new TypeError('Invalid English ranking batch')
  if (process.platform!=='darwin'||busy) throw new Error('Native ranking unavailable')
  busy=true
  try {
    const input=JSON.stringify([Array.from(queries),Array.from(passages)])
    const result=await new Promise((resolve,reject)=>{
      const script=fileURLToPath(new URL('./rank.swift',import.meta.url))
      const child=spawn('/usr/bin/swift',[script],{stdio:['pipe','pipe','ignore'],timeout:2700,killSignal:'SIGKILL'})
      const failure=()=>reject(new Error('English embedding unavailable or timed out'))
      let output='',size=0
      child.once('error',failure)
      child.stdin.on('error',()=>child.kill('SIGKILL'))
      child.stdout.on('data',chunk=>{
        size+=chunk.length
        if (size>8192) child.kill('SIGKILL')
        else output+=chunk
      })
      child.once('close',code=>{
        if (code!==0||size>8192) return failure()
        try {resolve(JSON.parse(output))} catch {failure()}
      })
      child.stdin.end(input)
    })
    if (!Array.isArray(result)||result.length!==queries.length||!result.every(row=>
      Array.isArray(row)&&row.length===passages.length&&row.every(n=>Number.isFinite(n)&&Math.abs(n)<=1))) {
      throw new Error('Invalid native scores')
    }
    return result
  } finally {busy=false}
}
