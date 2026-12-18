// The fence, walkable boundary, ring road, map and walkers use one footprint.
const perimeter=(()=>{
 const rise=142/131,norm=Math.hypot(1,rise);
 const offset=d=>[[-223+d,-253+d],[53-d*(norm-1)/rise,-253+d],[184-d,-111+d*(norm-rise)],[184-d,77-d],[-223+d,77-d]];
 const wall=offset(0);
 function inBounds(x,z,d=0){
  return x>=-223+d&&x<=184-d&&z>=-253+d&&z<=77-d&&z>=-253+(x-53)*rise+d*norm
 }
 function points(){
  const raw=offset(7.5),path=[];
  for(let i=0;i<5;i++){
   const [x,z]=raw[i],entry=q=>{let [a,b]=q,r=6.4/dist(a,b,x,z);return [x+(a-x)*r,z+(b-z)*r]};
   const [a,b]=entry(raw[(i+4)%5]),[p,q]=entry(raw[(i+1)%5]);
   for(let j=0;j<=10;j++){
    const t=j/10,r=1-t;path.push([r*r*a+2*t*r*x+t*t*p,r*r*b+2*t*r*z+t*t*q])
   }
  }
  return path
 }
 const path=points();
 const distance=(x,z)=>{
  if(inBounds(x,z,13))return Infinity;
  let nearest=1e4;
  for(let i=0;i<path.length;i++){
   const [a,b]=path[i],[p,q]=path[(i+1)%path.length],dx=p-a,dz=q-b;
   let t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
   nearest=min(nearest,dist(x,z,a+t*dx,b+t*dz))
  }
  return nearest
 };
 function build(){
  const grey=0xc4c0b3,tile=0xb77760,cap=0xe9e3d8,iron=0x304949;
  const bars=texture(512,160,c=>{
   c.clearRect(0,0,512,160);
   for(let j=0;j<24;j++){
    const a=512*(j+.5)/24;
    c.fillStyle='#213b3d';c.fillRect(a-2.4,0,5,160);c.fillStyle='#60716b';c.fillRect(a-2.4,0,1.4,160);
    c.fillStyle='#b69158';c.fillRect(a-3,13,6,9)
   }
   for(let k=0;k<2;k++){
    c.fillStyle='#274340';c.fillRect(0,32+k*102,512,5)
   }
  });
  const railing=new T.MeshLambertMaterial({map:bars,alphaTest:.45,side:T.DoubleSide});
  function fence([x,z],[a,b]){
   const d=dist(x,z,a,b),cnt=Math.ceil(d/5.52),step=d/cnt,angle=Math.atan2(z-b,a-x);
   const frame=(j,y,width,height,depth,col)=>box(x+cos(angle)*step*j,y,z-sin(angle)*step*j,width,height,depth,col,angle);
   frame(cnt/2,.28,d,.56,.38,0xd29b7c);frame(cnt/2,.59,d,.082,.438,cap);frame(cnt/2,.095,d,.17,.46,0x867b72);
   frame(cnt/2,2.09,d,.073,.094,iron);frame(cnt/2,.697,d,.07,.094,iron);
   for(let j=0;j<cnt;j++){
    frame(j,1.105,.424,2.21,.425,tile);frame(j,2.25,.51,.112,.51,cap);
    frame(j,.285,.493,.57,.496,grey);frame(j,2.095,.441,.074,.448,0xf4dfb6);
    unit(geoPlane,x+cos(angle)*step*(j+.5),1.386,z-sin(angle)*step*(j+.5),step,1.4,1,0xffffff,angle,0,0,railing)
   }
  }
  for(let i=0;i<wall.length;i++){
   const a=wall[i],b=wall[(i+1)%5];
   if(i===3){fence(a,[16,77]);fence([-16,77],b)}else fence(a,b)
  }
  for(let s of [-1,1]){
   box(2.59*s,.292,77,5.17,.5,.16,iron);box(2.59*s,2.203,77,5.17,.094,.16,iron);
   unit(geoPlane,2.59*s,1.32,76.895,5.17,1.7,1,0xf8f5f1,0,0,0,railing);
  }
  // Recessed rails between the two south gate pillars.
  for(let j=-1;j<=1;j++)box(j*5.29,1.18,77,.13,2.36,.14,iron);
  function strip(a,b,y,color){
   const v=[],n=path.length;
   const pt=(i,d)=>{
    let [x,z]=path[i],[u,t]=path[(i+n-1)%n],[p,q]=path[(i+1)%n];
    let r=Math.atan2(z-t,x-u),s=Math.atan2(q-z,p-x),m=r+Math.atan2(sin(s-r),cos(s-r))*.5;
    return [x-sin(m)*d,y,z+cos(m)*d]
   };
   for(let i=0;i<n;i++){
    const next=(i+1)%n,A=pt(i,a),B=pt(i,b),C=pt(next,a),D=pt(next,b);
    v.push(...A,...B,...D,...A,...D,...C)
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
   let m=new T.Mesh(g,new T.MeshLambertMaterial({color,side:T.DoubleSide}));m.receiveShadow=true;scene.add(m)
  }
  strip(-3.76,3.45,.063,0xc9c8be);
  strip(-3.72,-2.24,.068,0xbe795e);
  strip(-2.35,-2.27,.073,0xffebce);strip(3.15,3.26,.073,0xfff3dc);
  strip(3.33,3.45,.074,0x9e968a);strip(-3.76,-3.62,.074,0xe9d4be);
  for(let i=0;i<path.length;i++){
   const [x,z]=path[i],[p,q]=path[(i+1)%path.length],d=dist(x,z,p,q);
   const yaw=Math.atan2(z-q,p-x);
   for(let j=2;j<d-1;j+=4.25){
    const a=x+cos(yaw)*j,b=z-sin(yaw)*j;
    flat(a+.48*sin(yaw),.073,b+.48*cos(yaw),.031,5.56,0xaaa89f,whiteMat,yaw);
    if(j+2<d)flat(a-2.99*sin(yaw),.074,b-2.99*cos(yaw),1.24,.071,0xffeac4,whiteMat,yaw)
   }
   for(let j=11;j<d-6;j+=21.5){
    let a=x+cos(yaw)*j-5.32*sin(yaw),b=z-sin(yaw)*j-5.32*cos(yaw);
    if(abs(a)<21&&b>64)continue;lamp(a,b)
   }
  }
  flush()
 }
 Object.assign(byId.loop,{z:-253+(byId.loop.x-53)*rise+7.5*norm});
 return {inBounds,wall,path,distance,build}
})();
