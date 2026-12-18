// The flock lives in the same lake in free roam and in the feeding game.
const duckPond=(()=>{
 const X=-7,Z=-71.56,bank=-70.32,waterY=.147;
 const near=()=>P.y<.12&&abs(P.x-X)<8.8&&abs(P.z-bank)<3.45;
 const group=new T.Group();group.name='天鹅池 · 鸭群';scene.add(group);
 const feathers=new T.MeshLambertMaterial({emissive:0x13130e});
 const instance=new T.Object3D(),color=new T.Color();
 // Each bird uses two batches, so its head can follow a falling grain or dip independently.
 function batch(parts){
  const mesh=new T.InstancedMesh(geoRound,feathers,parts.length);
  parts.forEach(([c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0],j)=>{
   instance.position.set(x,y,z);instance.scale.set(sx,sy,sz);instance.rotation.set(rx,ry,rz);
   instance.updateMatrix();mesh.setMatrixAt(j,instance.matrix);mesh.setColorAt(j,color.set(c))
  });
  mesh.computeBoundingSphere();return mesh
 }
 const ringGeo=new T.RingGeometry(.959,1,48);
 function ring(tint,opacity){
  const r=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:tint,transparent:true,opacity,depthWrite:false}));
  r.rotation.x=-PI/2;group.add(r);return r
 }
 const birds=[
  // plumage, name, home offset, distance offshore, scale
  [0,'小青',-3.76,6.93,1],[1,'小麦',-1.16,4.35,.82],[2,'团子',.01,7.55,1.08],
  [0,'薄荷',1.21,4.66,.93],[1,'米糕',3.73,6.81,.91]
 ].map(([kind,name,h,d,size],i)=>{
  const green=kind===0,young=kind===1;
  const down=green?0xddd6bf:young?0xffca4e:0xfffbee;
  const head=green?0x116453:young?0xffd255:0xfffdf6;
  const chest=green?0x894329:young?0xffdf79:0xfff4dd;
  const tail=green?0x363c44:young?0xde8b24:0xe8dac3;
  const bill=green?0xffcc49:0xff9934;
  const body=[
   [down,0,.117,0,.286,.24,.435],
   [chest,0,.162,.21,.243,.234,.253],
   [tail,0,.174,-.37,.149,.089,.239,.465],
   [head,0,.373,.205,.137,.227,.137],
   [green?0xfff9de:head,0,.382,.206,.152,.056,.15]
  ];
  const face=[
   [head,0,.226,.087,.195,.188,.205],
   [bill,0,.184,.306,.133,.055,.139,.048],
   [0xd07823,0,.151,.299,.118,.034,.116,.041]
  ];
  for(const s of [-1,1]){
   body.push(
    [green?0x827b69:young?0xf3a32f:0xe5d9c3,s*.212,.212,-.092,.094,.153,.313,.17,s*.16],
    [green?0x2e4d80:down,s*.265,.208,-.135,.049,.07,.177,.15,s*.18],
    [green?0xfbf7e9:chest,s*.277,.259,-.143,.025,.019,.149,.15,s*.17]
   );
   face.push(
    [0x17282b,s*.138,.253,.219,.041,.044,.041],
    [0xfffdfb,s*.146,.27,.248,.014,.014,.014],
    [0x995229,s*.056,.231,.315,.013,.009,.023]
   )
  }
  const rig=new T.Group(),hull=batch(body),neck=batch(face);
  rig.add(hull,neck);rig.scale.setScalar(size);group.add(rig);
  neck.position.set(0,.318,.165);
  const shadow=new T.Mesh(geoPlane,darken);
  shadow.rotation.x=-PI/2;shadow.scale.set(1.16*size,1.54*size,1);group.add(shadow);
  const wake=ring(0xe9fffe,.54),trail=ring(0xccffe7,.31);
  return {i,name,size,x:X+h,z:Z-d,h,d,rig,neck,shadow,wake,trail,turn:i%2?1.1:-.815,fed:false}
 });
 // Soft sunlit wavelets overlay the pond without replacing its weather material.
 const sheen=new T.Mesh(new T.PlaneGeometry(29,18),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{clock:{value:0},tint:{value:water.material.color},sun:{value:1}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p; uniform float clock,sun; uniform vec3 tint;
  void main(){
   float t=clock;
   vec2 a=p*vec2(55.,196.);
   float v=sin(a.x+sin(a.y*.31-t)+t*.67)*.28+sin(a.y+sin(a.x*.61+t*.7)+t)*.31
          +sin(a.x*1.57+a.y*.79+t*1.36)*.21+cos(a.x*.43-a.y*.77-t*.65)*.17;
   float spec=smoothstep(.67,.91,v);
   float shade=.51+p.y*.83+v*.22+.09*sin(p.x*13.+p.y*9.);
   vec3 w=tint*shade*vec3(.83,1.02,1.17)+spec*vec3(.55,.72,.65);
   float edge=smoothstep(0.,.11,p.x)*smoothstep(0.,.11,1.-p.x)*smoothstep(.02,.31,p.y)*smoothstep(.05,.32,1.-p.y);
   gl_FragColor=vec4(w*sun,edge*.74);
   #include <colorspace_fragment>
  }`
 }));
 sheen.rotation.x=-PI/2;sheen.position.set(X,.118,Z-8.98);sheen.renderOrder=-2;group.add(sheen);
 const splash=[ring(0xffedac,1),ring(0xfff8d4,.78)],halo=ring(0xffe27a,.95);
 const seedGroup=batch(Array.from({length:6},(_,i)=>[i%2?0xffab35:0xffe897,.099*sin(i*2.4),i*.009,.097*cos(i*2.4),.041,.045,.065,i*.61]));
 group.add(seedGroup);
 function clearEffects(){for(const item of [...splash,seedGroup,halo])item.visible=false}
 clearEffects();
 let age=0,round=null,ui=null;
 const camFeed=new T.PerspectiveCamera(49,1,.07,700);
 camFeed.rotation.order='YXZ';
 const projected=new T.Vector3(),ray=new T.Raycaster();
 function screen(x,y,z){
  projected.set(x*METRE,y*HEIGHT_UNIT,z*METRE).project(viewInMetres);
  return [(1+projected.x)*playView.w*.5,(1-projected.y)*playView.h*.5]
 }
 function waterHit(x,y){
  ray.setFromCamera({x:x/playView.w*2-1,y:1-y/playView.h*2},viewInMetres);
  const {origin:o,direction:v}=ray.ray;
  if(v.y>-.01)return;
  const t=(waterY*HEIGHT_UNIT-o.y)/v.y;
  const u=(o.x+t*v.x)/METRE,w=(o.z+t*v.z)/METRE;
  if(!wet(u,w)||abs(u-X)>7||w>Z-2.6||w<Z-10)return;
  return [u,w]
 }
 function pose(b,dt,shot){
  // Cruise around five separate feeding lanes, then coast to a stop just short of the grain.
  const aim=shot?.bird===b&&shot.t>.21,phase=age*.65+b.i*2.74;
  let x=X+b.h+(b.d<5?.237:.377)*sin(phase),z=Z-b.d+.34*cos(phase*1.42);
  if(aim){x=shot.x-.515*b.size*sin(shot.turn);z=shot.z-.515*b.size*cos(shot.turn)}
  const d=dist(x,z,b.x,b.z),speed=min(d,dt*(aim?1.69:min(.66,d*3)));
  if(d>.001){b.x+=(x-b.x)*speed/d;b.z+=(z-b.z)*speed/d}
  const face=aim?shot.turn:Math.atan2(.87*cos(phase),.57-.47*sin(phase*1.42));
  b.turn+=Math.atan2(sin(face-b.turn),cos(face-b.turn))*min(1,dt*(aim?10:4));
  const dive=aim?max(0,sin(clamp((shot.t-shot.bite+.18)/.41,0,1)*PI)):0;
  b.rig.position.set(b.x,waterY+.017*sin(phase*3.19),b.z);
  b.rig.rotation.set(.079*dive+.029*sin(phase*2.6),b.turn,.041*sin(phase*3.16),'YXZ');
  b.neck.rotation.set(1.29*dive+.057*sin(phase*3.14),.116*sin(phase*1.83),0);
  b.shadow.position.set(b.x,waterY-.024,b.z);
  b.shadow.rotation.z=b.turn;
  const ripple=(age*.83+b.i*.17)%1;
  for(const [j,r] of [b.wake,b.trail].entries()){
   const q=(ripple+j*.5)%1,t=.43*q;
   r.position.set(b.x-t*sin(b.turn),waterY-.014,b.z-t*cos(b.turn));
   r.rotation.z=b.turn;
   r.scale.set((.26+.405*q)*b.size,(.415+.355*q)*b.size,1);
   r.material.opacity=.64*(1-q)
  }
 }
 function throwAt(x,y,chosen){
  if(!round||round.done||portraitPaused)return;
  if(round.shot){
   const s=round.shot;
   if(!s.eaten||s.t<s.bite+.23||!round.left||round.n===birds.length)return;
   clearEffects();round.shot=null
  }
  let landing=null,bird=chosen;
  if(!bird){
   let nearest=Infinity;
   for(const b of birds){
    const [sx,sy]=screen(b.x,.33,b.z);
    const size=clamp((Z-b.z<5?.119:.087)*playView.h,26,133);
    const fraction=Math.hypot(x-sx,y-sy)/size;
    if(fraction<1&&fraction<nearest){nearest=fraction;bird=b}
   }
   if(!bird){
    landing=waterHit(x,y);
    if(!landing){hint('往鸭子旁边的水面撒一把谷粒');return}
    const [u,v]=landing;
    for(const b of birds){
     const delta=dist(u,v,b.x,b.z);
     if(delta<1.6&&delta<nearest){nearest=delta;bird=b}
    }
   }
  }
  const side=bird?(bird.x>X?-1:1):0;
  if(bird&&(!landing||dist(...landing,bird.x,bird.z)<.355)){
   landing=[bird.x+.37*side,bird.z+.529]
  }
  const [u,v]=landing,d=bird?dist(u,v,bird.x,bird.z):0;
  const turn=bird?Math.atan2(u-bird.x,v-bird.z):0;
  round.shot={x:u,z:v,t:0,bird,turn,bite:max(.79,.47+d/1.95)};
  ui.dataset.mode='fly';round.left--;tone(478,.16,0,.018);tone(634,.14,.085,.018);
  updateScore();hint('谷粒飞向水面…')
 }
 function feed(dt){
  const state=round,shot=state.shot;
  if(!shot)return;
  const {x,z,bird}=shot;
  const t=shot.t+=dt,u=min(t/.53,1);
  seedGroup.visible=!shot.eaten;
  seedGroup.position.set(X+.49*(1-u)+(x-X)*u,waterY+(1-u)*1.64+5.44*u*(1-u),Z-.793+(z-Z+.793)*u);
  seedGroup.rotation.y=t*7;
  if(u===1&&!shot.splashed){tone(340,.11,0,.035);tone(720,.1,.046,.031);shot.splashed=true}
  for(const [i,r] of splash.entries()){
   const wave=(t-.53-i*.145)*1.49;
   r.visible=wave>0&&wave<1;r.position.set(x,waterY+.03,z);
   r.scale.setScalar(.079+min(1,max(0,wave))*.814);r.material.opacity=1-wave
  }
  if(t>=shot.bite&&!shot.eaten){
   shot.eaten=true;seedGroup.visible=false;
   if(!bird)hint('落得有点远，试试鸭子身边');
   else if(bird.fed)hint(bird.name+' 已经吃饱了，换一只吧');
   else{
    const reward=state.target===bird?20:10;
    bird.fed=true;state.n++;state.score+=reward;
    hint(bird.name+' 吃到了！　+'+reward);
    tone(622,.22,0,.03);tone(reward===20?932:830,.24,.105,.027);
    state.target=state.order.find(b=>!b.fed);
    updateScore()
   }
  }
  if(t>shot.bite+.71){
   state.shot=null;ui.dataset.mode='ready';clearEffects();
   if(!state.left||state.n===birds.length)finish();
   else hint()
  }
 }


 const style='<style>'+
 '#ducksUI{--gap:clamp(10px,2.55vh,26px);--g:#15585a;--paper:#fffdf2;position:fixed;inset:0;z-index:31;touch-action:none;user-select:none;cursor:crosshair;color:#173c45;font-size:clamp(13px,2.05vh,18px);font-weight:650;background:linear-gradient(#012a404c,transparent 21%,transparent 79%,#08283859)}'+
 '#ducksUI header,#ducksUI footer{position:absolute;left:max(var(--gap),env(safe-area-inset-left));right:max(var(--gap),env(safe-area-inset-right));display:flex;justify-content:space-between;align-items:center;gap:9px;pointer-events:none}'+
 '#ducksUI header{top:max(var(--gap),env(safe-area-inset-top))}#ducksUI footer{bottom:max(var(--gap),env(safe-area-inset-bottom));justify-content:center}'+
 '#ducksUI button{cursor:pointer;pointer-events:auto;touch-action:manipulation}#ducksUI button:focus-visible{outline-color:#ffd36c}'+
 '#ducksUI .dpCard{display:flex;align-items:center;gap:1em;padding:.66em 1.04em;border-radius:1.8em;background:var(--paper);box-shadow:0 4px 18px #0b293835;min-height:2.9em}'+
 '#ducksUI .dpPill{background:#0e343fea;border:1px solid #fff6;color:white;backdrop-filter:blur(6px);font-weight:500}'+
 '#ducksUI .dpPill b{color:#ffdf8f;font-weight:750}#ducksUI .dpPill em{font-style:normal;opacity:.86;font-size:.94em}'+
 '#ducksUI .dpRule{width:1px;height:1.14em;background:#677d8066}#ducksUI .dpPill .dpRule{background:#fff5}'+
 '#ducksUI #dpScore{font-variant-numeric:tabular-nums;color:#9d5312}#ducksUI #dpFood{display:flex;gap:4px;align-items:center}'+
 '#ducksUI #dpFood i{width:.41em;height:.77em;transform:rotate(28deg);border-radius:100%;background:#f5b842}#ducksUI #dpFood i.empty{opacity:.19;background:#808a78}'+
 '#ducksUI .dpNumber{transition:none;position:absolute;height:44px;width:44px;top:-22px;left:-22px;padding:0;display:grid;place-items:center;background:transparent;will-change:transform}'+
 '#ducksUI .dpNumber span{border:2px solid #fff9e7;background:#174151de;color:white;display:grid;place-items:center;width:1.94em;height:1.94em;box-shadow:0 3px 12px #06273545;border-radius:50%;font-size:1em;line-height:1}'+
 '#ducksUI .dpNumber[data-state=target] span{background:#ffca5b;color:#452b0f;transform:scale(1.16);box-shadow:0 0 0 5px #ffc33d59,0 4px 15px #5b3a0877}'+
 '#ducksUI .dpNumber[data-state=fed] span{background:#127863;opacity:.86}'+
 '#ducksUI section{display:grid;place-items:center;position:absolute;inset:0;background:#0f35405c;cursor:default}'+
 '#ducksUI section[hidden]{display:none}#ducksUI article{max-width:min(480px,94vw);max-height:93dvh;overflow:auto;border-radius:24px;background:var(--paper);text-align:center;padding:clamp(16px,3vh,35px);box-shadow:0 14px 50px #0b293847}'+
 '#ducksUI h2{margin:.3em 0 0;color:var(--g);font-size:1.71em}#ducksUI article p{font-weight:500;margin:.74em 0 1.09em}'+
 '#ducksUI article button{background:#e5eee7;border-radius:12px;padding:.75em 1.25em;min-height:40px}#ducksUI article button:last-child{background:var(--g);color:white}'+
 '@media(max-height:480px),(max-width:820px){#ducksUI .dpCard{gap:.68em;padding:.5em .9em}#ducksUI .dpNumber span{width:1.69em;height:1.69em}}'+
 '@media(max-width:640px){#ducksUI .dpLong,#ducksUI #dpFood{display:none}}'+
 '</style>';
 function hint(text=''){
  const b=round.target;
  $('dpHint').textContent=text||(b?'先喂金圈里的'+b.name+'，得双倍分':'所有鸭子都吃饱啦');
  $('dpHelp').textContent=phoneInput?'轻点鸭子或附近水面':'点击水面或按数字 1–5'
 }
 function updateScore(){
  const s=round;
  $('dpScore').textContent=s.score+' 分';
  $('dpProgress').textContent='已喂 '+s.n+' / 5';
  $('dpRemain').textContent='谷粒 '+s.left+' 把';
  [...$('dpFood').children].forEach((el,j)=>el.className=j<s.left?'':'empty');
  birds.forEach(b=>{
   b.pin.dataset.state=b.fed?'fed':s.target===b?'target':'idle';
   b.pin.firstChild.textContent=b.fed?'✓':b.i+1;
   b.pin.setAttribute('aria-label',(b.i+1)+' 号 '+b.name+(b.fed?' 已喂过':s.target===b?' 金圈双倍分':' 尚未喂过'))
  })
 }
 function finish(){
  const s=round;
  s.done=true;ui.dataset.mode='result';halo.visible=false;
  const best=max(s.best,s.score),health=s.n===5?2:s.n>=3?1:0;
  putItem('duck-best',best);
  const diary=s.n===birds.length?awardStage('visit','ducks'):'';
  if(s.n>0)chapterPath.note('ducks');
  advance(5,false);progress.health+=health;save();
  const title=s.score===100?'全都按顺序吃到了！':s.n===5?'五只鸭子都吃饱了':s.n?'下次也要来呀':'再靠近一点试试';
  $('dpEnd').innerHTML='<article><div>天鹅池　·　投食记录</div><h2>'+title+'</h2><p>喂到 '+s.n+' 只　·　'+s.score+' 分　·　最高 '+best+' 分<br>度过 5 分钟'+(health?'　活力 +'+health:'')+(diary?'<br>'+esc(diary):'')+'</p><button id="dpBack">回到岸边</button>　<button id="dpAgain">再玩一次</button></article>';
  for(const b of birds)b.pin.disabled=true;
  $('dpExit').disabled=true;$('dpEnd').hidden=false;
  $('dpBack').onclick=leave;$('dpAgain').onclick=again;
  $('dpAgain').focus({preventScroll:true})
 }
 function again(){
  const order=birds.slice();
  for(let j=order.length-1;j>0;j--){const k=floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
  round={score:0,left:7,n:0,best:clamp(Number(getItem('duck-best',0))||0,0,100),target:order[0],order,shot:null,done:false};
  clearEffects();
  for(const b of birds){b.fed=false;b.pin.disabled=false}
  $('dpExit').disabled=false;
  $('dpEnd').hidden=true;ui.dataset.mode='ready';ui.focus({preventScroll:true});updateScore();hint()
 }
 function leave(){
  if(!ui)return;
  removeEventListener('keydown',key,true);
  clearEffects();round=null;ui.remove();ui=null;
  for(const b of birds){b.pin=null;b.fed=false}
  $('hud').hidden=false;
  if(menu==='ducks')closeMenu();
  move(0);hud()
 }
 function key(e){
  if(!ui||e.ctrlKey||e.altKey||e.metaKey||portraitPaused)return;
  e.stopImmediatePropagation();
  if(e.code==='Tab'||(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code)))return;
  e.preventDefault();
  if(e.repeat)return;
  if(e.code==='Escape')leave();
  else if(round.done){if(['Space','Enter'].includes(e.code))again()}
  else if(/^(Digit|Numpad)[1-5]$/.test(e.code))throwAt(0,0,birds[Number(e.code.slice(-1))-1])
 }
 function startGame(){
  if(ui||air||portraitPaused)return;
  if(!near())return walkGuide.to('swan',0,0,'天鹅池南岸','喂鸭子',startGame,{at:[X,bank],near,group:'湖畔活动'});
  closeMenu();start();manual=null;
  mark('swan');
  menu='ducks';$('hud').hidden=true;
  ui=document.createElement('div');ui.id='ducksUI';ui.tabIndex=-1;ui.setAttribute('aria-label','天鹅池喂鸭子，按数字键选择鸭子，按 Esc 退出');
  ui.innerHTML=style+
   '<header><div class="dpCard"><b>天鹅池<span class="dpLong"> · 喂鸭子</span></b><i class="dpRule"></i><span id="dpProgress"></span><span id="dpScore"></span></div>'+
   '<div class="dpCard"><div id="dpFood">'+'<i></i>'.repeat(7)+'</div><span id="dpRemain"></span></div>'+
   '<button id="dpExit" class="dpCard dpPill">退出</button></header>'+
   '<footer><div class="dpCard dpPill"><b id="dpHint" aria-live="polite"></b><i class="dpRule"></i><em id="dpHelp"></em></div></footer>';
  for(const b of birds){
   const pin=b.pin=document.createElement('button');
   pin.className='dpNumber';pin.dataset.duck=b.i+1;pin.innerHTML='<span></span>';
   pin.onclick=()=>throwAt(0,0,b);ui.appendChild(pin)
  }
  const done=document.createElement('section');done.id='dpEnd';done.hidden=true;done.setAttribute('role','dialog');
  done.setAttribute('aria-modal','true');done.setAttribute('aria-label','投食记录');ui.appendChild(done);
  ui.onpointerdown=e=>{
   if(e.target!==ui||e.button!==0||!e.isPrimary)return;
   e.preventDefault();throwAt(e.clientX-playView.x,e.clientY-playView.y)
  };
  document.body.appendChild(ui);$('dpExit').onclick=leave;
  addEventListener('keydown',key,true);again();tick(0)
 }
 function tick(dt){
  if(ui&&menu!=='ducks'){leave();return}
  if(!round&&menu)return;
  group.visible=!!round||!!air||dist(X,Z,P.x,P.z)<54;
  if(!group.visible)return;
  age+=dt;
  sheen.material.uniforms.clock.value=age;
  sheen.material.uniforms.sun.value=.27+.73*min(1,sun.intensity*.49);
  if(round&&!round.done)feed(dt);
  for(const b of birds)pose(b,dt,round?.shot);
  if(!round)return;
  if(round.target&&!round.done){
   const b=round.target;
   halo.visible=true;halo.position.set(b.x,waterY+.012,b.z);
   halo.scale.setScalar(.726+.059*sin(4.3*age))
  }
  gameSec+=dt;people(dt);lighting();castTick();weatherTick(dt);
  camFeed.aspect=playView.w/playView.h;camFeed.fov=max(51,2*Math.atan(.684/camFeed.aspect)*180/PI);
  camFeed.position.set(X,2.94,Z);camFeed.rotation.set(-.366,0,0);
  camFeed.updateProjectionMatrix();sky.position.copy(camFeed.position);
  drawCampus(camFeed);
  for(const b of birds){
   const [x,y]=screen(b.x,.83*b.size+.114,b.z);
   b.pin.style.transform='translate('+Math.round(x)+'px,'+Math.round(y-min(18,playView.h*.031))+'px)'
  }
 }
 return {near,tick,start:startGame,complete:()=>!!round?.done&&round.n===birds.length}
})();

