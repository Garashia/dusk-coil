'use strict';
// One real-time clock for the impact art. Stage time, projectiles and the
// combo timer stay in simulation time, including on displays above 60 Hz.
const hitStyles={
 cut:    {hold:.036,force:1,accent:cyan},
 sweep:  {hold:.052,force:2,accent:mint},
 armor:  {hold:.082,force:3,accent:sun},
 head:   {hold:.112,force:4,accent:cyan},
 release:{hold:.126,force:5,accent:sun},
 queen:  {hold:.190,force:6,accent:'#ffac38'}
};
let contact=null,cutIn=null,comboPing=0,comboMark=0,impactNoise=null;
function clearImpact(){
 contact=cutIn=null;comboMark=comboPing=frozen=0;
}
function hitClock(dt){
 if(quiet){if(contact||cutIn||frozen)clearImpact();return dt}
 if(contact){
  contact.age+=dt;
  if(contact.age>contact.hold+(contact.final?1.42:.68))contact=null;
 }
 if(cutIn&&(cutIn.age+=dt)>.69)cutIn=null;
 comboPing=Math.max(0,comboPing-dt);
 const held=Math.min(frozen,dt);
 frozen-=held;
 const live=dt-held;
 // Ease out of the final strike only after all threats have been cleared.
 if(between>0&&contact?.final)return live*(.26+.74*smooth((contact.age-contact.hold)/.61));
 return live;
}
function impactSound(style,force,delay){
 if(!master||muted||document.hidden)return;
 if(!impactNoise){
  const n=audio.sampleRate;
  impactNoise=audio.createBuffer(1,n,n);
  const samples=impactNoise.getChannelData(0),noise=rng(1767);
  for(let i=0;i<n;i++)samples[i]=noise()*2-1;
 }
 const t=audio.currentTime,source=audio.createBufferSource();
 const eq=audio.createBiquadFilter(),gain=audio.createGain();
 source.buffer=impactNoise;
 const length=.066+force*.046+(style==='queen'?.22:0);
 eq.type='lowpass';
 eq.frequency.setValueAtTime(4800,t);
 eq.frequency.exponentialRampToValueAtTime(125,t+length);
 gain.gain.setValueAtTime(.0001,t);
 gain.gain.linearRampToValueAtTime(.15+force*.036,t+.004);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 source.connect(eq);eq.connect(gain);gain.connect(master);
 source.start(t);source.stop(t+length+.01);
 tone(1700,180,.032,.093,'square');
 tone(170+force*8,41,.095+force*.038,.15+force*.052,'sine',delay*.65);
 if(style==='release')tone(220,1320,.31,.16,'triangle',delay);
 if(style==='queen'){
  tone(84,27,.78,.56,'sine',delay);
  tone(127,34,.58,.15,'sawtooth',delay+.12);
 }
}
function hitBeat(style,x,y,sprite=null,width=0,mirror=false){
 const profile=hitStyles[style],force=profile.force;
 // One frame can destroy a guard, a carrier and a complete dragon.
 // Coalesce their pauses rather than queuing freezes on every link.
 if(style==='release'&&!quiet)cutIn={age:0,low:player.ay<.36,count:0};
 if(contact&&contact.age<contact.hold+.115&&force<=contact.force)return;
 if(force<=2&&bassCooldown>0)return;
 if(bassCooldown<=0||force>=5)impactSound(style,force,quiet?0:profile.hold);
 bassCooldown=force<3?.17:.115;
 if(quiet)return;
 frozen=Math.max(frozen,profile.hold);
 contact={...profile,style,x,y,age:0,sprite,size:width/unit,mirror,final:style==='queen',
  tilt:clamp((player.x-x)*.48,-.18,.18)-.36};
 if(contact.final)cutIn=null;
}
function facingRight(w,n){
 const a=w.speed*(w.age-n.i*.188)+w.phase+w.steer;
 const tangent=[cos(a-.94),-sin(a*.97),.74*cos(a*.74)*cos(a*.48)-.48*sin(a*.74)*sin(a*.48),cos(a-.51)][w.route];
 return tangent*w.side>0;
}
// Camera stays locked to the hit. Shake and push-in decay together.
// The HUD is drawn outside this transform.
function impactCamera(c){
 const h=contact;
 if(!h||quiet)return;
 const after=Math.max(0,h.age-h.hold),decay=1-smooth(after/(h.final?.7:.27));
 if(decay<=0)return;
 const strength=h.force*decay;
 const zoom=1+strength*(h.final?.033:.009);
 const j=h.age<h.hold?.16:1;
 const dx=strength*j*sin(after*104)*.84,dy=strength*j*cos(after*78)*.55;
 const x=clamp(h.x,.23,.77)*W,y=clamp(h.y,.23,.77)*H;
 c.translate(round((1-zoom)*x+dx),round((1-zoom)*y+dy));c.scale(zoom,zoom);
}
function impactSky(c){
 const h=contact;
 if(!h||quiet)return;
 const after=Math.max(0,h.age-h.hold);
 const fade=1-smooth(after/(h.final?.78:.24));
 if(fade<=0)return;
 c.save();c.globalAlpha=fade*(h.force>=5?.64:h.force*.097);
 box(c,0,0,W,H,'#120e30');
 if(h.force>=2){
  const x=h.x*W,y=h.y*H;
  c.globalAlpha=fade*.54;
  for(let i=0;i<38;i++){
   const a=i*2.39996,l=cos(a),m=sin(a);
   const edge=Math.min((l<0?-x:W-x)/(l||1e-6),(m<0?-y:H-y)/(m||1e-6));
   const start=edge*(.56+.38*((i*17)%39)/39)+after*unit*.98;
   if(start>=edge||start<unit*.18)continue;
   const u=x+l*edge,v=y+m*edge,k=1+i%4;
   poly(c,i%5===0?h.accent:i%2?'#8d63ee':'#df527b',u-k*m,v+k*l,u+k*m,v-k*l,x+l*start,y+m*start);
  }
 }
 c.restore();
}
function orbitStroke(c,x,y,r,aspect,angle,span,color,width=1){
 let a=x+cos(angle)*r,b=y+sin(angle)*r*aspect;
 const n=clamp(Math.ceil(r*span*.18),4,48);
 for(let i=1;i<=n;i++){
  const theta=angle+span*i/n,u=x+cos(theta)*r,v=y+sin(theta)*r*aspect;
  dotLine(c,a,b,u,v,color,width);a=u;b=v;
 }
}
// A broken elliptical pressure front leaves the center open for the target.
function shockRings(c,x,y,r,angle,accent){
 for(let i=0;i<4;i++){
  const a=angle+i*pi/2;
  orbitStroke(c,x,y,r,.67,a,1.12,accent,2);
  orbitStroke(c,x,y,r*.94,.67,a+.23,.76,white);
  orbitStroke(c,x,y,r*1.12,.67,a+.86,.28,accent);
 }
}
const silhouettes=new WeakMap();
function hitMask(sprite){
 if(!silhouettes.has(sprite)){
  const c=surface(sprite.width,sprite.height);
  c.drawImage(sprite,0,0);c.globalCompositeOperation='source-in';
  box(c,0,0,sprite.width,sprite.height,'#fff4b3');
  silhouettes.set(sprite,c.canvas);
 }
 return silhouettes.get(sprite);
}
function struckArmor(c,h,x,y,t){
 if(!h.sprite||t>.26)return;
 const w=clamp(h.size,.096,.37)*unit,mask=hitMask(h.sprite);
 c.save();c.translate(round(x),round(y));if(h.mirror)c.scale(-1,1);
 if(t<=0){
  draw(c,mask,-2,0,w);draw(c,mask,2,0,w);
  draw(c,h.sprite,0,0,w);
  c.globalAlpha=.55*(1-h.age/h.hold);draw(c,mask,0,0,w);
 }else{
  // Let four strips of the actual armor peel away under the diagonal cut.
  const f=t/.26,dh=w*h.sprite.height/h.sprite.width;
  c.globalAlpha=1-f;
  for(let i=0;i<4;i++){
   const sx=floor(i*h.sprite.width/4),sw=floor((i+1)*h.sprite.width/4)-sx;
   const dx=w*((i-2)*.25+(i-1.5)*f*.42),dy=dh*(-.5+(i%2?.43:-.43)*f+.33*f*f);
   c.drawImage(h.sprite,sx,0,sw,h.sprite.height,round(dx),round(dy),round(w/4),round(dh));
  }
 }
 c.restore();
}
function aftershock(c){
 const h=contact;if(!h||quiet)return;
 const x=h.x*W,y=h.y*H,t=h.age-h.hold;
 const f=Math.max(0,t)/(h.final?1.2:.56);
 if(f>=1)return;
 const force=h.force,r=unit*(.074+force*.022);
 const cut=h.style!=='release',accent=h.accent;
 c.save();
 if(f<.38)shine(c,x,y,r*1.55,accent,.49*(1-f/.38));
 struckArmor(c,h,x,y,t);
 if(cut&&t<.186){
  const k=1-smooth(Math.max(0,t)/.186);
  const size=r*(1.35+.75*smooth(h.age/h.hold));
  c.save();c.translate(x,y);c.rotate(h.tilt);
  c.globalAlpha=k;
  const w=unit*(.006+.003*force)*k;
  const slash=(distance,thickness,color)=>poly(c,color,-distance,0,0,-thickness,distance,0,0,thickness);
  slash(size*1.17,w*1.29,'#341438');
  slash(size*1.15,w,accent);
  slash(size,w*.57,white);
  for(const sign of [-1,1])ray(c,sign*size*.17,sign*w*1.65,sign*size*.84,sign*w*1.65,accent);
  c.restore();
  impact(c,x,y,r*.73,h.tilt+pi*.5,white);
 }
 if(t>=0){
  c.globalAlpha=1-f;
  shockRings(c,x,y,r*(.56+2.32*Math.sqrt(f)),h.tilt+f*.74,accent);
  if(force>2)shockRings(c,x,y,r*(.24+1.58*Math.sqrt(f)),.85-f*.78,sun);
  const range=r*(h.final?3.35:2.15);
  for(let i=0;i<9+force*4;i++){
   const angle=i*2.4+h.tilt,dx=cos(angle),dy=sin(angle);
   const d=range*(.48+(i*47%31)/49);
   const len=d*(.14+f*(2-f)),trail=d*(.072+.20*(1-f));
   const fall=r*(.35+i%4*.23)*f*f;
   const a=x+dx*len,b=y+dy*len+fall;
   const col=i%4===0?'#ff6846':i%3?accent:white;
   ray(c,a,b,a-dx*trail,b-dy*trail-fall*.15,col,i%4?1:3);
   if(i%3===0){
    const width=(1-f)*(.006+i%5*.002)*unit;
    impact(c,a,b,width*2,angle+f*9,col);spark(c,a,b,1,white);
   }
  }
  if(h.final&&f>.12){
   for(let i=0;i<8;i++){
    const k=f*1.47-.19-i*.055;
    if(k<0||k>.48)continue;
    const px=x+cos(i*2.39)*r*(.68+i*.089),py=y+sin(i*2.39)*r*.82;
    const w=r*(.1+Math.sqrt(k)*.4);
    c.globalAlpha=(1-k/.48)*.88;
    shine(c,px,py,w*2.45,'#ff5728');
    ellipse(c,px,py,w,w,flame);ellipse(c,px,py,w*.75,w*.75,sun);
    impact(c,px,py,w*2,i+.58,white);impact(c,px,py,w*1.5,i+2.16,white);
   }
  }
 }
 c.restore();
}
// Draw a loose ring of luminous fragments on ordinary hits. The nearest
// tip follows the outgoing shot, leaving the core of the laser readable.
function strikeSparks(c,x,y,k,angle,color){
 if(quiet)return;
 const extent=unit*(.021+.064*(1-k));
 for(let i=0;i<6;i++){
  const a=angle+i*1.047,dist=extent*(i%2?.82:1.24);
  ray(c,x+cos(a)*dist,y+sin(a)*dist,x+cos(a)*dist*(1-.55*k),y+sin(a)*dist*(1-.55*k),i%2?color:white);
 }
}
function wingTrail(c){
 if(quiet||!tracks.length)return;
 const n=tracks.length,hot=boosted();
 c.save();
 for(let i=0;i<n-1;i++){
  const a=tracks[i],b=tracks[i+1],k=a.t/.19;
  c.globalAlpha=k*.62;
  for(let side of [-1,1]){
   const px=a.px*W+side*a.span*unit,py=a.py*H;
   const qx=b.px*W+side*b.span*unit,qy=b.py*H;
   if(Math.hypot(qx-px,qy-py)<.38)continue;
   ray(c,px,py,qx,qy,hot?pink:'#5965fc',2+4*k);
   ray(c,px,py,qx,qy,hot?gold:mint,1+k);
  }
 }
 c.restore();
}
// Rasterise lettering once. Drawing individual rotated pixels produces seams.
const letterCache=new Map();
function actionWord(c,word,maxWidth,maxHeight){
 const k=4,spacing=5,weight=2;
 if(!letterCache.has(word)){
  const w=(5*k+spacing+weight)*word.length-spacing+8,h=7*k+12;
  const g=surface(w,h);
  label(g,word,4,8,'#671333',k,false,weight,spacing);
  label(g,word,4,6,flame,k,false,weight,spacing);
  for(let x=-2;x<=2;x+=2)for(let y=-2;y<=2;y+=2)
   label(g,word,4+x,3+y,ink,k,false,weight,spacing);
  const fill=g.createLinearGradient(0,3,0,31),finish=word==='FINISH!';
  fill.addColorStop(0,'#fffbd4');fill.addColorStop(.46,finish?'#ffe771':'#fff3d3');
  fill.addColorStop(.47,finish?'#ffad2e':'#ffb049');fill.addColorStop(1,finish?'#ff7131':'#ffde78');
  label(g,word,4,3,fill,k,false,weight,spacing);
  letterCache.set(word,g.canvas);
 }
 const bitmap=letterCache.get(word);
 const size=Math.min(maxWidth,maxHeight*bitmap.width/bitmap.height);
 c.save();c.transform(1,0,-.22,1,0,0);draw(c,bitmap,0,0,size);c.restore();
}
function cutaway(c){
 if(!cutIn||quiet)return;
 const t=cutIn.age,enter=smooth(t/.108),exit=smooth((t-.48)/.21);
 const w=Math.min(W*1.12,unit*1.82),h=round(unit*.19);
 const y=H*(cutIn.low?.685:portrait?.242:.272);
 const slide=1-enter-exit;
 c.save();c.translate(W*.5-w*slide,y);c.transform(1,-.054,0,1,0,0);
 c.globalAlpha=clamp(enter-exit,0,1);
 poly(c,'#170f35',-w*.52,-h*.52,w*.53,-h*.52,w*.44,h*.52,-w*.57,h*.52);
 poly(c,'#8c1846',-w*.5,-h*.46,w*.5,-h*.46,w*.38,h*.47,-w*.55,h*.47);
 poly(c,'#db3540',-w*.42,-h*.47,w*.51,-h*.47,w*.25,h*.12,-w*.5,h*.36);
 for(let i=0;i<24;i++){
  const x=w*((i*.368+t*1.62)%1-.58),yy=h*((i*.7513)%1-.48);
  box(c,x,yy,.14*w,1,i%3?'#ff7834':'#ffdc55');
 }
 box(c,-w*.53,-h*.53,w*1.07,2,sun);box(c,-w*.56,h*.5,w,2,white);
 if(cutIn.count){
  const note=cutIn.count+' KO!',side=cutIn.low?-1:1;
  const cx=round(w*.27),cy=round(side*(h*.5+7)),half=note.length*4+4;
  poly(c,ink,cx-half+3,cy-7,cx+half+3,cy-7,cx+half-3,cy+7,cx-half-3,cy+7);
  label(c,note,cx,cy-3,gold,1,true,1);
 }
 const sx=-w*(portrait?.31:.284)+w*(t-.32)*.044;
 c.save();c.translate(sx,0);c.rotate(-.12);
 plume(c,-h*.36,0,-h*1.65,h*.17,h*.21,t*1.4,false);
 draw(c,sprites.fox[0],0,0,h*1.72);c.restore();
 c.save();c.translate(w*.137,0);
 actionWord(c,'OVERDRIVE',w*.538,h*.92);
 c.restore();c.restore();
}
function finishLettering(c,h){
 const t=h.age-h.hold;
 if(t<.24||t>1.33)return;
 const k=clamp(floor(unit/48),4,8),f=smooth((t-.24)/.12),out=smooth((t-1.04)/.29);
 const x=W*.5+unit*((1-f)*-.22+out*.22),y=H*.40;
 c.save();
 c.globalAlpha=f*(1-out);c.translate(x,y);c.rotate(-.086);
 const w=k*25;
 for(let i=0;i<8;i++)box(c,-w-11-i*3,-k*3.4+i*k,2*w+22+i*4,round(k*.58),i%2?'#dc2752':'#7a1950');
 actionWord(c,'FINISH!',Math.min(W*.88,k*42),k*9.7);
 spark(c,w*.81,-k*3,5,white);spark(c,-w*.86,k*3,3,white);
 c.restore();
}
function impactOverlay(c){
 if(quiet)return;
 if(contact?.final){
  const h=contact;
  const k=(1-smooth((h.age-1.18)/.34))*smooth(h.age/.105);
  const height=round(k*unit*.048);
  box(c,0,0,W,height,ink);box(c,0,H-height,W,height,ink);
  finishLettering(c,h);
 }else if(between<=0||between>2.3)cutaway(c);
}
function comboBurst(c,x,y){
 if(quiet||comboPing<=0)return;
 const f=1-comboPing/.55;
 c.save();c.globalAlpha=(1-smooth((f-.62)/.38))*.91;
 const color=comboMark>=30?sun:cyan;
 const w=21+24*f;
 for(let i=0;i<12;i++){
  const a=i*pi/6+.41;
  ray(c,x+w*cos(a),y+w*sin(a)*.78,x+w*.76*cos(a),y+w*.76*sin(a)*.78,i%3?color:white);
 }
 c.restore();
}
function titleShock(c,x,y,t){
 const f=(t*.66+.08)%1;
 c.save();c.globalAlpha=(1-f)*.84;
 const r=unit*(.044+.235*Math.sqrt(f));
 for(let i=0;i<2;i++){
  const a=i*pi+.41+f*.92;
  orbitStroke(c,x,y,r,.96,a,2.26,i?cyan:pink,2);
  orbitStroke(c,x,y,r*.94,.96,a+.32,1.81,white);
 }
 c.restore();
}
