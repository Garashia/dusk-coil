'use strict';
function showBest(n){
 const c=surface(77,25,$('bestNum'));
 label(c,'HI SCORE',0,1,gold,1,false,1,3);label(c,String(n).padStart(6,'0'),0,11,white,2,false,1,2);
}
const game=$('game'),screenEl=$('screen'),panel=$('panel');
const memory={
 read(key,fallback){try{let val=localStorage.getItem('duskcoil:'+key);return val===null?fallback:JSON.parse(val)}catch{return fallback}},
 write(key,v){try{localStorage.setItem('duskcoil:'+key,JSON.stringify(v))}catch{}}
};
let best=Number(memory.read('score',0))||0,muted=!!memory.read('muted',false),
 quiet=!!memory.read('quiet',matchMedia('(prefers-reduced-motion: reduce)').matches);
$('motion').checked=quiet;
$('motion').onchange=()=>{quiet=$('motion').checked;dirty=true;memory.write('quiet',quiet)};
let audio,master,beat=0,nextNote=0;
function unlock(){
 if(muted||!window.AudioContext)return;
 try{
  if(!audio){audio=new AudioContext();master=audio.createGain();master.gain.value=.21;master.connect(audio.destination)}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function tone(from,to,duration,level,type='square',later=0){
 if(!master||muted||document.hidden)return;
 const t=audio.currentTime+later,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.01);
}
function chord(win=true){
 (win?[392,493.88,587.33,783.99]:[329.63,293.66,220,164.81]).forEach((n,i)=>tone(n,n,.26,.25,'square',i*.095));
}
function music(dt){
 nextNote-=dt;if(nextNote>0)return;nextNote+=.142;
 let root=[110,130.813,98,87.307][(beat>>4)%4];
 if(beat%2===0)tone(root*(beat%8===6?2:1),root,.2,.27,'triangle');
 if(beat%4===0)tone(130,35,.115,.44,'sine');
 const p=[0,7,12,15,19,12,7,10,0,7,12,19,22,19,15,7][beat%16];
 let f=root*2*2**(p/12);
 if(beat%3!==2)tone(f,f,.135,.06,'square');
 beat++;
}
function setSound(){
 icon($('audio').firstElementChild,muted?'mute':'sound');
 $('audio').setAttribute('aria-pressed',String(!muted));
 $('audio').title=muted?'サウンドをオン':'サウンドをオフ';
 if(master)master.gain.value=muted?0:.21;
}
$('audio').onclick=()=>{muted=!muted;memory.write('muted',muted);unlock();setSound();tone(660,880,.13,.2)};
setSound();
const canFull=document.fullscreenEnabled&&game.requestFullscreen;
$('full').hidden=!canFull;
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await game.requestFullscreen()}
 catch{$('full').hidden=true}
};
document.addEventListener('fullscreenchange',()=>{
 const on=!!document.fullscreenElement;
 icon($('full').firstElementChild,on?'shrink':'expand');
 $('full').setAttribute('aria-label',on?'全画面を解除':'全画面にする');
});
const pad=(s,n=2)=>String(s).padStart(n,'0');
let mode='title',returnTo='title',clock=0,elapsed=0,stage=0,score=0,oldBest=0,life=4,inv=0,charge=1,
 pulseTime=0,shake=0,streak=0,comboTime=0,deadCount=0,formation=0,delay=0,between=0,fire=0,stageTime=0,
 banner='',bannerTime=0,allClear=false,lastInput=0,touch=matchMedia('(pointer: coarse)').matches;
