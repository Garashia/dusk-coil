'use strict';
// Encounters use their own RNG. Sparks and audio never affect the next spawn.
const operations=[
 {goal:2,task:'機械竜を倒す',types:[0,2,3,1,7],count:7,cap:2,rest:2.5,lead:1.12},
 {goal:24,task:'飛兵を一掃',types:[4,6,5,7,2,3,10],count:11,cap:3,rest:1.9,lead:1},
 {goal:3,task:'母艦を破壊',types:[11,12,8,6,0,3,10],count:7,cap:4,rest:1.72,lead:.96},
 {goal:3,task:'機械竜を倒す',types:[13,8,5,4,11,12,7,10],count:9,cap:5,rest:1.52,lead:.9},
 {goal:1,task:'女王を倒す',types:[3,7,10,12,13,11,4,8],count:7,cap:6,rest:1.22,lead:.85}
];
const paths=['delta','tongs','spiral','stairs','gate','braid'];
let dice,op,progress,deck,routeDeck,routeMemory,entryMemory,priorRoute,priorLead,priorDragon,sessionSeed;
let pending,restUntil,breather,attacks,frost,supplyAt,shipTimer,missionKey='',startPattern=-1;
const choose=n=>floor(dice()*n);
function shuffled(list){
 const result=list.slice();
 for(let i=result.length-1;i>0;i--){let j=choose(i+1);[result[i],result[j]]=[result[j],result[i]]}
 return result;
}
function launchDirector(){
 sessionSeed=(Math.random()*4294967296)>>>0;
 dice=rng(sessionSeed);
 routeMemory={};entryMemory={};
 if(startPattern===-1)startPattern=memory.read('opening',-1);
 priorDragon=-1;priorRoute=-1;priorLead=-1;
}
function setMission(){
 op=operations[stage];progress=0;deck=[];routeDeck=[];frost=0;attacks=0;
 missionKey='';pending=null;restUntil=[3.6,1.62,1.75,1.54,1.3][stage];
 breather=0;supplyAt=life<4?1:7;shipTimer=.92;syncMission();
}
function syncMission(){
 const msg=op.task+'　'+Math.min(progress,op.goal)+' / '+op.goal;
 if(missionKey!==msg){$('mission').textContent=msg;missionKey=msg}
 $('mission').hidden=between>0;
}
function deckLead(){
 if(!deck.length){
  deck=shuffled(op.types);
  if(deck.at(-1)===priorLead)deck.unshift(deck.pop());
 }
 return priorLead=deck.pop();
}
function selectRoute(type,opening){
 if(!routeDeck.length)routeDeck=shuffled([0,1,2,3,4,5]);
 const ban=r=>r===priorRoute||r===routeMemory[type]||opening&&r===startPattern;
 const i=routeDeck.findIndex(r=>!ban(r));
 const route=i<0?shuffled([0,1,2,3,4,5]).find(r=>!ban(r)):routeDeck.splice(i,1)[0];
 if(opening){startPattern=route;memory.write('opening',route)}
 priorRoute=route;
 return route;
}
// Six silhouettes, each approached from either side, the sky or the horizon.
function formationPoint(route,i,count,side,level){
 const p=i/(count-1),span=(p-.5)*.73,alt=i%2?1:-1,a=p*pi*1.78;
 let x,y;
 switch(route){
  case 0:x=span;y=.115-.29*abs(span);break;
  case 1:x=alt*(.15+.205*p);y=.16*p-.014+.045*alt;break;
  case 2:x=.315*cos(a);y=.095+.129*sin(a);break;
  case 3:x=span;y=.06+span*.26+.038*alt;break;
  case 4:x=span;y=alt*.083+.095;break;
  default:x=span;y=.067+.11*sin(p*pi*2);
 }
 return [.5+side*x,clamp(level+y,.206,.568)];
}
function addDrone(x,y,kind,i,phase,route,side,entry,guard=null){
 const t=guard?0:-i*.067;
 const src=entry===0?[side===1?-.05:1.05,.26+dice()*.23]:
  entry===1?[.5+(x-.5)*.89,-.066]:entry===2?[.5+.05*side,.594]:
  [x<.5?-.06:1.06,.25+.15*dice()];
 const d={x:guard?x:src[0],y:guard?y:src[1],sx:src[0],sy:src[1],ox:x,oy:y,kind,route,side,i,t,phase,
  life:roster[kind][2],guard,flash:0,dead:false,fired:false,ageOut:kind===9?Infinity:4.6+dice()*.56,
  entryTime:.79+dice()*.49,callAt:1.54,blink:null};
 flock.push(d);return d;
}
function nextEntry(kind,preferred){
 const last=entryMemory[kind];
 const pick=preferred===last?(preferred+1+choose(3))%4:preferred;
 entryMemory[kind]=pick;return pick;
}
function summon(){
 const opening=!stage&&!pack,side=dice()<.5?-1:1,level=.242+dice()*.126;
 const lead=opening?[0,2,3][choose(3)]:deckLead();
 const route=selectRoute(lead,opening),entry=nextEntry(lead,choose(4));
 const count=Math.min(17-flock.length,op.count+choose(3)+(portrait?0:1));
 const fillers=[[0,2],[0,2,5],[0,2,11],[0,2,11,5],[0,2,11]][stage];
 const [support,wing]=shuffled(fillers);
 const sentry=(pack+1)%count;
 const healing=life<4&&stageTime>=supplyAt;
 const featured=(sentry+1+choose(count-1))%count,gift=(featured+floor(count*.52))%count;
 let gunners=0;
 for(let i=0;i<count;i++){
  const [x,y]=formationPoint(route,i,count,side,level);
  let kind=i===featured?lead:i%3===1?support:wing;
  if(i===sentry&&!opening&&stage<4)kind=stage===0?1:[1,4,6][choose(3)];
  if(i===gift&&healing){kind=10;supplyAt=stageTime+13}
  if(i===gift&&!healing&&lead!==3&&lead!==7&&pack%2===0)kind=pack%4===0?3:7;
  if(roster[kind][6]&&++gunners>(stage<1?1:2)&&i!==featured)kind=2;
  if(kind===10&&life<4)supplyAt=stageTime+13;
  routeMemory[kind]=route;
  const approach=i===featured||i%3!==1?entry:(entry+2)%4;
  addDrone(x,y,kind,i,route*.87+i*.55,route,side,approach);
 }
 pack++;
 flockClock=(stage===1?2.98:3.9)+dice()*.75+(stageTime<breather?.73:0);
}
function launchCarrier(){
 const route=selectRoute(9,false),side=choose(2)?-1:1;
 routeMemory[9]=route;
 addDrone(.5+side*(.08+.115*dice()),.27+dice()*.144,9,0,dice()*pi,route,side,nextEntry(9,choose(4)));
 shipTimer=Infinity;
}
function soldierSize(d){
 return unit*(d.guard?.127:roster[d.kind][3])*(.48+.52*smooth(d.t/d.entryTime));
}
function sectionBarrage(w){
 const n=w.links[0];
 if(!w.boss||!n?.live||w.guardCalled||n.hp>45)return;
 w.guardCalled=true;w.attack=1.38;
 calm(1.1);
 for(let i=0;i<2;i++)addDrone(n.x,n.y,1,i,i*pi,0,1,2,w);
 message('BREAK GUARDS',1.2);tone(155,580,.36,.16,'sawtooth');
}
function shielded(w){return w.boss&&flock.some(d=>d.guard===w&&!d.dead)}
function travel(d){
 const t=d.t,p=d.phase,dir=d.side,e=smooth(t/d.entryTime),exit=smooth((t-d.ageOut+1.17)/1.17);
 const live=Math.max(0,t-d.entryTime),a=live*1.64+p;
 let x=d.ox,y=d.oy;
 switch(d.kind){
  case 0:x+=.067*sin(a);y+=.046*cos(a*1.35);break;
  case 1:x+=.038*sin(a)*Math.max(0,1-live);y+=.035*cos(a)*Math.max(0,1-live);break;
  case 2:x+=dir*.36*sin(live*1.65+p*.47);y+=.066*sin(a*2);break;
  case 3:x+=.09*cos(a);y+=.074*sin(a);break;
  case 4:x+=dir*.139*sin(live*1.15);y+=.028*cos(a*1.7);break;
  case 5:y+=live*.029;x+=.024*sin(a);break;
  case 6:y+=.096*sin(live*1.16);x+=.03*cos(a);break;
  case 7:x+=.056*sin(a*2);y+=.067*sin(a);break;
  case 8:y+=.068*cos(live*1.65);x+=.095*sin(a*.72);break;
  case 9:x+=dir*.133*sin(live*1.28);y+=.06*sin(a);break;
  case 10:y+=live*.036;x+=.086*sin(live*2);break;
  case 11:{
   let f=smooth((live-1.04)/.16);
   const bx=1-d.ox,by=d.oy>.36?d.oy-.108:d.oy+.116;
   d.blink=live>.58&&live<1.22?{x:bx,y:by}:null;
   x+=(bx-x)*f;y+=(by-y)*f;break;
  }
  case 12:x+=.06*cos(a*.75);y-=.038*live;break;
  case 13:x+=dir*.24*sin(live*1.52);y+=.077*(1-cos(live*1.52));break;
 }
 x=clamp(x,.064,.936);y=clamp(y,.194,.607);
 const bend=sin(e*pi)*(d.route%3-1);
 d.x=d.sx+(x-d.sx)*e+.091*bend*dir+exit*dir*.36;
 d.y=d.sy+(y-d.sy)*e+.079*bend-exit*.68;
 if(d.kind===9&&t>d.callAt&&flock.length<16){
  for(const sign of [-1,1]){
   const child=addDrone(clamp(x+.23*sign,.09,.91),y+.085,sign>0?1:2,0,p,d.route,sign,2);
   child.sx=child.x=d.x;child.sy=child.y=d.y;
  }
  d.callAt+=2.86;
 }
}
function updateFlock(dt){
 flockClock-=dt;shipTimer-=dt;
 if(stage===2&&shipTimer<=0&&progress<op.goal)launchCarrier();
 if(flockClock<=0&&flock.length<(stage===1?8:6)&&progress<op.goal)summon();
 for(const d of flock){
  d.t+=dt;d.flash-=dt;
  if(d.dead||d.t<0)continue;
  if(d.guard){
   const n=d.guard.links[0];
   if(!n){d.dead=true;continue}
   const a=d.phase+d.t*1.84;
   d.x=clamp(n.x+.173*unit/W*cos(a),.085,.915);
   d.y=clamp(n.y+.158*unit/H*sin(a),.19,.65);
  }else if(pending?.source!==d)travel(d);
  if(d.t>=d.ageOut){d.dead=true;continue}
  const weapon=roster[d.kind][6];
  const readyAt=d.entryTime+(d.kind===13?1.89:.24);
  if(weapon&&!d.fired&&d.t>readyAt&&d.t<d.ageOut-1.17){
   if(telegraph(d,weapon))d.fired=true;
  }
 }
 flock=flock.filter(d=>!d.dead);
}
function droneReward(d){
 if(stage===1)progress++;
 if(d.kind===9){
  progress++;shipTimer=1.15+dice()*.63;slam(2);calm(.96);
 }
 if(d.kind===3&&!boosted()){energy(.24);pop(d.x,d.y,'BOOST',gold)}
 if(d.kind===10&&life<4){life++;pop(d.x,d.y,'+1 HP',mint);tone(572,1212,.28,.2,'triangle')}
 if(d.kind===12){frost=3;pop(d.x,d.y,'SLOW',cyan)}
 if(d.kind===7){
  for(const m of flock){
   if(!m.dead&&m.t>0&&m.kind!==7&&range(d.x,d.y,m.x,m.y)<unit*.245)zap(m,3,d,2);
  }
 }
}
// All hostile shots and rams share one attack window. Previewed paths never re-aim.
function calm(seconds){
 pending=null;restUntil=Math.max(restUntil,stageTime+seconds);attacks=0;
 for(const w of waves)if(w.lock){
  w.lock=null;w.runAt=w.age+6+dice()*2;
 }
}
function spaceFree(){
 return !pending&&stageTime>=restUntil&&stageTime>=breather&&!waves.some(w=>w.lock);
}
function telegraph(source,pattern,owner=null){
 if(!spaceFree()||source.y>player.y-.082||source.y<.155||
    source.x<.052||source.x>.948||range(source.x,source.y,player.x,player.y)<unit*.19)return false;
 const offsets={aim:[0],drop:[0],fork:[-.132,.132],fan:[-.152,0,.152],rage:[-.29,-.145,0,.145,.29]}[pattern];
 if(shots.length+offsets.length>op.cap)return false;
 const x=source.x,y=source.y;
 const until=Math.max(1.04,range(x,y,player.x,player.y)/unit/(.237+.012*stage));
 const vx=pattern==='drop'?0:(player.x-x)/until;
 const vy=pattern==='drop'?.25*unit/H:(player.y-y)/until;
 const lines=offsets.map(v=>({vx:vx+v*unit/W,vy}));
 pending={source,owner,x,y,lines,time:op.lead,span:until};
 tone(270,410,.12,.095,'triangle');
 return true;
}
function updateWarnings(dt){
 const p=pending;
 if(!p)return;
 if(p.source.dead||p.owner&&p.owner.links[0]!==p.source){
  pending=null;restUntil=stageTime+.52;return;
 }
 p.time-=dt;
 if(p.time>0)return;
 pending=null;
 if(range(p.x,p.y,player.x,player.y)<.153*unit){restUntil=stageTime+.73;return}
 for(const v of p.lines)shots.push({x:p.x,y:p.y,vx:v.vx,vy:v.vy,life:0});
 tone(536,139,.14,.12,'triangle');
 restUntil=stageTime+op.rest+dice()*.4+(life<3?.62:0);
 if(++attacks>=(stage===4?3:2)){
  breather=restUntil+(stage===4?1.5:2.17);
  attacks=0;
 }
}
function dragonAttack(w,n,dt){
 if(!n?.live||w.lock)return;
 w.attack-=dt;
 if(w.age>=w.runAt-1&&spaceFree()&&!shots.length){
  w.lock={x:player.x,y:player.y};w.runAt=w.age+1;
  tone(330,440,.27,.19);restUntil=stageTime+4.36;return;
 }
 if(w.attack<=0){
  const pattern=w.boss?(w.guardCalled&&!shielded(w)?'rage':'fan'):w.route===3&&stage===3?'fork':'aim';
  if(telegraph(n,pattern,w))w.attack=1.36+dice()*.54;
 }
}
function drawWarnings(c){
 const p=pending;if(!p||p.source.dead||p.owner&&!p.owner.links.length)return;
 const x=p.x*W,y=p.y*H,k=1-p.time/op.lead;
 for(const v of p.lines){
  let dx=v.vx*W*p.span,dy=v.vy*H*p.span;
  const steps=Math.max(4,Math.ceil(Math.hypot(dx,dy)/6));
  for(let i=0;i<steps;i++){
   const a=i/steps,b=(i+.57)/steps;
   ray(c,x+dx*a,y+dy*a,x+dx*b,y+dy*b,ink,3);
   ray(c,x+dx*a,y+dy*a,x+dx*b,y+dy*b,k>.65?'#ffba6c':'#ff5165',1);
  }
 }
 const radius=unit*(.024+.032*(1-k));
 ring(c,x,y,radius+1,ink);ring(c,x,y,radius,'#ff5442');
 ellipse(c,x,y,unit*.022,unit*.022,ink);
 ellipse(c,x,y,unit*.018,unit*.018,'#fc2851');
 spark(c,x,y,2,white);
}
function paintDroneDetails(c,d,x,y,size){
 if(d.blink)arcBolt(c,x,y,d.blink.x*W,d.blink.y*H,cyan,quiet?0:elapsed,3);
 if(d.kind===9){
  const bar=size*.67,h=y-size*.44;
  box(c,x-bar/2-1,h-1,bar+2,5,ink);box(c,x-bar/2,h,bar*d.life/roster[9][2],3,gold);
  const q=h-4+(quiet?0:sin(elapsed*6)*1.4);
  poly(c,ink,x-6,q-6,x+6,q-6,x,q+1);poly(c,gold,x-4,q-5,x+4,q-5,x,q);
 }
 if(d.kind===7)ring(c,x,y,size*.56,'#bafa67',true);
}
