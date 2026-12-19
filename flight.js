'use strict';
// Pixel-ink layer for plasma trails, armor, and flock silhouettes.
const cyan='#27eeff',violet='#8a37ff',pink='#ff286a',flame='#ff6032',sun='#ffcb35';
function shine(c,x,y,r,color,strength=.55){
 if(!(r>0))return;
 const light=c.createRadialGradient(x,y,0,x,y,r);
 light.addColorStop(0,color);light.addColorStop(1,color+'00');
 c.save();c.globalAlpha*=strength;c.globalCompositeOperation='lighter';
 box(c,x-r,y-r,2*r,2*r,light);c.restore();
}
function ray(c,x,y,a,b,col,w=1){
 const dx=a-x,dy=b-y,len=Math.hypot(dx,dy)||1;
 const u=dy/len*w/2,v=dx/len*w/2;
 if(w<1.7)return dotLine(c,x,y,a,b,col);
 poly(c,col,x-u,y+v,a-u,b+v,a+u,b-v,x+u,y-v);
}
function laser(c,x,y,a,b,w,edge,core=white){
 ray(c,x,y,a,b,edge,w);
 ray(c,x,y,a,b,core,Math.max(1,w*.43));
}
function arcBolt(c,x,y,a,b,col,t,amp=3){
 let qx=x,qy=y;
 const n=clamp(round(Math.hypot(a-x,b-y)/6),4,26);
 for(let i=1;i<=n;i++){
  const f=i/n,fuzz=sin(f*pi)*amp;
  const nx=x+(a-x)*f+cos(t*26+i*5.72)*fuzz,ny=y+(b-y)*f+sin(t*20+i*8.27)*fuzz;
  dotLine(c,qx,qy,nx,ny,col);qx=nx;qy=ny;
 }
}
function impact(c,x,y,r,angle,col){
 if(r<1)return;
 const dx=cos(angle)*r,dy=sin(angle)*r;
 poly(c,col,x+dx,y+dy,x-dy*.085,y+dx*.085,x-dx,y-dy,x+dy*.085,y-dx*.085);
}
function buildDrone(armored,flap){
 const c=surface(32,24);
 const a=armored?'#fa3f36':'#9e4aff',b=armored?'#ffb52a':'#ff63ce',dark='#45246e';
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(32,0);c.scale(-1,1)}
  let h=flap?6:0;
  poly(c,ink,16,8,11,8,0,h,3,11+h,7,13+h,3,19+h,14,16,16,23,18,12);
  poly(c,a,14,12,3,4+h,5,10+h,9,12+h,6,16+h,14,14);
  poly(c,b,13,11,3,4+h,5,8+h,10,12+h);
  poly(c,white,3,4+h,7,7+h,5,7+h);
  poly(c,ink,9,11,13,4,16,2,16,22,10,17);
  poly(c,a,10,12,15,5,16,5,16,19,12,16);
  poly(c,b,10,12,15,5,16,5,16,8,12,12);
  box(c,10,12,6,4,ink);
  box(c,12,12,4,2,armored?mint:gold);
  box(c,14,12,2,1,white);
  if(armored){
   poly(c,ink,6,13,4,3,10,6,14,11,12,18);
   poly(c,sun,8,13,6,6,12,11,11,15);
   box(c,7,8,2,2,white);
  }
  c.restore();
 }
 return c.canvas;
}
sprites.flock=[[buildDrone(0,0),buildDrone(0,1)],[buildDrone(1,0),buildDrone(1,1)]];
function buildWing(hot){
 const c=surface(41,34),p=(k,...a)=>poly(c,k,...a);
 for(let j=0;j<3;j++){
  const tip=j*5,l=3+j*9;
  p(ink,40,18+j*4,29,10+j*7,tip,l,tip+7,l+8,23,20+j*5,37,30);
  p(hot?pink:'#246ae3',38,19+j*4,28,12+j*7,tip+3,l+2,tip+10,l+8,24,19+j*5);
  p(hot?gold:cyan,37,18+j*4,tip+3,l+2,tip+13,l+8,30,18+j*5);
  p(white,31,16+j*5,tip+3,l+2,tip+15,l+6);
 }
 p(ink,40,20,23,13,16,15,20,21,35,28);
 p('#a31f55',36,20,22,15,19,16,24,21,35,25);
 p(flame,34,20,22,15,19,16,24,19);
 p(gold,29,18,22,15,19,16,24,18);
 box(c,28,20,4,2,white);
 return c.canvas;
}
sprites.wings=[buildWing(false),buildWing(true)];
function headArmor(s,boss){
 const c=surface(85,65);
 for(let j=0;j<3;j++){
  let x=51+j*12,y=1+j*j*4;
  poly(c,ink,33,30,44,12+j*5,x,y, x-1,14+j*6,54,32,40,34);
  poly(c,boss?pink:violet,36,28,x-1,y+4,x-4,13+j*6,51,30);
  poly(c,boss?sun:cyan,37,27,x-1,y+3,x-6,y+12);
  poly(c,white,x-1,y+3,x-3,y+9,x-7,y+10);
 }
 c.drawImage(s,0,7,70,58);
 for(let j=0;j<2;j++){
  const y=27+j*10;
  poly(c,ink,45,y+11,61,y,85,y-7,72,y+4,53,y+13);
  poly(c,boss?pink:violet,49,y+10,62,y+1,80,y-4,66,y+5);
  poly(c,boss?gold:mint,50,y+10,62,y+1,80,y-4,63,y+3);
 }
 return c.canvas;
}
for(let skin of colorsets)skin.crest=headArmor(skin.head,false);
sprites.empress=headArmor(sprites.queen,true);
function plume(c,x,y,a,b,w,t,hot){
 const dx=a-x,dy=b-y,d=Math.hypot(dx,dy)||1;
 const nx=dy/d*w,ny=-dx/d*w;
 for(let j=0;j<5;j++){
  let k=1-j*.18,len=k*(.99+sin(t*27+j)*.078),col=(hot?[pink,flame,sun,'#fffa7c',white]:['#5333db','#3469f0','#15dffc',mint,white])[j];
  poly(c,col,x-nx*k,y-ny*k,x+nx*k,y+ny*k,x+dx*len,y+dy*len);
 }
}
function speedStreaks(c,t,alpha){
 c.save();c.globalAlpha=alpha;
 for(let i=0;i<39;i++){
  let a=i*2.392,k=(i*.381+t*(i%3+1)*.36)%1,r=.32+k*.36;
  let x=cos(a)*W,y=sin(a)*H,l=.03+.15*k;
  ray(c,W/2+x*r,H*.54+y*r,W/2+x*(r+l),H*.54+y*(r+l),i%3===0?'#ffd391':'#ff6e6b',1);
 }
 c.restore();
}
function duel(c,time,quiet){
 const t=quiet?0:time,u=unit,s=portrait?W:Math.min(W,1.86*H),cx=W/2;
 if(!quiet)speedStreaks(c,t*.42,.55);
 const path=portrait?
 [[.77,.45],[.881,.37],[.798,.311],[.60,.318],[.54,.408],[.42,.446],[.30,.395],[.375,.354]]:
 [[.732,.496],[.806,.413],[.914,.415],[.947,.533],[.886,.64],[.76,.658],[.638,.609],[.6,.55]];
 const coords=path.map(([x,y],i)=>new V(cx+s*(x-.5)+u*.008*cos(t*.81-i*.8),H*y+u*.012*sin(t*1.65-i*.9),i*1.5));
 const curve=new THREE.CatmullRomCurve3(coords);
 curve.arcLengthDivisions=55;
 let length=curve.getLength();
 for(let q=.99;q>.056;q-=Math.max(.01,(1-q*.78)*u*.078/length)){
  let v=curve.getPointAt(q),w=(1-q*.78)*u*.118;
  if(q<.76&&q>.1){
   let a=curve.getPointAt(Math.max(.01,q-.061));
   arcBolt(c,v.x,v.y-w*.3,a.x,a.y-w*.39,mint,t+q,w*.17);
  }
  draw(c,sprites.orb,v.x,v.y,w);
 }
 let head=coords[0],hd=u*(portrait?.335:.353);
 const x=cx-s*(portrait?.258:.278)+sin(t)*u*.009,y=H*(portrait?.571:.552)+cos(t*2)*u*.013;
 const size=u*(portrait?.402:.365);
 for(let [px,py,f] of (portrait?[[.093,.39,.082],[.228,.32,.063],[.43,.293,.042],[.91,.605,.082],[.78,.637,.055]]:
 [[.09,.345,.095],[.155,.39,.057],[.605,.396,.06],[.553,.429,.039],[.97,.327,.075],[.06,.567,.061]])){
  let a=cx+(px-.5)*s+u*.012*sin(t+px*15),b=H*py+u*.014*cos(t*1.9+px*8);
  const type=px<.1?4:px>.86?8:px>.4?2:0;
  draw(c,sprites.flock[type][floor(t*5+px*9)%2],a,b,u*f);
 }
 c.save();c.translate(round(x),round(y));c.rotate(-.16);
 shine(c,-size*.25,size*.18,size*.52,'#ff435d');
 plume(c,-size*.25,size*.087,-size*1.2,size*.38,size*.12,t,false);
 plume(c,.077*size,size*.216,-size*.57,size*.49,size*.087,t,true);
 draw(c,sprites.wings[0],-size*.385,-size*.105,size*.6);
 draw(c,sprites.fox[floor(t*6)%2],0,0,size);
 c.restore();
 draw(c,colorsets[0].crest,head.x,head.y,hd);
 const X=cx+u*.021*sin(t*3),Y=H*(portrait?.513:.54)+u*.015*cos(t*3);
 for(let [a,b,color,core,sign] of [[x+size*.48,y-.011*size,cyan,'#e5ffff',1],[head.x-hd*.38,head.y+hd*.214,pink,'#ffeb87',-1]]){
  const width=u*.036*(1+sin(t*5+sign)*.16);
  shine(c,a,b,u*.07,color);
  laser(c,a,b,X,Y,width+2,sign>0?'#1763dc':'#b31c66',color);
  laser(c,a,b,X,Y,width,color,core);ray(c,a,b,X,Y,white,2);
  arcBolt(c,a,b-4,X,Y,color,t,u*.022);
  arcBolt(c,a,b+4,X,Y,core,t+.35,u*.017);
  spark(c,a,b,round(u*.024),white);
 }
 if(!quiet)titleShock(c,X,Y,t);
 shine(c,X,Y,u*.135,'#ff8731',.8);
 for(let i=0;i<35;i++){
  const a=i*2.4+t*.22,k=(i*.468+t*1.2)%1,r=k*u*.179;
  ray(c,X+cos(a)*r,Y+sin(a)*r,X+cos(a)*(r+u*.045*(1-k)),Y+sin(a)*(r+u*.045*(1-k)),i%2?white:gold,i%3===0?2:1);
 }
 for(let j=0;j<5;j++)impact(c,X,Y,u*(.134-j*.016)*(.92+.08*sin(t*7)),j*1.95+.32,j<2?sun:white);
 ellipse(c,X,Y,u*.031,u*.031,white);
}
// The halo changes form as the queen loses her sentries.
function queenCrown(c,size,w){
 const shield=shielded(w),rage=w.guardCalled&&!shield;
 const a=quiet?0:elapsed*(rage?1.44:.67),r=size*.52;
 const color=shield?cyan:rage?pink:sun;
 shine(c,0,0,r*1.59,color,.44);
 c.save();c.rotate(a);
 ring(c,0,0,r,color,true);
 if(shield)ring(c,0,0,r+2,mint);
 for(let i=0;i<8;i++){
  c.rotate(pi/4);
  const edge=r*(i%2?1.09:rage?1.53:1.36);
  poly(c,ink,-r*.125,-r,0,-edge-2,r*.125,-r,0,-r*.76);
  poly(c,color,-r*.083,-r,0,-edge,r*.085,-r,0,-r*.87);
  if(i%2===0)spark(c,0,-r,1,white);
 }
 c.restore();

}
function paintFlock(c,guards){
 for(const d of flock){
  if(d.dead||d.t<=0||!!d.guard!==guards)continue;
  let x=d.x*W,y=d.y*H,size=soldierSize(d);
  if(guards){
   let core=d.guard.links[0];if(!core)continue;
   laser(c,x,y,core.x*W,core.y*H,4,pink,gold);
   ring(c,x,y,size*.58,sun,true);
  }
  if(pending?.source===d)shine(c,x,y,size,flame,.85);
  if(!d.kind&&d.t>3.2)ray(c,x,y,x,y+size*.8,'#a244be',2);
  if(d.kind===11&&d.blink)c.globalAlpha=.67;
  draw(c,sprites.flock[d.kind][floor((elapsed+d.i*.067)*6)%2],x,y,size);
  c.globalAlpha=1;paintDroneDetails(c,d,x,y,size);
  if(d.flash>0)spark(c,x,y,4);
 }
}
function paintBlasts(c){
 for(const b of blasts){
  if(b.time<0)continue;
  const x=b.x*W,y=b.y*H,f=b.time/(b.big?.52:.34);
  const r=(b.big?.127:.072)*unit*Math.sqrt(f);
  c.save();c.globalAlpha=1-f;
  if(f<.58){
   if(b.big)shine(c,x,y,r*2.1,flame);
   ellipse(c,x,y,r*.75,r*.75,f<.29?sun:flame);
   ellipse(c,x,y,r*.58,r*.58,f<.29?white:sun);
  }
  for(let i=0;i<(b.big?6:3);i++)impact(c,x,y,r*(i%2?1.56:1),b.spin+i*1.33,i%2?b.col:white);
  if(b.big||f<.55)ring(c,x,y,r*1.12,b.col,true);
  if(!quiet&&b.big){
   for(let j=0;j<5;j++){
    const a=b.spin+j*1.257,d=r*(.63+.46*f),size=r*.26*(1-f);
    const u=x+d*cos(a),v=y+d*sin(a);
    ellipse(c,u,v,size+1,size+1,'#e23b43');
    if(size>1)ellipse(c,u,v,size,size,sun);
   }
  }
  c.restore();
 }
 for(const v of impacts){
  const x=v.x*W,y=v.y*H,r=unit*.056*(v.t/.146);
  strikeSparks(c,x,y,v.t/.146,v.spin,boosted()?sun:cyan);
  impact(c,x,y,r*1.5,v.spin,sun);impact(c,x,y,r,v.spin+pi/2,white);spark(c,x,y,2);
 }
}
function paintBeams(c){
 const u=unit,p=player,hot=boosted(),x=p.x*W,y=p.y*H;
 if(!quiet)for(let i=1;i<tracks.length;i++){
  let a=tracks[i-1],b=tracks[i];
  if(i%2!==0)continue;
  c.save();c.globalAlpha=a.t/.19;
  ray(c,a.x*W,a.y*H,b.x*W,b.y*H,hot?sun:cyan,2+a.t*40);c.restore();
 }
 for(let j=0;j<ribbons.length;j++){
  const r=ribbons[j];if(j<ribbons.length-18)continue;
  let a=r.x*W,b=r.y*H,x=r.a*W,y=r.b*H;
  c.save();c.globalAlpha=Math.min(1,r.life*10);
  let col=[cyan,'#ff77ff',sun][r.kind];
  laser(c,a,b,x,y,3,col,white);if(!quiet)arcBolt(c,a,b,x,y,col,elapsed+j,4);
  c.restore();
 }
 const shot=rays[rays.length-1];
 if(!shot)return;
 let a=shot.a*W,b=shot.b*H,k=shot.ttl/.135;
 const col=hot?sun:cyan;
 for(const sign of [-1,1]){
  const tx=x+sign*u*(hot?.145:shot.focused?.059:.094),ty=y-u*.019;
  if(shot.focused||hot){
   laser(c,tx,ty,a,b,u*(hot?.03:.02),hot?flame:'#197dff',col);
   ray(c,tx,ty,a,b,white,1);
  }else{
   let f=clamp(1-k,0,1),v=Math.min(1,f+.67);
   laser(c,tx+(a-tx)*f,ty+(b-ty)*f,tx+(a-tx)*v,ty+(b-ty)*v,.019*u,cyan);
  }
 }
 if(shot.focused||hot){
  laser(c,x,y,a,b,u*(hot?.054:.029),col);
  if(!quiet)arcBolt(c,x,y,a,b,col,elapsed,u*.029);
  shine(c,a,b,u*.105,col,.55);impact(c,a,b,u*.066,elapsed*7,white);
 }
 if(hot){
  const dt=boostLength-pulseTime;
  if(dt<.66&&!quiet)for(let i=0;i<3;i++){
   let r=dt*Math.max(W,H)*1.91-i*u*.035;
   if(r>0)ring(c,x,y,r,i===1?white:sun);
  }
 }
}
function paintPilot(c,sz){
 const hot=boosted(),side=swipe>0,phase=quiet?0:elapsed*22;
 const wingSize=unit*(hot?.223:side?.149:.121),plumeLen=unit*(hot?.29:.164);
 shine(c,0,sz*.26,sz*(hot?1.42:.86),hot?flame:'#008cff',.48);
 if(inv>0)ring(c,0,0,sz*.65,inv>.35?mint:gold,true);
 for(let d of [-1,1]){
  c.save();c.scale(d,1);
  const k=sz*.16;
  plume(c,-k,sz*.223,-k-unit*.02,plumeLen*(1+sin(phase+d)*.065),sz*.083,elapsed,hot);
  if(hot)plume(c,-sz*.34,sz*.07,-sz*.52,plumeLen*.62,sz*.049,elapsed+.3,true);
  c.save();c.rotate(hot?.17+sin(phase*.2)*.085:side?-.1:.042);
  draw(c,sprites.wings[+hot],-wingSize*.55,-wingSize*.071,wingSize);
  c.restore();
  if(rank>=3||rank>=1&&d===1||hot){
   let x=-wingSize*1.04,y=sz*.12+sin(phase*.23)*sz*.086;
   poly(c,ink,x,y-6,x+5,y,x,y+6,x-5,y);
   poly(c,hot?sun:'#ff79ef',x,y-5,x+3,y,x,y+5,x-3,y);
   spark(c,x,y,1,white);
  }
  c.restore();
 }
 if(inv>0&&!quiet&&!hot&&floor(elapsed*8)%2)c.globalAlpha=.68;
 draw(c,sprites.pilot,0,0,sz);
 const col=hot?sun:mint;
 for(let d of [-1,1]){
  const x=sz*.144*d,y=sz*.276;
  spark(c,x,y,round(sz*.051),white);shine(c,x,y,sz*.16,col,.66);
 }
}
function flightHUD(c){
 const y=round(H*(portrait?.72:.61)),x=round(W*.046);
 if(frost>0&&between<=0){
  c.strokeStyle='#51e9ff90';c.lineWidth=4;c.strokeRect(0,0,W,H);
  outlined(c,'SLOW',W-x-14,H*.694,cyan,1,1);
 }
 const boss=waves.find(w=>w.boss&&w.links[0]?.live);
 if(boss){
  const n=boss.links[0],shield=shielded(boss),w=round(Math.min(W*.53,unit*.54));
  const left=round((W-w)/2),top=round(portrait?H*.154:H*.807);
  const col=shield?mint:boss.guardCalled?'#ff4358':sun;
  outlined(c,shield?'BREAK GUARDS':boss.guardCalled?'QUEEN  RAGE':'COIL QUEEN',W/2,top-10,shield?col:white,1,1);
  box(c,left-2,top-1,w+4,6,ink);box(c,left,top,w,4,'#672849');
  box(c,left,top,w*n.hp/90,4,col);box(c,left,top,w*n.hp/90,1,white);
  for(let i=1;i<8;i++)box(c,left+w*i/8,top,1,4,ink);
 }
 if(streak>=2&&between<=0){
  const k=unit>350?4:unit>245?3:2,s=String(streak),col=boosted()?sun:streak>19?mint:white;
  const a=x+floor(s.length*(5*k+3)/2),b=y+floor(k*7);
  c.save();
  if(range(player.x,player.y,a/W,b/H)<unit*.2||range(player.ax,player.ay,a/W,b/H)<unit*.15)c.globalAlpha=.34;
  comboBurst(c,a,y+k*3.5);
  c.save();
  if(!quiet&&chainGlow>0){
   const pop=1+.22*(chainGlow/.24);
   c.translate(a,y+k*3.5);c.scale(pop,pop);c.translate(-a,-y-k*3.5);
  }
  outlined(c,s,a,y,col,k,2);c.restore();
  outlined(c,'CHAIN',x+17,b+4,chainGlow>.1?white:gold,1,1);
  box(c,x-1,b+14,36,4,ink);box(c,x,b+15,34*comboTime/2.65,2,col);c.restore();
 }
 if(between>2.3)return;
 if(between>0){
  const m=marks[marks.length-1];
  const w=Math.min(W-16,unit*.92),h=round(unit*.283),top=H*.335;
  box(c,W/2-w/2,top,w,h,'#190f31e6');
  box(c,W/2-w/2,top,w,1,gold);box(c,W/2-w/2,top+h,w,1,pink);
  const k=unit>287?3:2;
  outlined(c,banner,W/2,top+h*.135,gold,k,1);
  ['TIME','CHAIN','CLEAN'].forEach((key,i)=>{
   let x=W/2+(i-1)*w*.315,ok=m.flags[i],color=ok?mint:'#ccabc8';
   label(c,key,x,top+h*.535,color,1,true,1);
   label(c,[m.time.toFixed(1)+'S',String(m.chain),ok?'OK':'--'][i],x,top+h*.755,ok?white:color,1,true,1);
   box(c,x-w*.109,top+h*.923,w*.218,2,ok?mint:'#643958');
  });
 }else if(bannerTime>0&&!boss&&!cutIn){
  let k=clamp(floor(unit/108),2,4);
  outlined(c,banner,W/2,H*.216,gold,k,1);
 }
}
