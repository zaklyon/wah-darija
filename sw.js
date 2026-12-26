// Hors connexion : tout est mis en cache, puis rafraîchi dès qu'il y a du réseau.
const C='wah-2',F=['./','style.css','cours.js','config.js','app.js','manifest.webmanifest','vendor/supabase.js','icons/192.png','fonts/alexandria-arabic-wght-normal.woff2','fonts/alexandria-latin-wght-normal.woff2','fonts/alexandria-latin-ext-wght-normal.woff2','fonts/reem-kufi-arabic-700-normal.woff2',...[...Array(16).keys()].map(i=>'voix/'+i+'.json')];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('wah-')&&x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||!u.href.startsWith(registration.scope))return;
  const heavy=/\/(voix|fonts|vendor|icons)\//.test(u.pathname),net=()=>fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}),hit=()=>caches.match(r,{ignoreSearch:true});
  e.respondWith(heavy?hit().then(x=>x||net()):net().catch(()=>hit().then(x=>x||(r.mode=='navigate'?caches.match('./'):Response.error()))))});
