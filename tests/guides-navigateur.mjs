// Test de l'écran réellement servi, sans compte ni Supabase : Chromium / WebKit.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import {chromium,webkit} from 'playwright';
import M from '../methode.js';
import E from '../exercices.js';
const R=new URL('../',import.meta.url),T={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',woff2:'font/woff2',png:'image/png',webmanifest:'application/json'};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0];fs.readFile(new URL('.'+(p==='/'?'/index.html':p),R),(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/html'});r.end(p==='/config.js'?'window.WAH_CONFIG={}':b)})});
await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/',Moteur=process.env.NAVIGATEUR==='webkit'?webkit:chromium;
let nav;
try{
 nav=await Moteur.launch(process.env.CHROMIUM&&Moteur===chromium?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}:{});
 for(const viewport of [{width:320,height:568},{width:820,height:1180},{width:1440,height:900}]){
  const c=await nav.newContext({viewport,serviceWorkers:'block'}),p=await c.newPage(),erreurs=[];
  p.on('pageerror',e=>erreurs.push(String(e)));
  await p.goto(url);await p.waitForSelector('#seance');
  const etat=()=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>/^wah[12]/.test(k)).sort().map(k=>[k,localStorage.getItem(k)])));
  const avant=await etat();await p.click('nav [data-tab=cours]');
  const ids=viewport.width===320?Object.keys(M.GUIDES):['pr-reg'];
  for(const id of ids){
   await p.click(`#t-cours [data-lecon="${id}"]`);await p.waitForSelector('.guide-comprendre');
   assert.equal(await p.locator('[data-guide-essai]').count(),3);
   const essais=E.guide(id).essais;
   for(let i=0;i<essais.length;i++){
    const q=essais[i],f=p.locator(`[data-guide-essai="${i}"]`),inp=f.locator('input'),ret=f.locator('.guide-retour');
    if(i>0)await f.locator('..').locator('summary').click();
    assert.equal(await ret.innerText(),'','réponse cachée avant l’essai');
    assert.ok(await inp.isVisible());
    await inp.fill(q.voisins[0].dz[0]);await inp.press('Enter');
    assert.match(await ret.innerText(),/À comparer avec le modèle/);assert.ok((await ret.innerText()).includes(q.ok[0]));
    await inp.fill(q.ok[0]);assert.equal(await ret.innerText(),'','une modification retire le retour précédent');
    await f.getByRole('button',{name:'Vérifier',exact:true}).click();
    assert.match(await ret.innerText(),/Bien compris/);
    await inp.fill('');await f.getByRole('button',{name:'Voir un modèle',exact:true}).click();
    assert.match(await ret.innerText(),/Un modèle du cours/);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'aucun débordement');
   }
   await p.click('#quit');assert.deepEqual(await etat(),avant,'aucune modification de sauvegarde : '+id);
   await p.click(`#t-cours [data-lecon="${id}"]`);assert.equal(await p.locator('.guide-retour').first().innerText(),'','travail non conservé');
   // L'entraînement habituel demeure accessible.
   await p.click('[data-entrainer]');await p.waitForSelector('#rep');await p.click('#quit');
  }
  // Depuis les étapes 5 et 6, toutes les leçons ont leur cours guidé
  assert.equal(await p.locator('#t-cours [data-lecon]').count(),46);assert.equal(await p.locator('#t-cours [data-lecon] small',{hasText:'cours guidé'}).count(),46);
  assert.deepEqual(erreurs,[]);await c.close();console.log('OK : '+viewport.width+' px, '+ids.length+' cours guidés ; validation, modèle, réouverture et suivi intact.');
 }
}finally{await nav?.close();srv.close()}
