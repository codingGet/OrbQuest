const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/秘境弹珠.html').href)
 await p.waitForSelector('#start')
 await p.addStyleTag({content:':root{--safe-t:48px;--safe-b:34px;--safe-l:4px;--safe-r:4px}'})
 const report=await p.evaluate(()=>{
  const original=marble
  let preview=null,hits=0,misses=0
  marble=function(...args){
   if(args[4]===.96&&ctx.globalAlpha<.6)preview=args.slice(0,3)
   return original(...args)
  }
  const check=(ok,info)=>{if(!ok)throw Error(info)}
  opt.mute=true;opt.thumb=true
  for(const n of [0,7,8,14,21,45,49]){
   level=n;reset();begin();sprite=false
   for(let i=0;i<16;i++){
    angle=Math.PI*i/8
    const dx=cos(angle),dy=sin(angle)
    const predicted=trace(X+dx*83,Y+dy*83,dx,dy,1200)
    preview=null;opt.guide=true;draw(.016)
    if(predicted){
     check(preview&&preview[0]===predicted.x&&preview[1]===predicted.y&&preview[2]===cur,'guide mismatch')
     hits++
    }else{check(!preview,'false guide');misses++}
    preview=null;opt.guide=false;draw(.016)
    check(!preview,'guide ignored')
   }
  }
  marble=original
  for(const id of ['aimPad','swap','score','gear']){
   const r=$(id).getBoundingClientRect()
   check(r.top>=48&&r.bottom<=810&&r.left>=4&&r.right<=386,id+' outside safe area')
  }
  return {hits,misses}
 })
 assert(report.hits>0&&report.misses>0)
 console.log('Guide ON/OFF, 7 levels x 16 directions, simulated safe area OK',report)
 }finally{await b.close()}
})()
