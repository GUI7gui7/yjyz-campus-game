// Open central halls of buildings ③–⑥, between classrooms 102 and 103.
function openSchoolBays(b){
 const plaster=0xfff5de,stone=0x8f918c,shadow=0x726f66,tile=0xc5baaa,
       bronze=0x9e673f,wood=0xc58a5d,green=0x416e6b;
 // Keep this texture independent of the campus RNG and its student paths.
 if(!mats.has('bayTerrazzo')){
 const terrazzo=texture(768,1024,(c,w,h)=>{
  let v=805;
  const r=()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296);
  const fill=(col,...args)=>{c.fillStyle=col;c.fillRect(...args)};
  fill('#a7a9a0',0,0,w,h);
  for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){
   fill(['#e1ded2','#dfdbcf','#e4e1d6','#dcdacf'][Math.floor(r()*4)],x+.5,y+.5,63,63);
   fill('#fff9ea81',x+1,y+1,62,1)
  }
  for(const side of [0,1]){
   fill('#628384',side?w-54:36,0,18,h);
   fill('#ab8766',side?w-61:58,0,3,h);
   fill('#faf0d8',side?w-48:43,0,3,h);
   for(const z of [270,964]){
    const x=side?w-45:45;
    c.save();c.translate(x,z);c.rotate(PI/4);
    fill('#f6ecd4',-19,-19,38,38);fill('#527371',-15,-15,30,30);
    fill('#e3c49d',-7,-7,14,14);c.restore()
   }
  }
  for(const z of [270,964]){
   fill('#728988',65,z-4,w-130,8);fill('#f2eedc',66,z-1,w-132,2)
  }
  for(let j=0;j<25200;j++)fill(j%2?'#46372518':'#fffffc5b',r()*w,r()*h,r()*2+1,r()*2+1);
  // Contact shading along the floor perimeter and the sheltered soffit.
  let g=c.createLinearGradient(0,0,0,h);
  for(const [a,col] of [[0,'#28333008'],[.3,'#28333021'],[.58,'#28333029'],[1,'#28333005']])g.addColorStop(a,col);
  fill(g,0,0,w,h)
 });
 mats.set('bayTerrazzo',new T.MeshLambertMaterial({map:terrazzo}))
 }
 const floorMaterial=mats.get('bayTerrazzo');
 // Illustrated postcards and study notes. No external images or fonts.
 function exhibit(memory){
  const key=memory?'bayMemory':'bayStudy';
  if(mats.has(key))return mats.get(key);
  const map=texture(1536,512,(c,w,h)=>{
   const pine='#154f54',jade='#32867d',rust='#a64f32',cream='#fff5dc',blue='#264861';
   function rect(col,...dims){c.fillStyle=col;c.fillRect(...dims)}
   function disc(col,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
   function words(t,x,y,size,col=blue,font='Microsoft YaHei'){
    c.fillStyle=col;c.font='bold '+size+'px '+font+', sans-serif';c.fillText(t,x,y)
   }
   function polygon(col,...pts){
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()
   }
   rect(memory?pine:'#215173',0,0,w,h);
   for(let k=0;k<24;k++)rect('#FFFFFF09',0,16+21*k,w,1);
   rect('#edbf72',43,37,8,53);
   words(memory?'给三年后的我':'课间十分钟',74,82,54,cream,'KaiTi');
   words(memory?'毕业季   /   校园明信片展':'课间学习角   /   同学来稿',1085,76,30,'#fbe1ac');
   // A little paper plane and dotted trail.
   c.strokeStyle='#fff1d3ab';c.lineWidth=3;c.setLineDash([8,11]);
   c.beginPath();c.moveTo(524,71);c.bezierCurveTo(697,36,711,121,924,52);c.stroke();c.setLineDash([]);
   polygon(cream,[917,41],[1002,20],[954,91],[950,60],[984,31],[942,54]);
   const notes=memory?[
    ['白拱下的约定','毕业那天，还在这里合影。'],
    ['借书卡的背面','那页没读完的书，后来呢？'],
    ['回到湖边','别忘了抬头看一眼晚霞。']
   ]:[
    ['语文  ·  晨读','挑一句喜欢的诗，读给同桌听。'],
    ['数学  ·  错题本','把漏掉的条件圈出来。'],
    ['英语  ·  口语','试着用英语介绍校园。']
   ];
   notes.forEach(([title,line],k)=>{
    c.save();c.translate(282+486*k,309);c.rotate([-.023,.017,-.014][k]);
    rect('#0c263c91',-218,-169,452,353);rect(k===1?'#fffae9':'#fffef8',-226,-176,452,352);
    c.translate(-208,-157);
    const bg=c.createLinearGradient(0,0,0,207);
    bg.addColorStop(0,['#86cbd7','#a6d6d3','#f19389'][k]);bg.addColorStop(1,k===2?'#fee29e':'#f7edd4');
    rect(bg,0,0,416,208);disc('#fff4b6',325,58,29);
    polygon('#7ab6a0',[0,208],[0,111],[118,69],[208,121],[298,108],[416,67],[416,208]);
    rect('#549080',0,136,416,72);
    if(!k){
     polygon('#d9bf9f',[48,208],[173,136],[243,136],[377,208]);
     for(const x of [25,390]){rect('#76543e',x-5,80,10,98);disc('#28685f',x,86,25);disc('#438473',x-7,59,17)}
     c.lineWidth=17;c.strokeStyle='#fffff3';c.beginPath();c.moveTo(0,103);c.lineTo(84,103);
     c.moveTo(59,179);c.bezierCurveTo(98,-24,318,-24,357,179);c.moveTo(332,103);c.lineTo(416,103);c.stroke()
    }else if(k===1){
     rect('#ebcfaa',71,69,274,103);rect(cream,55,54,306,18);
     for(let n=0;n<15;n++)rect('#31516a',79+n*18,72,10,99);
     rect('#faf3da',173,116,70,56);rect(pine,186,126,44,46);
     rect('#609eb0',0,173,416,35);for(let n=0;n<9;n++)rect('#ebf5ec94',43*n,181+7*(n%3),55,2)
    }else{
     rect('#638da0',0,155,416,53);
     for(let n=0;n<14;n++)rect('#fbdab0',289+25*sin(n*1.74),161+3*n,47,1.8);
     for(let x of [64,103,142,181])rect('#924535',x,85,7,76);
     polygon('#734242',[32,99],[95,69],[126,36],[157,69],[222,99]);
     rect('#ffe2ab',57,151,139,6);rect('#6e413c',59,128,137,6)
    }
    if(!memory){
     rect('#fdf8e8f0',47,34,322,121);
     words(['海 上 生 明 月','a² + b² = c²','After class'][k],k===1?66:78,111,k===1?42:44,pine,k===0?'KaiTi':'Georgia')
    }
    words(title,0,259,37,k===2?rust:pine);words(line,0,303,25);
    rect('#ebc99bc9',146,-28,124,21);disc('#8a3623',208,-13,8);disc('#e78658',206,-15,6);
    c.restore()
   })
  });
  mats.set(key,new T.MeshBasicMaterial({map}));return mats.get(key)
 }
 // Orient the rear entry towards students coming from the labs.
 sign(b.name+'　·　架空层',0,3.44,-12.36,4.68,.49,'#175459','#fff5df',PI);
 for(const s of [-1,1]){
  const label=s<0?'← 楼梯   102':'103   楼梯 →';
  sign(label,s*4.5,3.41,-3.36,2.67,.44,'#175459','#fff5df')
 }
 // Shared lintel spans both tiled bays without adding a centre post.
 box(0,3.463,-.412,18,.316,.454,plaster);
 box(0,3.318,-.412,18,.041,.482,bronze);
 box(0,3.267,-.412,18,.07,.516,tile);
 for(const z of [-3.6,-12.1]){
  box(0,3.438,z,18,.369,.43,plaster);
  box(0,3.237,z,18,.034,.45,stone);
  for(const s of [-1,1])box(s*8.641,3.117,z,.63,.234,.385,plaster,0,0,-s*.53)
 }
 for(const x of [-8.731,-4.5,0,4.5,8.731]){
  box(x,3.486,-7.85,.354,.269,8.05,plaster);
  box(x,3.331,-7.85,.278,.058,8.08,tile)
 }
 for(const s of [-1,1]){
  flat(s*4.465,.0405,-6.31,8.93,12.26,0xffffff,floorMaterial);
  // Only wrap the two front posts already present on each side.
  for(const [u,z,w,d] of [[3.08,-.13,.64,.69],[6.25,-.42,.38,.45]]){
   const x=s*u;
   for(const [y,dh,extra,col] of [[.102,.16,.079,stone],[.358,.36,.032,tile],[.565,.055,.048,shadow],[.606,.035,.064,plaster],[3.097,.076,.109,tile],[3.189,.109,.201,plaster],[3.27,.059,.343,tile]]){
    box(x,y,z,w+extra,dh,d+extra,col)
   }
   for(const e of [-1,1])box(x+e*(w/2-.053),1.829,z+d/2+.006,.026,2.408,.019,0xcfab87);
   contact(x,z,1.57,1.56,.047)
  }
  for(const x of [2.25,6.75])for(const z of [-5.853,-9.84]){
   box(s*x,3.546,z,1.62,.14,.29,stone);
   box(s*x,3.466,z,1.71,.044,.353,plaster);
   for(const dz of [-.072,.072])lightbar(s*x,3.433,z+dz,1.526,.039,.089)
  }
  // Both posters face the middle aisle. The trim stays within the wall buffer.
  const z=-7.855,mount=8.94;
  box(s*(mount-.052),.174,z,.055,.325,8.986,stone);
  box(s*(mount-.055),.349,z,.064,.033,8.984,wood);
  box(s*(mount-.058),1.798,z,.074,2.023,6.047,green);
  for(const v of [-1,1]){
   box(s*(mount-.085),1.804+v*.979,z,.12,.088,6.111,bronze);
   box(s*(mount-.084),1.804,z+v*2.977,.11,1.904,.073,wood);
   for(let j=0;j<6;j++)box(s*(mount-.059),1.8,z+v*(3.19+j*.132),.081,2.015,.086,j%2?wood:bronze)
  }
  box(s*(mount-.096),2.846,z,.139,.064,6.269,shadow);
  lightbar(s*(mount-.125),2.796,z,.048,.03,5.95);
  unit(geoPlane,s*(mount-.1),1.8,z,5.88,1.865,1,0xffffff,-s*PI/2,0,0,exhibit(s<0),false)
 }
}

