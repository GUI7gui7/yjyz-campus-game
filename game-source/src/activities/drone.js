// 无人机航拍：驾驶无人机在校园上空自由飞行，按构图、距离、机位和光线为每张照片评分。
// 照片从当前视角真实渲染并存进本机相册，集齐航拍章可获得称号和奖励。
const droneFly=(()=>{
 const LS='droneAlbum-v1';
 // 每个取景点给出拍摄主体、推荐机位、可接受的高度与距离区间（均为设计单位）。
 const spots=[
  {id:'libLake',name:'临湖图书馆圆楼',hint:'越过湖面压低机位，把圆弧立面和湖水一起收进画面。',at:[-5.85,8,-119],stand:[-14,-82],min:26,max:84,alt:22,tint:'#c7a37f'},
  {id:'food',name:'第一饭堂',hint:'从北侧压低机位，屋顶和门前空地要一起进画面。',at:[-108.7,4,-110],stand:[-100,-72],min:30,max:72,alt:12,tint:'#b9743f'},
  {id:'track',name:'大田径场',hint:'拉高机位俯瞰整圈跑道，别把看台切掉。',at:[-172,1,14],stand:[-118,16],min:28,max:92,alt:30,tint:'#5c7f42'},
  {id:'swan',name:'天鹅池喷泉',hint:'贴近水面，让水柱和三只白鸟一起入镜。',at:[40.7,2.4,-72.8],stand:[46,-58],min:11,max:40,alt:13,tint:'#3f7f92'},
  {id:'zhuangyuan',name:'状元廊白拱',hint:'从南侧压低机头，把白色大拱拍完整。',at:[73,3.6,-47.68],stand:[73,-66],min:14,max:44,alt:8,tint:'#5d7285'},
  {id:'torch',name:'火炬手雕像',hint:'绕到雕像正面，让火炬举向天空。',at:[58.3,3.4,-115.2],stand:[51,-101],min:10,max:38,alt:15,tint:'#a4653f'}
 ];
 const shots={};
 for(const s of spots){
  const q=getItem(LS+'-'+s.id,null);
  if(q&&typeof q.src==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(q.src))shots[s.id]=q
 }
 const taken=()=>spots.filter(s=>shots[s.id]).length;
 const badge=()=>{const n=taken();return n===spots.length?'校园航拍师':n>=4?'云端摄影师':n>=1?'初次升空':'等待起飞'};
 const css=`<style>
 #droneHud{position:fixed;inset:0;z-index:6;pointer-events:none;color:#eaf7ff;font-family:inherit}
 #droneHud .dTop{position:absolute;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:15px;align-items:center;background:#0c2a3ee6;border:1px solid #ffffff30;border-radius:16px;padding:9px 17px;backdrop-filter:blur(9px);font-size:13px;font-weight:700;white-space:nowrap;box-shadow:0 6px 20px #061c2a55}
 #droneHud .dBat{width:104px;height:7px;border-radius:4px;background:#ffffff2e;overflow:hidden}
 #droneHud .dBat i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#57dfa6,#a6e268);transition:width .25s}
 #droneHud .dBat.low i{background:linear-gradient(90deg,#ffbe55,#ff7a5c)}
 #droneHud .dHint{position:absolute;left:50%;top:max(74px,calc(env(safe-area-inset-top) + 60px));transform:translateX(-50%);background:#0c2a3edb;border:1px solid #ffffff26;border-radius:13px;padding:7px 15px;font-size:13px;font-weight:600;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
 #droneHud .dArrow{position:absolute;left:50%;top:max(120px,calc(env(safe-area-inset-top) + 106px));transform:translateX(-50%);display:flex;align-items:center;gap:9px;background:#0c2a3edb;border-radius:12px;padding:6px 13px;font-size:13px;font-weight:700;white-space:nowrap}
 #droneHud .dArrow svg{transition:transform .1s}
 #droneMark{position:absolute;transform:translate(-50%,-50%);border:2px solid #ffd77f;border-radius:9px;background:#08202f5c;padding:3px 9px;font-size:12px;font-weight:800;white-space:nowrap;box-shadow:0 0 0 1px #06202f88,0 0 16px #ffd77f40;text-align:center}
 #droneMark small{display:block;font-weight:600;font-size:11px;color:#ffe9b8;opacity:.92}
 #droneHud .dFoot{position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:#0c2a3ed9;border:1px solid #ffffff26;border-radius:16px;padding:9px 15px;font-size:12.5px;white-space:nowrap}
 body.inFlight #aiFab,.touchGame #droneHud .dFoot{display:none}
 @keyframes hideFlightKeys{to{opacity:0;visibility:hidden}}
 #droneHud .dFoot{animation:hideFlightKeys .4s 4s forwards}
 #droneHud .dFoot kbd{margin-right:5px}
 #droneHud .dAct{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px;pointer-events:auto}
 #droneHud .dAct button{border-radius:16px;padding:12px 17px;font-weight:800;font-size:15px;background:#0c2a3ee6;color:#eaf7ff;border:1px solid #ffffff33;box-shadow:0 5px 16px #061c2a55}
 #droneHud .dAct button.snap{background:#ffb94b;color:#41291e;border:none;box-shadow:0 5px #b86a1b}
 #droneHud .dAct button.snap:active{transform:translateY(3px);box-shadow:0 2px #b86a1b}
 #droneHud .dPad{position:absolute;left:max(16px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:repeat(3,54px);gap:4px;pointer-events:auto}
 #droneHud .dPad button,#droneHud .dLift button{background:#0c2a3ecc;color:#eaf7ff;border:1px solid #ffffff2e;border-radius:12px;font-weight:800;font-size:14px;touch-action:none}
 #droneHud .dPad button:active,#droneHud .dLift button:active{background:#1d5570}
 #droneHud .dLift{position:absolute;left:max(16px,env(safe-area-inset-left));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 172px);display:flex;flex-direction:column;gap:6px;pointer-events:auto}
 #droneHud .dLift button{width:54px;height:44px}
 #droneCard{position:fixed;inset:0;z-index:9;display:grid;place-items:center;background:#08202f9e;backdrop-filter:blur(4px);padding:16px}
 #droneCard .dBox{width:min(520px,94vw);background:#f7faf6;border:1px solid #dfeae4;border-radius:20px;overflow:hidden;box-shadow:0 22px 70px #04192b66}
 #droneCard img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#0b2735}
 #droneCard .dBody{padding:15px 19px 17px;color:#173f46}
 #droneCard .dGrade{font-size:40px;font-weight:900;line-height:1;letter-spacing:1px}
 #droneCard .dRows{display:grid;gap:6px;margin:12px 0 4px;font-size:13.5px}
 #droneCard .dRows span{display:flex;justify-content:space-between;gap:10px}
 #droneCard .dRows b{font-variant-numeric:tabular-nums}
 #droneCard .dTip{margin-top:10px;font-size:13px;color:#4b6a6d}
 .snapGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}
 .snapCard{background:white;border:1px solid #cedfda;box-shadow:0 3px 9px #123c4610;padding:7px;border-radius:13px;min-width:0;text-align:left}
 .snapThumb{aspect-ratio:1.6;position:relative;display:grid;place-items:center;overflow:hidden;border-radius:9px;color:white;background:linear-gradient(135deg,#ffffff20,#18303426),var(--tint)}
 .snapThumb img{width:100%;height:100%;object-fit:cover;position:absolute}.snapThumb svg{width:37%;height:auto}
 .snapThumb i{font-size:12px;font-style:normal;padding:1px 6px;background:#163649bd;position:absolute;top:5px;left:5px;border-radius:6px}
 .snapCard b,.snapCard small{display:block;margin:6px 3px 0}.snapCard small{color:#436272;margin-top:2px;line-height:1.47}
 .snapBadge{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:13px;background:#ffefcd;padding:8px 13px;border-radius:10px;color:#704419}
 .snapBadge small{font-size:12px}.snapBar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:11px}
 .snapView{position:relative;width:min(100%,85vh);margin:auto;border-radius:12px;overflow:hidden;background:#122e3b}
 .snapView img{width:100%;aspect-ratio:1.6;display:block}
 .snapBar a{display:inline-block;text-decoration:none}.snapBar .go{margin-left:auto}
 .snapNote{color:#235b5c;font-size:13px;margin-top:8px}
 @media(pointer:fine){#droneHud .dPad,#droneHud .dLift{display:none}}
 @media(max-width:700px){#droneHud .dFoot{display:none}#droneHud .dTop{font-size:12px;gap:10px;padding:7px 12px}#droneHud .dBat{width:78px}#droneHud .dHint{font-size:11.5px;padding:6px 11px}}
 @media(max-width:600px){.snapGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.snapCard{padding:5px}}
 </style>`;

 let ui=null,touch={f:0,s:0,u:0},battery=100,lowWarned=false,flying=false,hudAge=0,freshShot=false;
 const clamp=(v,a,b)=>max(a,min(v,b));
 // 投影相机：与 drawCampus 使用同一套米制变换，保证取景框和成片完全一致。
 const droneView=new T.PerspectiveCamera(67,1,.1,1400);
 const scaleVec=new T.Vector3(METRE,HEIGHT_UNIT,METRE);
 function syncView(){
  droneView.copy(cam,false);
  droneView.position.multiply(scaleVec);
  droneView.rotation.order='YXZ';
  droneView.rotation.x=Math.atan2(sin(cam.rotation.x)*HEIGHT_UNIT,cos(cam.rotation.x)*METRE);
  droneView.fov=cam.fov;droneView.aspect=cam.aspect;droneView.near=cam.near;droneView.far=cam.far*METRE;
  droneView.updateProjectionMatrix();
  droneView.updateMatrixWorld(true)
 }

 function buildUI(){
  if(ui)return;
  ui=document.createElement('div');ui.id='droneHud';
  ui.innerHTML=css+'<div class="dTop"><span>⛬ 电量</span><span class="dBat" id="dBat"><i></i></span><span id="dAlt">高度 0 米</span><span id="dCount">0 / '+spots.length+' 枚</span></div>'+
   '<div class="dHint" id="dHint">对准取景点，点拍照</div>'+
   '<div class="dArrow" id="dArrow" hidden><svg width="17" height="17" viewBox="0 0 24 24" id="dArrowIcon"><path d="M12 3l7 17-7-4-7 4z" fill="currentColor"/></svg><span id="dArrowText"></span></div>'+
   '<div id="droneMark" hidden></div>'+
   '<div class="dFoot"><span><kbd>W A S D</kbd>飞行</span><span><kbd>空格 / Shift</kbd>升降</span><span><kbd>方向键</kbd>转向</span><span><kbd>C</kbd>拍照</span><span><kbd>Esc</kbd>降落</span></div>'+
   '<div class="dLift"><button data-axis="u" data-dir="1">升</button><button data-axis="u" data-dir="-1">降</button></div>'+
   '<div class="dPad"><button data-axis="f" data-dir="1" style="grid-area:1/2">前</button><button data-axis="s" data-dir="-1" style="grid-area:2/1">左</button><button data-axis="s" data-dir="1" style="grid-area:2/3">右</button><button data-axis="f" data-dir="-1" style="grid-area:3/2">后</button></div>'+
   '<div class="dAct"><button class="snap" id="dSnap">拍照</button><button id="dLand">降落</button></div>';
  document.body.appendChild(ui);
  $('dSnap').onclick=()=>shoot();
  $('dLand').onclick=()=>land();
  for(const b of ui.querySelectorAll('[data-axis]')){
   const axis=b.dataset.axis;
   const on=e=>{e.preventDefault();touch[axis]=+b.dataset.dir;b.setPointerCapture?.(e.pointerId)};
   const off=()=>{touch[axis]=0};
   b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);
   b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)
  }
 }
 function removeUI(){ui?.remove();ui=null;touch={f:0,s:0,u:0}}

 // ---- 飞行 ----
 function takeoff(){
  if(flying)return;
  closeMenu();if(document.pointerLockElement)document.exitPointerLock();
  start();
  air={drone:true,x:P.x,z:P.z,y:22,yaw:P.yaw,pitch:-.5,bat:100};
  Object.assign(sun.shadow.camera,{left:-204,right:204,top:204,bottom:-204,near:1,far:610});
  sun.shadow.camera.updateProjectionMatrix();
  sun.position.set(142,228,76);sun.target.position.set(0,0,-41);
  renderer.shadowMap.needsUpdate=true;cam.near=2;cam.updateProjectionMatrix();
  scene.fog.density=.0011;
  resize();$('hud').hidden=true;$('birdbar').hidden=true;
  buildUI();document.body.classList.add('inFlight');flying=true;battery=100;lowWarned=false;hudAge=1;
  toast('无人机已起飞 · 拖动画面或方向键转向，C 键拍照，Esc 降落')
 }
 function land(){
  if(!flying)return;
  flying=false;document.body.classList.remove('inFlight');removeUI();droneLocked=false;
  exitAir();
  toast('已降落 · 本次拍摄 '+taken()+' 枚航拍章')
 }
 function aim(x,y,s){
  if(!flying||!air)return;
  air.yaw-=x*s;
  air.pitch=clamp(air.pitch-y*s,-1.24,.9)
 }
 function zoom(delta){
  if(!flying||!air)return;
  air.y=clamp(air.y-delta*.06,6,60)
 }
 // 把无人机的位置和姿态写进主相机，画面与取景框始终一致。
 function applyCamera(){
  const a=air;
  cam.position.set(a.x,a.y,a.z);cam.rotation.set(a.pitch,a.yaw,0);sky.position.copy(cam.position)
 }
 function tick(dt){
  if(!flying||!air)return;
  const a=air;
  a.yaw-=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.5;
  a.pitch=clamp(a.pitch+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*dt*1.05,-1.24,.9);
  const front=(keys.KeyW?1:0)-(keys.KeyS?1:0)+touch.f;
  const side=(keys.KeyD?1:0)-(keys.KeyA?1:0)+touch.s;
  const up=((keys.Space?1:0)-(keys.ShiftLeft||keys.ShiftRight?1:0))+touch.u;
  const len=Math.hypot(front,side)||1;
  const sp=26*dt;
  a.x+=(-Math.sin(a.yaw)*front+Math.cos(a.yaw)*side)/len*sp;
  a.z+=(-Math.cos(a.yaw)*front-Math.sin(a.yaw)*side)/len*sp;
  a.y=clamp(a.y+up*16*dt,6,60);
  a.x=clamp(a.x,-232,232);a.z=clamp(a.z,-306,124);
  applyCamera();
  syncView();
  battery-=dt*.42;  if(battery<=0){battery=0;toast('电量耗尽，无人机自动降落');land();return}
  if(battery<20&&!lowWarned){lowWarned=true;toast('电量不足 20%，尽快降落')}
  if(battery>26)lowWarned=false;
  hudAge+=dt;if(hudAge>.1){hudAge=0;updateHUD()}
 }
 function updateHUD(){
  if(!ui)return;
  const a=air;
  $('dBat').firstElementChild.style.width=max(0,battery)+'%';
  $('dBat').classList.toggle('low',battery<20);
  $('dAlt').textContent='高度 '+Math.round(a.y*HEIGHT_UNIT)+' 米';
  $('dCount').textContent=taken()+' / '+spots.length+' 枚';
  // 找出最值得对准的取景点
  let best=null,bestScore=-1;
  for(const s of spots){
   const uv=project(s.at);
   if(!uv)continue;
   const e=evaluate(s,uv);
   if(!e.inFrame)continue;
   if(e.total>bestScore){bestScore=e.total;best={s,uv,e}}
  }
  const mark=$('droneMark'),arrow=$('dArrow');
  if(best){
   mark.hidden=false;
   mark.style.left=(best.uv.x*.5+.5)*100+'%';
   mark.style.top='clamp(135px,'+((-best.uv.y*.5+.5)*100)+'%,calc(100% - 28px))';
   mark.innerHTML=best.s.name+'<small>'+gradeOf(best.e.total).label+' '+best.e.total+' 分</small>';
   $('dHint').textContent=best.e.tip;
   arrow.hidden=true
  }else{
   mark.hidden=true;
   $('dHint').textContent='对准取景点，点拍照';
   // 指示最近的未拍取景点方向
   let near=null,nd=1e9;
   for(const s of spots){
    if(shots[s.id])continue;
    const d=Math.hypot(s.at[0]-a.x,s.at[2]-a.z);
    if(d<nd){nd=d;near=s}
   }
   if(near){
    const dx=near.at[0]-a.x,dz=near.at[2]-a.z;
    const f={x:-Math.sin(a.yaw),z:-Math.cos(a.yaw)},r={x:Math.cos(a.yaw),z:-Math.sin(a.yaw)};
    const ang=Math.atan2(dx*r.x+dz*r.z,dx*f.x+dz*f.z);
    arrow.hidden=false;
    $('dArrowIcon').style.transform='rotate('+(ang*180/PI)+'deg)';
    $('dArrowText').textContent=near.name+' · '+Math.round(nd*METRE)+' 米'
   }else arrow.hidden=true
  }
 }
 // ---- 拍摄 ----
 function project(at){
  const v=new T.Vector3(at[0],at[1],at[2]).applyMatrix4(campusScaleMatrix).project(droneView);
  if(v.z<-1||v.z>1)return null;
  return v
 }
 function lightScore(){
  const label=weatherLabel();
  if(label==='雨天')return 4;
  if(label==='晚霞')return 15;
  if(time>=960&&time<=1140)return 14;
  if(time>=380&&time<=470)return 12;
  if(time>=1140||time<380)return 6;
  return 11
 }
 function evaluate(spot,uv){
  const a=air;
  const d=Math.hypot(spot.at[0]-a.x,spot.at[2]-a.z);
  const off=Math.hypot(uv.x,uv.y);
  const frame=clamp(1-off/.9,0,1);
  let dscore=1;
  if(d<spot.min)dscore=clamp(1-(spot.min-d)/(spot.min*.9),0,1);
  else if(d>spot.max)dscore=clamp(1-(d-spot.max)/(spot.max*.8),0,1);
  const hspan=spot.alt*.45;
  const hscore=clamp(1-abs(a.y-spot.alt)/hspan,0,1);
  const lscore=lightScore()/15;
  const total=Math.round(frame*40+dscore*30+hscore*15+lscore*15);
  const inFrame=Math.abs(uv.x)<.94&&Math.abs(uv.y)<.9;
  // 给出最需要改进的一项，让玩家知道该往哪飞。
  let tip=spot.hint;
  const weak=[[frame,'把主体挪到画面正中'],[dscore,d>spot.max?'再飞近一点':'往后拉开一点'],[hscore,'调整飞行高度'],[lscore,'换个时段再来']];
  let worst=1;
  for(const [v] of weak)if(v<worst)worst=v;
  if(worst<.62){
   for(const [v,text] of weak)if(v===worst){tip=text;break}
  }
  return {frame,dscore,hscore,lscore,total,inFrame,d,off,tip}
 }
 function gradeOf(total){
  if(total>=88)return {key:'S',label:'S 级 · 绝妙构图',color:'#c2761f'};
  if(total>=74)return {key:'A',label:'A 级 · 精彩一张',color:'#1c7f63'};
  if(total>=58)return {key:'B',label:'B 级 · 记录在案',color:'#2a6f9c'};
  if(total>=40)return {key:'C',label:'C 级 · 还能更好',color:'#6b7280'};
  return {key:'D',label:'D 级 · 构图不佳',color:'#9a4b3c'}
 }
 function grabPhoto(){
  const w=800,h=Math.max(1,Math.round(w/cam.aspect));
  const target=new T.WebGLRenderTarget(w,h,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  target.texture.colorSpace=T.SRGBColorSpace;
  const buf=new Uint8Array(w*h*4);
  const prev=renderer.getRenderTarget(),skyPos=sky.position.clone();
  try{
   sky.position.copy(cam.position);renderer.setRenderTarget(target);
   drawCampus(cam);
   renderer.readRenderTargetPixels(target,0,0,w,h,buf)
  }finally{renderer.setRenderTarget(prev);sky.position.copy(skyPos);target.dispose()}
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d'),img=ctx.createImageData(w,h);
  for(let y=0;y<h;y++)img.data.set(buf.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4);
  ctx.putImageData(img,0,0);
  return c.toDataURL('image/jpeg',.72)
 }
 function shoot(){
  if(!flying||menu)return;
  applyCamera();
  syncView();
  // 先在按下瞬间取景，避免评分和成片对不上
  let best=null,bestScore=-1;
  for(const s of spots){
   const uv=project(s.at);
   if(!uv)continue;
   const e=evaluate(s,uv);
   if(!e.inFrame||e.total<=bestScore)continue;
   bestScore=e.total;best={s,e}
  }
  if(!best){toast('镜头里还没有取景点，转动方向对准后再拍');return}
  const src=grabPhoto();
  const grade=gradeOf(best.e.total);
  const prev=shots[best.s.id];
  const first=!prev;
  const better=!prev||best.e.total>prev.score;
  if(better){
   const photo={src,score:best.e.total,grade:grade.key,when:daynames[day]+' '+fmt(time)};
   shots[best.s.id]=photo;
   putItem(LS+'-'+best.s.id,photo);
   freshShot=true;
   if(first){
    progress.social++;progress.health++;save();
    putItem('droneBadge',badge());
    toast('集章 · '+best.s.name+'（'+grade.key+' 级）　交友 +1 活力 +1');
    if(taken()===spots.length){
     progress.card+=30;save();
     putItem('droneBadge',badge());
     toast('集齐 '+spots.length+' 枚航拍章 · 获得称号「校园航拍师」　校园卡 +30')
    }
   }else toast(best.s.name+' 刷新成绩 · '+grade.key+' 级 '+best.e.total+' 分')
  }else toast(best.s.name+' 已有更好的照片（'+prev.grade+' 级 '+prev.score+' 分）');
  showCard(best.s,best.e,grade,src);
  const award=awardStage('drone');
  if(award)toast(award)
 }
 function showCard(spot,e,grade,src){
  const card=document.createElement('div');card.id='droneCard';
  card.innerHTML='<div class="dBox"><img alt="'+esc(spot.name)+'" src="'+src+'"><div class="dBody">'+
   '<div class="row between"><span class="dGrade" style="color:'+grade.color+'">'+grade.key+'</span><span><b>'+esc(spot.name)+'</b><br><small class="muted">'+esc(spot.hint)+'</small></span></div>'+
   '<div class="dRows"><span>构图 <b>'+Math.round(e.frame*40)+' / 40</b></span><span>距离 <b>'+Math.round(e.dscore*30)+' / 30</b></span><span>机位 <b>'+Math.round(e.hscore*15)+' / 15</b></span><span>光线 <b>'+Math.round(e.lscore*15)+' / 15</b></span><span>总分 <b>'+e.total+'</b></span></div>'+
   '<div class="dTip">'+esc(grade.label)+'　·　航拍章 '+taken()+' / '+spots.length+'　·　'+esc(badge())+'</div>'+
   '<div class="row wrap" style="margin-top:14px;gap:8px">'+btn('继续飞行','droneFly.dismissCard()','go')+btn('查看相册','droneFly.open()')+'</div></div></div>';
  document.body.appendChild(card);
  card.addEventListener('click',e=>{if(e.target===card)dismissCard()})
 }
 function dismissCard(){document.getElementById('droneCard')?.remove()}

 // ---- 相册 ----
 function open(){
  modal('album','校园航拍集','✦ '+badge()+'　'+taken()+' / '+spots.length+' 枚航拍章　·　照片保存在当前浏览器',
   css+'<div class="snapGrid">'+spots.map((s,i)=>{
    const q=shots[s.id];
    const art='<svg viewBox="0 0 72 46" aria-hidden="true"><path stroke-width="2" d="M1 13V1H15M57 1H71V13M71 33V45H57M15 45H1V33"/><path d="M9 35L24 17 38 31 47 24 62 35Z" fill="#ffffff36"/><circle cx="46" cy="13" r="5" fill="#ffdb96" stroke="none"/></svg>';
    return '<button class="snapCard" onclick="droneFly.view('+i+')"><span class="snapThumb" style="--tint:'+s.tint+'">'+
     (q?'<img alt="" src="'+q.src+'">':art)+'<i>'+(q?q.grade+' 级':'未拍')+'</i></span><b>'+esc(s.name)+'</b><small>'+(q?esc(q.when)+' · '+q.score+' 分 ›':esc(s.hint)+' ›')+'</small></button>'
   }).join('')+'</div><div class="snapBar">'+btn('返回任务','journal()')+btn('去飞无人机','droneFly.takeoff()','go')+'<small class="muted">每个机位保留分数最高的一张。</small></div>',false)
 }
 function view(i){
  const s=spots[i],q=shots[s.id];
  if(!q)return open();
  const g=gradeOf(q.score);
  modal('album','航拍 · '+s.name,q.when+'　·　'+g.label,
   css+'<div class="snapBody"><div class="snapView"><img alt="'+esc(s.name)+'" src="'+q.src+'"></div><div class="snapBar">'+
   btn('相册','droneFly.open()')+'<a class="btn" download="阳江一中航拍-'+esc(s.name)+'.jpg" href="'+q.src+'">下载</a>'+
   btn('去飞这个机位','droneFly.flyTo('+i+')','go')+'</div></div><div class="snapNote" style="margin-top:10px">'+esc(s.hint)+'</div>',false)
 }
 // 从相册直接飞到某个机位上空
 function flyTo(i){
  const s=spots[i];
  closeMenu();
  takeoff();
  air.x=s.stand[0];air.z=s.stand[1];air.y=s.alt;
  const dx=s.at[0]-air.x,dz=s.at[2]-air.z;
  air.yaw=Math.atan2(-dx,-dz);
  // 机位刚好把主体放在画面正中，是推荐机位的标准取景。
  air.pitch=-Math.atan2(air.y-s.at[1],Math.hypot(dx,dz));
  applyCamera();syncView();
  toast('已飞往 '+s.name+' 上空')
 }
 return {takeoff,land,aim,zoom,tick,shoot,open,view,flyTo,dismissCard,consumeShot:()=>{const v=freshShot;freshShot=false;return v},summary:()=>taken()+' / '+spots.length+' 枚航拍章',badge,active:()=>flying}
})();
function droneTakeoff(){droneFly.takeoff()}
function droneAlbum(){droneFly.open()}
function droneSummary(){return droneFly.summary()}
