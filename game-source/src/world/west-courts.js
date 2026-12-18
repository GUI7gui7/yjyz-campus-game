// Outdoor courts east of the main track. Markings and paving share one surface.
// No use of the campus random stream, including for the worn concrete finish.
function westCourts(paintWest){
 const X=-107.75,volley=-42,park=55;
 const paint=0xf8f5df,steel=0x335360,sea=0x247775,ink=0x283943;
 let key=9147;
 const rnd=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296);
 // Keep each canvas below 2048 px and give each white line at least two pixels.
 // Three joined slabs, all spanning the full width between the track and the road.
 const slabs=[[-68.5,33,9],[-25,54,15],[32,60,17]];
 const w=63.5,nx=18;
 for(const [mid,d,nz] of slabs)paintWest(X,mid,w,d,26,(c,line)=>{
  const dx=w/nx,dz=d/nz;
  c.fillStyle='#b6b1a9';c.fillRect(-w/2,-d/2,w,d);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const x=-w/2+i*dx,z=-d/2+j*dz;
   c.fillStyle='rgba(242,240,231,'+(.022+.145*rnd())+')';
   c.fillRect(x,z,dx-.032,dz-.027);
   c.fillStyle='#53534b1b';c.fillRect(x,z,.024,dz);c.fillRect(x,z,dx,.024);
   if(rnd()<.22){
    const d=.68+1.9*rnd();
    c.strokeStyle='#615d571f';c.lineWidth=.021;
    c.beginPath();c.moveTo(x+d,z);
    for(let k=1;k<=5;k++)c.lineTo(x+d+rnd()*.43,z+.28*k);
    c.stroke()
   }
  }
  // Patchy surface wear, without drawing lines across the open middle apron.
  for(let j=0;j<w*d/24;j++){
   const x=(rnd()-.5)*w,z=(rnd()-.5)*d,r=.35+rnd()*1.78;
   const g=c.createRadialGradient(x,z,0,x,z,r);
   g.addColorStop(0,j%2?'#eeeada24':'#60534919');g.addColorStop(1,'#a69e9500');
   c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
  }
  c.translate(-X,-mid);
  c.lineWidth=.088;c.strokeStyle='#fffbeded';
  for(const {x,z,rim,number} of westPitches){
   if(Math.abs(z-mid)>d/2)continue;
   c.save();c.translate(x,z);
   const half=5.355;
   c.fillStyle=['#f8edd73b','#cddfe04a','#fff8e13e','#e0dfd353','#ead4bd49','#d1dad247'][(number-1)%6];
   c.fillRect(-half,-10,half*2,20);
   c.strokeRect(-half,-10,half*2,20);
   line(-half,0,-1.28,0);line(1.28,0,half,0);
   c.fillStyle='#546e7169';c.beginPath();c.arc(0,0,1.28,0,TAU);c.fill();c.stroke();
   c.font='bold 1.79px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#fffbee';c.fillText(String(number),0,.063,1.85);
   for(let s=0;s<2;s++){
    c.fillStyle='#ac735c33';c.fillRect(-1.76,-10,3.52,4.43);
    c.strokeRect(-1.76,-10,3.52,4.43);
    c.font='bold .55px "Microsoft YaHei",sans-serif';
    c.fillStyle='#fffdf1';c.fillText(String(number).padStart(2,'0')+' 号场',3.36,-9.43,2.08);
    c.beginPath();c.arc(0,-5.57,1.32,0,PI);c.stroke();
    c.beginPath();c.arc(0,-5.57,1.32,PI,TAU);
    c.setLineDash([.2,.18]);c.stroke();c.setLineDash([]);
    c.beginPath();c.arc(0,-rim,.89,0,PI);c.stroke();
    c.beginPath();c.moveTo(4.72,-10);
    const a=Math.acos(4.72/4.875);
    c.arc(0,-rim,4.875,a,PI-a);c.lineTo(-4.72,-10);c.stroke();
    for(const dir of [-1,1]){
     for(let k=0;k<4;k++)line(1.76*dir,-rim+k*.7,2*dir,-rim+k*.7);
     line(half*dir,-1.28,(half+.25)*dir,-1.28)
    }
    c.rotate(PI)
   }
   c.restore()
  }
  if(Math.abs(volley-mid)<d/2){
   c.translate(X,volley);
   c.strokeRect(-4.5,-9,9,18);
   for(const z of [-3,0,3])line(-4.5,z,4.5,z);
   for(const s of [-1,1]){
    for(const t of [-1,1]){
     line(4.5*s,9.2*t,4.5*s,9.48*t);
     for(let k=0;k<4;k++)line((4.68+k*.36)*s,3*t,(4.86+k*.36)*s,3*t)
    }
   }
  }else if(Math.abs(park-mid)<d/2){
   c.translate(X,park);
   c.strokeStyle='#fff7ddee';c.lineWidth=.099;
   // Five uncovered bays on each side. Leave both ends of the roof clear.
   for(const [start,count] of [[-28,5],[-11.2,8],[14,5]]){
    const end=start+count*2.8;
    line(start,2.61,end,2.61);
    for(let i=0;i<=count;i++){
     const u=start+2.8*i;
     line(u,-2.61,u,2.61);line(Math.max(start,u-.31),-2.61,Math.min(end,u+.31),-2.61);
     if(i<count)for(const dx of [-.66,.66]){
      c.fillStyle='#61594945';c.fillRect(u+1.4+dx-.24,1.78,.48,.126)
     }
    }
   }
  }
 });
 // Each pole carries twin braces, a framed board and a tapering knotted net.
 const hoop=new T.TorusGeometry(.227,.019,6,24);
 for(const {x:X,z,rim:offset} of westPitches)for(const s of [-1,1]){
  const foot=z+s*10.65,rim=z+s*offset,board=rim+.35*s;
  // Shallow footings keep the east-west aisle at z=25.25 walkable.
  block(X,foot,.84,.53);contact(X,foot,1.53,.98,.061);
  box(X,.195,foot,.83,.298,.53,0x929695);
  box(X,.374,foot,.55,.074,.44,steel);
  box(X,1.737,foot,.248,2.785,.256,sea);
  box(X,1.132,foot-.093*s,.37,1.434,.27,0x216566);
  box(X,3.163,(foot+board)/2,.174,.159,Math.abs(foot-board)+.11,sea);
  for(const side of [-1,1]){
   box(X+side*.098,2.704,foot-.53*s,.076,.081,1.406,steel,0,s*.711);
   box(X+.323*side,3.287,board+.51*s,.067,.074,1.189,steel,-s*side*.52)
  }
  box(X,3.532,board,1.8,1.052,.081,0xfaf9ed);
  for(const side of [-1,1]){
   box(X+side*.883,3.532,board,.045,1.068,.103,steel);
   box(X,3.532+side*.512,board,1.81,.053,.105,steel);
   box(X+side*.295,3.309,board-s*.045,.043,.456,.019,0xba482b);
   box(X,3.309+side*.21,board-s*.045,.62,.044,.02,0xba482b)
  }
  box(X,3.096,board-.091*s,.123,.056,.2,0xdd4719);
  unit(hoop,X,3.096,rim,1,1,1,0xe34f1c,0,PI/2);
  unit(hoop,X,2.899,rim,.8,.8,.38,paint,0,PI/2);
  unit(hoop,X,2.695,rim,.615,.615,.4,paint,0,PI/2);
  for(let i=0;i<10;i++){
   const a=i*TAU/10;
   post(X+sin(a)*.184,2.895,rim+cos(a)*.184,.008,.414,paint,a,.219)
  }
 }
 // The net is made of thin physical strands. Leave a passage at each end.
 for(const s of [-1,1]){
  const x=X+s*5.18;
  block(x,volley,.46,.46);contact(x,volley,.94,.94,.058);
  post(x,.175,volley,.229,.26,steel);
  post(x,1.384,volley,.059,2.635,0xe3e5db);
  post(x,.982,volley,.129,1.599,0x247278);
  for(const y of [.369,1.689,2.476])post(x,y,volley,.136,.06,paint);
  post(x,2.71,volley,.079,.051,steel);
  box(X+s*4.55,1.975,volley,.066,1.049,.042,paint);
  for(let j=0;j<6;j++)post(X+s*4.55,2.529+j*.121,volley,.02,.121,j%2?0xd1412b:paint)
 }
 for(let i=-38;i<=38;i++)box(X+i*.119,1.974,volley,.011,1.018,.011,ink);
 for(let j=1;j<8;j++)box(X,1.463+j*.126,volley,9.1,.011,.011,ink);
 for(const y of [1.464,2.477]){
  box(X,y,volley,10.36,.023,.023,ink);box(X,y,volley,9.16,y>2?.082:.049,.041,paint)
 }
 block(X,volley,10.36,.097);

 // Open metal canopy. Model the folds once, then mirror the same roof half.
 const corrugated=new T.Shape(),pitch=.154;
 corrugated.moveTo(-11.7,-.05);corrugated.lineTo(-11.7,0);
 for(let i=0;i<65;i++){
  const x=-11.7+i*.36;
  corrugated.lineTo(x+.086,0);corrugated.lineTo(x+.129,.045);
  corrugated.lineTo(x+.228,.045);corrugated.lineTo(x+.271,0);corrugated.lineTo(x+.36,0)
 }
 corrugated.lineTo(11.7,-.05);corrugated.closePath();
 const roof=new T.ExtrudeGeometry(corrugated,{depth:3.51,bevelEnabled:false,steps:1});
 const zinc=0x698a9e,trim=0xd4dfe4;
 for(const s of [-1,1]){
  unit(roof,X,3.594,park,1,1,1,zinc,s<0?PI:0,pitch);
  box(X,3.006,park+3.445*s,23.46,.157,.117,trim);
  box(X,2.934,park+3.305*s,23.17,.152,.144,steel);
  box(X,3.226,park+1.76*s,23.24,.092,.092,steel)
 }
 box(X,3.659,park,23.45,.062,.173,trim);
 for(let k=-2;k<=2;k++){
  const x=X+k*5.6;
  box(x,2.815,park,.131,.152,6.69,steel);
  for(const s of [-1,1]){
   const z=park+2.43*s;
   box(x,1.428,z,.163,2.783,.166,steel);
   box(x,.248,z,.298,.397,.298,0x9a9d9a);
   for(let i=0;i<4;i++)box(x,.517+i*.163,z,.171,.165,.175,i%2?ink:0xffc661);
   box(x,3.182,park+s*1.715,.112,.123,3.46,steel,0,s*pitch);
   box(x,2.396,z-s*.466,.101,.092,1.163,steel,0,s*.674);
   block(x,z,.3,.3)
  }
 }
 sign('P   停车区',X,2.853,park-3.533,2.19,.493,'#185683','#fff',PI);
 // Compact cars, with a shaped body and a separate glazed upper shell.
 // The ring vertices run around each horizontal cross section.
 function body(rings){
  const p=[],index=[];
  for(const [h,w,a,b] of rings){
   for(const [x,z] of [[-.78*w,a],[.78*w,a],[w,a+.21],[w,b-.21],[.78*w,b],[-.78*w,b],[-w,b-.21],[-w,a+.21]])p.push(x,h,z)
  }
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<8;k++){
   const a=i*8+k,b=i*8+(k+1)%8;
   index.push(a,a+8,b,b,a+8,b+8)
  }
  const top=(rings.length-1)*8;
  for(let i=1;i<7;i++)index.push(top,top+i+1,top+i);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals();return g
 }
 const shell=body([[.219,.796,-2.01,2.01],[.373,.879,-2.16,2.08],[.709,.885,-2.14,2.05],[.911,.838,-1.926,1.955]]);
 const windows=body([[.868,.819,-1.384,1.664],[1.32,.718,-.799,1.224],[1.423,.689,-.581,1.054]]);
 function car(x,color){
  const z=park-.06;
  contact(x,z,3.2,6.73,.058);block(x,z,1.817,4.24);
  unit(shell,x,0,z,1,1,1,color);unit(windows,x,0,z,1,1,1,0x3c5667);
  box(x,1.444,z+.239,1.325,.067,1.566,color);
  for(const s of [-1,1]){
   box(x+s*.765,1.16,z+.144,.068,.535,.108,ink,0,0,s*.207);
   box(x+s*.935,1,z-1,.202,.1,.152,color);
   box(x+s*.517,.617,z-2.139,.335,.119,.054,0xfffae5);
   box(x+s*.536,.632,z+2.048,.354,.158,.057,0xb23730);
   for(const q of [-1,1]){
    box(x+s*.882,.76,z+q*.674,.037,.044,.179,trim);
    post(x+s*.813,.365,z+q*1.293,.318,.227,0x26292b,0,0,PI/2);
    post(x+s*.928,.365,z+q*1.293,.195,.027,0xb7c2c4,0,0,PI/2);
    post(x+s*.945,.365,z+q*1.293,.064,.029,steel,0,0,PI/2)
   }
  }
  box(x,.488,z-2.153,.971,.172,.046,ink)
 }
 car(X-7,0xdde4dc);car(X+7,0x486c88);

 // Two bicycles occupy one bay. The bays on either side of the centre stay open.
 function bike(x,color){
  const z=park+.67;
  block(x,z,.55,1.75);contact(x,z,1.08,2.5,.054);
  const tube=(a,h,b,y,r=.022,c=color)=>post(x,(h+y)/2,z+(a+b)/2,r,Math.hypot(b-a,y-h),c,0,Math.atan2(b-a,y-h));
  for(const s of [-1,1]){
   const v=z+s*.534;
   unit(hoop,x,.376,v,1.373,1.373,1.92,ink,PI/2);
   unit(hoop,x,.376,v,1.233,1.233,.76,trim,PI/2);
   for(let j=0;j<4;j++)post(x,.376,v,.006,.56,0x9aaeb6,0,PI*j/4)
  }
  tube(-.534,.376,-.349,1.065);tube(-.384,.849,.061,.349);
  tube(.061,.349,.224,.91);tube(.224,.91,.534,.376);tube(.534,.376,.061,.349);
  tube(.199,.838,-.384,.849);
  post(x,1.058,z-.349,.026,.491,steel,0,0,PI/2);
  box(x,.959,z+.221,.173,.075,.263,ink);
  post(x,.353,z+.06,.103,.058,steel,0,0,PI/2)
 }
 bike(X-4.66,0xca643f);bike(X-3.67,0x278681)
}
