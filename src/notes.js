// PDF text stays in this tab. Only bounded candidate excerpts reach the local model.
export async function parseFile(file,loadPdf){
  if(!file||!file.size)throw Error('Choose a non-empty file.')
  if(file.size>12*1024*1024)throw Error('Please choose a file smaller than 12 MB.')
  if(/\.(txt|md)$/i.test(file.name))return [(await file.text()).trim()]
  if(!/\.pdf$/i.test(file.name))throw Error('Please choose a PDF, TXT or Markdown document.')
  if(!loadPdf&&location.protocol==='file:')throw Error('Open Start QuestMind.command for PDF files, or paste the text below.')
  const pdf=loadPdf?await loadPdf():await import('./pdf.min.mjs')
  if(!loadPdf)pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
  const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useSystemFonts:true})
  try{
    const doc=await task.promise
    if(doc.numPages>40)throw Error('Choose a PDF with up to 40 pages.')
    const pages=[]
    for(let i=1;i<=doc.numPages;i++){
      const page=await doc.getPage(i),content=await page.getTextContent()
      let text='',last
      for(const item of content.items){
        if(!('str' in item))continue
        if(last&&!text.endsWith('\n')){
          const dy=Math.abs(item.transform[5]-last.transform[5])
          if(dy>Math.max(item.height,last.height)*.7)text+='\n'
          else if(item.transform[4]-last.transform[4]-last.width>1&&!text.endsWith(' '))text+=' '
        }
        text+=item.str+(item.hasEOL?'\n':'')
        last=item
      }
      pages.push(text.trim())
      page.cleanup()
    }
    if(!pages.some(p=>p.length))throw Error('This PDF has no selectable text. Paste a typed example instead.')
    return pages
  }catch(e){
    if(e.name==='PasswordException')throw Error('This PDF needs a password. Please paste the relevant lines instead.')
    if(e.name!=='Error')throw Error('Couldn’t read this PDF. Try a text-based PDF or paste a paragraph.')
    throw e
  }finally{await task.destroy()}
}
