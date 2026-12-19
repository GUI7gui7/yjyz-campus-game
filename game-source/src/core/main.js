let air=null,droneLocked=false;
function aerialView(){
 closeMenu();if(document.pointerLockElement)document.exitPointerLock();
 air={r:cam.aspect<.88?346:304,a:-.035,el:.817};Object.assign(sun.shadow.camera,{left:-204,right:204,top:204,bottom:-204,near:1,far:610});
 sun.shadow.camera.updateProjectionMatrix();
 sun.position.set(142,228,76);sun.target.position.set(0,0,-41);
 renderer.shadowMap.needsUpdate=true;cam.near=3.5;cam.updateProjectionMatrix();
 resize();$('birdbar').hidden=false;$('hud').hidden=true;scene.fog.density=.00067;
}
function topView(){
 if(!air)return;
 air={top:true,r:Math.min(389,Math.max(377,387/cam.aspect)),el:PI/2-.00001,a:0};$('focusCam').textContent='航拍视角';resize()
}
function referenceView(){
 if(!air)return;
 air=air.focus ? {r:cam.aspect<.88?346:304,a:-.035,el:.817} : {focus:true,r:295,a:.037,el:.648};
 $('focusCam').textContent=air.focus?'全景':'航拍视角';
 resize()
}
function districtAir(name){
 if(!air)aerialView();
 const [x,z,r,a,el]=({library:[-5.85,-119,61,0,1.48],dorm:[-58,-193,157,-.02,1.22],staff:[-135.5,-154.7,67,.018,1.36],west:[-138,-11,158,-.04,1.47],staffWest:[-141,-75,258,0,1.57078],gym:[-120,-95,115,.27,.87],torch:[byId.annex.x,byId.annex.z,54,-1.25,.64],loop:[52,-190,139,.61,1.15]})[name];
 air={x,z,r,a,el,zone:name};$('focusCam').textContent='航拍视角';resize()
}
function zoomAir(delta){if(air)air.r=clamp(air.r+delta,60,391)}
function exitAir(){air=null;$('focusCam').textContent='航拍视角';resize();
 Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:205});
 sun.shadow.camera.updateProjectionMatrix();shadowX=999;castLight(P.x,P.z);cam.near=WALK_NEAR;cam.updateProjectionMatrix();resetMotion();scene.fog.density=.0048;$('hud').hidden=false;$('birdbar').hidden=true}
