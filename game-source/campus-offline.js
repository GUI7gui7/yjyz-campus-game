'use strict';
const scope=self.registration.scope;
const prefix='yj-diary-'+scope+'-';
const cacheName=prefix+'__REV__';
const home=new URL('index.html',scope).href;
const icon=new URL('favicon.svg',scope).href;
async function stage() {
 // Pages redirects /index.html to the directory URL. Fetch that URL directly.
 const r=await fetch(scope,{cache:'no-cache'});
 if(!r.ok || r.redirected || !r.headers.get('content-type')?.includes('text/html'))throw new Error('Index unavailable');
 const body=await r.clone().text();
 if(!body.includes('阳江一中 · 校园日记') || !body.includes('drawCampus(cam)'))throw new Error('Missing game');
 const c=await caches.open(cacheName);
 await c.put(home,r);
 await c.add(icon);
 await self.skipWaiting();
}
self.addEventListener('install',ev=>ev.waitUntil(stage()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const n of await caches.keys()) if(n.startsWith(prefix)&&n!==cacheName)await caches.delete(n);
 await self.clients.claim();
})()));
self.addEventListener('fetch',ev=>{
 const r=ev.request;
 if(r.method!=='GET')return;
 const url=new URL(r.url);
 url.search='';url.hash='';
 const page=(url.href===scope||url.href===home)&&r.mode==='navigate';
 if(!page&&url.href!==icon)return;
 ev.respondWith(fetch(r).catch(async err=>{
   const item=await (await caches.open(cacheName)).match(page?home:icon);
   if(!item)throw err;
   return item;
 }));
});
