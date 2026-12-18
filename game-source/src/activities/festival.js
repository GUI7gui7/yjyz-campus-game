// 3D memories. Only the scene in view allocates a crowd and particle buffers.
const festival=(()=>{
 const trophy=getItem('specialEvents2',{}),bar=document.createElement('div');
 bar.id='memoryBar';bar.hidden=true;document.body.appendChild(bar);
 let state='',at=0,stage=null,block,view=0,flash=null,shouts=0,last=0;
 let papers=[],paperMesh,burstMesh,sparks=[],turn=0,checkDay=-1;
 const random=(lo,hi)=>lo+Math.random()*(hi-lo);
 const crowdX=[-19.48,-18.6,-16.71,-15.67,-14.78,-13.95,-13.09,-10.97,-10.13,-8.8,-7.37,-5.37,-4.18,-2.27,-1.35,1.57,2.44,4.07,5.29,7.21,8.03,9.07,10.48,11.35,13.19,14.69,15.45,16.32,17.12,18.99,19.79];
 function makeCrowd(){
   // Reuse the game's uniform, hair and pose rigs. Batch matching parts across floors.
   let pool=new Map(),students=Array.from({length:7},(_,i)=>makeStudent(i*3));
   for(let f=0;f<block.levels;f++)for(const [j,x] of crowdX.entries()){
     if(j%7===f&&Math.random()<.48)continue;
     let o=students[(j+f*5)%students.length];
     o.position.set(block.x+x+random(-.09,.09),f*H+.03,block.z-random(.72,1.14));
     o.rotation.y=random(-.39,.39);o.userData.pose(0,0,j+f*.25);
     let upper=o.children[0].children[0];
     upper.children[0].rotation.x=state==='sky'?-.28:.05;
     for(const [k,s] of upper.children.slice(1).entries()){
       s.rotation.x=state==='paper'&&(j+k)%3===1?-2.3:random(-.96,-.25);s.children[0].rotation.x=-.56;
     }
     o.updateMatrixWorld(true);
     o.traverse(m=>{if(!m.isMesh)return;let arr=pool.get(m.geometry);if(!arr){arr=[];pool.set(m.geometry,arr);arr.mat=m.material}arr.push(m.matrixWorld.clone())})
   }
   for(let [g,arr] of pool){
     const group=new T.InstancedMesh(g,arr.mat,arr.length);arr.forEach((m,j)=>group.setMatrixAt(j,m));stage.add(group)
   }
 }
 function makePages(){
   const c=document.createElement('canvas');c.width=128;c.height=176;let g=c.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,128,176);g.fillStyle='#455265';g.font='bold 10px sans-serif';g.fillText('高中模拟试卷',32,17);
   for(let r=0;r<17;r++)g.fillRect(9,26+8*r,r%5===4?48:108,1.35);
   g.strokeStyle='#ed5f46';g.lineWidth=2;g.beginPath();g.moveTo(85,53);g.lineTo(91,60);g.lineTo(109,38);g.stroke();
   let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
   const geo=new T.PlaneGeometry(.27,.38,3,5),pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++)pos.setZ(i,.028*cos(pos.getY(i)*16)+pos.getX(i)*pos.getY(i)*1.8);
   geo.computeVertexNormals();paperMesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),650);
   paperMesh.frustumCulled=false;stage.add(paperMesh);throwPages()
 }
 function throwPages(){
   if(state!=='paper')return;
   let t=gameSec-at;
   papers=Array.from({length:650},(_,i)=>({x:choose(crowdX),y:H*(1+i%4)+1.45,t:t+random(0,2.75),a:random(0,TAU),az:random(1.4,4.6),speed:random(.74,1.3),vx:random(-1.35,1.65),vy:random(2.1,5.45)}));
   youth.note('graduate');shout('毕业快乐！');tone(660,.36,0,.038);tone(880,.5,.22,.029)
 }
 const obj=new T.Object3D();
 function updatePages(t){
   let count=0;
   for(let s of papers){
     let u=t-s.t;if(u<0)continue;
     let fall=max(0,u-.65),rise=min(.65,u);
     let sway=sin(s.a+u*3.7*s.speed),y=s.y+s.vy*rise-4.9*rise*rise-1.95*fall*s.speed+.21*sway;
     let x=block.x+s.x+s.vx*u+.57*sway,z=block.z+.32+s.az*(1-Math.exp(-u*1.7))+.65*u+.55*sin(s.a+u*1.33);
     obj.position.set(x,max(.075,y),z);obj.rotation.set(y<.09?-PI/2:u*s.speed*3.3,s.a*.24*cos(u*1.67),s.a+u*1.61);
     obj.updateMatrix();paperMesh.setMatrixAt(count++,obj.matrix)
   }paperMesh.count=count;paperMesh.instanceMatrix.needsUpdate=true
 }
 function makeStars(){
   const g=new T.BufferGeometry();
   for(const a of ['position','color'])g.setAttribute(a,new T.BufferAttribute(new Float32Array(5000*3),3).setUsage(T.DynamicDrawUsage));
   let m=new T.ShaderMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:'varying vec3 v; void main(){v=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(1200./-p.z,3.3,14.);}',
   fragmentShader:'varying vec3 v; void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(v,max(0.,1.-d)*(.7+1.5*pow(max(0.,1.-d),4.)));}'});
   burstMesh=new T.Points(g,m);burstMesh.frustumCulled=false;stage.add(burstMesh);
   flash=new T.PointLight(0xffcea7,0,65);flash.position.set(block.x,17,block.z+14);stage.add(flash);
   sparks=[];turn=0;last=-1;
 }
 function burst(t){
   const base=block.x+(cam.aspect<1?[-3,13,-21,14,-16,19,-9]:[-8,22,-36,12,-46,30,-18])[turn%7],y=reversed(block)?random(92,132):random(38,68),z=reversed(block)?random(158,171):random(100,130),clr=new T.Color([0xffc152,0xff5881,0x52f9ff,0xd399ff,0xff8447,0xa8ffb0,0xffdba0][turn++%7]);
   const circle=turn%4===0;
   for(let j=0;j<160;j++){
     let phi=j*2.399963,h=circle?0:1-2*j/159,r=Math.sqrt(1-h*h),v=j%6===1?random(6,9):random(17,21),a=TAU*j/160;
     sparks.push({x:base,y,z,t,dx:v*(circle?cos(a):cos(phi)*r),dy:v*(circle?sin(a):h),dz:circle?0:v*sin(phi)*r,c:j%5===0?new T.Color(0xfff0c5):clr,life:random(1.25,2.18)})
   }
   flash.color.copy(clr);flash.intensity=3;
   if(sound&&audioCtx){
     const ctx=audioCtx,g=ctx.createGain(),source=ctx.createBufferSource(),buf=ctx.createBuffer(1,~~(ctx.sampleRate*.55),ctx.sampleRate),samples=buf.getChannelData(0);
     for(let i=0;i<samples.length;i++)samples[i]=random(-1,1)*Math.exp(-8*i/samples.length);
     const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=330;
     source.buffer=buf;g.gain.value=.64;source.connect(filter).connect(g).connect(ctx.destination);source.start(ctx.currentTime+.27)
   }
 }
 function showStars(t,dt){
   if(t-last>.61){last=t;burst(t)}
   flash.intensity*=Math.exp(-dt*4.8);
   sparks=sparks.filter(s=>t-s.t<s.life);
   let n=0;const g=burstMesh.geometry,attr=g.attributes;
   for(let p of sparks){
     for(let m=0;m<6;m++){
       let u=t-p.t-.026*m;if(u<0)continue;
       let s=(1-Math.exp(-u*.78))/.78,a=(1-u/p.life)*(1-m/6)*1.64;
       attr.position.setXYZ(n,p.x+s*p.dx,p.y+s*p.dy-4.2*u*u,p.z+s*p.dz);
       attr.color.setXYZ(n++,a*p.c.r,a*p.c.g,a*p.c.b)
     }
   }
   g.setDrawRange(0,n);attr.position.needsUpdate=attr.color.needsUpdate=true
 }
 function stop(){
   if(!state)return;
   for(const o of stage.children)if(o.isInstancedMesh)o.dispose();
   for(const o of [paperMesh,burstMesh])if(o){o.material.map?.dispose();o.material.dispose();o.geometry.dispose()}
   scene.remove(stage);stage=paperMesh=burstMesh=flash=null;state='';sparks=[];papers=[];bar.hidden=true;
   $('hud').hidden=false;resetMotion();move(0);shadowX=999;castLight(P.x,P.z)
 }
 function shout(line){
   if(!state)return;
   let quotes=['喂——楼上的，听得见吗？','小林：听见啦！这里，这里！','阿乐：一、二、三，一起喊！','全班：嗨——！'];
   $('memoryWords').textContent=line||quotes[(shouts++)%4];tone(523,.28,0,.034);tone(659,.3,.17,.027)
 }
 function visit(kind){
   if(state)stop();
   const b=byId[kind==='paper'?'t1':yearProfile().school];
   const when=kind==='paper'?1064:1233,label=kind==='paper'?'毕业撒试卷':'看烟花';
   walkGuide.to(b.id,4,0,b.name+' · 四楼走廊',(time<when?'等到 '+fmt(when)+' · ':'')+label,()=>{
    block=b;start();time=Math.max(time,when);open(kind)
   },{group:label})
 }
 function open(kind){
   state=kind;at=gameSec;stage=new T.Group();scene.add(stage);faceCourt(stage,block);view=kind==='paper'?0:cam.aspect<1.29||reversed(block)?1:2;shouts=0;
   makeCrowd();if(kind==='sky')makeStars();
   trophy[kind]=true;putItem('specialEvents2',trophy);
   $('hud').hidden=true;bar.hidden=false;
   bar.innerHTML='<div id="memoryWords">'+(kind==='paper'?'三、二、一，毕业快乐！':'快看，校外放烟花了！')+'</div><div>'+btn('换视角','festival.angle()')+(kind==='paper'?btn('再撒一次','festival.toss()','go'):btn('打招呼','festival.hi()','go'))+btn(kind==='paper'?'去看烟花':'回到走廊',kind==='paper'?'festival.night()':'festival.stop()')+(kind==='paper'?btn('结束','festival.stop()'):'')+'</div>';
   if(kind==='paper')makePages();

 }
 function tick(dt){
   if(!state){
     if(!started||menu||air||time<1195||time>1325||weatherLabel()==='雨天'||checkDay===day)return;
     checkDay=day;
     if((day+(getItem('weatherWeek',0)||0))%5===3||Math.random()<.08){
       trophy.invite=true;putItem('specialEvents2',trophy);
       toast('同学在走廊喊你看烟花！点「任务」赴约。')
     }
     return
   }
   let t=gameSec-at,x=block.x,z=block.z;
   if(state==='sky'){showStars(t,dt);if(view===0)cam.position.set(x+20,10,z+13.25),cam.lookAt(x,11,z-2);
     else if(view===1)cam.position.set(x+1.65,H*(reversed(block)?4:3)+1.58,z+.33),cam.lookAt(x-2,reversed(block)?75:53,103);
     else cam.position.set(x+19,12.5,z+6),cam.lookAt(x-51,27,z+65)
   }else{
     updatePages(t);
     if(view===0)cam.position.set(x+5,9.1,z+14.5),cam.lookAt(x,9.6,z);
     else if(view===1)cam.position.set(x-5.49,H*3+1.64,z+.88),cam.lookAt(x+14,9,z+2.8);
     else cam.position.set(x-8,17,z+10),cam.lookAt(x+1,6,z);
   }
   if(reversed(block)){
     cam.position.set(2*x-cam.position.x,cam.position.y,2*z-12.6-cam.position.z);
     cam.rotateOnWorldAxis(new T.Vector3(0,1,0),PI)
   }
   sky.position.copy(cam.position)
 }
 function link(){return trophy.sky||trophy.invite||chapterPath.finished()?btn(trophy.sky?'重看烟花':'赴约 · 看烟花','festival.night()','go'):''}
 return {tick,stop,link,get active(){return !!state},night(){if(trophy.invite||trophy.sky||trophy.paper||chapterPath.finished())visit('sky')},graduate(){if(schoolYear===3&&term.part()===3)visit('paper')},angle(){view=(view+1)%3},toss:throwPages,hi(){shout()}}
})();


