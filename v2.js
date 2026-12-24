'use strict'
const valley=new Image()
valley.src='valley.png'
const noMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
let home=true,lowFX=false,frameCost=16,qualityTimer=0,hero,editor=null,portal=0
const appleMobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const phoneUI=appleMobile||/Android|Mobile/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches
const standalone=matchMedia('(display-mode: standalone)')
const installablePage=phoneUI&&window.isSecureContext&&location.protocol!=='file:'&&!!document.querySelector('link[rel=manifest]')
let installEvent=null,installed=false
function showShortcut(){
 return installablePage&&!installed&&!standalone.matches&&!navigator.standalone
}
if(installablePage){
 window.addEventListener('beforeinstallprompt',e=>{
  if(!showShortcut())return
  e.preventDefault()
  installEvent=e
 })
 window.addEventListener('appinstalled',()=>{
  installed=true;installEvent=null;$('shortcut').hidden=true
 })
}
function shortcutGuide(){
 const steps=appleMobile?T([
  '在 Safari 中打开本页，点分享按钮。若未显示，先点「…」。',
  '向下滑动，选择「添加到主屏幕」。',
  '若看到「作为网页 App 打开」，请开启它，再点「添加」。'
 ],[
  'Open this page in Safari and tap Share. Look under More (…) if needed.',
  'Scroll down and tap Add to Home Screen.',
  'Turn on Open as Web App if shown, then tap Add.'
 ]):T([
  '在 Chrome 中打开本页，点右上角的「⋮」。',
  '选择「添加到主屏幕」或「安装应用」。',
  '按提示确认安装，或选择「创建快捷方式」。'
 ],[
  'Open this page in Chrome and tap ⋮.',
  'Choose Add to Home screen or Install app.',
  'Confirm installation or choose Create shortcut.'
 ])
 const url=new URL('./',document.querySelector('link[rel=manifest]').href).href
 panel(T('添加到主屏幕','Add to Home Screen'),
  '<div class="appPreview"><img src="./icon-192.png" alt="">'+T('秘境弹珠','Mystic Marbles')+'</div><ol class="installSteps">'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol><input readonly id="appLink" aria-label="'+T('游戏网址','Game URL')+'">',
  [[T('知道了','Done'),closePanel],[T('复制网址','Copy link'),async e=>{
   const btn=e.currentTarget,input=$('appLink')
   try{await navigator.clipboard.writeText(url);btn.textContent=T('已复制','Copied')}
   catch{input.focus();input.select();input.setSelectionRange(0,url.length);btn.textContent=T('长按网址复制','Hold link to copy')}
  }]])
 $('appLink').value=url
}
async function addShortcut(){
 if(!home||!showShortcut())return
 const request=installEvent
 if(!request)return shortcutGuide()
 installEvent=null
 $('shortcut').disabled=true
 try{
  await request.prompt()
  if((await request.userChoice).outcome==='accepted')installed=true
 }catch{if(home&&showShortcut()&&!modal)shortcutGuide()}
 finally{$('shortcut').disabled=false;$('shortcut').hidden=!home||!showShortcut()}
}
const details=[
 ['瞄准红球对，试试第一组连锁','Aim at the red pair for a chain reaction'],
 ['荷叶遮挡时，瞄准另一段球链','Shoot around the lily pad'],
 ['弹珠从传送门另一端出现','Marbles travel through a portal'],
 ['糖浆路段会减慢球链','Syrup slows the chain'],
 ['隧道内的弹珠无法命中','Marbles hide in the tunnel'],
 ['水流路段会加速球链','Watch for the fast current'],
 ['闸门周期性开合','Time your shot between gate closures'],
 ['从折纸捷径穿过交叉点','Use the shortcut through the crossing'],
 ['两秒内交替消除两轨，额外加分','Clear both tracks within 2s for a bonus'],
 ['三阶段挑战，留意闸门与变速','Three phases with moving gates and changing speed']
]
const words=['','', 'NICE!', 'GREAT!', 'AMAZING!', 'EXCELLENT!']
const specialNames=[['倒退','Rewind'],['减速','Slow'],['精准','Aim'],['爆破','Blast'],['彩虹','Rainbow'],['冰冻','Freeze'],['闪电','Lightning'],['火焰','Fire'],['钻石','Diamond'],['石化','Stone'],['漩涡','Vortex']]
let fever,charge,freeze,fire,bonusCoins,phase,prevLane,prevClear,slowmo,syncCount
function freshBoosts(data={}){
 fever=clamp(+data.fever||0,0,15);restoreHeat(data);loadExtras(data);charge=clamp(+data.charge||0,0,99)
 freeze=clamp(+data.freeze||0,0,4);fire=clamp(+data.fire||0,0,2)
 bonusCoins=validNumber(data.bonusCoins)?data.bonusCoins:0
 phase=clamp(+data.phase||1,1,3);prevLane=-1;prevClear=-100;slowmo=0;syncCount=0
 if(data.prevLane===1||data.prevLane===0){prevLane=data.prevLane;prevClear=data.prevClear||0}
}
function boosts(){return {magnet,hourglass,shield,sprite,assisted,fever,heatSpan,heatExtra,heatBank,charge,freeze,fire,bonusCoins,phase,prevLane,prevClear}}
function reduced(){return lowFX||!opt.quality||noMotion.matches}
function assess(t){
 if(!opt.autoFX){lowFX=false;return}
 if(t<1||t>160||modal||mode!=='play'||document.hidden)return
 frameCost=frameCost*.97+t*.03
 if((!lowFX&&frameCost>25)||(lowFX&&frameCost<18.5)){
  qualityTimer+=t
  if(qualityTimer>(lowFX?6000:1600)){lowFX=!lowFX;qualityTimer=0}
 }else qualityTimer=0
}
function drawHome(c){
 c.save()
 const t=noMotion.matches?0:time
 const sw=valley.naturalWidth,sh=valley.naturalHeight
 if(portrait)c.drawImage(valley,sw*.47,0,sh*W/H,sh,0,0,W,H)
 else c.drawImage(valley,0,0,W,H)
 let shadow=portrait?c.createLinearGradient(0,0,0,H):c.createLinearGradient(0,0,W,0)
 if(portrait){
 shadow.addColorStop(0,'#041b19ae');shadow.addColorStop(.32,'#061f2208');shadow.addColorStop(.74,'#031e20da');shadow.addColorStop(1,'#021a19')
 }else{shadow.addColorStop(0,'#03171338');shadow.addColorStop(.37,'#061d1e59');shadow.addColorStop(.67,'#03151a00')}
 c.fillStyle=shadow;c.fillRect(0,0,W,H)
 cascade(c,t)
 for(let i=0;i<(reduced()?8:44);i++){
  c.globalAlpha=.31+.26*sin(t*1.5+i);disc(c,(i*251+t*6)%W,(H*4-i*37-t*12)%H,1.5+i%3,'#ffe987')
 }
 c.globalAlpha=1
 const cx=portrait?X:W*.714,cy=portrait?H*.415:H*.526,R=portrait?169:213
 c.translate(cx,cy)
 c.shadowColor='#001819';c.shadowBlur=18;c.shadowOffsetY=10
 for(let [r,col] of [[R+32,'#29180c'],[R+28,'#d3963d'],[R+24,'#fae595'],[R+19,'#5c3615'],[R-21,'#b57834'],[R-25,'#ffdb77'],[R-30,'#0d3430']]){
  c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=col;c.fill();c.shadowBlur=c.shadowOffsetY=0
 }
 let glow=c.createRadialGradient(0,0,20,0,0,R-28)
 glow.addColorStop(0,'#c78836');glow.addColorStop(.67,'#1d5850');glow.addColorStop(1,'#031e1d')
 disc(c,0,0,R-32,glow)
 for(let i=0;i<48;i++){c.rotate(TAU/48);c.fillStyle='#e0b961a0';c.fillRect(-1.4,R-49,2.8,i%4?6:13)}
 let n=portrait?22:27
 for(let i=0;i<n;i++){
  let a=i*TAU/n+t*.16
  marble(R*cos(a),R*sin(a),[1,0,0,2,2,3,4,4,1,3,3,2][i%12],undefined,(R*TAU/n-1)/D)
 }
 c.rotate(.76+sin(t*.66)*.34)
 const scale=portrait?1.27:1.66
 c.scale(scale,scale)
 c.drawImage(hero,-124,-130);marble(0,-81,0);marble(0,53,2,undefined,.87)
 c.restore()
}
function commonMenu(){
 $('box').classList.toggle('english',opt.english)
 const saved=checkpoint&&checkpoint.level===level&&checkpoint.variant===variant
 $('box').classList.toggle('home',home)
 $('branding').hidden=!home
 $('homebar').hidden=!home
 $('shortcut').hidden=!home||!showShortcut()
 if(phoneUI&&home){
  const name=T('添加到主屏幕','Add to Home Screen')
  $('shortcut').setAttribute('aria-label',name);$('shortcut').title=name
 }
 $('heat').hidden=mode!=='play'
 $('fieldBack').hidden=home||mode!=='ready'
 if(home){
  $('pause').textContent='?'
  $('pause').title=T('玩法说明','How to play')
  $('wallet').textContent='✦  '+progress.coins.toLocaleString()
  $('titleText').textContent=T('秘境弹珠','Mystic Marbles')
  $('subtitle').textContent=T('MYSTIC  MARBLES','秘 境 弹 珠')
  $('start').textContent=saved?T('重新开始','Restart'):variant===0?T('▶  继续冒险','▶  Play campaign'):T('▶  开始挑战','▶  Play')
  if(!progress.best.some(Boolean)&&!saved&&!variant)$('start').textContent=T('▶  开始冒险','▶  Play campaign')
  $('mode').textContent=variant?modes()[variant]:T('挑战模式','Modes')
  $('choose').textContent=T('选择关卡','Levels')
  $('vault').textContent=T('收藏','Skins')
  $('hint').textContent=T('第 ','Level ')+(level+1)+' / 50  ·  '+title()+(saved?'  ·  '+checkpoint.score:'')
  $('achieve').textContent=T('成就','Awards')
  $('daily').textContent=progress.check===day()?T('已签到','Claimed'):T('签到 +30','Daily +30')
  $('leaders').textContent=T('排行','Ranks')
  $('workshop').textContent=T('工坊','Editor')
 }else{
  $('pause').textContent='Ⅱ'
  if(mode==='ready')$('hint').textContent=title()+' · '+T(...details[level])
  if(mode==='play'){
   $('heat').classList.toggle('hot',fever>0)
  }
 }
}
function setupMenu(){
 $('shortcut').onclick=addShortcut
 if(phoneUI){
  document.body.classList.add('mobile')
  document.body.style.setProperty('--scenery','url("'+valley.src+'")')
  $('shortcut').setAttribute('aria-label',T('添加到主屏幕','Add to Home Screen'))
 }
 setupAimPad()
 hero=gunArt(0)
 $('workshop').onclick=editTrack
 $('fieldBack').onclick=()=>{home=true;selectMode(0);reset()}
 $('achieve').onclick=()=>{
 const items=[[progress.stars.some(Boolean),'初战告捷','First win'],[progress.chain>=3,'三连高手','Triple combo'],[progress.chain>=6,'连锁大师','Six in a row'],[progress.waves>=3,'生存专家','Three waves'],[progress.best.filter(Boolean).length===50,'全境探险家','Explorer'],[progress.stars.reduce((s,n)=>s+n,0)===150,'全星收藏家','150 stars']]
 panel(T('成就','Awards'),items.map(([ok,a,b])=>'<p class="'+(ok?'best':'')+'">'+(ok?'★　':'☆　')+T(a,b)+'</p>').join(''),[[T('返回','Back'),closePanel]])
 }
 $('daily').onclick=()=>{
 let done=progress.check===day()
 if(!done){progress.coins+=30;progress.check=day();storeProgress();chord([660,880,1320]);hud()}
 panel(T('每日签到','Daily reward'),'<div class="points">'+(done?T('已领取','Claimed'):'✦ +30')+'</div><p>'+T('明天再来领取金币。','Come back tomorrow.')+'</p>',[[T('返回','Back'),closePanel]])
 }
 $('leaders').onclick=ranks
 if(location.protocol!=='file:'&&'serviceWorker' in navigator&&window.isSecureContext&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
function goPlay(){home=false;enterBoard()}
function enterBoard(){
 if(!noMotion.matches)$('stage').animate([{opacity:.55,filter:'brightness(1.5)'},{opacity:1,filter:'brightness(1)'}],{duration:340})
}


// Sound is generated locally. One noise buffer, short per-event envelopes.
let noiseBuffer,voiceAt=-10
function chord(notes,delay=.087,vol=.16){
 if(!ac||opt.mute)return
 notes.forEach((f,i)=>tone(f,.38,vol,'sine',f,false,delay*i))
}
function crack(v=.1,d=.12){
 if(!ac||opt.mute||!opt.sound)return
 if(!noiseBuffer){
  noiseBuffer=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate)
  let samples=noiseBuffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=2*random()-1
 }
 let s=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter(),now=ac.currentTime
 s.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=d>.2?270:5300
 g.gain.value=v*opt.sound/100;g.gain.exponentialRampToValueAtTime(.0001,now+d)
 s.connect(filter).connect(g).connect(audioBus());s.start(now);s.stop(now+d)
}
const comboWord=m=>callWords[tier(m)][1].toUpperCase()+'!'
let lastPower=-1,lastPop=-1
function powerNote(id){
 if(!ac||opt.mute||!opt.sound||ac.currentTime-lastPower<.06)return
 lastPower=ac.currentTime
 const n=[220,392,523,110,587,698,494,147,659,165,330,392,440,523,294,587,330,659,196][id]
 tone(n,.3,.125,'sine',id===0?n/2:n*1.19)
 if(id===3||id===7)tone(235,.28,.095,'sine',95,false,.03)
}
function tickBoosts(dt){
 if(fever>0&&fever<=dt)endHeat()
 fever=Math.max(0,fever-dt);freeze=Math.max(0,freeze-dt)
 if(guardian(level)&&phase<3&&kills>=Math.floor(total*phase/3)){
  phase++;say('守关 · 阶段 '+phase,'Temple · Phase '+phase);chord([330,440,659])
 }
}
function scoreBurst(n,m,bonus,p){
 let sync=dual()&&prevLane!==-1&&prevLane!==lane&&elapsed-prevClear<=2
 prevLane=lane;prevClear=elapsed
 if(sync){bonus+=100;syncCount++;say('双轨同步 +100','Dual sync +100')}
 if(fever>0)bonus=addHeat(bonus,m)
 else{
  charge+=n*3+(m-1)*9+Math.min(streak,4)
  if(charge>=100){
   charge=0;fever=8;heatSpan=8;heatExtra=0;chord([392,523,659,784,1046],.06)
   fx.push({banner:true,heat:true,x:X,y:Y-170,text:'FEVER  ×2',vx:0,vy:-12,t:1,d:1,col:'#ffde60'})
  }
 }
 if(m>1)callCombo(m)
 if(!reduced()){
  if(opt.shake)fx.push({nova:true,x:p.x,y:p.y,depth:m,t:.29,d:.29})
  if(m>=2)sparkle(p.x,p.y,16,false,'#ffcb40')
  fx.push({flight:true,x:p.x,y:p.y,t:.67,d:.67,col:'#ffcf60'})
  if(m>=3)fx.push({ring:true,x:p.x,y:p.y,t:.51,d:.51,col:'#fff6b8',big:true})
  if(m>=4)sparkle(p.x,p.y,m>=5?38:20,true)
  if(m>=4)fx.push({beam:true,x:p.x,y:p.y,t:.45,d:.45})
  if(m>=10){slowmo=.38;for(let a=0;a<6;a++)sparkle(X+175*cos(a*TAU/6),Y+175*sin(a*TAU/6),30,true)}
 }
 return bonus
}
const shards=[]
function sparkle(x,y,n,multi=false,color='#ffee72'){
 const max=reduced()?62:300
 n=Math.min(n,max-fx.length)
 for(let i=0;i<n;i++){
  const a=random()*TAU,v=(multi?170:80)+random()*(multi?430:300)
  const f=shards.pop()||{shard:true}
  f.x=x;f.y=y;f.vx=v*cos(a);f.vy=v*sin(a);f.t=f.d=.35+random()*.3
  f.col=multi?colors[i%6]:i%3?color:'#ffef83'
  fx.push(f)
 }
}
function pruneFX(){
 let k=0
 for(const f of fx){
  if(f.t>0)fx[k++]=f
  else if(f.shard&&shards.length<320)shards.push(f)
 }
 fx.length=k
}
function specialFX(c,f){
 let u=1-f.t/f.d
 c.save()
 if(f.nova){
  c.translate(f.x,f.y)
  const size=(f.depth>1?93:58)*(1-(1-u)**4)
  c.globalAlpha=(1-u)**2
  c.globalCompositeOperation='lighter'
  for(let i=0;i<8;i++){
   c.rotate(PI/4)
   const r=i%2?size:size*.52
   c.fillStyle=i%2?'#fffbd6':'#ffd36e'
   c.beginPath();c.moveTo(0,-9);c.lineTo(r,0);c.lineTo(0,9);c.fill()
  }
 }else if(f.flight){
  let q=clamp((u-.18)/.82,0,1),x=f.x+(W*.085-f.x)*q,y=f.y+(H*.046-f.y)*q-70*sin(q*PI)
  c.shadowColor='#ffc946';c.shadowBlur=11;disc(c,x,y,6,'#fffacd')
 }else if(f.swirl){
  c.translate(f.x,f.y);c.rotate(u*TAU*1.3)
  for(let i=0;i<4;i++){c.rotate(PI/2);c.beginPath();c.arc(0,0,124*(1-u),0,1.18);c.lineWidth=9*(1-u);c.strokeStyle='#e1bcff';c.stroke()}
 }else if(f.bolt){
  c.strokeStyle='#d1f7ff';c.shadowColor='#66adff';c.shadowBlur=10;c.lineWidth=3;c.beginPath();c.moveTo(f.x,f.y)
  for(let i=1;i<=8;i++)c.lineTo(f.x+(f.q.x-f.x)*i/8+(i%2?9:0),f.y+(f.q.y-f.y)*i/8+(i%2?-9:0))
  c.stroke()
 }else{
  c.translate(f.x,f.y);c.rotate(u*.8)
  for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillStyle=colors[i%6];c.fillRect(28,-3,260*u,6)}
 }
 c.restore()
}
function boostedGun(c){
 if(fever<=0&&freeze<=0)return
 c.save();c.translate(X,Y);c.rotate(time*1.9)
 const col=fever>0?'#ffcf35':'#93faff'
 c.shadowColor=col;c.shadowBlur=17;c.strokeStyle=col;c.lineWidth=5
 c.beginPath();c.arc(0,0,91,0,TAU);c.stroke()
 for(let i=0;i<24;i++){c.rotate(TAU/24);disc(c,99,0,3,col)}
 c.restore()
}
function stampPower(b,i,k){
 if(level>=10)return powerFor(b,i,k)
 const extras=[[4],[4,5],[5,4,6],[4,8,5],[9,5,7],[4,6,10],[9,7,5],[8,4,10],[6,7,5,10],[9,6,10,7,8]][level]
 if(i>=8&&(i-8)%17===0&&b.power==null){
  b.power=extras[(Math.floor((i-8)/17)+k)%extras.length]
  if(b.power===9)b.hp=2
 }
 return b
}
function sameColor(a,b){return a.power!==9&&b.power!==9&&(a.c===b.c||a.power===4||b.power===4)}
function groupAt(i){
 if(balls[i].power===9)return null
 let best=null
 for(const color of balls[i].power===4?[0,1,2,3,4,5]:[balls[i].c]){
  let a=i,b=i
  function joins(j,k){
   const z=balls[k]
   return z&&z.power!==9&&(z.c===color||z.power===4)&&Math.abs(balls[j].s-z.s)<1.015
  }
  while(joins(a,a-1))a--
  while(joins(b,b+1))b++
  if(b-a>=2&&(!best||b-a>best.b-best.a))best={a,b,color}
 }
 return best
}
function chip(o){
 o.hp=(o.hp??2)-1
 if(o.hp<=0){delete o.power;delete o.hp}
 tone(174,.14,.12,'triangle',99)
}
function decorateBall(c,b,x,y){
 if(b.power===9){
  c.save();c.translate(x,y)
  disc(c,0,0,19,'#505668');c.strokeStyle='#adb6c3';c.lineWidth=2;c.beginPath();c.arc(0,0,18,0,TAU);c.stroke()
  c.beginPath();c.moveTo(-10,-13);c.lineTo(-4,-5);c.lineTo(-9,1);c.lineTo(-6,13);c.stroke()
  label(''+b.hp,4,7,18,'white');c.restore()
 }else if(b.power===4){
  c.save();c.translate(x,y);c.rotate(time*1.7)
  for(let i=0;i<6;i++){c.rotate(TAU/6);c.strokeStyle=colors[i];c.lineWidth=6;c.beginPath();c.arc(0,0,18,0,1.09);c.stroke()}c.restore()
 }else if(b.power==null&&!reduced()){
  // Rolling latitude lines are projected onto the sphere, with fixed specular light.
  const a=b.s*2
  c.save();c.translate(x,y);c.rotate(.5);c.globalAlpha=.19;c.strokeStyle='#fff';c.lineWidth=1.7
  c.beginPath();c.ellipse(0,0,Math.max(.1,17*Math.abs(cos(a))),17,0,sin(a)>0?-PI/2:PI/2,sin(a)>0?PI/2:1.5*PI);c.stroke()
  disc(c,12*sin(a),7,2.4,'white');c.restore()
 }
}
function gateS(){
 if(level>=10)return newGate()
 if(level===1)return .39*L
 if(level===2)return portal
 if(level===4)return .28*L
 if(level===6)return elapsed%5.5<2.8?.45*L:-50
 if(level===9)return L*(.32+.105*sin(elapsed*(.48+.13*phase)))
 return -50
}
function zoneSpeed(head){
 if(level>=10)return stageSpeed(head)
 if(level===3&&head>.58*L&&head<.83*L)return .52
 if(level===5&&head>.67*L&&head<.84*L)return 1.43
 if(level===9)return [.88,1.05,1.25][phase-1]||1
 return 1
}
function zoneOverlay(c){
 if(level===3||level===5){
 const start=level===3?.58:.67,end=level===3?.83:.84
 c.save();c.lineWidth=9;c.strokeStyle=level===3?'#ffb441':'#60ffff'
 for(let side of [-1,1]){
 c.beginPath()
 for(let s=L*start;s<L*end;s+=.12){
  let p=point(s),q=point(s+.08),a=Math.atan2(q.y-p.y,q.x-p.x)
  c.lineTo(p.x-side*29*sin(a),p.y+side*29*cos(a))
 }
 c.stroke()
 }
 c.restore()
 }
 if(hasPortal(level)){
 for(const s of [gateS()-.13,gateS()+.13]){
 let p=point(s);c.save();c.translate(p.x,p.y);c.rotate(time);c.strokeStyle='#69faff';c.lineWidth=5
 for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,27+i*3,i*2,i*2+1.75);c.stroke()}c.restore()
 }
 }
 if(level===1){
 let p=point(gateS());c.save();c.translate(p.x,p.y);c.rotate(.42+.07*sin(time))
 c.beginPath();c.moveTo(0,0);c.arc(0,0,56,.38,TAU-.15);c.closePath();c.fillStyle='#43805a';c.fill();c.strokeStyle='#b6d778';c.lineWidth=2;c.stroke()
 for(let i=1;i<9;i++){c.beginPath();c.moveTo(0,0);c.lineTo(48*cos(i*.68),48*sin(i*.68));c.stroke()}
 c.restore()
 }
}
function tutorial(c){
 const idx=balls.findIndex((b,i)=>b.c===cur&&balls[i+1]?.c===cur&&b.s>0&&b.s+2<L&&balls[i+1].s-b.s<1.02)
 if(idx<0)return
 const j=cur===0&&balls.length>=5?balls.length-5:idx
 c.save();c.lineWidth=3;c.strokeStyle='#fff4ab';c.shadowBlur=5;c.shadowColor='#412801'
 for(const b of balls.slice(j,j+2)){
  const p=point(b.s);c.beginPath();c.arc(p.x,p.y,25+2*sin(5*time),0,TAU);c.stroke()
 }
 c.restore()
 if($('lesson').hidden)label(T('瞄准亮圈，凑齐三颗','Aim at the pair to match 3'),X,Y-110,24)
}
function fold(c){
 c.save()
 for(let side of [-1,1]){
  c.beginPath()
  for(let s=L*.91-1.73;s<L*.91+1.8;s+=.08){
   let p=point(s),q=point(s+.1),a=Math.atan2(q.y-p.y,q.x-p.x)
   c.lineTo(p.x-side*26*sin(a),p.y+side*26*cos(a))
  }
  c.lineWidth=7;c.strokeStyle='#54e4cf';c.stroke()
 }
 const q=point(.91*L)
 label(T('穿越','PASS'),q.x,q.y+7,18,'#d3fffc');c.restore()
}


