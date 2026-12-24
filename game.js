'use strict'
const $=id=>document.getElementById(id),{sin,cos,PI,hypot,random}=Math, TAU=PI*2
const bg=new Image(),gun=new Image()
bg.src="forest.png"; gun.src="cannon.png"
const opt={haptics:false,thumb:false,leftHand:false,autoFX:true,voice:false,chineseVoice:false,guide:true,music:22,sound:55,shake:true,marks:false,english:false,tap:false,quality:true,sensitivity:100,mute:false}
let records=[]
function readLocal(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function validNumber(n,max=1e9){return Number.isSafeInteger(n)&&n>=0&&n<=max}
function preferences(raw){
 const out={}
 for(const k of Object.keys(opt)){
  const v=raw?.[k]
  if(typeof opt[k]==='boolean'?typeof v==='boolean':k==='sensitivity'?validNumber(v,150)&&v>=50:validNumber(v,100))out[k]=v
 }
 return out
}
function highScores(raw){
 return Array.isArray(raw)?raw.filter(x=>validNumber(x)).sort((a,b)=>b-a).slice(0,5):[]
}
Object.assign(opt,preferences(readLocal('mj-options')))
records=highScores(readLocal('mj-ranks'))
function save(){try{localStorage.setItem('mj-options',JSON.stringify(opt));localStorage.setItem('mj-ranks',JSON.stringify(records))}catch{}}
const T=(a,b)=>opt.english?b:a, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
// Each route is sampled at one pixel intervals in landscape coordinates.
const levels=[
 ['雨林遗迹','Jungle Ruins',0,68,4,.76],
 ['水墨荷塘','Lotus Pond',1,74,4,.79],
 ['霓虹星港','Neon Orbit',2,80,4,.82],
 ['糖果烘焙坊','Candy Bakery',3,86,4,.85],
 ['像素魔法森林','Crystal Grove',4,92,5,.87],
 ['深海珊瑚宫','Coral Palace',5,98,5,.90],
 ['蒸汽钟表城','Clockwork City',6,104,5,.93],
 ['极简剪纸','Paper Garden',7,110,6,.95],
 ['星港双轨','Binary Orbit',2,116,6,.68],
 ['日晷神殿','Temple of the Sun',0,138,6,1.09]
]
const palettes=[
 ['#493019','#dab770','#976638','#63411e','#23150e','#3a2316','#48301e'],
 ['#423632','#b49262','#f7e3b9','#816547','#291e1b','#453631','#53443e'],
 ['#100e42','#fb68ff','#53159e','#38edff','#0f0c29','#171631','#202044'],
 ['#a43c42','#fff5cb','#ff96ad','#f8d8ad','#9d5141','#bf7156','#c87e64'],
 ['#17123d','#9165ee','#49387c','#67efea','#171430','#2d2544','#332951'],
 ['#172860','#88fdff','#9589ed','#e0faff','#041c35','#0c4355','#155368'],
 ['#170d09','#fdd277','#ac632a','#fad566','#271508','#392312','#442b18'],
 ['#947352','#fff9dc','#eedabc','#fff6da','#986e4e','#caa781','#d4b999']
]
const maps=[
 null,
 [[74,245],[247,135],[570,150],[855,121],[1088,212],[1100,412],[951,546],[766,646],[448,647],[180,610],[104,466],[195,338],[330,314],[389,442],[314,506]],
 [[84,391],[187,186],[446,135],[855,138],[1082,246],[1102,536],[927,650],[572,639],[259,643],[160,519],[290,416],[381,273],[749,262],[922,347],[870,511],[702,541]],
 [[93,150],[244,159],[462,226],[729,141],[1000,155],[1111,274],[1028,381],[841,438],[777,565],[588,647],[278,637],[101,572],[113,422],[282,340],[390,458],[323,520]],
 [[78,399],[144,210],[327,136],[548,214],[812,141],[1027,178],[1115,362],[1033,596],[832,643],[588,558],[349,648],[194,524],[259,334],[386,367],[386,497]],
 [[102,212],[284,141],[598,218],[897,134],[1092,249],[1006,416],[1087,586],[917,654],[620,577],[306,647],[116,565],[139,400],[307,313],[401,413],[330,502]],
 [[100,639],[93,262],[233,144],[509,153],[857,136],[1094,224],[1099,532],[929,636],[560,636],[273,597],[248,370],[385,282],[756,263],[922,361],[827,512],[628,536]],
 [[75,210],[296,132],[589,228],[892,136],[1115,229],[993,392],[1096,582],[911,656],[596,560],[353,650],[169,540],[195,334],[351,296],[406,436],[226,522],[86,622]],
 [[89,179],[310,135],[608,196],[870,121],[1084,156],[1102,304],[961,348],[801,315],[845,239],[971,239]],
 [[84,371],[190,167],[509,130],[876,156],[1089,277],[1052,511],[888,648],[570,637],[277,646],[126,502],[277,321],[402,235],[705,238],[887,318],[831,503],[576,544],[395,464]]
]
expandCampaign()
let wave=1
function day(){let d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
const modes=()=>T(['经典闯关','无尽生存','限时挑战','每日挑战','休闲练习'],['Campaign','Endless','Time attack','Daily','Relax'])
function variations(){
 const tips=T(['逐关收集 150 颗星','每波清场后加速','90 秒内清空球链','今天 · '+levels[day()%50][0],'低速推进，抵达终点自动回退'],['Collect all 150 stars','Each wave gets faster','Clear the chain in 90 seconds','Today · '+levels[day()%50][1],'Slow pace with automatic rewind'])
 panel(T('选择模式','Choose mode'),'<div id="modes"></div>',[[T('返回','Back'),closePanel]])
 modes().forEach((name,i)=>{
  const btn=document.createElement('button')
  const best=i===3?(progress.daily===day()?progress.dailyScore:0):progress.modeBest[i]
  const slot=readRun(i)
  if(slot)tips[i]=T('可续玩 · ','Resume · ')+runPreview(slot)
  btn.innerHTML=modeBadge(i)+'<span><strong>'+name+'</strong><small>'+tips[i]+'</small></span><em>'+T('最高','Best')+'<br>'+(best?best.toLocaleString()+' '+T('分','pts'):'—')+'</em>'
  btn.classList.toggle('current',variant===i)
  btn.onclick=()=>{selectMode(i);reset()}
  $('modes').append(btn)
 })
}
function campaignData(raw){
 const list=(k,n,max)=>Array.from({length:n},(_,i)=>validNumber(raw?.[k]?.[i],max)?raw[k][i]:0)
 const data={best:list('best',50,1e9),stars:list('stars',50,3),modeBest:list('modeBest',5,1e9)}
 for(const [key,max] of Object.entries({open:49,skin:14,orb:10,coins:1e9,check:99999999,chain:1e6,daily:99999999,dailyScore:1e9,waves:1e6})){
  data[key]=validNumber(raw?.[key],max)?raw[key]:0
 }
 data.items=Array.isArray(raw?.items)?[...new Set(raw.items.filter(n=>validNumber(n,11)&&n!==0&&n!==9))]:[]
 data.chests=Array.isArray(raw?.chests)?[...new Set(raw.chests.filter(x=>validNumber(x,14)))]:[]
 data.fails=list('fails',50,9999)
 if(data.open===9&&data.best[9])data.open=10
 if(data.skin<=8&&!data.items.includes(data.skin))data.skin=0
 if(data.orb<3&&!data.items.includes(data.orb+9))data.orb=0
 data.modeBest[0]=Math.max(data.modeBest[0],...data.best)
 return data
}
function validCampaign(v){return Array.isArray(v?.stars)&&Array.isArray(v.best)&&validNumber(v.open,49)}
function loadSafe(key,valid){
 for(const k of [key,key+'.backup']){
  const data=readLocal(k)
  if(valid(data)){
   if(k!==key)try{localStorage.setItem(key,JSON.stringify(data))}catch{}
   return data
  }
 }
}
function writeSafe(key,data,valid){
 const previous=readLocal(key),json=JSON.stringify({...data,schema:2})
 try{localStorage.setItem(key+'.backup',valid(previous)?JSON.stringify(previous):json)}catch{}
 localStorage.setItem(key,json)
}
let progress=campaignData(loadSafe('mj-campaign',validCampaign)||readLocal('mj-campaign'))
let level=progress.open,theme=0,total=68,variant=0,skin=progress.skin,other=[],lane=0,paths=[],lengths=[]
function storeProgress(){try{writeSafe('mj-campaign',progress,validCampaign)}catch{}}
function collection(){
 const scroll=$('shelf')?.scrollTop||0
 let wins=progress.best.filter(Boolean).length,claimed=progress.check===day()
 let badges=[[wins>0,T('初战告捷','First win')],[progress.chain>=3,T('三连高手','Triple combo')],[wins===50,T('全境探险家','All 50')]]
 let body='<div id="skinNav"></div><div id="shelf"></div>'
 panel(T('收藏','Collection')+' · '+progress.coins+T(' 金币',' coins'),body,[[T('返回','Back'),closePanel],...(claimed?[]:[[T('每日签到 +30','Daily +30'),()=>{progress.check=day();progress.coins+=30;storeProgress();collection()}]])])
 let choices=[T('随主题炮台','Theme turret'),...levels.slice(0,8).map(v=>T(v[0],v[1])),T('玻璃弹珠','Glass'),T('星芒弹珠','Star'),T('金环弹珠','Gilded'),...gemNames.map(pair=>T(...pair)),...cannonNames.map(pair=>T(...pair))]
 choices.forEach((name,i)=>{
 let btn=document.createElement('button'),owned=i>=12||i===0||i===9||progress.items.includes(i),active=i>=20?skin===i-11:i<=8?i===skin:i===9+(progress.orb||0)
 btn.dataset.active=active
 btn.setAttribute('aria-label',name)
 let preview
 if(i>=20)preview=gunArt(i-12)
 else if(i<=8)preview=gunArt(i?i-1:theme)
 else{
  preview=document.createElement('canvas');preview.width=preview.height=128
  marble(64,64,2,undefined,2.15,preview.getContext('2d'),i-9,false)
 }
 const status=document.createElement('small')
 status.textContent=active?T('✓ 使用中','✓ Active'):owned?T('已拥有','Owned'):T('80 金币','80 coins')
 btn.append(preview,name,status)
 btn.disabled=!owned&&progress.coins<80
 const wear=()=>{
 if(!owned){progress.coins-=80;progress.items.push(i)}
 if(i<=8||i>=20){progress.skin=skin=i>=20?i-11:i;makeGun()}else progress.orb=i-9
 storeProgress();frozen=null;collection()
 }
 btn.onclick=()=>{
  if(owned){wear();return}
  panel(name,'<p>'+T('花费 80 金币解锁并使用，剩余 ','Unlock and equip for 80 coins. Balance after purchase: ')+(progress.coins-80)+T(' 金币。',' coins.')+'</p>',[[T('解锁并使用','Unlock'),wear],[T('返回','Back'),collection]])
 }
 $('shelf').append(btn)
 })
 const shelf=$('shelf')
 shelf.scrollTop=scroll
 for(const [i,label] of [[20,T('新炮台','New turrets')],[9,T('弹珠','Marbles')],[0,T('主题炮台','Themes')]]){
  const btn=document.createElement('button')
  btn.textContent=label
  btn.onclick=()=>{shelf.scrollTop+=shelf.children[i].getBoundingClientRect().top-shelf.getBoundingClientRect().top-5}
  $('skinNav').append(btn)
 }
}
const dual=()=>isDual(level)
const all=()=>dual()?balls.concat(other):balls
const title=()=>T(levels[level][0],levels[level][1])
const palette=()=>palettes[theme]
const worlds=[bg,...['world2.png','world3.png','world4.png','world5.png','world6.png','world7.png','world8.png'].map(src=>{let im=new Image();im.src=src;return im})]
function spline(t,k,points=practice||maps[level],vertical=portrait){
 const n=points.length-1,p=t*n,i=Math.min(n-1,Math.floor(p)),u=p-i
 const [x,y]=[0,1].map(axis=>{
 const [a,b,c,d]=[-1,0,1,2].map(j=>points[clamp(i+j,0,n)][axis])
 return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-a-3*c+d)))
 })
 return vertical?{x:760-(k?800-y:y)*.95,y:x}:{x,y:k?800-y:y}
}
function selectLane(k){
 if(k!==lane){[balls,other]=[other,balls];lane=k}
 path=paths[k];L=lengths[k]
}
function makeRoute(k){
 let points=[],dist=0,last
 for(let i=0;i<=12000;i++){
  let u=i/12000,a=PI+u*TAU*1.35,rx=(portrait?310:518)-(portrait?152:260)*u,ry=(portrait?462:284)-(portrait?228:138)*u
  let q=level?spline(u,k):{x:X+rx*cos(a),y:Y+ry*sin(a)}
  if(last)dist+=hypot(q.x-last.x,q.y-last.y)
  while(points.length<=dist)points.push(q)
  last=q
 }
 if(hasPortal(level)){
  const a=Math.round(points.length*.32),b=Math.round(points.length*.393)
  points.splice(a,b-a);portal=a/D
 }
 paths[k]=points;lengths[k]=(points.length-1)/D
}
function chain(k){
 let seed=(variant===3?day():0)+level*453+71+k*339+variant*121+wave*17-17
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let a=[],n=dual()?total/2:total, count=levels[level][4]
 let start=level===0?42:Math.floor(lengths[k]-(dual()?(variant===2?14:19):guardian(level)?14:21-Math.min(level,12)*.48))
 // Preserve the tutorial shot. Build nested runs only at spawn, never recolor live balls.
 let seq=level||variant===3||wave>1?'122002':'12200233113'
 function pick(...except){
  const pool=Array.from({length:count},(_,i)=>String(i)).filter(c=>!except.includes(c))
  return pool[Math.floor(rand()*pool.length)]
 }
 // The open side of a nested group faces the exit. Clear its center pair
 // to collapse the single colors into their matching pairs in reverse order.
 while(seq.length<n){
  const left=n-seq.length, depth=rand()
  const layers=Math.min(Math.floor((left-2)/3),depth<.53?4:depth<.85?3:2)
  let v=pick(seq.at(-1))
  if(layers>=1&&rand()<.92){
   let front='',back=''
   for(let j=0;j<layers;j++){
    front+=v;back=v+v+back;v=front.at(-2)||pick(v)
   }
   seq+=front+v+v+back
  }else seq+=v.repeat(rand()<.42?2:1)
 }
 seq=seq.slice(0,n)
 for(let color=0;color<count;color++){
  if(seq.includes(String(color)))continue
  for(let j=n-2;j>=12;j--){
   if(seq[j]!==seq[j+1]||seq.split(seq[j]).length<=4)continue
   seq=seq.slice(0,j)+color+color+seq.slice(j+2);break
  }
 }
 for(let i=0;i<n;i++)a.unshift(stampPower({original:true,s:start-i,c:+seq[i],power:level?(i%10===4?(2+level+k+Math.floor(i/10))%4:undefined):({4:2,12:1,19:3,27:0,37:2,49:3,59:1})[i]},i,k))
 return a
}
function tunnel(){return practice?-50:gateS()}
function hidden(s){return Math.abs(s-tunnel())<(level===2?.35:1.16)}
function bridge(c){
 if(level>=10){terrain(c);return}
 let s=tunnel();if(s<0||level===1||level===2)return
 c.save();c.lineCap='butt';c.beginPath()
 for(let i=-1.38;i<1.39;i+=.04){let q=point(s+i);c.lineTo(q.x,q.y)}
 for(let [w,color] of [[84,palette()[0]],[78,palette()[1]],[71,palette()[2]],[58,palette()[0]]]){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 let p=point(s);label('◆',p.x,p.y+9,28,palette()[1]);c.restore()
}
function makeGun(){goldBarrel=null;barrel=gunArt(skin?skin-1:theme)}
function gunArt(k){
 const barrel=document.createElement('canvas');barrel.width=barrel.height=252
 let c=barrel.getContext('2d');c.imageSmoothingQuality='high';c.shadowBlur=10;c.shadowColor='#1c0d06';c.shadowOffsetY=5
 if(k>=8){customCannon(c,k-8);return barrel}
 if(!k){c.drawImage(gun,18,18,216,216);return barrel}
 let [,trim,mid,light,base]=palettes[k],accent=['','#75b495','#36528c','#f5aa65','#7442cc','#69caca','#91501d','#3391d6'][k]
 c.translate(124,130)
 let g=c.createLinearGradient(-80,-70,60,67)
 ;[light,accent,base,accent].forEach((col,i)=>g.addColorStop(i/3,col))
 disc(c,0,0,80,base);c.shadowColor='transparent'
 for(let [r,v] of [[77,trim],[73,g],[58,light],[54,base],[49,g]])disc(c,0,0,r,v)
 for(let j=0;j<16;j++){
 c.rotate(PI/8);c.fillStyle=trim;c.beginPath()
 if(k===6)c.fillRect(-6,60,12,20)
 else if(k===7){c.moveTo(-12,61);c.lineTo(12,61);c.lineTo(0,76);c.fill()}
 else{c.ellipse(0,65,k===3?8:5,7,0,0,TAU);c.fill()}
 }
 let b=c.createLinearGradient(-26,0,26,0)
 ;[base,accent,light,accent,base].forEach((col,i)=>b.addColorStop(i/4,col))
 c.fillStyle=b;c.fillRect(-26,-82,52,82)
 for(let y of [-62,-44,-26]){c.fillStyle=trim;c.fillRect(-27,y,54,4)}
 disc(c,0,-81,29,trim);disc(c,0,-81,26,base)
 disc(c,0,0,34,light);disc(c,0,0,30,g)
 c.fillStyle='#fff6cd';c.textAlign='center';c.font='bold 34px serif';c.fillText(['','莲','▲','♥','✦','✧','⚙','➤'][k],0,11)
 return barrel
}

let ac,beat=0,next=0
let mixBus
function audioBus(){
 if(mixBus?.context===ac)return mixBus
 // Keep normal notes linear. Round only the peaks from overlapping effects, without lookahead.
 mixBus=ac.createWaveShaper()
 mixBus.curve=Float32Array.from({length:4097},(_,i)=>{
  const x=i/2048-1,a=Math.abs(x)
  return a<=.6?x:Math.sign(x)*(.6+.34*Math.tanh((a-.6)/.34))
 })
 mixBus.connect(ac.destination)
 return mixBus
}
function unlock(){if(!window.AudioContext)return;ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}
function tone(f,d,v=.12,type='sine',end=f,music=false,delay=0){
 if(!ac||opt.mute)return
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*(music?opt.music:opt.sound)/100,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(audioBus());o.start(t);o.stop(t+d+.01)
}
const melodies=[null,[12,0,7,9,14,12,0,7,4,0,7,12,9,4,2,0],[0,12,7,19,0,14,7,12,0,9,4,16,0,9,7,4],[12,16,19,0,16,12,7,0,9,12,16,19,21,16,12,0],[12,7,12,16,19,16,14,7,9,4,9,12,16,19,21,19],[9,0,16,0,19,21,0,16,14,0,9,0,7,12,0,4],[4,0,7,4,12,7,14,7,9,0,4,9,7,4,2,0],[7,9,12,0,7,4,2,0,9,12,16,0,14,9,7,0]]
function music(){
 if(!ac||ac.currentTime<next)return
 next=ac.currentTime+[.265,.31,.197,.22,.18,.32,.238,.28][theme]*(fever>0?.7:alerted?.83:1)
 if(fever>0&&beat%2===0)tone(660,.24,.115,'sine',880,true)
 if(alerted&&beat%4===2)tone(185,.24,.19,'sine',145,true)
 const i=beat++%32,n=melodies[theme]?.[i%16]??[0,7,12,14,16,0,19,16,9,0,7,4,2,0,4,7,0,4,7,12,14,0,12,7,9,7,4,0,2,4,7,0][i]
 if(n)tone(220*2**(n/12),fever>0?.52:.72,fever>0?.18:.14,'sine',220*2**(n/12),true)
 if(i%4===0){let a=[110,165,98,146.83,87.31,130.81,98,146.83][i/4];tone(a,1.6,.22,'sine',a,true);tone(75,.14,.16,'sine',42,true)}
}
let W,H,X,Y,D,path,L,board,ctx,scene,portrait,angle=-.85,time=0,mode='ready',modal='',balls=[],shots=[],fx=[],score,kills,streak,combo,cur,reserve,cool,back,slow,laser,shake,kick,used,elapsed,drag,notice='',noticeTime=0
const colors=['#ff3324','#ffcf08','#1689ff','#63dc19','#be4cff','#fafaff'],dark=['#830516','#b65501','#072179','#03622e','#560594','#758196'],icons=['◀◀','Ⅱ','⊕','✹','✦','❄','ϟ','♨','♦','◆','◎','∩','◒','✷','⌛','＄','⬟','✧','◉']
const point=s=>path[clamp(Math.round(s*D),0,path.length-1)]
let frozen=null,celebration=null,boardKey=''
// Keep each shot headed at the same marble when the board rotates.
function captureFlight(){
 return shots.map(s=>{
  const hit=trace(s.x,s.y,s.dx,s.dy,1600)
  if(!hit)return null
  const travelled=Math.max(0,hypot(s.x-X,s.y-Y)-83)
  return {k:hit.k,j:hit.j,u:travelled/Math.max(.001,travelled+hit.d),
    offset:(hit.p.x-X)*s.dy-(hit.p.y-Y)*s.dx}
 })
}
function restoreFlight(data,wasPortrait){
 const turn=wasPortrait===portrait?0:portrait?PI/2:-PI/2
 angle+=turn
 shots.forEach((s,i)=>{
  const target=data?.[i]
  let a=Math.atan2(s.dy,s.dx)+turn
  let distance=Math.max(83,hypot(s.x-(wasPortrait?380:600),s.y-(wasPortrait?1200:800)*.505))
  if(target){
   selectLane(target.k)
   const b=balls[target.j]
   if(b){
    let p=point(b.s),r=hypot(p.x-X,p.y-Y),w=clamp(target.offset,-D*.93,D*.93)
    const center=Math.atan2(p.y-Y,p.x-X)
    a=center+Math.asin(w/Math.max(r,D))
    // A curved lane can move the neighboring marble across the old line of sight.
    // Choose the nearest clear contact on the same marble after rotation.
    for(let i=0;i<65;i++){
     const offset=w+(i%2?1:-1)*Math.ceil(i/2)*D/16
     if(Math.abs(offset)>D*.937)continue
     const trial=center+Math.asin(offset/Math.max(r,D))
     const hit=trace(X+83*cos(trial),Y+83*sin(trial),cos(trial),sin(trial),1600)
     if(hit&&hit.j===target.j&&hit.k===target.k){
      a=trial;distance=83+hit.d*target.u;break
     }
    }
   }
  }
  s.dx=cos(a);s.dy=sin(a);s.x=X+s.dx*distance;s.y=Y+s.dy*distance
 })
 selectLane(0)
}
function layout(){
 frozen=null
 const prior=portrait,turning=prior!=null&&prior!==(innerHeight>innerWidth)&&mode==='play'
 const flight=turning?captureFlight():null
 portrait=innerHeight>innerWidth
 W=portrait?760:1200;H=portrait?1200:800;X=W/2;Y=H*.505;D=portrait?43:44
 const extra=portrait?94:0
 const styles=getComputedStyle(document.documentElement)
 const inset=side=>parseFloat(styles.getPropertyValue('--safe-'+side))||0
 const k=Math.min((innerWidth-inset('l')-inset('r'))/W,(innerHeight-inset('t')-inset('b')-extra)/H)
 $('box').classList.toggle('vertical',portrait)
 $('box').style.width=W*k+'px';$('box').style.height=H*k+extra+'px'
 if(boardKey===level+'-'+W&&board){selectLane(0);return}
 boardKey=level+'-'+W
 if(scene&&(scene.scale.width!==W||scene.scale.height!==H))scene.scale.resize(W,H)
 for(let k=0;k<=(dual()?1:0);k++){
 let old=lengths[k];makeRoute(k);selectLane(k)
 if(old&&balls.length&&old!==L){let shift=(L-old)*balls.at(-1).s/old;balls.forEach(b=>{b.s+=shift;b.anim=0})}
 }
 selectLane(0)
 if(turning){restoreFlight(flight,prior);fx=[]}
 board=document.createElement('canvas');board.width=W;board.height=H
 let c=board.getContext('2d')
 c.save();if(portrait&&level<10){c.translate(W,0);c.rotate(PI/2)}
 if(level<10)c.drawImage(worlds[theme],0,0,portrait?H:W,portrait?W:H)
 else {
  if(portrait)c.translate((W-H*1.5)/2,0)
  paintRealm(c,realm(level),portrait?H*1.5:W,H)
  c.fillStyle='#07132c52';c.fillRect(0,0,portrait?H*1.5:W,H)
 }
 c.restore()
 c.fillStyle='rgba(44,26,6,.16)';c.fillRect(0,0,W,H)
 for(let k=0;k<=(dual()?1:0);k++){selectLane(k);c.lineCap='round';c.lineJoin='round'
 c.beginPath();path.forEach(({x,y},i)=>{
  if(i%4!==0)return
  if(!i||hasPortal(level)&&i>=portal*D&&i-4<portal*D)c.moveTo(x,y)
  else c.lineTo(x,y)
 })
 c.shadowColor='#170d05';c.shadowBlur=12;c.shadowOffsetY=6
 for(let [w,col] of [74,71,67,57,53,46,37].map((w,i)=>[w,palette()[i]])){
 c.strokeStyle=col;c.lineWidth=w;c.stroke();c.shadowBlur=c.shadowOffsetY=0
 if(w===67&&[0,4,6].includes(theme)){c.lineWidth=70;c.strokeStyle='#64421f';c.setLineDash([1,38]);c.stroke();c.setLineDash([])}
 }
 for(let s=1;s<L-1;s+=1.6){
 let p=point(s),q=point(s+.1);c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));c.beginPath();c.moveTo(-4,-6);c.lineTo(2,0);c.lineTo(-4,6);c.strokeStyle='#c798554f';c.lineWidth=3;c.stroke();c.restore()
 }
 for(let s of [0,L]){
 let {x,y}=point(s);c.save();c.translate(x,y)
 for(let [r,col] of [[47,'#372410'],[44,'#ffda81'],[41,'#9c652b'],[33,'#ffca57'],[30,'#281306'],[24,'#0f0804']])disc(c,0,0,r,col)
 for(let j=0;j<16;j++){c.rotate(PI/8);c.fillStyle='#5e3610';c.fillRect(-2,34,4,8)}
 c.restore()
 }
 }selectLane(0)
}
const runKey=(i=variant)=>'mj-run-v2-'+i
function runPreview(r){
 const n=r.level+1
 const percent=Math.min(100,Math.floor(100*r.kills/levels[r.level][3]))
 const left=Math.max(0,Math.ceil(90-r.elapsed))
 const info=r.variant===1?T('第 '+r.wave+' 波','Wave '+r.wave):
  r.variant===2?T('剩 '+left+' 秒',left+'s left'):
  T('第 '+n+' 关','Level '+n)+' · '+percent+'%'
 return info+' · '+r.score.toLocaleString()+T(' 分',' pts')
}
function priorRun(){
 const old=readLocal(runKey()+'.undo')
 return validRun(old)&&old.variant===variant?old:null
}
function restartRun(){
 const active=mode==='play'
 if(active&&!saveRun())return panel(T('保存失败','Save failed'),'',[[T('返回','Back'),closePanel]])
 const old=active?readRun(variant):checkpoint
 try{
  if(old){
   const changes=[[runKey()+'.undo',JSON.stringify(old)]]
   if(active)changes.push([runKey()+'.backup',null],[runKey(),null])
   commitSaves(changes)
  }
 }catch{
  panel(T('无法保留上一局','Cannot keep previous run'),T('请先释放浏览器存储空间。','Free some browser storage first.'),[[T('返回','Back'),closePanel]])
  return
 }
 if(active){mode='ready';checkpoint=null;reset();return}
 closePanel()
 begin()
}
function confirmUndo(){
 const old=priorRun()
 if(!old)return closePanel()
 panel(T('撤销重开？','Undo restart?'),'<p>'+modes()[variant]+' · '+runPreview(old)+'</p><p>'+T('恢复上一局会替换本局。此操作仅可使用一次。','Replace this run with the previous one. This can only be done once.')+'</p>',[
  [T('恢复上一局','Restore previous run'),()=>{
   if(!validRun(old))return closePanel()
   try{
    const key=runKey(),json=JSON.stringify(old)
    commitSaves([[key,json],[key+'.backup',json],[key+'.undo',null]])
   }catch{return panel(T('恢复失败','Restore failed'),'',[[T('返回','Back'),closePanel]])}
   mode='ready';checkpoint=old;runDate=day();resumeRun()
  }],[T('取消','Cancel'),closePanel]
 ])
}
function commitSaves(entries){
 const before=entries.map(([key])=>[key,localStorage.getItem(key)])
 const put=([key,value])=>value===null?localStorage.removeItem(key):localStorage.setItem(key,value)
 let done=0
 try{for(const e of entries){put(e);done++}}
 catch(error){
  while(done)try{put(before[--done])}catch{}
  throw error
 }
}
const lastModeKey='mj-last-mode'
let runDate=day()
function readRun(i){
 return loadSafe(runKey(i),data=>validRun(data)&&data.variant===i)||null
}
function selectMode(i){
 variant=i
 checkpoint=readRun(i)
 level=checkpoint?.level??(i===3?day()%50:progress.open)
 try{localStorage.setItem(lastModeKey,String(i))}catch{}
}
function initRuns(){
 const legacy='mj-in-progress-v1'
 const old=loadSafe(legacy,validRun)
 const last=readLocal(lastModeKey)
 if(old)try{
  const key=runKey(old.variant)
  if(!readRun(old.variant)){
   writeSafe(key,old,validRun)
   const backup=readLocal(legacy+'.backup')
   if(validRun(backup)&&backup.variant===old.variant)localStorage.setItem(key+'.backup',JSON.stringify(backup))
  }
  localStorage.removeItem(legacy+'.backup')
  localStorage.removeItem(legacy)
 }catch{}
 selectMode(validNumber(last,4)?last:old?.variant??0)
}
let checkpoint=null,saveAt=0,bestRun=0,fired=0,matched=0,alerted=false
function saveRun(){
 if(practice||mode!=='play'||lane||!balls.length&&!other.length)return
 const data={savedAt:Date.now(),boosts:boosts(),level,variant,date:runDate,portrait,lengths,balls,other,shots,flight:captureFlight(),score,kills,streak,combo,cur,reserve,angle,cool,back,slow,laser,used,elapsed,wave,bestRun,fired,matched}
 try{writeSafe(runKey(),data,v=>validRun(v)&&v.variant===variant)}catch{saveAt=elapsed+2;return false}
 saveAt=elapsed+2
 return true
}
function saveAndExit(){
 if(!saveRun()){
  panel(T('保存未完成','Save unavailable'),'<p>'+T('浏览器无法写入存档，本局仍可继续。','Browser storage is unavailable. Your game is still open.')+'</p>',[[T('继续','Resume'),closePanel]])
  return
 }
 mode='ready';home=true;loadRun();reset()
}
function clearRun(){
 checkpoint=null
 try{localStorage.removeItem(runKey()+'.undo');localStorage.removeItem(runKey()+'.backup');localStorage.removeItem(runKey())}catch{}
}
function validRun(data){
 try{
  if(!data||!validNumber(data.level,49)||!validNumber(data.variant,4)||data.variant===3&&data.date!==day())return
  if(!Array.isArray(data.lengths)||!Array.isArray(data.shots)||!Array.isArray(data.balls)||!Array.isArray(data.other))return
  if(data.shots.length>20||!data.balls.length&&!data.other.length||!isDual(data.level)&&data.other.length)return
  const finite=Number.isFinite
  const pair=o=>finite(o?.x)&&finite(o?.y)
  if(!['score','kills','streak','combo','cur','reserve','wave','bestRun','fired','matched'].every(k=>validNumber(data[k])))return
  if(!['angle','cool','back','slow','laser','elapsed'].every(k=>finite(data[k]))||data.cur>5||data.reserve>5||data.wave<1||data.elapsed<0)return
  if(data.boosts!=null){
   const v=data.boosts
   if(typeof v!=='object'||Array.isArray(v))return
   for(const key of ['fever','charge','freeze','magnet','hourglass','heatSpan','prevClear'])if(key in v&&!finite(v[key]))return
   if('phase' in v&&(!validNumber(v.phase,3)||!v.phase)||'fire' in v&&!validNumber(v.fire,2))return
  }
  for(const [k,chain] of [data.balls,data.other].entries()){
   if(chain.length&&(!finite(data.lengths[k])||data.lengths[k]<=0))return
   if(chain.length>10000||chain.some(o=>!finite(o?.s)||!validNumber(o.c,5)||o.anim>0&&!pair(o.from)||
    o.power!=null&&!validNumber(o.power,icons.length-1)||o.pull!=null&&!finite(o.pull)||
    o.mult!=null&&!validNumber(o.mult)||o.dye!=null&&!validNumber(o.dye)))return
  }
  if(data.shots.some(o=>!pair(o)||!finite(o.dx)||!finite(o.dy)||!validNumber(o.c,5)))return
  if(!Array.isArray(data.flight)||data.flight.some(t=>t&&(!validNumber(t.k,isDual(data.level)?1:0)||!validNumber(t.j)||!finite(t.u)||!finite(t.offset))))data.flight=[]
  return true
 }catch{return false}
}
function loadRun(){
 checkpoint=readRun(variant)
 if(checkpoint)level=checkpoint.level
 else if(variant===3)level=day()%50
}
function refreshDaily(){
 if(variant!==3||runDate===day())return false
 selectMode(3);reset()
 return true
}
function resumeRun(){
 if(refreshDaily())return
 if(!checkpoint)return
 const data=checkpoint
 level=data.level;variant=data.variant;reset()
 ;({balls,other,shots,score,kills,streak,combo,cur,reserve,angle,cool,back,slow,laser,used,elapsed,wave,bestRun,fired,matched}=data)
 freshBoosts(data.boosts||{});if(data.portrait!==portrait||lengths.slice(0,dual()?2:1).some((l,k)=>l!==data.lengths[k])){
  for(let k=0;k<=Number(dual());k++){
   selectLane(k)
   if(!balls.length)continue
   const shift=(L-data.lengths[k])*balls.at(-1).s/data.lengths[k]
   for(let b of balls){b.s+=shift;b.anim=0}
  }
  selectLane(0)
  restoreFlight(data.flight,data.portrait)
 }
 checkpoint=null;begin();saveRun()
}
function reset(){
 stopLesson();$('rewards').replaceChildren()
 cancelPad()
 if(variant===3&&runDate!==day())level=day()%50
 runDate=day()
 celebration=null;stopCalls();freshBoosts()
 if(mode==='play'&&!practice)clearRun()
 bestRun=fired=matched=saveAt=0;alerted=false;notice=''
 balls=[];shots=[];fx=[];score=kills=combo=streak=cool=back=slow=laser=shake=kick=elapsed=noticeTime=0;used=false;drag=null
 wave=1;theme=levels[level][2];total=levels[level][3];lane=0;other=[];layout();makeGun()
 balls=chain(0);if(dual())other=chain(1)
 cur=0;reserve=2;let target=point(balls.at(-1).s-3.5);angle=Math.atan2(target.y-Y,target.x-X);mode='ready';closePanel();hud()
}
function ammo(){
 let mask=0
 for(const b of balls)if(b.s>=0)mask|=1<<b.c
 for(const b of other)if(b.s>=0)mask|=1<<b.c
 if(!mask)for(const b of all())mask|=1<<b.c
 if(cur>=0&&reserve>=0&&(mask&(1<<cur))&&(mask&(1<<reserve)))return
 const avail=[]
 for(let i=0;i<6;i++)if(mask&(1<<i))avail.push(i)
 const roll=()=>{
 if(variant===3){
 let t=Math.imul(day()^fired*713^kills*1831^avail.length,2654435761)>>>0
 t=Math.imul(t^(t>>>16),2246822519)>>>0
 return avail[t%avail.length]??0
 }
 return avail[Math.floor(random()*avail.length)]??0
 }
 if(!avail.includes(cur))cur=roll()
 if(!avail.includes(reserve))reserve=helpfulColor(roll())
}
function swap(){if(modal||mode==='end')return;swapTime=.16;[cur,reserve]=[reserve,cur];tone(420,.12,.18,'sine',700);hud()}
function begin(){
 const replacing=!!checkpoint&&!practice
 goPlay();unlock();mode='play';if(!practice){checkpoint=null;try{localStorage.setItem(lastModeKey,String(variant))}catch{}}
 beginLesson()
 if(saveRun()&&replacing)try{localStorage.setItem(runKey()+'.backup',localStorage.getItem(runKey()))}catch{}
 hud()
}
function shoot(){
 if(mode==='ready'&&checkpoint&&!practice){$('start').click();return}
 if(mode==='ready')begin()
 if(cool>0||mode!=='play'||modal)return
 if(sprite)spriteAim()
 swapTime=0
 let dx=cos(angle),dy=sin(angle)
 fired++;shots.push({x:X+dx*83,y:Y+dy*83,dx,dy,c:cur,fast:laser>0,flame:fire>0?4:0});if(fire>0)fire--
 cool=(laser>0?.095:.19)/(fever>0?1.5:1);kick=1;crack(.046,.065);cur=reserve;reserve=-1;ammo();tone(345,.13,.2,'sine',92)
}
function say(a,b){notice=T(a,b);noticeTime=1.6}
function burst(b,location,n){
 let {x,y}=location
 const start=fx.length
 if(!reduced()&&fx.length<260)fx.push({inflate:true,x,y,id:b.c,power:b.power,t:.074,d:.074})
 fx.push({x,y,ring:true,t:.32,d:.32,col:colors[b.c]})
 sparkle(x,y,reduced()?3:n>8?7:12,false,colors[b.c])
 if(fx[start]?.inflate)for(let j=start+1;j<fx.length;j++)fx[j].wait=.063
}
function match(i,m=1,gap=false,shifted=null,pierce=false){
 if(!balls[i])return false
 const run=pierce?{a:i,b:i,color:balls[i].c}:groupAt(i)
 if(!run)return false
 const {a,b}=run
 // A successful insertion consumes its own space. Never push a surviving
 // head into the exit on the very shot that should have saved it.
 if(shifted)for(const [o,s] of shifted)o.s=s
 const gone=new Set(balls.slice(a,b+1)),p=point(balls[i].s)
 const positions=new Map()
 for(const o of balls)positions.set(o,point(o.s))
 if(dual()){
  const opposite=paths[1-lane]
  for(const o of other)positions.set(o,opposite[clamp(Math.round(o.s*D),0,opposite.length-1)])
 }
 let blasts=0
 for(let o of gone){
 let h=positions.get(o)
 if(o.power!=null){powerNote(o.power);if(o.power>=4)say(...specialNames[o.power])}
 if(o.power>=11)extraPower(o,h,gone,positions,m)
 switch(o.power){
 case 0:back+=8;say('时光倒退','Rewind');break
 case 1:slow=8;say('减速  8 秒','Slow · 8s');break
 case 2:laser=10;say('精准瞄准  10 秒','Precision · 10s');break
 case 4:break
 case 5:freeze=4;break
 case 6:
  for(const [z,q] of positions)if(z.s>=0&&z.c===o.c&&!gone.has(z)){
   gone.add(z);if(!reduced())fx.push({bolt:true,x:h.x,y:h.y,q,t:.28,d:.28})
  }
  break
 case 7:fire=2;break
 case 8:if(!practice)bonusCoins+=5;break
 case 10:
  fx.push({swirl:true,x:h.x,y:h.y,t:.5,d:.5})
  for(const [z,q] of positions)if(z.s>=0&&hypot(q.x-h.x,q.y-h.y)<D*4.2)gone.add(z)
  break
 case 3:
 if(!blasts++)tone(154,.38,.18,'sine',62)
 fx.push({...h,ring:true,big:true,t:.44,d:.44,col:'#ffe77a'})
 for(const [z,q] of positions)if(z.s>=0&&hypot(q.x-h.x,q.y-h.y)<=3*D)gone.add(z)
 }
 }
 for(let o of gone)if(o.s>=0)burst(o,positions.get(o),gone.size)
 for(const chain of [balls,other])for(let j=0;j<chain.length;j++){
  if(chain[j].power===9&&!gone.has(chain[j])&&[chain[j-1],chain[j+1]].some(x=>gone.has(x)&&Math.abs(x.s-chain[j].s)<1.05))chip(chain[j])
 }
 const n=gone.size
 let bonus=(n<3?10*n:n===3?30:n===4?50:80+10*(n-5))*m+(gap?100:0)+Math.min(50,streak*5)
 bonus=scoreBurst(n,m,bonus,p)
 const parent=m>1?balls[i].link:null
 const link={count:n+(validNumber(parent?.count)?parent.count:0),points:bonus+(validNumber(parent?.points)?parent.points:0)}
 if(m>1)linkStats={...link,depth:m,until:elapsed+1.65}
 sizeBurst(p,n,m)
 linkReward(p,m,blasts>0)
 function survivors(chain){
  const keep=[]
  let removed=false
  for(const o of chain){
   if(gone.has(o)){removed=true;continue}
   if(o.dye)o.link=link
   if(removed&&keep.length){o.mult=m+1;o.link=link}
   keep.push(o);removed=false
  }
  return keep
 }
 balls=survivors(balls)
 if(dual())other=survivors(other)
 if(m===1&&!pierce){streak++;matched++;bestRun=Math.max(bestRun,streak)}
 kills+=[...gone].filter(o=>o.original).length;score+=bonus;combo=Math.max(combo,m);shake=Math.max(shake,3)
 const spot=scoreSpot(p,m)
 fx.push({...spot,text:(gap?T('穿隙 ','GAP '):'')+'+'+bonus,t:.76,d:.76,vy:-68,vx:0,col:m>1?'#ffdb54':'#fff7cd',depth:m})
 if(m>1||n>4||blasts){
 fx=fx.filter(f=>!f.banner||f.heat)
 const banner=m>1?(m>=5?'✦ ':'')+comboWord(m)+'  ×'+m:blasts?T('爆破 ×','BLAST ×')+blasts:T('一击消除 ','CLEAR ×')+n
 const above=sin(angle)>-.56
 fx.push({banner:true,depth:m,x:X,y:Y+(above?-108:180),text:banner,vx:0,vy:-12,t:.86,d:.86,col:'#ffce48'})
 tone(156,.23,.135,'sine',86)
 }
 popNotes(m,streak,n)
 ammo();return true
}
// The guide and live projectiles use the same swept-circle contact test.
function trace(x,y,dx,dy,range,shot){
 let first=null
 for(let k=0;k<=Number(dual());k++){
  selectLane(k)
  for(let j=0;j<balls.length;j++){
   let b=balls[j]
   if(b.s<0||hidden(b.s))continue
   let p=point(b.s),rx=p.x-x,ry=p.y-y,along=rx*dx+ry*dy,cross=rx*dy-ry*dx
   if(level===7&&Math.abs(b.s-.91*L)<1.7){
    if(shot&&Math.abs(cross)<D&&along>=0&&along<=range)shot.gap=true
    continue
   }
   if(shot&&j&&b.s-balls[j-1].s>1.8&&Math.abs(cross)<2*D&&along>=0&&along<=range){
    let prev=point(balls[j-1].s)
    if((prev.x-x)*dy*cross-(prev.y-y)*dx*cross<0)shot.gap=true
   }
   if(along<0||along>range+D||Math.abs(cross)>=D*.94)continue
   let d=Math.max(0,along-Math.sqrt((D*.94)**2-cross*cross))
   if(d>range||first&&first.d<=d)continue
   first={k,j,p,d,x:x+d*dx,y:y+d*dy}
  }
 }
 selectLane(0)
 return first
}
function insert(j,s){
 let o=balls[j],p=point(o.s-.08),q=point(o.s+.08),h=point(o.s)
 let after=(s.x-h.x)*(q.x-p.x)+(s.y-h.y)*(q.y-p.y)>0
 if(o.power===9){chip(o);streak=0;return}
 let i=j+Number(after),pos=o.s+Number(after)
 if(!after&&(!balls[i-1]||balls[i-1].s<o.s-1.95))pos=o.s-1
 balls.splice(i,0,{s:pos,c:s.c,from:{x:s.x,y:s.y},anim:.08})
 const pushed=[]
 for(let k=i+1;k<balls.length;k++){
  const dest=balls[k-1].s+1
  if(balls[k].s>=dest)break
  pushed.push([balls[k],balls[k].s]);balls[k].s=dest
 }
 if(!match(i,1,s.gap,pushed)){
  for(const [b,old] of pushed)if(old>=0){b.from=point(old);b.anim=.08}
  streak=0;tone(242,.11,.16,'sine',173);tone(820,.13,.07,'sine',685)
 }
}

