const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict')
const server=http.createServer((req,res)=>{
 const types={'/index.html':'text/html; charset=utf-8','/sw.js':'application/javascript','/manifest.webmanifest':'application/manifest+json','/icon-192.png':'image/png','/icon-512.png':'image/png'}
 const path=req.url.split('?')[0]
 const url=path==='/'?'/index.html':path
 if(!Object.hasOwn(types,url)){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':types[url]});res.end(fs.readFileSync('PWA'+url))
})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const p=await b.newPage({viewport:{width:1200,height:800}})
 const url='http://127.0.0.1:'+server.address().port+'/index.html'
 p.setDefaultTimeout(7000)
 await p.goto(url);await p.waitForSelector('#start')
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 assert.equal(await p.evaluate(async()=>{const keys=await caches.keys();return (await (await caches.open(keys[0])).keys()).length}),4)
 await p.goto(new URL('/?v=4.0.1',url).href)
 await p.waitForSelector('#start')
 await p.context().setOffline(true);server.close()
 await p.reload();await p.waitForSelector('#start');await p.goto(new URL('/?v=4.0',url).href);await p.click('#start');await p.mouse.click(585,610)
 await p.waitForFunction(()=>combo>=2)
 await p.goto(url);await p.waitForSelector('#resume')
 console.log('sw controlled, cached 4 assets, origin stopped, offline index and versioned URL reload, combo and resume OK')
 }finally{server.close();await b.close()}
})()