// The workshop runs in practice mode with its own board and never replaces campaign saves.
let practice=null,editHistory=[],originalLevel=0,originalVariant=0
const copyTrack=v=>v.map(p=>[...p])
function validRoute(a){
 return Array.isArray(a)&&a.length>=5&&a.length<=32&&a.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=48&&p[0]<=1152&&p[1]>=90&&p[1]<=684)
}
function toolLabel(){return T('拖动金点调整轨道 · 本地练习','Drag gold handles · Local practice')}
function editTrack(){
 if(!editor&&!practice){originalLevel=level;originalVariant=variant}
 const data=practice||readLocal('mj-track')
 editor={nodes:copyTrack(validRoute(data)?data:maps[1]),held:-1}
 practice=null;editHistory=[];mode='ready';home=false;closePanel()
 $('box').classList.add('editing')
 const root=$('tools');root.hidden=false
 root.innerHTML='<span id="toolMessage">'+toolLabel()+'</span>'
 const play=()=>{
  if(!safeCourse())return
  practice=copyTrack(editor.nodes);editor=null;variant=4;level=1;boardKey=''
  root.hidden=true;$('box').classList.remove('editing');reset();begin()
 }
 const saveMap=()=>{
  if(!safeCourse())return
  try{localStorage.setItem('mj-track',JSON.stringify(editor.nodes));$('toolMessage').textContent=T('已保存在此浏览器','Saved locally')}
  catch{$('toolMessage').textContent=T('无法写入本地存档','Storage is unavailable')}
 }
 for(const [name,fn] of [[T('试玩','Test'),play],[T('保存','Save'),saveMap],[T('撤销','Undo'),()=>{if(editHistory.length)editor.nodes=editHistory.pop()}],[T('重置','Reset'),()=>{editHistory.push(copyTrack(editor.nodes));editor.nodes=copyTrack(maps[1])}],[T('返回','Back'),leaveWorkshop]]){
 let b=document.createElement('button');b.textContent=name;b.onclick=fn;root.append(b)
 }
}
function leaveWorkshop(){
 editor=practice=null;home=true;level=originalLevel;variant=originalVariant;boardKey='';mode='ready';$('box').classList.remove('editing');$('tools').hidden=true;reset()
}
function safeCourse(){
 let dist=0,prev
 for(let i=0;i<=600;i++){
 const q=spline(i/600,0,editor.nodes)
 if(q.x<41||q.y<60||q.x>W-41||q.y>H-60||hypot(q.x-X,q.y-Y)<128){
 $('toolMessage').textContent=T('请将轨道移离炮台和边界','Move away from turret and edges');return false
 }
 if(prev)dist+=hypot(q.x-prev.x,q.y-prev.y)
 prev=q
 }
 if(dist<36*D){$('toolMessage').textContent=T('轨道太短，请拉长','Extend the track');return false}
 return true
}
function drawEditor(c){
 c.save()
 c.drawImage(worlds[1],0,0,W,H);c.beginPath()
 for(let i=0;i<=600;i++){let q=spline(i/600,0,editor.nodes);c.lineTo(q.x,q.y)}
 c.lineWidth=70;c.strokeStyle='#b48544';c.stroke();c.lineWidth=60;c.strokeStyle='#393126';c.stroke()
 disc(c,X,Y,128,'#7b40252b');c.drawImage(hero,X-124,Y-130,252,252)
 editor.nodes.forEach(([x,y],i)=>{
 let q=portrait?[760-.95*y,x]:[x,y];disc(c,...q,24,'#583614');disc(c,...q,20,i===editor.held?'#fff':'#ffc555');label(''+(i+1),q[0],q[1]+7,19)
 })
 c.restore()
}
function dragNode(e,first){
 const rect=ctx.canvas.getBoundingClientRect()
 let x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height
 if(portrait)[x,y]=[y,(760-x)/.95]
 if(first){
 editor.held=editor.nodes.findIndex(([a,b])=>hypot(a-x,b-y)<38)
 if(editor.held<0)return
 ctx.canvas.setPointerCapture(e.pointerId)
 editHistory.push(copyTrack(editor.nodes));if(editHistory.length>60)editHistory.shift()
 $('toolMessage').textContent=toolLabel()
 }
 if(editor.held>=0)editor.nodes[editor.held]=[Math.round(clamp(x,54,1146)),Math.round(clamp(y,112,665))]
}

