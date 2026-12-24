const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5000)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/秘境弹珠.html').href)
 await p.waitForSelector('#start')
 await p.tap('#gear')
 await p.check('#thumb');await p.check('#leftHand')
 await p.getByText('完成',{exact:true}).tap()
 await p.reload();await p.tap('#start')
 await p.waitForSelector('#aimPad')
 const pad=await p.locator('#aimPad').boundingBox(),swap=await p.locator('#swap').boundingBox()
 assert(swap.x+swap.width<pad.x)
 const touch=await p.context().newCDPSession(p)
 const event=(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
 const x=pad.x+pad.width/2,y=pad.y+24
 const a=await p.evaluate(()=>angle)
 await event('touchStart',x,y);await event('touchMove',x+46,y)
 assert.notEqual(await p.evaluate(()=>angle),a)
 await event('touchMove',x+46,y-85);await event('touchEnd')
 assert.equal(await p.evaluate(()=>fired),0)
 await event('touchStart',x,y);await event('touchMove',x-36,y);await event('touchEnd')
 assert.equal(await p.evaluate(()=>fired),1)
 await p.waitForTimeout(400);await p.tap('#gear');await p.uncheck('#leftHand');await p.getByText('完成',{exact:true}).tap()
 await p.waitForFunction(()=>!document.querySelector('#box').classList.contains('leftHand'))
 assert((await p.locator('#swap').boundingBox()).x>x)
 for(const [width,height] of [[320,568],[360,740],[390,844],[430,932],[844,390],[768,1024]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(300)
  const overflow=await p.evaluate(()=>{
   const faults=[]
   const rect=id=>$(id).getBoundingClientRect()
   function pair(a,b){
    const x=rect(a),y=rect(b)
    if(Math.min(x.right,y.right)>Math.max(x.left,y.left)+1&&Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top)+1)faults.push([a,b,opt.english])
   }
   for(const en of [false,true]){
    opt.english=en;home=false;reset();begin();saveAndExit()
    pair('start','homebar');pair('resume','branding')
    resumeRun();streak=4;hud()
    pair('swap','aimPad');pair('hint','aimPad');pair('streak','heat');pair('hint','swap')
    const canvas=ctx.canvas.getBoundingClientRect()
    if(Math.abs(canvas.width/canvas.height-W/H)>.01)faults.push(['distortion',canvas.width,canvas.height])
   }
   return faults
  })
  assert.deepEqual(overflow,[],width+' '+JSON.stringify(overflow))
 }
 assert.deepEqual(errors,[])
 console.log('Touch pad cancel/fire, preferences, left/right swap, 6 viewport sizes x 2 languages OK')
 }finally{await b.close()}
})()
