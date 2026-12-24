const {chromium,devices}=require('playwright'),fs=require('fs'),http=require('http'),assert=require('node:assert/strict')
const server=http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice('/OrbQuest/'.length)||'index.html'
 const types={'index.html':'text/html; charset=utf-8','manifest.webmanifest':'application/manifest+json','sw.js':'application/javascript','icon-192.png':'image/png','icon-512.png':'image/png'}
 if(!Object.hasOwn(types,name))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':types[name]}).end(fs.readFileSync('PWA/'+name))
})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+server.address().port+'/OrbQuest/'
 const errors=[]
 for(const kind of ['ios','android','standalone','desktop']){
 const p=await b.newPage(kind==='desktop'?{}:{...devices[kind==='android'?'Pixel 5':'iPhone 13'],deviceScaleFactor:1})
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(kind=>{
  if(kind==='standalone')Object.defineProperty(navigator,'standalone',{value:true})
  window.addEventListener('beforeinstallprompt',e=>{if(e.isTrusted){e.preventDefault();e.stopImmediatePropagation()}},true)
 },kind)
 await p.goto(url);await p.waitForSelector('#start')
 if(kind==='standalone'||kind==='desktop'){assert.equal(await p.isVisible('#shortcut'),false);continue}
 for(const [width,height] of [[320,568],[390,844],[844,390],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForFunction(()=>{const rect=document.getElementById('box').getBoundingClientRect();return rect.top>=-1&&rect.left>=-1&&Math.abs(rect.width-Math.min(innerWidth,innerWidth>innerHeight?innerHeight*1.5:innerWidth))<2})
  const {x,y,width:w,height:h}=await p.locator('#shortcut').boundingBox()
  const r=await p.locator('#audio').boundingBox()
  assert.equal(await p.getAttribute('#shortcut','aria-label'),'添加到主屏幕');assert(x>0&&x+w<=r.x+1&&y>=0&&y+h<height)
 }
 await p.tap('#shortcut')
 assert.match(await p.innerText('.installSteps'),kind==='ios'?/Safari/:/Chrome/)
 assert.equal(await p.inputValue('#appLink'),url)
 await p.locator('#panel button').first().tap()
 if(kind==='android'){
  for(const outcome of ['dismissed','accepted']){
   await p.evaluate(outcome=>{
    const e=new Event('beforeinstallprompt',{cancelable:true})
    e.prompt=async()=>window.prompts=(window.prompts||0)+1
    e.userChoice=Promise.resolve({outcome})
    window.dispatchEvent(e)
   },outcome)
   await p.tap('#shortcut')
   assert.equal(await p.isVisible('#shortcut'),outcome==='dismissed')
  }
  assert.equal(await p.evaluate(()=>window.prompts),2)
 }
 await p.tap('#start');assert(!await p.isVisible('#shortcut'))
 await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('Mobile layout, iOS/Android guide, simulated install dismiss/accept, standalone, desktop and play OK')
 }finally{await b.close();server.close()}
})()
