'use strict'
// A linked group carries its own totals across lane changes, interruptions and save/restore.
let heatSpan=8,heatExtra=0,heatBank=0,heatRecap=0,heatUntil=0,linkStats=null,goldBarrel
function restoreHeat(data){
 heatSpan=clamp(+data.heatSpan||Math.max(8,fever),8,15)
 heatExtra=validNumber(data.heatExtra)?data.heatExtra:0
 heatBank=validNumber(data.heatBank)?data.heatBank:heatExtra
 heatRecap=heatUntil=0;linkStats=null
}
function addHeat(bonus,depth){
 if(depth>1&&heatSpan<15){
  const gift=Math.min(.5,15-heatSpan)
  heatSpan+=gift;fever+=gift
 }
 heatExtra+=bonus;heatBank+=bonus
 return bonus*2
}
function endHeat(){
 heatRecap=heatExtra;heatUntil=elapsed+2.3
 heatExtra=0;heatSpan=8
}
function updateCounters(){
 let text=''
 if(linkStats&&elapsed<linkStats.until){
  text='×'+linkStats.depth+'  ·  '+linkStats.count+T(' 颗',' balls')+'  ·  +'+linkStats.points
 }else if(streak>1)text=T('连续消除 ','Streak ')+streak+T('　下次 +','  Next +')+Math.min(50,streak*5)
 $('streak').hidden=mode!=='play'||!text
 $('streak').textContent=text
 $('heatFill').style.width=(fever?100*fever/heatSpan:charge)+'%'
 $('heatText').textContent=fever?'FEVER ×2  '+fever.toFixed(1)+'s':elapsed<heatUntil?T('狂热奖励 +','Bonus +')+heatRecap:'FEVER  '+Math.floor(charge)+'%'
}
function goldenGun(){
 if(!goldBarrel){
  goldBarrel=document.createElement('canvas');goldBarrel.width=barrel.width;goldBarrel.height=barrel.height
  const g=goldBarrel.getContext('2d')
  g.filter='grayscale(1) sepia(1) saturate(2.6) brightness(1.22)'
  g.drawImage(barrel,0,0)
 }
 return goldBarrel
}
function goldTrack(c){
 if(!fever)return
 c.save()
 c.lineWidth=2.7;c.strokeStyle='#ffdf68';c.lineCap='round'
 const moving=!reduced()
 c.globalAlpha=moving?.67:.4
 c.setLineDash([35,12,5,12]);c.lineDashOffset=moving?-time*105:0
 for(const side of [-1,1]){
  c.beginPath()
  for(let i=0;i<path.length-2;i+=8){
   const p=path[i],q=path[i+2],dx=q.x-p.x,dy=q.y-p.y,len=hypot(dx,dy)
   if(!len||len>12||i>0&&hypot(p.x-path[i-8].x,p.y-path[i-8].y)>20){c.moveTo(p.x,p.y);continue}
   c.lineTo(p.x-side*dy*28/len,p.y+side*dx*28/len)
  }
  c.stroke()
 }
 c.restore()
}
function heatTrail(c,s){
 if(!fever||reduced())return
 c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.dy,s.dx))
 let g=c.createLinearGradient(-124,0,-8,0);g.addColorStop(0,'#ffba1c00');g.addColorStop(1,'#ffef96ef')
 c.fillStyle=g;c.beginPath();c.moveTo(-124,0);c.lineTo(-7,-17);c.lineTo(-7,17);c.fill()
 for(let j=1;j<6;j++)disc(c,-19*j,13*sin(j*3+time*21),3-j*.36,'#fff5af')
 c.restore()
}
const gemNames=[['水晶宝石','Prism'],['星空琉璃','Starlight'],['熔岩晶核','Magma'],['极地冰晶','Frost'],['糖果软糖','Candy'],['宇宙星球','Planet'],['东方玉石','Jade'],['赛博能量','Cyber']]
function gemBase(c,id,orb){
 const color=colors[id],rim=dark[id]
 c.save()
 disc(c,1,6,54,'#190a07a0')
 const g=c.createRadialGradient(-9,-17,3,0,0,52)
 for(const [u,col] of [[0,'#ffffff'],[.22,color],[.58,color],[.83,rim],[.95,color],[1,rim]])g.addColorStop(u,col)
 disc(c,0,0,51,g);c.clip()
 const bounce=c.createRadialGradient(8,39,2,8,39,45)
 bounce.addColorStop(0,'#fffffff2');bounce.addColorStop(.4,color+'aa');bounce.addColorStop(1,color+'00')
 disc(c,0,22,49,bounce)
 c.save();c.rotate(-.38)
 c.strokeStyle='#ffffffe0';c.lineWidth=2.3
 if(orb===3||orb===6){
  const sides=orb===3?8:6
  for(let j=0;j<sides;j++){
   c.rotate(TAU/sides)
   c.beginPath();c.moveTo(0,-47);c.lineTo(24,-14);c.lineTo(0,0);c.lineTo(-12,-21);c.closePath()
   c.fillStyle=j%2?'#f5ffff54':rim+'59';c.fill()
   if(orb===6){c.beginPath();c.moveTo(0,0);c.lineTo(0,-40);c.moveTo(-9,-28);c.lineTo(0,-20);c.lineTo(9,-28);c.stroke()}
  }
 }else if(orb===4){
  disc(c,0,0,36,rim+'77')
  for(let j=0;j<22;j++)disc(c,35*sin(j*13),31*cos(j*8),j%5?1.7:3.6,'#fffee6')
  c.fillStyle='white';c.font='bold 44px serif';c.fillText('✦',-18,15)
 }else if(orb===5){
  c.strokeStyle='#ffdd70';c.lineWidth=4
  for(let j=0;j<5;j++){
   c.rotate(TAU/5);c.beginPath();c.moveTo(-10,4);c.lineTo(-1,-15);c.lineTo(12,-21);c.lineTo(6,-48);c.stroke()
  }
 }else if(orb===7){
  for(let j=0;j<6;j++){c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(15,-32,48,-33);c.lineTo(43,-14);c.quadraticCurveTo(24,-23,0,0);c.fillStyle='#fff9ea99';c.fill()}
 }else if(orb===8){
  c.lineWidth=6;c.beginPath();c.ellipse(0,0,53,13,0,0,PI);c.stroke()
  for(let j=0;j<4;j++)disc(c,j*19-28,-12+sin(j*6)*8,4+j%2*4,rim+'99')
 }else if(orb===9){
  c.lineWidth=6;c.strokeStyle='#ffffdf88'
  for(let j=0;j<3;j++){c.beginPath();c.arc(0,0,13+j*10,j*2,5+j*2);c.stroke()}
  disc(c,0,0,7,rim)
 }else if(orb===10){
  c.strokeStyle='#cbffff';c.lineWidth=4
  for(let j=0;j<6;j++){c.rotate(PI/3);c.beginPath();c.moveTo(-12,-21);c.lineTo(12,-21);c.lineTo(18,-32);c.stroke();disc(c,18,-32,4,'white')}
 }
 c.restore()
 if(orb<3)highlights(c)
 c.restore()
 c.beginPath();c.arc(0,0,50,0,TAU);c.lineWidth=2.4;c.strokeStyle='#fff9';c.stroke()
}
function highlights(c){
 c.beginPath();c.ellipse(-12,-30,23,10,-.4,0,TAU);c.fillStyle='#ffffffac';c.fill()
 disc(c,-25,-24,6,'#fff');disc(c,13,-35,3.6,'#fff')
 c.beginPath();c.arc(0,0,44,.45,1.85);c.lineWidth=3;c.strokeStyle='#ffffffa3';c.stroke()
}
let glassLayer,lastPull=-1
function glassReflections(){
 if(!glassLayer){
  glassLayer=document.createElement('canvas');glassLayer.width=glassLayer.height=128
  const c=glassLayer.getContext('2d');c.translate(64,62);highlights(c)
 }
 return glassLayer
}
function pullSound(gap){
 if(!ac||opt.mute||!opt.sound||ac.currentTime-lastPull<.14)return
 lastPull=ac.currentTime
 tone(188,clamp(gap*.09,.12,.34),.067,'sine',440)
}
function rune(c,x,y,b){
 if(b.power==null||b.power===9)return
 c.save();c.translate(x,y);c.rotate(reduced()?0:time*1.8)
 c.lineWidth=2;c.strokeStyle='#ffe386'
 for(let i=0;i<4;i++){c.rotate(PI/2);c.beginPath();c.arc(0,0,21,.05,1.06);c.stroke();disc(c,21,0,1.9,'#fff6cb')}
 c.restore()
}

