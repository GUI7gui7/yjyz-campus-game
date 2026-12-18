// A meal invitation owns exactly one walking partner. Position is transient,
// so fast travel and restored saves always start on the player's current floor.
const companion=(()=>{
 const models=new Map(),trail=[];
 let actor,key,last,side=1,phase=0,pace=0,rest=0,stuck=0;
 function reset(){
  if(actor)scene.remove(actor);
  actor=key=last=null;trail.length=0;
  phase=pace=rest=stuck=0;side=1
 }
 function outfit(q){
  if(q.name==='大哥')return makeBrother();
  const girl=q.role==='闺蜜',seed=Math.abs(Math.floor(Number(q.seed)||0));
  // Use uniform variants with a fitted school bag, including glasses for 阿源.
  const fixed={'阿源':0,'阿杰':12,'小v':7,'嘉琪':13};
  const body=makeStudent(fixed[q.name]??(seed%8)*4+Number(girl));
  const torso=body.children[0].children[0],head=torso.children[0];
  // Personal accessories use their own material, never recolour a shared NPC.
  const color=(girl?[0xff6586,0xe978ce,0xff7598]:[0x29e8c5,0xffad36,0x48ceff])[seed%3];
  const trim=new T.MeshLambertMaterial({color}),cube=new T.BoxGeometry();
  function accent(parent,x,y,z,w,h,d,angle=0){
   const m=new T.Mesh(cube,trim);
   m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=angle;parent.add(m)
  }
  if(girl){
   for(const s of [-1,1])accent(head,-.093+s*.024,.059,.096,.046,.033,.024,s*.34);
   accent(head,-.093,.059,.098,.021,.023,.031);
   for(const s of [-1,1]){
    accent(torso,s*.054,.248,-.278,.094,.083,.048,s*.28);
    accent(torso,s*.033,.177,-.291,.034,.128,.024,s*.37)
   }
   accent(torso,0,.238,-.303,.048,.052,.031)
  }else{
   const arm=torso.children[1].children[0];
   accent(arm,0,-.205,0,.073,.046,.074);
   for(const s of [-1,1]){
    accent(torso,s*.057,.291,-.261,.139,.046,.041,s*.38);
    accent(torso,s*.048,.18,-.285,.118,.032,.027,s*.38)
   }
  }
  // A matching V-shaped lanyard and card stand out against the uniform.
  for(const s of [-1,1])accent(torso,.042*s,.418,.121,.015,.207,.01,-s*.4);
  accent(torso,0,.289,.121,.065,.082,.012);
  accent(torso,0,.476,-.103,.13,.019,.028);
  return body
 }
 // walkTo handles stairs, gallery cut-outs, desks and outdoor collisions.
 // Its only writes are player coordinates. Restore them before rendering,
 // even if a building rejects one of the intermediate steps.
 function project(from,x,z){
  const px=P.x,py=P.y,pz=P.z,dx=x-from.x,dz=z-from.z;
  const n=max(1,Math.ceil(Math.hypot(dx,dz)/.095));
  const ax=from.x,az=from.z;
  try{
   P.x=ax;P.y=from.y;P.z=az;
   for(let i=1;i<=n;i++)if(!walkTo(ax+dx*i/n,az+dz*i/n))return null;
   return {x,y:P.y,z}
  }finally{P.x=px;P.y=py;P.z=pz}
 }
 function slot(follow){
  const sx=cos(P.yaw),sz=-sin(P.yaw),lead=follow ? .06 : .52+.24*clamp(rest*3,0,1);
  const find=(w,f)=>project(P,P.x+sx*w+sz*f,P.z+sz*w-sx*f);
  for(const [w,f] of [[.56,lead],[.48,.16],[.44,-.21]]){
   for(const s of [side,-side]){
    const q=find(s*w,f);
    if(q){side=s;return q}
   }
  }
  // Narrow doors and stairs are single file. Prefer the strip just walked.
  for(let i=trail.length-1;i>=0;i--){
   const q=trail[i];
   if(dist(q.x,q.z,P.x,P.z)>.62)return q
  }
  return find(0,-.59)||find(0,.64)
 }
 function advance(from,goal,speed){
  const dx=goal.x-from.x,dz=goal.z-from.z,d=Math.hypot(dx,dz);
  const rx=from.x-P.x,rz=from.z-P.z,r=Math.hypot(rx,rz);
  let x=from.x+dx*min(1,speed/max(d,.0001)),z=from.z+dz*min(1,speed/max(d,.0001));
  // Detour tangentially around the player, including sudden 180 degree turns.
  if(dist(x,z,P.x,P.z)<.395&&r>.001){
   const turn=Math.sign(rx*dz-rz*dx)||side,a=Math.atan2(rz,rx)+turn*min(.52,speed/.407);
   x=P.x+.407*cos(a);z=P.z+.407*sin(a)
  }
  const next=project(from,x,z);
  if(next)return next;
  for(let i=0;i<trail.length;i++){
   const q=trail[i],len=dist(from.x,from.z,q.x,q.z);
   if(len<.09||dist(q.x,q.z,P.x,P.z)<.405)continue;
   const s=min(1,speed/len);
   const step=project(from,from.x+(q.x-from.x)*s,from.z+(q.z-from.z)*s);
   if(step&&dist(step.x,step.z,P.x,P.z)>.38)return step
  }
 }
 function tick(dt){
  const q=mealInvites.companion();
  if(!q){if(actor)reset();return}
  if(air||menu||festival.active||listening.active()){if(actor)actor.visible=false;return}
  const id=q.name+'/'+q.role+'/'+q.seed;
  if(key!==id){
   reset();key=id;
   if(!models.has(id))models.set(id,outfit(q));
   actor=models.get(id);actor.name=q.name;actor.userData.companion=q.role;
   scene.add(actor)
  }
  dt=clamp(dt,0,.1);
  const follow=!!heroModel?.visible;
  const travel=last?dist(last.x,last.z,P.x,P.z):0;
  const warp=!last||travel>1.7||abs(last.y-P.y)>1.5;
  if(warp){trail.length=0;last=null;stuck=pace=0;rest=.5}
  rest=travel>.0001?0:rest+dt;
  const tail=trail[trail.length-1];
  if(!tail||dist(tail.x,tail.z,P.x,P.z)>.13){
   trail.push({x:P.x,y:P.y,z:P.z});
   if(trail.length>14)trail.shift()
  }
  // Reuse an unobstructed slot while both players are still. In particular,
  // idle animation should not scan the full outdoor collision list each frame.
  const idle=last&&rest>.34+dt&&P.yaw===last.yaw&&last.follow===follow&&travel===0&&P.y===last.y;
  const goal=idle?last.goal:slot(follow);
  if(!goal){actor.visible=false;last=null;return}
  const from=last?.feet;
  let feet=goal,walked=0;
  if(from&&stuck<.8&&dist(from.x,from.z,P.x,P.z)<3.6){
   const gap=dist(from.x,from.z,goal.x,goal.z);
   const speed=min(2.55*dt,travel+gap*(1-Math.exp(-dt*7.6)));
   feet=gap<.0001?from:advance(from,goal,speed)||from;
   walked=dist(from.x,from.z,feet.x,feet.z);
   stuck=gap>.22&&walked<.001?stuck+dt:0
  }else stuck=0;
  const near=dist(feet.x,feet.z,P.x,P.z);
  actor.visible=near>.32;
  actor.position.set(feet.x,feet.y+.036+(feet.y<.25?archLift(feet.x,feet.z,true):0),feet.z);
  const looking=rest>.25&&walked<.007;
  const angle=looking?Math.atan2(P.x-feet.x,P.z-feet.z):walked>.002?
   Math.atan2(feet.x-from.x,feet.z-from.z):P.yaw+PI;
  const delta=angle-actor.rotation.y;
  actor.rotation.y+=Math.atan2(sin(delta),cos(delta))*(from?1-Math.exp(-dt*10):1);
  phase+=walked*METRE*3.04;
  pace+=(min(1,walked*METRE/max(.001,dt*1.42))-pace)*(1-Math.exp(-dt*12));
  actor.userData.pose(phase,pace,gameSec);
  last={x:P.x,y:P.y,z:P.z,yaw:P.yaw,follow,feet,goal}
 }
 return {tick,reset}
})();
