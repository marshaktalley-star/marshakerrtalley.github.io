/* Marsha Kerr Talley — Literacy Studio
   Offline shell for the ONE canonical page, and no other website page.
   Learner records are retained by the Studio profile store and are never cached here. */
const CACHE='mkt-literacy-studio-shell-20261225-v1';
const SCOPE=new URL(self.registration.scope);
const APP=new URL('/literacy-studio.html',SCOPE.origin).href;
const ASSETS=['/literacy-studio.html','/literacy-studio.webmanifest','/literacy-studio-icon-192.png','/literacy-studio-icon-512.png'];
const SAFE_SCOPE=SCOPE.pathname==='/literacy-studio.html';
self.addEventListener('install',event=>{
 if(!SAFE_SCOPE){event.waitUntil(self.skipWaiting());return}
 event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 if(!SAFE_SCOPE){event.waitUntil(self.registration.unregister());return}
 event.waitUntil(caches.keys().then(xs=>Promise.all(xs.filter(x=>x.startsWith('mkt-literacy-studio-shell-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 if(!SAFE_SCOPE)return;
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==SCOPE.origin)return;
 if(req.mode==='navigate'&&url.pathname==='/literacy-studio.html'){
  event.respondWith((async()=>{
   try{
    const res=await fetch(req,{cache:'no-cache'});
    if(!res.ok||res.redirected)throw Error('Studio page unavailable');
    try{const c=await caches.open(CACHE);await c.put(APP,res.clone())}catch(e){console.warn('Offline refresh unavailable',e)}
    return res;
   }catch(e){
    const c=await caches.open(CACHE);
    return (await c.match(APP))||new Response('Literacy Studio is not available offline yet. Reconnect and try again.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }
 // Requests from the Studio for its own static resources only. Unrelated website and external resources are not intercepted.
 if(ASSETS.includes(url.pathname))event.respondWith(caches.open(CACHE).then(c=>c.match(req).then(v=>v||fetch(req))));
});
