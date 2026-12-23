// Offline distribution: keep master PNGs untouched. Encode each image once per source change.
const fs=require('node:fs'), {execFileSync}=require('node:child_process')
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const files=['forest.png','cannon.png',...Array.from({length:7},(_,i)=>'world'+(i+2)+'.png')]
fs.mkdirSync('dist-assets',{recursive:true})
function encode(name){
 const target='dist-assets/'+name.replace('.png','.webp')
 try{
  if(!fs.existsSync(target)||fs.statSync(target).mtimeMs<fs.statSync(name).mtimeMs){
   execFileSync('ffmpeg',['-nostdin','-v','error','-y','-i',name,'-c:v','libwebp','-quality',name==='cannon.png'?'94':'88','-compression_level','5','-frames:v','1',target],{windowsHide:true})
  }
  const bytes=fs.readFileSync(target)
  if(bytes.toString('ascii',8,12)!=='WEBP')throw Error('Invalid WebP')
  return 'data:image/webp;base64,'+bytes.toString('base64')
 }catch(e){
  console.warn('Using original PNG for '+name)
  return 'data:image/png;base64,'+fs.readFileSync(name).toString('base64')
 }
}
let src=read('game.js')
for(const name of files){
 if(!src.includes(name))throw Error('Missing asset reference: '+name)
 src=src.replace(name,()=>encode(name))
}
const html=read('index.html').replace('<link rel="stylesheet" href="v2.css">',()=>'<style>'+read('v2.css')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>'+ (p==='game.js'?src:p==='v2.js'?read(p).replace('valley.png',()=>encode('valley.png')):p==='v4.js'?read(p).replace('realms.png',()=>encode('realms.png')):read(p)).replace(/<\/script/gi,'<\\/script')+'\n</script>')
if(html.includes('<script src='))throw Error('External script left in package')
fs.writeFileSync('秘境弹珠.html',html)
console.log('Offline HTML:',Buffer.byteLength(html),'bytes')

