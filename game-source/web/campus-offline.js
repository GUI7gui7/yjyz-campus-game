'use strict';
const scope=self.registration.scope;
const prefix='yj-diary-'+scope+'-';
const cacheName=prefix+'__REV__';
const manifest=__MANIFEST__;
const assets=new Set(Object.keys(manifest).filter(path=>path!=='./').map(path=>new URL(path,scope).href));
const home=new URL('index.html',scope).href;

async function stage(){
 // Pages redirects /index.html. Cache the directory URL and its exact scripts
 // atomically, keeping the last working cache if a deployment changes mid-load.
 const cache=await caches.open(cacheName);
 await cache.addAll(Object.entries(manifest).map(([path,integrity])=>
  new Request(new URL(path,scope),{integrity,cache:path.includes('?v=')?'force-cache':'no-cache'})
 ));
 await self.skipWaiting();
}
self.addEventListener('install',ev=>ev.waitUntil(stage()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith(prefix)&&n!==cacheName)await caches.delete(n);
 await self.clients.claim();
})()));

async function navigate(request){
 const saved=await caches.match(scope,{cacheName});
 if(!saved)return fetch(request);
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),3000);
 try{
  const response=await fetch(request,{signal:controller.signal});
  if(response.status>=500)return saved;
  if(response.status!==200)return response;
  // A 200 can still stall halfway through the body. Only release a complete page.
  const html=await response.clone().text();
  return html.includes('</html>')?response:saved;
 }catch{
  return saved;
 }finally{
  clearTimeout(timer);
 }
}
self.addEventListener('fetch',ev=>{
 const request=ev.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(assets.has(url.href)){
  ev.respondWith(caches.match(request,{cacheName}).then(hit=>hit||fetch(request)));
  return;
 }
 url.search='';
 if(request.mode==='navigate'&&(url.href===scope||url.href===home)){
  ev.respondWith(navigate(request));
 }
});
