// Original 96-second instrumental loop. Audio starts with a user gesture.
const schoolMusic=(()=>{
 const sample=document.getElementById('listenMusic');
 const player=new Audio(); player.id='campusBgm';player.preload='none';player.loop=true;
 player.setAttribute('playsinline','');player.setAttribute('aria-hidden','true');
 const src='__CAMPUS_SONG__';
 document.body.appendChild(player);
 const key='yj-game-music-v1';
 let prefs;try{prefs=JSON.parse(localStorage.getItem(key))}catch{}
 let volume=Number.isFinite(prefs?.volume)?Math.max(0,Math.min(100,Math.round(prefs.volume))):18;
 let enabled=sample?false:prefs?.on!==false,unlocked=false,attempt=0,blocked=false,pausedForVideo=false;
 let ctx,control;
 function protectVolume(){
  // Some mobile media implementations ignore element.volume. In those browsers
  // route the same media source through a gain stage once playback is allowed.
  try{player.volume=volume/100}catch{}
  if(!unlocked)return;
  if(!ctx&&Math.abs(player.volume-volume/100)>.005){
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    control=ctx.createGain();ctx.createMediaElementSource(player).connect(control);control.connect(ctx.destination)
   }catch{control=null}
  }
  if(control)control.gain.setTargetAtTime(volume/100,ctx.currentTime,.045);
  if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
 }
 function storePrefs(){if(!sample)try{localStorage.setItem(key,JSON.stringify({on:enabled,volume}))}catch{}}
 function update(){
  const on=enabled&&!blocked,btn=document.getElementById('bgmToggle'),out=document.getElementById('musicReadout');
  if(btn){btn.setAttribute('aria-pressed',String(on));btn.textContent=blocked?'重试播放':on?'音乐已开':'音乐已关'}
  if(out)out.textContent=volume+'%';
  if(sample){
   sample.setAttribute('aria-pressed',String(on));
   const label=blocked?'重试试听':on?'暂停音乐':'试听配乐';
   sample.setAttribute('aria-label',label+'《风过课桌》');
   sample.querySelector('span').textContent=label;
   document.getElementById('listening').hidden=!on
  }
 }
 function sync(){
  const token=++attempt;
  if(!unlocked||!enabled||document.hidden||pausedForVideo||volume===0){player.pause();update();return}
  protectVolume();blocked=false;if(!player.src)player.src=src;
  update();
  player.play().catch(()=>{if(attempt===token){blocked=true;update()}})
 }
 function toggle(){
  unlocked=true;enabled=blocked||!enabled;blocked=false;if(enabled&&!volume){volume=18;const s=document.getElementById('bgmVolume');if(s)s.value=volume}
  storePrefs();sync()
 }
 function level(n){
  volume=Math.min(100,Math.max(0,Math.round(Number(n)||0)));enabled=volume>0;unlocked=true;
  protectVolume();update();storePrefs();
  if(player.paused===enabled||blocked)sync()
 }
 function first(e){
  if((unlocked&&!blocked)||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('#bgmToggle,#bgmVolume'))return;
  unlocked=true;sync()
 }
 if(sample){
  sample.addEventListener('click',toggle);
  document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO'){pausedForVideo=true;sync()}},true);
  document.getElementById('modal').addEventListener('close',()=>{if(pausedForVideo){pausedForVideo=false;sync()}})
 }else{
  for(const ev of ['pointerdown','touchend','keydown','click'])document.addEventListener(ev,first,{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{attempt++;player.pause()});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 protectVolume();update();
 function card(){
  return '<div class="card musicPanel"><div class="row between"><div><strong>风过课桌</strong><div class="muted">校园配乐 · 钢琴与尼龙弦吉他</div></div><button class="btn" type="button" id="bgmToggle" aria-pressed="'+(enabled&&!blocked)+'" onclick="schoolMusic.toggle()">'+(blocked?'重试播放':enabled?'音乐已开':'音乐已关')+'</button></div><label class="row line" for="bgmVolume">音乐音量<input type="range" min="0" max="100" value="'+volume+'" id="bgmVolume" oninput="schoolMusic.level(this.value)"><output id="musicReadout" for="bgmVolume">'+volume+'%</output></label></div>'
 }
 return {card,toggle,level}
})();
