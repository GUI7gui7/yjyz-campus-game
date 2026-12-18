// Model streets in campus units. Texture coordinates follow the alignment of each
// walk so adjacent tiles have the same scale, even on the longer dorm avenues.
const streets=(()=>{
 const lights=[], bronze=0xba9255,iron=0x274655;
 const glass=new T.MeshBasicMaterial({color:0xe3e8e3});
 const canopy=new T.CylinderGeometry(.125,.453,.213,12);
 const optic=new T.CylinderGeometry(.326,.208,.485,12);
 const spillMap=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [p,a] of [[0,1],[.16,.88],[.4,.52],[.65,.21],[.87,.04],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 const pool=new T.MeshBasicMaterial({map:spillMap,color:0xffba66,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false});
 const halo=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{on:{value:0}},vertexShader:[
   'varying vec2 local; varying float fade;',
   'void main(){',
   'vec4 pos=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);',
   'fade=1.-smoothstep(55.,224.,-pos.z);',
   'pos.z+=.49; pos.xy+=position.xy*3.3;local=position.xy*2.;',
   'gl_Position=projectionMatrix*pos;}'].join('\n'),
  fragmentShader:[
   'varying vec2 local; varying float fade;uniform float on;',
   'void main(){float r=length(local);float a=max(0.,1.-r);',
   'gl_FragColor=vec4(1.,.755,.41,on*fade*(a*a*a*.82+.09*a));}'].join('\n')
 });
 function lamp(x,z){
  if(lights.some(([a,b])=>dist(x,z,a,b)<3.25))return;
  lights.push([x,z]);block(x,z,.32,.32);
  post(x,.16,z,.233,.26,iron);post(x,.61,z,.144,.77,iron);
  post(x,.97,z,.151,.063,bronze);post(x,2.59,z,.073,3.32,iron);
  post(x,4.01,z,.119,.123,bronze);post(x,4.109,z,.232,.091,iron);
  unit(optic,x,4.39,z,1,1,1,0xffffff,0,0,0,glass,false);
  post(x,4.644,z,.413,.066,bronze);
  unit(canopy,x,4.776,z,1,1,1,iron);
  post(x,4.912,z,.074,.083,bronze)
 }
 let level=-1;
 function tick(minutes){
  const t=clamp(max((minutes-1060)/52,(409-minutes)/38),0,1);
  if(level===t)return;
  level=t;
  const val=t*t*(3-2*t);
  halo.uniforms.on.value=val;pool.opacity=val*.36;
  halo.visible=pool.visible=val>.003;
  glass.color.set(0xdbdfd8).lerp(col.set(0xffedaf),val)
 }
 // A separate seed keeps these textures independent of sky, tree and NPC RNG.
 function surface(isBrick){
  let state=17;
  const r=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  const map=texture(512,512,(c,w)=>{
   c.fillStyle=isBrick?'#916352':'#c9c8c2';c.fillRect(0,0,w,w);
   if(isBrick){
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
     const x=i*64+(j%2)*32,y=j*32;
     c.fillStyle=['#b7745e','#b26b53','#be7d66','#bf7a62','#b57059','#ba7159'][floor(r()*6)];
     c.fillRect(x+1.1,y+1,62,30);c.fillStyle='#ffe6be48';c.fillRect(x+1,y+1,62,1.5);
     c.fillStyle='#7f40252b';c.fillRect(x+62,y+2,1,29)
    }
   }else{
    c.fillStyle='#9d9c94';c.fillRect(0,0,2.9,w);c.fillRect(0,0,w,2.2);
    c.fillStyle='#e3e2d6';c.fillRect(3.5,0,1.6,w);c.fillRect(0,2.5,w,1.3);
    for(let y=0;y<512;y++){c.fillStyle=r()>.49?'#ffffff09':'#54453708';c.fillRect(0,y,w,1)}
   }
   for(let j=0;j<58000;j++){
    c.fillStyle=r()>.46?'#ffffff27':'#432d2020';c.fillRect(r()*512,r()*512,r()*1.9+.5,r()*1.5+.3)
   }
  });
  const v=[],uv=[],idx=[],shade=[],scale=isBrick?1.62:4.16;
  // Each strip shares its edge coordinates with its neighbours. Accumulate
  // distance along its own centreline so the brick courses turn with the road.
  function strip(ring,a,b,lum=1){
   const offset=v.length/3,mid=(a[0]+b[0])/2;
   const lengths=[0];
   for(let i=1;i<ring.length;i++){
    const p=ring[i-1],q=ring[i];
    lengths.push(lengths[i-1]+dist(p.x+p.nx*mid,p.z+p.nz*mid,q.x+q.nx*mid,q.z+q.nz*mid))
   }
   const total=lengths[lengths.length-1],repeats=Math.round(total/scale);
   for(let i=0;i<ring.length;i++){
    const {x,z,nx,nz}=ring[i];
    for(const [d,y] of [a,b]){
     v.push(x+nx*d,y,z+nz*d);
     uv.push(lengths[i]*repeats/total,(d-mid)/scale);
     shade.push(lum,lum,lum)
    }
    if(i){
     const j=offset+(i-1)*2;
     idx.push(j,j+1,j+3,j,j+3,j+2)
    }
   }
  }
  function rect(ew,l,h,a,b,y,origin){
   const offset=v.length/3;
   for(const [i,j] of [[l,a],[l,b],[h,b],[h,a]]){
    if(ew)v.push(i,y,j);else v.push(j,y,i);
    uv.push((i-origin)/scale,j/scale);shade.push(1,1,1)
   }
   for(const n of (ew?[0,1,2,2,3,0]:[0,3,2,2,1,0]))idx.push(offset+n)
  }
  function finish(){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   g.setAttribute('color',new T.Float32BufferAttribute(shade,3));
   const ob=new T.Mesh(g,new T.MeshLambertMaterial({map,vertexColors:true}));ob.receiveShadow=true;scene.add(ob)
  }
  return {rect,strip,finish}
 }
 function ringRoad(paving,brick){
  const path=perimeter.path,n=path.length;
  const ring=path.map(([x,z],i)=>{
   const [u,v]=path[(i+n-1)%n],[p,q]=path[(i+1)%n];
   const a=Math.atan2(z-v,x-u),b=Math.atan2(q-z,p-x);
   const half=Math.atan2(sin(b-a),cos(b-a))*.5;
   return {x,z,nx:-sin(a+half)/cos(half),nz:cos(a+half)/cos(half)}
  });
  ring.push(ring[0]);
  // 5.1-unit concrete carriageway with a shallow bevel and eight courses
  // of fired clay on each side. No coplanar overlays or painted joint meshes.
  paving.strip(ring,[-2.55,.065],[2.55,.065]);
  for(const side of [-1,1]){
   const edge=[[2.55,.065],[2.62,.094],[2.68,.094],[3.49,.094],[3.60,.087],[3.62,-.036]];
   const band=(material,i,lum)=>{
    const [a,b]=edge.slice(i,i+2).map(([d,y])=>[d*side,y]);
    material.strip(ring,side>0?a:b,side>0?b:a,lum)
   };
   band(paving,0,.72);band(paving,1,1.18);
   band(brick,2,1);band(paving,3,.86);band(paving,4,.59)
  }
 }
 function build(){
  const paving=surface(false),brick=surface(true);
  ringRoad(paving,brick);
  const keep=sites.map(b=>footprint(b));
  keep.push([0,-61.25,31,5.3],[73,-48,12,29.5],[79,-67,4.5,22],[40.7,-72.8,10,10],[102,-67.84,43,15],[103,-34,5,4]);
  const roadbeds=paths.filter(([x,z,w,d])=>max(w,d)>14&&min(w,d)>=4.1&&min(w,d)<6.3);
  function free(x,z){
   if(abs(z+4.52)<1.5&&abs(x)<73)return false;
   if(!perimeter.inBounds(x,z,1.7)||perimeter.distance(x,z)<4||wet(x,z))return false;
   if(x>54&&x<79&&abs(z+67)<5.4||x>64&&x<81&&abs(z+48)<16||abs(x)<20&&z>-48)return false;
   if(x< -76&&x> -140&&z> -86&&z<62||x>109&&x<153&&z> -9&&z<52)return false;
   if(keep.some(([a,b,w,d])=>abs(x-a)<w/2+1.3&&abs(z-b)<d/2+1.3))return false;
   if(paths.some(([a,b,w,d])=>abs(x-a)<w/2+.25&&abs(z-b)<d/2+.25))return false;
   if(treePoints.some(([a,b])=>dist(x,z,a,b)<2.95)||lights.some(([a,b])=>dist(x,z,a,b)<9.3))return false;
   return !outsideBlocks.some(([a,b,c,d])=>x>a-.61&&z>b-.61&&x<c+.61&&z<d+.61)
  }
  // Break the brick shoulders before crossing paths, the main square, doorways
  // and the arch's broad brick steps. Each concrete crossing is rendered once.
  for(const [order,road] of roadbeds.entries()){
   const [x,z,w,d]=road,ew=w>d,L=max(w,d),h=min(w,d)/2,a=ew?x:z,b=ew?z:x;
   let spans=[[a-L/2,a+L/2]],central=spans;
   function cut(parts,l,h){
    return parts.flatMap(([u,v])=>v<=l||u>=h?[[u,v]]:[[u,l],[h,v]].filter(([p,q])=>q-p>.04))
   }
   for(const box of [...paths,...keep]){
    if(box===road)continue;
    const [u,v,s,t]=box,y=ew?v:u,x0=ew?u:v,dy=(ew?t:s)/2,dx=(ew?s:t)/2;
    if(abs(y-b)>dy+h+.01)continue;
    const isRoad=roadbeds.indexOf(box);
    if(isRoad<0||isRoad<order)central=cut(central,x0-dx,x0+dx);
    spans=cut(spans,x0-dx-.26,x0+dx+.26)
   }
   for(const [l,r] of central)paving.rect(ew,l,r,b-h,b+h,.046,a);
   for(const [l,r] of spans){
    if(r-l<1.85)continue;
    const bar=(u,v,len,width,y,tint)=>flat(ew?u:v,y,ew?v:u,ew?len:width,ew?width:len,tint);
    for(const s of [-1,1]){
     const i=b+s*(h-.64),j=b+s*(h-.084);
     brick.rect(ew,l,r,min(i,j),max(i,j),.054,a);
     bar((l+r)/2,i,r-l,.085,.061,0xf0ddbd);
     bar((l+r)/2,j,r-l,.153,.058,0xaca89c);
     if(r-l>9)for(let u=l+2;u<r-1;u+=14.6){
      bar(u,i-s*.19,.585,.229,.055,0x606568);
      for(let k=-3;k<=3;k++)bar(u+k*.068,i-s*.19,.026,.158,.06,0x2d393d)
     }
    }
   }
   const slots=max(1,Math.round(L/17));
   for(let j=0;j<slots;j++){
    const f=(j%2)*2-1,mid=a-L/2+(j+.5)*L/slots;
    search:for(const delta of [0,-2.7,2.7,-5,5])for(const s of [f,-f]){
     const v=b+s*(h+.45),u=mid+delta,X=ew?u:v,Z=ew?v:u;
     if(!spans.some(([l,r])=>u>l+.7&&u<r-.7)||!free(X,Z))continue;
     lamp(X,Z);break search
    }
   }
  }
  // Paired lights along the routes serving both canteens and the senior gate.
  for(const [x,z] of [[-89.55,-125],[-83.44,-103],[-102,-113.14],[-75,-120.04],[69.8,-75],[76.2,-75],[69.8,-40],[-69.8,38],[-69.8,-18],[69.8,12],[-70,-80]])if(free(x,z))lamp(x,z);
  paving.finish();brick.finish();
  // All halos and all light pools share two instanced draws, even on mobile.
  for(const [x,z] of lights){
   flat(x,.106,z,14.4,14.4,0xffffff,pool);
   unit(geoPlane,x,4.39,z,1,1,1,0xffffff,0,0,0,halo,false)
  }
 }
 return {lamp,build,tick,lights,get level(){return level}}
})();
