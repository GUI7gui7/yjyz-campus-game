// Both floors, the stair runs and indoor furniture share a single local plan.
const arena=(()=>{
 const shift=byId.gym.x+146;
 const stairs=[-54.1,-83.9],bad=[-161,-152.75],hoopX=-135.5;
 const ivory=0xf5f2e8,peach=0xd9997b,teal=0x206374,steel=0x416474,line=0xfdfbf2,wood=0xe2b079;
 const obstacles=[[],[],[]];
 const blockAt=(f,x,z,w,d)=>obstacles[f].push([x-w/2-.26,x+w/2+.26,z-d/2-.26,z+d/2+.26]);
 function walk(x,z,y){
  if(x< -167||x> -125||z< -86||z> -52)return null;
  const f=y>H/2?2:1,base=f===1?0:H;
  if(x< -166.33||x> -125.67)return false;
  const edge=abs(z+69);
  if(edge>16.32&&(f===2||x< -153.42||x> -142.55||abs(x+149.62)<.54))return false;
  // Rails on both long sides of each flight and at the upper void's east end.
  for(const cz of stairs){
   const dz=abs(z-cz);
   if(dz>1.77||x< -163.22||x> -153.74)continue;
   if(dz>1.18||x>=-154.28&&f===2)return false;
   const h=H*clamp((-154-x)/9,0,1);
   return abs(h-y)<.21?h:false
  }
  for(const [a,b,c,d] of obstacles[f])if(x>a&&x<b&&z>c&&z<d)return false;
  let h=base;
  if(f===2&&abs(x+157)<=6&&z>=-80.1&&z<=-74.9){
   h+=.45*clamp((-74.9-z)/1.2,0,1)
  }
  return abs(y-h)<.2?h:false
 }
 function room(x,z,f){
  if(abs(x+146)>=20.5||abs(z+69)>=16.5)return 0;
  if(f===1){
   if(abs(z+69)>12.4||abs(x+146)<2.5||abs(z+69)<1.35)return 0;
   return x< -146?(z< -69?1:2):(z< -69?3:4)
  }
  if(f===2){
   if(x> -143.8&&x< -127.2&&abs(z+69)<14.6)return 4;
   if(abs(x+157)<6.4&&z> -80.3&&z< -73.6)return 1;
   for(let i=0;i<2;i++)if(abs(x-bad[i])<3.6&&abs(z+65)<7.1)return 2+i
  }
  return 0
 }
 function spawn(f,n=0){
  if(!f)return [-146,-46.7,0];
  const p=f===1?[null,[-157,-75.5,0],[-157,-59.6,0],[-136,-73,0],[-136,-58.3,0]]
                   :[null,[-157,-74.28,0],[bad[0],-60.5,0],[bad[1],-60.5,0],[hoopX,-62,0]];
  return p[n]||[-146,-55.8,0]
 }
 function flight(z){
  const a=Math.atan2(H,9),len=Math.hypot(9,H);
  box(-158.5,H*.5-.22,z,len,.25,2.94,0xb7b6ac,0,0,-a);
  for(let k=0;k<24;k++){
   const x=-154-(k+.5)*.375,y=H*(k+1)/24;
   box(x,y-.124,z,.378,.25,2.94,0xddd9c9);
   box(x+.156,y+.003,z,.047,.01,2.93,0x807d70)
  }
  for(const side of [-1,1]){
   const t=z+1.46*side;
   for(let k=0;k<=12;k++)post(-154-k*.75,H*k/12+.55,t,.034,1.1,steel);
   for(const y of [.42,.76,1.09])box(-158.5,H/2+y,t,len,.058,.059,y>1?teal:steel,0,0,-a);
   for(let k=0;k<=12;k++)post(-154-k*.75,H+.52,t,.031,1.04,steel);
   for(const y of [.16,.52,1.04])box(-158.5,H+y,t,9,.068,.066,steel)
  }
  for(const y of [.16,.52,1.04])box(-154,H+y,z,.066,.066,2.94,steel);
  for(let i=-1;i<=1;i++)post(-154,H+.52,z+i*.73,.03,1.04,steel);
  sign(z< -69?'←  2F   球场 · 舞台':'球场 · 舞台   2F  →',-151.65,2.97,z+(z< -69?-1:1)*1.61,3.5,.49,'#146072','#fffdeb',z< -69?0:PI)
  for(const dx of [-1.34,1.34])post(-151.65+dx,3.42,z+(z< -69?-1:1)*1.61,.027,.44,steel)
 }
 function shell(){
  box(-146,-.029,-69,41.98,.19,33.98,0xd6d9d1);
  const boards=texture(256,512,c=>{
   for(let i=0;i<16;i++)for(let j=-1;j<=3;j++){
    const x=i*16,z=j*142+(i*67)%131;
    c.fillStyle=['#e4b37b','#e9bb87','#e7b783','#eac28f'][(i*7+j+1)%4];
    c.fillRect(x,z,16,142);c.fillStyle='#6c43271f';c.fillRect(x,z,1,142);c.fillRect(x,z,16,1)
   }
  });
  const slab=(x,z,w,d)=>{
   box(x,H-.145,z,w,.29,d,ivory);
   if(d<1)return;
   const map=boards.clone();map.repeat.set(w/3,d/6);map.needsUpdate=true;
   flat(x,H+.006,z,w,d,0xffffff,new T.MeshLambertMaterial({map}))
  };
  slab(-139.5,-69,29,34);slab(-165,-69,4,34);
  slab(-158.5,-69,9,26.8);
  for(const s of [-1,1])slab(-158.5,-69+16.7*s,9,.6);
  for(const z of stairs)flight(z);
  // Pilasters, sunshades and upper ribbons of clerestory windows.
  for(const s of [-1,1]){
   const z=-69+16.84*s,x=-146+20.84*s,rot=s===1?0:PI;
   for(const [cx,w] of [[-165,4],[-133.5,17]])box(cx,1.9,z,w,3.8,.29,peach);
   for(const cx of [-163,-154,-149.62,-142,-136,-130]){
    box(cx,1.92,z,.45,3.84,.45,ivory);
    box(cx,.47,z,.51,.94,.51,teal)
   }
   box(-158.5,.31,z,9,.62,.26,ivory);
   box(-158.5,.99,z,9,.075,.09,steel);
   for(let i=0;i<9;i++)post(-162.5+i,.763,z,.03,.44,steel);
   box(-147.26,3.3,z,4.43,.73,.36,teal);
   sign('体 育 馆   |   入口',-147.26,3.26,z+.191*s,3.84,.48,null,'#fffbe8',rot);
   for(const [cy,h,c] of [[4.11,.78,ivory],[5.38,1.78,peach],[7.22,1.9,0x658e94],[9.67,3.04,0xc28675],[11.49,.65,0xc28675]]){
    box(-146,cy,z,41.8,h,.24,c);
    box(x,cy,-69,.24,h,33.84,c)
   }
   box(x,1.9,-69,.28,3.8,33.8,peach);
   box(x-.16*s,3,-69,.12,1.19,33.84,0x86abad);
   for(let k=0;k<7;k++){
    const xx=-164+k*6;
    unit(geoPlane,xx,7.22,z+.128*s,5.62,1.86,1,0xffffff,rot,0,0,glazed,false);
    unit(geoPlane,xx,7.22,z-.128*s,5.62,1.86,1,0xe1f3ff,rot+PI,0,0,glazed,false);
    if(k>=4)for(const dir of [-1,1])unit(geoPlane,xx,2.06,z+.16*s*dir,5.44,2.25,1,0xffffff,rot+(dir<0?PI:0),0,0,glazed,false);
   }
   for(let k=0;k<=7;k++)box(-167+.2+k*41.6/7,7.86,z,.44,7.82,.49,0xcc8a73);
   for(let k=0;k<=8;k++){
    const zz=-85.77+k*33.54/8;
    box(x,5.91,zz,.54,11.82,.45,0xcc8a73);
    if(k===8)continue;
    for(const [y,h] of [[7.22,1.86],[2.01,2.41]])unit(geoPlane,x+s*.154,y,zz+2.09,3.78,h,1,0xffffff,s*PI/2,0,0,glazed,false);
    for(const [y,h,dx] of [[7.22,1.86,.133],[2.01,2.41,.232]])unit(geoPlane,x-s*dx,y,zz+2.09,3.78,h,1,0xe1f3ff,-s*PI/2,0,0,glazed,false)
   }
   for(const [y,c] of [[3.8,teal],[6.28,ivory],[8.27,0xc58173],[10.97,0xbd806d]]){
    box(-146,y,z,41.8,.146,.58,c);box(x,y,-69,.58,.146,33.87,c)
   }
   box(-146,8.33,z+.27*s,10.06,2.15,.21,0xb5644b);
   box(-146,7.31,z+.36*s,10.13,.12,.21,ivory);
   sign('体　育　馆',-146,8.36,z+.4*s,8.37,1.68,null,'#fff6df',rot);
   box(-148,3.69,z+.62*s,12.4,.23,2.04,ivory);
   box(-148,3.57,z+1.54*s,12.4,.21,.17,teal);
   for(const xx of [-161,-156,-147,-137,-130])lightbar(xx,3.53,-69+11*s,2.5,.068,.32)
  }
  for(let i=-2;i<=2;i++){
   const z=-69+5.36*i;
   box(-146,3.42,z,41.54,.3,.31,ivory);
   for(let x=-163;x<=-129;x+=8.5)lightbar(x,3.55,z+2.31,2.12,.074,.32)
  }
  // White standing-seam metal roof over a shallow barrel vault.
  const roof=z=>13.54-1.58*(z/17.3)**2;
  for(let k=0;k<12;k++){
   const a=-17.4+2.9*k,b=a+2.9,z=-69+(a+b)/2,h=(roof(a)+roof(b))/2;
   const pitch=-Math.atan2(roof(b)-roof(a),2.9),span=Math.hypot(2.9,roof(b)-roof(a));
   box(-146,h,z,43.1,.34,span+.052,0xf7f8f7,0,pitch);
   for(let x=-166.8;x<=-125;x+=1.6)box(x,h+.194,z,.074,.076,span+.036,0xe1e6e6,0,pitch);
   for(const s of [-1,1])box(-146+20.81*s,h-1.13,z,.205,2.07,span+.09,0xc28675,0,pitch);
   if(k%2===0){
    const t=z+1.45;
    box(-146,11.06,t,41.6,.15,.13,ivory);
    box(-146,roof(b)-.22,t,41.58,.16,.14,ivory);
    const dh=roof(b)-11.28;
    for(let j=0;j<20;j++)box(-165.76+j*2.08,11.06+dh*.5,t,Math.hypot(2.08,dh),.1,.09,0xe6e9e6,0,0,(j%2?-1:1)*Math.atan2(dh,2.08));
    for(const x of [-161,-153,-144,-136,-129]){
     post(x,10.82,t,.035,.48,steel);
     box(x,10.55,t,1.58,.17,.62,steel);
     lightbar(x,10.448,t,1.5,.048,.56)
    }
   }
  }
 }
 function basketball(){
  const deck=texture(1024,1792,(c,w,d)=>{
   let local=8379;
   const rng=()=>((local=Math.imul(local,1664525)+1013904223>>>0)/4294967296);
   c.scale(w/18,d/31.5);c.translate(9,15.75);
   c.fillStyle='#bd8657';c.fillRect(-9,-15.75,18,31.5);
   for(let i=0;i<100;i++)for(let z=-18+rng()*2;z<15.75;z+=2){
    const x=-9+i*.18;
    c.fillStyle=['#edc38e','#eac08a','#e8b985','#edc08c','#ebbb7f'][floor(rng()*5)];
    c.fillRect(x,z,.173,1.989);
    c.fillStyle='#fff5ce3d';c.fillRect(x+.04,z+.02,.012,1.95)
   }
   c.fillStyle='#196e83';c.fillRect(-9,-15.75,18,1.75);c.fillRect(-9,14,18,1.75);
   for(const s of [-1,1])c.fillRect(7.5*s,-14,1.5*s,28);
   c.strokeStyle='#fffef6';c.lineWidth=.065;c.strokeRect(-7.5,-14,15,28);
   c.beginPath();c.moveTo(-7.5,0);c.lineTo(7.5,0);c.stroke();
   c.beginPath();c.arc(0,0,1.8,0,TAU);c.fill();c.stroke();
   c.fillStyle='#fff5dc';c.font='bold 1.1px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('一中',0,.04);
   for(let k=0;k<2;k++){
    c.rotate(PI);c.fillStyle='#25889a';c.fillRect(-2.45,-14,4.9,5.8);c.strokeRect(-2.45,-14,4.9,5.8);
    c.beginPath();c.arc(0,-8.2,1.8,0,TAU);c.stroke();
    c.beginPath();c.arc(0,-12.425,1.25,0,PI);c.stroke();
    const theta=Math.acos(6.6/6.75);
    c.beginPath();c.moveTo(6.6,-14);c.arc(0,-12.425,6.75,theta,PI-theta);c.lineTo(-6.6,-14);c.stroke()
   }
  });
  flat(hoopX,H+.012,-69,18,31.5,0xffffff,new T.MeshLambertMaterial({map:deck}));
  const ring=new T.TorusGeometry(.224,.021,6,28);
  for(const s of [-1,1]){
   const z=-69+s*15.42,bz=-69+s*12.79,rz=bz-.36*s;
   blockAt(2,hoopX,z,1.24,1.37);
   box(hoopX,H+.22,z,1.23,.42,1.34,teal);
   box(hoopX,H+1.58,z,.38,2.48,.43,steel);
   box(hoopX,H+1.19,z-.17*s,.57,1.85,.34,0x227b96);
   box(hoopX,H+3.12,(z+bz)/2,.2,.18,2.68,steel);
   box(hoopX,H+2.63,(z+bz)/2,.12,.14,2.82,steel,0,s*.36);
   box(hoopX,H+3.49,bz,1.82,1.07,.084,ivory);
   for(const t of [-1,1]){
    box(hoopX+.88*t,H+3.49,bz,.053,1.08,.11,teal);
    box(hoopX,H+3.49+.515*t,bz,1.81,.053,.11,teal);
    box(hoopX+.295*t,H+3.32,bz-s*.048,.039,.45,.022,0xbc381f);
    box(hoopX,H+3.32+.214*t,bz-s*.048,.62,.04,.022,0xbc381f)
   }
   box(hoopX,H+3.06,bz-.091*s,.126,.065,.18,0xe7541f);
   unit(ring,hoopX,H+3.067,rz,1,1,1,0xeb451a,0,PI/2);
   unit(ring,hoopX,H+2.68,rz,.61,.61,.42,ivory,0,PI/2);
   for(let j=0;j<12;j++){
    const a=TAU*j/12;post(hoopX+.181*sin(a),H+2.873,rz+.181*cos(a),.01,.393,line,a,.22)
   }
  }
 }
 function badminton(){
  for(const x of bad){
   flat(x,H+.012,-65,7.36,14.75,0x288775);
   for(const s of [-1,1]){
    for(const dx of [2.59,3.05])flat(x+dx*s,H+.028,-65,.044,13.43,line);
    for(const dz of [1.98,5.94,6.7])flat(x,H+.028,-65+dz*s,6.12,.047,line);
    flat(x,H+.029,-65+4.34*s,.044,4.74,line);
    const px=x+3.13*s;
    box(px,H+.111,-65,.24,.2,.57,0x21496e);post(px,H+.81,-65,.041,1.55,teal);
    ball(px,H+1.602,-65,.062,.062,.062,line)
   }
   for(let k=-24;k<=24;k++)box(x+k*.126,H+1.178,-65,.009,.79,.009,0x294449);
   for(let k=1;k<=6;k++)box(x,H+.79+k*.11,-65,6.24,.009,.009,0x294449);
   box(x,H+1.567,-65,6.25,.069,.03,line);
   box(x,H+.79,-65,6.25,.028,.03,teal);
   blockAt(2,x,-65,6.49,.4)
  }
 }
 function stage(){
  box(-157,H+.23,-78.1,12,.46,4,0xac6b44);
  for(let j=0;j<3;j++){
   const h=.15*(j+1);
   box(-157,H+h/2,-75.1-j*.4,12,h,.4,0xc08155);
   box(-157,H+h,-74.93-j*.4,12,.021,.056,0xf9c984)
  }
  box(-157,H+3.12,-79.96,12,5.53,.26,0x872937);
  for(let j=0;j<58;j++)post(-162.79+j*.203,H+3.1,-79.78,.125,5.48,j%2?0xb43e4b:0xa33143);
  blockAt(2,-157,-79.87,12,.5);
  for(const s of [-1,1]){
   const x=-157+s*5.58;
   for(let k=0;k<5;k++)post(x+(k-2)*.19,H+3.07,-76.49,.167,5.41,0xc33c42);
   box(x,H+1.88,-76.47,1.06,.15,.35,0xf1ba5b);
   box(x,H+3.13,-78.21,.36,5.35,3.3,0x81263c);
   blockAt(2,x,-78.12,1.06,3.64);
   box(x,H+2.88,-76.18,.5,.96,.32,0x29303d);
   for(let k=0;k<2;k++)post(x,H+2.69+k*.4,-76.016,.156,.067,0x141b27,0,PI/2)
  }
  box(-157,H+5.69,-76.53,12,.57,.45,0x9e2a3a);
  box(-157,H+5.41,-76.28,12,.068,.066,0xffc36a);
  sign('青 春 飞 扬　·　校 园 体 育 节',-157,H+3.32,-79.47,9.14,.96,null,'#ffe19d');
  for(let i=-3;i<=3;i++){
   post(-157+i*1.3,H+5.22,-76.64,.139,.27,steel,0,.47);
   lightbar(-157+i*1.3,H+5.083,-76.69,.19,.067,.19)
  }
 }
 function kiosk(){
  // North entrance. Leave the line between the doorway and stair foot open.
  const x=-135.5,z=-84.48;
  blockAt(1,x,z,8.2,2.4);
  box(x,1.53,z-.89,8.1,3.06,.23,0x176961);
  box(x,.49,z+.88,8,.98,.6,0x19897c);
  box(x,1.01,z+.88,8.2,.082,.74,ivory);
  box(x,2.99,z,8.4,.69,2.62,0x186c62);
  sign('小 卖 部',x,3,z+1.325,4,.58,null,'#fff6cb');
  sign('饮品  2 元起',x-2.45,.55,z+1.2,2.15,.44,'#12584f','#fff8ce');
  sign('牛奶面包  5 元',x+2.4,.55,z+1.2,2.36,.44,'#12584f','#fff8ce');
  for(const k of [-1,1]){
   lightbar(x+k*1.95,2.61,z+.9,3.41,.06,.16);
   for(let j=0;j<6;j++){
    const u=x+k*(1.38+j*.36);
    post(u,1.31,z+.83,.125,.49,0xb4dee4);
    post(u,1.32,z+.83,.13,.18,k<0?0x3687ab:0xf8be4d);
    post(u,1.6,z+.83,.075,.11,0xf7f5eb)
   }
  }
  for(const k of [-1,1])box(x+k*4,1.44,z,.16,2.88,2.41,ivory);
  for(let j=0;j<3;j++){
   const y=1.06+j*.51;
   box(x,y,z-.48,7.9,.075,.72,0xfce4c3);
   for(let i=-11;i<=11;i++){
    const a=x+i*.334;
    box(a,y+.195,z-.35,.231,.32,.25,[0xffb644,0xba412e,0x6cc7d0,ivory][(i+12+j)%4])
   }
  }
  sign('小卖部 →',-144.6,2.7,-85.53,2.5,.43,teal);
  sign('北门　·　楼梯 ↑　小卖部',-147.3,2.61,-86.03,4.21,.48,teal,'#fff',PI);
  sign('北梯　上二楼 →',-151.8,2.74,-86.04,3.23,.48,teal,'#fff',PI)
 }
 function groundHall(){
  // Distinct activity areas with a free central cross aisle.
  for(const x of [-157,-135.5])for(const z of [-76,-62]){
   flat(x,.07,z,16.9,10.54,x< -146?0x98c3b4:0x87b0bd);
   for(const s of [-1,1]){
    flat(x+s*8.22,.077,z,.064,10.06,line);flat(x,.077,z+s*5.02,16.51,.064,line)
   }
  }
  for(const x of [-161.5,-157,-152.5]){
   const z=-79.36;
   blockAt(1,x,z,3.53,.84);
   for(const dx of [-1.72,1.72])for(const dz of [-.32,.32])post(x+dx,1.02,z+dz,.036,1.94,steel);
   for(let j=0;j<3;j++){
    const h=.27+.55*j;
    box(x,h,z,3.49,.12,.75,steel);
    box(x,h+.09,z+.331,3.49,.09,.065,ivory);
    for(let k=-3;k<=3;k++)ball(x+.449*k,h+.235,z,.187,.187,.187,[0xd97531,0xe3ca67,0x599296][j],0,true)
   }
   if(x!==-157)for(const dz of [-64,-60]){
    box(x,.112,dz,1.74,.085,2.66,teal);
    for(let i=-1;i<=1;i++)box(x,.161,dz+i*.86,1.68,.035,.83,0x45a79a)
   }
  }
  sign('体 育 器 材',-157,2.27,-79.41,3.51,.45,'#246872');
  for(let i=0;i<6;i++){
   const z=-79.68+i*1.24;
   flat(-135.5,.082,z,14.5,.067,line);
   if(i===5)break;
   for(let k=0;k<11;k++)flat(-141+k,.086,z+.62,.068,1.14,0xfdcc78)
  }
  for(const x of [-141,-136,-131]){
   const z=-63;
   blockAt(1,x,z,1.58,2.8);
   box(x,.827,z,1.53,.072,2.74,0x256997);
   for(let s of [-1,1]){
    for(let t of [-1,1])box(x+s*.63,.42,z+t*1.06,.067,.75,.065,steel);
    box(x+s*.74,.869,z,.027,.012,2.74,line);
    box(x,.869,z+s*1.35,1.51,.012,.026,line)
   }
   box(x,.869,z,.016,.013,2.74,line);
   box(x,.938,z,1.77,.16,.027,0x173347);
   box(x,1.022,z,1.79,.018,.028,line)
  }
  for(const x of [-162,-152,-140,-131]){
   const z=-82.06;
   for(const dx of [-1.54,1.54])box(x+dx,.29,z,.17,.42,.48,steel);
   for(const d of [-.18,0,.18])box(x,.535,z+d,3.63,.086,.16,0xb9774c);
   blockAt(1,x,z,3.64,.52)
  }
 }
 function build(){
  obstacles[1].length=obstacles[2].length=0;
  const saveX=ox;ox+=shift;
  try{shell();groundHall();kiosk();stage();badminton();basketball();flush()}finally{ox=saveX}
 }
 return {build,atShop:(x,z)=>abs(x-shift+135.5)<4.37&&z> -83.22&&z< -80.45,walk:(x,z,y)=>walk(x-shift,z,y),room:(x,z,f)=>room(x-shift,z,f),
  spawn(f,n){const [x,z,a]=spawn(f,n);return [x+shift,z,a]}}
})();
