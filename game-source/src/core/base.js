'use strict';
const $=id=>document.getElementById(id), T=THREE, PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs, min=Math.min, max=Math.max, floor=Math.floor, clamp=(v,a,b)=>max(a,min(v,b)), dist=(x,z,a,b)=>Math.hypot(x-a,z-b);
let seed=19476;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const choose=(arr)=>arr[floor(rand()*arr.length)], fmt=t=>String(floor(t/60)%24).padStart(2,'0')+':'+String(floor(t)%60).padStart(2,'0');
const METRE=1.96,HEIGHT_UNIT=1.37;
const H=3.9, CX=[-13.5,-4.5,4.5,13.5],AX=[-4.5,-13.5,13.5,4.5], START=[2.4,18],FIELD=[-172,14];
const libYaw=-3*PI/8,libSin=sin(libYaw),libCos=cos(libYaw);
const sites=[
 ['a','⑤高一楼','school',-46,18,5,'广场西边 · 一楼架空'],['b','⑥高一楼','school',-48,-11,5,'西侧第二排 · 一楼架空'],['c','⑦实验楼西','lab',-46,-46,5,'西侧临湖'],
 ['lab1','③高二楼','school',46,18,5,'广场东边 · 一楼架空'],['lab2','④高二楼','school',48,-11,5,'东侧第二排 · 一楼架空'],['lab','⑦实验楼东','lab',46,-46,5,'东侧临湖'],
 ['office','校史展','office',0,-46,4,'中间楼 · 首层架空 · 二楼展厅'],['lib','图书馆','lib',-5.85+6.3*libSin,-119+6.3*libCos,4,'西偏南正门 · 三楼报告厅'],
 ['food','第二饭堂','food',-60.3,-117,2,'西门 · 北侧贴墙梯向东上楼'],['food2','第一饭堂','food',-108.7,-110,2,'东门 · 南侧贴墙梯向西上楼'],
 ['d1','C栋男生宿舍','dorm',-132,-223.5,6,'方形围院 · 南门'],['d2','B栋女生宿舍','dorm',-66,-196,6,'一字形 · 南门'],['d3','A栋男生宿舍','dorm',23.5,-192,6,'长方形围院 · 西门'],
 ['d7','教工宿舍B北座','flat',-135.5,-162.9,5,'东西向 · 从庭院向北进楼'],['d7e','教工宿舍B南座','flat',-135.5,-135.3,5,'东西向 · 从庭院向南进楼'],['d8','教工宿舍A','flat',68,-148,6,'一字形 · 样板间'],
 ['gym','体育馆','gym',-170,-52,2,'北门朝一饭 · 一楼小卖部'],['t1','①高三楼','school',102,-47,5,'南座 · 朝向庭院'],['t2','②高三楼','school',102,-75,5,'北座 · 朝向庭院'],['annex','行政楼','admin',74,-118.75,3,'湖东侧 · 西门前有火炬手雕像']
].map(([id,name,kind,x,z,levels,note])=>({id,name,kind,x,z,levels,note}));
function openSchool(b){return b?.kind==='school'&&isWing(b)}
function roomXs(b,f){return f===1&&openSchool(b)?AX:CX}
function hasRoom(b,f,n){if(b?.id==='office'&&f===1)return false;return !(f===1&&openSchool(b)&&(n===1||n===4))}
function isWing(b){return b&&['a','b','c','lab1','lab2','lab','office'].includes(b.id)}
// One pitch table for all painted lines, nets, camera alignment and map shortcuts.
const westPitches=[-71,14,36.5].flatMap((z,j)=>[-131.5,-115.75,-100,-84.25].map((x,i)=>({
 x,z,id:j===0?'westNorth':'westSouth',number:j*4+i+1,rim:8.85
})));
// The statue faces west. Its map label and approach are on walkable paving.
const annexSite=sites.find(b=>b.id==='annex');
const torchBase={x:annexSite.x-9.5,z:annexSite.z};
const spots=[...sites,
 {id:'torch',x:torchBase.x-6.2,z:torchBase.z+3.55,name:'火炬手雕像',note:'行政楼前 · 两名红领巾少年共举火炬'},
 {id:'loop',x:92.5,z:-194.8,name:'环校路',note:'沿围墙环绕校园'},
 {id:'westNorth',x:-100,z:-71,name:'西区北篮球场',note:'1 至 4 号场 · 排球场以北'},
 {id:'volley',x:-107.75,z:-36.5,name:'排球场',note:'来一轮接发球'},
 {id:'westSouth',x:-100,z:14,name:'西区南篮球场',note:'5 至 12 号场 · 车棚以北'},
 {id:'shelter',x:-107.75,z:49.55,name:'有棚停车场',note:'西区南端 · 篮球场旁'},
 {id:'third',x:-221.45,z:13.75,name:'三饭',note:'大田径场西侧 · 隔着栏杆向小贩点餐'},
 {id:'lake',x:-42,z:-80,name:'芬芳亭',note:'西侧 · 假山旁'},{id:'track',x:FIELD[0],z:FIELD[1],name:'大田径场',note:'运动时间'},{id:'entry',x:0,z:73,name:'南门',note:'校前广场'},
 {id:'smalltrack',x:93,z:20,name:'小足球场',note:'运动时间'},{id:'court',x:132,z:16,name:'篮球场',note:'运动时间'},{id:'walk',x:START[0],z:START[1],name:'升旗广场',note:'出发地点'},
 {id:'chunhui',x:48,z:-83,name:'春晖亭',note:'东侧 · 位置示意'},{id:'swan',x:41,z:-66,name:'天鹅池',note:'东岸 · 喷泉'},
 {id:'zhuangyuan',x:73,z:-47.68,name:'状元廊',note:'⑦实验楼东至高三楼 · 白色拱廊'},{id:'pool',x:162,z:61,name:'游泳池',note:'短池游泳挑战'}];
