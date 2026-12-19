// The ribbon follows the exact route used for the compass. One dynamic mesh,
// updated at HUD frequency, adds no terrain queries to the animation loop.
const campusTrail=(()=>{
 const limit=222,reach=32;
 const geo=new T.BufferGeometry(),vertex=new T.BufferAttribute(new Float32Array(limit*6),3),
  uv=new T.BufferAttribute(new Float32Array(limit*4),2),indices=[];
 for(let i=0;i<2*(limit-1);i+=2)indices.push(i,i+1,i+2,i+1,i+3,i+2);
 geo.setAttribute('position',vertex.setUsage(T.DynamicDrawUsage));
 geo.setAttribute('uv',uv.setUsage(T.DynamicDrawUsage));geo.setIndex(indices);geo.setDrawRange(0,0);
 const pulse={value:0},material=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{pulse},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 v;uniform float pulse;
   void main(){
    float across=abs(v.x),d=v.y;
    float a=clamp(.016+.009*d,.018,.19);
    float core=1.-smoothstep(.08,.08+a,across);
    float halo=pow(1.-across,2.);
    float edge=1.-smoothstep(.13,.21+a,across);
    float shaft=abs(fract((d+.29*across-pulse*.85)/1.72)-.5);
    float arrow=(1.-smoothstep(.033,.062,shaft))*(1.-smoothstep(.64,.76,across));
    float shine=.58+.42*cos(4.1*d-5.3*pulse);
    float glow=max(core,arrow);
    vec3 gold=mix(vec3(.80,.35,.025),vec3(1.,.73,.115),halo);
    vec3 col=mix(gold,vec3(1.,.97,.65),glow*(.68+.32*shine));
    float alpha=max(.83*arrow+core,.45*edge+.58*halo);
    gl_FragColor=vec4(col,min(1.,alpha)*smoothstep(.08,.65,d)*(1.-smoothstep(19.,31.,d)));
   }`
 });
 material.forceSinglePass=true;
 const trail=new T.Mesh(geo,material);
 trail.name='campus-walk-trail';trail.frustumCulled=false;trail.renderOrder=3;scene.add(trail);
 const marker=new T.Group(),gem=new T.OctahedronGeometry(1);
 const crystal=new T.Mesh(gem,new T.MeshBasicMaterial({color:0xffb526,fog:false}));
 crystal.scale.set(.147,.32,.147);marker.add(crystal);
 const outline=new T.LineSegments(new T.EdgesGeometry(gem),new T.LineBasicMaterial({color:0xffffca,fog:false}));
 outline.scale.copy(crystal.scale);marker.add(outline);scene.add(marker);
 let beacon=null,turn=null;
 // Face only the first leg of a newly chosen route. The player always
 // controls translation and can interrupt the brief turn with any input.
 function face(){
  const hint=walkGuide.guidance();turn=null;
  if(!hint||hint.here||!Number.isFinite(hint.angle))return;
  const delta=Math.atan2(sin(hint.angle),cos(hint.angle));
  turn={yaw:P.yaw,pitch:P.pitch,delta,age:0,duration:.28+.17*abs(delta)};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)turn=null
 }
 function steer(dt){
  if(walkGuide.takeFocus())face();
  if(!turn)return;
  if(air||festival.active||listening.active()||pendingX||pendingY||joyId!==null||drag||
     keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight){
   turn=null;return
  }
  const k=min(1,(turn.age+=dt)/turn.duration),smooth=k*k*(3-2*k);
  P.yaw=turn.yaw-turn.delta*smooth;
  P.pitch=turn.pitch+(-.18-turn.pitch)*smooth;
  if(k===1)turn=null
 }
 function surface(x,z){
  const b=activeB;
  if(b===byId.gym&&abs(abs(z+69)-14.9)<1.6&&x>=b.x-17&&x<=b.x-8)
   return H*clamp((b.x-8-x)/9,0,1)+.176;
  if(b&&b!==byId.gym&&inside(b)){
   const u=localX(b,x,z),v=localZ(b,z,x);
   if(abs(abs(u)-19.5)<1.36&&v< -3.2){
    const r=clamp((-v-3.35)/6,0,1),phase=(u-Math.sign(u)*19.5)>0?r/2:1-r/2;
    const level=Math.round(P.y/H-phase);
    return H*clamp(level+phase,0,b.levels-1)+.183
   }
  }
  return H*Math.round(P.y/H)+.112+(P.y<.3?archLift(x,z,true):0)
 }
 // Camera rotation and the animated glow do not change the floor ribbon.
 // Store coordinates, since guidance can reuse waypoints between updates.
 let lastRibbon=null;
 function update(hint){
  if(!hint||hint.here){
   lastRibbon=null;beacon=null;geo.setDrawRange(0,0);return
  }
  const path=hint.path;
  if(lastRibbon&&lastRibbon.x===P.x&&lastRibbon.y===P.y&&lastRibbon.z===P.z&&
     lastRibbon.b===activeB&&lastRibbon.points.length===path.length&&
     path.every(([x,z],i)=>x===lastRibbon.points[i][0]&&z===lastRibbon.points[i][1]))return;
  if(!lastRibbon)lastRibbon={points:[]};
  const points=lastRibbon.points;
  points.length=path.length;
  for(let i=0;i<path.length;i++){
   const p=points[i]||(points[i]=[]);
   p[0]=path[i][0];p[1]=path[i][1]
  }
  lastRibbon.x=P.x;lastRibbon.y=P.y;lastRibbon.z=P.z;lastRibbon.b=activeB;
  beacon=null;geo.setDrawRange(0,0);
  let x=P.x,z=P.z,n=0,d=0,sx=0,sz=0;
  function write(x,z,dx,dz){
   const half=.323,y=surface(x,z);
   vertex.setXYZ(n*2,x+dz*half,y,z-dx*half);vertex.setXYZ(n*2+1,x-dz*half,y,z+dx*half);
   uv.setXY(n*2,-1,d);uv.setXY(n*2+1,1,d);n++
  }
  for(const [ex,ez] of path){
   const len=dist(x,z,ex,ez);if(len<.045)continue;
   const dx=(ex-x)/len,dz=(ez-z)/len;
   if(n){
    const m=Math.hypot(sx+dx,sz+dz);
    if(m>.5){n--;write(x,z,(sx+dx)/m,(sz+dz)/m)}
   }else write(x,z,dx,dz);
   const parts=Math.ceil(len/.23);
   for(let i=1;i<=parts&&d<reach&&n<limit;i++){
    d+=len/parts;write(x+(ex-x)*i/parts,z+(ez-z)*i/parts,dx,dz)
   }
   x=ex;z=ez;sx=dx;sz=dz;
   if(d>=reach||n===limit)break
  }
  if(n<2)return;
  geo.setDrawRange(0,(n-1)*6);vertex.needsUpdate=uv.needsUpdate=true;
  if(d<reach&&d>.72&&n<limit)beacon=[x,surface(x,z)+.82,z]
 }
 function frame(camera){
  const show=!menu&&!air&&!festival.active&&!listening.active()&&camera===cam&&walkGuide.active();
  trail.visible=show&&geo.drawRange.count>0;
  marker.visible=show&&!!beacon;
  pulse.value=gameSec;
  if(marker.visible){
   marker.position.set(beacon[0],beacon[1]+.085*sin(gameSec*3),beacon[2]);
   marker.rotation.y=gameSec*1.2
  }
 }
 return {update,frame,face,steer}
})();
