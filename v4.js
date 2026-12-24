'use strict'
const realmArt=new Image()
realmArt.src='realms.png'
const chapters=[['秘境探索','Lost Valley'],['深海遗迹','Sunken Realm'],['天空之城','Sky Citadel'],['熔岩神殿','Magma Temple'],['星辰幻境','Astral Kingdom']]
const isDual=j=>[8,18,28,38,42,44,46,48,49].includes(j)
const hasPortal=j=>[2,21,23,24,26,29,41,45,47].includes(j)
const guardian=j=>j%10===9
const realm=j=>Math.floor(j/10)
const extraNames=[['磁铁','Magnet'],['染色','Dye'],['星辰','Starlight'],['沙漏','Hourglass'],['黄金','Treasure'],['守护','Shield'],['精灵','Sprite'],['黑洞','Black hole']]
const extraTips=[
 ['快速吸合所有同色接口','Pull matching ends together'],
 ['将邻近一段染成同色并尝试连消','Paint a nearby run to start a chain'],
 ['随机消除场上最多三组同色球','Clear up to three color groups'],
 ['暂停推进及限时倒计时 5 秒','Pause advance and timer for 5s'],
 ['通关多得 15 金币','15 extra coins on victory'],
 ['抵挡一次进洞并回退','Block one loss at the exit'],
 ['下一发自动瞄准可命中的球组','Guide the next shot to a matching group'],
 ['吞噬半径 6 个球位内的弹珠','Absorb nearby marbles within 6 spaces']]