canvas.addEventListener('wheel',e=>{if(!air)return;if(air.drone)droneFly.zoom(e.deltaY*.14);else zoomAir(e.deltaY*.14)},{passive:true});
function aerialTick(dt){
 if(air.drone){droneFly.tick(dt);return}
 air.a+=dt*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*.69;
 const d=air.r*cos(air.el);
 const x=air.x??-18,z=air.z??(air.focus?-58:air.top?-83:-58);
 cam.position.set(x+d*sin(air.a),air.r*sin(air.el)*(METRE/HEIGHT_UNIT)/(1.4/1.14)+3,z+d*cos(air.a));
 cam.lookAt(x,4,z);sky.position.copy(cam.position)
}
let drag=null,joyId=null,last=performance.now(),hudAge=1;
// Keep the camera, WebGL buffer and controls in the same visible CSS pixels.
const playView={x:0,y:0,w:innerWidth,h:innerHeight};
let resizeFrame=0;
function queueResize(){
 if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()})
}
function measurePlayView(){
 const v=phoneInput?window.visualViewport:null,root=document.documentElement;
 const w=Math.max(1,Math.round(v?.width||innerWidth)),h=Math.max(1,Math.round(v?.height||innerHeight));
 const x=Math.max(0,Math.round(v?.offsetLeft||0)),y=Math.max(0,Math.round(v?.offsetTop||0));
 Object.assign(playView,{x,y,w,h});
 for(const [k,value] of Object.entries(playView))root.style.setProperty('--play-'+k,value+'px');
 root.classList.toggle('touchGame',phoneInput);
 if(!phoneInput)return;
 const cs=getComputedStyle(root);
 const edge=k=>parseFloat(cs.getPropertyValue('--safe-'+k))||0;
 const width=w-edge('l')-edge('r'),height=h-edge('b')-edge('t');
 root.classList.toggle('shortGame',height<325);
 root.classList.toggle('lowGame',height<263);
 root.classList.toggle('slimGame',width<664);
 root.classList.toggle('miniGame',width<475);
}
function resize(){
 measurePlayView();
 orientationCheck();clearHover();
 $('birdbar').classList.toggle('sideDock',!!(air?.top||air?.zone));
 const ww=playView.w,hh=playView.h;
 cam.aspect=ww/hh;cam.fov=air?.drone?74:air?.top?Math.max(64,Math.atan(.63/cam.aspect)*360/PI):air?.focus?clamp(2*Math.atan(.584/cam.aspect)*180/PI,32,98):cam.aspect<.88?79:67;cam.updateProjectionMatrix();
 setResolution()
}
function setResolution(){
 const pixelLimit=graphic?(phoneInput?1210000:2370000):1050000;
 const ratio=min(devicePixelRatio,graphic?1.48:1,Math.sqrt(pixelLimit/(playView.w*playView.h)))*renderScale;
 if(abs(renderer.getPixelRatio()-ratio)>.001)renderer.setPixelRatio(ratio);
 renderer.setSize(playView.w,playView.h,false)
}
function switchGraphics(){
 graphic=1-graphic;putItem('quality',graphic);renderer.shadowMap.enabled=!!graphic;renderer.shadowMap.needsUpdate=true;
 resetBudget();scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});resize()
}
function resetMotion(){land();resetLook();for(let k in keys)keys[k]=false;drag=null;joyId=null;stick.x=stick.z=0;$('knob').style.transform=''}
function start(){started=true;initSound()}
function interact(){if(menu)return;start();activity();if(action)action();else toast('靠近楼梯、房间或同学再互动。点地图可开启步行指引。')}
addEventListener('resize',queueResize);
addEventListener('pageshow',queueResize);
addEventListener('orientationchange',()=>{resetMotion();queueResize();setTimeout(queueResize,320)});
document.addEventListener('fullscreenchange',queueResize);
document.addEventListener('webkitfullscreenchange',queueResize);
window.visualViewport?.addEventListener('resize',queueResize);
window.visualViewport?.addEventListener('scroll',queueResize);
function pauseInput(){
 resetMotion();
 if(document.pointerLockElement===canvas)document.exitPointerLock();
 last=performance.now();due=0
}
addEventListener('blur',pauseInput);document.addEventListener('visibilitychange',pauseInput);
addEventListener('keydown',e=>{
 if(portraitPaused)return;
 if(listening.active()){
  if(e.ctrlKey||e.altKey||e.metaKey||e.code==='Tab'||(e.target?.tagName==='BUTTON'&&['Enter','Space'].includes(e.code)))return;
  e.preventDefault();listening.key(e);return
 }
 if(festival.active){if(e.code==='Escape')festival.stop();if(e.code==='Space'&&!e.repeat)festival.angle();e.preventDefault();return}
 if(!menu&&e.code==='KeyB'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  if(air?.drone)droneFly.land();else if(air)exitAir();else droneTakeoff();
  return
 }
 if(air&&air.drone){
  if(e.code==='Escape'){e.preventDefault();droneFly.land();return}
  if(e.code==='KeyC'){e.preventDefault();if(!e.repeat)droneFly.shoot();return}
  if(e.code==='Space')e.preventDefault();
  if(['KeyM','KeyH','KeyT','KeyE','Tab'].includes(e.code)){e.preventDefault();return}
 }
 if(air&&!air.drone&&['Escape','KeyM','KeyH','KeyT','KeyE'].includes(e.code)){exitAir();return}
 if(e.code==='Escape'){
  if(menu)closeMenu();
  else if(document.pointerLockElement===canvas)document.exitPointerLock();
  return
 }
 if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(e.code==='Tab'&&!air&&!e.shiftKey&&(!menu||menu==='journal')){
  e.preventDefault();
  if(!e.repeat){start();if(menu)closeMenu();else journal()}
  return
 }
 if(['KeyM','KeyT','KeyH','KeyE','KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(!menu&&!air&&e.code==='Space'&&e.target.tagName!=='BUTTON'){
  e.preventDefault();if(!e.repeat)jump();return
 }
 if(e.repeat)return;
 if(menu){if((e.code==='KeyM'&&menu==='map')||(e.code==='KeyT'&&menu==='time')||(e.code==='KeyH'&&menu==='settings'))closeMenu();return}
 start();keys[e.code]=true;
 if(e.code==='KeyG')campusTrail.face();if(e.code==='KeyF')cyclePace();if(e.code==='KeyV')toggleBehind();if(e.code==='KeyJ')journal();if(e.code==='KeyM')mapMenu();if(e.code==='KeyT')scheduleMenu();if(e.code==='KeyE')interact();if(e.code==='KeyH')settings();
});
addEventListener('keyup',e=>keys[e.code]=false);
let followMouse=getItem('mouseFollow',true)!==false;
let hovering=false,hoverX=0,hoverY=0,freeCursor=false,lockFailed=false;
const phoneInput=matchMedia('(pointer: coarse)').matches||(navigator.maxTouchPoints>0&&matchMedia('(hover: none)').matches);
renderer.shadowMap.enabled=!!graphic;
const savedFrames=getItem('frameTarget',null);
let frameTarget=[30,60].includes(savedFrames)?savedFrames:phoneInput?30:60;
let due=0,renderScale=1,measureMs=0,measureFrames=0,slowWindows=0,steadyWindows=0;
function resetBudget(){
 due=measureMs=measureFrames=slowWindows=steadyWindows=0;renderScale=1
}
function setFrameTarget(n){
 if(![30,60].includes(n))return;
 frameTarget=n;putItem('frameTarget',n);resetBudget();setResolution();settings()
}
function monitorBudget(elapsed){
 // Don't react to one stall, a tab coming to the foreground or a menu pause.
 if(elapsed<=0||elapsed>220||menu||document.hidden||portraitPaused){measureFrames=measureMs=0;return}
 measureMs+=elapsed;measureFrames++;
 if(measureMs<1200)return;
 const ratio=measureFrames*1000/(measureMs*frameTarget);
 measureMs=measureFrames=0;
 slowWindows=ratio<.89?slowWindows+1:0;
 steadyWindows=ratio>.975?steadyWindows+1:0;
 // Step down quickly under sustained load, and ease back very slowly.
 const scale=slowWindows>=2?max(.72,renderScale-.1):steadyWindows>=10?min(1,renderScale+.05):renderScale;
 if(abs(scale-renderScale)>.001){slowWindows=steadyWindows=0;renderScale=scale;setResolution()}
}
const rotateScreen=$('rotateScreen');
let portraitPaused=false,focusBeforeTurn=null;
function clearHover(){hovering=false}
function resetLook(){
 clearHover();pendingX=pendingY=viewTailX=viewTailY=0
}
function canLockLook(){
 return followMouse&&!phoneInput&&!menu&&(!air||air.drone)&&!listening.active()&&!festival.active&&!portraitPaused&&!document.hidden
}
function modeHint(){
 const locked=document.pointerLockElement===canvas;
 const manual=!followMouse||lockFailed||!canvas.requestPointerLock;
 $('mouseHint').textContent=locked?(air?.drone?'Esc 降落':'Esc 释放鼠标'):manual?'按住拖动转头':'点击画面隐藏光标';
 canvas.style.cursor=locked?'none':manual?'grab':'default'
}
function toggleFollow(){followMouse=!followMouse;putItem('mouseFollow',followMouse);lockFailed=freeCursor=false;resetLook();modeHint();settings()}
function viewOption(){return phoneInput?btn(document.fullscreenElement||document.webkitFullscreenElement?'退出全屏':'横屏全屏','wideView()'):btn(followMouse?'转头 · 跟随鼠标':'转头 · 按住拖动','toggleFollow()')}
function orientationCheck(){
 const hold=phoneInput&&innerWidth<=innerHeight;
 if(portraitPaused===hold)return;
 portraitPaused=hold;rotateScreen.hidden=!hold;
 resetMotion();last=performance.now();
 for(const n of ['scene','hud','overlay','birdbar'])$(n).inert=hold;
 if(hold){
  focusBeforeTurn=document.activeElement;
  if(document.pointerLockElement)document.exitPointerLock();
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  $('turnHelp').textContent='将手机横过来，继续游戏';
 }else{
  if(focusBeforeTurn?.isConnected&&focusBeforeTurn.tagName==='BUTTON')focusBeforeTurn.focus({preventScroll:true});
  focusBeforeTurn=null
 }
}
async function wideView(){
 const root=document.documentElement;
 const exiting=!!(document.fullscreenElement||document.webkitFullscreenElement);
 if(menu==='settings')closeMenu();
 try{
  if(exiting){
   screen.orientation?.unlock?.();
   await (document.exitFullscreen||document.webkitExitFullscreen)?.call(document)
  }else{
   if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
   else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen();
   if(screen.orientation?.lock)await screen.orientation.lock('landscape')
  }
 }catch{}
 queueResize();
 if(portraitPaused)$('turnHelp').textContent='请关闭手机的方向锁定，再把手机横过来。';
 else if(!exiting&&!document.fullscreenElement&&!document.webkitFullscreenElement)toast('已适配可见区域，当前浏览器不支持全屏。')
}
$('goWide').onclick=wideView;
modeHint();
canvas.addEventListener('pointerleave',clearHover);
canvas.addEventListener('pointerenter',clearHover);
function lockError(){
 if(lockFailed||document.pointerLockElement===canvas)return;
 lockFailed=true;resetLook();modeHint();
 if(!menu)toast('未能锁定鼠标，按住画面拖动也能转向。')
}
document.addEventListener('pointerlockerror',lockError);
document.addEventListener('pointerlockchange',()=>{
 resetLook();drag=null;
 if(document.pointerLockElement===canvas){
  if(!canLockLook()||!document.hasFocus()){document.exitPointerLock();return}
  lockFailed=false;
  if(air?.drone)droneLocked=true
 }else{
  // Esc returns a usable cursor without steering toward a HUD control.
  freeCursor=true;
  if(air?.drone&&droneLocked){droneLocked=false;droneFly.land()}
 }
 modeHint()
});
canvas.onpointerdown=e=>{
 if(menu||drag||portraitPaused||festival.active||document.pointerLockElement===canvas||e.button!==0)return;
 start();clearHover();
 // Keep a working drag even if this browser denies the lock request.
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
 if(e.pointerType==='mouse'&&canLockLook()&&canvas.requestPointerLock){
  try{canvas.requestPointerLock()?.catch(lockError)}catch{lockError()}
 }
};

// High polling-rate mice can deliver many deltas per frame. Accumulate them
// before integration so smoothing and direction changes use the render clock.
let lookMode=Number(getItem('lookMode-2',1));
if(![0,1,2].includes(lookMode))lookMode=1;
let pendingX=0,pendingY=0,viewTailX=0,viewTailY=0;
function changeTurn(){
 lookMode=(lookMode+1)%3;putItem('lookMode-2',lookMode);resetMotion();settings()
}
function turnOptions(){return btn('转向 · '+['跟手','柔和','灵敏'][lookMode],'changeTurn()')}
const savedSensitivity=getItem('lookSensitivity',100);
let lookSensitivity=Number.isInteger(savedSensitivity)&&savedSensitivity>=40&&savedSensitivity<=200?savedSensitivity:100;
function setSensitivity(v){
 const amt=Number(v);
 if(!Number.isFinite(amt))return;
 lookSensitivity=clamp(Math.round(amt/5)*5,40,200);
 putItem('lookSensitivity',lookSensitivity);
 resetLook();
 const slider=$('lookSlider');
 if(slider){
  slider.value=lookSensitivity;
  slider.setAttribute('aria-valuetext',lookSensitivity+'%');
  $('lookPercent').textContent=lookSensitivity+'%';
 }
}
function turnPanel(){
 return '<div class="card turnPanel"><div class="row between"><label for="lookSlider">视角灵敏度</label><output id="lookPercent" for="lookSlider">'+lookSensitivity+'%</output>'+
  btn('恢复默认','setSensitivity(100)','btn resetLook')+'</div>'+
  '<div class="lookScale"><span>慢</span><input id="lookSlider" type="range" min="40" max="200" step="5" value="'+lookSensitivity+'" aria-valuetext="'+lookSensitivity+'%" oninput="setSensitivity(this.value)"><span>快</span></div>'+
  '<div class="row wrap">'+turnOptions()+viewOption()+'</div></div>'
}
function pointerLook(dx,dy,s){
 pendingX+=dx*s;pendingY+=dy*s
}
function consumeLook(){
 if(pendingX===0&&pendingY===0)return;
 const k=(lookSensitivity/100)*(air?1:[1,.78,1.25][lookMode]),a=P.yaw,b=P.pitch;
 look(pendingX,pendingY,k);pendingX=pendingY=0;
 if(air||lookMode!==1||listening.active())return;
 const x=a-P.yaw,y=b-P.pitch;
 if(x*viewTailX<0&&abs(x)>.005)viewTailX*=.25;
 if(y*viewTailY<0&&abs(y)>.005)viewTailY*=.25;
 viewTailX=clamp(viewTailX+x,-.185,.185);viewTailY=clamp(viewTailY+y,-.155,.155)
}
function easeView(dt){
 if(viewTailX===0&&viewTailY===0)return;
 if(dt>.07||air||listening.active()||festival.active){viewTailX=viewTailY=0;return}
 const settle=Math.exp(-dt/.018);
 viewTailX*=settle;viewTailY*=settle;
 if(abs(viewTailX)<.00021)viewTailX=0;
 if(abs(viewTailY)<.00021)viewTailY=0;
 cam.rotation.set(clamp(P.pitch+viewTailY,-1.4,1.35),P.yaw+viewTailX,0,'YXZ')
}


function look(x,y,s){
 if(air){if(air.drone){droneFly.aim(x,y,s);return}air.a-=x*s;air.el=clamp(air.el+y*s,.53,1.57078);return}
 P.yaw-=x*s;P.pitch=clamp(P.pitch-y*s,-1.39,1.4)
}
canvas.onpointermove=e=>{
 if(document.pointerLockElement===canvas||menu||portraitPaused||festival.active||document.hidden){clearHover();return}
 if(drag&&drag.id===e.pointerId){
  pointerLook(e.clientX-drag.x,e.clientY-drag.y,e.pointerType==='touch'?.0054:.004);
  drag.x=e.clientX;drag.y=e.clientY;return
 }
 if(e.pointerType!=='mouse'||drag||freeCursor||lockFailed||!canvas.requestPointerLock||!canLockLook())return;
 if(hovering)pointerLook(e.clientX-hoverX,e.clientY-hoverY,.00415);
 hovering=true;hoverX=e.clientX;hoverY=e.clientY
};
// Locked pointer events carry fixed screen coordinates. Read only the relative
// mouse stream, never both pointermove and mousemove for the same motion.
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement===canvas&&canLockLook())pointerLook(e.movementX,e.movementY,.00415)
});
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null};

