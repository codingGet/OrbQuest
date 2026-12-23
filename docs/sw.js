const prefix='marbles-'+self.registration.scope+'-'
const version=prefix+'my07j22d'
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