function guideBook(){
 const tips=T(['回退最多 8 个球位','减速 70%，持续 8 秒','激光瞄准，射速翻倍 10 秒','炸开半径 3 个球位','可替代任意一种颜色','暂停推进 4 秒','清除场上该颜色的弹珠','接下来两发可各穿透 4 球','过关多得 5 金币','邻近消除或直接命中两次解除','吸走周围约 4 个球位的弹珠'],['Retreat 8 spaces','70% slower for 8s','Laser and double speed for 10s','Blast within 3 spaces','Matches any color','Stop advance for 4s','Clear this color on the board','Next two shots pierce four each','Five extra coins on victory','Two adjacent clears or direct hits unlock it','Pull in marbles within 4 spaces'])
 panel(T('弹珠图鉴','Marbles'),'<p>'+T('消除充能，连锁额外充能。狂热期间消除双倍得分，每次连锁延长 0.5 秒，最长 15 秒。','8s of double points. Each chain adds 0.5s, up to 15s total.')+'</p><div id="book"></div>',[[T('返回','Back'),()=>{closePanel();pause()}]])
 tips.push(...extraTips.map(pair=>T(...pair)))
 specialNames.forEach((name,i)=>{
 const row=document.createElement('div'),canvas=document.createElement('canvas');canvas.width=canvas.height=72
 marble(36,36,i%4,i,1.25,canvas.getContext('2d'))
 const b=document.createElement('b');b.textContent=T(...name)
 row.append(canvas,b,tips[i]);$('book').append(row)
 })
}

