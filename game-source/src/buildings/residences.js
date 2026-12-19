// The three residential silhouettes are built from a regular inhabited wing,
// paired recesses, open portals and return wings. All distances are model units.
const dormDuty={
 d3:{name:'锋哥',seed:12,tint:0x528893,day:'球赛赢了？看你跑得这么快。进院直走，楼梯在走廊两头。',night:'嘘，别把整层都喊醒了。你室友刚还在门口等你呢。'},
 d2:{name:'娜',seed:9,tint:0xe39b80,day:'今天晒的衣服记得收哦。上次那只落单的袜子，终于找到主人了。',night:'吹风机用完记得拔电。明早想多睡五分钟，今晚就把书包理好吧。'},
 d1:{name:'国柱',seed:22,tint:0x758461,day:'我考考你，六楼最右边是哪间？对，604。认准门牌，别又走错啦。',night:'走廊里脚步放轻点。要是台灯坏了，明早拿下来我看看。'}
};
const residences=(()=>{
 const coral=0xc6816b,sand=0xe8ad8d,tile=0xd89679,sill=0xefe5d9,dark=0x544945;
 let skin,pv;
 function materials(){
  const win=texture(512,384,(c,w,h)=>{
   c.fillStyle='#e5d6bf';c.fillRect(0,0,w,h);
   for(let i=0;i<55;i++){c.fillStyle='#ac826721';c.fillRect(0,i*7,w,1)}
   c.fillStyle='#7a6458';c.fillRect(25,28,462,315);
   c.fillStyle='#eae9d9';c.fillRect(33,37,448,295);
   let g=c.createLinearGradient(0,45,0,331);g.addColorStop(0,'#2e4654');g.addColorStop(.37,'#567380');g.addColorStop(.72,'#597e88');g.addColorStop(1,'#95b7bd');
   c.fillStyle=g;c.fillRect(41,45,430,278);
   c.fillStyle='#d9e1d9ab';c.fillRect(47,50,84,262);c.fillRect(397,53,67,244);
   c.fillStyle='#232d30';c.fillRect(251,119,102,204);
   c.fillStyle='#f4f3e5';c.fillRect(38,112,436,7);
   for(let i=1;i<4;i++)c.fillRect(34+109*i,44,7,279);
   c.fillStyle='#cab5a2';c.fillRect(14,340,483,13);
   c.fillStyle='#51403441';c.fillRect(25,353,466,9);
  });
  skin=new T.MeshLambertMaterial({map:win});
  pv=new T.MeshLambertMaterial({map:texture(512,256,(c,w,h)=>{
   const gr=c.createLinearGradient(0,0,60,h);gr.addColorStop(0,'#202946');gr.addColorStop(.6,'#323f61');gr.addColorStop(1,'#495572');
   c.fillStyle=gr;c.fillRect(0,0,w,h);
   for(let j=0;j<64;j++){c.fillStyle=j%8?'#b1b8eb28':'#a7b3cf99';c.fillRect(j*8,0,1,h)}
   for(let j=0;j<32;j++){c.fillStyle=j%8?'#b1b8eb28':'#bac7e6ad';c.fillRect(0,j*8,w,j%8?1:2)}
  })})
 }
 function panels(x,y,z,w,d){
  box(x,y,z,w,.14,d,0x838887,0,.046);
  unit(geoPlane,x,y+.077,z,w-.13,d-.14,1,0xffffff,0,.046-PI/2,0,pv,false);
  for(let a of [-1,1])box(x,y-.22,z+a*d*.36,w-.6,.44,.1,0x828587)
 }
 function wing(x,z,w,d,levels,base=0,paint=coral,inside=false){
  const h=H*levels,high=h-base;
  box(x,base+high/2,z,w,high,d,paint);
  box(x,h+.12,z,w+.3,.32,d+.33,0xa87c6d);
  box(x,h+.31,z,w-.32,.11,d-.38,0xa3998c);
  for(const s of [-1,1]){
   box(x,h+.46,z+s*d*.5,w,.68,.24,paint);
   box(x+s*w*.5,h+.46,z,.24,.68,d,paint);
   box(x,h+.82,z+s*d*.5,w+.22,.077,.31,sill);
   for(const e of [-1,1]){
    const len=e===1?w:d;
    if(len<4)continue;
    const num=Math.max(1,Math.round(len/3.47)),pitch=(len-.5)/num,rot=e===1?s>0?0:PI:s*PI/2;
    const m=(a,b,y,w1,h,d1,c)=>box(e===1?x+a:x+s*(w/2+b),y,e===1?z+s*(d/2+b):z+a,e===1?w1:d1,h,e===1?d1:w1,c);
    for(let j=0;j<=num;j++){
     let u=j*pitch-len/2+.25;
     m(u,.055,base+high*.5,.27,high,.31,j%3===0?paint:sill);
     if(j===num)continue;
     u+=pitch/2;
     for(let k=base/H;k<levels;k++){
      const y=H*k;
      unit(geoPlane,e===1?x+u:x+s*(w*.5+.026),y+2.04,e===1?z+s*(d*.5+.026):z+u,pitch-.24,2.85,1,0xffffff,rot,0,0,skin,false);
      if((j*13+k*3)%4!==0)m(u+pitch*.255,.215,y+.852,.72,.46,.415,0xe8e4d9);
      if((j+k)%7===0)m(u-.28,.33,y+1.197,.49,.69,.06,[0x7295a3,0xf9f1df,0x495a7f][k%3])
     }
    }
    for(let k=base/H;k<levels;k++){
     m(0,.11,k*H+.225,len,.41,.36,s===1&&e===1?paint:sill);
     m(0,.27,k*H+.495,len,.104,.2,0xf0e5d7);
     m(0,.298,k*H+1.182,len,.068,.065,0x4d5a5d);
     if(inside)for(let j=1;j<num;j++)m(-len/2+.25+pitch*j,.296,k*H+.79,.044,.73,.04,0x656865)
    }
   }
  }
  if(base===0)block(x,z,w+.42,d+.39);
  if(w>4&&d>4)panels(x,h+1.05,z,w-1.23,d-1.14)
 }
 function group(b,fn){
  flush();let old=blocks.length;
  let g=new T.Group();scene.add(g);target=g;ox=b.x;oz=b.z;
  fn();
  flush();faceCourt(g,b);target=scene;ox=oz=0;
  if(yawOf(b))blocks.push(...orientedBoxes(b,blocks.splice(old)))
 }
 function roofRow(){
  for(let side of [-1,1]){
   panels(side*13.5,6*H+1.157,-6.36,13.86,10.52);
   for(let k=0;k<4;k++){
    const x=side*(k*1.458+.845);
    post(x,6*H+1.474,-5.1,.64,1.84,0xebeadf);
    for(let n of [6*H+.89,6*H+2.21])post(x,n,-5.1,.666,.075,0xa3adaa)
   }
  }
  panels(0,6*H+1.1,-9.8,12.48,4.15)
 }
 // Every dorm entrance carries a covered gate house: two columns, a beam, a
 // solid storey with the name board and a tiled roof. The walk-up point sits
 // under the roof instead of on a bare platform.
 function dormGate(b,v,span=10.4){
  const stone=0xc6bda8,trim=0xece5d6,roofA=0x8f4a36,roofB=0xa85a42,board=0x8c4437;
  const half=span*.5,col=half-.66;
  paved(0,v+1.5,span+1.9,4,.03,0xffffff);
  box(0,.09,v+3.76,span+1,.18,.9,0xd3c9b8);
  box(0,.22,v+3.02,span+.34,.44,.8,0xd3c9b8);
  for(const s of [-1,1])box(s*(half+.52),.47,v+2.52,.56,.94,2.8,0xd9cfbd);
  for(const s of [-1,1]){
   box(s*col,.24,v+1.6,.96,.48,.96,0xd3c9b8);
   box(s*col,1.86,v+1.6,.66,2.76,.66,stone);
   box(s*col,3.31,v+1.6,1,.22,1,trim);
   box(s*col,3.02,v+1.6,1.12,.4,1.12,trim)
  }
  box(0,3.5,v+1.25,span+.6,.84,3.7,stone);
  box(0,4.67,v+1.5,span-.2,1.56,2.5,stone);
  box(0,5.52,v+1.5,span+.34,.14,2.9,trim);
  box(0,5.68,v+1.5,span+1.5,.18,3.5,roofA);
  box(0,5.86,v+1.5,span+.8,.18,2.9,roofB);
  box(0,4.67,v+2.79,6.6,1.34,.16,board);
  sign(b.name,0,4.67,v+2.88,6.1,1.1,'#8c4437','#ffe9c0',0,'KaiTi');
  for(const s of [-1,1])lightbar(s*2.6,3.05,v+1.05,2.2,.08,.28)
 }
 // Local coordinates of the continuous 2F courtyard walk, including the
 // overlap into the main corridor. Keep the ground-level passage independent.
 const innerEdge=12,outerEdge=14.4,corner=36.7,backEdge=39.1,deckGap=3.23;
 function onDeck(x=P.x,z=P.z,y=P.y){
  if(abs(y-H)>.01)return false;
  const b=byId.d3,a=abs(localX(b,x,z)),v=localZ(b,z,x);
  if(v<-.6||a>outerEdge-.65)return false;
  if(v<corner+.32)return a>innerEdge+.46;
  return v<backEdge-.65||a<deckGap-.65&&v<gateDepth(b)-.36
 }
 function deckExit(){
  const b=byId.d3,u=localX(b,P.x),v=localZ(b,P.z),side=u<0?-1:1;
  const edge=side*13.1,path=[];
  if(abs(u)<12.6&&v>38.17)path.push(pointAt(b,clamp(u,-2.45,2.45),37.83));
  if(v>36.7&&abs(u-edge)>.22)path.push(pointAt(b,edge,37.83));
  path.push(pointAt(b,edge,-1.68));
  return path
 }
 function courtyardWalk(d){
  function rail(x,z,length,vertical=false){
   const w=vertical?.09:length,l=vertical?length:.09;
   box(x,H+.13,z,w,.26,l,coral);
   box(x,H+1.09,z,w,.085,l,dark);
   unit(geoPlane,x,H+.65,z,length,.82,1,sill,vertical?PI/2:0,0,0,galleryBars,false);
   const count=Math.ceil(length/2);
   for(let i=0;i<=count;i++){
    const a=length*(i/count-.5);
    box(x+(vertical?0:a),H+.56,z+(vertical?a:0),.071,1.1,.071,sill)
   }
  }
  for(const side of [-1,1]){
   box(side*13.2,H-.14,corner/2,2.4,.28,corner,0xddd7c9);
   rail(side*innerEdge,corner/2,corner,true);
   rail(side*outerEdge,.82,1.64,true);
   for(let v of [3,11,19,27,35])lightbar(side*13.12,H-.33,v,.26,.07,1.37);
   sign('门顶平台 ↑',side*13.2,H+2.8,.06,1.72,.41,'#245761','#ffefce',PI)
  }
  box(0,H-.14,(corner+backEdge)/2,outerEdge*2,.28,backEdge-corner,0xddd7c9);
  rail(0,corner,24);rail(0,d,deckGap*2);
  // Flat roof of the passage, flush with the second floor.
  box(0,H-.14,(d+backEdge)/2,deckGap*2,.28,d-backEdge,0xddd7c9)
 }
 function dorm(b){
  const w=b.id==='d1'?54:46,d=gateDepth(b),h=H*6,gap=deckGap;
  roofRow();
  // Duty station is on the side, leaving the axial footpath clear.
  sign('宿管 · '+dormDuty[b.id].name,2.14,2.28,d+2.33,1.79,.44,'#164b50','#fff5ce');
  box(3.18,.45,d+2,.82,.9,.69,0x845748);
  box(3.18,.935,d+2,.91,.07,.76,0xe2bf91);
  box(3.18,.99,d+2,.35,.04,.46,0xac3534,.19);
  if(!d){
   // One long bar with set-back ends and two taller stair heads.
   for(let s of [-1,1]){
    wing(s*24.68,-7.45,6.64,11.9,6,0,sand);
    box(s*20.29,h+1.19,-8.59,3.8,2.52,7.48,coral);
    for(let k=0;k<4;k++)box(s*20.29,h+.82+k*.26,-4.792,2.95,.102,.128,dark);
    for(let x of [4.75,11.84,17.9])box(s*x,h*.5,.223,.57,h,.93,0xe5af92)
   }
   dormGate(b,0,11.6);
   return
  }
  const end=w*.5,thick=b.id==='d1'?10:8.6,inner=end-thick;
  const depth=10.9,back=d-depth;
  for(const s of [-1,1]){
   const run=back-1.64;
   wing(s*(end-thick/2),1.64+run/2,thick,run,6,0,coral,true);
   const extra=end-21.11;
   box(s*(end-extra*.5),h/2,-6.27,extra,h,15.7,tile);
   block(s*(end-extra*.5),-6.27,extra,15.68);
   for(let k=0;k<6;k++){
    box(s*(end+.08),k*H+.33,-6.27,.17,.38,15.52,0xcf836a);
    for(let n=0;n<4;n++)unit(geoPlane,s*(end+.034),k*H+2.09,-12.16+3.88*n,3.15,2.66,1,0xffffff,s*PI/2,0,0,skin,false)
   }
   panels(s*(end-extra/2),h+1.05,-6.27,extra-.36,14.33);
   for(let n of [-13.9,-.28])box(s*(end+.095),h/2,n,.28,h,.42,sill);
   box(s*(end-extra*.5),h+.21,-6.27,extra,.41,15.82,0xbba096);
   wing(s*(gap+end)/2,d-depth/2,end-gap,depth,6,0,tile,true);
   box(s*(gap+.255),4.54,d+.17,.55,9.08,1.21,0xe3c9ac);
   box(s*(gap+.255),.407,d+.19,.592,.82,1.28,0x9a8d7e);
   for(let n=1;n<5;n++)box(s*(gap+.02),1.63,d-n*2.05,.105,3.26,.27,sill);
   const lawnX=s*inner*.555;
   paved(lawnX,back/2,inner*.73,back-.42,.046);
   for(let n of [.31,.73]){
    const z=back*n;
    box(lawnX,.181,z,inner*.58,.345,back*.206,0xd5c8b9);
    box(lawnX,.37,z,inner*.54,.064,back*.19,0x84aa54);
    block(lawnX,z,inner*.58,back*.206);
    post(lawnX,1.99,z,.182,3.4,0x856048);
    for(let j=0;j<7;j++){
     let a=j*2.399;
     unit(geoLeaf,lawnX+1.27*cos(a),4.3+sin(a*2)*.68,z+1.29*sin(a),1.67,1.59,1.74,choose(greenSet),a,0,0,leafMat)
    }
    for(let k=-2;k<=2;k++)ball(lawnX+k*.801,.713,z+.704,.72,.55,.63,0x508457,k*.3,true)
   }
  }
  if(b.id==='d3'){
   courtyardWalk(d);
   // A has a shallow arch with a flat deck and no upper rooms above it.
   const arch=new T.Shape();
   arch.moveTo(-gap,2.38);
   arch.bezierCurveTo(-2.16,3.8,2.16,3.8,gap,2.38);
   arch.lineTo(gap,H-.28);arch.lineTo(-gap,H-.28);arch.closePath();
   const span=new T.ExtrudeGeometry(arch,{depth:3.2,bevelEnabled:false,curveSegments:24});
   unit(span,0,0,d-2.6,1,1,1,0xeee0cb);
   box(0,H-.19,d-.02,7.72,.18,1.46,0xb57960);
   box(0,H-.05,d+.38,7.88,.1,.76,0xf2e7d4);
   for(const side of [-1,1])lightbar(side*1.08,3.25,d-.94,.46,.06,1.26);
   for(const side of [-1,1]){
    const x=side*(gap+.46);
    box(x,H/2,d-.985,.92,H,3.25,0xece0cc);
    lightbar(x,2.71,d+.66,.66,.12,.1);
    box(x,.25,d+.28,.93,.5,.76,dark)
   }
   box(-6.51,1.66,d+.16,4.95,1.21,.28,0x84453d);
   sign(b.name,-6.51,1.66,d+.32,4.72,.98,'#84453d','#ffefd0',0,'KaiTi')
  }else{
   wing(0,d-depth/2,gap*2,depth,6,H,sand);
   box(0,3.835,d-depth/2,gap*2,.25,depth,sill);
   for(let v of [d-1.4,d-5.2,d-9.4])lightbar(0,3.677,v,2.4,.056,.224);
   dormGate(b,d,10.4)
  }
  paved(0,(d+3)*.5,5.49,d+7,.058);
  for(let s of [-1,1])flat(2.118*s,.063,(d+4)/2,.14,d+4,0xa87461);
  for(let j=0;j<2;j++)flat(0,.064,j?back-1.5:3,inner*2,1.7,0xcabcaa)
 }
 // The dining halls face across the same walk. Their rear kitchens share the
 // roof of the occupied dining floor, rather than forming separate dorm wings.
 function diningRear(b){
  const h=2*H,deep=24.5;
  const stucco=0xc97d66,white=0xf3ebdc,graphite=0x47575b;
  // t runs to the left of the door, d runs back from the entrance. Keep the whole public gallery open.
  const part=(d,y,t,w,height,length,color)=>box(-t,y,-d,length,height,w,color);
  const len=deep-12.54;
  part((deep+12.54)/2,h/2,0,len,h,41.92,stucco);
  block(0,-(deep+12.54)/2,42,len);
  part(deep*.5,h-.088,0,deep+.19,.275,42.28,white);
  part(deep*.5,h+.088,0,deep+.134,.154,42.11,0xb3a9a1);
  for(const a of [-1,1]){
   part(deep*.5,h+.277,a*20.981,deep+.179,.494,.235,stucco);
   part(deep*.5,h+.537,a*20.981,deep+.221,.057,.257,white);
   part(deep*.5,h-.233,a*20.974,deep+.191,.213,.345,stucco);
   
   for(const y of [0,H]){
    part(deep*.5,y+.299,a*21.013,deep-.12,.522,.123,stucco);
    part(deep*.5,y+3.632,a*21.059,deep-.14,.16,.18,white)
   }
   // Group the narrow stair windows at the south-west corner of hall one.
   for(let k=0;k<4;k++){
    const d=12.9+(k+.5)*(len-.56)/4,slit=a===1&&k>=2;
    for(const y of [0,H]){
     if(slit){
      for(let j=-1;j<=1;j++){
       part(d+1.06*j,y+2.049,a*21.016,.577,2.05,.109,graphite);
       part(d+1.06*j,y+2.357,a*21.08,.61,.066,.06,white);
       part(d+1.06*j,y+1.008,a*21.08,.711,.084,.179,white)
      }
     }else{
      const w=(len-.56)*.21;
      unit(geoPlane,-a*21.019,y+2.06,-d,w,2.12,1,0xdedfe1,-a*PI/2,0,0,glazed,false);
      part(d,y+.976,a*21.082,w+.161,.09,.267,white);
      part(d,y+3.191,a*21.124,w+.31,.129,.352,white)
     }
    }
   }
  }
  for(const d of [0,deep]){
   part(d,h+.263,0,.204,.53,42.03,stucco);
   part(d,h+.557,0,.264,.066,42.08,white)
  }
  for(let j=-4;j<=4;j++){
   const u=j*4.56;
   for(const y of [0,H]){
    unit(geoPlane,u,y+2.08,-deep-.015,3.833,1.78,1,0xdce1de,PI,0,0,glazed,false);
    box(u,y+1.166,-deep-.148,3.979,.088,.341,white)
   }
  }
  // Fine panel seams stay in a single texture, including on a phone.
  function solarField(x,z,w,d,y){
   const frame=0x6a788d;
   part(x,y,z,w,.142,d,frame);
   unit(geoPlane,-z,y+.081,-x,d-.087,w-.083,1,0xf1efff,0,-PI/2,0,pv,false);
   for(let j=1;j<d/3.2;j++)part(x,y+.086,z-d*.5+j*3.2,w,.015,.036,0x7e89a1);
   for(const a of [-1,1])part(x+a*w*.443,(y+h+.15)*.5,z,.18,y-h-.15,d-.66,graphite)
  }

   solarField(deep/2,0,deep-.48,41.48,h+.526);
   // A thin set-back utility strip behind the long bank of roof panels.
   for(let j=-1;j<=1;j++){
    const t=7.1+1.073*j;
    part(deep-.484,h+.852,t,.486,.655,.484,white);
    part(deep-.484,h+1.183,t,.602,.085,.602,graphite)
   }
 }
 function build(){
  materials();
  const rs=seed;
  for(const b of [byId.d1,byId.d2,byId.d3])group(b,()=>dorm(b));
  group(byId.d8,()=>{
   roofRow();
   for(let s of [-1,1])wing(s*24.61,-6.84,6.61,11.72,6,0,0xd39177);
  });
  for(const b of [byId.food,byId.food2])group(b,()=>diningRear(b));
  group(byId.annex,()=>{
   wing(-8,-17.7,25.51,9.98,3,0,0xca8466);
   wing(11.4,-17.38,12.89,9.33,2,0,0xde9d7e);
   box(-9,12.1,-16,13.61,2.39,9.9,0xd59172);
   panels(-9,13.48,-16,12.97,9.07);
   for(let s of [-1,1]){
    box(s*4.4,5.86,.556,.749,11.74,1.171,0xb97760);
    box(s*4.4,6.02,1.168,.44,11.5,.1,sill);
    for(let k=0;k<14;k++)box(s*(5.26+k*1.09),7.841,.291,.22,7.84,.664,0xe6d8c3)
   }
   box(0,11.93,.732,10.58,.53,2.26,0xcd8263);
   for(let y of [4.71,8.64])box(0,y,.783,8.02,.25,.42,sill);
   // Deep canopy and glass sidelights frame an unobstructed west entry.
   const bronze=0x855039,brass=0xe7bb79;
   box(0,3.55,1,9.7,.31,3.12,sill);
   box(0,3.48,2.5,9.72,.55,.16,bronze);
   for(const y of [3.18,3.78])box(0,y,2.49,9.74,.054,.23,brass);
   sign('行　政　楼',0,3.48,2.59,5.42,.55,'#855039','#fff5da',0,'KaiTi');
   box(0,3.08,.12,5.62,.55,.26,bronze);
   sign('← 101 办事大厅　102 校园卡服务',0,3.08,.261,4.8,.47,'#855039','#fff5da');
   box(0,.047,.31,4.62,.031,1.1,0x736961);
   for(const s of [-1,1]){
    block(s*4.4,.56,.75,1.22);
    lightbar(s*2.25,3.36,1.38,2.18,.061,.14);
    for(const x of [2.31,2.81])box(s*x,1.41,.13,.065,2.82,.188,bronze);
    box(s*2.56,1.42,.12,.5,2.8,.064,0x6897a7);
    for(const y of [.22,1.12,2.59])box(s*2.56,y,.173,.49,.056,.154,brass)
   }
  });
  seed=rs;flush()
 }
 return {build,onDeck,deckExit}
})();
