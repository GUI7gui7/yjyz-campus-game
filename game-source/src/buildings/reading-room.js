// Standard reading rooms only. Furnish the exhibition and auditorium first.
// Coordinates are room-local, with the entrance at +Z and the book wall at +X.
const readingRoom=(()=>{
 let surfaces;
 const sides=[-1,1],span=8.14,width=span/8,pitch=.445;
 const oak=0xc19765,lightOak=0xe2bd8e,walnut=0x956649,frame=0xf4f4f0,trim=0xb5babc;
 function assets(){
  // A private deterministic stream keeps the rest of the campus untouched.
  let seed=53061;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const material=(w,h,draw,lit=false,repeat=1)=>{
   const map=texture(w,h,draw,repeat,repeat);
   return lit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map})
  };
  function grain(c,w,h,color){
   c.fillStyle=color;c.fillRect(0,0,w,h);
   for(let i=0;i<740;i++){
    const x=rand()*w,y=rand()*h;
    c.strokeStyle=i%3?'#541e1113':'#ffe9bf32';c.lineWidth=.3+rand()*1.18;
    c.beginPath();c.moveTo(x-w*.5,y);c.quadraticCurveTo(x,y+rand()*6-3,x+w*.5,y+rand()*2-1);c.stroke()
   }
  }
  const desk=material(512,256,(c,w,h)=>{
   grain(c,w,h,'#e6bea3');
   const g=c.createLinearGradient(0,0,0,h);
   for(const [k,v] of [[0,'#774e3212'],[.4,'#fff4d842'],[.5,'#ffe2c622'],[.6,'#fff4d842'],[1,'#774e3212']])g.addColorStop(k,v);
   c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  const terrazzo=material(512,512,(c,w,h)=>{
   c.fillStyle='#cadbc3';c.fillRect(0,0,w,h);
   const chips=['#63776178','#f3f4dcce','#6d857590','#fffff8cf','#ad987759','#bec1a4af'];
   for(let j=0;j<29500;j++){
    const s=rand()**4*1.91+.51;
    c.fillStyle=chips[j%6];c.fillRect(rand()*w,rand()*h,s,s*(.42+rand()))
   }
   for(let i=0;i<2;i++){
    c.fillStyle='#77887773';c.fillRect(i*w/2,0,1,w);c.fillRect(0,i*h/2,w,1)
   }
  },false,3);
  const back=material(384,192,(c,w,h)=>{
   c.save();c.rotate(Math.PI/2);c.translate(0,-w);grain(c,h,w,'#a16f5d');c.restore();
   const g=c.createLinearGradient(0,0,0,h);
   for(const [i,v] of [[0,'#fff5c4'],[.035,'#ffd7adbd'],[.26,'#efb99459'],[.75,'#592f2966'],[1,'#2f1519df']])g.addColorStop(i,v);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   const shade=c.createLinearGradient(0,0,w,0);
   for(const [i,v] of [[0,'#33191d99'],[.06,'#f5b57f06'],[.91,'#68362b05'],[1,'#321918a8']])shade.addColorStop(i,v);
   c.fillStyle=shade;c.fillRect(0,0,w,h)
  },true);
  const wood=material(384,128,(c,w,h)=>grain(c,w,h,'#9d6d55'),true);
  const book=material(512,320,(c,w,h)=>{
   c.fillStyle='#fffbe9';c.fillRect(0,0,w,h);
   for(const x of [0,256]){
    c.fillStyle='#3c5a60';c.fillRect(x+20,21,91,8);
    for(let j=0;j<19;j++){
     c.fillStyle=j%5===0?'#384765':'#727879';
     const length=j%6===5?90:212;
     for(let k=0;k<length;k+=7)c.fillRect(x+21+k,49+j*13,5,2+rand()*4)
    }
   }
   c.fillStyle='#f9c86e90';c.fillRect(309,112,137,9);c.fillRect(24,165,83,10);
   const g=c.createLinearGradient(232,0,278,0);g.addColorStop(0,'#88483100');g.addColorStop(.5,'#70432763');g.addColorStop(1,'#77463500');
   c.fillStyle=g;c.fillRect(230,0,50,h);c.fillStyle='#bb5740';c.fillRect(461,0,15,53)
  });
  // 256 indexed spines on one atlas. Narrow tops and sides are real faces, so
  // the books still have depth from a seat or when walking along the shelves.
  const colors=['#384057','#303937','#ede0c8','#903c37','#4b6383','#295660','#98735f','#eee8d9',
   '#26344c','#635356','#cec6a5','#527a70','#565772','#384259','#e0c399','#b8c4c4'];
  const titles=['现代文学','山海小记','南方草木','城市地理','散文选读','岭南风物','岁时纪事','自然观察',
   '少年文库','星空图志','诗词鉴赏','古代史话','美术基础','艺术年鉴','海洋漫谈','数学札记'];
  const covers=material(1024,1024,c=>{
   for(let id=0;id<256;id++){
    const k=id%16,x=(id%32)*32,y=Math.floor(id/32)*128;
    const light=[2,7,10,14,15].includes(k),ink=light?'#28384c':'#f4e4bc';
    c.save();c.translate(x,y);
    c.fillStyle=colors[k];c.fillRect(0,0,32,128);
    c.fillStyle='#0005';c.fillRect(0,0,2,128);c.fillRect(30,0,2,128);
    c.fillStyle='#fff3';c.fillRect(2,0,2,128);c.fillRect(3,1,26,1);
    c.textAlign='center';c.fillStyle=ink;c.font='bold 13px "Microsoft YaHei", sans-serif';
    [...titles[id>>4]].forEach((t,j)=>c.fillText(t,16,22+j*15));
    c.fillRect(7,78,18,1.5);c.font='9px serif';c.fillText(String(id%23+1),16,90);
    c.fillStyle='#f7f2df';c.fillRect(3,97,26,20);c.fillStyle='#30303d';
    c.font='7px sans-serif';c.fillText('I'+(109+id),16,105);
    for(let i=7;i<=25;i+=2)c.fillRect(i,108,1+rand()*.6,5);
    c.restore()
   }
   c.fillStyle='#e2d3ba';c.fillRect(0,0,32,128);c.fillStyle='#694a3e';c.fillRect(32,0,32,128)
  },true);
  const pos=[],uv=[],indices=[];
  function side(a,b,c,d,id){
   const i=pos.length/3,u=id%32*32,v=1024-Math.floor(id/32)*128;
   pos.push(...a,...b,...c,...d);indices.push(i,i+1,i+2,i,i+2,i+3);
   uv.push((u+1)/1024,(v-2)/1024,(u+31)/1024,(v-2)/1024,(u+31)/1024,(v-126)/1024,(u+1)/1024,(v-126)/1024)
  }
  for(let col=0;col<8;col++)for(let row=0;row<7;row++){
   const left=(col-4)*width+.035,right=left+width-.072,bottom=.176+row*pitch;
   let x=left,run=0,color=0,size=0;
   while(x<right-.02){
    if(!run){
     run=2+Math.floor(rand()*9);color=2+Math.floor(rand()*254);size=.224+rand()*.126;
     if(x>left&&rand()<.17)x+=.049
    }
    const w=Math.min(.027+rand()*.029,right-x);
    if(w<.018)break;
    const top=bottom+size+rand()*.012,front=.141+rand()*.029;
    const a=[x,top,front],b=[x+w,top,front],c=[x+w,bottom,front],d=[x,bottom,front];
    const e=[x,top,-.075],f=[x+w,top,-.075],g=[x+w,bottom,-.075],h=[x,bottom,-.075];
    side(a,b,c,d,rand()<.78?color:2+Math.floor(rand()*254));side(e,f,b,a,0);
    side(e,a,d,h,1);side(b,f,g,c,1);
    x+=w+.0016;run--
   }
  }
  // Front-facing counterclockwise winding for the four visible faces.
  for(let k=0;k<indices.length;k+=3)[indices[k+1],indices[k+2]]=[indices[k+2],indices[k+1]];
  const shelf=new T.BufferGeometry();
  shelf.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  shelf.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shelf.setIndex(indices);shelf.computeVertexNormals();
  return {desk,terrazzo,back,wood,book,covers,shelf}
 }
 function wallOfBooks(){
  const turn=-Math.PI/2;
  const strip=(mat,x,y,z,w,h)=>unit(geoPlane,x,y,z,w,h,1,0xffffff,turn,0,0,mat,false);
  box(4.156,.084,0,.397,.165,8.37,0x704a39);
  box(4.159,3.296,0,.456,.115,8.36,walnut);
  strip(surfaces.wood,3.925,3.296,0,8.36,.113);
  for(let j=0;j<=8;j++){
   const z=width*(j-4),w=j===0||j===8?.104:.051;
   box(4.156,1.703,z,.424,3.272,w,walnut);
   strip(surfaces.wood,3.939,1.703,z,w,3.27)
  }
  for(let j=0;j<7;j++){
   const y=.154+j*pitch;
   box(4.158,y,0,.417,.042,span,walnut);
   strip(surfaces.wood,3.946,y,0,span,.042);
   for(let k=0;k<8;k++)strip(surfaces.back,4.34,y+pitch/2,(k-3.5)*width,width,pitch-.036);
   if(j<6)lightbar(4.02,y+pitch-.029,0,.035,.009,span-.038)
  }
  unit(surfaces.shelf,4.163,0,0,1,1,1,0xffffff,turn,0,0,surfaces.covers,false);
  block(4.15,0,.447,8.286)
 }
 function shell(){
  flat(0,.004,0,8.796,8.803,0xffffff,surfaces.terrazzo);
  box(0,3.371,0,8.82,.074,8.826,0xf9faf7);
  for(const x of [-3.12,-1.2,.69,2.54]){
   box(x,3.326,0,.338,.021,8.78,0x263238);
   box(x,3.313,0,.025,.018,8.78,trim);
   for(let j=-3;j<=3;j++)lightbar(x+.044,3.306,j*1.236,.065,.012,.267)
  }
  for(const z of [-3.66,-1.8,0,1.8,3.66]){
   post(3.48,3.323,z,.073,.028,0x808282);
   unit(geoPost,3.48,3.304,z,.053,.015,.053,0xffffff,0,0,0,luminous,false)
  }
  // Zebra blinds stop above the sightline so the campus remains visible.
  for(let j=0;j<11;j++)box(0,3.026-j*.102,-4.112,7.365,.045,.081,0xe1e8e6,0,.181);
  for(const x of [-3.61,-2.43,-1.22,0,1.22,2.43,3.61]){
   box(x,2.531,-4.069,.034,1.126,.058,trim);
   box(x,1.466,-4.21,.042,1.059,.064,0xb7c3c6)
  }
  box(0,3.122,-4.16,7.48,.135,.19,frame);
  box(0,1.951,-4.125,7.342,.05,.103,trim);
  for(const x of [-3.922,3.922])box(x,1.65,-4.156,.576,3.313,.17,0xe8e9e7);
  for(const x of [-2.18,-1.62,.64]){
   box(x,1.37,-4.142,.433,.592,.021,x===-1.62?0xf7e1cc:0xc8e3e6);
   box(x,1.552,-4.127,.365,.067,.013,x===-1.62?0xb76356:0x367d8e);
   for(let j=0;j<4;j++)box(x,1.409-.058*j,-4.126,.32,.012,.013,0x8fa2a4)
  }
  box(-4.327,.282,0,.147,.56,8.689,0xd6b99a);
  box(-4.326,.587,0,.191,.054,8.688,lightOak);
  for(let i=-3;i<=3;i++){
   box(-4.359,1.891,i*1.157,.075,2.392,1.108,0xc5d8d9);
   box(-4.303,1.88,i*1.157+.559,.063,2.531,.048,0x80959b)
  }
  sign('阅 览 区　·　请 轻 声',-4.25,2.081,-.19,2.397,.363,'#28585a','#f9f2dd',Math.PI/2);
  block(-4.31,0,.19,8.673)
 }
 function table(x,z){
  box(x,.726,z,2.354,.049,1.079,0xbb9077);
  flat(x,.752,z,2.346,1.071,0xffffff,surfaces.desk);
  for(const side of sides){
   const a=x+side*1.093;
   for(const s of sides)box(a,.362,z+.46*s,.049,.714,.048,frame);
   box(a,.669,z,.047,.069,.968,trim);
   box(x,.669,z+side*.461,2.197,.073,.046,frame);
   box(x+side*.951,1.01,z,.056,.532,.086,0xffffff)
  }
  box(x,1.273,z,2.124,.046,.126,frame);
  lightbar(x,1.247,z,1.85,.019,.104);
  box(x,.852,z,1.598,.19,.02,0xede4df);
  contact(x,z,3.21,2.145,.012);block(x,z,2.354,1.081)
 }
 function chair(x,z,s){
  box(x,.427,z,.444,.039,.411,lightOak);
  for(const a of sides){
   const u=x+a*.19;
   box(u,.222,z-s*.173,.033,.43,.037,oak,0,s*.083);
   box(u,.394,z+s*.189,.034,.781,.036,oak,0,s*.108);
   box(u,.303,z,.028,.033,.363,oak)
  }
  box(x,.749,z+s*.227,.452,.137,.03,0xd4ae7a,0,s*.108);
  contact(x,z,.718,.655,.011);block(x,z,.456,.456)
 }
 function notebook(x,z,s,j){
  const yaw=(s>0?0:Math.PI)+.046*(j%3-1);
  box(x,.76,z,.419,.015,.272,0xf3ecde,yaw);
  flat(x,.769,z,.409,.264,0xffffff,surfaces.book,yaw);
  box(x+.19*s,.783,z,.012,.012,.167,0x29374a,yaw-.46);
  box(x+.291*s,.775,z-s*.064,.14,.042,.211,[0x627b8e,0xac6758,0x79988a,0x7b698d][j%4],yaw+.083);
  box(x+.291*s,.782,z-s*.064,.144,.022,.208,0xfff3da,yaw+.083)
 }
 function seatReader(read,x,z,s){
  read(x,z,s>0?Math.PI:0);
  // This is a room-local instance of the existing uniformed student rig.
  const student=indoorPeople[indoorPeople.length-1],torso=student?.children[0]?.children[0];
  if(!torso||torso.children.length<3)return;
  const pose=student.userData.pose;
  student.userData.pose=(phase=0,amount=0,t=0)=>{
   pose(phase,amount,t);
   torso.rotation.x+=.084;
   torso.children[0].rotation.x+=.28;
   for(let i=1;i<=2;i++){
    const arm=torso.children[i];
    arm.rotation.x=-.982;
    arm.children[0].rotation.x=-.978+.023*Math.sin(t*2.8)
   }
  };
  student.userData.pose()
 }
 return function readingRoom(n,floor,read){
  if(!surfaces)surfaces=assets();
  shell();wallOfBooks();
  // Clear 1.15 m central aisle, 0.98 m next to the shelves and two cross aisles.
  const occupied=new Set([0,1,6,7,9,20+(n+floor)%2]);
  let j=0;
  for(const side of [1,-1])for(const z of [2.55,0,-2.55]){
   const x=1.751*side;
   table(x,z);
   for(const s of sides)for(const dx of [-.579,.579]){
    const u=x+dx,v=z+s*.746;
    chair(u,v,s);
    if(occupied.has(j)){
     seatReader(read,u,v,s);
     notebook(u,z+s*.362,s,j)
    }else if(j===2)notebook(u,z+s*.362,s,j);
    else if((j+n+floor)%4===0){
     box(u,.771,z+s*.31,.215,.032,.295,0x5a8888,.13);
     box(u,.795,z+s*.31,.19,.024,.272,0xeccdb0,.085)
    }
    j++
   }
  }
 }
})();