// The two senior blocks face into one shared courtyard. The site origin
// remains the southern edge of the footprint, including for the map.
function onZhuangyuan(x,z,y=0){return abs(y)<.3&&x>=67&&x<=80.52&&abs(z+47.68)<=1.47}
const staffB=b=>b?.id==='d7'||b?.id==='d7e';
const reversed=b=>b?.id==='t1'||b?.id==='d7e';
// The transforms below are shared by the walls, furniture, routes, minimaps and camera.
const turn=b=>b?.id==='d3'||b?.id==='food'||b?.id==='annex'?-1:b?.id==='food2'?1:0;
const yawOf=b=>b?.id==='lib'?libYaw:reversed(b)?PI:turn(b)*PI/2;
function worldX(b,u,v=0){if(b.id==='lib')return b.x+u*libCos+v*libSin;const t=turn(b);return b.x+(t?t*v:reversed(b)?-u:u)}
function worldZ(b,v,u=0){if(b.id==='lib')return b.z-u*libSin+v*libCos;const t=turn(b);return b.z+(t?-t*u:reversed(b)?-12.6-v:v)}
function localX(b,x,z=P.z){if(b.id==='lib')return (x-b.x)*libCos-(z-b.z)*libSin;const t=turn(b);return t?-t*(z-b.z):(x-b.x)*(reversed(b)?-1:1)}
function localZ(b,z,x=P.x){if(b.id==='lib')return (x-b.x)*libSin+(z-b.z)*libCos;const t=turn(b);return t?t*(x-b.x):reversed(b)?b.z-12.6-z:z-b.z}
function pointAt(b,u,v){return [worldX(b,u,v),worldZ(b,v,u)]}
const gateDepth=b=>b.id==='d1'?39.3:b.id==='d3'?50:0;
function gateAt(b){if(b.id==='lib')return pointAt(b,0,4.3);return b.levels?pointAt(b,0,gateDepth(b)):[b.x,b.z]}
function footprint(b){
 // Include the library's outer pilasters and the character clearance.
 // The shorter visual diameter sent the walking guide through its north wall.
 if(b.id==='lib'){
  const span=2*(libRound.radius+1);
  return [...pointAt(b,0,libRound.cz),span,span]
 }
 const d=gateDepth(b),w=b.id==='d1'?54:b.id==='d2'?56:b.id==='d3'?46:42.3;
 const back=b.kind==='dorm'?14.5:b.kind==='food'?24.5:b.kind==='admin'?23:12.6;
 if(b.id==='gym')return [b.x,-69,42,34];
 return [...pointAt(b,0,(d-back)/2),...(turn(b)?[d+back,w]:[w,d+back])];
}
function faceCourt(g,b){
 const a=yawOf(b);if(!a)return;
 g.rotation.y=a;g.position.set(b.x-b.x*cos(a)-b.z*sin(a),0,worldZ(b,0)+b.x*sin(a)-b.z*cos(a));g.updateMatrixWorld(true)
}
function orientedBoxes(b,cells){
 if(!yawOf(b)||b.id==='lib')return cells;
 return cells.map(([x,z,X,Z])=>{
  let [a,c]=pointAt(b,x-b.x,z-b.z),[d,e]=pointAt(b,X-b.x,Z-b.z);return [min(a,d),min(c,e),max(a,d),max(c,e)]
 })
}
const byId=Object.fromEntries(spots.map(s=>[s.id,s]));
// The vendor row sits outside the fence. Each service point is inside it.
const streetCarts=[['鲜虾云吞',8,0xbd4634],['猪肠碌',5,0x13746a],['手打柠檬茶',5,0x628135],['椰汁清补凉',6,0xb46431]]
 .map(([name,price,color],i)=>({name,price,color,z:byId.third.z+(i-1)*5.5,x:-224.16-(i%2)*.17}));
