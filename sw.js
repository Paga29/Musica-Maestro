const CACHE='musica-maestro-v60';
const FILES=['./','./index.html','./qrcode.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // música y fuentes van directo a internet
  // red primero, pero si la conexión tarda más de 2,5 s se abre lo guardado (y se actualiza de fondo para la próxima)
  const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r});
  const cached=()=>caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):undefined));
  e.respondWith(new Promise(ok=>{let done=false;const fin=r=>{if(!done&&r){done=true;ok(r)}};
    const t=setTimeout(()=>cached().then(r=>{if(r)fin(r)}),2500);
    net.then(r=>{clearTimeout(t);fin(r)}).catch(()=>{clearTimeout(t);cached().then(r=>fin(r||Response.error()))})}));
  e.waitUntil(net.catch(()=>{}));
});