function step(dt){
 const held=hourglass>0
 tickBoosts(dt);if(!held)elapsed+=dt;
 swapTime=Math.max(0,swapTime-dt);hourglass=Math.max(0,hourglass-dt);magnet=Math.max(0,magnet-dt);
 cool-=dt;slow-=dt;laser-=dt
 if(variant===2&&elapsed>=90){finish(false);return}
 // Two independently advancing heads split the player's available shots.
 const pace=dual()?(variant===2?.89:.62):level===7?.93:1
 let speed=pace*(assisted?.76:1)*(held?0:1)*(variant===4?.52:1)*(levels[level][5]+Math.min(.34,elapsed*.003)+(wave-1)*.085)*(slow>0?.3:1)*(fever>0?.7:1)*(freeze>0?0:1)
 let rewind=Math.min(back,dt*10)
 back-=rewind
 for(let k=0;k<=(dual()?1:0);k++){
 selectLane(k);if(!balls.length)continue
 const dyed=balls.findIndex(o=>o.dye)
 if(dyed>=0){
  const depth=balls[dyed].dye
  delete balls[dyed].dye
  if(match(dyed,depth))continue
 }
 let motion=rewind?-Math.min(rewind,Math.max(0,balls.at(-1).s-1)):speed*dt*zoneSpeed(balls.at(-1).s)
 for(let i=0;i<balls.length;i++){
 let b=balls[i],prev=balls[i-1];if(b.anim>0)b.anim-=dt
 if(prev){
 let gap=b.s-prev.s-1+motion
 if(gap>1e-7){
 let same=sameColor(prev,b)
 if(same&&!b.pull&&prev.s>=0&&gap>.8&&!rewind)pullSound(gap)
 const gather=balls.length<=6&&gap>1.5&&!held&&!freeze&&prev.s>0
 motion=Math.max(-gap+motion,rewind?-rewind:same?magnet>0?-gap+motion:-(7+Math.min(18,(b.pull||0)*54+Math.max(0,gap-2)*1.4))*dt:gather?-2.6*dt:0)
 b.pull=same?(b.pull||0)+dt:0
 if(b.s+motion-prev.s<=1.00001&&same){b.pull=0;b.s=prev.s+1;let diff=motion
 for(let k=i+1;k<balls.length;k++)balls[k].s+=diff
 if(match(i,b.mult||2))break
 for(let k=i+1;k<balls.length;k++)balls[k].s-=diff
 }else b.s+=motion
 }else {b.s=prev.s+1;b.pull=0}
 }else b.s+=motion
 }
 if(balls.length&&!rewind&&!freeze&&!held){
  const head=balls.at(-1).s
  if(head<2)for(let b of balls)b.s+=dt*14
  else if(balls.length<=6&&balls[0].s<0&&head<L-10)for(let b of balls)b.s+=dt*4
 }
 }
 selectLane(0)
 for(let k=shots.length-1;k>=0;k--){
 let s=shots[k],v=dt*(s.fast?1860:930)
 let contact=trace(s.x,s.y,s.dx,s.dy,v,s)
 if(contact){
  selectLane(contact.k)
  s.x=contact.x;s.y=contact.y
  if(s.flame>0){
    if(s.flame===4){matched++;streak++;bestRun=Math.max(bestRun,streak)}
    match(contact.j,1,false,null,true);s.flame--
    if(!s.flame)shots.splice(k,1)
    else {s.x+=s.dx;s.y+=s.dy}
  }else{insert(contact.j,s);shots.splice(k,1)}
  selectLane(0);continue
 }
 s.x+=s.dx*v;s.y+=s.dy*v
 if(s.x<0||s.x>W||s.y<0||s.y>H){shots.splice(k,1);if(!s.flame||s.flame===4)streak=0;continue}
 }
 selectLane(0)
 if(!balls.length&&!other.length){score+=500
 if(variant===1){
 progress.waves=Math.max(progress.waves,wave);progress.modeBest[1]=Math.max(progress.modeBest[1],score);storeProgress()
 wave++;kills=0;shots=[];balls=chain(0);other=dual()?chain(1):[];ammo();say('第 '+wave+' 波','Wave '+wave);return
 }
 finish(true);return}
 if(balls.at(-1)?.s>=L||other.at(-1)?.s>=lengths[1]){
 if(shield){shield=false;back=0;for(let b of all())b.s-=10;slow=Math.max(3,slow);say('守护生效','Shield saved you')}
 else if(variant===4){for(let b of all())b.s-=10;back=0;say('自动回退','Rewind')}
 else finish(false);return
 }
 ammo()
}
function disc(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
const cache=new Map()
function marble(x,y,id,power,scale=1,context=ctx,orb=progress.orb,marks=opt.marks,spin=0){
 let key=[id,power,marks,orb].join('/')
 if(!cache.has(key)){
 let cv=document.createElement('canvas');cv.width=cv.height=128
 let c=cv.getContext('2d');c.translate(64,62)
 gemBase(c,id,orb)
 if(power!=null||marks)disc(c,0,0,35,'#170d2959')
 if(power!=null||marks){
 c.textAlign='center';c.textBaseline='middle';c.font='bold '+(power===0?33:62)+'px Arial';c.lineWidth=7;c.strokeStyle='#28160494';c.fillStyle='#fff'
 let v=icons[power]||['◆','●','▲','■','✦','♡'][id];c.strokeText(v,0,4);c.fillText(v,0,4)
 }
 if(orb===2){c.strokeStyle='#ffd77b';c.lineWidth=5;c.beginPath();c.arc(0,0,46,0,TAU);c.stroke()}
 if(orb===1&&power==null&&!marks){c.fillStyle='#fffcdbdf';c.font='bold 56px serif';c.textAlign='center';c.fillText('✧',0,22)}
 cache.set(key,cv)
 }
 let r=D*.62*scale
 if(spin&&orb>=3&&!marks&&power==null&&!reduced()){
  context.save();context.translate(x,y);context.rotate(spin*1.65)
  context.drawImage(cache.get(key),-r,-r,r*2,r*2);context.restore()
 }else context.drawImage(cache.get(key),x-r,y-r,r*2,r*2)
 if(orb>=3)context.drawImage(glassReflections(),x-r,y-r,r*2,r*2)
}
function label(str,x,y,size=22,col='#fff3aa'){
 ctx.font='bold '+size+'px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#28180c';ctx.strokeText(str,x,y);ctx.fillStyle=col;ctx.fillText(str,x,y)
}
function draw(dt){
 let c=ctx
 if(editor){drawEditor(c);return}
 if(home){drawHome(c);return}
 c.save()

 c.drawImage(board,0,0);zoneOverlay(c)
 let dx=cos(angle),dy=sin(angle),limit=laser>0?1200:200
 linkReady=false
 const target=trace(X+dx*83,Y+dy*83,dx,dy,1200)
 if(target)limit=Math.min(limit,target.d+95)
 for(let k=0;k<=(dual()?1:0);k++){selectLane(k)
 let end=point(L)
 exitWarning(c,end,L-(balls.at(-1)?.s??0))
 if(balls.at(-1)?.s>L-7){
 c.save();c.strokeStyle="#ffdb77";c.lineWidth=4;c.setLineDash([5,9]);c.beginPath();for(let s=L-7;s<L;s+=.12){const q=point(s);c.lineTo(q.x,q.y)}c.stroke();c.restore()
  c.save();c.strokeStyle='#ff6242';c.lineWidth=5;c.globalAlpha=.7+.25*sin(time*6)
  c.beginPath();c.arc(end.x,end.y,50+3*sin(time*6),0,TAU);c.stroke();c.restore()
 }
 disc(c,end.x,end.y,20+sin(time*4)*3,balls.at(-1)?.s>L-7?'#fe3300b8':'#ee55003a')
 if(level>=10)terrain(c,true)
 if(mode==='play'){goldTrack(c);drawLinks(c,target,k)}
 for(let b of balls){
 if(b.s<0||hidden(b.s))continue
 let {x,y}=point(b.s)
 if(b.anim>0&&hypot(b.from.x-x,b.from.y-y)<D*2){
 const z=b.anim/.08,delta=z*z*(3*z-2)
 x+=(b.from.x-x)*delta;y+=(b.from.y-y)*delta
 }
 marble(x,y,b.c,b.power,Math.min(1,b.s+.76),c,progress.orb,opt.marks,b.s);decorateBall(c,b,x,y);rune(c,x,y,b)
 }
 bridge(c)
 if(level===7)fold(c)
 }selectLane(0)
 if(target&&mode==='play'&&(laser>0||opt.guide)){
  if(phoneUI&&opt.guide&&!sprite){
   c.save()
   c.globalAlpha=.52
   marble(target.x,target.y,cur,undefined,.96,c,progress.orb,opt.marks)
   c.globalAlpha=.94;c.strokeStyle='#fff7cf';c.lineWidth=2.5
   c.setLineDash([5,4]);c.beginPath();c.arc(target.x,target.y,D*.5,0,TAU);c.stroke()
   c.restore()
  }
  const {p}=target
  c.save();c.translate(p.x,p.y);c.rotate(time*.5)
  for(let j=0;j<4;j++){
   c.rotate(PI/2);c.beginPath();c.arc(0,0,D*.57,.34,1.23)
   c.lineWidth=6;c.strokeStyle='#241300bb';c.stroke()
   c.lineWidth=3;c.strokeStyle='#fffada';c.stroke()
  }
  c.restore()
 }
 boostedGun(c);c.save();c.translate(X,Y);c.rotate(angle+PI/2)
 c.shadowBlur=6;c.shadowColor='#231100'
 if(mode!=='end'){
 if(laser>0){c.fillStyle=colors[cur];c.fillRect(-4,-limit,8,Math.max(0,limit-80));c.fillStyle='#fff';c.fillRect(-1,-limit,2,Math.max(0,limit-80))}
 else for(let r=108;r<limit;r+=17){disc(c,0,-r,5,colors[cur]);disc(c,0,-r,2.7,'white')}
 }
 c.translate(0,kick*8);c.shadowBlur=12;c.shadowOffsetY=6
 c.shadowColor='transparent';c.drawImage(fever>0?goldenGun():barrel,-124,-130);gearGlow(c);c.shadowBlur=c.shadowOffsetY=0
 c.restore()
 showRounds(c,dx,dy)
 for(let s of shots){bonusTrail(c,s);heatTrail(c,s);if(s.flame){disc(c,s.x,s.y,29,'#ff7108ce');disc(c,s.x,s.y,24,'#ffda34')}for(let i=4;i>0;i--){c.globalAlpha=.1*(5-i);disc(c,s.x-s.dx*i*10,s.y-s.dy*i*10,19-i*3,colors[s.c])}c.globalAlpha=1;marble(s.x,s.y,s.c)}
 for(let f of fx){
 if(f.wait>0){f.wait-=dt;if(f.wait>0)continue}
 f.t-=dt;if(f.t<=0)continue
 c.globalAlpha=Math.min(1,f.t*4)
 if(f.inflate||f.stars||f.shock){popVisual(c,f);continue}
 if(f.flight||f.swirl||f.bolt||f.beam||f.nova){specialFX(c,f);continue}
 if(f.ring){
 let u=1-f.t/f.d
 if(opt.shake&&u<.7){
 c.save();c.translate(f.x,f.y);c.globalCompositeOperation='lighter';c.globalAlpha=.7-u
 disc(c,0,0,24+u*18,f.col)
 for(let i=0;i<9;i++){c.rotate(TAU/9);c.fillStyle='#ffefa3';c.fillRect(18+u*60,-2,22*(1-u),4)}
 c.restore()
 }
 c.beginPath();c.arc(f.x,f.y,(1-f.t/f.d)*(f.radius||(f.big?135:47)),0,TAU);c.lineWidth=6*f.t/f.d;c.strokeStyle=f.col;c.stroke()}
 else{f.x+=f.vx*dt;f.y+=f.vy*dt
 if(f.text)continue
 else{f.vy+=500*dt;c.save();c.translate(f.x,f.y);c.rotate(f.t*10+f.vx);c.scale(f.t*2,f.t*2);c.fillStyle=f.col;c.beginPath();c.moveTo(0,-9);c.lineTo(5,0);c.lineTo(0,8);c.lineTo(-5,0);c.fill();c.fillStyle='#ffffffa8';c.fillRect(-2,-3,2,5);c.restore()}}
 }
 pruneFX()
 for(const f of fx)if(f.text){c.globalAlpha=Math.min(1,f.t*4);popText(c,f)}
 c.globalAlpha=1
 if(!reduced())for(let i=0;i<19;i++){c.globalAlpha=.25+.24*sin(i+time*2);disc(c,(i*217+time*14)%W,Y+sin(i*31+time*.24)*Y,2+i%3,'#fff8a3')}
 c.globalAlpha=1
 if(mode==='ready'){
 if(!portrait)label(T('秘境弹珠','Mystic Marbles'),X,717,33)
 
 }else if(mode==='play'){
 let state=[assisted?T('辅助','Help'):'',shield?'⬟':'',sprite?'✧':'',hourglass>0?'⌛ '+Math.ceil(hourglass)+'s':'',magnet>0?'∩':'',guardian(level)?'◆ '+phase+'/3':'',freeze>0?'❄ '+Math.ceil(freeze)+'s':'',fire>0?'♨ ×'+fire:'',slow>0?'Ⅱ '+Math.ceil(slow)+'s':'',laser>0?'⊕ '+Math.ceil(laser)+'s':''].join('   ')
 if(noticeTime>0&&!fx.some(f=>f.banner))label(notice,X,Y-109,26)
 if(!practice&&level===0&&!fired&&elapsed<7)tutorial(c)
 label(state,X,Y+127)
 }
 if(celebration)drawVictory(c)
 c.restore()
}
function drawVictory(c){
 const t=clamp((performance.now()-celebration.start)/1050,0,1)
 c.save()
 c.globalAlpha=clamp(t*6,0,1)*clamp((1-t)*6,0,1)
 const expand=1-(1-t)**3
 if(!reduced()){
  c.save();c.translate(X,Y)
  c.globalCompositeOperation='lighter'
  for(let i=0;i<36;i++){
   let a=i*TAU/36,r=90+(i%3+1)*60*expand
   c.save();c.rotate(a+t*.23);c.translate(r,0)
   c.fillStyle=i%2?'#fff4a7':'#ffa831'
   c.beginPath();c.moveTo(-14,0);c.lineTo(0,-3);c.lineTo(14,0);c.lineTo(0,3);c.fill()
   c.restore()
  }
  c.restore()
 }
 finale(c,t)
 label(T('清场 +500','CLEAR +500'),X,Y+154-24*expand,38,'#fff5b2')
 for(let i=0;i<celebration.stars;i++){
  let u=clamp((t-.14*i)*5,0,1)
  if(u===0)continue
  if(i>=celebration.rung){tone([659,831,988][i],.45,.19);celebration.rung++}
  label('★',X+(i-(celebration.stars-1)/2)*64,Y-99-14*sin(u*PI),Math.round(50*u+24*sin(PI*u)),'#ffdd51')
 }
 c.restore()
}
function endVictory(){
 if(!celebration)return
 const {heading,results,actions}=celebration
 celebration=null;fx=[];frozen=null
 panel(heading,results,actions)
}
function hud(){
 $('gear').disabled=$('pause').disabled=mode==='end'
 const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
 const pad=mode==='play'&&touch&&opt.thumb
 $('box').classList.toggle('leftHand',touch&&opt.leftHand)
 $('box').classList.toggle('playing',mode==='play')
 $('aimPad').hidden=!pad
 if(pad)padLabel()
 $('swap').hidden=mode!=='play'||!touch
 $('swap').querySelector('span').style.backgroundColor=colors[reserve]
 $('swap').querySelector('b').textContent=T('换球','Swap')
 $('tip').hidden=mode!=='play'||!touch||!portrait||elapsed>5||fired>0||alerted
 $('tip').textContent=opt.tap?T('轻触目标发射','Tap to fire'):T('拖动瞄准，松开发射，滑回炮台取消','Aim and release · Return to cancel')
 const saved=mode==='ready'&&checkpoint&&checkpoint.level===level&&checkpoint.variant===variant
 $('score').textContent=String(saved?checkpoint.score:score).padStart(6,'0')
 $('fill').style.width=Math.min(100,(saved?checkpoint.kills:kills)/total*100)+'%'
 let earned=saved?[false,checkpoint.combo>=2,checkpoint.score>=total*26]:goals(),names=goalNames()
 document.querySelectorAll('.bar b').forEach((b,i)=>{b.style.color=earned[i]?'#ffdf4c':'#a49168';b.title=names[i];b.hidden=variant===1})
 $('resume').hidden=mode!=='ready'||!checkpoint
 if(checkpoint)$('resume').textContent=saved?T('继续游戏','Resume'):T('续玩第 '+(checkpoint.level+1)+' 关','Resume '+(checkpoint.level+1))
 const risk=Math.min(L-(balls.at(-1)?.s??0),dual()?lengths[1]-(other.at(-1)?.s??0):Infinity)
 const danger=mode==='play'&&risk<7
 if(danger&&!alerted)tone(392,.36,.17,'sine',196)
 alerted=danger
 $('hint').classList.toggle('danger',danger)
 updateCounters()
 $('audio').title=T('声音','Sound');$('pause').title=T('暂停','Pause');$('gear').title=T('设置','Settings')
 document.title=T('秘境弹珠','Mystic Marbles')+' 4.3.0 · '+title()
 $('audio').textContent=opt.mute?'×':'♫'
 $('start').hidden=mode!=='ready';$('start').textContent=saved?T('重新开始','Restart'):T('开始挑战','Play')
 $('vault').hidden=mode!=='ready';$('vault').textContent=T('收藏','Skins');$('choose').hidden=mode!=='ready';$('choose').textContent=T('选关','Levels')
 $('mode').hidden=mode!=='ready';$('mode').textContent=modes()[variant]
 $('hint').textContent=(danger?T('距终点 '+Math.ceil(risk)+' 球　','Exit in '+Math.ceil(risk)+'　'):'')+(variant===2?Math.ceil(Math.max(0,90-elapsed))+'s  ·  ':variant===1?T('第 '+wave+' 波','Wave '+wave)+'  ·  ':'')+(level+1)+' / 50  ·  '+title()+(mode==='ready'?(saved?'　'+checkpoint.score+T(' 分',' pts'):''):('   '+kills+' / '+total))
 commonMenu()
}

function panel(title,body,actions){
 stopLesson();$('rewards').replaceChildren();$('panel').scrollTop=0
 if(mode==='play')saveRun();stopCalls();modal=title;drag=null;cancelPad();shake=0;kick=0;$('shade').hidden=false
 $('panel').innerHTML='<h1>'+title+'</h1>'+body
 actions.forEach(([name,fn],i)=>{let b=document.createElement('button');b.textContent=name;b.className=i?'':'gold';b.onclick=fn;$('panel').append(b)})
}
function closePanel(){frozen=null;modal='';$('shade').hidden=true;hud()}
function goals(){
 return [!balls.length&&!other.length,combo>=2,score>=total*26]
}
function goalNames(){
 return T(['清空球链','连锁 ×2',total*26+' 分'],['Clear all','Combo ×2',total*26+' pts'])
}
function goalList(){
 const earned=goals()
 return '<div class="goals">'+goalNames().map((v,i)=>'<span class="'+(earned[i]?'earned':'')+'">'+(earned[i]?'★ ':'☆ ')+v+'</span>').join('')+'</div>'
}
function pause(){
 if(mode==='end'||modal)return
 if(practice){panel(T('工坊试玩','Playtest'),'',[[T('继续','Resume'),closePanel],[T('编辑轨道','Edit'),()=>{mode='ready';editTrack()}],[T('返回首页','Home'),leaveWorkshop]]);return}
 const actions=[[T('继续','Resume'),closePanel],[T('弹珠图鉴','Marbles'),guideBook]]
 if(mode==='play')actions.push([T('保存并退出','Save & exit'),saveAndExit],[T('重新开始','Restart'),restartRun])
 if(priorRun())actions.push([T('撤销重开','Undo restart'),confirmUndo])
 actions.push([T('设置','Settings'),settings],[T('本地排行','Scores'),ranks],[T('选关','Levels'),choose])
 const how=opt.thumb&&phoneUI?T('底部横滑旋转炮台，松开发射，上滑取消。','Slide on the pad to aim. Release to fire or slide up to cancel.'):opt.tap?T('轻触目标发射，点击炮台换球。','Tap to shoot. Tap the turret to swap.'):T('拖动瞄准，松开发射，滑回炮台取消。','Drag and release. Return to the turret to cancel.')
 panel(mode==='play'?T('已暂停','Paused'):T('玩法说明','How to play'),(variant===1?'':goalList())+'<p>'+T('连续 3 颗同色球即可消除，接口同色会自动回吸。<br>左键发射，右键或空格换球。','Match 3 or more. Same colors pull together across gaps.<br>Click to fire. Right-click or Space to swap.')+'<br>'+how+'</p><p>'+T('◀◀ 倒退　Ⅱ 减速　⊕ 精准　✹ 爆破','◀◀ Rewind　Ⅱ Slow　⊕ Aim　✹ Blast')+'</p>',actions)
}
function ranks(){
 const best=modes().map((name,i)=>'<div><span>'+name+'</span><strong>'+(progress.modeBest[i]?.toLocaleString()||'—')+'</strong></div>').join('')
 const history=records.map((v,i)=>'<div><span>#'+(i+1)+'</span><strong>'+v.toLocaleString()+'</strong></div>').join('')
 const note=[progress.daily===day()?T('今日最高 ','Today ')+progress.dailyScore.toLocaleString():'',progress.waves?T('无尽最高波次 ','Best wave ')+progress.waves:''].filter(Boolean).join('　·　')
 panel(T('本地排行','Top scores'),'<div class="columns"><section>'+T('模式最高分','Mode best')+best+'</section><section>'+T('历史前五','Top five')+(history||'<p>—</p>')+'</section></div><p>'+note+'</p>',[[T('返回','Back'),()=>{closePanel();if(!home)pause()}]])
}
function restoreMenu(data){
 const next=campaignData(data.progress)
 const info=next.best.filter(Boolean).length+' / 50　·　★ '+next.stars.reduce((a,n)=>a+n,0)+' / 150　·　'+next.coins+T(' 金币',' coins')
 const slots=[]
 let expired=false
 if(data.version===3){
  if(!Array.isArray(data.runs)||data.runs.length!==5)throw Error()
  data.runs.forEach((r,i)=>{
   if(r===null)return
   if(i===3&&r.date!==day()){expired=true;return}
   if(!validRun(r)||r.variant!==i||typeof r.portrait!=='boolean'||r.shots.some(o=>!validNumber(o.c,5))||i===3&&r.level!==day()%50)throw Error()
   slots.push(r)
  })
 }
 const row=(id,name,detail,checked=false)=>'<label class="saveRow"><span>'+name+'<small>'+detail+'</small></span><input type="checkbox" id="'+id+'" '+(checked?'checked':'')+'></label>'
 const rows=slots.map(r=>row('import'+r.variant,modes()[r.variant],runPreview(r))).join('')
 const note=T('仅替换勾选项。未勾选的本机存档会保留。','Only checked items will replace local data.')
 panel(T('确认恢复？','Restore?'),'<p>'+note+'</p>'+row('importProfile',T('长期进度、金币和设置','Progress, coins & settings'),info,!slots.length)+rows+
  (expired?'<p>'+T('已跳过过期的每日挑战。','Expired daily challenge skipped.')+'</p>':'')+'<p id="importNote"></p>',[
  [T('取消','Cancel'),()=>backupMenu()],
  [T('恢复存档','Restore'),()=>{
   const profile=$('importProfile').checked
   const selected=slots.filter(r=>$('import'+r.variant).checked)
   if(!profile&&!selected.length){$('importNote').textContent=T('请至少选择一项。','Select at least one item.');return}
   const ranks=highScores(data.records),prefs={...opt,...preferences(data.settings)}
   const changes=profile?[['mj-campaign',next],['mj-campaign.backup',next],['mj-ranks',ranks],['mj-options',prefs]].map(([k,v])=>[k,JSON.stringify(v)]):[]
   for(const r of selected){
    if(!validRun(r))return backupMenu(T('每日挑战已过期，请重新导入。','Daily challenge expired. Import again.'))
    const k=runKey(r.variant),json=JSON.stringify(r)
    changes.push([k,json],[k+'.backup',json],[k+'.undo',null])
   }
   try{commitSaves(changes)}catch{return backupMenu(T('浏览器未能写入。','Unable to save.'))}
   if(profile){progress=next;records=ranks;Object.assign(opt,prefs);skin=progress.skin}
   selectMode(selected.length===1?selected[0].variant:variant)
   reset();backupMenu(T('已恢复存档。','Backup restored.'))
  }]
 ])
}
function backupMenu(message=''){
 const slots=modes().map((_,i)=>readRun(i))
 const count=slots.filter(Boolean).length
 const contents=T('默认导出长期进度、金币、皮肤和设置。换设备续玩请勾选下方对局。','Export progress, coins, skins and settings. Include runs to continue on another device.')
 const option=count?'<label class="saveRow">'+T('包含未完成对局（'+count+'）','Include saved runs ('+count+')')+'<input type="checkbox" id="withRuns"></label>':''
 panel(T('存档管理','Backups'),'<div id="slotList"></div><p>'+contents+'</p>'+option+'<p>'+message+'</p>',[
  [T('导出存档','Export'),()=>{
   const json=JSON.stringify({game:'MysticMarbles',version:$('withRuns')?.checked?3:2,progress,records,settings:opt,runs:$('withRuns')?.checked?slots:undefined})
   const url=URL.createObjectURL(new Blob([json],{type:'application/json'}))
   const a=document.createElement('a');a.download='MysticMarbles-'+day()+'.json';a.href=url;a.click()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
  }],
  [T('导入存档','Import'),()=>{
   const file=document.createElement('input');file.type='file';file.accept='.json,application/json'
   file.onchange=async()=>{
    if(!file.files.length)return
    try{
     const f=file.files[0]
     if(f.size>4194304)throw Error()
     const data=JSON.parse(await f.text())
     if(data.game!=='MysticMarbles'||![1,2,3].includes(data.version)||!Array.isArray(data.progress?.stars)||!Array.isArray(data.progress?.best)||!Array.isArray(data.records))throw Error()
     restoreMenu(data)
    }catch{backupMenu(T('文件格式不正确，原存档保持不变。','Invalid backup. No changes made.'))}
   }
   file.click()
  }],
  ...(priorRun()?[[T('撤销重开','Undo restart'),confirmUndo]]:[]),
  [T('返回','Back'),settings]
 ])
 fillSaves(slots)
}
function settings(){
 let keys=['music','sound','sensitivity','tap','marks','quality','shake','guide','autoFX','voice','english']
 let names=T(['音乐','音效','拖动灵敏度','触屏点击即发射','色盲辅助','高画质粒子','消除光晕','目标提示','自动调节特效','英文连击语音','English'],['Music','Sound','Drag sensitivity','Tap to fire','Color symbols','High FX','Pop glow','Target marker','Adaptive effects','Combo voice','English'])
 if(phoneUI){
  if(canBuzz){keys.push('haptics');names.push(T('分级震动','Haptic feedback'))}
  keys.splice(3,0,'thumb','leftHand')
  names.splice(3,0,T('单手滑动瞄准','One-handed aim'),T('换球键放左侧','Swap on left'))
 }
 panel(T('设置','Settings'),keys.map((k,i)=>'<label>'+names[i]+'<input id="'+k+'" '+(i<3?'type="range" min="'+(i===2?50:0)+'" max="'+(i===2?150:100)+'" value="'+opt[k]+'"':'type="checkbox" '+(opt[k]?'checked':''))+'></label>').join(''),[[T('完成','Done'),closePanel],[T('全屏切换','Fullscreen'),async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{panel(T('无法全屏','Fullscreen unavailable'),T('请使用浏览器的全屏菜单。','Use the browser fullscreen menu.'),[[T('返回','Back'),settings]])}}]])
 keys.forEach((k,i)=>$(k).oninput=e=>{opt[k]=i<3?+e.target.value:e.target.checked;save();if(k==='haptics'&&opt.haptics)pulseFeedback(2,false);if(k==='english')settings()})
 voiceSettings();arrangeSettings()
}
function record(){
 if(!score)return
 records=highScores([...records,score]);save()
 progress.modeBest[variant]=Math.max(progress.modeBest[variant],score)
 if(variant===1)progress.waves=Math.max(progress.waves,wave)
 if(variant===3&&runDate===day()){
  progress.dailyScore=Math.max(progress.daily===day()?progress.dailyScore:0,score)
  progress.daily=day()
 }
 storeProgress()
}
function finish(win){
 stopLesson()
 const previous=progress.best[level]||0
 if(practice){
 mode='end';shots=[];panel(T('试玩结束','Playtest complete'),'<p>'+score+'</p>',[[T('继续编辑','Edit'),editTrack],[T('返回首页','Home'),leaveWorkshop]]);return
 }
 if(!variant){
  if(win)progress.fails[level]=0
  else if(mode==='play'&&!used){progress.fails[level]=Math.min(9999,progress.fails[level]+1);storeProgress()}
 }
 shots=[];shake=0;clearRun()
 mode='end';drag=null;cancelPad();hud()
 let stars=goals().filter(Boolean).length
 if(win){
 record();progress.coins+=10*stars+bonusCoins;progress.chain=Math.max(combo,progress.chain||0);storeProgress();if(!variant){progress.open=Math.max(progress.open,Math.min(49,level+1))
 progress.stars[level]=Math.max(progress.stars[level]||0,stars)
 progress.best[level]=Math.max(progress.best[level]||0,score)
 try{writeSafe('mj-campaign',progress,validCampaign)}catch{}}
 }
 if(win&&stars===3)chord([523,659,784,1046,1318],.14)
 tone(win?523:260,.7,.25,'triangle',win?1046:70)
 let actions=[[T('再玩一次','Retry'),()=>{if(!win)record();reset();begin()}]]
 if(win&&!variant&&level<49)actions.unshift([T('下一关','Next level'),()=>{level++;enterBoard();reset()}])
 actions.push([T('选关','Levels'),()=>{if(!win)record();choose()}])
 if(!win&&!variant&&progress.fails[level]>=2)actions.unshift([T('辅助重试 · 减速 24%','Assist · 24% slower'),()=>{record();reset();assisted=true;begin()}])
 if(!win&&!used&&variant!==2)actions.push([T('模拟奖励广告 · 复活','Simulated ad · Revive'),ad])
 actions.push([T('返回首页','Home'),()=>{if(!win)record();home=true;selectMode(0);reset()}])
 const heading=win?(variant?modes()[variant]+T(' · 完成',' · Clear'):progress.best.filter(Boolean).length===50&&level===49?T('五境挑战完成','Campaign complete'):title()+T(' · 通关',' · Clear')):variant===2&&elapsed>=90?T('时间到','Time up'):T('球链已抵达终点','Chain reached the exit')
 const summary=[
 [T('用时','Time'),Math.floor(elapsed)+'s'],
 [T('最高连锁','Combo'),'×'+combo],
 [T('连续消除','Streak'),bestRun],
 [T('消除发数','Scoring shots'),matched+' / '+fired]
 ]
 const best=win&&!variant&&score>previous&&previous?'<div class="best">'+T('刷新本关纪录','Personal best')+'　+'+(score-previous)+'</div>':''
 const results=best+'<div class="points">'+score.toLocaleString('en-US')+'</div>'+
 (variant===1?T('第 '+wave+' 波','Wave '+wave):goalList())+
 '<div class="metrics">'+summary.map(([label,value])=>'<div>'+label+'<strong>'+value+'</strong></div>').join('')+'</div>'+
 (win?'<p>'+T('清场 +500　·　金币 +','Clear +500　·　Coins +')+(stars*10+bonusCoins)+'</p>':'')+(heatBank?'<p>'+T('其中狂热奖励 +','Includes Fever bonus +')+heatBank+'</p>':'')
 if(win&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  fx=fx.filter(f=>!f.banner)
  celebration={start:performance.now(),heading,results,actions,stars,reward:stars*10+bonusCoins,rung:0}
 }else panel(heading,results,actions)
}
function ad(){
 let n=5
 panel(T('模拟奖励广告','Simulated rewarded ad'),'<p>'+T('试玩演示，无真实广告。倒计时结束后球链后退。','Demo only. The chain will rewind.')+'</p><h1 id="timer">5</h1>',[[T('取消','Cancel'),()=>{clearInterval(timer);finish(false)}]])
 let timer=setInterval(()=>{if(document.hidden)return;$('timer').textContent=--n;if(n<=0){clearInterval(timer);used=true;mode='play';shots=[];for(let k=0;k<=(dual()?1:0);k++){selectLane(k);if(balls.length){let r=clamp(balls.at(-1).s-L+13,0,balls.at(-1).s);balls.forEach(b=>b.s-=r)}}selectLane(0);slow=5;saveRun();closePanel()}},1000)
}
let padDrag=null
function padLabel(){
 const text=padDrag?.cancel?T('松开取消','Release to cancel'):padDrag?T('松开发射 · 上滑取消','Release to fire · Slide up to cancel'):T('‹  滑动瞄准  ›','‹  Slide to aim  ›')
 const node=$('aimPad').firstElementChild
 if(node.textContent!==text)node.textContent=text
}
function cancelPad(){
 padDrag=null
 $('aimPad').classList.remove('aiming','cancel')
 $('aimPad').style.removeProperty('--cursor')
}
function setupAimPad(){
 const pad=$('aimPad')
 function move(e){
  if(!padDrag||e.pointerId!==padDrag.id)return
  const r=pad.getBoundingClientRect()
  padDrag.cancel=e.clientY<r.top-14||e.clientY>r.bottom+25
  pad.classList.toggle('cancel',padDrag.cancel)
  const delta=e.clientX-padDrag.x
  padDrag.moved ||= Math.abs(delta)>3
  angle=padDrag.base+delta*TAU/Math.max(135,r.width*.86)*opt.sensitivity/100
  pad.style.setProperty('--cursor',clamp(e.clientX-r.left,6,r.width-6)+'px')
  padLabel()
 }
 pad.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag||modal||mode!=='play')return
  unlock();pad.setPointerCapture(e.pointerId)
  padDrag={id:e.pointerId,x:e.clientX,base:angle}
  pad.classList.add('aiming');move(e)
 }
 pad.onpointermove=move
 pad.onpointerup=e=>{
  if(!padDrag||e.pointerId!==padDrag.id)return
  move(e)
  if(padDrag.moved&&!padDrag.cancel&&!modal&&mode==='play')shoot()
  cancelPad()
 }
 pad.onlostpointercapture=pad.onpointercancel=e=>{if(padDrag?.id===e.pointerId)cancelPad()}
}
let barrel; function setup(){
 scene=this;ctx=this.game.context;initRuns();setupMenu();reset()
 $('resume').onclick=resumeRun
 $('swap').onclick=()=>{unlock();swap()}
 window.addEventListener('pagehide',saveRun)
 $('vault').onclick=collection;$('choose').onclick=choose;$('mode').onclick=variations
 for(const id of ['vault','achieve','daily','leaders','workshop']){
  const label=$(id);label.parentElement.onclick=label.onclick;label.onclick=null
 }
 const el=this.game.canvas
 function aim(e){
 let r=el.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width-X,y=(e.clientY-r.top)*H/r.height-Y
 if(hypot(x,y)<57)return false
 let a=Math.atan2(y,x)
 if(e.pointerType==='touch'&&drag!=null){
 let delta=a-drag.a;angle=drag.base+Math.atan2(sin(delta),cos(delta))*opt.sensitivity/100
 }else angle=a
 return true
 }
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{
 if(editor){dragNode(e,true);return}
 if(home)return
 if(celebration){endVictory();return}
 if(modal||padDrag||!e.isPrimary)return
 unlock()
 if(e.button===2||!aim(e)){swap();return}
 if(e.pointerType==='mouse'||opt.tap)shoot()
 else{el.setPointerCapture(e.pointerId);drag={a:angle,base:angle}}
 }
 el.onpointermove=e=>{if(editor)return dragNode(e,false);if(!home&&!modal&&mode!=='end'&&e.isPrimary&&(drag||e.pointerType==='mouse'))aim(e)}
 el.onpointerup=e=>{if(editor){editor.held=-1;return}if(drag&&e.isPrimary){
  const rect=el.getBoundingClientRect()
  if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom&&aim(e))shoot()
  drag=null
 }}
 el.onpointercancel=()=>{if(editor)editor.held=-1;drag=null}
 $('pause').onclick=pause;$('start').onclick=()=>{
  if(refreshDaily())return
  if(!checkpoint){begin();return}
  panel(T('开始新的一局？','Start a new game?'),'<p>'+T('仅覆盖「'+modes()[variant]+'」第 '+(checkpoint.level+1)+' 关的局内存档。','This replaces only the '+modes()[variant]+' save on level '+(checkpoint.level+1)+'.')+'</p>',[[T('继续存档','Resume'),resumeRun],[T('开始新局','New game'),restartRun],[T('返回','Back'),closePanel]])
 };$('gear').onclick=settings
 $('audio').onclick=()=>{unlock();opt.mute=!opt.mute;if(opt.mute)stopCalls();save();hud()}
 window.onkeydown=e=>{
 if(editor){if(e.key==='Escape')leaveWorkshop();return}
 if(celebration){if(['Enter','Escape','Space'].includes(e.code)){e.preventDefault();endVictory()}return}
 if(e.key==='Escape'){if(modal&&mode!=='end')closePanel();else pause()}
 if(e.code==='Space'&&!modal&&!home){e.preventDefault();if(!e.repeat)swap()}
 }
 window.onresize=()=>{const selected=$('journey')?.dataset.selected;cancelPad();if(mode==='play'&&!modal&&portrait!==(innerHeight>innerWidth))pause();layout();if(selected!=null&&modal)showMap(realm(+selected),+selected)}
 document.onvisibilitychange=()=>{if(document.hidden&&mode==='play')pause()}
 this.game.events.on('postrender',()=>{
 if($('box').hidden){$('box').hidden=false;$('loading').hidden=true}
 if(celebration&&performance.now()-celebration.start>=1050)endVictory()
 assess(this.game.loop.rawDelta)
 let dt=modal?0:Math.min(.09,this.game.loop.rawDelta/1000)
 if(celebration&&performance.now()-celebration.start<360||slowmo>0){slowmo=Math.max(0,slowmo-dt);dt*=.48}
 time+=dt;shake=Math.max(0,shake-32*dt);kick=Math.max(0,kick-8*dt);noticeTime-=dt
 if(mode==='play'&&!modal){if(elapsed>=saveAt)saveRun();music();for(let left=dt;left>0&&mode==='play';left-=1/150)step(Math.min(1/150,left))}
 if(modal&&frozen)ctx.drawImage(frozen,0,0)
 else {
 draw(dt)
 if(modal){
 frozen=document.createElement('canvas');frozen.width=W;frozen.height=H
 frozen.getContext('2d').drawImage(ctx.canvas,0,0)
 }
 }
 if(!modal&&time>(this.nextHUD||0)){hud();this.nextHUD=time+.1}
 })
}
loadWorlds().then(()=>new Phaser.Game({type:Phaser.CANVAS,parent:'stage',width:1200,height:800,banner:false,fps:{target:60,smoothStep:true},audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},scene:{create:setup}})).catch(()=>{
 $('loading').innerHTML='<strong>场景加载失败</strong><button>重新加载</button>'
 $('loading').querySelector('button').onclick=()=>location.reload()
})
