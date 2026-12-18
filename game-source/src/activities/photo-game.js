// A separate camera renders into a reusable off-screen buffer. Neither the
// viewfinder guides nor the game's HUD are part of the saved image.
const campusPhotos=(()=>{
 const stops=[
  ['swan','天鹅池','让三只白鸟和水柱一起入镜。',[46.75,1.55,-68.12],[40.7,1.41,-72.8],49,'#387a90'],
  ['lake','芬芳亭','把亭顶和檐下的红柱框进画面。',[-45.1,1.75,-69.2],[-42,3.52,-80],48,'#447965'],
  ['zhuangyuan','状元廊','从南面拍下白色大拱和两侧的镂空拱脚。',[73,1.61,-35.35],[73,2.72,-47.68],41,'#516f82'],
  ['track','大田径场','给绿茵场和看台拍张合影。',[-141,2.04,43],[-172,2.86,8],55,'#638347'],
  ['dusk','黄昏广场','晴天拍下屋顶和霞光。',[2.4,1.72,18],[0,16,-46],59,'#ad5264'],
  ['free','随手拍','站在喜欢的位置打开相册，自由取景。',null,null,58,'#496881']
 ];
 const total=stops.length-1,shots={},storageKey=id=>'picture-v1-'+id;
 for(const [id] of stops){
  const q=getItem(storageKey(id),null);
  if(q&&typeof q.src==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(q.src))shots[id]=q
 }
 const stamps=()=>stops.slice(0,total).filter(([id])=>shots[id]).length;
 const badge=()=>stamps()===total?'校园摄影师':stamps()>=3?'光影收藏家':stamps()?'初次定格':'等待首枚印章';
 const css=`<style>
 .snapGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}
 .snapCard{background:white;border:1px solid #cedfda;box-shadow:0 3px 9px #123c4610;padding:7px;border-radius:13px;min-width:0;text-align:left}
 .snapThumb{aspect-ratio:1.6;position:relative;display:grid;place-items:center;overflow:hidden;border-radius:9px;color:white;background:linear-gradient(135deg,#ffffff20,#18303426),var(--tint)}
 .snapThumb img{width:100%;height:100%;object-fit:cover;position:absolute}.snapThumb svg{width:37%;height:auto}
 .snapThumb i{font-size:12px;font-style:normal;padding:1px 6px;background:#163649bd;position:absolute;top:5px;left:5px;border-radius:6px}
 .snapCard b,.snapCard small{display:block;margin:6px 3px 0}.snapCard small{color:#436272;margin-top:2px;line-height:1.47}
 .snapBadge{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:13px;background:#ffefcd;padding:8px 13px;border-radius:10px;color:#704419}
 .snapBadge small{font-size:12px}.snapBar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:11px}
 .snapView{position:relative;width:min(100%,85vh);margin:auto;border-radius:12px;overflow:hidden;background:#122e3b}
 .snapView img,.snapView canvas{width:100%;aspect-ratio:1.6;display:block}.snapView canvas{touch-action:none;cursor:grab}
 .snapLines{position:absolute;inset:33.33%;pointer-events:none;box-shadow:0 0 0 1px #fff6}
 .snapLines:after,.snapLines:before{content:"";position:absolute;inset:-100% 0;border-inline:1px solid #ffffff6b}
 .snapLines:after{inset:0 -100%;border:none;border-block:1px solid #ffffff6b}
 .snapBar a{display:inline-block;text-decoration:none}.snapBar .go{margin-left:auto}
 .snapNote{color:#235b5c;font-size:13px;margin-top:8px}
 @media(max-width:600px){.snapGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.snapBar{gap:5px}.snapBar .btn,.snapBar .go{padding:9px}.snapBadge{flex-wrap:wrap}.snapCard{padding:5px}}
 @media(max-height:520px) and (min-width:550px){.snapBody{display:grid;grid-template-columns:minmax(0,1fr) 165px;gap:12px;align-items:center}.snapView{width:min(100%,84vh)}.snapBar .go{margin-left:0}.snapBar{gap:5px;margin-top:4px}.snapNote{line-height:1.4}}
 </style>`;
 function list(){
  let h=css+'<div class="snapBadge"><b>✦ '+badge()+'</b><small>'+stamps()+' / '+total+' 枚风景章　·　随手拍自由留念</small></div><div class="snapGrid">';
  stops.forEach(([id,name,hint,from,to,fov,tint],i)=>{
   const q=shots[id],label=q?'查看照片':id==='dusk'?'广场 · 18:10':from?'步行取景':'在此拍照';
   const art='<svg viewBox="0 0 72 46" aria-hidden="true"><path stroke-width="2" d="M1 13V1H15M57 1H71V13M71 33V45H57M15 45H1V33"/><path d="M9 35L24 17 38 31 47 24 62 35Z" fill="#ffffff36"/><circle cx="46" cy="13" r="5" fill="#ffdb96" stroke="none"/></svg>';
   h+='<button class="snapCard" onclick="campusPhotos.'+(q?'view':'frame')+'('+i+')"><span class="snapThumb" style="--tint:'+tint+'">'+
    (q?'<img alt="" src="'+q.src+'">':art)+'<i>'+(q?'✓ 已收藏':i===total?'自由':'0'+(i+1))+'</i></span><b>'+name+'</b><small>'+label+' ›</small></button>'
  });
  modal('album','校园摄影集','点击卡片取景，集齐五枚风景章可获「校园摄影师」。',h+'</div><div class="snapBar">'+
   btn('返回任务','journal()')+'<small class="muted">照片保存在当前浏览器，每处保留一张。</small></div>',false)
 }
 let target,rgba,skyCamera;
 const width=864,height=540;
 function render(frame){
  if(!target){
   target=new T.WebGLRenderTarget(width,height,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   target.texture.colorSpace=T.SRGBColorSpace;
   rgba=new Uint8Array(width*height*4)
  }
  const previous=renderer.getRenderTarget(),pos=sky.position.clone();
  try{
   sky.position.copy(skyCamera.position);renderer.setRenderTarget(target);
   drawCampus(skyCamera);
   renderer.readRenderTargetPixels(target,0,0,width,height,rgba)
  }finally{renderer.setRenderTarget(previous);sky.position.copy(pos)}
  const c=frame.getContext('2d'),out=c.createImageData(width,height);
  for(let y=0;y<height;y++)out.data.set(rgba.subarray(y*width*4,(y+1)*width*4),(height-1-y)*width*4);
  c.putImageData(out,0,0)
 }
 function frame(i){
  const [id,name,,from]=stops[i];
  if(!from)return focus(i);
  const action=id==='dusk'?'调至 18:10 拍晚霞':'拍下'+name;
  walkGuide.to(id==='dusk'?'walk':id,0,0,name+' · 取景点',action,()=>focus(i),
   {at:[from[0],from[2]],radius:2.6,group:'校园摄影'})
 }
 function focus(i){
  const [id,name,hint,from,to,fov]=stops[i];
  if(id==='dusk'){
   setCampusTime(day,1090);
   if(weatherLabel()==='雨天'){
    modal('album','黄昏广场','18:10 · 雨云挡住了晚霞。','<div class="card">可以去设置切换晴天，或换个上学日再拍。</div>'+btn('返回相册','openAlbum()')+' '+btn('天气设置','settings()','go'));return
   }
  }
  if(from){
   for(const b of sites)b.shell.visible=!!graphic||dist(P.x,P.z,b.x,b.z)<113;
   people(0)
  }
  lighting();weatherTick(2);
  const h=css+'<div class="snapBody"><div class="snapView"><canvas id="snapFrame" width="'+width+'" height="'+height+'" tabindex="0" aria-label="拖动或用方向键构图"></canvas><div class="snapLines"></div></div><div>'+
   '<div class="snapNote" id="snapNote" role="status"></div><div class="snapBar">'+btn('相册','openAlbum()')+
   '<button id="snapOut" class="btn" aria-label="缩小">−</button><button id="snapIn" class="btn" aria-label="放大">＋</button>'+
   '<button id="snapReset" class="btn">复位</button><button id="snapTake" class="go">拍照</button></div></div></div>';
  modal('photo','取景 · '+name,'拖动画面或按方向键构图，用 ＋ / − 变焦。',h,false);
  if(from&&typeof castTick==='function')castTick();
  if(typeof heroModel!=='undefined'&&heroModel)heroModel.visible=false;
  const screen=$('snapFrame'),note=$('snapNote'),centre=to?new T.Vector3(...to):null;
  const camera=skyCamera=new T.PerspectiveCamera(fov,width/height,.055,700);
  camera.rotation.order='YXZ';
  if(from){camera.position.set(...from);camera.lookAt(centre)}
  else{camera.position.set(P.x,P.y+1.605/HEIGHT_UNIT,P.z);camera.rotation.set(P.pitch,P.yaw,0)}
  const original=camera.rotation.clone();
  let pending=false,valid=false,dragPoint=null;
  function draw(){
   pending=false;if(!screen.isConnected)return;
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   render(screen);
   const uv=centre?.clone().applyMatrix4(campusScaleMatrix).project(viewInMetres);
   valid=!uv||(uv.z>=-1&&uv.z<=1&&abs(uv.x)<.8&&abs(uv.y)<.81);
   note.textContent=valid?(id==='dusk'?'让天空和广场一起入镜。':hint):'景物已偏出画面，拖回画面中间或点「复位」。';
   if(id==='dusk'&&weatherLabel()==='雨天'){valid=false;note.textContent='今天有雨。换个晴天再来拍晚霞吧。'}
  }
  function change(dx=0,dy=0,dz=0){
   camera.rotation.y-=dx;camera.rotation.x=clamp(camera.rotation.x-dy,-1.34,1.34);
   camera.fov=clamp(camera.fov+dz,27,82);
   if(!pending){pending=true;requestAnimationFrame(draw)}
  }
  screen.onpointerdown=e=>{screen.setPointerCapture(e.pointerId);dragPoint=e};
  screen.onpointermove=e=>{
   if(!dragPoint||e.pointerId!==dragPoint.pointerId)return;
   const k=camera.fov*PI/180/screen.clientHeight;
   change((e.clientX-dragPoint.clientX)*k,(e.clientY-dragPoint.clientY)*k);dragPoint=e
  };
  screen.onlostpointercapture=screen.onpointercancel=screen.onpointerup=()=>{dragPoint=null};
  screen.onwheel=e=>{e.preventDefault();change(0,0,Math.sign(e.deltaY)*4)};
  screen.onkeydown=e=>{
   const delta={ArrowLeft:[-.06],ArrowRight:[.06],ArrowUp:[0,-.06],ArrowDown:[0,.06],'+':[0,0,-5],'-':[0,0,5]}[e.key];
   if(delta){e.preventDefault();change(...delta)}
   else if(e.code==='Space'||e.key==='Enter'){e.preventDefault();$('snapTake').click()}
  };
  $('snapIn').onclick=()=>change(0,0,-6);$('snapOut').onclick=()=>change(0,0,6);
  $('snapReset').onclick=()=>{camera.rotation.copy(original);camera.fov=fov;change()};
  $('snapTake').onclick=()=>{
   if(pending)draw();
   if(!valid)return;
   const photo={src:screen.toDataURL('image/jpeg',.86),when:daynames[day]+' '+fmt(time)+' · '+weatherLabel()};
   const saved=putItem(storageKey(id),photo);
   const first=!shots[id];shots[id]=photo;
   if(saved&&from)putItem('photoBadge',badge());
   tone(699,.07,0,.028);view(i,saved?(first&&from?'已集章 · '+badge():'已保存照片'):'本机存储不足，请下载留存。')
  };
  draw();screen.focus({preventScroll:true})
 }
 function view(i,message=''){
  const [id,name]=stops[i],q=shots[id];if(!q)return list();
  const saved=stops.map((s,j)=>shots[s[0]]?j:-1).filter(j=>j>=0),k=saved.indexOf(i),n=saved.length;
  const flip=n>1?btn('上一张','campusPhotos.view('+saved[(k+n-1)%n]+')')+btn('下一张','campusPhotos.view('+saved[(k+1)%n]+')'):'';
  modal('album','照片 · '+name,(message?message+'　':'')+q.when,css+'<div class="snapBody"><div class="snapView"><img alt="'+name+'" src="'+q.src+'"></div><div class="snapBar">'+
    btn('相册','openAlbum()')+flip+'<a class="btn" download="阳江一中-'+name+'.jpg" href="'+q.src+'">下载</a>'+
    btn('重拍','campusPhotos.frame('+i+')','go')+'</div></div>',false)
 }
 return {list,view,frame,has:i=>!!shots[stops[i][0]],summary:()=>stamps()+' / '+total+' 枚风景章'}
})();
function openAlbum(){campusPhotos.list()}
function albumProgress(){return campusPhotos.summary()}
