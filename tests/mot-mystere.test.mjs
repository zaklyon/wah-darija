import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import J from '../games/mot-mystere.js';
const lis=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),c=vm.createContext({});
const cours=vm.runInContext(lis('cours.js')+';COURSE',c),deck=J.cartes(cours);
test('20 cartes du vrai cours : mot, arabe, français, trois interdits distincts',()=>{
 assert.equal(deck.length,20);
 assert.equal(new Set(deck.map(c=>c.id)).size,20);
 for(const c of deck){assert.ok(c.mot.dz&&c.mot.ar&&c.mot.fr&&c.indice);assert.equal(c.non.length,3);assert.equal(new Set([c.id,...c.non.map(n=>n.dz)]).size,4)}
});
test('le mot secret reste caché à chaque passage, huit manches sans répétition',()=>{
 for(let germe=1;germe<=100;germe++){
  let h=germe;const p=J.partie(deck,()=>((h=Math.imul(h,1664525)+1013904223>>>0)/2**32)),vus=new Set();
  for(let i=1;i<=8;i++){const v=p.vue();assert.equal(v.phase,'cache');assert.equal(v.carte,null);assert.equal(v.joueur,(i-1)%2+1);assert.equal(v.tour,i);assert.deepEqual(v.historique,[]);assert.equal(p.decide(true,i),false);
   assert.equal(p.revele(),true);assert.equal(p.revele(),false);const id=p.vue().carte.id;assert.ok(!vus.has(id));vus.add(id);
   assert.equal(p.decide(true,i-1),false);assert.equal(p.decide(i%2===0,i),true);assert.equal(p.decide(true,i),false)}
  assert.equal(p.vue().phase,'fini');assert.equal(p.vue().score,4);assert.equal(p.vue().historique.length,8);assert.equal(p.vue().carte,null);assert.equal(p.revele(),false);
 }
});
test('aucune carte incomplète ni état modifié par une partie',()=>{
 const original=JSON.stringify(deck);assert.equal(J.cartes([]).length,0);assert.equal(J.partie([]).vue().phase,'fini');
 const p=J.partie(deck,()=>0);p.revele();assert.equal(p.decide('oui',1),false);assert.equal(p.decide(false,1),true);assert.equal(JSON.stringify(deck),original);
});
test('la navigation, les ressources et les liens de retour sont tous dans le cache de la même version',()=>{
 const sw=lis('sw.js'),index=lis('index.html'),app=lis('app.js');const pages=['games/familles.html','games/mot-mystere.html','dialogues/index.html','labo-reference/index.html'];const cache=vm.runInNewContext(sw.split('const LOURD=')[0]+';CODE');
 assert.ok(cache.includes('index.html'));
 for(const f of pages){assert.ok(cache.includes(f),f);assert.ok(index.includes('href="'+f+'"'),f);
  const html=lis(f);assert.match(html,/href="\.\.\/index\.html#(jeux|conversations|lexique)"/);for(const [,res] of html.matchAll(/(?:src|href)="([^"]+\.(?:css|js))"/g)){
   const path=new URL(res,'https://wah.example/'+f).pathname.slice(1);assert.ok(cache.includes(path),path);assert.ok(lis(path).length,path)}
 }
 for(const t of ['games','dialogues']){assert.ok(index.includes('id="t-'+t+'"'));assert.ok(app.includes(t+':()=>{}'));assert.ok(app.includes("['"+t+"',"))}
 const version=sw.match(/const C='wah-(\d+)'/)?.[1];assert.ok(version,'version du cache');
 const scripts=[...index.matchAll(/<script src="[\w-]+\.js\?v=(\d+)"/g)];assert.ok(scripts.length>0);assert.ok(scripts.every(m=>m[1]===version),'même version que le cache');
});
test('le jeu ne charge ni compte ni API ni microphone ni suivi',()=>{
 for(const f of ['games/mot-mystere.html','games/mot-mystere.js','games/mot-mystere-interface.js'])assert.doesNotMatch(lis(f),/localStorage|sessionStorage|indexedDB|fetch\(|WahEtat|WahSuivi|getUserMedia|supabase/);
});
test('service worker : les pages d’activité précachées s’ouvrent directement, sans réseau',async()=>{
 const events={},requests=[],faux=new Map(),base='https://wah.example/';
 const ctx=vm.createContext({URL,location:{origin:'https://wah.example'},registration:{scope:base},self:{addEventListener:(nom,f)=>{events[nom]=f}},caches:{open:async()=>({match:async u=>faux.get(u),put:async()=>{}})},fetch:async u=>{requests.push(u);throw Error('réseau coupé')},Response:{error:()=>({erreur:true})}});
 vm.runInContext(lis('sw.js'),ctx);
 const demande=async p=>{let rep;events.fetch({request:{method:'GET',url:base+p,mode:'navigate'},respondWith:x=>{rep=x},waitUntil:()=>{}});return rep};
 for(const p of ['games/mot-mystere.html','games/familles.html','dialogues/index.html']){
  const page={p};faux.set(base+p,page);assert.equal(await demande(p),page);
 }
 assert.deepEqual(requests,[],'pas de réseau pour les trois pages précachées');
 const index={p:'index.html'};faux.set(base+'index.html',index);assert.equal(await demande('index.html'),index);assert.equal(requests.length,1,'le retour conserve la stratégie réseau d’abord');
});

