'use strict';
// All art is drawn directly on an integer grid. No textures, images or fonts are fetched.
const $=id=>document.getElementById(id);
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)), pi=Math.PI, {sin,cos,round,floor,abs}=Math;
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function surface(w,h,el=document.createElement('canvas')){
 el.width=w;el.height=h;
 const ctx=el.getContext('2d');ctx.imageSmoothingEnabled=false;return ctx;
}
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function dotLine(c,x,y,u,v,color,width=1){
 const n=Math.max(1,Math.ceil(Math.max(abs(x-u),abs(y-v))));
 for(let i=0;i<=n;i++)box(c,x+(u-x)*i/n,y+(v-y)*i/n,width,width,color);
}
function poly(c,col,...pts){
 let min=Infinity,max=-Infinity;
 for(let i=1;i<pts.length;i+=2){min=Math.min(min,pts[i]);max=Math.max(max,pts[i])}
 for(let y=Math.floor(min);y<max;y++){
  const hits=[];
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
   let a=pts[i+1],b=pts[j+1];
   if((a>y+.5)!=(b>y+.5))hits.push(round(pts[i]+(pts[j]-pts[i])*(y+.5-a)/(b-a)));
  }
  hits.sort((a,b)=>a-b);
  for(let i=0;i<hits.length;i+=2)box(c,hits[i],y,hits[i+1]-hits[i],1,col);
 }
}
function ellipse(c,x,y,w,h,col){
 for(let i=-floor(h);i<=h;i++){let l=round(w*Math.sqrt(1-i*i/(h*h)));box(c,x-l,y+i,l*2+1,1,col)}
}
function draw(c,s,x,y,w,h=w*s.height/s.width){
 const a=Math.max(1,round(w)),b=Math.max(1,round(h));
 c.drawImage(s,round(x-a/2),round(y-b/2),a,b);
}
const ink='#1d1230',white='#fff8d9',gold='#ffd65b',mint='#7ffff0';
function spark(c,x,y,n,col=white){box(c,x-n,y,n*2+1,1,col);box(c,x,y-n,1,n*2+1,col);if(n>2)box(c,x-1,y-1,3,3,col)}
const chars={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010601111e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e','+':'0004041f040400','-':'0000001f000000','!':'04040404040004','/':'01010204081010',':':'00040000000400','×':'00110a040a1100'
};
function label(c,str,x,y,col=white,k=1,center=false,weight=0,spacing=1){
 const inc=5*k+spacing+weight;
 if(center)x-=floor((inc*str.length-spacing)/2);
 for(let ch of str){
  const g=chars[ch];
  if(g)for(let i=0;i<7;i++){
   let row=parseInt(g.slice(i*2,i*2+2),16);
   for(let j=0;j<5;j++)if(row&(16>>j))box(c,x+j*k,y+i*k,k+weight,k,col);
  }x+=inc;
 }
}
function stamp(c,rows,palette,x=0,y=0){
 rows.forEach((row,i)=>[...row].forEach((k,j)=>{if(palette[k])box(c,j+x,i+y,1,1,palette[k])}));
}
const symbols={
 cup:['...yyyyyyyyy...','yyywwwwwyyyyyyy','y..ywwwyyyyg..y','y..ywyyyyygg..y','yy.yyyyyyygg.yy','.yyyyyyyyyggyy.','...ggyyyyggg...','....ggyyygg....','......gyg......','......gyg......','.....gyyyg.....','....wwyyyyg....','...yyyyyyyyg...','...ggggggggg...'],
 play:['xx........','xxx.......','xxxxx.....','xxxxxx....','xxxxxxxx..','xxxxxxxxxx','xxxxxxxx..','xxxxxx....','xxxxx.....','xxx.......','xx........'],
 pad:['..wwwwwwwwwwww..','.wwwwwwwwwwwwww.','.wwwxwwwwwwwxww.','wwwwxwwwwwwxxwww','wwxxxxxwwxwwwwww','wwwwxwwwxxwwwwww','wwwwxwwwwwwwwwww','wwwwwwwwwwwwwwww','wwwww......wwwww','www..........www'],
 sound:['.....w....w..','....ww.....w.','...www..w...w','wwwwww...w..w','wwwwww...w..w','wwwwww...w..w','wwwwww...w..w','...www..w...w','....ww.....w.','.....w....w..'],
 mute:['.....w.......','....ww.......','...www..w...w','wwwwww...w.w.','wwwwww....w..','wwwwww....w..','wwwwww...w.w.','...www..w...w','....ww.......','.....w.......'],
 expand:['wwwww..wwwww','wwwww..wwwww','ww........ww','ww........ww','ww........ww','............','............','ww........ww','ww........ww','ww........ww','wwwww..wwwww','wwwww..wwwww'],
 shrink:['...ww..ww...','...ww..ww...','...ww..ww...','wwwww..wwwww','wwwww..wwwww','............','............','wwwww..wwwww','wwwww..wwwww','...ww..ww...','...ww..ww...','...ww..ww...'],
 pause:['www..www','www..www','www..www','www..www','www..www','www..www','www..www','www..www','www..www'],
 bolt:['......wwyy...','.....wwyy....','....wwyy.....','...wwyy......','..wwyy.......','.wwyyyyyyyyy.','.yyyyyyyyyg..','.....yyyg....','....yyyg.....','...yyyg......','...yg........','..g..........']
};
function icon(cv,key){
 let s=symbols[key];stamp(surface(s[0].length,s.length,cv),s,{y:gold,g:'#ff853b',w:white,x:'#36173c'});
}
for(const e of document.querySelectorAll('[data-icon]'))icon(e,e.dataset.icon);
function makeLogo(){
 const letters={
 D:['111111100','111111110','111000111','111000111','111000111','111000111','111000111','111111110','111111100'],
 U:['111000111','111000111','111000111','111000111','111000111','111000111','111000111','111111111','011111110'],
 S:['011111111','111111111','111000000','111111110','011111111','000000111','000000111','111111111','111111110'],
 K:['111000111','111001111','111011110','111111100','111111000','111111100','111011110','111001111','111000111'],
 C:['011111111','111111111','111000000','111000000','111000000','111000000','111000000','111111111','011111111'],
 O:['011111110','111111111','111000111','111000111','111000111','111000111','111000111','111111111','011111110'],
 I:Array(9).fill('111'),L:[...Array(7).fill('11100000'),'11111111','11111111']};
 let raw=surface(258,46),x=10;
 for(let l of 'DUSK COIL'){
  if(l===' '){x+=8;continue}
  const shape=letters[l];
  for(let y=0;y<27;y++)for(let i=0;i<shape[0].length;i++)if(shape[floor(y/3)][i]==='1')box(raw,x+i*3+floor((26-y)*.24),4+y,3,1,'white');
  x+=shape[0].length*3+4;
 }
 const w=x+13,c=surface(w,46,$('logo'));
 function layer(off,r,col){
  let copy=surface(w,46);
  for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(abs(a)+abs(b)<=r*1.65)copy.drawImage(raw.canvas,a,b);
  copy.globalCompositeOperation='source-in';box(copy,0,0,w,46,col);c.drawImage(copy.canvas,-floor(off*.27),off);
 }
 for(let j=8;j>=0;j--)layer(j,3,'#190e30');
 for(let j=6;j>=3;j--)layer(j,1,j===6?'#912244':'#de3b44');
 layer(1,2,'#331335');
 const g=c.createLinearGradient(0,4,0,31);
 ['#fffef0','#fff7d5','#fff1ae','#ffdf70','#ffce53','#ffa132','#ff6d30','#ff4839'].forEach((col,i)=>g.addColorStop(i/7,col));
 layer(0,0,g);
 const d=raw.getImageData(0,0,258,46).data,at=(a,b)=>d[4*(b*258+a)+3];
 for(let j=4;j<=30;j++)for(let i=0;i<w;i++)if(at(i,j)){
  if(!at(i,j-1)||!at(i-1,j))box(c,i,j,1,1,j<17?'#fffef2':'#ffe579');
  else if(!at(i,j+1)||!at(i+1,j))box(c,i,j,1,1,j<17?'#e49242':'#bc3343');
  else if(j===16)box(c,i,j,1,1,'#fff09d');
 }
 for(let [a,b] of [[21,4],[w-36,5],[w*.45,28]])spark(c,round(a),b,4);
}
makeLogo();
// A small courier with a brass flight visor and a twin-engine harness.
function fox(frame=0) {
 const c=surface(70,54);
 const p=(color,...a)=>poly(c,color,...a),k=ink,m='#64304c',r='#dc2841',o='#ff7b22',h='#ffc147',w='#fff0bf',b='#465184',v='#91b9d2',t='#13d9da';
 // boots and rear leg
 p(k,34,29,46,29,51,39,44,47,33,43,30,37);
 p(b,38,31,44,35,47,39,43,44,37,41);
 p(v,41,34,45,35,46,38,42,38);
 // fox tail
 p(k,33,38,24,48,14,50,4,47,0,39,8,41,14,38,23,36,29,31);
 p(m,31,38,22,46,14,48,6,46,3,41,14,42,26,35);
 p(o,29,36,23,43,15,45,10,41,22,38,26,34);
 p(w,16,40,14,43,18,45,13,47,6,45,3,41,9,43);
 // suit
 p(k,29,21,49,20,49,31,40,39,30,43,21,35);
 p('#246792',31,23,47,23,46,30,38,37,29,40,23,34);
 p(t,36,28,46,29,40,31,35,31);
 p(k,34,31,26,30,17,37,20,42,29,43,34,37);
 p(b,28,32,32,33,28,40,22,40,20,38);
 p(v,21,37,28,32,31,33,25,36);
 box(c,30,34,8,3,m);box(c,30,34,5,2,h);
 // near turbine
 p(k,12,28,23,22,31,24,32,30,23,38,15,37,11,33);
 p(b,14,29,23,24,29,25,30,29,23,35,16,35);
 p(v,14,29,23,24,28,25,26,27,16,31);
 p(w,16,28,22,24,26,25,21,27);
 p(k,14,29,18,29,22,34,21,37,14,36,12,32);
 p(t,13,31,16,31,20,35,16,35);
 // bandanna
 let z=frame*2;
 p(k,39,20,28,19,19,14+z,9,14+z,1,9+z,5,17+z,1,20+z,13,23+z,21,21+z,30,26,42,28);
 p(r,37,22,28,21,19,16+z,8,16+z,4,13+z,8,18+z,5,20+z,12,21+z,21,19+z,31,24);
 p('#ff6a36',27,21,20,16+z,11,16+z,17,18+z,20,18+z);
 // far ear, head, front muzzle
 p(k,43,13,56,1,57,12,61,17,61,20,66,20,66,24,60,28,48,30,33,27,29,24,32,21,29,20,32,15,27,3,36,5,42,9);
 p(o,46,11,54,5,54,13);
 p('#ac3641',30,6,38,10,44,10,52,10,59,17,59,22,48,27,35,25,32,24,36,21,32,19,35,15);
 p(o,31,6,41,11,49,10,56,13,59,20,50,25,43,26,36,23,40,20,35,20,37,15);
 p(h,32,7,40,10,49,10,56,13,47,12,39,13);
 p(k,32,8,39,12,36,16);
 p('#ffbd74',34,10,37,12,36,14);
 p(w,44,20,50,22,57,19,58,21,64,21,60,26,52,28,45,27,41,24,46,24);
 box(c,61,20,5,3,k);box(c,62,20,2,1,v);
 box(c,35,15,16,4,k);
 p(k,45,12,57,12,61,15,61,20,56,23,48,22,45,19);
 p('#007292',47,14,56,14,59,16,59,19,55,21,49,20,47,18);
 p(t,47,14,55,14,50,19,47,18);
 p(white,50,14,53,14,49,18,48,17);
 box(c,56,15,2,2,mint);
 ellipse(c,41,17,5,5,k);ellipse(c,41,17,3,3,b);box(c,40,15,3,3,h);box(c,40,15,2,1,w);
 p(k,34,24,42,25,51,28,48,32,39,31,32,28);
 p(r,35,25,40,26,49,29,46,30,38,29);
 box(c,37,26,4,1,'#ff9955');
 // glove and ion cannon
 p(k,32,29,40,29,44,32,50,30,58,33,55,38,44,41,37,39,32,35);
 p(b,34,31,39,31,43,34,49,33,50,38,41,39,36,36);
 box(c,35,31,5,2,v);
 p(k,45,31,54,28,66,28,69,30,69,35,57,38,48,38);
 box(c,50,31,15,5,b);box(c,54,30,11,2,v);box(c,55,30,6,1,w);box(c,57,33,6,2,t);box(c,65,30,2,5,t);
 box(c,47,34,5,4,k);box(c,48,34,3,3,o);
 return c.canvas;
}
function pilot(){
 const c=surface(39,32);
 let p=(color,...a)=>poly(c,color,...a);
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(39,0);c.scale(-1,1)}
  p(ink,20,13,10,14,6,11,0,22,10,20,10,28,17,28,20,22);
  p('#7a80a6',15,16,7,14,3,20,13,18);
  p('#fff0b3',13,16,8,14,6,16);
  p(ink,20,6,15,6,8,0,9,10,7,13,11,13,9,15,16,18,20,18);
  p('#e05522',20,7,15,7,10,3,12,11,10,12,14,12,12,15,20,17);
  p('#ff9941',20,7,15,7,10,3,13,10,20,11);
  p(white,11,4,14,7,12,7);
  box(c,10,9,10,3,ink);box(c,10,10,4,1,mint);
  box(c,10,17,9,11,ink);box(c,11,18,6,7,'#495479');box(c,11,18,6,2,'#caddeb');
  box(c,12,21,4,2,'#22a8c7');box(c,12,25,4,2,mint);
  c.restore();
 }
 box(c,14,15,11,3,'#fc3348');box(c,16,15,8,1,'#ff8557');
 p('#fc3348',17,15,9,16,3,12,5,16,1,17,9,19,18,17);
 box(c,18,20,3,3,gold);return c.canvas;
}
function coilHead(){
 const c=surface(64,54),p=(col,...pts)=>poly(c,col,...pts),k='#151432',d='#303463',s='#246886',b='#10b7bc',t='#44f4d0',h='#deffcf',r='#fe3455',g='#ffac2b';
 // swept horns and mandibles
 p(k,18,26,14,14,19,5,21,15,32,22);
 p(g,19,20,16,14,19,9,19,15,26,20);
 p(k,12,29,4,29,0,36,4,46,6,39,16,36);
 p('#e66639',11,31,5,31,2,36,4,41,5,36,14,35);
 p(h,11,31,5,31,3,34,8,33);
 p(k,35,38,30,48,15,52,22,45,23,38,17,41,10,40,7,37,8,29,15,21,26,15,37,14,49,20,54,30,46,38);
 p(d,35,34,28,46,21,49,25,44,25,36,10,37,11,30,23,20,35,17,47,21,51,31,44,35);
 p(white,32,39,29,45,20,49,26,44,26,40);
 p(g,34,39,29,45,23,47,29,42,29,39);
 p(k,40,22,50,12,63,9,57,20,49,26);
 p(s,44,22,51,14,60,12,56,18,48,24);
 p(t,45,21,51,14,60,12,53,16);
 p(k,43,28,62,23,58,32,50,35,56,37,44,41,32,39);
 p(s,45,30,59,26,56,31,46,35,52,37,42,39,36,38);
 p(t,46,29,59,26,52,30);
 p(b,10,31,17,22,25,18,36,16,45,20,48,27,41,35,31,38,24,35,18,37,12,35);
 p(s,16,33,36,21,46,23,47,27,39,35,32,37,22,34,16,36);
 p(t,12,29,18,22,26,18,37,16,42,19,30,20,23,25,17,27);
 p(h,14,26,19,21,28,18,23,21,20,24);
 p(k,16,23,16,29,26,26,40,20,39,28,32,34,22,34,18,31,16,36,11,34,11,30);
 p(r,21,30,37,23,34,29,30,32,24,32);
 p('#ff8627',22,30,34,26,30,30,24,32);
 box(c,26,29,4,2,white);
 p(t,9,31,16,25,16,31,13,34,9,34);
 box(c,10,32,3,2,s);box(c,13,29,2,2,h);
 p(k,26,20,35,10,48,6,54,0,52,11,44,20,33,24,20,27);
 p('#fc732a',29,20,36,12,48,8,52,4,49,12,43,18,32,22,24,25);
 p('#ffe575',28,22,36,12,48,8,52,4,46,12,40,16);
 p(white,30,19,36,12,46,9,37,14);
 p(k,36,34,42,27,46,31,40,36);
 box(c,41,31,3,2,t);box(c,17,34,3,2,gold);
 return c.canvas;
}
function vertebra(){
 const c=surface(30,34),p=(col,...pts)=>poly(c,col,...pts),k='#151231',d='#305078',b='#0a9ea8',t='#40f1c7';
 p(k,8,12,11,6,24,0,21,10,25,13,27,21,22,24,18,24,21,29,12,34,14,29,9,26,8,22);
 p('#fb7c34',13,7,21,3,17,11,11,11);
 p(white,13,7,20,4,15,9);
 p('#ff8c30',11,22,16,24,19,29,15,31,16,28,11,25);
 ellipse(c,15,16,13,11,k);ellipse(c,15,16,11,9,d);
 p(b,4,16,6,11,12,8,20,8,25,13,25,18,19,21,12,23,6,21);
 p(t,4,17,6,11,12,8,20,8,24,12,15,11,10,13,7,18);
 p(white,7,13,10,9,16,8,12,11);
 p(k,9,19,14,13,23,14,22,19,14,23);
 p('#fd4f36',12,19,15,15,21,15,19,18,15,21);box(c,15,16,4,2,gold);
 return c.canvas;
}
const sprites={fox:[fox(0),fox(1)],pilot:pilot(),head:coilHead(),orb:vertebra()};
for(const [id,s] of [['pilotTip',sprites.fox[0]],['enemyTip',sprites.head]]){
 surface(s.width,s.height,$(id)).drawImage(s,0,0);
}
function sky(w,h,hz,stage){
 const c=surface(w,hz+1),rand=rng(7351),u=Math.min(h,w*1.2);
 const colors=[
 ['#23193e','#4a286c','#914489','#e65c83','#ff9766','#ffd481'],
 ['#161638','#19386d','#376590','#a373b6','#fd8091','#ffc979'],
 ['#0d1839','#213364','#33509a','#8768b0','#f482a1','#ffda87'],
 ['#120d34','#291a5a','#662389','#b74688','#fa7055','#ffbd5e'],
 ['#22103b','#5a215e','#a63359','#ed524d','#ff9250','#ffd082']
 ][stage];
 const g=c.createLinearGradient(0,0,0,hz);
 colors.forEach((col,i)=>g.addColorStop([0,.24,.51,.68,.86,1][i],col));
 // Dithered, stepped sky bands
 const strip=surface(1,hz);box(strip,0,0,1,hz,g);
 for(let y=0;y<hz;y+=3){
  c.drawImage(strip.canvas,0,y,1,1,0,y,w,3);
  for(let x=(y%2)*2;x<w;x+=4)c.drawImage(strip.canvas,0,Math.max(0,y-3),1,1,x,y,1,1);
 }
 for(let i=0;i<w*hz/650;i++){
  const x=rand()*w,y=rand()*hz*.69;
  if(i%24===1)spark(c,x,y,i%7===0?2:1,'#fff5c4');else box(c,x,y,1,1,['#efcbd4','#f0a4b0','#9161a2','#9472b3'][i%4]);
 }
 let sunY=round(hz-.092*u),rad=round(.135*u),cx=round(w*.5);
 const glow=c.createRadialGradient(cx,sunY,rad*.65,cx,sunY,rad*2.6);
 glow.addColorStop(0,'#ffec70d9');glow.addColorStop(.5,'#ff92594d');glow.addColorStop(1,'#ff8e4500');
 box(c,0,0,w,hz,glow);
 for(let y=-rad;y<=rad;y++){
  let q=y/rad;
  if(q>-.21 && ((y+round(.04*rad))%Math.max(4,round(rad*.18)))<2+floor(q*3))continue;
  let side=round(Math.sqrt(rad*rad-y*y));
  box(c,cx-side,sunY+y,2*side+1,1,q<-.25?'#fff7bd':q<.1?'#ffe989':q<.4?'#ffda60':'#ffb14c');
 }
 // Pixel cloud banks, with a sunlit edge, broken into thin wind-swept strips.
 function cloud(x,y,l,th,base,light,shade){
  const humps=Array.from({length:8},()=>[rand()*.8+.1,rand()*.16+.07,rand()*.72+.28]);
  for(let a=0;a<l;a+=2){
   const f=a/l;
   let height=round(Math.max(...humps.map(([b,r,m])=>Math.sqrt(Math.max(0,1-((f-b)/r)**2))*m))*th*Math.pow(sin(pi*f),.65));
   if(height<1)continue;
   box(c,x+a,y-height,2,height,base);
   box(c,x+a,y-height,2,Math.min(height,1+floor(height/6)),light);
   if(height>4)box(c,x+a,y-round(height*.38),2,round(height*.38),shade);
  }
  for(let i=0;i<14;i++){
   box(c,x+l*(rand()-.15),y+rand()*th*.5,l*(rand()*.32+.05),1+floor(rand()*2),i%3?shade:light);
  }
 }
 for(const side of [0,1]){
  c.save();if(side){c.translate(w,0);c.scale(-1,1)}
  cloud(-w*.1,hz*(.46+side*.07),w*.38,u*.085,'#ab518d','#e06a8d','#8b4184');
  cloud(w*.04,hz*(.67-side*.09),w*.28,u*.048,'#ee7585','#ffa879','#ca5889');
  cloud(-w*.08,hz*(.79-side*.035),w*.39,u*.092,'#ff8e73','#ffcb7b','#f77978');
  cloud(w*.22,hz*(.845+side*.04),w*.18,u*.034,'#ff9970','#ffce7f','#fc875d');
  for(let i=0;i<22;i++)box(c,w*rand()*.44,hz*(.68+rand()*.3),rand()*w*.075,1,rand()<.4?'#ffca82':'#ff8f76');
  c.restore();
 }
 for(let i=0;i<3;i++){
  let col=['#d56271','#a84a70','#713769'][i],hgt=[.085,.067,.045][i];
  for(let x=0;x<w;x++){
   let z=x/u;
   let a=(1+sin(13*z+3*i)*.24+sin(36*z+6*i)*.3+sin(54*z+2*i)*.17+sin(91*z)*.08+rand()*.08);
   let dy=round(u*hgt*a*(.2+1.6*abs(x/w-.5)));
   box(c,x,hz-dy,1,dy+1,col);
  }
 }
 return c.canvas;
}
function spire(seed,dark=0){
 let c=surface(56,74),rand=rng(seed);
 const [base,shadow,mid,lit,top]=[
 ['#703161','#502655','#ae465e','#e76a57','#ffac63'],['#3b224c','#271b41','#64316a','#ad4a65','#e77459'],['#251936','#17142f','#3d244e','#71365c','#be5459']][dark];
 function slab(x,y,w,ht){
  let j=0;
  while(j<w){
   const l=Math.min(w-j,2+floor(rand()*6)),a=x+j,b=y+floor(rand()*5);
   let col=j<w*.37?lit:(rand()>.6?mid:base);
   box(c,a,b,l,ht,col);box(c,a,b,l,1,top);
   box(c,a+l-1,b+1,1,ht,shadow);
   for(let k=0;k<4;k++)box(c,a+floor(rand()*l),b+2+rand()*ht*.7,1,rand()*ht*.3,rand()<.5?shadow:mid);
   j+=l;
  }
  for(let i=0;i<ht;i+=9+floor(rand()*10))box(c,x-1,y+6+i,w+2,2,i%2?base:shadow);
 }
 slab(18,3,18+floor(rand()*10),72);
 slab(12,21+round(rand()*13),13,50);slab(34,33,12,42);
 slab(6,48,15,30);slab(41,56,11,21);slab(1,64,53,12);
 return c.canvas;
}
function cactus(){
 const c=surface(29,50);
 for(let [x,y,w,h] of [[11,1,6,49],[4,24,9,5],[1,12,5,15],[14,32,12,5],[23,19,5,16]]){
  box(c,x,y,w,h,'#201430');box(c,x+1,y-1,w-2,1,'#201430');box(c,x,y+1,1,h-2,'#ba4d62');box(c,x+1,y,1,h-2,'#653359');
 }
 box(c,12,1,3,1,'#ff9853');return c.canvas;
}
const rocks=[spire(3),spire(7,1),spire(44,2),cactus()];
function terrain(w,h,hz){
 const c=surface(w,h),u=Math.min(h,w*1.2);
 for(let j=0;j<2;j++){
  c.save();if(!j){c.translate(w,0);c.scale(-1,1)}
  for(const [place,size,n,base] of [[.32,.10,0,0],[.273,.158,0,0],[.19,.13,0,0],[.132,.248,0,.009],[.225,.114,1,.013],[.07,.31,1,.02],[.002,.40,2,.057]]){
   let height=u*size*(1+j*.09*sin(place*32));
   draw(c,rocks[n],w*place,hz+base*u-height/2,height*.76,height);
  }
  let rand=rng(895+j);
  for(let i=0;i<50;i++){
   let x=rand()*.36*w,y=round((.36-x/w)*.082*u);
   box(c,x,hz-y*rand(),u*rand()*.038,1.3*y+1,'#4b254f');
  }
  c.restore();
 }
 return c.canvas;
}
let W,H,horizon,scene,backdrop,cliffs,unit,portrait,short,camera,focal;
const V=THREE.Vector3,projected=new V();
function resizeScene(stage=0){
 const ratio=innerWidth/innerHeight;
 portrait=ratio<1;short=innerHeight<=580&&!portrait;
 H=round(clamp(innerHeight/2.65,270,430)); W=round(H*ratio);
 if(W<222){W=222;H=round(W/ratio)}
 if(W>880){W=880;H=round(W/ratio)}
 unit=Math.min(H,W*1.2);horizon=round(H*.625);
 scene=surface(W,H,$('screen'));
 backdrop=sky(W,H,horizon,stage);cliffs=terrain(W,H,horizon);
 camera=new THREE.PerspectiveCamera(60,W/H,.1,500);
 camera.updateMatrixWorld();focal=H*camera.projectionMatrix.elements[5]*.5;
}
// Three.js camera projects the ground and roadside scenery. The sky is an infinite layer.
function project(x,y,z){
 projected.set(x,y,-z).project(camera);
 return [(projected.x+1)*W/2,horizon-projected.y*H/2];
}
function landscape(c,t,dx=0,quiet=false){
 const u=unit,m=W*.5+dx,travel=t*2.25,h=horizon;
 c.drawImage(backdrop,0,0);
 if(!quiet)for(let i=0;i<10;i++){
  const x=(.03+((i*.429+t*.003)% .94))*W,y=H*(.035+i*.031);
  spark(c,x,y,round(1+sin(t*2+i)*.8),i%2?'#ffa4a2':'#fff9d3');
 }
 // glowing perspective floor
 const g=c.createLinearGradient(0,h,0,H);
 ['#ec756d','#9b3c6b','#57265e','#321d4f','#1d1638'].forEach((col,i)=>g.addColorStop([0,.067,.22,.57,1][i],col));
 box(c,0,h,W,H-h,g);
 for(let i=-32;i<=32;i++){
  const x=project(1.23*i,-1,1)[0]-W/2;
  dotLine(c,m,h,m+x*(H-h)/focal,H,abs(i)%4===0?'#9b4076':'#76346a');
 }
 for(let n=1;n<63;n++){
  const depth=(n-travel%1)*1.24;
  const [,y]=project(0,-1,depth);
  if(y<H)box(c,0,y,W,1,y<h+12?'#fa8277':'#ad437a');
 }
 c.drawImage(cliffs,0,0);
 // Several layers of passing roadside mesas, cacti and stones
 for(let j=0;j<2;j++){
  let side=j?1:-1;
  for(let n=18;n>=0;n--){
   let dist=(n+(1-(travel+j*1.63)%3/3))*3.4;
   const idx=(n+floor((travel+j*1.63)/3)+56)%16;
   const [x,y]=project(side*(1.86+.6*(idx%3))*W/H,-1,dist);
   let height=focal/dist*(idx%4===0?2:.38);
   if(y>H+u*.18||dist<1.4)continue;
   let s=idx%4===0?rocks[2]:idx%3===0?rocks[3]:rocks[1];
   let a=height*(s===rocks[1]?1.6:.69);
   c.save();c.translate(round(x+dx),round(y));c.scale(side,1);
   if(s===rocks[1])height*=.55;
   c.drawImage(s,-round(a*.5),-round(height),round(a),round(height));
   box(c,-a*.6,0,a*1.4,Math.max(1,height*.07),'#3a1a45');
   c.restore();
  }
 }
 if(!quiet)for(let i=0;i<34;i++){
  let a=((i*.321+travel*.034)%1)**2;
  let x=m+sin(42*i)*W*(.18+a*1.2),y=h+a*(H-h);
  dotLine(c,x,y,x+(x-m)*.04,y+(y-h)*.04,i%3?'#fb7863':'#ffbd68');
 }
}
function exhaust(c,x,y,l,by,t){
 const le=l*(.9+sin(t*34)*.12),end=x-le,dy=by*le;
 for(let [a,col] of [[1,'#fc3747'],[.79,'#ff8826'],[.49,'#fff086'],[.23,'#fffee6']]){
  const k=l*.105*a;
  poly(c,col,x-k,y-k,x+k,y+k,x-(le*a),y+dy*a);
 }
 for(let i=0;i<11;i++){
  let q=(i*.36+t*2)%1, xx=x-le*q;
  box(c,xx,y+dy*q+(i%3-1)*l*.11,1+floor((1-q)*2),1,i%2?gold:white);
 }
}
function splash(c,time,quiet){
 let t=quiet?0:time, u=unit, s=portrait?W:Math.min(W,1.83*H),cx=W/2;
 const path=portrait?
 [[.73,.469],[.865,.414],[.853,.35],[.69,.327],[.584,.382],[.523,.46],[.446,.43],[.406,.385]]:
 [[.697,.5],[.787,.423],[.895,.412],[.927,.521],[.858,.625],[.741,.64],[.634,.596],[.564,.621]];
 const coords=path.map(([x,y],i)=>new V(cx+s*(x-.5)+u*.009*cos(t*.81-i*.8),H*y+u*.012*sin(t*1.65-i*.9),i*1.5));
 const curve=new THREE.CatmullRomCurve3(coords);
 curve.arcLengthDivisions=55;
 let length=curve.getLength();
 for(let q=.99;q>.046;q-=Math.max(.012,(1-q*.78)*u*.074/length)){
  let v=curve.getPointAt(q),w=(1-q*.78)*u*.106;
  draw(c,sprites.orb,v.x,v.y,w);
 }
 let a=coords[0];
 draw(c,sprites.head,a.x,a.y,u*.244);
 const x=cx-s*(portrait?.244:.272)+sin(t)*u*.009,y=H*(portrait?.57:.555)+cos(t*2)*u*.013;
 const size=u*(portrait?.38:.334);
 c.save();c.translate(round(x),round(y));c.rotate(-.14);
 exhaust(c,-size*.26,size*.09,size*.64,.48,t);
 exhaust(c,.07*size,size*.21,size*.47,.5,t+.2);
 draw(c,sprites.fox[floor(t*6)%2],0,0,size);
 c.restore();
 for(let i=0;i<4;i++){
  let ax=x-size*(.2+i*.17),ay=y+size*(.03+sin(i*2.1)*.11);
  dotLine(c,ax,ay,ax-size*.16,ay+size*.04,i%2?'#fff1bb':'#ffb252');
 }
}
// Wave-specific enamel finishes on the same custom shell.
function enamel(sprite,scheme){
 const c=surface(sprite.width,sprite.height);
 c.drawImage(sprite,0,0);
 const px=c.getImageData(0,0,sprite.width,sprite.height),data=px.data;
 for(let i=0;i<data.length;i+=4){
  const [r,g,b]=[data[i],data[i+1],data[i+2]];
  if(g<75||g<r*1.3||b<80)continue;
  let mix=scheme===1?[g*.54,b*.8,Math.min(255,g*1.21+54)]:
   scheme===2?[g*.76,g*1.03,b*.44]:
   scheme===3?[g*.98,g*.56,b+57]:
   [g*1.25+17,g*.78,b*.28];
  for(let k=0;k<3;k++)data[i+k]=mix[k];
 }
 c.putImageData(px,0,0);return c.canvas;
}
const colorsets=[sprites,...[1,2,3,4].map(i=>({head:enamel(sprites.head,i),orb:enamel(sprites.orb,i)}))];
function crown(){
 const c=surface(72,62);
 for(let i=0;i<2;i++){
  c.save();
  if(i){c.translate(72,0);c.scale(-1,1)}
  poly(c,ink,22,28,2,16,18,17,9,3,29,16,31,33);
  poly(c,'#fe335f',24,27,9,19,22,21,14,9,26,17,29,32);
  poly(c,white,22,20,15,10,27,18);
  c.restore();
 }
 c.drawImage(colorsets[4].head,1,7);
 poly(c,ink,23,25,29,10,39,16,34,25,24,29);
 poly(c,mint,26,26,30,14,36,17,32,23);
 box(c,30,17,3,4,white);
 return c.canvas;
}
sprites.queen=crown();
