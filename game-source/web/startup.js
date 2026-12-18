// Inline in the small website shell so a stalled script can still be retried.
(()=>{
 const panel=document.getElementById('loading');
 const status=document.createElement('small');
 status.setAttribute('role','status');
 status.textContent='正在加载校园…';
 const retry=document.createElement('button');
 retry.type='button';
 retry.className='go';
 retry.hidden=true;
 retry.textContent='重新加载';
 retry.onclick=()=>location.reload();
 panel.append(status,retry);

 function report(message){
  // The renderer replaces the panel with specific help if WebGL is unavailable.
  if(panel.hidden||!status.isConnected)return;
  status.textContent=message;
  retry.hidden=false;
 }
 const slow=setTimeout(()=>report('网络较慢，仍在加载。可以继续等待或重试。'),6000);
 function failed(event){
  if(event.target!==window&&event.target.tagName!=='SCRIPT')return;
  clearTimeout(slow);
  report(event.target===window?'校园启动遇到问题，请重新加载。':'游戏资源下载失败，请检查网络后重试。');
 }
 window.addEventListener('error',failed,true);
 window.addEventListener('load',()=>{
  clearTimeout(slow);
  window.removeEventListener('error',failed,true);
  if(!panel.hidden){
   if(retry.hidden)report('校园没有启动，请重新加载。');
   return;
  }
  if(window.isSecureContext&&location.protocol!=='file:'&&'serviceWorker' in navigator){
   navigator.serviceWorker.register('./campus-offline.js',{scope:'./'}).catch(()=>{});
  }
 },{once:true});
})();
