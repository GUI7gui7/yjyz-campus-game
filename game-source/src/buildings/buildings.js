const wall=0xfff7e6, ivory=0xfffdf4, frame=0x355875,teal=0x17687c, railing=0x51798b;
function roomName(b,f,n){
 let code=f+'0'+n;
 if(isBrotherClass(b,f,n))return code+' 高三（10）班';
 if(b.kind==='gym')return (f===1?['器材区','热身区','体能训练区','乒乓球区']:['舞台','西羽毛球场','东羽毛球场','篮球场'])[n-1];
 if(b.kind==='office'&&f===2)return code+' '+['学堂旧影','百年校史','城南新校','校友风采'][n-1];
 if(b.kind==='lib'&&f===2&&n===1)return code+' 学生美术作品展';
 if(b.kind==='admin')return code+' '+['办事大厅','校园卡服务','办公室','会议室'][n-1];
 const labels={school:'教室',dorm:'寝室',flat:'样板间',food:['点餐区','就餐区','自选餐厅','就餐区'][n-1],
 lab:['物理实验室','化学实验室','生物实验室','探究实验室'][n-1],office:['年级办公室','教师办公室','教研室','会议室'][n-1],
 lib:f===3?'学术报告厅':['阅览室','图书借阅室','自习室','期刊室'][n-1],gym:'运动室'};
 return code+' '+labels[b.kind]
}
// Dormitory rear elevation. Each bay has a central balcony between
// two tiled service shafts. Negative Z points out from the rear windows.
function dormElevation(N,k){
 const salmon=0xd99984,edge=0xe4ab96,plaster=0xeee6d2,alloy=0xf1f1e8,shade=0x946558;
 const h=N*H;
 if(!mats.has('dormTile')){
  const map=texture(384,384,c=>{
   c.fillStyle='#d4ccb9';c.fillRect(0,0,384,384);
   for(let i=0;i<16;i++)for(let j=0;j<24;j++){
    c.fillStyle=['#f6efde','#f4edda','#f4ecdb','#f8f2e2'][(i*11+j*17+i*j)%4];
    c.fillRect(24*i,16*j,23,15)
   }
  });
  mats.set('dormTile',new T.MeshLambertMaterial({map}));
  const unitMap=texture(256,160,c=>{
   c.fillStyle='#e0dfd5';c.fillRect(0,0,256,160);
   for(let t=0;t<3;t++){
    c.beginPath();c.arc(88,80,[72,65,18][t],0,TAU);
    c.fillStyle=['#b9bbb4','#677273','#bec7c0'][t];c.fill()
   }
   c.strokeStyle='#d2d0be';c.lineWidth=3;
   for(let r=26;r<68;r+=8){c.beginPath();c.arc(88,80,r,0,TAU);c.stroke()}
   for(let i=0;i<8;i++){
    c.beginPath();c.moveTo(88,80);c.lineTo(88+66*cos(i*PI/4),80+66*sin(i*PI/4));c.stroke()
   }
   c.fillStyle='#929f9f';c.fillRect(181,0,2,160);c.fillRect(195,20,42,14);
   for(let j=0;j<6;j++)c.fillRect(194,90+j*8,42,3)
  });
  mats.set('dormAC',new T.MeshLambertMaterial({map:unitMap}))
 }
 for(const s of [-1,1]){
  for(let t of [9,17.82])box(s*t,h/2,-13.41,.38,h,2.16,salmon);
  box(s*9,h+.15,-13.53,18,1.57,2.08,salmon);
  box(s*9,h+.96,-13.53,18,.105,2.13,edge);
  box(s*9,h-.658,-13.53,17.42,.08,2.06,shade);
  box(s*21.074,h/2,-7.96,.106,h,9.1,salmon);
  block(s*9,-13.49,18,2.03)
 }
 box(0,h/2,-13.41,.41,h,2.16,salmon);
 for(let f=0;f<N;f++){
  const y=f*H;
  for(const side of [-1,1]){
   box(side*9,y-.12,-13.48,17.65,.28,2.02,plaster);
   box(side*9,y-.046,-14.371,17.76,.677,.23,salmon);
   box(side*9,y+.289,-14.375,17.78,.061,.24,edge);
   box(side*9,y-.395,-14.3,17.74,.065,.23,shade)
  }
  for(let i=0;i<CX.length;i++){
   const cx=CX[i];
   for(const s of [-1,1]){
    const ax=cx+s*3.078,bal=cx+s*.908;
    box(ax,y+H/2,-13.476,2.072,H,2.068,plaster);
    unit(geoPlane,ax,y+H/2,-14.515,2.072,H,1,0xffffff,PI,0,0,mats.get('dormTile'));
    const j=(f*47+i*13+s*5+k*19+21);
    // Recessed aluminium casement, drip ledge, condenser and brackets.
    box(ax,y+1.952,-14.528,.797,1.439,.052,0xabaeaa);
    box(ax,y+1.95,-14.56,.66,1.307,.042,0x465765);
    box(ax,y+2.344,-14.589,.68,.049,.042,0xc4ccc9);
    box(ax,y+1.205,-14.581,.904,.083,.18,0xc7c4b8);
    box(ax,y+3.097,-14.709,.92,.587,.4,0xe8e7dd);
    unit(geoPlane,ax,y+3.097,-14.912,.905,.573,1,0xffffff,PI,0,0,mats.get('dormAC'),false);
    for(const a of [-1,1])box(ax+a*.319,y+2.764,-14.723,.058,.071,.482,0x8d9596);
    // Open balcony above the solid sill, with a high drying rod.
    box(bal,y+2.88,-13.91,1.866,.036,.044,0x969b99);
    for(let n=0;n<3;n++){
     if((j+n)%5===0)continue;
     const px=bal+(n-1)*.658,py=y+2.664,cloth=[0x3d5975,0xdbe4eb,0x6798bb,0x293854,0xc5907e,0xd8decf,0x518c91][(j+n)%7];
     const len=.64+.114*((j+3*n)%4);
     box(px,py+.123,-13.91,.025,.195,.025,0xced0ce);
     box(px,py-len*.5,-13.91,.425,len,.074,cloth,0,.045);
     if((n+j)%3!==1){
      for(const a of [-1,1])box(px+a*.244,py-.106,-13.91,.128,.203,.075,cloth,0,0,a*.442)
     }else box(px,py-len+.073,-13.96,.424,.047,.024,alloy)
    }
   }
  }
 }
}
// Filter the thin bars of the public galleries at distance. Leave the
// corner posts, plinth and upper handrail in relief at walking height.
const grilleMask=texture(128,128,c=>{
 c.fillStyle='#000';c.fillRect(0,0,128,128);
 c.fillStyle='#fff';c.fillRect(51,0,26,128)
},78,1);
grilleMask.colorSpace=T.NoColorSpace;
const galleryBars=new T.MeshLambertMaterial({alphaMap:grilleMask,transparent:true,depthWrite:false,side:T.DoubleSide});
galleryBars.forceSinglePass=true;
// Mipmapped three-pane glazing replaces 7 narrow, high-contrast bars per
// opening. The inside face remains open so seated players see the courtyard.
const corridorPane=new T.MeshLambertMaterial({map:texture(384,256,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);
 for(const [v,t] of [[0,'#57727c'],[.24,'#7996a1'],[.69,'#aec2c5'],[1,'#869fa3']])g.addColorStop(v,t);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let j=0;j<3;j++){
  const x=j*128;
  c.fillStyle=['#38627818','#ffffff09','#283c4817'][j];c.fillRect(x,0,128,h);
  c.fillStyle='#ffffff1a';c.beginPath();c.moveTo(x+100,0);c.lineTo(x+126,0);c.lineTo(x+34,h);c.lineTo(x,h);c.fill()
 }
 c.fillStyle='#51666b';
 for(const x of [0,125,253,378])c.fillRect(x,0,6,h);
 for(const y of [0,60,249])c.fillRect(0,y,w,7);
 c.fillStyle='#e3ece3';c.fillRect(0,67,w,2);c.fillRect(0,246,w,3)
}),side:T.FrontSide});
function makeBuilding(b,k){
 const dining=b.kind==='food',diningTrim=0x8f483b;
 const {x,z,levels:N,kind}=b,accent=({school:0xd29a7c,dorm:0xd99984,lib:0xa85341,lab:0xd29a7c,office:0xce9476,admin:0xca8466,gym:0x47a69b,food:0xcb826a,flat:staffB(b)?0xd29a7c:0xc77853})[kind];
 const g=b.shell=new T.Group();g.userData.facade=true;if(kind==="gym")return;
 const oldBlockCount=outsideBlocks.length;scene.add(g);target=g;ox=x;oz=z;
 let h=N*H;
 const openBase=openSchool(b)||kind==='office',sill=openBase?H:0,sideH=h-sill,sideY=sill+sideH/2;
 if(kind!=='lib')paved(0,2.55,43,5.2,.03);
 for(let side of [-1,1]){
  box(side*20.88,h/2,-7.9,.24,h,9.3,wall);
  box(side*21.03,h/2,-6.9,.11,h,2.9,accent);
  if(!dining)box(side*9,kind==='office'?sideY:h/2,-7.95,.18,kind==='office'?sideH:h,9.1,wall);
  box(side*18,h/2,-7.95,.21,h,9.1,wall);
  if(side===1&&!dining){const rise=kind==='office'?H:0;box(0,sideY+rise/2,-7.95,.18,sideH-rise,9.1,wall)}
  const recess=kind==='lib'?H:0;
  box(side*3.08,(h+recess)/2,-.13,.64,h-recess,.69,accent);
  box(side*3.08,(h+recess)/2,.22,.31,h-recess,.06,ivory);
  box(side*20.6,h/2,-.42,.69,h,.9,accent);
  box(side*20.64,h/2,.1,.37,h,.24,ivory);
  if(kind!=='dorm'&&!dining)for(let j=0;j<3;j++)box(side*21.1,sideY,-9.5-j*.92,.25,sideH,.4,accent);
  for(let xx of [6.25,12,18])box(side*xx,h/2,-.42,.38,h,.45,kind==='dorm'?0xefe6d1:wall);
 }
 for(let f=0;f<N;f++){
  oy=f*H;
  if(dining){
   // Low tiled dividers preserve a view across the four dining sections.
   for(const u of [-9,0,9]){
    box(u,.554,-7.92,.177,1.11,9.12,0xf1eadb);
    box(u,1.117,-7.92,.238,.079,9.12,diningTrim);
    box(u,3.419,-7.92,.329,.374,9.12,ivory);
    for(const v of [-3.5,-7.92,-12.19])box(u,1.813,v,.29,3.626,.318,ivory)
   }
   box(0,1.81,-12.31,36,3.62,.07,0xe9e1d0);
   for(const v of [-3.13,-.71])box(0,.049,v,41.95,.013,.067,diningTrim);
   for(const u of [-18,-12,-6.25,-3.08,3.08,6.25,12,18]){
    box(u,.45,-.264,Math.abs(u)===3.08?.673:.442,.899,.741,diningTrim);
    box(u,3.367,-.317,.713,.413,.95,0xead8c8);
    box(u,3.133,-.317,.76,.084,.976,ivory)
   }
   for(let j=-3;j<=3;j++){
    box(j*5.83,H-.417,-1.783,.16,.195,3.27,ivory);
    lightbar(j*5.83+1.2,H-.358,-1.77,.175,.055,1.53)
   }
  }
  box(0,-.14,-1.675,42.2,.28,3.35,0xd9ddda);
  box(0,-.18,.008,42.65,.42,.35,kind==='dorm'?accent:ivory);
  box(0,-.35,.012,42.62,.095,.39,kind==='dorm'?0xab7867:0xb7afa2);
  for(let s of [-1,1]){
   box(s*9,-.14,-7.915,18.1,.28,9.15,0xe0e1dd);
   if(f>0&&kind==='dorm'){
    box(s*12,.167,-.16,17.46,.334,.247,accent);
    box(s*12,1.092,-.16,17.56,.084,.085,ivory);
    unit(geoPlane,s*12,.692,-.16,17.394,.724,1,ivory,0,0,0,galleryBars,false);
    for(let j=0;j<=13;j++)box(s*(3.303+j*1.338),.692,-.16,.061,.73,.071,ivory)
   }else if(f>0&&kind!=='food'&&!(kind==='office'&&f===1)){
    box(s*12,.41,-.17,17.4,.82,.19,wall);
    box(s*12,.38,-.054,17.18,.39,.07,accent);
    box(s*12,1.04,-.155,17.63,.085,.09,railing);
    for(let j=4;j<21;j+=1.3)box(s*j,.93,-.155,.05,.31,.05,railing)
   }
   lightbar(s*9.6,H-.31,-1.9,2.3,.07,.18)
  }
  if(f>0&&kind!=='food'&&!(kind==='office'&&f===1)){
   box(0,.55,-.12,5.9,1.1,.13,0x56889b);
   for(let j=-2;j<=2;j++)box(j,.55,-.023,.055,1.1,.045,0xeef8f8);
   box(0,1.095,-.1,6,.09,.2,ivory)
  }
  for(const [i,cx] of roomXs(b,f+1).entries()){
   if(!hasRoom(b,f+1,i+1))continue;
   if(kind==='office'&&f===1&&abs(cx)<6){exhibitBays(Math.sign(cx));continue}
   if(dining){
    // Open food hall portals, a visible stainless sill and a high transom.
    box(cx,3.18,-3.393,8.99,.84,.211,0xf4e9d6);
    box(cx,2.728,-3.39,8.99,.113,.262,diningTrim);
    box(cx,.046,-3.405,1.89,.037,.423,0x909e97);
    for(const s of [-1,1]){
     const u=cx+s*2.68;
     box(u,.384,-3.409,3.502,.77,.182,0xe9e1d1);
     box(u,.796,-3.402,3.546,.079,.325,diningTrim);
     box(u,.155,-3.402,3.546,.216,.209,0xb6ada0);
     box(cx+s*.94,1.368,-3.396,.106,2.736,.248,diningTrim);
     for(let n=1;n<=3;n++)box(cx+s*(.94+n*.864),1.747,-3.397,.055,1.882,.087,0x738a88);
     box(u,2.243,-3.396,3.506,.052,.105,0x738a88)
    }

    continue
   }
   box(cx,.47,-12.42,9,.94,.16,wall);box(cx,3.26,-12.42,9,.68,.16,wall);
   for(let s of [-1,1])box(cx+4.05*s,1.93,-12.42,.9,2,.16,wall);
   if(kind!=='dorm')unit(geoPlane,cx,1.96,-12.515,7.2,2,1,0xffffff,PI,0,0,glazed);
   box(cx,.88,-12.65,7.6,.15,.5,ivory);
   box(cx,3.01,-12.63,7.62,.14,.44,ivory);
   box(cx,3.12,-3.39,8.98,.98,.18,wall);
   if(kind==='dorm')for(let s of [-1,1]){
    box(cx+s*3.21,1.82,-3.485,2.375,1.77,.075,0x92aeb0);
    box(cx+s*3.21,1.95,-3.578,2.38,2.87,.098,0xf0ecdf)
   }
   for(let s of [-1,1]){
    box(cx+s*2.72,.49,-3.39,3.55,.98,.18,wall);
    box(cx+s*4.16,1.81,-3.39,.68,1.7,.18,wall);
    box(cx+s*1.18,1.81,-3.39,.46,1.7,.18,wall);
    unit(geoPlane,cx+s*2.61,1.804,-3.38,2.44,1.70,1,0xffffff,0,0,0,corridorPane,false);
    box(cx+s*2.61,.971,-3.36,2.53,.092,.34,0xc2b8a4);
    box(cx+s*.94,1.34,-3.38,.11,2.68,.31,0x357282)
   }
   box(cx,2.63,-3.38,1.86,.12,.31,0x357282);
   lightbar(cx,3.565,-7.9,2.2,.07,.28);
   if(f===0){box(cx,.01,-3.39,1.85,.02,.32,0xa4b5af)}
   else box(cx,.01,-3.39,1.88,.02,.34,0xd8bd82)
  }
  for(const edge of [-19.5,19.5]){
   ox=x+edge;
   box(0,H-.585,-3.41,3,1.12,.19,wall);
   lightbar(0,H-.324,-2.18,1.45,.07,.18);
  box(0,H/2,-12.42,3,H,.18,0x84a9b9);
  for(let j=-2;j<=2;j++)box(j*.59,H/2,-12.29,.073,H,.08,ivory);
  if(f<N-1){
   box(0,H/2-.13,-10.84,3,.26,3.07,0xcbcfc9);
   for(let i=0;i<12;i++){
    const y=(i+1)*H/24;
    for(let j of [0,1]){
     const zz=j?-9.35+(i+.5)*.5:-3.35-(i+.5)*.5,yy=y+j*H*.5;
     box(j?-.75:.75,yy-.145,zz,1.46,.29,.5,0xd6d2c8);
     box(j?-.75:.75,yy+.006,zz+(j?-.217:.217),1.43,.012,.06,0x526977);
     if(!(i%3))box(j?-.13:.13,yy+.4,zz,.058,.9,.055,frame)
    }
   }
   for(let s of [-1,1]){
    box(s*.13,(s>0?.25:.75)*H+.83,-6.35,.095,.09,6.39,frame,0,s*Math.atan(H/12));
    box(s*1.36,(s>0?.25:.75)*H+.83,-6.35,.085,.085,6.39,railing,0,s*Math.atan(H/12))
   }
   if(f===0){box(-0.75,.55,-3.51,1.44,1.1,.1,0xc0cdca);box(-0.75,1.11,-3.51,1.44,.07,.13,frame)}
  }else{
   box(0.75,.56,-3.5,1.44,1.12,.1,0xc0cdca);box(0.75,1.13,-3.5,1.44,.07,.13,frame)
  }
  }
  ox=x;
 }
 oy=0;
 if(!dining&&kind!=='lib'){
 box(0,h-.075,-6.12,43,.3,13.45,ivory);
 box(0,h+.19,-6.1,42.7,.27,13.13,accent);
 box(0,h+.28,-6.1,42.8,.135,13.06,0xc9997a);
 const namedRoof=!staffB(b)&&!['office','lib','school','lab','admin'].includes(kind);
 if(namedRoof){
 box(0,h+1.28,-.41,9,1.91,2.1,wall);
 box(0,h+2.31,-.49,9.46,.21,2.5,accent);
 }
  if(kind!=='office'&&kind!=='admin'&&kind!=='dorm'){
   box(0,3.64,.94,7.65,.34,2.7,ivory);
   box(0,3.8,2.27,7.67,.12,.15,accent);
   box(0,3.39,2.29,6.15,.62,.17,0x135269);
   sign(b.name+'  ·  入口',0,3.39,2.39,5.82,.59,'#134f65','#fffceb');
  }
 if(namedRoof)sign(b.name,0,h+1.32,.662,8.49,1.84,null,'#b32d24',0,'KaiTi');
 }
 if(kind==='dorm')dormElevation(N,k);
 if(kind==='dorm'||b.id==='d8'){
  for(const s of [-1,1])for(let f=1;f<N;f++)for(let j=0;j<2;j++){
   let loc=s*(9.24+6.38*j),hh=f*H;
   box(loc,hh+2.89,-.136,4.9,.047,.055,railing);
   for(let i=0;i<3;i++){
    const xx=loc+(i-1)*.82;
    if((k+i+f+j)%4===1)continue;
    const c=[0x6fafd1,0x6d84ad,0xf3ebdb,0x9ec5c3,0xdeae95][(i+f+j+k)%5];
    box(xx,hh+2.77,-.128,.032,.22,.036,railing);
    box(xx,hh+2.21,-.14,.515,.87,.075,c);
    box(xx,hh+1.87,-.09,.51,.06,.037,ivory)
   }
  }
 }
 if(kind==='office'){
  for(let s of [-1,1])for(let xx of [6.25,12,18]){
   box(s*xx,h/2,.08,.83,h,.45,accent);
   box(s*xx,h/2,.345,.4,h,.12,0xeed8b3)
  }
  for(let s of [-1,1])box(s*13.4,H+1.16,.22,15.2,.2,.62,ivory);
  for(let j=2;j<N;j++)box(0,j*H+1.16,.22,42,.2,.62,ivory);
 }
 if(b.id==='d8'){
  for(const s of [-1,1]){
   box(s*20.76,h*.5,-.1,1.11,h+.53,1,0xd89778);
   for(let i=0;i<10;i++)box(s*19.43,h+.91,-1.3-i*1.1,4.21,.13,.2,0xf3e6d3)
  }
 }
 if(!dining)architecture(b,h);
 if(b.id==='c'){for(let j=0;j<37;j++)box(j-18,4.94-.66*Math.cos((j-18)*.21),.8,.58,.48,.047,choose([0xef7257,0xf5bd49,0x4db5c1,0xe8a7cd]),0,.16,.08)}
 flush();faceCourt(g,b);
 if(yawOf(b))outsideBlocks.push(...orientedBoxes(b,outsideBlocks.splice(oldBlockCount)));ox=oz=0;target=scene;
}
sites.forEach(makeBuilding);
let roomLayer=null,currentLayerKey='',roomBlocks=[],activeB=null,activeF=1;
function sit(id,x,z,angle,lift=0){
 const m=makeStudent(id,true);m.position.set(ox+x,oy,oz+z);m.rotation.y=angle;
 if(lift){m.position.y+=lift;m.scale.multiplyScalar(.91)}
 m.userData.pose(0,0,0);m.traverse(o=>o.castShadow=false);target.add(m);indoorPeople.push(m)
}
function layer(b,f){
 const key=b?b.id+':'+f:'';
 if(currentLayerKey===key)return;currentLayerKey=key;
 if(roomLayer){scene.remove(roomLayer);roomLayer.traverse(o=>{if(o.isInstancedMesh)o.dispose()});roomLayer=null}
 activeB=b;activeF=f;roomBlocks=[];indoorPeople=[];if(!b||b.kind==='gym')return;
 roomLayer=new T.Group();scene.add(roomLayer);target=roomLayer;blocks=roomBlocks;oy=(f-1)*H;ox=b.x;oz=b.z;
 for(let s of [-1,1]){
 const hub=s*19.5;
 sign(f+'F',hub,2.98,-3.24,.55,.46,'#16576c','#fff');
 sign(f+'F',hub-s*1.35,1.85,-5.6,1,.62,'#136179','#fff',s*PI/2);
 if(f<b.levels)sign('↑ 上楼',hub+.87,2.98,-3.24,1.04,.42,'#1b7384','#fff');
 if(f>1)sign('↓ 下楼',hub-.87,2.98,-3.24,1.04,.42,'#1b7384','#fff');
 sign('楼梯 '+(s<0?'←':'→'),s*12,2.97,-.682,1.68,.49,'#166157','#fff',PI)
 }
 for(let i=0;i<4;i++){
  if(!hasRoom(b,f,i+1))continue;
  const cx=roomXs(b,f)[i],myClass=typeof formName==='function'&&isHomeRoom(b,f,i+1);
  sign(myClass?f+'0'+(i+1)+' · '+formName(yearProfile(),true):roomName(b,f,i+1),cx,3.035,-3.263,myClass||isBrotherClass(b,f,i+1)?3.16:2.34,.59,myClass?'#0d7566':'#155472','#ffffff');
  ox=b.x+cx;oz=b.z-7.9;
  if(b.kind!=='dorm'&&b.kind!=='food'&&!(b.kind==='office'&&f===2&&abs(cx)<6)){
  box(0,.926,-4.31,7.45,.061,.3,0xfaf4e7);
  for(let side of [-1,1]){
    const edge=side*3.66;
    box(edge,2,-4.28,.55,2.63,.16,0x77aab2);
    for(let j=0;j<4;j++)box(edge+side*(j-1.5)*.13,2,-4.178,.074,2.69,.083,0x90c5c5);
    box(edge,1.71,-4.119,.59,.1,.06,0x25607a)
  }
  box(0,3.31,-4.24,8.19,.05,.05,0x536b83);
  for(let j=-3;j<=3;j++)box(j,1.935,-4.38,.066,2,.072,frame);
  for(let y of [.95,2.42,2.93])box(0,y,-4.38,7.5,.06,.072,frame);
  }
  for(let j of (b.kind==='food'||b.kind==='office'&&f===2&&abs(cx)<6||b.kind==='lib'&&f!==3&&!(f===2&&i===0)?[]:b.kind==='dorm'?[0]:[-2.45,2.45])){
   box(j,3.48,-1.75,.28,.075,2.57,0xc8cfc9);lightbar(j,3.425,-1.75,.2,.052,2.38);
   box(j,3.48,1.67,.28,.075,2.57,0xc8cfc9);lightbar(j,3.425,1.67,.2,.052,2.38)
  }
  furnish(b.kind,i+1,f,b.id);
  ox=b.x;oz=b.z
 }
 flush();faceCourt(roomLayer,b);
 roomBlocks=orientedBoxes(b,roomBlocks);
 target=scene;blocks=outsideBlocks;ox=oy=oz=0
}
