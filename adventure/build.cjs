const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8')
// Keep the self-contained file small and defer unpacking PDF.js until a PDF is selected.
const embedded=(id,name)=>{
  const bytes=fs.readFileSync(path.resolve(__dirname,'../play',name))
  return '<script type="application/octet-stream" id="'+id+'">'+require('node:zlib').gzipSync(bytes).toString('base64')+'</script>'
}
const code=require('esbuild').buildSync({absWorkingDir:__dirname,entryPoints:['app.js'],
  nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),
  bundle:true,format:'iife',target:'es2022',minify:true,write:false,external:['./pdf.min.mjs']}).outputFiles[0].text
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',
  ()=>'<style>'+read('../greybox/style.css')+'\n'+read('style.css')+'</style>')
  .replace('<script src="app.js"></script>',()=>`<!-- Three.js\n${read('../play/three-LICENSE.txt')}\n--><script>${code.replace(/<\/script/gi,'<\\/script')}</script>`)
  .replace('</body>',()=>'<!-- PDF.js\n'+read('../play/pdfjs-LICENSE.txt')+'\n-->'+
    embedded('pdf-library','pdf.min.mjs')+embedded('pdf-worker','pdf.worker.min.mjs')+embedded('pdf-sample','Sample-notes.pdf')+embedded('pdf-field','Field-notes.pdf')+'</body>')
fs.writeFileSync(path.resolve(__dirname,'../QuestMind-Adventure.html'),html)
console.log('QuestMind-Adventure.html',Buffer.byteLength(html),'bytes')
