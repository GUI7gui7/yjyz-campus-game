// Temporary school festival installations leave the normal campus unchanged.
const fair=(()=>{
 let group,enabled=false,actors=[],cast=[],bounds=[],volunteers=[];
 const shades=[0xffb44b,0xf07562,0x54b9b8,0x6259ad,0xffcaa0,0x70b2e6];
 function build(){
  group=new T.Group();scene.add(group);
  const prev={target,queue,blocks,ox,oy,oz};
  target=group;queue=new Map();blocks=bounds;ox=oy=oz=0;
  try{
   function pupil(i,x,z,rot=0){
     const m=makeStudent(i);m.position.set(x,.055,z);m.rotation.y=rot;volunteers.push(m);group.add(m);contact(x,z,1.22,1)
   }
   function balloons(x,z,h,i=0){
    for(let j=0;j<3;j++){
      let dx=(j-1)*.25,dy=h+(.5-.5*abs(j-1));
      box(x+dx*.5,dy/2,z,.014,dy,.014,0xfffdf7,0,0,-dx/dy);
      ball(x+dx,dy,z,.223,.295,.22,shades[(i+j)%6],0,true)
    }
   }
   function arch(x,z,w,h,txt,ink,fill){
    for(let side of [-1,1]){
     const xx=x+side*w/2;
     box(xx,h/2,z,.23,h,.28,ink);box(xx,.23,z,.52,.45,.56,fill);block(xx,z,.44,.45);
     for(let j=0;j<5;j++)box(xx,1.15+j*.45,z,.245,.08,.295,fill);
     balloons(xx+.28*side,z+.1,h,iColor(side))
    }
    box(x,h-.07,z,w+.49,.84,.27,ink);box(x,h-.50,z,w+.49,.076,.29,fill);
    sign(txt,x,h-.036,z+.144,w-.32,.63,null,'#fff9de');
    function iColor(s){return s>0?1:4}
   }
   arch(0,22.45,7.62,4.4,'阳 江 一 中   ·   校 庆 游 园 会',0xbc493c,0xffc766);
   for(let i=-11;i<=11;i++){
    const a=abs(i)/11,x=i*1.08,y=3.46+.28*a+.51*cos(i*.62);
    box(x,y,22.7,1.11,.017,.022,0x735d4a,0,0,-.286*sin(i*.62));
    unit(geoPost,x,y-.136,22.7,.012,.34,.016,0xfff7e7);
    box(x,y-.184,22.71,.24,.255,.035,shades[(i+12)%6],0,0,PI/4)
   }
   for(let k=0;k<2;k++){
    const x=-10.72+4.56*k,z=21.6,c=k?0x3a938c:0xee784c;
    for(let s of [-1,1])for(let a of [-1,1])post(x+1.8*s,1.24,z+a,.044,2.46,0xe8c080);
    for(let j=0;j<11;j++){
      const color=j%2?0xffedc1:c;
      box(x+(j-5)*.38,2.72,z,.38,.083,2.59,color,0,.21);
      box(x+(j-5)*.38,2.36,z+1.225,.38,.205,.065,color)
    }
    box(x,1.36,z-1.07,3.6,2.4,.082,0xfff0c7);
    box(x,.49,z+.93,3.75,.9,.94,c);box(x,.957,z+.93,3.84,.096,1.07,0xf8c587);
    sign(k?'爱心义卖  ·  手作小铺':'小食铺  ·  甜蜜一夏',x,.525,z+1.409,3.41,.56,null,'#fff8dc');
    sign(k?'书签、手绳和四季小册':'今天的小确幸',x,2.02,z-1,3.3,.33,null,'#773445');
    pupil(21+k,x+.3,z-.14);
    for(let j=0;j<5;j++){
      let bx=x-1.36+j*.687;
      if(k){for(let m=0;m<j%3+2;m++)box(bx,1.04+m*.075,z+.86,.49,.071,.62,shades[(j+m)%6],m*.091)}
      else{post(bx,1.18,z+.89,.15,.33,shades[j]);post(bx,1.35,z+.89,.151,.032,0xfffae1);post(bx+.05,1.46,z+.89,.012,.23,0xfc6d4a)}
    }
    balloons(x-1.78,z+.99,2.05,2+k);contact(x,z,4.74,3);block(x,z,4,3.07)
   }
   const x=8.7,z=22.4;
   box(x,.15,z,7.5,.24,2.88,0x215069);box(x,.29,z,7.45,.048,2.83,0xffe5b2);
   box(x,1.84,z-1.23,7.35,3.35,.18,0x284965);
   for(let i=0;i<18;i++){
    const height=.16+1.76*(.5+.5*sin(i*2.3));
    box(x-3.408+i*.4,.29+height/2,z-1.103,.385,height,.08,shades[i%6]);
    box(x-3.39+i*.4,2.33+sin(i)*.245,z-1,.084,.084,.04,0xffc863,0,0,PI/4)
   }
   sign('动 漫 社   ✦   校 园 漫 游 记',x,3.05,z-1.12,6.38,.62,null,'#fff4bf');
   for(const s of [-1,1])balloons(x+3.47*s,z+.64,2.72,s>0?3:0);
   for(let j=0;j<3;j++){
    const m=makeCosplayer(j);m.position.set(x+(j-1)*2.07,.315,z+.156);m.rotation.y=(1-j)*.095;
    actors.push(m);cast.push(m);group.add(m);contact(m.position.x,m.position.z,1.21,.83,.33)
   }
   block(x,z,7.54,2.9);
   pupil(3,-9.45,24.7,-2.8);pupil(14,-8.2,24.45,-2.13);pupil(28,4.95,25.7,2.45);
   flush()
  }finally{({target,queue,blocks,ox,oy,oz}=prev)}
 }
 function prepare(team=0){
   if(!group)build();
   // A player can accept the invitation from the exact spot where a stall
   // will appear. Wait for a clear footprint before enabling its collisions.
   if(!enabled&&hit(bounds,P.x,P.z,.32)){group.visible=false;return false}
   if(team&&cast.length===3)for(let j=0;j<3;j++){
     const m=makeCosplayer(j+3);m.position.copy(cast[j].position);m.rotation.copy(cast[j].rotation);cast.push(m);group.add(m)
   }
   actors=cast.slice(team*3,team*3+3);
   cast.forEach(m=>m.visible=actors.includes(m));
   if(!enabled)renderer.shadowMap.needsUpdate=true;
   enabled=group.visible=true;
   return true
 }
 // Only the photographer moves. Leave both the player's feet and heading
 // untouched, even when changing costume groups or retaking a picture.
 function portrait(){
   const camera=cam.clone();
   const hidden=[heroModel,guideTeacher,...walkers.map(w=>w.mesh)].filter(m=>m?.visible);
   camera.position.set(8.7,1.59,22.56+Math.max(3.72,3.86/camera.aspect));
   camera.rotation.set(-.025,0,0);
   const before=sky.position.clone();
   try{
    hidden.forEach(m=>m.visible=false);
    sky.position.copy(camera.position);
    drawCampus(camera)
   }finally{
    sky.position.copy(before);
    hidden.forEach(m=>m.visible=true)
   }
 }
 function tick(){if(!enabled)return;
   if(dist(P.x,P.z,0,22)>38||P.y>1){
     enabled=group.visible=false;renderer.shadowMap.needsUpdate=true;return
   }
   group.visible=!air;
   for(let i=0;i<actors.length;i++)actors[i].userData.pose(i+.86*gameSec,0,gameSec);
   for(let a of volunteers)a.userData.pose(0,0,gameSec)
 }
 const near=()=>enabled&&Math.abs(P.x)<14&&P.z>19&&P.z<32;
 return {tick,portrait,cast(team){if(prepare(team))tick()},prepare:()=>!enabled&&prepare(),wall:(x,z)=>enabled&&hit(bounds,x,z,.235),near}
})();
