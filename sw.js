/* FlowSpeek service worker: makes the app installable and shows push notifications. */
const CACHE='fs-shell-v1',HOME=new URL('./',self.registration.scope).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* Pages: always try the network first, so a new version is never hidden behind an old cached one. */
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(HOME,c))}return res})
  .catch(()=>caches.match(HOME).then(m=>m||new Response('You are offline. Open FlowSpeek again when you have internet.',{status:503,headers:{'Content-Type':'text/plain'}}))))});
/* Push: the server sends only a title, a short line and a page. Never message text. */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(cs.some(c=>c.visibilityState==='visible'&&c.focused))return;   /* app is open in front: the in-app alerts already cover it */
  await self.registration.showNotification(d.title||'FlowSpeek',{body:d.body||'',tag:d.tag||undefined,icon:'icon-192.png',data:{page:d.page||'home'}})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const page=(e.notification.data&&e.notification.data.page)||'home';
 e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true}),c=cs[0];
  if(c){await c.focus();c.postMessage({t:'nav',page});return}
  await self.clients.openWindow(HOME+'#'+page)})())});
