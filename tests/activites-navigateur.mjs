// Navigation réelle + hors connexion après installation du cache, sur Chromium et WebKit.
// Le serveur simule l'absence de réseau sans contacter Supabase ni une API distante.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import M from '../familles.js';
import {createHash} from 'node:crypto';
import {cid} from './cours.mjs';
const root=new URL('../',import.meta.url),types={js:'text/javascript',html:'text/html',css:'text/css',json:'application/json',woff2:'font/woff2',png:'image/png',webmanifest:'application/manifest+json'};
let coupe=false;
const srv=http.createServer(async(q,r)=>{
 if(coupe)return q.socket.destroy();
 const p=new URL(q.url,'http://localhost').pathname.slice(1)||'index.html';
 if(!/^[a-zA-Z0-9._/-]+$/.test(p)||p.split('/').includes('..')){r.writeHead(404);return r.end()}
 try{const b=p==='config.js'?'window.WAH_CONFIG={}':await fs.readFile(new URL(p,root));r.writeHead(200,{'content-type':types[p.split('.').at(-1)]||'application/octet-stream','cache-control':'no-cache'});r.end(b)}catch{r.writeHead(404);r.end()}
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+srv.address().port+'/',W=process.env.NAVIGATEUR==='webkit';
const version=(await fs.readFile(new URL('index.html',root),'utf8')).match(/app\.js\?v=(\d+)/)?.[1];
assert.ok(version,'version du code dans index.html');const cacheCode='wah-'+version;
let nav;
const debord=async(p)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'débordement horizontal : '+p.url());
const depart=M.nouvelle(413),rate=M.CARTES.find(c=>depart.mains[0].some(x=>x.split(':')[0]===c.split(':')[0])&&!depart.mains[0].includes(c)&&!depart.mains[1].includes(c)&&depart.pioche[0]!==c);
assert.ok(rate);
const storage=p=>p.evaluate(()=>JSON.stringify([Object.entries(localStorage).sort(),Object.entries(sessionStorage).sort()]));
const gotoMenu=async(p,tab)=>{await p.click('#menus [data-tab='+tab+']');assert.ok(await p.locator('#t-'+tab).isVisible());await debord(p)};
try{
 nav=await(W?webkit:chromium).launch(!W&&process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}:{});
 for(const viewport of [{width:320,height:640},{width:390,height:844},{width:1280,height:800}]){
  coupe=false;const c=await nav.newContext({viewport,hasTouch:viewport.width<500}),p=await c.newPage(),erreurs=[],sorties=[];
  p.setDefaultTimeout(20000);p.on('requestfailed',r=>console.log('requête échouée',new URL(r.url()).pathname,r.failure()?.errorText));p.on('framenavigated',f=>{if(f===p.mainFrame())console.log('navigation',f.url())});p.on('pageerror',e=>erreurs.push(String(e)));p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))sorties.push(r.url())});
  await p.addInitScript(()=>{
   if(location.pathname==='/games/familles.html')Math.random=()=>413/4294967296;
   // Observer la vraie lecture, sans remplacer le son, le fetch ou le décodeur.
   window.__lecturesGuides=[];const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(...args){
    const src=this.src,res=play.apply(this,args);
    if(src.startsWith('blob:'))res.then(()=>window.__lecturesGuides.push({src,duree:this.duration,ok:true}),e=>window.__lecturesGuides.push({src,ok:false,erreur:String(e)}));
    return res;
   };
  });
  await p.goto(url);await p.waitForSelector('#menus [data-tab=games]');await debord(p);
  // Attendre réellement le cache et son contrôle de la page, jamais seulement le téléchargement du script SW.
  // Ne pas retourner une promesse au prédicat Playwright : une promesse non
  // résolue peut être considérée comme vraie avant l'activation réelle.
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:90000});
  const fichiers=await p.evaluate(async cacheCode=>{const noms=await caches.keys(),c=await caches.open(cacheCode),v=await caches.open('wah-lourd-1');return{noms,voix:(await v.keys()).map(x=>new URL(x.url).pathname),paths:(await c.keys()).map(x=>new URL(x.url).pathname),controle:navigator.serviceWorker.controller?.scriptURL}},cacheCode);
  assert.ok(fichiers.noms.includes(cacheCode),JSON.stringify(fichiers));for(const path of ['/games/familles.html','/games/mot-mystere.html','/dialogues/index.html','/labo-reference/index.html','/index.html'])assert.ok(fichiers.paths.includes(path),'cache absent : '+path+' '+JSON.stringify(fichiers));
  for(let i=0;i<5;i++)assert.ok(fichiers.voix.includes('/voix/g'+i+'.json'),'paquet de voix absent du cache : g'+i);
  console.log('cache actif :',fichiers.controle,fichiers.paths.length+' fichiers');
  // Le téléphone part en mode avion : activités jamais ouvertes auparavant.
  coupe=true;
  await gotoMenu(p,'games');await p.click('a[href="games/mot-mystere.html"]');await p.waitForSelector('#jouer').catch(async e=>{console.error('page au lieu de Mot mystère :',p.url(),(await p.locator('body').innerText().catch(()=>'?')).slice(0,500));throw e});await debord(p);
  const avant=await storage(p);await p.check('[name=niveau][value=defi]');await p.click('#jouer');
  for(let i=1;i<=8;i++){
   assert.equal(await p.locator('#mot').textContent(),'');assert.match(await p.locator('#joueur').innerText(),new RegExp('Joueur '+((i-1)%2+1)));
   await p.click('#reveler');assert.ok(await p.locator('#mot').isVisible());assert.equal(await p.locator('#interdits li').count(),3);assert.equal(await p.locator('#indice').isVisible(),false);await debord(p);
   await p.click(i%2?'#trouve':'#passe');
  }
  assert.match(await p.locator('#resultat').innerText(),/4 \/ 8/);assert.equal(await p.locator('#bilan li').count(),8);assert.equal(await storage(p),avant);
  await p.click('#rejouer');await p.check('[name=niveau][value=guide]');await p.click('#jouer');await p.click('#reveler');assert.equal(await p.locator('#interdits li').count(),2);assert.ok(await p.locator('#indice').isVisible());
  await p.click('header a');await p.waitForSelector('#t-games:not([hidden])');assert.equal(await p.locator('nav [data-tab=rev]').getAttribute('aria-current'),'true');
  await p.click('a[href="games/familles.html"]');await p.waitForSelector('#solo:not([disabled])');await debord(p);
  const avFam=await storage(p);await p.click('#duo');assert.equal(await p.locator('#main .carte').count(),6);
  // Le rideau intervient après le premier changement de tour, pas au début.
  await p.selectOption('#famille',rate.split(':')[0]);await p.selectOption('#membre',rate);await p.click('#demander');await p.click('#confirmer');
  await p.waitForSelector('#pret');assert.equal(await p.locator('#main .carte').count(),0);await p.click('#pret');assert.ok(await p.locator('#main .carte').count()>0);assert.equal(await storage(p),avFam);
  await p.click('header a');await p.waitForSelector('#t-games:not([hidden])');
  await p.click('nav [data-tab=sce]');await p.click('#sous [data-tab=dialogues]');await p.click('a[href="dialogues/index.html"]');await p.waitForSelector('[data-scene=cafe]');await debord(p);
  const av=await storage(p);await p.click('[data-scene=cafe]');await p.fill('#reponse','bghit qahwa');await p.click('#envoyer');assert.match(await p.locator('#replique').innerText(),/sokkor/);assert.equal(await storage(p),av);
  await p.click('header a');await p.waitForSelector('#t-dialogues:not([hidden])');assert.equal(await p.locator('nav [data-tab=sce]').getAttribute('aria-current'),'true');
  // Dictionnaire, première ouverture sans réseau, puis retour au Lexique
  await p.click('nav [data-tab=cours]');await p.click('#sous [data-tab=lex]');await p.click('a[href="labo-reference/index.html"]');await p.waitForSelector('#forms tr');await debord(p);
  const avRef=await storage(p);await p.fill('#query','maison');assert.equal(await p.locator('#words h3').first().textContent(),'dar');assert.equal(await p.locator('#forms tr').count(),8);await debord(p);assert.equal(await storage(p),avRef);
  await p.click('header a');await p.waitForSelector('#t-lex:not([hidden])');assert.equal(await p.locator('nav [data-tab=cours]').getAttribute('aria-current'),'true');
  await p.click('nav [data-tab=path]');assert.ok(await p.locator('#t-path').isVisible());
  if(viewport.width===390){
   // Le serveur est toujours coupé ; il faut lire le MP3 exact, pas une voix de secours.
   const exemples=[['accord','راني عيّان','g0'],['pr-reg','نخدم في الدار','g1'],['pa-reg','كلّ نهار نخدم في السوق','g2'],['fut','كلّ نهار نروح للسوق','g3'],['objet','شفتَه في السوق','g4'],['v-algerie','الما كان مقطوع البارح','g5']];
   await p.click('nav [data-tab=cours]');
   for(const[id,ar,pack]of exemples){
    const liste=JSON.parse(await fs.readFile(new URL('voix/'+pack+'.json',root),'utf8')),x=liste.find(x=>x.id===cid(ar));
    assert.ok(x,'exemple absent de '+pack);
    const attendu=createHash('sha256').update(Buffer.from(x.a,'base64')).digest('hex');
    await p.click('#t-cours [data-lecon='+JSON.stringify(id)+']');
    const bouton=p.locator('.guide-comprendre button[data-say='+JSON.stringify(ar)+']');
    await bouton.waitFor({state:'visible'});
    const n=await p.evaluate(()=>window.__lecturesGuides.length);
    await bouton.click();
    await p.waitForFunction(n=>window.__lecturesGuides.slice(n).some(x=>x.ok),n,{timeout:15000}).catch(async e=>{console.error('lecture '+pack,await p.evaluate(n=>window.__lecturesGuides.slice(n),n));throw e});
    const lu=await p.evaluate(async n=>{
     const x=window.__lecturesGuides.slice(n).find(x=>x.ok),b=await(await fetch(x.src)).arrayBuffer(),h=await crypto.subtle.digest('SHA-256',b);
     return{sha:[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join(''),duree:x.duree};
    },n);
    assert.equal(lu.sha,attendu,'la mauvaise voix a été jouée : '+pack);
    assert.ok(lu.duree>0,'durée de lecture invalide : '+pack);
    await p.click('#quit');console.log('voix hors connexion : '+pack+' '+id);
   }
  }
  assert.deepEqual(erreurs,[]);assert.deepEqual(sorties,[]);console.log('ok '+viewport.width+' px : trois activités, retour, mode avion, scores isolés');await c.close();
 }
}finally{await nav?.close();srv.close()}

