// Cache only the demo assets. Recordings, serial frames and exports never enter this cache.
const cacheName='pulmowarn-demo-v2-github1';
const files=['./','./index.html','./app.js','./core.js','./model.js','./lab.js','./pitch.js','./monitor.js','./style.css','./LICENSE.txt',...['logo.svg','dev.ttf','manrope.ttf','lungs.webp','patch.webp','synthetic_normal_breath.wav','synthetic_rhonchi.wav','synthetic_speech_artefact.wav'].map(x=>'./assets/'+x)];
const allowed=new Set(files.map(s=>new URL(s,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(files);await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('pulmowarn-demo-')&&name!==cacheName)await caches.delete(name);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const r=event.request;
 if(r.method!=='GET'||!allowed.has(r.url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const saved=await cache.match(r.url);
  if(!saved)return fetch(r);
  const match=/^bytes=(\d+)-(\d*)$/.exec(r.headers.get('range')||'');
  if(!match)return saved;
  const data=await saved.arrayBuffer(),start=+match[1],end=match[2]?Math.min(+match[2],data.byteLength-1):data.byteLength-1;
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.byteLength}});
  return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':saved.headers.get('Content-Type'),'Content-Length':String(end-start+1),'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength}})
 })())
});
