const CACHE='guardia-civil-v6';
const ASSETS=['./','index.html','app.css?v=6','app.js?v=6','manifest.webmanifest','icon.svg','data/preguntas-1-12.json?v=6','data/preguntas-13-23.json?v=6','data/lenguas.json?v=6'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('guardia-civil-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request).then(r=>{const copia=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copia));return r}).catch(()=>caches.match(e.request)))});
