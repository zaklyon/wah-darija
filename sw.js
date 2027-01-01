// Hors connexion : tout est mis en cache. Le code est revérifié à chaque ouverture ; les fichiers lourds
// (voix, polices, bibliothèques, icônes) sont dans un cache à part, gardé d'une version à l'autre.
// Code modifié : augmenter C. Fichier lourd modifié ou remplacé : augmenter V.
const C='wah-26',V='wah-lourd-1';
const CODE=['./','index.html','familles.js','familles-ia.js','games/familles.html','games/familles.css','games/table-familles.js','games/familles-interface.js','games/mot-mystere.html','games/mot-mystere.css','games/mot-mystere.js','games/mot-mystere-interface.js','dialogues/index.html','dialogues/dialogues.css','dialogues/contenu.js','dialogues/moteur.js','dialogues/interface.js','labo-reference/index.html','labo-reference/reference.css','labo-reference/reference.js','labo-reference/notes-mosta.js','labo-reference/interface.js','style.css','situations.js','ateliers.js','langue.js','lexique.js','correction.js','methode.js','themes.js','conversations.js','choix.js','exercices.js','guides-passe.js','guides-demander.js','guides-relier.js','suivi.js','adaptation.js','carnet.js','voix-methode.js','epreuves-contenu.js','epreuves.js','seance.js','cours.js','config.js','etat.js','synchro.js','memoire.js','vocaux.js','micro.js','nouveautes.js','positionnement.js','app.js','manifest.webmanifest'];
const LOURD=['vendor/supabase.js','icons/wah2-192.png','fonts/alexandria-arabic-wght-normal.woff2','fonts/alexandria-latin-wght-normal.woff2','fonts/alexandria-latin-ext-wght-normal.woff2','fonts/reem-kufi-arabic-700-normal.woff2',...[...Array(16).keys(),'c','e0','e1','e2','g0','g1','g2','g3','g4','g5','l0','l1','l2','l3','l4','m0','m1','m2','m3','m4','m5','pami','pchauffeur','pinvitee','pmami','pmarchand','poncle','ppassante','ppharmacienne','pserveur','ptante','pvoisine','pyemma'].map(i=>'voix/'+i+'.json')];
const lourd=u=>/\/(voix|fonts|vendor|icons)\//.test(u.pathname),nu=u=>u.origin+u.pathname;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C),v=await caches.open(V);
  await c.addAll(CODE.map(f=>new Request(f,{cache:'reload'})));
  for(const f of LOURD)if(!await v.match(f)){const x=await fetch(f);if(!x.ok)throw Error(f);await v.put(f,x)}
  await skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('wah-')&&x!=C&&x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||!u.href.startsWith(registration.scope))return;
  // Les activités sont intégralement précachées : les ouvrir directement depuis
  // cette version évite un aller-retour réseau (notamment une navigation WebKit
  // interrompue en mode avion). Les leçons et la racine gardent leur stratégie
  // réseau d'abord. Une nouvelle version du SW remplace ce cache en bloc.
  const rel=u.href.slice(registration.scope.length).split(/[?#]/)[0];
  const activite=/^(games|dialogues|labo-reference)\//.test(rel)&&CODE.includes(rel);
  const L=lourd(u),boite=()=>caches.open(L?V:C),garde=()=>boite().then(c=>c.match(nu(u)));
  const net=()=>fetch(r.url,{cache:L?'default':'no-cache'}).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(boite().then(c=>c.put(nu(u),y)))}else if(x.status>=500&&!L){return garde().then(y=>y||x)}return x});
  e.respondWith(L||activite?garde().then(x=>x||net()):net().catch(()=>garde().then(x=>x||(r.mode=='navigate'?caches.open(C).then(c=>c.match('./')):Response.error()))))});