const additions=[10,13,20,23,30,33,40,43]
const cannonNames=[['黄金神殿','Sun temple'],['翡翠龙纹','Jade dragon'],['星辰魔法','Star magic'],['深海珍珠','Ocean pearl'],['蒸汽机械','Steamworks'],['樱花玉石','Sakura']]
function chapterRule(j){
 const ch=realm(j),f=j%10
 if(ch===0)return details[j]
 if(f===9)return [ch===4?'双轨三阶段 · 移动星门':'三阶段守关 · 移动闸门',ch===4?'Twin lanes · moving gate':'Three phases · moving gate']
 if(f===4)return [[''],['漩涡加速 · 气泡遮挡','Whirlpool & bubbles'],['双门穿越 · 浮岛遮挡','Portal & moving island'],['熔岩潮汐 · 闸门变速','Lava surge & gates'],['双轨交替 · 移动星门','Twin lanes & star gate']][ch]
 if(isDual(j))return ['两秒内交替消除双轨加分','Alternate lanes within two seconds']
 if(hasPortal(j))return ['穿越传送门，注意出口','Watch the portal exit']
 return [[],['蓝色洋流加速 · 留意气泡','Currents & bubbles'],['浮岛移动时绕开阴影','Shoot around floating islands'],['火山喷发时球链加速','Lava surges speed up the chain'],['星门间歇遮挡轨道','Time the star gate']][ch]
}
function expandCampaign(){
 const cn='珊瑚阶梯 潮汐水廊 沉船浅湾 海藻迷宫 回旋海眼 水晶海沟 水母之森 蓝鲸长廊 双潮海峡 海皇之门 云端渡口 悬浮拱门 风车山丘 虹桥回廊 白昼裂隙 星羽花园 飞瀑群岛 夕照长阶 双翼天桥 风暴王座 余烬山口 黑曜石桥 流火深谷 黄金熔炉 烈焰回廊 赤岩矿脉 地火裂谷 龙焰长阶 双生火山 熔岩王冠 星尘小径 月光裂隙 双子星环 暗星边界 双轨彗星 银河折跃 星云回廊 引力深井 极光双塔 永恒星门'.split(' ')
 const en='Coral Steps|Tidal Hall|Shipwreck Bay|Kelp Maze|Whirlpool|Crystal Trench|Jellyfish Garden|Whale Passage|Twin Tides|Ocean Throne|Cloud Harbor|Sky Arch|Windmill Peak|Rainbow Bridge|Daybreak Rift|Feather Garden|Falling Isles|Sunset Stairs|Twin Wings|Storm Throne|Cinder Pass|Obsidian Bridge|Ember Gorge|Gold Forge|Fire Hall|Ruby Mine|Fissure|Dragon Steps|Twin Peaks|Magma Crown|Stardust|Moon Rift|Gemini|Dark Frontier|Twin Comets|Galaxy Fold|Nebula Hall|Gravity Well|Aurora Towers|Eternal Gate'.split('|')
 specialNames.push(...extraNames)
 for(let j=10;j<50;j++){
  const ch=realm(j),f=j%10,twin=isDual(j),boss=f===9
  const base=twin?8:[1,6,4,3,9,5,2,7,1,9][(f+ch*3)%10]
  const nodes=maps[base].map(([x,y],i)=>{
   // Only the original paper level supports an overlapping, pass-through bridge.
   if(base===7&&i===14){x=310;y=510}
   if(base===7&&i===15){x=272;y=403}
   const xx=x+17*sin(i*1.35+j*.71),yy=y+(twin?7:12)*cos(i*1.1+j*.53)
   return [j%2?1200-xx:xx,!twin&&j%4<2?800-yy:yy]
  })
  if((j+ch)%3===0)nodes.reverse()
  maps.push(nodes)
  levels.push([cn[j-10],en[j-10],[0,5,7,6,2][ch],100+ch*10+f*2+(boss?14:f===4?8:0),ch===1&&f<5?5:6,1.00+.065*ch+f*.015+(f===4?.07:0)])
  details.push(chapterRule(j))
 }
}
function paintRealm(c,ch,w,h){
 if(!ch){c.drawImage(valley,0,0,w,h);return}
 const sw=realmArt.width/2,sh=realmArt.height/2
 c.drawImage(realmArt,((ch-1)%2)*sw+2,Math.floor((ch-1)/2)*sh+2,sw-4,sh-4,0,0,w,h)
}
function terrain(c,under=false){
 const ch=realm(level)
 if(under&&ch===1){
  c.save();c.strokeStyle='#69edff';c.lineWidth=7;c.setLineDash([12,15]);c.lineDashOffset=-time*35
  c.beginPath();for(let s=.52*L;s<.77*L;s+=.18){const p=point(s);c.lineTo(p.x,p.y)}c.stroke();c.restore()
 }
 if(under&&ch===3){
  c.save();c.strokeStyle=surging()?'#ff9a35':'#bd4824';c.lineWidth=5;c.globalAlpha=surging()?.87:.34
  c.beginPath();for(let s=0;s<L;s+=.18){const p=point(s);c.lineTo(p.x,p.y)}c.stroke();c.restore()
 }
 if(under)return
 const s=gateS();if(s<0)return
 let p=point(s)
 c.save();c.translate(p.x,p.y)
 if(ch===1){
  disc(c,0,0,47,'#79faff64');c.strokeStyle='#c6ffff';c.lineWidth=3;c.stroke();disc(c,-16,-27,8,'#fffffff0')
 }else if(ch===2){
  disc(c,0,0,44,'#594484');for(let i=0;i<5;i++)disc(c,18*i-36,9*sin(i*2),24,'#ddf5ff')
 }else{
  disc(c,0,0,46,ch===3?'#4c1b15':'#240f51')
  c.rotate(time);for(let i=0;i<8;i++){c.rotate(PI/4);c.fillStyle=ch===3?'#ff8834':'#e99dff';c.fillRect(22,-3,22,6)}
 }
 c.restore()
}
function surging(){return elapsed%7>4.9}
function newGate(){
 const ch=realm(level)
 if(guardian(level))return L*(.5+.23*sin(elapsed*(.36+.08*phase)))
 if(hasPortal(level)&&level%10!==4)return -50
 if(ch===1)return L*(.33+.09*sin(.75*elapsed))
 if(ch===2)return L*(.51+.14*cos(elapsed*.54))
 return elapsed%5.4<2.6?L*(.4+.1*sin(elapsed*.35)):-50
}
function stageSpeed(head){
 let v=guardian(level)?[.9,1.07,1.27][phase-1]:1
 if(realm(level)===1&&head>.52*L&&head<.77*L)v*=level===14?1.62:1.29
 if(realm(level)===3&&surging())v*=level===34?1.56:1.32
 return v
}

