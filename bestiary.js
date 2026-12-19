'use strict';
// Name, field note, armor, relative wingspan, shell, trim, weapon
const roster=[
 ['ヒバネ','紫の群れを横になぞって連撃をつなぐ。',1,.081,'#9e4aff','#ff63ce'],
 ['ベニバチ','静止して狙い撃ち。予告線から横へ逃げる。',2,.099,'#fa3f36','#ffb52a','aim'],
 ['アオツバメ','高速で横切る。進む先に照準を置く。',1,.099,'#2564e7','#48eeff'],
 ['トウロウ','円を描く発電機。倒すと解放ゲージが増える。',1,.088,'#ff803d','#ffe34d'],
 ['カニバサミ','左右に二連弾。予告線の間が安全。',2,.115,'#d73256','#ff7451','fork'],
 ['イワガイ','殻を閉じる重装機。集中レーザーで貫く。',4,.116,'#486499','#ccdeff'],
 ['クラゲビ','漂いながら真下へ落とす弾を横移動で回避。',1,.092,'#8046ec','#ffa1f6','drop'],
 ['カザグルマ','回転する機雷。真っ先に撃つと周囲も爆発。',1,.093,'#30863f','#beff3f'],
 ['ホシグモ','開いた腕から扇状に3発。予告線の隙間へ。',2,.11,'#db3887','#ffcb31','fan'],
 ['ハチノス','飛兵を放つ母艦。金色の目印を狙って集中砲撃。',19,.2,'#da5131','#ffdb54'],
 ['ハートポッド','ふわりと降りる補給機。撃つとライフが1回復。',1,.106,'#139974','#6affbd'],
 ['ウツセミ','光の残像を残して位置を変える。移動後が狙い目。',1,.096,'#623bd0','#6abadf'],
 ['ユキボシ','氷の結晶。倒すと3秒間、敵と敵弾が減速。',1,.1,'#2279ce','#92fff8'],
 ['ツキガマ','弧を描いて折り返し、狙いを定めて撃つ。',2,.116,'#a1348b','#ffe284','aim'],
 ['機械竜','頭を集中攻撃。胴を切ると分裂。赤い輪から離れる。'],
 ['コイルクイーン','護衛を倒すと5方向の弾。解放で弾を消そう。']
];
function unitArt(type,frame){
 const c=surface(40,34),[, , , ,dark,light]=roster[type],f=frame?2:-1;
 const face=(x,y,w,h,col)=>ellipse(c,x,y,w,h,col);
 const tri=(...v)=>poly(c,...v);
 const gem=(x,y,w,h,color)=>{
  tri(ink,x-w-1,y,x,y-h-2,x+w+2,y,x,y+h+2);
  tri(color,x-w,y,x,y-h,x+w,y,x,y+h);
  tri(white,x-w*.55,y,x,y-h,x+1,y);
 };
 c.save();c.translate(20,17);
 if([7,8,12].includes(type)){
  const arms=type===7?4:type===8?5:6;
  if(frame)c.rotate(pi/arms);
  for(let j=0;j<arms;j++){
   c.rotate(2*pi/arms);
   if(type===7){
    tri(ink,0,2,-3,-15,10,-13,7,-4);
    tri(light,1,0,-1,-13,8,-11,5,-5);
    tri(dark,1,0,1,-8,8,-11,5,-5);
   }else if(type===8){
    tri(ink,-8,-4,0,-17,7,-4,3,1);
    tri(light,-6,-4,0,-14,5,-4,1,1);
    tri(dark,0,-14,5,-3,-4,0);
   }else{
    ray(c,0,0,0,-16,ink,6);ray(c,-5,-13,0,-8,ink,5);ray(c,5,-13,0,-8,ink,5);
    ray(c,0,0,0,-15,light,2);ray(c,-5,-13,0,-8,light,2);ray(c,5,-13,0,-8,light,2);
   }
  }
 }else for(let i=0;i<2;i++){
  c.save();if(i)c.scale(-1,1);
  if(type===2){
   tri(ink,-20,-9+f,-12,5,-3,7,0,16,3,0,-6,-6);
   tri(dark,-17,-6+f,-10,3,0,10,0,0);
   tri(light,-17,-6+f,-8,0,-1,1,-4,-3);
   tri(white,-17,-6+f,-9,-3,-7,0);
  }else if(type===3||type===10){
   tri(ink,-7,-4,-19,-10+f,-17,2+f,-11,6,-8,6);
   tri(light,-8,-2,-17,-6+f,-14,1+f,-8,4);
   tri(white,-9,-2,-17,-6+f,-11,0);
   if(type===3)gem(0,1,8,13,light);
   else{face(0,0,13,13,ink);face(0,0,11,11,light);face(0,1,9,9,dark)}
  }else if(type===4){
   tri(ink,0,-5,-15,-11,-20,0,-14,13,-8,5,-2,6);
   tri(dark,0,-3,-14,-9,-17,0,-14,10,-9,3,-3,5);
   tri(light,-12,-7,-17,0,-14,5,-8,-4);
   tri(ink,-9,0,-12,6+f,-6,11+f,-2,3);
   box(c,-10,-9,4,5,white);
  }else if(type===5){
   const x=frame?-3:1;
   tri(ink,x,-14,x-13,-10,x-16,0,x-10,13,x,15);
   tri(dark,x-1,-12,x-11,-9,x-14,0,x-9,11,x-1,13);
   tri(light,x-1,-11,x-10,-8,x-14,1,x-2,-3);
   tri('#809ad0',x-2,0,x-12,4,x-8,9,x-2,6);
   box(c,x-10,-7,5,2,white);
  }else if(type===6){
   for(let j=0;j<2;j++){
    const x=-3-j*7;
    ray(c,x,0,x+f,14-j*3,ink,5);ray(c,x,0,x+f,13-j*3,light,2);
   }
   tri(ink,1,-16,-11,-12,-16,2,-10,6,2,4);
   tri(dark,1,-14,-10,-10,-14,1,1,2);
   tri(light,1,-13,-8,-10,-13,0,-5,-5,1,-4);
  }else if(type===9){
   tri(ink,1,-14,-11,-11,-20,0,-18,9,-10,8,1,15);
   tri(dark,1,-12,-10,-9,-18,0,-16,7,-10,6,1,13);
   tri(light,1,-12,-10,-9,-18,0,-3,-4);
   tri(ink,-11,-6,-16,0,-14,6,-10,4,-8,-1);
   box(c,-14,-1,4,4,frame?white:light);
   box(c,-10,-8,6,2,white);
  }else if(type===11){
   tri(ink,-18,8+f,-9,-11,1,-15,3,0,-3,13,-9,7);
   tri(dark,-16,5+f,-8,-9,0,-13,0,0,-4,10,-8,4);
   tri(light,-16,5+f,-8,-9,0,-13,-3,-7);
   box(c,-13,9+f,3,3,light);
  }else if(type===13){
   tri(ink,1,-12,-12,-8,-19,2,-17,14+f,-9,3,0,7);
   tri(light,1,-10,-11,-6,-17,2,-16,10+f,-8,1,1,4);
   tri(dark,1,-6,-12,-2,-16,10+f,-8,1,1,4);
   box(c,-10,-5,7,2,white);
  }
  c.restore();
 }
 if(type===10){
  box(c,-3,-7,6,14,white);box(c,-7,-3,14,6,white);
 }else if(type===3){tri(ink,0,-6,-4,2,0,2,-2,8,5,-1,1,-1,3,-6)}
 else if(type===5&&!frame){box(c,-5,-2,10,4,ink);box(c,-3,-1,6,2,pink)}
 else{
  face(0,0,type===9?9:7,type===9?10:6,ink);
  face(0,0,type===9?7:5,type===9?8:4,dark);
  if(type===9){gem(0,0,5,6,light);box(c,-2,-1,4,3,white)}
  else {box(c,-6,-2,12,5,ink);box(c,-4,-1,8,2,light);box(c,-2,-1,4,2,white)}
 }
 c.restore();return c.canvas;
}
for(let t=2;t<14;t++)sprites.flock[t]=[unitArt(t,0),unitArt(t,1)];
function buildBook(){
 const list=$('species');
 roster.forEach(([name,note],i)=>{
  const item=document.createElement('div'),label=document.createElement('b'),line=document.createElement('p');
  const c=surface(72,54);
  draw(c,i===15?sprites.empress:i===14?colorsets[0].crest:sprites.flock[i][0],36,27,i>=14?67:58);
  label.textContent=name;line.textContent=note;
  item.append(c.canvas,label,line);list.append(item);
 });
}
buildBook();
draw(surface(40,33,$('cover')),sprites.flock[9][0],20,17,40);
draw(surface(52,40,$('safety')),sprites.flock[10][0],26,20,45);
$('library').onclick=$('browse').onclick=()=>{
 $('book').showModal();$('species').scrollTop=0;$('shut').focus({preventScroll:true});
};
$('shut').onclick=()=>$('book').close();
