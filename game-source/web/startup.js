// Inline in the small website shell so a stalled script can still be retried.
// This runs before the game bundle, so it owns the first screen the player
// ever sees. It must never depend on the game having loaded.
(()=>{
 const panel=document.getElementById('loading');
 const status=document.createElement('small');
 status.setAttribute('role','status');
 status.hidden=true;
 const retry=document.createElement('button');
 retry.type='button';
 retry.className='go';
 retry.hidden=true;
 retry.textContent='重新加载';
 // A plain reload can replay the same broken cache. Clearing the site data
 // first gives the player a genuinely clean start.
 async function clean(){
  try{
   if(navigator.serviceWorker){
    const regs=await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map(r=>r.unregister()));
   }
  }catch(e){}
  try{
   if(window.caches){
    const keys=await caches.keys();
    await Promise.all(keys.map(k=>caches.delete(k)));
   }
  }catch(e){}
 }
 retry.onclick=async()=>{
  retry.disabled=true;
  retry.textContent='正在清理并重试…';
  await clean();
  try{localStorage.removeItem('yj-game-started')}catch(e){}
  location.reload();
 };
 panel.append(status,retry);

 let settled=false;
 // Tracks how many automatic repairs already ran, so a genuinely broken
 // network cannot put the player in a reload loop.
 const REPAIR='yj-game-repair';
 function report(message,canRetry=true,soft=false){
  // The renderer replaces the panel with specific help if WebGL is unavailable.
  if(!panel||!status.isConnected)return;
  // A slow network is not a verdict, so it must not lock out a later report.
  if(settled&&!soft)return;
  settled=!soft;
  status.hidden=false;
  const tail=canRetry?'，请检查网络后重试。':'。';
  status.textContent=message.replace(/[。.]$/,'')+tail;
  retry.hidden=!canRetry;
  if(canRetry)retry.disabled=false;
  // The title screen sits above the loading panel. Let it show the same
  // problem, so the player is not left reading a message on a panel that
  // the title screen covers. A slow network is not a failure, so the title
  // screen keeps waiting instead of giving up. The title screen script runs
  // after this one, so the lookup has to wait a tick. A plain event keeps
  // the two scripts from overwriting each other's handler.
  if(!soft){
   try{
    setTimeout(()=>{
     try{ window.dispatchEvent(new CustomEvent('campus-problem',{detail:message})); }catch(e){}
    },0);
   }catch(e){}
  }
 }
 // The game bundle reports success once the campus is actually running.
 // The title screen owns the matching handler, so this only forwards the
 // signal through an event and never overwrites the title screen's own.
 window.addEventListener('campus-loaded',()=>{
  settled=true;
  status.textContent='校园已就绪';
  retry.hidden=true;
  // The campus is running, so the loading panel has nothing left to say.
  // The bundle hides it as well; doing it here keeps the wording honest
  // even if that step is the one that failed earlier.
  try{if(panel&&!panel.hidden)panel.hidden=true}catch(e){}
  try{sessionStorage.removeItem(REPAIR)}catch(e){}
 });

 const slow=setTimeout(()=>report('网络较慢，仍在加载。可以继续等待或重试。',true,true),6000);
 // The page and the bundle are versioned together, but a player can hold on
 // to an older page while the CDN already serves the newer bundle. The
 // integrity hash then no longer matches and the browser refuses to run the
 // script, which would strand the player on the loading screen forever.
 // One automatic clean reload repairs that without asking the player anything.
 let repairing=false;
 async function repair(){
  if(repairing)return;
  repairing=true;
  let attempts=0;
  try{attempts=Number(sessionStorage.getItem(REPAIR)||0)}catch(e){}
  if(attempts>=2)return;
  try{sessionStorage.setItem(REPAIR,String(attempts+1))}catch(e){return}
  if(status&&status.isConnected)status.textContent='正在更新校园资源…';
  if(attempts>0)await clean();
  if(!panel.hidden)location.reload();
 }
 function failed(event){
  if(event.target!==window&&event.target.tagName!=='SCRIPT')return;
  clearTimeout(slow);
  const tag=event.target;
  const name=tag&&tag.src?tag.src.split('/').pop():'';
  if(name.includes('three.js')||name.includes('campus.js'))setTimeout(repair,500);
  if(name.includes('campus.js'))
   report('游戏资源下载失败。');
  else if(name.includes('three.js'))
   report('三维引擎加载失败。');
  else
   report(event.target===window?'校园启动遇到问题。':'游戏资源下载失败。');
 }
 window.addEventListener('error',failed,true);
 window.addEventListener('unhandledrejection',failed,true);
 window.addEventListener('load',()=>{
  clearTimeout(slow);
  window.removeEventListener('error',failed,true);
  window.removeEventListener('unhandledrejection',failed,true);
  if(panel&&!panel.hidden){
   if(retry.hidden)report('校园没有启动，请重新加载。');
   return;
  }
  // The bundle ran, so the version pair is good now.
  try{sessionStorage.removeItem(REPAIR)}catch(e){}
  if(window.isSecureContext&&location.protocol!=='file:'&&'serviceWorker' in navigator){
   navigator.serviceWorker.register('./campus-offline.js',{scope:'./'}).catch(()=>{});
  }
 },{once:true});
 // When the integrity hash does not match, the browser refuses the file
 // without raising an error, so the bundle simply never reports in. Give it
 // a moment, then repair the version pair once on the player's behalf.
 setTimeout(()=>{
  if(!settled&&!repairing&&!panel.hidden)report('下载较慢，可以继续等待或重新加载。');
 },25000);
})();