function choose(){showMap(realm(level),level)}
function showMap(ch,selected){
 const en=opt.english,first=ch*10
 const stars=progress.stars.slice(first,first+10).reduce((s,n)=>s+n,0)
 const win=progress.best.filter(Boolean).length
 const back=()=>{if(mode==='end')reset();else closePanel()}
 panel(T('冒险地图','Adventure map'),'<div id="journey"><div id="chapters"></div><div id="land"><canvas width="1080" height="490"></canvas><div id="routes"></div></div><div id="peek"></div><div id="totals"></div></div>',[[T('返回','Back'),back]])
 $('totals').textContent=T('本章 ','Chapter ')+'★ '+stars+'/30　 ·　'+T('已通关 ','Cleared ')+win+'/50'
 chapters.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=T(...name);b.className=i===ch?'gold':''
  b.onclick=()=>showMap(i,clamp(progress.open,i*10,i*10+9))
  $('chapters').append(b)
 })
 const cv=$('land').querySelector('canvas'),c=cv.getContext('2d')
 paintRealm(c,ch,1080,490)
 c.fillStyle='#04172555';c.fillRect(0,0,1080,490)
 const nodes=[[.088,.75],[.25,.60],[.40,.79],[.56,.62],[.79,.78],[.91,.43],[.74,.22],[.54,.31],[.345,.18],[.125,.255]]
 for(let i=1;i<10;i++){
  let [x,y]=nodes[i-1],[xx,yy]=nodes[i]
  c.beginPath();c.moveTo(x*1080,y*490)
  c.bezierCurveTo((x*2+xx)*360,y*490,(x+xx*2)*360,yy*490,xx*1080,yy*490)
  c.lineCap='round'
  for(let [w,col] of [[16,'#241707bb'],[10,'#c17a2f'],[5,'#ffe09a']]){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 }
 nodes.forEach(([x,y],i)=>{
  const j=first+i,fog=j>progress.open&&!progress.best[j]
  if(fog){
   const g=c.createRadialGradient(x*1080,y*490,12,x*1080,y*490,170)
   g.addColorStop(0,'#e4f7ffa3');g.addColorStop(1,'#d2e3ff00');disc(c,x*1080,y*490,170,g)
  }
  const b=document.createElement('button'),got=progress.stars[j]
  b.style.left=x*100+'%';b.style.top=y*100+'%'
  b.className=(fog?'mist ':'')+(j===selected?'chosen ':'')+(guardian(j)?'boss ':'')+(j===progress.open?'now':'')
  b.title=(j+1)+' · '+levels[j][+en]
  b.setAttribute('aria-label',b.title)
  b.innerHTML=(j+1)+'<em>'+('★'.repeat(got)+'☆'.repeat(3-got))+'</em>'
  b.onclick=()=>showMap(ch,j)
  $('routes').append(b)
 })
 const secret=10+ch
 if(stars>=3&&!progress.chests.includes(secret)){
  const gem=document.createElement('button')
  gem.id='hiddenGem';gem.title=T('隐藏宝箱 +25','Secret chest +25')
  gem.textContent='✦';gem.style.left=[15,43,64,86,32][ch]+'%'
  gem.style.top=[48,47,82,16,72][ch]+'%'
  gem.onclick=()=>{
   if(progress.chests.includes(secret))return
   progress.chests.push(secret);progress.coins+=25;storeProgress();hud()
   gem.disabled=true;gem.textContent='+25'
  }
  $('land').append(gem)
 }
 const chest=ch*2+(selected%10>=5?1:0),required=ch*10+(chest%2?9:4)
 const box=document.createElement('button')
 box.id='treasure';box.textContent=progress.chests.includes(chest)?T('已领取','Claimed'):progress.best[required]?T('宝箱 +50','Claim +50'):T('宝箱 · ','Chest · ')+(required+1)
 box.disabled=!progress.best[required]||progress.chests.includes(chest)
 box.onclick=()=>{if(!progress.chests.includes(chest)&&progress.best[required]){progress.chests.push(chest);progress.coins+=50;storeProgress();hud();showMap(ch,selected)}}
 $('totals').append(box)
 const v=levels[selected],rating=Math.min(5,1+ch+Number(selected%10>=4))
 const peek=$('peek')
 peek.innerHTML='<canvas width="250" height="156"></canvas><div><b>'+String(selected+1).padStart(2,'0')+' · '+T(v[0],v[1])+'</b><small>'+T(...details[selected])+'</small><small>'+T('难度 ','Difficulty ')+('◆'.repeat(rating))+' · '+v[3]+T(' 颗',' balls')+' · '+v[4]+T(' 色',' colors')+'</small></div>'
 previewTrack(peek.querySelector('canvas'),selected)
 const go=document.createElement('button');go.className='gold';go.id='travel';go.textContent=T('前往','Enter')
 go.onclick=()=>{
  const start=()=>{home=false;enterBoard();if(variant===3)selectMode(0);level=selected;reset()}
  if(mode!=='play')return start()
  panel(T('切换关卡','Change level'),T('开始新局前保留当前存档。','Saved until a new game starts.'),[[T('前往','Enter'),()=>{if(saveRun()){mode='ready';loadRun();start()}else saveAndExit()}],[T('返回','Back'),()=>showMap(ch,selected)]])
 }
 peek.append(go)
 $('journey').dataset.selected=selected
 if(phoneUI&&portrait)scrollMap(ch,selected)
}
function previewTrack(cv,j){
 const c=cv.getContext('2d')
 c.scale(cv.width/1200,cv.height/800)
 c.fillStyle='#10211f';c.fillRect(0,0,1200,800)
 for(let k=0;k<=+isDual(j);k++){
  c.beginPath()
  for(let i=0;i<=300;i++){
   const u=i/300,a=PI+u*TAU*1.35
   let p=j?spline(u,k,maps[j],false):{x:600+(518-260*u)*cos(a),y:404+(284-138*u)*sin(a)}
   c.lineTo(p.x,p.y)
  }
  c.strokeStyle=k?'#7dfaff':'#ffcf6a';c.lineWidth=30;c.stroke()
 }
 disc(c,600,404,72,'#fff9ce')
}
let magnet=0,hourglass=0,shield=false,sprite=false,assisted=false,missColors=0,swapTime=0
function loadExtras(data){
 magnet=clamp(+data.magnet||0,0,2);hourglass=clamp(+data.hourglass||0,0,5)
 shield=data.shield===true;sprite=data.sprite===true;assisted=data.assisted===true;missColors=0;swapTime=0
}
function powerFor(b,i,k){
 const cap=additions.filter(j=>level>=j).length
 if(i>=7&&(i-7)%13===0){
  b.power=11+(cap-1+Math.floor((i-7)/13)+k)%cap
 }else if(b.power==null&&i%17===8)b.power=[4,5,6,7,8,10][(level+k+Math.floor(i/17))%6]
 return b
}
function extraPower(o,h,gone,positions,m){
 const chains=dual()?[balls,other]:[balls]
 const visible=z=>z.s>=0&&!gone.has(z)
 switch(o.power){
 case 11:magnet=2;break
 case 12:{
  const list=chains.find(a=>a.includes(o)),i=list.indexOf(o)
  const runs=[]
  for(const step of [1,-1]){
   const run=[]
   for(let j=i+step;j>=0&&j<list.length&&run.length<4;j+=step){
    const z=list[j]
    if(z.s<0||z.power===9||Math.abs(z.s-list[j-step].s)>1.02)break
    if(visible(z))run.push(z)
    else if(run.length)break
   }
   runs.push(run)
  }
  const run=runs.sort((a,b)=>b.length-a.length)[0]
  for(const z of run){z.c=o.c;z.dye=m+1}
  break
 }
 case 13:{
  const groups=[]
  for(const a of chains){
   let group=[]
   for(const z of a){
    if(!visible(z)||z.power===9){group=[];continue}
    if(!group.length||group.at(-1).c!==z.c||z.s-group.at(-1).s>1.02){group=[];groups.push(group)}
    group.push(z)
   }
  }
  const pool=groups.filter(g=>g.length>=2)
  for(let j=0;j<3&&pool.length;j++){
   const n=variant===3?((day()+j*31+fired)%pool.length):Math.floor(random()*pool.length)
   for(const z of pool.splice(n,1)[0])gone.add(z)
  }
  break
 }
 case 14:hourglass=5;break
 case 15:if(!practice)bonusCoins+=15;break
 case 16:shield=true;break
 case 17:sprite=true;break
 case 18:
  fx.push({swirl:true,x:h.x,y:h.y,t:.64,d:.64})
  for(const [z,p] of positions)if(visible(z)&&hypot(p.x-h.x,p.y-h.y)<=6*D)gone.add(z)
  break
 }
}
function spriteAim(){
 let best=-1,a=angle
 const candidates=[]
 for(let k=0;k<=+dual();k++){
  selectLane(k)
  for(const [j,o] of balls.entries()){
   if(o.s<0||hidden(o.s)||o.power===9||o.c!==cur)continue
   const p=point(o.s)
   const value=o.s/L+((balls[j+1]?.c===cur||balls[j-1]?.c===cur)?3:0)
   candidates.push({k,j,a:Math.atan2(p.y-Y,p.x-X),value})
  }
 }
 selectLane(0)
 for(const z of candidates.sort((a,b)=>b.value-a.value)){
  const dx=cos(z.a),dy=sin(z.a),hit=trace(X+83*dx,Y+83*dy,dx,dy,1400)
  if(hit&&hit.k===z.k&&hit.j===z.j){a=z.a;best=z.value;break}
 }
 if(best>=0){angle=a;sprite=false}
}
function helpfulColor(rolled){
 if(variant===3||practice)return rolled
 const choices=new Set()
 for(const a of [balls,other])for(let i=1;i<a.length;i++){
  let b=a[i],z=a[i-1]
  if(z.s>=0&&b.s-z.s<1.02&&b.c===z.c&&b.power!==9&&z.power!==9)choices.add(b.c)
 }
 if(!choices.size||choices.has(rolled)){missColors=0;return rolled}
 if(++missColors>=(assisted||all().length<=8?1:3)){
  missColors=0
  return Array.from(choices).find(c=>c!==cur)??Array.from(choices)[0]
 }
 return rolled
}