const joy=$('joystick');
joy.onpointerdown=e=>{if(joyId!==null)return;start();joyId=e.pointerId;joy.setPointerCapture(joyId);joy.onpointermove(e)};
joy.onpointermove=e=>{
 if(e.pointerId!==joyId)return;
 const box=joy.getBoundingClientRect(),dx=e.clientX-box.left-box.width/2,dz=e.clientY-box.top-box.height/2;
 const radius=max(1,(box.width-$('knob').offsetWidth)/2),k=max(radius,Math.hypot(dx,dz));
 stick.x=dx/k;stick.z=dz/k;
 $('knob').style.transform='translate('+stick.x*radius+'px,'+stick.z*radius+'px)'
};
joy.onlostpointercapture=joy.onpointerup=joy.onpointercancel=e=>{if(joyId===e.pointerId){stick.x=stick.z=0;joyId=null;$('knob').style.transform=''}};
$('jump').onpointerdown=e=>{e.preventDefault();jump()};
$('jump').onclick=e=>{if(e.detail===0)jump()};
$('run').onpointerdown=e=>{keys.Run=true;$('run').setPointerCapture(e.pointerId)};$('run').onlostpointercapture=()=>keys.Run=false;
$('miniBtn').onclick=()=>mapMenu();
$('task').onclick=e=>{
 if(e.target.closest('#courseArrow')&&walkGuide.active()){campusTrail.face();$('task').blur()}
 else taskMenu()
};
$('close').onclick=closeMenu;$('overlay').onclick=e=>{if(e.target===$('overlay'))closeMenu()};
$('action').onclick=$('useMobile').onclick=interact;
// Tapping immediately after a swipe can suppress the browser's synthesized click.
let tapButton=null;
document.addEventListener('touchstart',e=>{
 const b=e.target.closest('button:not(:disabled)');
 if(!b||b.id==='jump'||b.id==='run'||b.closest('#joystick'))return;
 const t=e.changedTouches[0];tapButton={b,id:t.identifier,x:t.clientX,y:t.clientY};
},{passive:true});
document.addEventListener('touchcancel',()=>tapButton=null);
document.addEventListener('touchend',e=>{
 const b=tapButton;if(!b)return;
 const t=Array.from(e.changedTouches).find(t=>t.identifier===b.id);
 if(!t)return;tapButton=null;
 if(!e.cancelable||Math.hypot(t.clientX-b.x,t.clientY-b.y)>10||!b.b.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
 e.preventDefault();b.b.click()
},{passive:false});
document.addEventListener('pointerdown',()=>{if(!portraitPaused)start()},{once:true});
// Room plans remain in design units. Drawing and travel convert them to
// metres together, including portrait-free photo and aerial cameras.
const viewInMetres=new T.PerspectiveCamera();
function drawCampus(camera){
 campusTrail.frame(camera);
 const view=viewInMetres.copy(camera,false),shadow=sun.shadow.camera;
 const scaled=scene.scale.set(METRE,HEIGHT_UNIT,METRE);
 view.position.multiply(scaled);
 view.rotation.order='YXZ';
 view.rotation.x=Math.atan2(sin(camera.rotation.x)*HEIGHT_UNIT,cos(camera.rotation.x)*METRE);
 view.far=camera.far*METRE;view.updateProjectionMatrix();
 const old=scene.fog.density;
 scene.fog.density=old/METRE;
 if(!shadow.userData.baseSpan||shadow.userData.baseSpan!==shadow.right){
  shadow.userData.baseSpan=shadow.right*METRE;
  shadow.left*=METRE;shadow.right*=METRE;shadow.top*=METRE;shadow.bottom*=METRE;
  shadow.far*=METRE;shadow.updateProjectionMatrix()
 }
 const shadows=renderer.shadowMap;
 dressBuildings(camera,!!air);
 fitLandscape(view,!!air,!!air);
 // Draw the sun shadow with the whole neighbourhood in place, then restore
 // the camera's own layout. Without this the extra trees and posts would pop
 // into the picture every time the shadow map was refreshed.
 const swap=shadows.enabled&&shadows.needsUpdate&&!air;
 if(swap)shadowLayout(true);
 try{renderer.render(scene,view)}
 finally{
  if(swap)shadowLayout(false);
  scene.fog.density=old;scene.scale.setScalar(1);scene.updateMatrix();camera.updateMatrixWorld(true)
 }
}
function tick(t){
 // Align to the display clock without discarding fractional frame time on
 // 90/120/144 Hz screens. Input and motion use the actual elapsed interval.
 const period=1000/frameTarget;
 if(t<due-.7){requestAnimationFrame(tick);return}
 due=due&&t-due<period?due+period:t+period;
 const elapsed=t-last,dt=clamp(elapsed*.001,0,.09);last=t;
 monitorBudget(elapsed);
 if(document.pointerLockElement===canvas&&!canLockLook())document.exitPointerLock();
 if(!document.hidden&&!portraitPaused)duckPond.tick(dt);
 if(!document.hidden&&!menu&&!portraitPaused){
  campusTrail.steer(dt);consumeLook();
  if(!air&&!festival.active&&!listening.active()&&started&&rate>0){
   const old=time,entry=now();advance(clamp(elapsed,0,500)*rate/60000,false);
   if(old<entry.a&&time>=entry.a){bell();toast(entry.name+'开始了 · '+destText())}else if(entry.b<=time&&entry.b<1440)bell()
  }
  const simDt=started?dt:dt*.36;
  gameSec+=simDt;if(air)aerialTick(dt);else if(!festival.active&&!listening.active())move(dt);easeView(dt);people(simDt);lighting();castTick();companion.tick(dt);if(listening.active())listening.frame();weatherTick(dt);festival.tick(dt);fair.tick();
  hudAge+=dt;if(!listening.active()&&hudAge>.083){hudAge=0;hud()}
  drawCampus(cam);
 }
 // The story markers sit above the frame, so they update even while a panel
 // is open and can be switched off.
 questFX.frame();
 requestAnimationFrame(tick)
}
// Bring the campus up. Every step here can throw (a bad save, a missing
// WebGL feature, a broken asset), and the loading panel is the only thing
// standing between the player and a blank screen. Report the failure and
// unlock the start screen instead of leaving it loading forever.
function bootCampus(){
 try{
  resize();campusSave.restore();move(0);people(0);lighting();weatherTick(0);hud();drawCampus(cam);
  $('loading').hidden=true;
  if(typeof window.campusReady==='function')window.campusReady();
  requestAnimationFrame(tick);
 }catch(err){
  console.error('campus boot failed',err);
  const panel=$('loading');
  if(panel){
   panel.hidden=false;
   const message=document.createElement('small');
   message.textContent='校园启动失败：'+(err&&err.message?err.message:'未知错误');
   message.style.cssText='max-width:min(560px,88vw);text-align:center;line-height:1.7;color:#8a3a2a';
   panel.appendChild(message);
  }
  if(typeof window.campusFailed==='function')window.campusFailed('校园启动失败，请重新加载。');
 }
}
bootCampus();
