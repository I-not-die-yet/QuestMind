// Only the bundled library, worker and example are unpacked from the HTML.
// Student files are passed as data to PDF.js, never to a module loader.
async function unpack(id){
  if(!window.DecompressionStream)throw Error('This browser can’t open the embedded PDF reader. Paste a paragraph instead.')
  const bytes=Uint8Array.from(atob(document.getElementById(id).textContent),c=>c.charCodeAt(0))
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}

async function moduleURL(id){
  return URL.createObjectURL(new Blob([await unpack(id)],{type:'text/javascript'}))
}

let reader
async function openPDF(){
  const url=await moduleURL('pdf-library')
  try{
    const pdf=await import(url)
    // The worker URL is reused by subsequent imports and released on page unload.
    pdf.GlobalWorkerOptions.workerSrc=await moduleURL('pdf-worker')
    return pdf
  }finally{URL.revokeObjectURL(url)}
}

export function embeddedPDF(){
  return reader??=openPDF()
}

export async function samplePDF(field=false){
  return new File([await unpack(field?'pdf-field':'pdf-sample')],field?'Field-notes.pdf':'Sample-notes.pdf',{type:'application/pdf'})
}