function nearbyCart(x,z,y){
 return y<.2&&x< -220.15&&perimeter.inBounds(x,z,.49)&&streetCarts.find(c=>abs(z-c.z)<1.96)
}
Object.assign(byId,{d4:byId.d1,d5:byId.d2,d6:byId.d3});
let canvas=$('scene'),renderer;
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
}catch{
 // Some mobile drivers decline a multisampled context.
 try{renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false})}
 catch(err){
  $('loading').innerHTML='浏览器未能启动 WebGL，请开启硬件加速或在系统浏览器中打开。<button class="go" onclick="location.reload()">重试</button>';
  throw err
 }
}
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
const WALK_NEAR=.16;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(67,innerWidth/innerHeight,WALK_NEAR,700);
cam.rotation.order='YXZ';
const hemi=new T.HemisphereLight(0xdcebff,0xffeddf,1.93),sun=new T.DirectionalLight(0xffefd4,2.08);
scene.add(sun,hemi,sun.target);scene.fog=new T.FogExp2(0xc1e3f6,.0048);
sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);
// A wider window keeps the shadow edge away from the player, and the bigger
// map keeps the texel density of the old narrow window.
const SHADOW_SPAN=58;
Object.assign(sun.shadow.camera,{left:-SHADOW_SPAN,right:SHADOW_SPAN,top:SHADOW_SPAN,bottom:-SHADOW_SPAN,near:1,far:205});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.00018;sun.shadow.normalBias=.039;
let shadowX=999,shadowZ=999;
// The sun keeps the same angle over the whole campus, so the shadow window
// only slides sideways. Snapping it to the texel grid keeps every shadow
// edge still while it slides, so the ground no longer crawls underfoot.
function placeSun(x,z){
 const texel=SHADOW_SPAN*2*METRE/sun.shadow.mapSize.x;
 const lx=54*METRE,ly=83*HEIGHT_UNIT,lz=48*METRE,len=Math.hypot(lx,ly,lz);
 const zx=lx/len,zy=ly/len,zz=lz/len;
 const rl=Math.hypot(zz,zx)||1,rx=zz/rl,rz=-zx/rl;
 const ux=zy*rz,uy=zz*rx-zx*rz,uz=-zy*rx;
 const tx=x*METRE,tz=(z-7)*METRE;
 const px=tx*rx+tz*rz,py=tx*ux+tz*uz;
 const dRight=Math.round(px/texel)*texel-px,dUp=Math.round(py/texel)*texel-py;
 const ox=(rx*dRight+ux*dUp)/METRE,oy=(uy*dUp)/HEIGHT_UNIT,oz=(rz*dRight+uz*dUp)/METRE;
 sun.position.set(x+54+ox,83+oy,z+41+oz);
 sun.target.position.set(x+ox,oy,z-7+oz)
}
function castLight(x,z){
 // Slide the window in small steps. A big jump would pop every shadow that
 // crosses the edge of the map.
 if(dist(shadowX,shadowZ,x,z)<9)return;
 shadowX=x;shadowZ=z;placeSun(x,z);
 renderer.shadowMap.needsUpdate=true;
}
// The sun and the moon live in the same sky as the campus. Their directions
// are the local ones, so a disc always sits where the light comes from.
const skies={zen:{value:new T.Color(0x479de5)},hor:{value:new T.Color(0xd8f2fd)},cloud:{value:new T.Color(0xfffefa)},clock:{value:0},
 sunDir:{value:new T.Vector3(54,83,48).normalize()},moonDir:{value:new T.Vector3(-38,62,-46).normalize()},
 night:{value:0},shade:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(625,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skies,
 vertexShader:'varying vec3 dir; void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir; uniform vec3 zen,hor,cloud; uniform float clock;
 uniform vec3 sunDir,moonDir; uniform float night,shade;
 float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float value(vec2 p){vec2 f=fract(p); f=f*f*(3.-2.*f); vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
 void main(){vec3 d=normalize(dir);float h=max(.0,d.y);vec3 c=mix(hor,zen,pow(smoothstep(.0,.89,h),.4));
 vec2 u=d.xz/(h+.085)*2.1+clock*.003;float s=value(u)*.54+value(u*2.16)*.275+value(u*4.4)*.132+value(u*9.5)*.064+value(u*20.)*.033;
 float cov=smoothstep(.505,.66,s)*smoothstep(.045,.21,h);
 // The sun by day, the moon by night, both dimmed by cloud and by dusk.
 vec3 sd=normalize(sunDir),md=normalize(moonDir);
 float sa=dot(d,sd),ma=dot(d,md);
 // The cloud thins around the sun and the moon, so both always read.
 float near=max(smoothstep(.984,.9994,sa),smoothstep(.984,.9995,ma));
 float thin=cov*(1.-near*.62);
 c=mix(c,mix(hor,cloud,smoothstep(.4,.62,s)),thin*.96);
 float clear=1.-thin*.88,day=(1.-night)*(1.-shade*.82);
 float sunCore=smoothstep(.99934,.99962,sa),sunHalo=smoothstep(.984,.99962,sa);
 float moonCore=smoothstep(.99945,.99965,ma),moonHalo=smoothstep(.988,.9997,ma);
 c+=mix(cloud,vec3(1.,.82,.44),.72)*sunHalo*.8*day*clear;
 c+=vec3(.74,.79,.96)*moonHalo*.4*night*clear;
 c=mix(c,vec3(1.,.9,.66),sunCore*day*min(1.,clear*1.4));
 c=mix(c,c*vec3(1.05,.99,.87),sunHalo*day*.55);
 // The moon keeps a few dark seas so it reads as a disc, not a lamp.
 vec3 up=vec3(0.,1.,0.),tx=normalize(cross(up,md)),ty=cross(md,tx);
 vec2 lp=vec2(dot(d,tx),dot(d,ty))/.026;
 float maria=smoothstep(.5,.28,length(lp-vec2(-.26,.16)))+smoothstep(.42,.22,length(lp-vec2(.24,-.14)))+smoothstep(.3,.15,length(lp-vec2(.04,.42)));
 vec3 moonCol=mix(vec3(1.,.99,.95),vec3(.72,.75,.85),clamp(maria,0.,1.)*.6);
 c=mix(c,moonCol,moonCore*night*min(1.,clear*1.45));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));
// Opaque walls already in the depth buffer can skip the sky's noise shader.
sky.renderOrder=1000;scene.add(sky);
const whiteMat=new T.MeshLambertMaterial(),geoBox=new T.BoxGeometry(),geoPost=new T.CylinderGeometry(1,1,1,9),geoBall=new T.IcosahedronGeometry(1,0),geoRound=new T.IcosahedronGeometry(1,1),geoPlane=new T.PlaneGeometry();
const geoLeaf=geoRound.clone();for(let i=0;i<geoLeaf.attributes.position.count;i+=3){let normal=geoLeaf.attributes.normal, yy=(geoLeaf.attributes.position.getY(i)+geoLeaf.attributes.position.getY(i+1)+geoLeaf.attributes.position.getY(i+2))/3;const shade=.72+.18*yy+rand()*.17;geoLeaf.userData.colors??=[];for(let j=0;j<3;j++)geoLeaf.userData.colors.push(shade,shade,.86*shade)}
geoLeaf.setAttribute('color',new T.Float32BufferAttribute(geoLeaf.userData.colors,3));const leafMat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const mats=new Map(),temp=new T.Object3D(),col=new T.Color();
let target=scene, queue=new Map(),ox=0,oy=0,oz=0,blocks=[],indoorPeople=[];
const treePoints=[],outsideBlocks=blocks;
function unit(geo,x,y,z,sx,sy,sz,color,ry=0,rx=0,rz=0,mat=whiteMat,cast=true){
 let key=geo.id+','+mat.id+','+cast,m=queue.get(key);
 if(!m){m={geo,mat,cast,list:[]};queue.set(key,m)}
 temp.position.set(x+ox,y+oy,z+oz);temp.scale.set(sx,sy,sz);temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix();
 m.list.push([temp.matrix.clone(),color])
}

// Group the static campus by view cell, keeping fine landscape details
// separate from silhouettes. No new draw calls when crossing a cell.
const campusBatches=[],clipPlanes=new T.Frustum(),clipMatrix=new T.Matrix4();
function landscapeDetail(geo,m){
 if(geo!==geoBall&&geo!==geoLeaf&&geo!==geoRound&&geo!==geoBox&&geo!==geoPost)return 0;
 const e=m.elements,w=Math.hypot(e[0],e[1],e[2]),h=Math.hypot(e[4],e[5],e[6]),d=Math.hypot(e[8],e[9],e[10]);
 if(geo===geoPost)return w<.06&&h<2?2:w<.14&&h<3.5?1:0;
 if(geo===geoBox){
  const thickness=max(min(w,h),min(w,d),min(h,d));
  return thickness<.082&&max(w,h,d)<2.7?2:thickness<.15&&max(w,h,d)<3.4?1:0
 }
 const size=max(w,h,d);
 return size<.36?2:size<1.12?1:0
}
function registerLandscape(obj,list){
 const cells=new Map(),bounds=new T.Box3(),geo=obj.geometry;
 if(!geo.boundingBox)geo.computeBoundingBox();
 for(let i=0;i<list.length;i++){
  const m=list[i][0],e=m.elements,tier=landscapeDetail(geo,m);
  const key=((floor(e[12]/18)+512)*1024+floor(e[14]/18))*3+tier;
  if(!cells.has(key))cells.set(key,{ids:[],tier,near:true,bounds:new T.Box3()});
  const cell=cells.get(key);
  cell.ids.push(i);cell.bounds.union(bounds.copy(geo.boundingBox).applyMatrix4(m))
 }
 if(cells.size<3)return;
 const mat=new Float32Array(obj.count*16),rgb=new Float32Array(obj.count*3);
 let offset=0;
 for(const cell of cells.values()){
  cell.box=cell.bounds;cell.box.expandByScalar(.47);
  cell.begin=offset;
  for(const i of cell.ids){
   mat.set(obj.instanceMatrix.array.subarray(16*i,16*i+16),offset*16);
   rgb.set(obj.instanceColor.array.subarray(3*i,3*i+3),offset*3);offset++
  }
  cell.end=offset;cell.enabled=true;delete cell.ids
 }
 // fitLandscape only repacks from the first visibility change. Its unchanged
 // prefix must be in cell order even on the very first draw, not build order.
 obj.instanceMatrix.array.set(mat);obj.instanceColor.array.set(rgb);
 obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.instanceColor.setUsage(T.DynamicDrawUsage);
 campusBatches.push({obj,mat,rgb,cells:[...cells.values()]})
}
const campusScaleMatrix=new T.Matrix4().makeScale(METRE,HEIGHT_UNIT,METRE);
// The sun also sees the parts of the campus the camera cannot. This second
// layout is swapped in only while the shadow map is drawn, so the extra
// pieces never reach the screen.
function repackBatch(obj,cells,mat,rgb,flag){
 let n=0;
 for(const c of cells){
  if(!c[flag])continue;
  obj.instanceMatrix.array.set(mat.subarray(c.begin*16,c.end*16),n*16);
  obj.instanceColor.array.set(rgb.subarray(c.begin*3,c.end*3),n*3);
  n+=c.end-c.begin
 }
 obj.count=n;
 if(n)for(const attr of [obj.instanceMatrix,obj.instanceColor]){
  attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
 }
}
function shadowLayout(on){
 for(const batch of campusBatches){
  const {obj,cells,mat,rgb}=batch;
  if(!obj.frustumCulled||!obj.castShadow)continue;
  if(on){
   repackBatch(obj,cells,mat,rgb,'near');
   // The camera gets its own layout back as soon as the sun has drawn.
   obj.onAfterShadow=()=>repackBatch(obj,cells,mat,rgb,'enabled')
  }else repackBatch(obj,cells,mat,rgb,'enabled')
 }
}
function fitLandscape(view,all,overview){
 const px=view.position.x/METRE,pz=view.position.z/METRE;
 if(!all){
   view.updateMatrixWorld();
   clipMatrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).multiply(campusScaleMatrix);
   clipPlanes.setFromProjectionMatrix(clipMatrix)
 }
 for(const {obj,cells,mat,rgb} of campusBatches){
  if(!obj.frustumCulled)continue;
  let dirty=false,n=0;
  for(const c of cells){
   if(c.tier){
    const dx=px-clamp(px,c.box.min.x,c.box.max.x),dz=pz-clamp(pz,c.box.min.z,c.box.max.z);
    const range=(c.tier===2?48:102)*(graphic?1:.76)+(c.near?6:0);
    c.near=dx*dx+dz*dz<range*range
   }
   const keep=(overview||c.near)&&(all||clipPlanes.intersectsBox(c.box));
   if(c.enabled!==keep){c.enabled=keep;dirty=true}
   if(!keep)continue;
   if(dirty){
    obj.instanceMatrix.array.set(mat.subarray(c.begin*16,c.end*16),n*16);
    obj.instanceColor.array.set(rgb.subarray(c.begin*3,c.end*3),n*3)
   }
   n+=c.end-c.begin
  }
  if(!dirty)continue;
  obj.count=n;
  if(n)for(const attr of [obj.instanceMatrix,obj.instanceColor]){
   // Include the whole visible prefix in case the previous upload was culled.
   attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
  }
 }
}

// Keep the opaque structure at all distances. Distant small fittings and
// trims are the tail of each static instance buffer, never a second model.
function sortFittings(geo,list){
 const groups=[[],[],[]];
 for(const pair of list){
  const m=pair[0].elements;
  const w=Math.hypot(m[0],m[1],m[2]),h=Math.hypot(m[4],m[5],m[6]),
        d=geo===geoPlane?0:Math.hypot(m[8],m[9],m[10]);
  const span=max(w,h,d),thickness=max(min(w,h),min(w,d),min(h,d));
  const grade=span>3.8||thickness>.215?0:thickness>.078||span>2.2?1:2;
  groups[grade].push(pair)
 }
 let i=0;
 for(const group of groups)for(const pair of group)list[i++]=pair;
 return [i,groups[0].length+groups[1].length,groups[0].length]
}
function dressBuildings(camera,full){
 let changed=false;
 for(const b of sites){
  const g=b.shell;if(!g)continue;
  g.visible=true;
  const [x,z,w,d]=b.extent??=footprint(b);
  const dx=max(0,abs(camera.position.x-x)-w*.5),dz=max(0,abs(camera.position.z-z)-d*.5);
  const distance=Math.hypot(dx,dz),old=g.userData.detail??0;
  const near=(graphic?48:34)+(old===0?4:0),far=(graphic?100:77)+(old<2?7:0);
  const level=full?0:distance>far?2:distance>near?1:0;
  if(g.userData.detail===level)continue;
  g.userData.detail=level;changed=true;
  for(const o of g.children)if(o.userData.parts){
   o.count=o.userData.parts[level];o.visible=o.count>0
  }
 }
 // The shadow map is only redrawn on demand. When a facade drops its small
 // fittings the baked shadow would keep the old wall, so refresh it now.
 if(changed&&typeof renderer!=='undefined')renderer.shadowMap.needsUpdate=true
}

function flush(){
 for(const {geo,mat,cast,list} of queue.values()){
  const obj=new T.InstancedMesh(geo,mat,list.length);
  if(target.userData.facade)obj.userData.parts=sortFittings(geo,list);
  list.forEach(([matrix,tint],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,col.set(tint))});
  obj.receiveShadow=true;obj.castShadow=cast;obj.computeBoundingSphere();target.add(obj);
  if(target===scene&&list.length>96)registerLandscape(obj,list)
 }
 queue.clear()
}
function box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){unit(geoBox,x,y,z,w,h,d,c,ry,rx,rz)}
function post(x,y,z,r,h,c,ry=0,rx=0,rz=0){unit(geoPost,x,y,z,r,h,r,c,ry,rx,rz)}
function ball(x,y,z,w,h,d,c,rot=0,smooth=false){unit(smooth?geoRound:geoBall,x,y,z,w,h,d,c,rot)}
function block(x,z,w,d){blocks.push([x+ox-w/2,z+oz-d/2,x+ox+w/2,z+oz+d/2])}
function texture(w,h,fn,repX=1,repZ=1){
 const cn=document.createElement('canvas');cn.width=w;cn.height=h;fn(cn.getContext('2d'),w,h);
 const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repX,repZ);map.anisotropy=4;return map
}
function flat(x,y,z,w,d,c,material=whiteMat,rot=0){unit(geoPlane,x,y,z,w,d,1,c,rot,-PI/2,0,material,false)}
function sign(text,x,y,z,w,h,bg='#12455b',fg='#fff',rot=0,font='Microsoft YaHei'){
 const key=[text,bg,fg,font,Math.round(w/h*10)].join('~');
 if(!mats.has(key)){
 const map=texture(min(1536,Math.ceil(w/h*128)),128,(ctx,W,H)=>{
 if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
 ctx.font='bold 86px "'+font+'","Microsoft YaHei",sans-serif';ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
 if(!bg){ctx.shadowColor='#422914aa';ctx.shadowBlur=5;ctx.shadowOffsetY=3}
 ctx.fillText(text,W/2,H*.51,W*.92)
 });
 mats.set(key,new T.MeshBasicMaterial({map,alphaTest:.39,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2}))
 }
 unit(geoPlane,x,y,z,w,h,1,0xffffff,rot,0,0,mats.get(key),false)
}
const darken=new T.MeshBasicMaterial({map:texture(96,96,ctx=>{let g=ctx.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#041633a1');g.addColorStop(.55,'#0c203555');g.addColorStop(1,'#0c203500');ctx.fillStyle=g;ctx.fillRect(0,0,96,96)}),transparent:true,depthWrite:false,opacity:.7,polygonOffset:true,polygonOffsetFactor:-1});
function contact(x,z,w,d,y=.051){flat(x,y,z,w,d,0xffffff,darken)}
const luminous=new T.MeshBasicMaterial({color:0xfff8d9});
function lightbar(x,y,z,w,h,d){unit(geoBox,x,y,z,w,h,d,0xffffff,0,0,0,luminous,false)}
function tileMat(w,d,grass=false){
 const key=[w,d,grass].join('|');if(mats.has(key))return mats.get(key);
 const base=grass?'grassTex':'paveTex';if(!mats.has(base))mats.set(base,texture(512,512,(c,W)=>{
 c.fillStyle=grass?'#92bf67':'#dedcd1';c.fillRect(0,0,W,W);
 if(!grass){for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
 const x=j*128+(i%2)*64,y=i*64;c.fillStyle='#a9a8a2';c.fillRect(x,y,128,64);c.fillStyle=choose(['#e5e2d9','#deded5','#dbdcd6','#e5e3d9','#e6e5dd','#d4d6d0']);c.fillRect(x+1.4,y+1.4,126.6,62.6);c.fillStyle='#fff5';c.fillRect(x+2,y+2,125,1.5)
 }}
 for(let i=0;i<68000;i++){c.fillStyle=grass?choose(['#695f2618','#feff9c21','#286c3e27','#40552d17']):choose(['#2224240d','#4f43360d','#ffffff1c']);c.fillRect(rand()*512,rand()*512,grass?3:1.5,grass?5:1.5)}
 }));
 const map=mats.get(base).clone(),sc=grass?9:4.8;map.repeat.set(w/sc,d/sc);map.needsUpdate=true;
 const mat=new T.MeshLambertMaterial({map});mats.set(key,mat);return mat
}
function paved(x,z,w,d,y=.016,c=0xffffff){flat(x,y,z,w,d,c,tileMat(w,d))}
function glass(){
 const map=texture(384,192,(c,W,H)=>{
 let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#30769a');g.addColorStop(.68,'#a3d3dd');g.addColorStop(1,'#54808e');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='#ffffff22';c.beginPath();c.moveTo(50,0);c.lineTo(140,0);c.lineTo(63,192);c.lineTo(-27,192);c.fill();
 for(let x=0;x<384;x+=96){c.fillStyle='#234457';c.fillRect(x,0,6,H);c.fillStyle='#c6e2e5';c.fillRect(x+4,0,2,H)}c.fillStyle='#24465c';c.fillRect(0,47,W,5)
 });return new T.MeshLambertMaterial({map,side:T.FrontSide})
}
const glazed=glass();
