// Exécuter : npm run positionnement ; NAVIGATEUR=webkit pour Safari simulé.
// Deux comptes fictifs, aucune connexion à Supabase réel.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import pw from 'playwright';
const root=path.resolve(import.meta.dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer(async(req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
 if(!file.startsWith(root+'/')){res.writeHead(403);return res.end()}
 try{
  let b=await fs.readFile(file);
  // S est dans le bloc privé de app.js : un accesseur existe uniquement
  // dans le serveur de test, jamais dans le fichier livré en production.
  if(file===path.join(root,'app.js')){
   const marque="let S=fresh(),qui='';",src=b.toString('utf8');
   assert.ok(src.includes(marque),'point d’instrumentation du test');
   b=src.replace(marque,marque+'window.__diagTestEtat=()=>S;');
  }
  res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});res.end(b)
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+srv.address().port+'/',M=process.env.NAVIGATEUR||'chromium';
const nav=await pw[M].launch(M==='chromium'?{executablePath:process.env.CHROMIUM||undefined,args:['--autoplay-policy=no-user-gesture-required']}:{});
const erreurs=[],sortie=x=>console.log('ok  '+x);
const session=(id,name)=>({user:{id,email:id+'@example.invalid',user_metadata:{name}}});
const A=session('fictif-a','Compte A'),B=session('fictif-b','Compte B');
async function ouvrir(comptes=false){
 const c=await nav.newContext({viewport:{width:393,height:852},hasTouch:true,serviceWorkers:'block'});
 await c.route('**/config.js*',r=>r.fulfill({body:comptes?"window.WAH_CONFIG={url:'x',key:'y'}":"window.WAH_CONFIG={}",contentType:'text/javascript'}));
 if(comptes){
  await c.route('**/vendor/supabase.js',r=>r.fulfill({path:path.join(root,'tests/faux-supabase.js'),contentType:'text/javascript'}));
  await c.route('**/api',r=>{const x=r.request().postDataJSON();return r.fulfill({json:{data:x.sql?.includes('profiles')?[{name:x.uid==='fictif-a'?'Compte A':'Compte B'}]:[],error:null}})});
 }
 const p=await c.newPage();p.on('pageerror',e=>erreurs.push(String(e)));await p.goto(url);await p.waitForSelector('#seance');return{p,c};
}
const debut=async(p,audio=false)=>{await p.locator('#positionnement [data-pos=ouvrir]').click();await p.locator('[data-pos='+(audio?'avec':'sans')+']').click()};
const instant=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('wah2')||k.startsWith('wah1')).sort().map(k=>[k,localStorage.getItem(k)])));
const progression=p=>p.evaluate(()=>{const S=window.__diagTestEtat();return WahEtat.canon({xp:S.xp,days:S.days,streak:S.streak,done:S.done,mine:S.mine,w:Object.fromEntries(Object.entries(S.w).filter(([k])=>!k.startsWith('@')))})});
const resultat=p=>p.evaluate(()=>WahPositionnement.lireSauve(window.__diagTestEtat().w));
const ferme=p=>p.locator('#ses').waitFor({state:'hidden'});
const layout=async p=>{const out=await p.evaluate(()=>{const w=document.documentElement.clientWidth;return [...document.querySelectorAll('#ses button,#ses input,#ses h2,#ses h3,#ses p')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width&&(e.getBoundingClientRect().right>w+1||e.getBoundingClientRect().left<-1)).map(e=>e.textContent||e.id)});assert.deepEqual(out,[])};
try{
 const {p,c}=await ouvrir();
 const init=await progression(p);
 await debut(p);
 for(const width of [320,393,768]){await p.setViewportSize({width,height:700});await layout(p)}
 await p.setViewportSize({width:393,height:852});
 await p.locator('#pos-valide').click();assert.match(await p.locator('#pos-msg').innerText(),/Écris une réponse/);
 await p.locator('#pos-rep').fill('<img src=x onerror=alert(1)>');
 await p.locator('#pos-rep').press('Enter');
 assert.equal(await p.locator('#position-rep').getAttribute('data-pos-id'),'2');
 assert.equal(await p.locator('[data-pos=suivant]').count(),0);
 // Un deuxième submit périmé n'avance pas le diagnostic.
 await p.evaluate(()=>{const f=document.createElement('form');f.id='position-rep';f.dataset.posId='1';document.body.appendChild(f);f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));f.remove()});
 assert.equal(await p.locator('#position-rep').getAttribute('data-pos-id'),'2');
 for(let i=1;i<24;i++){
  await p.locator('[data-pos=passe]').click();
 }
 assert.match(await p.locator('#ex h2').innerText(),/Ton profil/);
 assert.match(await p.locator('#ex').innerText(),/24 réponses évaluées/);
 assert.match(await p.locator('#ex').innerText(),/Compréhension orale\s+Non évalué/);
 assert.equal(await p.locator('#ex img').count(),0);
 assert.equal(await progression(p),init,'le diagnostic ne doit pas modifier la progression');
 const b=await resultat(p);assert.ok(b);assert.equal(b.questions,24);
 assert.ok(!JSON.stringify(await instant(p)).includes('<img src=x onerror=alert(1)>'),'aucune réponse brute sauvegardée');
 await layout(p);if(process.env.PHOTO)await p.screenshot({path:process.env.PHOTO});
 await p.locator('#ex [data-pos=lecon]').first().click();await p.locator('#foot [data-entrainer]').waitFor();await p.locator('#quit').click();
 await ferme(p);sortie('24 questions, clavier, résultat, XSS, ouverture de la vraie leçon, aucun gain ni modification de progression');
 await p.reload();await p.waitForSelector('#seance');
 await p.locator('nav [data-tab=me]').click();
 assert.match(await p.locator('#diag-bilan').innerText(),/Dernier test/);
 assert.deepEqual(await resultat(p),b);sortie('bilan conservé après rechargement, visible dans Moi');
 await p.locator('#t-me [data-pos=ouvrir]').click();await p.locator('[data-pos=sans]').click();await p.locator('#quit').click();await ferme(p);
 assert.equal(await p.locator('#ex').innerHTML(),'');assert.deepEqual(await resultat(p),b);sortie('test accessible depuis Moi et abandon sans remplacement du bilan');
 await p.locator('nav [data-tab=path]').click();
 await debut(p,true);
 let audio=0;
 for(let i=0;i<30;i++){
  if(await p.locator('[data-pos=ecouter]').count()){
   audio++;
   if(audio===1){await p.locator('#pos-rep').fill('bonjour');await p.locator('#pos-valide').click();assert.match(await p.locator('#pos-msg').innerText(),/Écoute la phrase/);await p.locator('[data-pos=ecouter]').click()}
   await p.locator('[data-pos=inaudible]').click();
  }else await p.locator('[data-pos=passe]').click();
 }
 assert.equal(audio,6);assert.match(await p.locator('#ex').innerText(),/Compréhension orale\s+Non évalué/);
 await p.locator('[data-pos=fin]').click();await ferme(p);sortie('écoute lancée, indisponibilité sans pénalité, 30 questions');
 await c.close();
 const {p:pa,c:ca}=await ouvrir(true),pb=await ca.newPage();
 pb.on('pageerror',e=>erreurs.push(String(e)));await pb.goto(url);
 await pb.evaluate(s=>localStorage.setItem('sb-x-auth-token',JSON.stringify(s)),A);
 await pa.waitForFunction(()=>document.querySelector('#who').textContent==='Compte A');await debut(pa);
 for(let i=0;i<24;i++)await pa.locator('[data-pos=passe]').click();
 const bilanA=await resultat(pa);assert.ok(bilanA);await pa.locator('[data-pos=fin]').click();await ferme(pa);
 await pa.locator('nav [data-tab=me]').click();assert.match(await pa.locator('#diag-bilan').innerText(),/Dernier test/);
 await pa.locator('nav [data-tab=path]').click();await debut(pa);
 await pa.locator('#pos-rep').fill('réponse privée A');await pa.locator('#pos-valide').click();
 await pb.evaluate(s=>localStorage.setItem('sb-x-auth-token',JSON.stringify(s)),B);
 await pa.waitForFunction(()=>document.querySelector('#who').textContent==='Compte B');
 await ferme(pa);assert.equal(await pa.locator('#ex').innerHTML(),'');assert.equal(await resultat(pa),null);assert.equal(await pa.locator('#diag-bilan').count(),0,'pas de bilan privé dans le DOM caché');
 await debut(pa);assert.equal(await pa.locator('#pos-rep').inputValue(),'');
 assert.match(await pa.locator('#ex .eyebrow').innerText(),/1 \/ 24/);
 assert.equal(await pa.locator('#ex').innerText().then(s=>s.includes('réponse privée A')),false);
 await pa.locator('#quit').click();await ferme(pa);
 await pb.evaluate(s=>localStorage.setItem('sb-x-auth-token',JSON.stringify(s)),A);
 await pa.waitForFunction(()=>document.querySelector('#who').textContent==='Compte A');
 assert.deepEqual(await resultat(pa),bilanA);
 sortie('changement de compte dans un vrai deuxième onglet : séance effacée, bilan privé de A retrouvé seulement chez A');
 await ca.close();assert.deepEqual(erreurs,[]);
}finally{await nav.close();await new Promise(r=>srv.close(r))}
