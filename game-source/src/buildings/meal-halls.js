// The two entrances face one another. d measures distance in front of the
// entrance, t measures distance left when facing the door. All lengths are metres.
const mealHalls=(()=>{
 const halls=[byId.food2,byId.food].map(b=>({...b,s:turn(b),paint:0xcb826a,trim:0x923f32,ink:'#883d30'}));
 const run=4.8,rest=1.56,lip=5.7;
 const ivory=0xfffaef,cream=0xf1e7da,stone=0xbebdb4,
       rail=0x627474,tile=0xe5e1d9;
 // Both halls share the same plan. Local d points out of the door and t
 // points to the left of an arriving student. In hall two both axes reverse.
 const wallT=21.15,edgeT=22.89,outerT=24.56;
 const headD=-(2*run+rest),backD=headD-1.8;
 function sideHeight(d,t,y){
  if(d<backD-.1||d>3.33||t<20.34||t>outerT+.11)return null;
  if(d>=0){
   if(y<.16){
    if(d<.33&&t<21.41||d>2.54&&t>23.94)return false;
    if(t>=21.41&&t<=22.53)return 0;
    return null
   }
   return (d>=.59||t>=23.27)&&d<=2.84&&t<=24.24&&Math.abs(y-H)<.16?H:false
  }
  if(t<20.54)return null;
  if(t<21.41||t>24.24||d< -12.64)return false;
  // Climbs monotonically away from the east/west door. Only the level
  // second-floor walkway brings the player back along the opposite side.
  if(d> -11.46&&t>22.53&&t<23.27)return false;
  const height=t<=22.53?pitch(-d):H;
  return Math.abs(y-height)<.16?height:false
 }

 const columnTs=[3.85,10.12,14.22,19.82];
 function pitch(u){
  return H*.5*(Math.min(1,Math.max(0,u/run))+Math.min(1,Math.max(0,(u-run-rest)/run)))
 }
 function approach(x,z){
  for(const b of halls){
   const d=(x-b.x)*b.s;
   if(d>0&&d<20&&Math.abs(z-b.z)<21)return byId[b.id]
  }
 }
 function walk(x,z,y){
  if(x<byId.food2.x-14||x>byId.food.x+14||z<byId.food.z-25||z>byId.food2.z+25)return null;
  for(const b of halls){
   const d=(x-b.x)*b.s,t=(z-b.z)*b.s,a=Math.abs(t);
   if(d>=backD&&d<.16&&t>=20.54&&t<21.41)return false;
   const turning=sideHeight(d,t,y);
   if(turning!==null)return turning;
   if(d<-.62||d>6.83||a>21.32)continue;
   if(y<.16){
    if(a>=2.01&&Math.abs(a-13.5)>1.12&&d>-.33&&d<.632)return false;
    if(a>2.46&&a<3.09&&d>=.34&&d<=4.69)return false;
    if(a>19.47&&a<20.21&&Math.abs(d-2.89)<.49)return false;
    return null
   }
   if(d>2.84)return false;
   if(Math.abs(y-H)>.16||a>20.35)return false;
   if(d<.52&&[3.08,6.25,12,18,20.63].some(v=>Math.abs(a-v)<(v===3.08||v===20.63?.58:.43)))return false;
   if(Math.abs(d-2.89)<.54&&columnTs.some(v=>Math.abs(v-a)<.56))return false;
   return H
  }
  return null
 }
 function solar(B,d,t,w,l,y){
  B(d,y,t,w,.116,l,0x8996a8);
  B(d,y+.064,t,w-.065,.024,l-.065,0x25345c);
  const nx=Math.round(w/1.06),nz=Math.round(l/1.73);
  for(let k=1;k<nx;k++)B(d+w*(k/nx-.5),y+.081,t,.026,.014,l-.055,0x8091ab);
  for(let k=1;k<nz;k++)B(d,y+.082,t+l*(k/nz-.5),w-.055,.016,.032,0x93a0b7)
 }
 // Fine terracotta mosaic with subtle glaze variation, shared by panels of
 // like size. No reference photos or student images are used in the texture.
 const finishes=new Map();
 function mosaic(scale,height,light=false){
  const id=[scale,height,light].join('/');
  if(finishes.has(id))return finishes.get(id);
  const m=texture(256,256,c=>{
   c.fillStyle=light?'#dbcdc1':'#cc9b86';c.fillRect(0,0,256,256);
   const tints=light?['#fcf2e8','#f8eee3','#fff6ef']:['#e3ad94','#e5b096','#e8b49c'];
   for(let j=0;j<16;j++)for(let k=0;k<8;k++){
    c.fillStyle=tints[(13*k+7*j+k*j)%3];c.fillRect(k*32+.9,j*16+1.45,30.4,13.95);
    c.fillStyle='#ffffff30';c.fillRect(k*32,j*16+1.25,31,1)
   }
  },scale/1.32,height/1.29);
  const material=new T.MeshLambertMaterial({map:m});finishes.set(id,material);return material
 }
 function stairEnd(B,railX,railZ,X,Z,s){
  const stone=0xe5d1be, salmon=0xd89e82, metal=0x9aa8ae;
  function tileFace(d,y,t,w,h,light=false){
   unit(geoPlane,X(d),y,Z(t),w,h,1,0xffffff,s===1?0:Math.PI,0,0,mosaic(w,h,light))
  }
  // Keep the solid stair wall flush through both flights. The window bay
  // continues above it, with narrow silver mullions and a transom.
  B(-6.27,H,wallT-.116,12.56,2*H,.231,salmon);
  tileFace(-6.28,H,wallT,12.56,2*H);
  block(X(-6.27),Z(wallT-.116),12.56,.23);
  B(-6.27,.14,wallT+.012,12.56,.266,.033,stone);
  for(const d of [-10.71,-7.09,-3.47]){
   const W=3.48;
   B(d,5.88,wallT+.028,W,2.54,.049,0x58727e);
   for(const n of [-1,0,1])for(let j=0;j<3;j++){
    B(d+n*W/3,5.04+j*.84,wallT+.063,W/3-.053,.785,.025,[0x5c727c,0x516470,0x748b99][j])
   }
   for(let k=0;k<=3;k++){
    B(d-W*.5+k*W/3,5.88,wallT+.084,.043,2.56,.061,metal);
    B(d,4.61+k*.845,wallT+.084,W,.043,.061,metal)
   }
  }
  // Perimeter columns frame the open side. Keep the underside over the
  // lower steps clear. Beams only cross the stairs at the high roof.
  for(const d of [backD+.16,-6.02,.12]){
   B(d,H,24.353,.294,2*H,.352,0xedd6c5);
   tileFace(d,H,24.535,.296,2*H,true);
   unit(geoPlane,X(d+.154),H,Z(24.351),.357,2*H,1,0xffffff,s*Math.PI/2,0,0,mosaic(.357,2*H,true));
   B(d,2*H-.43,22.85,.282,.36,3.5,salmon);
   block(X(d),Z(24.353),.294,.352)
  }
  B(.12,H-.224,22.85,.26,.367,3.496,salmon);
  B(-4.831,2*H-.068,22.86,16.326,.258,3.478,ivory);
  B(-4.831,2*H+.066,24.516,16.326,.291,.127,salmon);
  solar(B,-4.831,22.85,16.01,3.265,2*H+.16);
  B(1.635,H-.138,22.625,3.295,.28,3.913,tile);
  B(2.99,H,24.36,.32,2*H,.324,0xf3dac8);
  block(X(2.99),Z(24.36),.32,.324);
  B(.083,1.931,wallT-.23,.261,3.864,.453,salmon);
  B(.081,H*1.5-.021,22.019,.229,H+.432,1.77,salmon);
  unit(geoPlane,X(.204),H*1.5-.021,Z(22.019),1.77,H+.432,1,0xffffff,s*Math.PI/2,0,0,mosaic(1.77,H+.432));
  const axis=(wallT+edgeT)/2,w=edgeT-wallT,metalTop=0xeaf1f2;
  const mid=-(run+rest/2),top=(backD+headD)/2;
  B(mid,H/2-.121,axis,rest+.01,.242,w+.024,stone);
  B(mid,H/4,axis,rest-.11,H/2,w-.14,salmon);
  B(top,H-.136,22.85,headD-backD+.033,.272,3.459,tile);
  B(headD/2,H-.136,23.716,-headD+.018,.272,1.688,tile);
  B(headD/2,H-.142,edgeT,-headD+.027,.331,.152,salmon);
  for(const d of [backD+.18,headD+.04]){
   B(d,H/2,axis,.248,H/2*2,w,0xdaa98f)
  }
  block(X(backD/2),Z(22.85),-backD,3.428);
  const slope=Math.hypot(run,H/2),theta=Math.atan2(H/2,run);
  for(let k=0;k<2;k++){
   const toe=-k*(run+rest),level=(k+.5)*H/2;
   const beam=(h,t,dim,depth,c)=>box(X(toe-run/2),level+h,Z(t),slope+.024,dim,depth,c,0,0,-s*theta);
   beam(-.15,axis,.193,w+.032,stone);
   for(let i=0;i<12;i++){
    const d=toe-(i+.5)*run/12,y=(k*12+i+1)*H/24;
    B(d,y-.116,axis,run/12+.001,.232,w+.036,stone);
    B(d+.155,y+.005,axis,.031,.012,w-.082,0xb29d86);
    B(d+.09,y+.005,axis,.014,.013,w-.082,0xbaa68d)
   }
   for(const t of [wallT+.075,edgeT-.075]){
    const onWall=t<21.4;
    if(!onWall)beam(-.079,t,.323,.14,salmon);
    beam(.988,t,.048,.058,0x73818b);
    beam(1.016,t,.019,.053,metalTop);
    if(!onWall)beam(.137,t,.031,.044,metal);
    for(let i=0;i<=30;i++){
     const d=toe-i*run/30,y=k*H/2+i*H/60;
     if(onWall){if(i%5===0)B(d,y+.962,wallT+.05,.043,.061,.117,metal)}
     else B(d,y+.525,t,i%10===0?.06:.022,.962,i%10===0?.063:.023,i%10===0?0x697884:metal)
    }
   }
  }
  for(const t of [wallT+.075,edgeT-.075]){
   B(mid,H/2+.992,t,rest+.036,.051,.06,metal);
   if(t>22.4){
    B(mid,H/2+.137,t,rest+.036,.042,.044,metal);
    for(let j=0;j<=10;j++)B(-run-j*rest/10,H/2+.53,t,.028,.943,.027,metal)
   }
  }
  // A level open gallery alongside the two ascending flights.
  railX(24.48,backD,3.17);railX(edgeT+.049,headD,.134);
  railZ(3.17,20.65,24.48);railZ(backD+.07,wallT,24.48);
  for(const d of [-11.67,-7.62,-3.57,1.42])lightbar(X(d),2*H-.365,Z(23.62),1.1,.05,.15);
  lightbar(X(1.27),H-.385,Z(22.04),1.42,.049,.153);
  road(X(1.74),Z(22.426),3.644,4.471,.04)
 }

 function diningDoor(b,B,X,Z,face){
  const wall=0xe2ac92,steel=0x9caab0;
  function tileAt(d,y,t,w,h,light=false){
   unit(geoPlane,X(d),y,Z(t),w,h,1,0xffffff,b.s*Math.PI/2,0,0,mosaic(w,h,light))
  }
  // The entry sits behind the edge of the balcony. The canopy is formed by
  // the projecting floor above, with a rhythm of white soffit beams.
  for(const s of [-1,1]){
   for(const [lo,hi] of [[2.171,12.14],[14.86,21.13]]){
    const t=s*(lo+hi)/2,l=hi-lo;
    B(.077,1.877,t,.47,3.76,l,wall);
    tileAt(.319,1.876,t,l,3.755);
    B(.313,.101,t,.047,.201,l,0xbca393)
   }
   for(const h of [0,H]){
    B(.07,h+3.21,s*13.5,.47,1.09,2.73,wall);
    for(const u of [12.14,14.86])B(.28,h+1.33,s*u,.2,2.66,.13,steel);
    face((h?'二':'一')+'楼 · 侧门',.322,h+3.13,s*13.5,2.04,.49,'#22665f','#fff8dc')
   }
   for(let j=0;j<11;j++){
    const t=s*(4.42+j*1.521);
    if(Math.abs(t)>11.61&&Math.abs(t)<15.42)continue;
    B(.341,1.527,t,.045,2.364,1.014,0x4e616a);
    B(.369,2.316,t,.036,.716,.954,0x849da7);
    for(const dz of [-.496,0,.496])B(.385,1.534,t+dz,.053,2.385,.034,0xcad2d4);
    for(const y of [.36,1.936,2.718])B(.38,y,t,.063,.04,1.022,steel);
    B(.404,.321,t,.22,.047,1.082,0xe2ddd5)
   }
   B(.351,1.625,s*3.247,.054,2.083,1.145,0x4f615f);
   B(.386,1.625,s*3.247,.026,1.983,1.067,0xf4f0e2);
   face(s===1?'食品安全公示':'就餐须知',.408,2.419,s*3.247,1.058,.27,'#306848','#fffef2');
   for(let j=0;j<14;j++)B(.407,2.094-j*.094,s*3.25,.021,.018,.9-(j%4)*.033,0x8b9891);
   B(.279,1.292,s*2.182,.325,2.61,.113,0x4f5960);
  }
  B(.08,3.184,0,.49,1.219,4.47,wall);tileAt(.34,3.184,0,4.47,1.217);
  B(.274,2.569,0,.38,.078,4.387,0x414b52);
  face(b.name.split('').join(' '),.365,3.114,0,3.44,.692,null,'#8f3422');
  // Very shallow entry ramp and short end returns with stainless caps.
  const a=Math.atan2(.114,3.963);
  box(X(2.336),.028,Z(0),4.05,.083,5.34,0xcbc4b6,0,0,-b.s*a);
  for(const s of [-1,1]){
   const t=s*2.768;
   box(X(2.391),.31,Z(t),4.128,.57,.148,wall,0,0,-b.s*a);
   box(X(2.391),.788,Z(t),4.099,.066,.075,0x828e92,0,0,-b.s*a);
   box(X(2.391),.82,Z(t),4.099,.018,.066,0xfaf3e5,0,0,-b.s*a);
   for(const k of [0,1,2])B(.39+2*k,.693-.058*k,t,.061,.291,.062,steel);
   block(X(2.391),Z(t),4.129,.152)
  }
  for(let j=-10;j<=10;j++){
   B(1.803,H-.385,j*1.996,2.82,.402,.162,0xf3ebdd);
  }
  for(const s of [-1,1]){
   for(const a of [1,2,3,4]){
    const t=s*(a===3?11.7:a*4.14);
    B(.195,H*1.5,t,.32,H-.1,.296,wall);
   }
   for(const t of [s*16.42,s*7.394]){
    B(.321,H+2.497,t,.541,.886,1.684,0xebe6da);
    for(const k of [-1,1]){
     B(.6,H+2.497,t+.37*k,.035,.665,.662,0x9da3a0);
     for(let j=-4;j<=4;j++)B(.624,H+2.497+.064*j,t+.37*k,.023,.022,.609,0x555f65)
    }
   }
  }
  // White-tiled upright on the outside corner, visible past the first step.
  tileAt(.283,H,24.357,.362,2*H,true);
  B(3.283,H-.195,0,.07,.376,41.49,wall);
  tileAt(3.327,H-.194,0,41.45,.37);
 }

 function build(){
  for(const b of halls){
   const X=d=>b.x+b.s*d,Z=t=>b.z+b.s*t,rot=b.s*Math.PI/2,paint=b.paint;
   const B=(d,y,t,w,h,l,color,rx=0)=>box(X(d),y,Z(t),w,h,l,color,0,rx*b.s);
   const wallSign=(txt,d,y,t,w,h,bg,fg)=>sign(txt,X(d),y,Z(t),w,h,bg,fg,rot);
   walkEW(b.z,b.x,-86.5,6.2,.032);
   road(X(4.18),b.z,8.42,43.28,.036);
   // Pale paving border on the two sides of the entrance approach.
   for(const side of [-1,1]){
    const w=Math.abs(b.x+86.5)-7.68;
    B(5.3+w/2,.037,side*2.79,w,.012,.153,0xc19575);
    B(5.3+w/2,.038,side*2.61,w,.012,.06,0xfaf1d6)
   }
   // Continuous upper promenade and thin, shaded roof. No wall across the doors.
   B(1.65,H-.147,0,3.28,.286,41.45,tile);
   for(const h of [.056,H+.012]){
    B(1.619,h,0,3.015,.015,41.24,0xe1d9cb);
    for(let j=-10;j<=10;j++)B(1.615,h+.009,j*2,2.974,.006,.021,0xb1a99f);
    for(const d of [.259,2.714])B(d,h+.009,0,.072,.007,41.19,b.trim)
   }
   B(3.21,H-.188,0,.18,.34,41.5,paint);
   B(3.265,H-.071,0,.126,.088,41.56,ivory);
   B(1.77,2*H-.06,0,3.49,.215,41.92,ivory);
   B(3.48,2*H-.12,0,.22,.375,41.97,paint);
   B(3.54,2*H+.085,0,.218,.095,42.05,ivory);
   // The gallery roof returns over both upper landings. The middle stays open.
   diningDoor(b,B,X,Z,wallSign);
   solar(B,1.745,0,3.315,41.71,2*H+.152);
   for(const h of [H,2*H])for(let i=-3;i<=3;i++){
    lightbar(X(1.6),h-.305,Z(i*5.94),.18,.045,1.57);
   }
   // Rail pieces are split at the two open landings. a and c are local t.
   function railZ(d,a,c,y=H){
    const mid=(a+c)/2,len=c-a;
    B(d,y+.098,mid,.146,.209,len,paint);
    for(const dy of [.244,.934,1.042])B(d,y+dy,mid,.045,.044,len,dy===1.042?0xe4e3da:0x818f96);
    const n=Math.ceil(len/.142);
    for(let j=0;j<=n;j++)B(d,y+.638,a+j*len/n,j%10===0?.054:.021,j%10===0?1.014:.804,j%10===0?.058:.022,j%10===0?0x788892:0xb6bfc4)
   }
   function railX(t,from,to){
    const mid=(from+to)/2,len=to-from;
    B(mid,H+.096,t,len,.204,.143,paint);
    for(const y of [.245,.934,1.042])B(mid,H+y,t,len,.052,.048,0x97a3ab);
    const n=Math.ceil(len/.147);
    for(let j=0;j<=n;j++)B(from+j*len/n,H+.644,t,.026,.837,.026,0xb3bcc1)
   }
   railZ(3.17,-lip,lip);
   for(const side of [-1,1]){
    const S=(d,y,t,w,h,l,color,angle=0)=>B(d,y,side*t,w,h,l,color,angle*side);
    for(const t of columnTs){
     if(t<19){
      S(2.89,H*1.5,t,.282,H,.284,0xe4af95);
      S(1.56,2*H-.414,t,3.02,.29,.238,ivory);continue
     }
     S(2.89,H,t,.514,2*H,.526,ivory);
     S(3.151,H,t,.064,2*H,.247,cream);
     for(const y of [0,H]){
      S(2.89,y+.36,t,.574,.72,.585,0xb46e57);
      S(2.89,y+.726,t,.597,.059,.589,ivory);
      S(2.89,y+H-.482,t,.638,.418,.672,cream);
      S(2.89,y+H-.704,t,.688,.081,.706,ivory);
      S(1.41,y+H-.414,t,3.02,.29,.238,ivory)
     }
     block(X(2.89),Z(side*t),.579,.586)
    }
    if(side===1){
     railZ(3.17,lip,20.65);
     stairEnd(B,railX,railZ,X,Z,b.s);
     continue
    }
    railZ(3.17,-20.65,-lip);
    railX(-20.65,.07,3.17);
   }
  }
 }
 return {build,walk,approach}
})();