// Feedback is visual and musical only. It never modifies shot timing or trajectory.
function popNotes(m,run,n){
 if(!ac||opt.mute||!opt.sound)return
 const gain=ac.currentTime-lastPop<.065?.36:1
 lastPop=ac.currentTime
 const scale=[349.23,392,440,523.25,587.33,659.25,698.46]
 const pitch=scale[Math.min(6,m-1)]*(m===1?1+Math.min(run,5)*.014:1)
 tone(266,.13,.14*gain,'sine',145)
 tone(pitch*1.045,.35,.175*gain,'sine',pitch)
 tone(pitch*1.5,.21,.052*gain,'sine',pitch*1.48,false,.017)
 if(m>=2){
  tone(pitch*1.25,.32,.092*gain,'sine',pitch*1.25,false,.055)
  tone(pitch*1.5,.36,.072*gain,'sine',pitch*1.5,false,.115)
  if(m>=3)tone(pitch,.46,.066*gain,'sine',pitch,false,.165)
 }else if(n>=5)tone(523,.26,.07*gain,'sine',587,false,.053)
}
function popText(c,f){
 const u=1-f.t/f.d, chain=f.banner&&f.depth>1
 c.save()
 c.translate(clamp(f.x,100,W-100),Math.max(94,f.y))
 if(!reduced()){
  const scale=1-.42*Math.max(0,1-u*14)+.2*sin(Math.min(1,u*4.5)*PI)
  c.scale(scale,scale)
 }
 if(chain){
  const size=Math.min(67,40+5*f.depth)
  if(!reduced()&&opt.shake){c.shadowColor="#ffac20";c.shadowBlur=16*(1-u);c.save();c.globalAlpha*=Math.max(0,1-u*3);c.translate(0,-size*.35);for(let j=0;j<18;j++){c.rotate(TAU/18);c.fillStyle="#ffce58";c.fillRect(size+u*144,-2,size*.46,4)}c.restore()}
  const g=c.createLinearGradient(0,-size,0,5)
  g.addColorStop(0,'#ffffff');g.addColorStop(.48,'#fff399')
  g.addColorStop(1,f.depth>=4?'#ff7138':'#ffb322')
  c.transform(1,0,-.12,1,0,0)
  label(f.text,0,4,size,'#b44911')
  label(f.text,0,0,size,g)
 }else label(f.text,0,0,f.banner?32:f.depth>1?36:29,f.col)
 c.restore()
}
function drawLinks(c,target,k){
 const preview=opt.guide&&target?.k===k&&!fire
 const rich=!reduced()
 if(!preview&&!rich)return
 c.save()
 if(preview){
  // Only show the cue when the adjoining runs already guarantee a color match.
  let a=target.j,b=a
  const joins=(i,j,color)=>balls[j]&&balls[j].s>=0&&!hidden(balls[j].s)&&
   Math.abs(balls[i].s-balls[j].s)<1.015&&balls[j].power!==9&&
   (balls[j].c===color||balls[j].power===4)
  if(joins(a,a,cur)){
   while(joins(a,a-1,cur))a--
   while(joins(b,b+1,cur))b++
   const l=balls[a-1],r=balls[b+1]
   if(b>a&&l&&r&&l.power==null&&r.power==null&&l.c===r.c&&
    joins(a,a-1,l.c)&&joins(b,b+1,r.c)&&
    (joins(a-1,a-2,l.c)||joins(b+1,b+2,r.c))&&
    !balls.slice(a,b+1).some(o=>[3,6,10].includes(o.power))){
    linkReady=true
    for(const z of [l,r]){
     const p=point(z.s)
     c.beginPath();c.arc(p.x,p.y,D*.51,0,TAU)
     c.lineWidth=5;c.strokeStyle='#56330a';c.stroke()
     c.lineWidth=3;c.strokeStyle='#ffdf55';c.stroke()
    }
   }
  }
 }
 if(rich)for(let i=1;i<balls.length;i++){
  const b=balls[i],a=balls[i-1]
  if(!b.pull||a.s<0||b.s-a.s<1.16||b.s-a.s>10||!sameColor(a,b))continue
  const span=b.s-a.s
  c.globalAlpha=.62;c.strokeStyle='#ffe39a';c.lineWidth=2.2;c.beginPath()
  let last=null
  for(let s=a.s;s<b.s;s+=.13){
   if(hidden(s)){last=null;continue}
   const q=point(s)
   if(!last||hypot(q.x-last.x,q.y-last.y)>20)c.moveTo(q.x,q.y)
   else c.lineTo(q.x,q.y)
   last=q
  }
  c.stroke()
  for(let j=0;j<7;j++){
   const u=(time*3+j/7)%1,s=b.s-u*span
   if(hidden(s))continue
   const p=point(s)
   c.globalAlpha=.85*sin(PI*u)
   disc(c,p.x,p.y,5,colors[a.power===4?b.c:a.c])
   disc(c,p.x,p.y,2.5,'#fffbd4')
  }
 }
 c.restore()
}

function scoreSpot(p,m){
 const side=m%2?1:-1
 let best,weight=Infinity
 // Choose a free spot to either side of the impact, clear of the current aiming ray.
 for(const [dx,dy] of [[82*side,-21],[-82*side,-21],[0,-78],[0,94],[135*side,55],[-135*side,55]]){
  const x=clamp(p.x+dx,100,W-100),y=clamp(p.y+dy,130,H-48)
  const rx=x-X,ry=y-Y
  let cost=hypot(x-p.x,y-p.y)*.1
  if(hypot(rx,ry)<125)cost+=100
  if(Math.abs(rx*sin(angle)-ry*cos(angle))<55&&rx*cos(angle)+ry*sin(angle)>0)cost+=55
  for(const f of fx)if(f.text&&f.t>.1&&Math.abs(x-f.x)<(f.banner?185:118)&&Math.abs(y-f.y)<54)cost+=160
  if(cost<weight){weight=cost;best={x,y}}
 }
 return best
}
