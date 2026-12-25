/* Literacy Studio offline shell. Only public app files are cached; translations and learner records are never cached here. */
const CACHE='literacy-premium-app-20261225-v1';
const APP=new URL('./index.html',self.registration.scope).href;
const ASSETS=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(xs=>Promise.all(xs.filter(x=>x.startsWith('literacy-premium-app-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin)return;
 const allowed=ASSETS.some(x=>new URL(x,self.registration.scope).href===u.href);
 const root=u.href===self.registration.scope;
 if(r.mode==='navigate'&&(allowed||root)){
  event.respondWith(fetch(r).then(res=>{if(!res.ok)throw new Error('HTTP '+res.status);return res}).catch(()=>caches.open(CACHE).then(c=>c.match(APP))));return;
 }
 if(allowed)event.respondWith(caches.open(CACHE).then(c=>c.match(r).then(v=>v||fetch(r))));
});