let waves=[],shots=[],rays=[],particles=[],bubbles=[],drag=null,keys=new Set(),seed=0;
let player={x:.5,y:.65,ax:.5,ay:.43,tx:.5,ty:.43};
const aimTop=.175,aimBottom=.663,aimLeft=.075,aimRight=.925;
const levelSizes=[[7,8,9],[8,9,8],[9,9,10,8],[10,11,10,11],[9,11,18]];
function hud(){
 const c=surface(89,36,$('points'));
 label(c,'SCORE',0,0,gold,1,false,1,2);
 label(c,pad(score,6),0,10,white,2,false,1,2);
 for(let i=0;i<4;i++){
  stamp(c,['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],{x:i<life?'#ff6679':'#654374'},i*11,28);
  if(i<life)box(c,i*11+1,29,2,1,white);
 }
 if(streak>=2)label(c,'×'+streak,50,28,mint,1,false,1);
 const v=surface(66,24,$('wave'));
 label(v,'WAVE '+pad(stage+1),33,0,white,1,true,1,2);
 for(let i=0;i<5;i++)box(v,1+i*13,12,10,3,i<=stage?gold:'#664469');
 $('hud').setAttribute('aria-label','スコア '+score+' ライフ '+life+' ウェーブ '+(stage+1));
}
function controlUI(){
 dirty=true;
 game.dataset.mode=mode;
 const home=mode==='title'||mode==='guide'&&returnTo==='title';
 $('title').hidden=$('best').hidden=!home;
 $('hud').hidden=home;
 $('pause').hidden=mode!=='play';
 $('full').hidden=!canFull||!home;
 $('pulse').hidden=mode!=='play';
 $('hint').hidden=true;
 if(home)showBest(best);
}
function display(which){
 const guide=which==='guide',paused=which==='paused',end=which==='end';
 if(guide)returnTo=mode;
 mode=which;resetInput();controlUI();
 $('heading').textContent=guide?'遊び方':paused?'一時停止':allClear?'全ウェーブクリア！':'ゲームオーバー';
 $('result').hidden=!end;$('guide').hidden=!guide;
 $('more').hidden=!paused;
 $('back').hidden=guide&&returnTo==='paused';
 $('accept').textContent=guide?(returnTo==='paused'?'戻る':'ゲームスタート'):paused?'再開':'もう一度';
 if(end){
  let c=surface(76,16,$('total'));label(c,pad(score,6),38,1,white,2,true,1,2);
  $('record').textContent=score>oldBest?'NEW HI SCORE':'SCORE';
  $('report').textContent='WAVE '+pad(stage+1)+' ／ 撃破 '+deadCount+' 体';
 }
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('accept').focus({preventScroll:true});
}
function closePanel(){if(panel.open)panel.close()}
function title(){
 closePanel();mode='title';resetInput();resizeScene();controlUI();
}
function pause(){if(mode==='play')display('paused')}
function resume(){
 closePanel();mode='play';inv=Math.max(inv,.85);controlUI();unlock();last=performance.now();
}
$('pause').onclick=pause;
$('help').onclick=$('more').onclick=()=>display('guide');
$('back').onclick=title;
$('start').onclick=start;
$('accept').onclick=()=>{
 if(mode==='paused')resume();
 else if(mode==='guide'&&returnTo==='paused')display('paused');
 else start();
};
function escape(){
 if(mode==='play')pause();
 else if(mode==='paused')resume();
 else if(mode==='guide'&&returnTo==='paused')display('paused');
 else title();
}
panel.oncancel=e=>{e.preventDefault();escape()};
function resetInput(){drag=null;keys.clear()}
function move(x,y){
 player.tx=clamp(x,aimLeft,aimRight);player.ty=clamp(y,aimTop,aimBottom);lastInput=elapsed;
}
screenEl.onpointerdown=e=>{
 if(mode!=='play'||drag!==null)return;
 touch=e.pointerType!=='mouse';
 screenEl.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(!touch)move(e.clientX/innerWidth,e.clientY/innerHeight);
};
screenEl.onpointermove=e=>{
 if(mode!=='play')return;
 if(e.pointerType==='mouse'){move(e.clientX/innerWidth,e.clientY/innerHeight);return}
 if(drag?.id!==e.pointerId)return;
 const gain=portrait?1.45:1.24;
 move(player.tx+(e.clientX-drag.x)/innerWidth*gain,player.ty+(e.clientY-drag.y)/innerHeight*gain);
 drag.x=e.clientX;drag.y=e.clientY;
};
screenEl.onpointerup=screenEl.onpointercancel=screenEl.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
const movement=['KeyA','KeyD','KeyS','KeyW','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Escape'&&!panel.open){e.preventDefault();if(!e.repeat)escape();return}
 if(e.code==='KeyP'&&(mode==='play'||mode==='paused')){if(!e.repeat)escape();return}
 if(mode==='title'&&['Enter','Space'].includes(e.code)&&e.target.tagName!=='BUTTON'){
  e.preventDefault();if(!e.repeat)start();return;
 }
 if(mode!=='play')return;
 if(movement.includes(e.code)){e.preventDefault();keys.add(e.code)}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)pulse()}
});
window.onkeyup=e=>keys.delete(e.code);
window.onblur=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(audio)audio.suspend().catch(()=>{})}});
window.addEventListener('resize',()=>{
 if(mode==='play'&&portrait!==(innerWidth<innerHeight))pause();
 resizeScene(mode==='title'||mode==='guide'&&returnTo==='title'?0:stage);
 resetInput();dirty=true;
});
function start(){
 closePanel();unlock();resetInput();mode='play';oldBest=best;
 stage=score=elapsed=deadCount=streak=comboTime=shake=pulseTime=inv=fire=nextNote=beat=lastInput=seed=0;
 life=4;charge=1;allClear=false;pulseUI();
 player={x:.5,y:.65,ax:.5,ay:.43,tx:.5,ty:.43};
 particles=[];bubbles=[];rays=[];controlUI();beginWave();last=performance.now();chord();
}
function message(text,seconds){
 banner=text;bannerTime=seconds;$('status').textContent=text;
}
function beginWave(){
 shots=[];waves=[];formation=0;delay=.48;between=stageTime=0;
 resizeScene(stage);hud();message('WAVE '+pad(stage+1),1.45);
 if(stage===0){
  $('hint').textContent=touch?'ドラッグで移動 ・ 自動ショット':'マウスまたは矢印キーで移動 ・ 自動ショット';
  $('hint').hidden=false;
 }
}
function award(n){
 score+=n;
 if(score>best){best=score;memory.write('score',best)}
 hud();
}
function finish(win){allClear=win;display('end');chord(win)}
// A formation moves in 3D. Each link follows the head's flight with a delay.
// A cut copies the current trajectory into a shorter, independently steering formation.
function spawn(){
 const count=levelSizes[stage][formation],boss=stage===4&&formation===2;
 const id=seed++,side=(id%2?-1:1);
 const chain={
  id,side,boss,age:0,phase:(stage+formation)*1.7,attack:2.8-stage*.19,
  speed:.86+stage*.075+(id%3)*.09,steer:0,turn:0,
  runAt:boss?6:7.25-stage*.58,lock:null,
  links:Array.from({length:count},(_,i)=>({hp:i===0?(boss?36:4+stage):2,flash:0,x:.5,y:.6,d:0,i,live:false}))
 };
 waves.push(chain);formation++;delay=stage<2?5.9:4.85;
 if(boss)message('COIL QUEEN',1.6);
}
function smooth(t){
 const v=clamp(t,0,1);return v*v*(3-2*v);
}
function place(w,n,j){
 const age=w.age-n.i*.188;
 n.live=age>.11;
 if(!n.live)return;
 const a=age*w.speed+w.phase+w.steer;
 const arrive=smooth(age/1.65);
 let z=24+(7.6+1.65*cos(a*1.48)-24)*arrive;
 const scale=W/H;
 let x=(w.side*(portrait?2.65:2.87)*sin(a-.94))*scale;
 let y=1.8+1.1*sin(a*1.66+w.phase)+.25*cos(a*.75);
 let p=project(x,y,z);
 n.x=p[0]/W;n.y=p[1]/H;
 n.z=z;n.slam=false;
 if(w.lock){
  let prog=w.age-w.runAt-j*.075;
  const amt=smooth(prog/1.14)*(1-smooth((prog-1.26)/.87));
  n.x+=(w.lock.x-n.x)*amt;n.y+=(w.lock.y-n.y)*amt;
  n.z+=(2.7-n.z)*amt;
  n.slam=prog>1.05&&prog<1.39;
 }
 n.d=(j===0?(w.boss?.219:.144):.093)*unit*7.1/n.z;
}
function split(w,j){
 const links=w.links.splice(j+1);w.links.pop();
 if(!links.length)return;
 const k=seed++;
 const tail={...w,boss:false,id:k,links,lock:null,runAt:w.age+5+Math.random()*2,
   attack:2.5+Math.random()*1.25,turn:w.turn+(k%2?1.62:-1.62)};
 if(w.lock){tail.lock={...w.lock};tail.runAt=w.runAt+j*.075}
 links[0].hp=2+floor(stage/2);waves.push(tail);
}
function burst(x,y,amt=14,col=gold){
 for(let i=0;i<(quiet?amt*.42:amt);i++){
  let a=Math.random()*pi*2,k=.06+Math.random()*.43;
  particles.push({x,y,vx:cos(a)*k*unit/W,vy:sin(a)*k*unit/H,ttl:.18+Math.random()*.31,color:[white,col,'#ff6450',col][i%4]});
 }
}
function pop(x,y,str,col=gold){bubbles.push({x,y,str,col,ttl:.74})}
function strike(w,j,dmg){
 let n=w.links[j];if(!n)return;
 n.flash=.064;n.hp-=dmg;
 if(n.hp>0){burst(n.x,n.y,4,mint);tone(410,160,.056,.09);return}
 comboTime=2.6;streak=Math.min(streak+1,9);
 const reward=(j===0?(w.boss?3500:400)+75*(w.links.length-1):200)*streak;
 if(j===0){
  w.links.forEach(v=>{if(v.live)burst(v.x,v.y,7,mint)});
  w.links.length=0;deadCount++;shake=Math.max(shake,.1);tone(173,32,.32,.44,'sawtooth');
 }else{
  const fork=j<w.links.length-1;
  split(w,j);tone(660,1230,.15,.18);
  if(fork)pop(n.x,n.y-.04,'SPLIT!',mint);
 }
 burst(n.x,n.y);pop(n.x,n.y+.025,'+'+reward);award(reward);
}
function pulse(){
 if(mode!=='play'||charge<1)return;
 charge=0;pulseTime=.62;inv=Math.max(inv,1.2);tone(170,1150,.5,.3,'triangle');
 shots.forEach(s=>burst(s.x,s.y,6,mint));shots=[];
 for(const w of waves)if(w.links[0]?.live)strike(w,0,3);
 pulseUI();
}
$('pulse').onclick=pulse;
let chargeLabel='';
function pulseUI(){
 const b=$('pulse'),ready=charge>=1;
 b.disabled=!ready;b.style.setProperty('--charge',(charge*100).toFixed(1)+'%');
 const next=ready?'パルス':Math.ceil(12*(1-charge))+'秒';
 if(next!==chargeLabel){chargeLabel=next;b.lastElementChild.textContent=next}
}
function hurt(){
 if(inv>0||life<=0)return;
 life--;shake=.21;inv=2.1;streak=0;comboTime=0;
 burst(player.x,player.y,26,'#ff4e38');tone(252,42,.32,.6,'sawtooth');hud();
 if(!life)finish(false);
}
function range(x,y,a,b){return Math.hypot((x-a)*W,(y-b)*H)}
function enemyShot(w,n){
 if(shots.length>16)return;
 const x=player.x,y=Math.max(n.y+.12,player.y),d=Math.max(.4,Math.hypot((x-n.x)*W/unit,(y-n.y)*H/unit)/(.26+.023*stage));
 for(let i=w.boss?-1:0;i<=(w.boss?1:0);i++){
  shots.push({x:n.x,y:n.y,vx:(x-n.x)/d+i*.12*unit/W,vy:(y-n.y)/d,life:0});
 }
 tone(520,110,.14,.093,'triangle');
}
function targets(){
 let bestHit=null,min=Infinity;
 for(let w of waves)for(let j=0;j<w.links.length;j++){
  let n=w.links[j];if(!n.live)continue;
  let radius=(n.d*(j===0?.39:.4)+unit*(touch?.045:.032));
  let d=range(n.x,n.y,player.ax,player.ay)/radius;
  if(d<=1&&d<min){bestHit={w,n,j};min=d}
 }
 return bestHit;
}
function step(dt){
 elapsed+=dt;stageTime+=dt;music(dt);
 inv=Math.max(0,inv-dt);shake=Math.max(0,shake-dt);
 pulseTime=Math.max(0,pulseTime-dt);bannerTime-=dt;comboTime-=dt;
 if(comboTime<=0&&streak){streak=0;hud()}
 if(elapsed>6||lastInput>0)$('hint').hidden=true;
 charge=Math.min(1,charge+dt/12);pulseUI();
 const p=player;
 let dx=(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft'));
 let dy=(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'));
 if(dx||dy)move(p.tx+dx*dt*.71,p.ty+dy*dt*.67);
 const f=1-Math.exp(-dt*19);
 const overButton=p.x>.955-80/innerWidth&&p.y>.94-80/innerHeight;
 if(overButton!==$('pulse').classList.contains('ghost'))$('pulse').classList.toggle('ghost',overButton);
 p.ax+=(p.tx-p.ax)*f;p.ay+=(p.ty-p.ay)*f;
 p.x+=((p.ax-.5)*.95+.5-p.x)*f;p.y+=(p.ay+.186-p.y)*f;
 if(between>0){
  between-=dt;
  if(between<=0){
   if(stage===4){finish(true);return}
   life=Math.min(4,life+1);stage++;beginWave();
  }
 }else{
  delay-=dt;
  if(formation<levelSizes[stage].length&&delay<=0&&waves.length<5)spawn();
 }
 for(let w of waves){
  w.age+=dt;
  w.steer+=(w.turn-w.steer)*dt*1.35;
  if(w.age>=w.runAt-1&&!w.lock){
   w.lock={x:p.x,y:p.y};tone(330,440,.27,.19);
  }
  if(w.age>w.runAt+2.16+w.links.length*.075){w.lock=null;w.runAt=w.age+6.5-stage*.55}
  for(let j=0;j<w.links.length;j++){
   const n=w.links[j];n.flash-=dt;place(w,n,j);
   if(n.slam&&range(n.x,n.y,p.x,p.y)<n.d*.26+unit*.031){hurt();if(mode!=='play')return}
  }
  const n=w.links[0];
  w.attack-=dt;
  if(w.attack<=0&&n?.live&&!w.lock&&n.y<p.y-.09){
   enemyShot(w,n);w.attack=(w.boss?1:2.75-stage*.26)+Math.random()*.45;
  }
 }
 for(let s of shots){
  s.life+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(range(s.x,s.y,p.x,p.y)<unit*.046&&s.life>.13){s.dead=true;hurt();if(mode!=='play')return}
 }
 shots=shots.filter(s=>!s.dead&&s.life<5&&s.y<=1.1&&s.x>-.05&&s.x<1.05);
 fire-=dt;
 if(fire<=0&&between<=0){
  fire+=.135;
  const hit=targets();
  rays.push({x:p.x,y:p.y,a:hit?hit.n.x:p.ax,b:hit?hit.n.y:p.ay,ttl:.105});
  if(hit)strike(hit.w,hit.j,1);else tone(800,480,.055,.035,'triangle');
 }else if(between>0)fire=0;
 waves=waves.filter(w=>w.links.length);
 if(!waves.length&&between<=0){
  if(formation<levelSizes[stage].length)delay=Math.min(delay,.78);
  else {
   shots=[];between=2.1;award(500*life);message('WAVE CLEAR',1.9);chord();
  }
 }
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.52*dt;p.ttl-=dt}
 for(const b of bubbles){b.ttl-=dt;b.y-=dt*.096}
 rays=rays.filter(s=>(s.ttl-=dt)>0);particles=particles.filter(v=>v.ttl>0);bubbles=bubbles.filter(v=>v.ttl>0);
}
function outlined(c,str,x,y,color,k=1,w=0){
 for(let a of [-1,0,1])for(let b of [-1,0,1])if(a||b)label(c,str,x+a,y+b,ink,k,true,w);
 label(c,str,x,y,color,k,true,w);
}
function ring(c,x,y,r,col,dots=false){
 const steps=Math.min(300,Math.ceil(r*7));
 for(let i=0;i<steps;i++){
  if(dots&&i%8>=5)continue;
  const a=i/steps*pi*2;box(c,x+cos(a)*r,y+sin(a)*r,1,1,col);
 }
}
function playfield(c){
 let p=player,x=p.x*W,y=p.y*H,u=unit,sz=u*.151;
 c.save();
 if(!quiet&&shake>0)c.translate(round(sin(elapsed*200)*shake*11),round(cos(elapsed*160)*shake*11));
 landscape(c,elapsed*(quiet?.18:1.5),quiet?0:(.5-p.x)*u*.086,quiet);
 // Separate the field of play from the sky and keep shots legible.
 box(c,0,0,W,H,'#200e391e');
 for(const w of waves){
  if(w.lock&&w.age<w.runAt+1.25){
   const lx=w.lock.x*W,ly=w.lock.y*H;
   ring(c,lx,ly,u*.117,'#fa2156');ring(c,lx,ly,u*(.06+clamp(w.runAt+1.17-w.age,0,2.17)*.05),white,true);
   outlined(c,'!',lx,ly-6,'#ff6256',2,1);
  }
 }
 let list=[];
 for(const w of waves)w.links.forEach((n,j)=>{if(n.live)list.push({n,j,w})});
 // The dark cable keeps the segments visually connected during dives and on wide screens.
 for(const {n,j,w} of list){
  if(!j)continue;
  const prev=w.links[j-1],a=n.x*W,b=n.y*H,x=prev.x*W,y=prev.y*H;
  const size=clamp(round(n.d*.18),2,9);
  dotLine(c,a-size/2,b-size/2,x-size/2,y-size/2,ink,size);
  dotLine(c,a-1,b-1,x-1,y-1,w.boss?gold:'#54cabd',Math.max(1,size-3));
 }
 list.sort((a,b)=>(b.j>0)-(a.j>0)||b.n.z-a.n.z||b.j-a.j);
 for(const {n,j,w} of list){
  let x=n.x*W,y=n.y*H;
  c.save();c.translate(round(x),round(y));
  if(j===0&&w.side*cos(w.speed*(w.age-n.i*.188)+w.phase+w.steer-.94)>0)c.scale(-1,1);
  const skin=colorsets[stage];
  draw(c,j?skin.orb:w.boss?sprites.queen:skin.head,0,0,n.d);
  if(n.flash>0)spark(c,0,0,round(u*.022),white);
  c.restore();
  if(!j&&w.boss){
   const len=Math.max(20,n.d*.8),yt=y-n.d*.42;
   box(c,x-len/2-1,yt-1,len+2,5,ink);box(c,x-len/2,yt,len*n.hp/36,3,'#ff4a60');
  }
 }
 for(const s of rays){
  const k=1-s.ttl/.105;
  for(let sign of [-1,1]){
   const ax=s.x*W+sign*u*.049,ay=s.y*H-u*.011,ex=s.a*W,ey=s.b*H;
   let dx=ex-ax,dy=ey-ay;
   const j=clamp(k-.18,0,1),v=Math.min(1,k+.46);
   dotLine(c,ax+dx*j-1,ay+dy*j,ax+dx*v-1,ay+dy*v,'#0789be',3);
   dotLine(c,ax+dx*j,ay+dy*j,ax+dx*v,ay+dy*v,mint,2);
   dotLine(c,ax+dx*j,ay+dy*j,ax+dx*v,ay+dy*v,white);
  }
 }
 for(const v of particles)box(c,v.x*W,v.y*H,round(v.ttl*5)+1,round(v.ttl*5)+1,v.color);
 for(const s of shots){
  const xx=s.x*W,yy=s.y*H,r=round(u*.024);
  dotLine(c,xx-s.vx*W*.078,yy-s.vy*H*.078,xx,yy,'#ed214e',3);
  ellipse(c,xx,yy,r+1,r+1,ink);ellipse(c,xx,yy,r,r,'#ff124b');
  ellipse(c,xx,yy,r*.68,r*.68,'#ff8845');ellipse(c,xx,yy,r*.4,r*.4,white);
 }
 if(pulseTime>0){
  let r=(.62-pulseTime)*Math.max(W,H)*2.25;
  for(let k=0;k<3;k++)if(r>k*4)ring(c,x,y,r-k*4,k===1?white:mint);
 }
 c.save();c.translate(round(x),round(y));c.rotate(clamp((p.ax-p.x)*1.58,-.38,.38));
 if(inv>0){
  ring(c,0,0,sz*.57,inv>.35?mint:gold,true);
  if(!quiet&&floor(elapsed*10)%2)c.globalAlpha=.66;
 }
 for(let i of [-1,1]){
  const ex=sz*.143*i,ey=sz*.24,L=sz*(.28+sin(elapsed*29+i)*.06);
  for(let k=1;k>0;k-=.32)poly(c,k>.8?'#ff4143':k>.4?gold:white,ex-sz*.056*k,ey,ex,ey+L*k,ex+sz*.056*k,ey);
 }
 draw(c,sprites.pilot,0,0,sz);c.restore();
 // Reticle follows the firing solution, not the sprite's feet.
 const ax=p.ax*W,ay=p.ay*H,r=round(.048*u),target=targets();
 for(const a of [-1,1])for(const b of [-1,1]){
  const tx=ax+a*r,ty=ay+b*r;
  for(let j=0;j<2;j++){
   const color=j?(target?'#fbff61':white):ink;
   box(c,tx-(a>0?r*.48:0)+j-1,ty+j-1,r*.48+3-j*2,4-j*2,color);
   box(c,tx+j-1,ty-(b>0?r*.48:0)+j-1,4-j*2,r*.48+3-j*2,color);
  }
 }
 box(c,ax-1,ay-1,4,4,ink);box(c,ax,ay,2,2,target?gold:mint);
 for(let b of bubbles)outlined(c,b.str,clamp(b.x*W,24,W-24),b.y*H,b.col,1,1);
 if(bannerTime>0){
  let k=clamp(floor(u/103),2,4);
  outlined(c,banner,W/2,H*.238,gold,k,1);
 }
 if(inv>1.8&&!quiet){c.strokeStyle='#ff324699';c.lineWidth=6;c.strokeRect(0,0,W,H)}
 c.restore();
}
let last=performance.now(),lastDraw=0,dirty=true;
function frame(now){
 const dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now;
 clock+=dt;
 if(mode==='play'){
  let t=dt;
  while(t>.00001&&mode==='play'){step(Math.min(t,1/60));t-=1/60}
  playfield(scene);
 }else if(mode==='title'){
  if(dirty||!quiet&&now-lastDraw>1000/30){
   dirty=false;
   lastDraw=now;
   landscape(scene,quiet?0:clock*.28,0,quiet);splash(scene,clock,quiet);
  }
 }else if(dirty){
  dirty=false;
  if(mode==='guide'&&returnTo==='title'){
   landscape(scene,0,0,true);splash(scene,0,true);
  }else playfield(scene);
 }
 requestAnimationFrame(frame);
}
title();requestAnimationFrame(frame);
