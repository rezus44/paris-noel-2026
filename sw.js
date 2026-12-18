const CACHE='paris-noel-web-1.1.8';
const FILES=["./", "./index.html", "./manifest.webmanifest", "./assets/icon-180.png", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/leaflet/LICENSE.txt", "./assets/leaflet/images/layers-2x.png", "./assets/leaflet/images/layers.png", "./assets/leaflet/images/marker-icon-2x.png", "./assets/leaflet/images/marker-icon.png", "./assets/leaflet/images/marker-shadow.png", "./assets/leaflet/leaflet.css", "./assets/leaflet/leaflet.js", "./assets/map-01-202e6951.png", "./assets/map-02-0b671334.png", "./assets/map-03-dc0385fa.png", "./assets/map-04-0aae2185.png", "./assets/map-05-9d2f3452.png", "./assets/map-06-17df5dcf.png", "./assets/map-07-4daa18ae.png", "./assets/map-08-d12f4edb.png", "./assets/map-09-ba3f6ef3.png", "./assets/map-10-649cc454.png", "./assets/map-11-2d5dc6af.png", "./assets/map-12-a1220876.png", "./assets/map-13-51b6e6b7.png", "./assets/map-14-e74d698f.png", "./assets/map-15-e505caf8.png", "./assets/map-16-4d62cb75.png", "./assets/map-17-801d568f.png", "./assets/map-18-36a872fc.png", "./assets/map-19-6b09d91f.png", "./assets/maps-data.json", "./assets/maps.css", "./assets/maps.js", "./assets/logement.js"];
const ROOT=new URL('./',self.registration.scope).href;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>Promise.all(FILES.map(async file=>{
    const key=new URL(file,ROOT);
    const fresh=new URL(key);fresh.searchParams.set('release',CACHE);
    const response=await fetch(fresh.href,{cache:'reload'});
    if(!response.ok)throw Error('Asset not available: '+file);
    await cache.put(key.href,response);
  }))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('paris-noel-web-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(ROOT))return;
  // Versioned assets and HTML always served together; browser checks sw.js for updates.
  if(req.mode==='navigate'){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match('./index.html')).then(cached=>cached||fetch(req)));
    return;
  }
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(req)).then(cached=>cached||fetch(req)));
});
