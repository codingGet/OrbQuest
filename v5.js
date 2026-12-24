'use strict'
// Mobile menus and non-blocking visual feedback.
const canBuzz=typeof navigator.vibrate==='function'
let lastBuzz=-1000,lastTier=0
function pulseFeedback(depth,explosion){
 if(!opt.haptics||!canBuzz||document.hidden||!phoneUI)return
 const tier=explosion?3:depth>1?2:1,now=performance.now()
 if(now-lastBuzz<105&&tier<=lastTier)return
 lastBuzz=now;lastTier=tier
 try{navigator.vibrate(tier===3?[20,32,30]:tier===2?[12,25,15]:9)}catch{}
}
function linkReward(p,m,explosion){
 pulseFeedback(m,explosion)
 if(m<2||reduced()||!opt.shake||!ctx.canvas.animate)return
 const layer=$('rewards')
 if(layer.childElementCount>16)return
 const boardRect=ctx.canvas.getBoundingClientRect(),target=$('score').getBoundingClientRect()
 const x=boardRect.left+p.x*boardRect.width/W,y=boardRect.top+p.y*boardRect.height/H
 const dx=target.left+target.width/2-x,dy=target.top+target.height/2-y
 for(let j=0;j<Math.min(6,m+1);j++){
  const dot=document.createElement('i')
  dot.style.left=x+'px';dot.style.top=y+'px';layer.append(dot)
  const move=dot.animate([{transform:'scale(.4)',opacity:0},{transform:'translate('+(j-2)*12+'px,-22px) scale(1.25)',opacity:1,offset:.18},
   {transform:'translate('+(dx*.52+32-j*14)+'px,'+(dy*.48-42)+'px)',opacity:1,offset:.56},
   {transform:'translate('+dx+'px,'+dy+'px) scale(.4)',opacity:.3}],{duration:510,delay:j*39,easing:'ease-in'})
  move.onfinish=()=>{
   if(!j&&dot.isConnected&&mode==='play'&&!modal)$('score').animate([{filter:'brightness(2.1)'},{filter:'none'}],230)
   dot.remove()
  }
 }
}
function finale(c,t){
 const paid=celebration.reward,part=1-(1-clamp(t/.83,0,1))**3
 const walletY=Y-208
 label(Math.round(score*part).toLocaleString('en-US'),X,Y+40,72,'#fff5ce')
 label('✦ '+(progress.coins-paid+Math.round(paid*part)).toLocaleString(),X,walletY,30,'#ffdb75')
 if(reduced())return
 for(let i=0;i<8;i++){
  const u=clamp((t-.08-i*.043)*2.2,0,1)
  if(!u||u>=1)continue
  const x=X+(i%2?1:-1)*(90+18*i)*sin(PI*u),y=Y+90+(walletY-Y-98)*u
  disc(c,x,y,14,'#ad5612');disc(c,x,y-2,12,'#ffca3b');disc(c,x-3,y-6,5,'#fff6ac')
 }
}
function exitWarning(c,end,risk){
 if(mode!=='play'||risk>=7)return
 c.save();c.translate(end.x,end.y)
 const strength=clamp((7-risk)/6,0,1)
 const g=c.createRadialGradient(0,0,24,0,0,105)
 g.addColorStop(0,'#ff3d1800');g.addColorStop(.36,'#ff4221');g.addColorStop(1,'#ff130000')
 c.globalAlpha=(.28+.32*strength)*(reduced()?1:.86+.14*sin(time*5))
 disc(c,0,0,105,g);c.restore()
}
function cascade(c,t){
 if(reduced())return
 c.save()
 // Light streaks and mist over the waterfall in the valley artwork.
 const sw=valley.width,sh=valley.height
 const x=portrait?(.544*sw-.47*sw)*H/sh:.544*W
 const y=H*.315
 c.translate(x,y);c.scale(portrait?1:.74,1)
 c.globalCompositeOperation='screen'
 for(let i=0;i<22;i++){
  const u=(t*(.46+i%4*.07)+i*.317)%1
  const a=(i%11-5)*6
  c.globalAlpha=.19*sin(PI*u)
  c.strokeStyle='#cef9fc';c.lineWidth=1+i%3
  c.beginPath();c.moveTo(a,u*H*.215);c.lineTo(a-1,u*H*.215+H*.033);c.stroke()
  c.globalAlpha=.065*(1-u)
  disc(c,a*1.6+u*19,H*.23-u*24,4+u*9,'#c9fffb')
 }
 c.restore()
}
const symbols=[
 'M3 19V5l6-2 6 2 6-2v14l-6 3-6-3-6 2zm6-16v14m6-12v15',
 'M12 12C9 6 3 6 3 12s6 6 9 0 9-6 9 0-6 6-9 0Z',
 'M6 3h12M6 21h12M7 3c0 5 2 7 5 9-3 2-5 4-5 9m10-18c0 5-2 7-5 9 3 2 5 4 5 9',
 'M4 5h16v15H4zM8 3v5m8-5v5M4 10h16m-11 5 2 2 4-4',
 'M5 19C0 4 16 8 20 3c1 15-8 18-15 16zm-2 2 12-10'
]
function modeBadge(i){
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[i]+'"/></svg>'
}
function fillSaves(slots){
 const host=$('slotList')
 if(!host)return
 slots.forEach((run,i)=>{
  if(!run)return
  const item=document.createElement('button')
  const date=Number.isSafeInteger(run.savedAt)&&run.savedAt>0&&run.savedAt<8640000000000000?new Date(run.savedAt).toLocaleString(opt.english?'en-US':'zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):T('旧版存档','Earlier save')
  const pct=clamp(Math.round(run.kills/levels[run.level][3]*100),0,100)
  item.innerHTML='<canvas width="180" height="115"></canvas><span><b>'+modes()[i]+' · '+levels[run.level][+opt.english]+'</b><small>'+runPreview(run)+'</small><progress value="'+pct+'" max="100"></progress><small>'+date+'</small></span><strong>'+T('续玩','Play')+'</strong>'
  previewTrack(item.querySelector('canvas'),run.level)
  item.onclick=()=>{
   if(!readRun(i))return backupMenu(T('该存档已过期','Save expired'))
   selectMode(i);reset();resumeRun()
  }
  host.append(item)
 })
}
function arrangeSettings(){
 const panel=$('panel')
 const root=document.createElement('div');root.id='prefs'
 const first=panel.querySelector('label')
 panel.insertBefore(root,first)
 const groups=[
  [T('操作','Controls'),['sensitivity','thumb','leftHand','tap','guide','haptics']],
  [T('画面','Display'),['marks','quality','shake','autoFX','english']],
  [T('声音','Audio'),['music','sound','voice']]
 ]
 for(const [title,ids] of groups){
  const section=document.createElement('section')
  section.innerHTML='<h3>'+title+'</h3>'
  for(const id of ids){
   const el=$(id)
   if(el)section.append(el.closest('label'))
  }
  root.append(section)
 }
 root.lastChild.append($('voiceStatus'))
 if(mode==='ready'){
  const controls=document.createElement('section')
  controls.innerHTML='<h3>'+T('存档与教学','Saves & tips')+'</h3>'
  for(const [name,action] of [[T('存档管理','Backups'),()=>backupMenu()],[T('操作演示','How to play'),()=>beginLesson(true)]]){
   const btn=document.createElement('button');btn.textContent=name;btn.onclick=action;controls.append(btn)
  }
  root.append(controls)
 }
 if(phoneUI){
  const handle=panel.querySelector('h1')
  let y
  handle.onpointerdown=e=>{y=e.clientY;handle.setPointerCapture(e.pointerId)}
  handle.onpointerup=e=>{if(e.clientY-y>55)closePanel()}
 }
}
function scrollMap(ch,selected){
 const land=$('land'),container=document.createElement('div')
 const gem=$('hiddenGem')
 container.id='atlas'
 const prior=[...$('routes').children]
 for(let group=0;group<5;group++){
  const area=document.createElement('section')
  const scene=document.createElement('canvas')
  scene.width=660;scene.height=1120
  const c=scene.getContext('2d')
  c.save();c.translate(-400,0);paintRealm(c,group,1680,1120);c.restore()
  c.fillStyle='#01192770';c.fillRect(0,0,660,1120)
  const title=document.createElement('b')
  title.textContent='0'+(group+1)+'   '+T(...chapters[group])
  area.append(scene,title)
  const route=document.createElement('div')
  if(group===ch)route.id='routes'
  route.className='pathNodes'
  area.append(route)
  const points=[]
  for(let n=0;n<10;n++){
   const j=group*10+n, x=330+183*sin(n*1.17),y=118+103*n
   points.push([x,y])
   if(n){
    const [px,py]=points[n-1]
    c.beginPath();c.moveTo(px,py);c.bezierCurveTo(px,py+60,x,y-60,x,y)
    c.lineWidth=19;c.strokeStyle='#27180dba';c.stroke()
    c.lineWidth=6;c.strokeStyle=j<=progress.open?'#ffe388':'#e6d7b690'
    c.setLineDash([10,9]);c.stroke();c.setLineDash([])
   }
   const btn=group===ch?prior[n]:document.createElement('button')
   const stars=progress.stars[j]
   btn.innerHTML=(j+1)+'<em>'+('★'.repeat(stars)+'☆'.repeat(3-stars))+'</em>'
   btn.setAttribute('aria-label',(j+1)+' · '+levels[j][+opt.english])
   btn.className=[j===selected?'chosen':'',j===progress.open?'now':'',guardian(j)?'boss':'',j>progress.open&&!progress.best[j]?'mist':''].join(' ')
   btn.style.left=x/6.6+'%';btn.style.top=y/11.2+'%'
   btn.onclick=()=>showMap(group,j)
   route.append(btn)
  }
  if(gem&&group===ch){gem.style.left='85%';gem.style.top='49%';area.append(gem)}
  container.append(area)
 }
 land.replaceChildren(container)
 const chosen=container.querySelector('.chosen')
 container.scrollTop=chosen.parentElement.parentElement.offsetTop+chosen.offsetTop-container.clientHeight*.48
}
let lessonTimer=0
function stopLesson(){
 clearInterval(lessonTimer);lessonTimer=0
 $('lesson').hidden=true
}
function beginLesson(replay=false){
 if(!replay&&(practice||level!==0||variant||fired||progress.best.some(Boolean)||readLocal('mj-taught')))return
 if(replay)closePanel()
 stopLesson()
 const el=$('lesson')
 el.hidden=false
 let slide=0
 const slides=T(['瞄准同色球，凑齐三颗','点炮台，交换两颗弹珠','清掉中间一组，触发连锁'],['Aim for three of one color','Tap the turret to swap','Clear the middle to chain'])
 function next(){
  if(slide>=3){stopLesson();return}
  el.dataset.step=slide
  el.innerHTML='<div class="example"><i></i><i></i><i></i><i></i><i></i><i></i><svg viewBox="0 0 26 32"><path d="M7 16V4a2.2 2.2 0 0 1 4.4 0v8c1-3 4-2 4 .5 1-2 4-1 4 .8 2-1 4 .5 4 3.3v5c0 3-3 5-3 8H9C7 24 4 22 2 18c-1.5-3 1-5 5-2Z"/></svg></div><span><small>0'+(slide+1)+' / 03</small>'+slides[slide]+'</span><button aria-label="'+T('跳过','Skip')+'">×</button>'
  el.querySelector('button').onclick=stopLesson
  slide++
 }
 next();lessonTimer=setInterval(next,2350)
 try{localStorage.setItem('mj-taught','true')}catch{}
}
function loadWorlds(){
 const images=[...worlds,gun,valley,realmArt]
 let n=0
 const status=$('loadStatus')
 status.textContent=navigator.onLine?'正在加载秘境':'离线启动'
 return Promise.all(images.map(img=>img.decode().then(()=>{
  $('loadProgress').value=++n/images.length
  status.textContent=(navigator.onLine?'正在加载秘境':'离线启动')+'  '+Math.round(n/images.length*100)+'%'
 })))
}
