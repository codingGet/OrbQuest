// Build public assets only. The hosted edition has no dependencies outside its own folder.
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const dir='PWA/'
fs.mkdirSync(dir,{recursive:true})
const icons=[192,512].map(size=>{
 const src='icon-'+size+'.png'
 execFileSync('ffmpeg',['-nostdin','-v','error','-y','-i','cannon.png','-vf','scale='+size+':'+size+':flags=lanczos','-frames:v','1',dir+src],{windowsHide:true})
 return {src,sizes:size+'x'+size,type:'image/png'}
})
const app={id:'./',scope:'./',start_url:'./index.html',name:'秘境弹珠 · Mystic Marbles',short_name:'秘境弹珠',lang:'zh-CN',display:'standalone',orientation:'any',theme_color:'#102c29',background_color:'#061414',icons}
fs.writeFileSync(dir+'manifest.webmanifest',JSON.stringify(app,null,2))
const head='<meta name="theme-color" content="#102c29"><link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icon-192.png"><link rel="apple-touch-icon" href="./icon-192.png">'
let html=fs.readFileSync('秘境弹珠.html','utf8').replace('<title>',head+'<title>')
fs.writeFileSync(dir+'index.html',html)
const rev=Date.now().toString(36)
fs.writeFileSync(dir+'sw.js',`const prefix='marbles-'+self.registration.scope+'-'
const version=prefix+'${rev}'
const paths=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(paths.map(s=>new Request(s,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const urls=paths.map(s=>new URL(s,self.registration.scope).href)
 const address=new URL(e.request.url)
 address.search=''
 const url=address.href===self.registration.scope?urls[0]:address.href
 if(!urls.includes(url))return
 if(url===urls[0]&&e.request.mode==='navigate'){
  e.respondWith((async()=>{
   const cache=await caches.open(version)
   const controller=new AbortController()
   const timer=setTimeout(()=>controller.abort(),3500)
   try{
    const fresh=await fetch(e.request,{signal:controller.signal,cache:'no-cache'})
    if(fresh.ok&&fresh.headers.get('content-type')?.includes('text/html')){
     await cache.put(url,fresh.clone()).catch(()=>{})
     return fresh
    }
    return (await cache.match(url))||fresh
   }catch{return (await cache.match(url))||Response.error()}
   finally{clearTimeout(timer)}
  })())
  return
 }
 e.respondWith(caches.open(version).then(async cache=>(await cache.match(url))||fetch(e.request)))
})
`)
console.log('PWA ready',rev)