// Central building. X grows east, the lake is north (-Z). The 2F route and
// the ground-level crossing occupy the same footprint under the back landing.
const northFlight={axis:-15.25,half:1.40,top:2.6,foot:12.6,count:26};
function exhibitBays(s){
 // Two shortened exhibition rooms leave an uninterrupted door-to-door axis.
 const face=0xf0dfca,trim=0xbf8469,steel=0x4a7884;
 const pane=(x,z,w,y,h)=>box(s*x,y,z,w,h,.17,face);
 for(const z of [-3.39,-12.42]){
  pane(5.365,z,7.27,3.165,.9);
  if(z< -10){
   pane(5.365,z,7.27,.455,.91);
   unit(geoPlane,s*5.365,1.83,z-.096,6.54,1.87,1,0xffffff,PI,0,0,glazed);
   for(let x of [1.925,8.805])pane(x,z,.39,1.835,1.88);
   for(let y of [.9,2.8])box(s*5.365,y,z-.156,6.95,.13,.48,ivory);
  }else{
   for(const [x,w] of [[2.65,1.825],[7.21,3.55]]){
    pane(x,z,w,.463,.926);
    box(s*x,1.83,z,w,1.807,.066,0x96b8bf);
    for(let j=-2;j<=2;j++)box(s*(x+w*j/4),1.835,z,.067,1.8,.23,frame);
    for(let a of [.92,2.31,2.71])box(s*x,a,z,w,.058,.23,frame)
   }
   for(let x of [3.58,5.42])box(s*x,1.351,z,.113,2.7,.31,steel)
  }
 }
 box(s*1.73,1.81,-7.916,.18,3.62,9.27,face);
 box(s*1.61,.186,-7.92,.086,.37,9.12,trim);
 box(s*1.61,3.17,-7.899,.08,.59,9.12,trim);
 for(let z of [-3.47,-12.33])box(s*1.738,1.8,z,.345,3.6,.36,trim);
 for(let j=0;j<3;j++){
   const z=-5.07-2.807*j;
   box(s*1.574,1.692,z,.08,1.552,2.27,0x9e694f);
   box(s*1.523,1.692,z,.03,1.435,2.15,0xfff5dc);
   sign((s>0?['志存高远','勤学笃行','洁身自好']:['阳江学堂','百年校史','城南校园'])[j],s*1.49,1.9,z,1.71,.54,'#145660','#fff6dd',-s*PI/2,'KaiTi');
   for(let k=0;k<3;k++)box(s*1.49,1.423-.107*k,z,.018,.027,1.621-.146*k,0x997659)
 }
 lightbar(s*5.55,3.56,-7.91,2.2,.07,.28)
}
function historyCourt(){
 const N=northFlight,{half,top,foot,count}=N,run=foot-top,mid=(foot+top)/2,z=N.axis;
 const steel=0x526d76,bright=0xdde6e3,sand=0xe0b595,base=0xb87f66,stone=0xd7cec0,trim=0xede3d2;
 const inset=0x547875,rise=H/count,step=run/count,tilt=Math.atan(H/run);
 // Open ground floor. Use the same grid of columns in the collision model.
 paved(0,-6.27,36,12.45,.043,0xf2ede7);
 paved(0,-16.18,38,7.5,.046);
 for(let v of [-3.54,-11.84]){
  box(0,H-.456,v,36,.369,.52,trim);
  box(0,.049,v,35.92,.01,.16,inset);
  for(let s of [-1,1])for(let x of [3.08,9,15]){
   box(s*x,1.745,v,.55,3.49,.55,0xefe4cf);
   box(s*x,.417,v,.629,.834,.626,base);
   box(s*x,.889,v,.656,.125,.656,sand);
   box(s*x,3.136,v,.693,.266,.693,stone);
   contact(s*x,v,1.99,1.99,.058)
  }
 }
 for(let x of [-15,-9,-3.08,3.08,9,15]){
  box(x,3.485,-7.7,.47,.268,8.75,trim);
  box(x,.051,-7.67,.109,.008,9.52,0x93a5a3)
 }
 // At ground level, signs face the lake and direct walkers around the south stair.
 box(0,1.742,-.109,10.54,3.483,.22,0xeacdb6);
 for(let xx of [-4.68,-3.92,-3.16,3.16,3.92,4.68])box(xx,1.73,-.284,.085,3.46,.164,0xba775f);
 box(0,1.74,-.264,5.43,1.315,.1,0xbb8566);
 sign('←　升 旗 广 场　→',0,1.739,-.328,5.3,1.204,'#175459','#fff5df',PI);
 for(let xx of [-8,8])sign('天鹅池',xx,2.944,-11.904,2.18,.474,'#155460','#fff5df',0);
 for(let x of [-12,-6,0,6,12])for(let v of [-5.62,-9.74]){
  box(x,3.531,v,1.94,.119,.31,steel);lightbar(x,3.45,v,1.883,.053,.234)
 }
 for(let v of [-4.81,-7.97,-11.22])lightbar(0,H+3.494,v,1.316,.093,.266);
 for(let s of [-1,1]){
  sign('一楼架空层　↑　天鹅池',s*9,3.07,-.373,4.18,.543,'#135961','#fffde8');
  sign('升旗广场　↑',s*9,3.02,-12.57,2.68,.523,'#135961','#fffde8',PI);
  box(s*9,3.04,-.45,4.26,.64,.108,0x875c44);
  box(s*9,3.04,-12.46,2.83,.64,.14,0x875c44)
 }
 sign('校史展　·　北梯 ↑',0,H+3.026,-3.233,3.03,.539,'#8c4437','#ffedc8');
 sign('校史展　·　南梯 ↑',0,H+3.06,-12.665,3.01,.527,'#8c4437','#ffedc8',PI);
 for(let v of [-3.41,-12.45])box(0,H+3.21,v,3.51,.814,.286,trim);
 // Common north landing spans a pedestrian tunnel. Symmetric east and west flights.
 box(0,H-.186,(z-half-12.35)/2,top*2,.372,-12.35-z+half,trim);
 box(0,H-.293,z-half-.014,5.25,.59,.17,sand);
 for(let s of [-1,1]){
  for(let v of [z+1.18,z-1.18]){
   const x=2.31;
   box(s*x,1.866,v,.439,3.732,.436,trim);
   box(s*x,.39,v,.529,.78,.519,base)
  }
  for(let j=0;j<count;j++){
   const x=s*(top+step*(j+.5)),y=H-rise*j;
   box(x,y/2-.042,z,step+.003,y-.067,half*2-.34,sand);
   box(x,y-.107,z,step+.006,.208,half*2,stone);
   box(x,y+.003,z,step,.012,half*2-.13,j%2===0?0xe1dace:0xddd8ce);
   box(x+s*(step*.5-.069),y+.014,z,.037,.013,half*2-.16,steel);
   for(let edge of [-1,1]){
    const v=z+edge*(half-.081);
    for(let r of [-1,1])box(x+r*step*.25,.471+y,v,.037,1.028,.038,bright);
    if(j%5===0)box(x,y+.484,v,.089,1.08,.085,steel)
   }
  }
  for(let edge of [-1,1]){
   const v=z+edge*(half-.081);
   for(let [height,thick,depth,c] of [[-.196,.397,.168,base],[-.355,.125,.2,trim],[.259,.069,.075,steel],[1.053,.093,.101,steel],[1.101,.042,.087,bright]]){
    box(s*mid,H*.5+height,v,Math.hypot(H,run)+.143,thick,depth,c,0,0,-s*tilt)
   }
   box(s*foot,.574,v,.113,1.149,.115,steel)
  }
  // Edge of the short neck returning from the upper landing to the exhibits.
  for(let j=0;j<8;j++)box(s*2.49,H+.5,-12.508-j*.176,.056,1,.052,bright);
  box(s*2.49,H+1.008,-13.179,.099,.094,1.36,steel);
  box(s*2.49,H+.16,-13.179,.143,.318,1.36,base);
  box(s*2.47,H+.5,z+half-.084,.131,1.09,.139,steel)
 }
 for(let j=-14;j<=14;j++)box(j*.179,H+.512,z-half+.087,.048,1.034,.043,bright);
 box(0,H+1.033,z-half+.087,5.28,.09,.095,steel);
 box(0,H+.144,z-half+.087,5.24,.284,.135,base);
 box(0,H+.465,z-half+.116,3.317,.675,.111,inset);
 sign('北 梯　·　校 史 展',0,H+.465,z-half+.032,3.28,.64,'#145962','#fff3d7',PI);
 sign('← 西　　　东 →',0,H+.465,z-half+.188,3.31,.62,'#12545e','#fffde4');
 sign('架空层 ↑',0,H-.3,z-half-.108,2.29,.422,'#94543f','#fff3dc',PI);
 lightbar(0,H-.389,z,1.35,.053,.229)
}