function sizeBurst(p,n,depth){
 if(reduced())return
 if(n>=4)fx.push({...p,ring:true,t:.43,d:.43,col:'#fff3b2',radius:n===4?66:86})
 if(n>=5)sparkle(p.x,p.y,18,true)
 if(n>=6)fx.push({...p,shock:true,t:.49,d:.49,radius:n>=9?184:125})
 if(n>=9||depth>=5)fx.push({...p,stars:true,t:.74,d:.74,super:depth>=5})
}
function popVisual(c,f){
 c.save()
 const u=1-f.t/f.d
 c.translate(f.x,f.y)
 if(f.inflate){
  c.globalAlpha=1-u**4
  marble(0,0,f.id,f.power,1+.22*sin(PI*u*.8))
 }else if(f.shock){
  c.rotate(u*.9);c.globalAlpha=(1-u)**1.3;c.lineWidth=8*(1-u)
  for(let j=0;j<12;j++){
   c.rotate(PI/6);c.beginPath();c.arc(0,0,f.radius*(1-(1-u)**3),0,.51)
   c.strokeStyle=colors[j%6];c.stroke()
  }
 }else{
  c.rotate(u*.48);c.globalAlpha=1-u*u
  const count=f.super?24:15
  for(let j=0;j<count;j++){
   c.rotate(TAU/count);c.save()
   c.translate((f.super?228:165)*(1-(1-u)**3)*(j%2?.69:1),0)
   c.rotate(-u*2);c.scale(1-u*.68,1-u*.68)
   c.fillStyle=j%2?'#fffbd6':'#ffd03a'
   c.beginPath()
   for(let i=0;i<8;i++){let r=i%2?3:13;c.lineTo(r*cos(i*PI/4),r*sin(i*PI/4))}
   c.closePath();c.fill();c.restore()
  }
 }
 c.restore()
}
const callWords=[['不错哦','Nice'],['太棒了','Great'],['真厉害','Amazing'],['精彩绝伦','Excellent'],['不可思议','Incredible'],['太精彩了','Fantastic'],['传奇时刻','Legendary']]
const tier=m=>m>=10?6:m>=8?5:m>=6?4:Math.max(0,m-2)
let voiceTimer,pendingDepth=0,lastWord=-1
function localVoice(){
 const voices=window.speechSynthesis?.getVoices()||[]
 const re=opt.chineseVoice?/^zh(-CN|-Hans|_CN|$)/i:/^en/i
 const list=voices.filter(v=>v.localService&&re.test(v.lang))
 return list.find(v=>/huihui|yaoyao|xiaoxiao|zira|samantha|tingting|meijia|female|晓晓|慧慧|瑶瑶/i.test(v.name))||list[0]
}
function stopCalls(){
 clearTimeout(voiceTimer);pendingDepth=0
 if(window.speechSynthesis?.speaking)speechSynthesis.cancel()
}
function playCall(m,demo=false){
 if(!opt.voice||opt.mute||!opt.sound)return
 const i=tier(m),t=performance.now(),v=localVoice()
 if(!demo&&(modal||document.hidden||t-voiceAt<(lastWord===i?4500:1750)))return
 const text=callWords[i][opt.chineseVoice?0:1]
 if(!v){
  if(!demo)say(text,text)
  return
 }
 if(speechSynthesis.speaking)return
 const u=new SpeechSynthesisUtterance(text)
 u.voice=v;u.lang=v.lang;u.volume=.7*opt.sound/100;u.rate=.96;u.pitch=1
 lastWord=i;voiceAt=t;speechSynthesis.speak(u)
}
function callCombo(m){
 if(!opt.voice||opt.mute||!opt.sound)return
 pendingDepth=Math.max(pendingDepth,m)
 clearTimeout(voiceTimer)
 voiceTimer=setTimeout(()=>{const best=pendingDepth;pendingDepth=0;playCall(best)},280)
}
function voiceSettings(){
 const node=$('voice')
 const row=node.parentElement
 row.innerHTML='<span>'+T('连锁配音','Combo voice')+'</span><select id="voice"><option value="0">'+T('关闭','Off')+'</option><option value="1">中文</option><option value="2">English</option></select><button type="button" id="listen">'+T('试听','Test')+'</button>'
 const picker=$('voice'),test=$('listen'),note=document.createElement('small')
 note.id='voiceStatus';row.after(note)
 picker.value=!opt.voice?'0':opt.chineseVoice?'1':'2'
 function refresh(){
  const voice=localVoice()
  note.textContent=!opt.voice?'':opt.mute||!opt.sound?T('请开启音效','Enable sound'):voice?voice.name:T('本机未提供该语言的离线语音，将显示文字。','No local voice. Captions only.')
  test.disabled=!opt.voice||opt.mute||!opt.sound||!voice
 }
 picker.onchange=()=>{stopCalls();opt.voice=picker.value!=='0';opt.chineseVoice=picker.value==='1';save();refresh()}
 test.onclick=()=>{stopCalls();playCall(3,true)}
 $('sound').addEventListener('input',refresh)
 if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{if(picker.isConnected)refresh()}
 refresh()
}
