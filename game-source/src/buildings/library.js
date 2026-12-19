// The library uses one diagonal reference frame for the fit-out, entry, map,
// and circular envelope. +v points towards the west-southwest forecourt.
const libRound={radius:22.45,cz:-6.3,gap:9.13,inner:6.8,neck:4.26};
libRound.tip=libRound.cz+Math.sqrt(libRound.radius**2-libRound.gap**2);
libRound.halfGap=v=>libRound.inner+(libRound.gap-libRound.inner)*clamp((v-libRound.neck)/(libRound.tip-libRound.neck),0,1);
function libraryBarrier(x,z,y){
 const b=byId.lib;if(abs(x+5.85)>23.7||abs(z+119)>23.7)return false;
 const u=abs(localX(b,x,z)),v=localZ(b,z,x),L=libRound;
 if(u*u+(v-L.cz)**2>(L.radius+.59)**2)return false;
 if(v<-12.69||u>21.13)return true;
 if(v<=.04)return false;
 if(y>.04)return true;
 if(v<=L.neck+.41)return u>(v>3.76?5.38:6.39);
 return u>L.halfGap(v)-.44
}
function libraryMark(c){
 const b=byId.lib,L=libRound,a=Math.asin(L.gap/L.radius);
 function path(r,tint){
  c.beginPath();c.moveTo(...pointAt(b,L.inner,L.neck));
  for(let i=0;i<=56;i++){
   const t=a+(TAU-2*a)*i/56;c.lineTo(...pointAt(b,r*sin(t),L.cz+r*cos(t)))
  }
  c.lineTo(...pointAt(b,-L.inner,L.neck));c.closePath();c.fillStyle=tint;c.fill()
 }
 path(L.radius+.25,'#c9a17f');path(L.radius-1.1,'#f3e2c8');
 c.beginPath();c.moveTo(...pointAt(b,0,4.6));c.lineTo(...pointAt(b,0,20));
 c.lineWidth=4.55;c.strokeStyle='#fff7dd';c.stroke()
}
function libraryShell(){
 const L=libRound,R=L.radius,cz=L.cz,A=Math.asin(L.gap/R),N=68,q=(TAU-2*A)/N,h=4*H;
 // 配色参照阳江一中高中部图书馆实景：米黄砂岩 + 浅色竖向格栅，临湖通透玻璃。
 const cornice=0xf7f0e2,cream=0xf0e2ca,ochre=0xe0c7a6,clay=0xc7a889,stone=0xd3cec1,al=0x5a7076;
 const pt=(i,d=0)=>[(R+d)*sin(A+i*q),cz+(R+d)*cos(A+i*q)];
 function extrusion(pts,y,depth,tint){
  const path=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));
  const geo=new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,steps:1});
  unit(geo,0,y,0,1,1,depth,tint,0,-PI/2)
 }
 const arc=Array.from({length:N+1},(_,i)=>pt(i));
 const outline=[[L.inner,L.neck],...arc,[-L.inner,L.neck]];
 for(let f=1;f<5;f++)extrusion(outline,H*f-.34,f===4?.64:.32,f===4?0xa79c90:cornice);
 extrusion(arc.concat(Array.from({length:N+1},(_,i)=>pt(N-i,-.33))),h+.29,.95,ochre);
 // A rhythm of sandstone fins and recessed continuous glazing.
 const glass=texture(256,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  for(const [p,t] of [[0,'#3a5a63'],[.28,'#7d9ba1'],[.63,'#aac0bf'],[1,'#5b7a83']])g.addColorStop(p,t);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#d8f8fd2a';c.beginPath();c.moveTo(0,40);c.lineTo(w,244);c.lineTo(w,309);c.lineTo(0,112);c.fill();
  for(const v of [6,145,481]){c.fillStyle='#334e53';c.fillRect(0,v,w,9);c.fillStyle='#aec9c7';c.fillRect(0,v,w,2)}
  for(const u of [0,127,251]){c.fillStyle='#304851';c.fillRect(u,0,6,h);c.fillStyle='#adbbb7';c.fillRect(u,0,2,h)}
 });
 const pane=new T.MeshLambertMaterial({map:glass,side:T.FrontSide});
 for(let i=0;i<N;i++){
  const t=A+q*(i+.5),[x,z]=pt(i+.5,-.02),w=2*R*Math.tan(q*.5);
  for(let f=0;f<4;f++){
   const tall=f===0?2.96:2.87;
   unit(geoPlane,x,H*f+1.95,z,w+.014,tall,1,i%5===0?0xe6ebe9:0xffffff,t,0,0,pane,false);
   const [a,b]=pt(i+.5,.011);
   box(a,H*f+.247,b,w+.055,.527,.182,ochre,t);
   box(a,H*f+3.563,b,w+.055,.45,.192,cream,t)
  }
  const [u,v]=pt(i,.106);
  box(u,h*.5,v,i%4===0?.49:.293,h+.12,.56,i%4===0?cream:cornice,A+i*q);
  const [X,Z]=pt(i+.5,.127);
  box(X,h+.2,Z,w+.085,.44,.356,clay,t);
  box(X,h+1.27,Z,w+.085,.14,.55,cornice,t);
  box(X,.23,Z,w+.058,.44,.35,0xb3846c,t)
 }
 box(-L.gap,h/2,L.tip,.45,h,.5,cream,-A);
 // The two cut faces reach all the way from the roof to the plaza.
 for(const s of [-1,1]){
  const dx=L.gap-L.inner,dz=L.tip-L.neck,a=s*Math.atan2(dx,dz),len=Math.hypot(dx,dz);
  const x=s*(L.inner+L.gap)/2,z=(L.tip+L.neck)/2;
  box(x,h/2,z,.36,h,len,ochre,a);
  box(x,h+.69,z,.48,1.16,len+.13,ochre,a);
  box(x,h+1.31,z,.52,.11,len+.13,cornice,a);
  for(let n=0;n<=4;n++){
    const u=s*(L.inner+dx*n/4),v=L.neck+dz*n/4;
    box(u,h*.5,v,.57,h+.2,.361,cornice,a);
    if(n<4)for(let f=0;f<4;f++){
     unit(geoPlane,u+s*dx/8-s*.21,H*f+1.93,v+dz/8+.061,len/4-.263,2.77,1,0xf4feff,a-s*PI/2,0,0,pane);
    }
  }
  box(s*L.gap,h*.5,L.tip+.05,1.01,h+.51,.857,clay);
  box(s*L.gap,h*.5,L.tip+.486,.49,h-.25,.058,cream);
  for(let j=0;j<2;j++)box(s*L.gap,.373+j*14.97,L.tip+.484,1.104,.669,.214,cornice);
  // Granite jambs around a continuous, column-free, double-height portal.
  box(s*6.095,3.68,L.neck,1.276,7.36,.849,clay);
  box(s*6.102,3.683,L.neck+.449,.93,7.38,.131,cream);
  box(s*6.11,.398,L.neck+.469,1.24,.796,.173,stone);
  box(s*5.536,2.088,L.neck-.044,.123,4.18,.73,al);
  for(const v of [1.39,3.39])lightbar(s*2.59,H-.415,v,3.76,.062,.18);
  box(s*6.641,1.85,2.07,.27,3.7,4.23,cream);
  for(let j=0;j<6;j++)box(s*6.469,1.86,.38+j*.63,.088,3.54,.159,clay);
  for(let v of [6.31,8.19,10.04,11.9])box(s*5.821,.069,v,.221,.021,1.832,0xb19880)
 }
 for(let j=-4;j<=4;j++){
  for(let f=1;f<4;f++)unit(geoPlane,j*1.464,(f+.5)*H-.08,L.neck,1.461,3.789,1,0xffffff,0,0,0,pane);
  box(j*1.464+.712,H*2.5,L.neck+.111,.122,H*3,.262,cornice)
 }
 for(let f=2;f<=4;f++)box(0,H*f,L.neck+.155,13.54,.397,.362,cream);
 box(0,h+.697,L.neck,13.64,1.238,.389,ochre);
 box(0,h+1.307,L.neck,13.73,.116,.543,cornice);
 box(0,4.51,L.neck+.332,13.94,1.865,.641,clay);
 box(0,4.53,L.neck+.683,12.217,1.65,.096,0x8a6a4f);
 sign('图　书　馆',0,4.535,L.neck+.779,7.29,1.547,null,'#fff6df',0,'KaiTi');
 box(0,3.536,5.24,13.76,.256,3.04,cornice);box(0,3.42,6.704,13.74,.086,.125,clay);
 for(let j=-3;j<=3;j++)lightbar(j*1.805,3.38,5.79,.72,.061,.218);
 // Forecourt and radial bands stop short of the lake.
 paved(0,9.437,17.99,18.84,.053);paved(-3.6,21.33,7.58,4.97,.051);
 box(0,.086,4.28,10.81,.056,.4,stone);
 for(let v of [6.8,12.1,14.89,15.43,17.42,17.96])box(0,.083,v,12.19,.017,.087,0x9b7663);
 for(let j=-4;j<=4;j++)box(j*1.473,.083,15.147,1.36,.014,.389,0xbe9474);
 // A low glazed circular rooflight and service strips set back from the parapet.
 for(let j=0;j<36;j++){
  const a=j*PI/18,u=sin(a),v=cos(a);
  box(6.47*u,h+.611,-7.79+6.47*v,1.16,.54,.21,cream,a);
  box(3.25*u,h+.922,-7.79+3.25*v,.073,.095,6.49,al,a)
 }
 post(0,h+.58,-7.79,6.575,.56,0x506c75);
 for(let r of [4.12,6.414])for(let j=0;j<36;j++){
  const a=j*PI/18;box(r*sin(a),h+.946,-7.79+r*cos(a),r*.177,.053,.097,0xc5c7b6,a)
 }
 post(0,h+.935,-7.79,1.012,.171,cornice);
 for(let s of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<6;j++){
  const x=s*(8.81+i*2.34),z=-14.25+j*2.74;
  if(x*x+(z-cz)**2<(R-2.17)**2)box(x,h+.486,z,2.26,.1,2.488,0x526478,0,-.094)
 }
}