const metal=[['#562403','#eba325','#fff5ad'],['#042824','#18b891','#bbffbd'],['#1c1047','#8752db','#fbe5ff'],['#002f45','#1e96be','#f7ffff'],['#371b12','#b76436','#fcd487'],['#61334a','#f593ad','#ffefd6']]
function customCannon(c,id){
 const [deep,mid,pale]=metal[id]
 c.translate(124,130);c.shadowBlur=0;c.shadowOffsetY=0
 const g=c.createLinearGradient(-65,-50,62,52)
 ;[deep,pale,mid,deep,mid,pale,deep].forEach((v,i)=>g.addColorStop(i/6,v))
 disc(c,0,0,86,deep);disc(c,0,0,82,g);disc(c,0,0,72,deep)
 const num=[12,14,8,12,16,10][id]
 for(let i=0;i<num;i++){
  c.rotate(TAU/num);c.fillStyle=g;c.strokeStyle=pale;c.lineWidth=1.8
  if(id===4){c.fillRect(-7,-90,14,30);disc(c,0,-74,4,pale)}
  else if(id===3){disc(c,0,-67,10,mid);disc(c,-2,-69,6,pale)}
  else if(id===5){c.beginPath();c.ellipse(0,-68,11,23,.34,0,TAU);c.fill();disc(c,-4,-76,4,pale)}
  else{c.beginPath();c.moveTo(-14,-57);c.lineTo(id===1?14:0,id===2?-97:-85);c.lineTo(14,-57);c.lineTo(0,-46);c.closePath();c.fill();c.stroke()}
 }
 disc(c,0,0,58,g);disc(c,0,0,47,deep)
 const pipe=c.createLinearGradient(-29,0,29,0)
 ;[deep,mid,pale,mid,deep].forEach((v,i)=>pipe.addColorStop(i/4,v))
 c.fillStyle=pipe;c.fillRect(-29,-84,58,80)
 for(const y of [-68,-53,-38]){c.fillStyle=pale;c.fillRect(-31,y,62,3)}
 disc(c,0,-81,30,pale);disc(c,0,-81,27,deep)
 disc(c,0,0,33,g);disc(c,0,0,27,deep)
 c.textAlign='center';c.font='bold 34px serif';c.fillStyle=pale;c.fillText(['☀','龍','✦','◉','⚙','❀'][id],0,12)
}
function gearGlow(c){
 c.save()
 c.rotate(reduced()?0:time*.42)
 const ink=skin>=9?metal[skin-9][2]:'#ffe595'
 for(let i=0;i<18;i++){
  c.rotate(TAU/18);c.fillStyle=ink;c.globalAlpha=.8
  c.fillRect(-2,37,4,6)
  if(linkReady){c.fillStyle='#fffab4';disc(c,0,91,3.3,'#ffe359')}
 }
 c.restore()
}
let linkReady=false
function showRounds(c,dx,dy){
 const u=reduced()?0:swapTime/.16
 const side=sin(PI*u)*34,f=cos(PI*u)
 const x=X+dx*14,y=Y+dy*14
 const ax=x+dx*67*f-dy*side,ay=y+dy*67*f+dx*side
 const bx=x-dx*67*f+dy*side,by=y-dy*67*f-dx*side
 if(kick>.46&&!reduced()){
  c.save();c.translate(X+dx*109,Y+dy*109);c.rotate(angle)
  c.globalAlpha=kick*.75
  for(let j=-1;j<=1;j++){c.rotate(j*.33);c.fillStyle='#fff4ad';c.fillRect(0,j*8,32*kick,3)}
  c.restore()
 }
 disc(c,bx,by,25,'#362210');disc(c,bx,by,23,'#ffdf88');disc(c,bx,by,21,'#24120d')
 marble(bx,by,reserve,undefined,.87)
 marble(ax-dx*kick*8,ay-dy*kick*8,cur)
}
function bonusTrail(c,s){
 if(reduced()||fever)return
 c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.dy,s.dx))
 const g=c.createLinearGradient(-76,0,0,0)
 g.addColorStop(0,colors[s.c]+'00');g.addColorStop(1,colors[s.c]+'cd')
 c.fillStyle=g;c.beginPath();c.moveTo(-76,0);c.lineTo(0,13);c.lineTo(0,-13);c.fill()
 c.restore()
}
