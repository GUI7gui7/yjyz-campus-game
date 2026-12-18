// Overnight rest. The original tomorrow() owns the school calendar, diary,
// homework and rewards. This scene changes the camera, never the day counter.
const bedtime=(()=>{
 let active=null;
 const style=document.createElement('style');
 style.textContent=`
 .bedHead{display:flex;align-items:center;gap:10px;color:#53697a;font-size:13px;line-height:1.4;margin:6px 0 1px}
 .bedHead:after{content:"";height:1px;flex:1;background:#d2dfe0}
 .bedOptions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
 .bedOptions button{position:relative;text-align:left;overflow:hidden;padding:14px 15px;line-height:1.4;border-radius:15px;background:linear-gradient(128deg,#173353,#325979);color:#fff}
 .bedOptions button+button{background:linear-gradient(130deg,#125756,#23766e)}
 .bedOptions svg{display:block;color:#ffdc97;margin-bottom:7px}
 .bedOptions small{display:block;color:#dbf2f3;margin-top:4px;font-size:12px}
 .bedOptions button:hover{filter:brightness(1.12)}
 .bedOptions button:after{content:"";position:absolute;right:-30px;top:-47px;width:100px;height:100px;border-radius:50%;box-shadow:0 0 0 1px #ffffff24,0 0 0 10px #ffffff0a,0 0 0 21px #ffffff08}
 #bedScene{position:fixed;inset:0;z-index:20;isolation:isolate;display:flex;flex-direction:column;justify-content:space-between;color:white;padding:clamp(18px,5vh,56px) max(5vw,env(safe-area-inset-right)) max(4.6vh,env(safe-area-inset-bottom)) max(5vw,env(safe-area-inset-left));background:linear-gradient(180deg,#081c31a6,transparent 34%,transparent 51%,#041c2bd6);overflow:auto;overscroll-behavior:contain;user-select:none;line-height:1.5}
 #bedScene:before,#bedScene:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:-1}
 #bedScene:before{background:radial-gradient(ellipse at 79% 0,#ffdc8e64,transparent 59%),linear-gradient(127deg,#ffcc8530,transparent 70%);opacity:1;transition:opacity .65s}
 #bedScene:after{background:linear-gradient(#0b1733e8,#102946ef);opacity:0;transition:opacity .68s ease-out}
 #bedScene[data-phase=night]:before{opacity:0}
 #bedScene[data-phase=night]:after{opacity:1;animation:bedDark 1.35s ease-out both}
 @keyframes bedDark{0%{opacity:.28}86%,100%{opacity:1}}
 #bedScene .bdTop,#bedScene .bdTime,#bedScene .bdActions,#bedScene .bdFoot{display:flex;gap:14px;align-items:center}
 #bedScene .bdTop,#bedScene .bdFoot{justify-content:space-between}
 #bedScene .bdTop{align-items:flex-start}
 #bedScene .bdTime{font-size:clamp(34px,5vw,64px);line-height:1.12;font-weight:650;letter-spacing:-.04em;font-variant-numeric:tabular-nums;text-shadow:0 2px 14px #17304077}
 #bedScene .bdTime svg{color:#ffe3a1;width:.8em;height:.8em;stroke-width:1.45}
 #bedScene .bdPlace{font-size:clamp(13px,1.5vw,17px);margin-top:7px;text-shadow:0 1px 7px #051624}
 #bedScene .bdFoot{width:min(1060px,100%);padding:22px 26px;align-self:center;border-radius:21px;background:linear-gradient(116deg,#122d40f7,#16444bf2);border:1px solid #ffffff4f;box-shadow:0 12px 56px #001a2e3d;backdrop-filter:blur(14px)}
 #bedScene .bdText{flex:1;min-width:0}
 #bedScene .bdWho{font-size:14px;font-weight:700;color:#ffda90;display:flex;align-items:center;gap:9px}
 #bedScene .bdWho:before{content:"";width:18px;height:2px;background:#f3cb7f}
 #bedScene .bdLine{font-size:clamp(17px,1.6vw,22px);font-weight:550;line-height:1.55;margin-top:6px;overflow-wrap:anywhere}
 #bedScene .bdNext{font-size:13px;color:#bfe1e1;margin-top:7px;overflow-wrap:anywhere}
 #bedScene .bdActions{gap:9px;flex-wrap:wrap;justify-content:flex-end}
 #bedScene button{min-height:46px;padding:10px 18px;color:#f9ffff;background:#ffffff13;border:1px solid #ffffff42;border-radius:13px;font-size:15px;white-space:nowrap;font-weight:600}
 #bedScene #bedRise{background:#ffdb98;color:#263843;border-color:#fff0c6}
 #bedScene #bedSkip{background:#10253e77}
 #bedScene button:hover{filter:brightness(1.1);border-color:#ffe1a8}
 #bedScene[data-phase=night] .bdFoot{background:none;backdrop-filter:none;border-color:transparent;box-shadow:none;text-align:center}
 #bedScene[data-phase=night] .bdWho{justify-content:center}
 #bedScene[data-phase=night] .bdWho:before{display:none}
 #bedScene[data-phase=night] .bdActions{display:none}
 @media(max-height:560px),(max-width:935px){
  .bedOptions button{padding:10px 12px}.bedOptions svg{display:inline-block;width:18px;height:18px;vertical-align:middle;margin:0 8px 2px 0}
  #bedScene{padding:14px max(17px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(17px,env(safe-area-inset-left))}
  #bedScene .bdTime{font-size:34px;gap:8px}#bedScene .bdPlace{margin-top:3px;font-size:13px}
  #bedScene .bdFoot{padding:11px 15px;border-radius:16px;gap:12px}
  #bedScene .bdLine{font-size:16px;line-height:1.38;margin-top:4px}
  #bedScene .bdWho,#bedScene .bdNext{font-size:12px}#bedScene .bdNext{margin-top:4px}
  #bedScene button{padding:7px 11px;font-size:14px;min-height:41px;border-radius:10px}
  #bedScene .bdActions{gap:6px}
 }
 @media(max-width:725px){
  #bedScene .bdFoot{display:block}#bedScene .bdActions{margin-top:8px}
  #bedScene .bdActions button{flex:1}
  #bedScene .bdNext{display:none}
 }
 @media(prefers-reduced-motion:reduce){
  #bedScene:after,#bedScene:before,#bedScene[data-phase=night]:after{animation:none;transition:none}
 }`;
 document.head.appendChild(style);
 const art=path=>'<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
 const moon=art('<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="M17 2v6M14 5h6M21 9v3M19.5 10.5h3"/>');
 const sunup=art('<path d="M2 17h20M5 21h14M6.5 17a5.5 5.5 0 0 1 11 0M12 3v4M4 7l2.5 2.5M20 7l-2.5 2.5M1 12.5l2 .6M23 12.5l-2 .6"/>');
 const friends=art('<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 5 0 0 1 14 0v2M16 4a4 4 0 0 1 0 8M18 15q4 1 4 6"/>');
 function options(){
  const d=(day+1)%5;
  return '<div class="bedHead">睡到下一个上学日　'+daynames[d]+' '+fmt(week[d][0].a)+'</div>'+
   '<div class="bedOptions"><button id="bedSelf" onclick="bedtime.begin(false)">'+moon+'<b>自己醒来</b><small>把闹钟放在枕边</small></button>'+
   '<button id="bedFriend" onclick="bedtime.begin(true)">'+friends+'<b>请舍友叫醒</b><small>约好明早一起出门</small></button></div>'
 }
 function open(){
  if(active)return;
  const home=room();
  if(activeB!==home.b||!inside(activeB)||!roomAt(activeB))
   return walkGuide.to(home.b.id,home.level,home.room,'','回寝室休息',open,{group:'今晚就寝'});
  modal(menu==='sleep'?'sleep':'bedPlan','今晚怎么睡？','醒来地点 · '+home.b.name+' '+home.level+'0'+home.room+' 室',options())
 }
 function room(forRoute=false){
  if(!forRoute&&activeB?.kind==='dorm'&&inside(activeB)&&roomAt(activeB))
   return {b:activeB,level:activeF,room:roomAt(activeB)};
  const p=yearProfile(),night=week[day].find(it=>byId[it.place]?.kind==='dorm'&&/就寝|晚寝|熄灯|夜宿|睡觉/.test(it.name));
  if(night)return {b:byId[night.place],...destination(byId[night.place],night)};
  return {b:byId[p.dorm],level:p.dormLevel,room:p.dormRoom}
 }
 function begin(friend){
  if(active||!['sleep','bedPlan'].includes(menu))return;
  const s=active={friend,phase:'night',before:daynames[day]+' · '+fmt(time),home:room(),
   name:String(character.name||'同学'),dozed:false,answered:false,short:matchMedia('(prefers-reduced-motion: reduce)').matches};
  // Settle once, at the original bed, while the original menu/location are
  // intact. Any teacher dialogue it opens remains in #overlay for after rising.
  tomorrow();
  s.pending=menu;s.reward=$('toast').textContent;
  const {b,level,room:n}=s.home;
  go(b.id,level,n);
  walkGuide.release('dorm');
  dormLife.awake();
  campusSave.write();
  menu='bedtime';$('hud').hidden=true;
  s.place=b.name+' · '+level+'0'+n+' 室';
  const cx=roomXs(b,level)[n-1],y=(level-1)*H;
  const at=(u,h,v)=>{
   const [x,z]=pointAt(b,cx+u,-7.9+v);return new T.Vector3(x,y+h,z)
  };
  // The lower bunk beside the door. Keep the walking capsule in the aisle.
  s.eye=at(1.052,.827,2.918);s.focus=at(-.32,1.06,.792);
  if(friend){
   const actor=s.actor=makeStudent(b.id==='d2'?3:b.id==='d1'?6:2);
   actor.name='bedtime-roommate';actor.position.copy(at(.065,0,1.565));
   actor.rotation.y=Math.atan2(s.eye.x-actor.position.x,s.eye.z-actor.position.z);
   actor.traverse(o=>o.castShadow=false);scene.add(actor)
  }
  b.shell.visible=true;people(0);castTick();
  const view=s.view=document.createElement('section');
  view.id='bedScene';view.setAttribute('role','dialog');view.setAttribute('aria-modal','true');
  view.setAttribute('aria-label','寝室里的夜晚与清晨');
  document.body.appendChild(view);
  view.addEventListener('click',e=>{
   const button=e.target.closest('button');
   if(!button||!view.contains(button)||s!==active||portraitPaused)return;
   act(s,button.id)
  });
  show(s);
  s.timer=setTimeout(()=>{if(active===s&&s.phase==='night')dawn(s)},s.short?200:1450)
 }
 function render(s){
  if(s!==active||portraitPaused)return;
  const dark=s.phase==='night';
  lighting();weatherTick(0);
  if(dark){hemi.color.set(0xa6b9ed);hemi.intensity=.77;sun.intensity=.12}
  cam.position.copy(s.eye);cam.lookAt(s.focus);
  if(dark)cam.rotateZ(-.083);
  sky.position.copy(cam.position);
  if(s.actor){
   s.actor.visible=!dark;
   s.actor.userData.pose(0,0,s.dozed?1.48:s.answered?1.18:.86)
  }
  drawCampus(cam)
 }
 function snooze(){
  // A custom schedule may have a very short first slot. Never skip that
  // slot or roll through midnight a second time.
  return Math.max(0,Math.min(5,Math.floor(Math.min(1440,now().b)-time-1)))
 }
 function show(s){
  const night=s.phase==='night',name=s.name;
  const who=night?(s.friend?'上铺的舍友':'熄灯以后'):s.friend?'上铺的舍友':'枕边的闹钟';
  const line=night?(s.friend?'“放心睡吧，明早我下床的时候叫你。”':'闹钟定好了。走廊里的脚步声渐渐远了。'):
   s.friend?(s.dozed?'“时间到啦！我在门口等你，一起下楼吧。”':s.answered?'“那我先去装水。对了，你的水杯还在床头。”':'“'+name+'，醒一醒！我都叠好被子啦，今天一起下楼吗？”'):
    (s.dozed?'闹钟又响了。你伸了个懒腰，准备掀开被子。':'闹钟响了两声。窗外透进一线晨光，走廊里有人轻轻关上了门。');
  const min=snooze(),it=now();
  const next=night?'下一个上学日 · '+daynames[day]+' '+fmt(time):
    (s.pending==='homework'?'起床后，班主任有话和你说。':fmt(it.a)+'　'+it.name+'　·　'+destText(it,byId[it.place]));
  s.view.dataset.phase=s.phase;
  s.view.innerHTML='<div class="bdTop"><div><div class="bdTime">'+(night?moon:sunup)+
   '<span id="bedClock">'+(night?'晚安':fmt(time))+'</span></div><div class="bdPlace">'+
   esc(night?s.before:daynames[day])+'　/　'+esc(s.place)+'</div></div>'+
   (night?'<button id="bedSkip">跳过，直接醒来</button>':'')+'</div>'+
   '<div class="bdFoot"><div class="bdText" aria-live="polite"><div class="bdWho">'+who+'</div>'+
   '<div class="bdLine" id="bedLine">'+esc(line)+'</div><div class="bdNext">'+esc(next)+'</div></div>'+
   '<div class="bdActions">'+(!night?[
    s.friend&&!s.answered&&!s.dozed?'<button id="bedReply">好呀，等我！</button>':'',
    !s.dozed&&min?'<button id="bedDoze">再眯 '+min+' 分钟</button>':'',
    '<button id="bedRise">起床</button>'
   ].join(''):'')+'</div></div>';
  render(s);
  $(night?'bedSkip':'bedRise').focus({preventScroll:true})
 }
 function dawn(s){
  if(active!==s||s.phase!=='night')return;
  clearTimeout(s.timer);s.phase='morning';
  if(!s.friend){tone(740,.14,0,.021);tone(880,.16,.18,.019)}
  show(s)
 }
 function finish(s){
  if(s!==active)return;
  active=null;clearTimeout(s.timer);
  s.view.remove();if(s.actor)scene.remove(s.actor);
  $('hud').hidden=false;
  menu=s.pending;$('overlay').hidden=!menu;
  resetMotion();move(0);lighting();weatherTick(0);castTick();hud();drawCampus(cam);
  if(menu)$('close').focus({preventScroll:true});
  else toast(s.reward);
  campusSave.write(true)
 }
 function act(s,id){
  if(s!==active)return;
  if(s.phase==='night'){if(id==='bedSkip')dawn(s);return}
  if(id==='bedRise')return finish(s);
  if(id==='bedReply'&&s.friend&&!s.answered&&!s.dozed){
   s.answered=true;s.phase='reply';show(s)
  }else if(id==='bedDoze'&&!s.dozed&&snooze()){
   s.dozed=true;advance(snooze(),false);s.phase='snooze';show(s)
  }
 }
 window.addEventListener('keydown',e=>{
  const s=active;if(!s||e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopImmediatePropagation();
  if(portraitPaused)return;
  if(e.code==='Tab'){
   const items=[...s.view.querySelectorAll('button')],i=items.indexOf(document.activeElement);
   e.preventDefault();items[(i+items.length+(e.shiftKey?-1:1))%items.length].focus();return
  }
  e.preventDefault();
  if(e.repeat)return;
  if(['Escape','KeyE','Enter','Space'].includes(e.code)){
   const button=['Enter','Space'].includes(e.code)&&s.view.contains(document.activeElement)?document.activeElement.id:'';
   act(s,button||(s.phase==='night'?'bedSkip':'bedRise'))
  }
 },true);
 window.addEventListener('resize',()=>{const s=active;if(s)requestAnimationFrame(()=>render(s))});
 return {open,options,begin,room,active:()=>!!active}
})();
