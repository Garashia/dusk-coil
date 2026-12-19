'use strict';
// One run has 15 possible seals. Rank never falls during a run.
const rankNames=['D','C','B','A','S','SS'], rankAt=[0,2,5,8,11,14];
const rankColor=['#bbdaff','#5fffc8','#38e1ff','#ffabdf','#ffdb58','#fff4b1'];
const par=[11,10,16,19,16],chainGoal=[16,19,19,30,24],boostLength=3.6;
let recordRank=0,recordChain=0,marks=[],seals=0,rank=0,peak=0,sectionPeak=0,sectionDamage=0;
let flock=[],ribbons=[],blasts=[],tracks=[],impacts=[],frozen=0,swipe=0,focus=0,wingFire=0,
    flockClock=0,pack=0,sweepCooldown=0,bassCooldown=0,chainGlow=0;
const comboFactor=()=>1+Math.min(8,floor(streak/5));
const boosted=()=>pulseTime>0;
function newSortie(){
 launchDirector();marks=[];seals=rank=peak=frozen=chainGlow=bassCooldown=0;
 recordRank=clamp(Number(memory.read('flight',0))||0,0,5);
 recordChain=Number(memory.read('combo',0))||0;
}
function newSection(){
 clearImpact();
 flock=[];ribbons=[];tracks=[];blasts=[];impacts=[];particles=[];bubbles=[];rays=[];
 swipe=sectionPeak=sectionDamage=wingFire=sweepCooldown=flockClock=pack=focus=0;
 comboTime=streak=0;
}
function linkCount(count){
 const before=streak;
 streak+=count;comboTime=2.65;chainGlow=.24;
 if(floor(streak/10)>floor(before/10)){
  comboMark=10*floor(streak/10);comboPing=.55;
  const pitch=555+Math.min(6,comboMark/10)*78;
  tone(pitch,pitch*1.5,.105,.12,'triangle');
  tone(pitch*1.5,pitch*2,.15,.14,'triangle',.083);
 }
 sectionPeak=Math.max(sectionPeak,streak);peak=Math.max(peak,streak);
 if(streak>recordChain){memory.write('combo',streak);recordChain=streak}
}
let promotion=false;
function tally(){
 let flags=[stageTime<=par[stage],sectionPeak>=chainGoal[stage],sectionDamage===0];
 let medals=flags.filter(Boolean).length;
 marks.push({flags,time:stageTime,chain:sectionPeak,damage:sectionDamage});
 seals+=medals;
 const prev=rank;
 while(rank<5&&seals>=rankAt[rank+1])rank++;
 if(rank>recordRank){memory.write('flight',rank);recordRank=rank}
 award(life*500+medals*1000);
 message(rank>prev?'RANK UP  '+rankNames[rank]:'WAVE CLEAR',2.25);
 promotion=rank>prev;
}
function scoreChime(){
 chord();
 if(promotion){for(let i=0;i<4;i++)tone(440*2**(i/4),440*2**(i/4),.25,.12,'triangle',.3+i*.075)}
}
function flightReport(){
 const el=$('report');el.replaceChildren();
 const row=document.createElement('div');
 row.className='rankRow';row.style.color=rankColor[rank];
 row.textContent='RANK '+rankNames[rank]+'　'+seals+' / 15';
 el.append(row);
 const total=document.createElement('div');
 total.textContent='撃破 '+deadCount+' 体　最大 '+peak+' 連撃';el.append(total);
 const grid=document.createElement('div');grid.className='summary';
 const cell=(s,pass)=>{
  const d=document.createElement('span');d.textContent=s;
  if(typeof pass==='boolean')d.className=pass?'medal':'miss';
  grid.append(d);
 };
 ['波','秒数','連撃','無傷'].forEach(s=>cell(s));
 marks.forEach((m,i)=>{
  cell(pad(i+1));cell(m.time.toFixed(1),m.flags[0]);cell(m.chain,m.flags[1]);cell(m.damage?'×':'◎',m.flags[2]);
 });
 if(marks.length)el.append(grid);
 if(allClear){
  const time=marks.reduce((sum,m)=>sum+m.time,0),lastBest=Number(memory.read('fastest',0));
  const bestRun=!lastBest||time<lastBest;
  if(bestRun)memory.write('fastest',time);
  const pace=document.createElement('div');pace.className='pace';
  pace.textContent='合計 '+time.toFixed(1)+'秒　'+(bestRun?'自己最速！':'最速 '+lastBest.toFixed(1)+'秒');
  el.append(pace);
 }
 let note=document.createElement('div');note.className='personal';
 note.textContent='自己最高　'+rankNames[recordRank]+' ／ '+recordChain+' 連撃';el.append(note);
}
function energy(v){
 if(!boosted()&&charge<1){
  charge=Math.min(1,charge+v);
  if(charge===1){tone(890,1450,.16,.14,'triangle');tone(1450,1450,.13,.12,'square',.125)}
 }
}
function blast(x,y,big=false,col=gold,delay=0){
 blasts.push({x,y,big,col,time:-delay,spin:Math.random()*pi});
 if(!delay)burst(x,y,big?19:7,col);
 if(blasts.length>64)blasts.shift();
}
function zap(d,damage,source,kind){
 if(d.dead)return;
 ribbons.push({x:source.x,y:source.y,a:d.x,b:d.y,life:.16,kind});
 if(d.kind===9&&damage<3)damage=focus>.17||boosted()?2:1;
 d.life-=damage;d.flash=.075;
 if(d.life>0)return;
 d.dead=true;deadCount++;linkCount(1);energy(d.kind?.045:.021);
 droneReward(d);
 blast(d.x,d.y,!!d.guard||d.kind===9||d.kind===7,d.kind?roster[d.kind][5]:mint);
 award((d.kind===9?900:d.guard?450:d.kind?100:40)*comboFactor());
 if(d.guard||d.kind===9||d.kind===7){
  hitBeat(d.kind===7?'sweep':'armor',d.x,d.y,sprites.flock[d.kind][0],soldierSize(d));
  if(d.guard)pop(d.x,d.y,'BREAK',gold);
 }
}
function sweep(){
 const p=player,hot=boosted(),radius=unit*(hot?.485:swipe>0?.221:.068);
 const list=flock.filter(d=>d.t>(d.kind===9?.76:.34)&&!d.dead).map(d=>({d,l:range(p.ax,p.ay,d.x,d.y)})).sort((a,b)=>a.l-b.l);
 let k=0,kills=0;
 for(const {d,l} of list){
  if(l>radius+(d.kind===9?.045*unit:0))continue;
  if(k>=(hot?12:swipe>0?7:1))break;
  const source=k%2?{x:p.ax,y:p.ay}:{x:p.x+(k%4===0?-1:1)*.074*unit/W,y:p.y};
  const damage=d.kind===5&&focus>.17?4:d.kind===9&&hot?3:hot||focus>.17?2:1;
  zap(d,damage,source,hot?2:0);
  k++;if(d.dead)kills++;
 }
 if(kills){
  tone(320*2**((streak%12)/12),1150,.103,.12,'square');
  if(kills>=3&&sweepCooldown<=0){hitBeat('sweep',p.ax,p.ay);sweepCooldown=.34}
 }
}
function volley(){
 const p=player,hit=targets(),hot=boosted(),focused=focus>.18;
 const a=hit?hit.n.x:p.ax,b=hit?hit.n.y:p.ay;
 rays.push({x:p.x,y:p.y,a,b,ttl:.135,hot,focused});
 sweep();
 if(hit){
  const {w,n,j}=hit;
  if(j===0&&shielded(w)){
   const guard=flock.find(d=>d.guard===w&&!d.dead);
   if(guard)zap(guard,1,n,1);
  }else strike(w,j,hot?4:focused?3:1);
 }else if(fire<=0)tone(hot?760:660,300,.065,.034,'triangle');
}
function escort(){
 const p=player;
 const auto=flock.filter(d=>d.t>.68&&!d.dead&&d.kind!==9&&d.kind!==10&&(boosted()||range(p.ax,p.ay,d.x,d.y)<unit*.34)).sort((a,b)=>range(p.x,p.y,a.x,a.y)-range(p.x,p.y,b.x,b.y));
 const n=boosted()?5:rank>=3?2:rank>=1?1:0;
 for(let i=0;i<Math.min(n,auto.length);i++){
  zap(auto[i],1,{x:p.x+((i%2?-1:1)*.148*unit/W),y:p.y},boosted()?2:1);
 }
 wingFire=boosted()?.19:1.24-rank*.085;
}
function shockwave(){
 if(mode!=='play'||between>0||charge<1||boosted())return;
 $('hint').hidden=true;charge=0;pulseTime=boostLength;inv=Math.max(inv,1.45);hitBeat('release',player.x,player.y);
 tone(150,1120,.42,.35,'triangle');tone(730,80,.63,.18,'sawtooth');
 for(const s of shots)burst(s.x,s.y,6,mint);
 shots=[];calm(1.75);
 let total=deadCount;
 for(const d of flock)if((d.guard||d.t>0)&&!d.dead){
  zap(d,d.kind===9?8:4,player,2);
 }
 total=deadCount-total;
 for(const w of waves){
  const n=w.links[0];
  if(!n?.live)continue;
  ribbons.push({x:player.x,y:player.y,a:n.x,b:n.y,life:.16,kind:2});
  strike(w,0,5);
 }
 if(cutIn)cutIn.count=total;
 else if(total>0&&!contact?.final)pop(.5,.38,total+' KO!',gold);
 pulseUI();
}
function advanceFx(dt){
 for(const b of blasts){const prev=b.time;b.time+=dt;if(prev<0&&b.time>=0)burst(b.x,b.y,7,b.col)}
 blasts=blasts.filter(b=>b.time<(b.big?.52:.34));
 ribbons=ribbons.filter(r=>(r.life-=dt)>0);tracks=tracks.filter(r=>(r.t-=dt)>0);
 impacts=impacts.filter(v=>(v.t-=dt)>0);
 if(swipe>0||boosted()){
  tracks.push({x:player.ax,y:player.ay,px:player.x,py:player.y,span:boosted()?.18:.11,t:.19});
  if(tracks.length>30)tracks.shift();
 }
 if(particles.length>380)particles.splice(0,particles.length-380);
}