function architecture(b,h){
 if(openSchool(b))openSchoolBays(b);
 const {kind:k,levels:N}=b,red=0xd39376,cream=0xf1e4c6,off=k==='office';
 if(k==='lib'){libraryShell();return}
 // Recessed roof, raised parapet and two stairhead louvres
 box(0,h+.35,-6.13,41.46,.15,11.74,0x877e78);
 for(let s of [-1,1]){
  box(s*21,h+.54,-6.05,.26,.88,12.8,0xd4ad90);
  box(0,h+.54,-6.06+s*6.3,42.3,.85,.24,0xd4ad90);
  box(s*15,h+.56,-7,5,.48,2,0xacadb0)
 }
 if(k==='school'||k==='lab'||staffB(b)){
 const s=staffB(b)?(reversed(b)?-1:1):b.x<0?1:-1,base=openSchool(b)?H:0,sideH=h-base,sideY=base+sideH*.5;
 box(s*19.93,sideY,-.18,2.13,sideH+.59,1.2,red);
 box(s*20.3,sideY,.51,1.952,sideH+.59,.26,red);
 // End the side trim at the classroom wall, clear of the gallery exit.
 box(s*21.15,sideY,-7.2,.33,sideH,7.9,cream);
 for(let i=0;i<N;i++){
  const y=i*H;
  if(y>=base)for(let j of [1.08,2.22])box(s*20.19,y+j,.65,.9,.14,.03,0x7e6960);
  for(let xx=-18;xx<19;xx+=3){
   if(i>0)box(xx,y+2,-.15,.14,3.17,.28,cream)
  }
  for(let a of [-1,1]){
   if(i>0)box(a*11.47,y+.45,.022,15.47,.12,.115,cream);
   if(i>0)box(a*11.47,y+.19,.052,15.47,.33,.133,red)
  }
 }
 for(let z=-11;z<-.6;z+=1.2)box(s*19.14,h+1.03,z,5.08,.136,.23,0x9c9b97);
 for(const z of [-5.9,-11.26])box(s*21.51,sideY+.475,z,.45,sideH+.95,.43,wall);
 box(s*21.53,h+.96,-5.83,.38,.33,11.22,cream);
 box(s*21.23,h-.11,-6.23,.12,1.06,4.62,red);
 sign(b.name,s*21.36,h-.1,-6.21,4.24,.78,null,'#483435',s*PI/2,'KaiTi');
 if(staffB(b)){
  // Street number panels face the east approach, with no overhead link.
  box(s*21.27,h*.53,-8.55,.24,6.8,1.83,0x904f3d);
  for(const [i,t] of Array.from('教工宿舍').entries())sign(t,s*21.413,h*.53+2.3-i*1.16,-8.55,1.01,1.01,null,'#fff3db',s*PI/2,'KaiTi');
  sign(b.id==='d7'?'B 北':'B 南',s*21.418,h*.53-2.58,-8.55,1.42,.73,null,'#fff3db',s*PI/2)
 }
 }
 if(!off)return;
 historyCourt();
 // School assembly court: sandstone portal, upper glazing and suspended display
 for(let s of [-1,1]){
  box(s*6.38,h*.59,1.89,1.42,h*1.18,3.41,red);
  box(s*5.61,h*.59,2.37,.2,h*1.18,2.58,cream);
  box(s*6.45,h*.59,3.61,1.18,h*1.16,.06,0xce9172);
  box(s*13.54,h+.65,.14,13.95,.27,.48,red);
  for(let j=0;j<5;j++)box(s*(7.8+3*j),h+1.41,.1,.067,1.6,.086,0x704a40);
  const slogan=s<0?'尊师力学':'爱生勤教';
  for(let i=0;i<4;i++)sign(slogan[i],s*13.51-4.43+i*2.97,h+1.99,.245,2.59,2.48,null,'#a6191a',0,'KaiTi')
  for(let j=0;j<7;j++)box(s*(6.8+j*2.17),(h+H)/2,.23,.146,h-H,.24,cream);
  for(let i=0;i<21;i++){
   let a=i*PI/40,r=14.02,xx=s*(6+r*sin(a)),zz=1.65+r*(1-cos(a));
   box(xx,4.03,zz,1.68,.25,2.99,cream,-s*a);
   box(xx,4.39,zz,1.69,.62,2.94,0xe8e1c8,-s*a);
   box(xx,4.733,zz,1.691,.066,2.83,0x477548,-s*a);
   if(!(i%4)){post(xx,1.98,zz,.183,4,cream);block(xx,zz,.27,.27)}
  }
  for(let i=2;i<6;i++)box(s*14.12,2.17+i*1.34,.35,11.84,.112,.46,cream)
 }
 // Glazed front, deep lintel and inscriptions from the supplied approach footage.
 box(0,h*1.18,1.91,14.2,1.32,3.4,0xc4846f);
 for(let j=0;j<8;j++)box(0,h*1.18,2.42-j*1.97,13.834,.394,.317,0xae7361);
 for(const dir of [-1,1]){
   box(dir*6.57,h*1.18,-5.016,.9,.512,15.84,0xb4755e);
   const words=dir===1?'一脉承老校雄踞三洲堪卧虎':'中气贯长天名扬四海可藏龙';
   const tex=texture(128,1536,(c,w,h)=>{
     c.fillStyle='#b42d29';c.fillRect(0,0,w,h);
     c.fillStyle='#ffe59c';c.textAlign='center';c.textBaseline='middle';c.font='bold 101px KaiTi, Microsoft YaHei';
     Array.from(words).forEach((t,i)=>c.fillText(t,64,91+i*119+(i>=5?48:0),116))
   });
   unit(geoPlane,dir*6.374,11.72,3.683,1.093,11.506,1,0xffffff,0,0,0,new T.MeshBasicMaterial({map:tex}),false);
 }
 const glass=texture(640,768,(c,w,h)=>{
   let t=c.createLinearGradient(0,0,0,h);
   t.addColorStop(0,'#588ea4');t.addColorStop(.35,'#8db5bd');t.addColorStop(.55,'#437994');t.addColorStop(1,'#205467');
   c.fillStyle=t;c.fillRect(0,0,w,h);
   for(let i=0;i<14;i++){c.fillStyle=i%3===1?'#31596518':'#e5ffff0c';c.fillRect(i*46,0,46,h)}
   c.fillStyle='#ffffff14';c.beginPath();c.moveTo(479,0);c.lineTo(640,0);c.lineTo(253,h);c.lineTo(129,h);c.fill();
 });
 const pane=new T.MeshBasicMaterial({map:glass});
 unit(geoPlane,0,12.632,2.236,11.145,10.328,1,0xffffff,0,0,0,pane,false);
 for(let i=-6;i<=6;i++)box(i*.858,12.632,2.277,.047,10.328,.063,0x345369);
 for(let i=0;i<8;i++)box(0,7.55+i*1.417,2.301,11.1,.069,.075,0x315163);
 for(let s of [-1,1]){
   box(s*4.953,5.624,2.287,1.229,3.73,.172,0x417b88);
   box(s*4.293,5.624,2.297,.127,3.71,.188,0x253e52);
   for(let j=0;j<3;j++){
     box(s*3.264,H*(1-(j+1)*.25)+.69,2.61+2.246*j,.29,.37,2.17,0x586e36,0,.414)
   }
 }
 box(0,10.355,2.547,7.944,3.545,.285,0x142936);
 sign('阳江市第一中学',0,10.96,2.731,7.63,1.275,'#142531','#f8454d');
 sign('志　爱　勤　礼　洁',0,9.71,2.731,7.63,1.075,'#142531','#fb5957');
 for(let j=0;j<24;j++){
  let y=H*(j+1)/24;
  box(0,y*.5,9.83-.37*j,10.53,y,.38,0xb4a79d);box(0,y+.018,9.97-.37*j,10.49,.035,.073,ivory)
 }
 box(0,H-.09,.53,10.6,.18,1.12,0xb4a79d);
 for(let s of [-1,1]){
  box(5.32*s,2.47,5.5,.31,1.13,10.3,cream,0,.414);
  box(5.32*s,3,5.53,.35,.079,10.3,0x74898d,0,.414)
 }
}
function flagCourt(){
 const x=-.43,z=-27;
 box(x,.16,z,6.4,.34,3.5,0x9b7061);box(x,.47,z,5.8,.35,3.07,0xb3846f);box(x,.79,z,4.9,.35,2.64,0xa97560);
 post(x,8.46,z,.099,15.26,0xbec8ce);ball(x,16.09,z,.133,.133,.133,0xe0af59);
 block(x,z,6.37,3.51);
 const map=texture(768,512,(ctx,w,h)=>{
  ctx.fillStyle='#e32422';ctx.fillRect(0,0,w,h);ctx.fillStyle='#ffe16b';
  function star(x,y,r,a){ctx.beginPath();for(let j=0;j<10;j++){let t=a+PI*j/5,d=j%2?r*.382:r;ctx.lineTo((x+d*cos(t))*25.6,(y+d*sin(t))*25.6)}ctx.fill()}
  star(5,5,3,-PI/2);for(let [x,y] of [[10,2],[12,4],[12,7],[10,9]])star(x,y,1,Math.atan2(5-y,5-x));
 });
 const geo=new T.PlaneGeometry(3.36,2.24,24,6);geo.translate(1.68,0,0);
 const obj=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}));obj.position.set(x,14.88,z);obj.frustumCulled=false;scene.add(obj);
 return t=>{let v=geo.attributes.position;for(let i=0;i<v.count;i++){const u=v.getX(i);v.setZ(i,(sin(u*4-t*3.7)*.115+sin(u*2-t*2)*.145)*min(1,u))}v.needsUpdate=true}
}
