// Les neuf cours du passé dans la vraie page, avec l'intégration décrite dans docs/cours-passe.md faite à la volée.
//   node tests/guides-passe-navigateur.mjs        NAVIGATEUR=webkit pour Safari, CAPTURES=dossier pour garder des images
// Une fois l'intégration faite dans le dépôt, les remplacements ne changent plus rien et le test reste valable.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import {chromium,webkit} from 'playwright';
import P from '../guides-passe.js';
import M from '../methode.js';
import E from '../exercices.js';
const R=new URL('../',import.meta.url),T={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',woff2:'font/woff2',png:'image/png',webmanifest:'application/json'};
export const INTEGRE={
 '/index.html':s=>s.includes('guides-passe.js')?s:s.replace(/(<script src="exercices\.js(\?v=\d+)"><\/script>)/,'$1<script src="guides-passe.js$2"></script>'),
 '/seance.js':s=>s.includes('WahGuidesPasse')?s:s.replace('${guideComprendre(g)}\n','${guideComprendre(g)}\n   ${WahGuidesPasse.deroule(g,{esc,exemples})}\n').replace('Essayer les trois phrases','Essayer les ${g.essais.length} phrases')};
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p=='/')p='/index.html';fs.readFile(new URL('.'+p,R),(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/html'});r.end(p=='/config.js'?'window.WAH_CONFIG={}':INTEGRE[p]?INTEGRE[p](String(b)):b)})});
await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/',W=process.env.NAVIGATEUR=='webkit',ids=Object.keys(P.GUIDES);
Object.assign(M.GUIDES,P.GUIDES);let nav;
try{nav=await(W?webkit:chromium).launch(process.env.CHROMIUM&&!W?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}:{});
 for(const viewport of[{width:320,height:568},{width:390,height:844},{width:1440,height:900}]){const c=await nav.newContext({viewport,serviceWorkers:'block'}),p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(String(e)));
  await p.goto(url);await p.waitForSelector('#seance');assert.equal(await p.evaluate(()=>typeof WahGuidesPasse),'object','intégration');
  const etat=()=>p.evaluate(()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));if(await p.locator('#dlg[open] [data-x]').count())await p.locator('#dlg [data-x]').first().click();
  const avant=await etat();await p.click('nav [data-tab=cours]');const large=()=>p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  for(const id of viewport.width==390?ids:viewport.width==320?ids:['pa-reg','raconter']){await p.click(`#t-cours [data-lecon="${id}"]`);await p.waitForSelector('.guide-comprendre');const g=E.guide(id);
   assert.match(await p.innerText('.guide-comprendre'),new RegExp(`Essayer les ${g.essais.length} phrases`));assert.equal(await p.locator('.guide-etapes h3').count(),3,id);assert.equal(await p.locator('.guide-comprendre .li').count(),4);assert.ok(await large()<=1,id+' déborde à '+viewport.width);
   // L'ancienne fiche reste entière sous le cours
   if(E.PAR[id].piege)assert.ok(await p.locator('.tip').count(),id);assert.ok(await p.locator('[data-entrainer]').count());
   if(process.env.CAPTURES&&viewport.width==390&&['pa-creux','raconter'].includes(id))await p.screenshot({path:`${process.env.CAPTURES}/${id}.png`,fullPage:false});
   assert.equal(await p.locator('[data-guide-essai]').count(),g.essais.length);
   for(let i=0;i<g.essais.length;i++){const q=g.essais[i],f=p.locator(`[data-guide-essai="${i}"]`),inp=f.locator('input'),ret=f.locator('.guide-retour'),v=q.voisins[0];if(i)await f.locator('..').locator('summary').click();
    assert.equal(await ret.innerText(),'','rien avant l’essai');assert.ok(q.ok.every(x=>x.length<=160),'tient dans le champ');await inp.fill(v.dz[0]);await inp.press('Enter');let t=await ret.innerText();assert.match(t,/À comparer avec le modèle/);assert.ok(t.includes(v.dit),id+' '+i+' : '+t);assert.ok(t.includes(q.regle));
    if(process.env.CAPTURES&&viewport.width==390&&id=='raconter'&&i==3)await f.screenshot({path:`${process.env.CAPTURES}/essai.png`});
    await inp.fill(q.ok[0]);assert.equal(await ret.innerText(),'');await inp.press('Enter');assert.match(await ret.innerText(),/Bien compris/);await inp.fill(q.ar);await inp.press('Enter');assert.match(await ret.innerText(),/Bien compris/,'en arabe');
    await f.getByRole('button',{name:'Voir un modèle',exact:true}).click();assert.match(await ret.innerText(),/Un modèle du cours/);assert.ok(await large()<=1)}
   await p.click('#quit');assert.equal(await etat(),avant,'rien d’enregistré : '+id);await p.click(`#t-cours [data-lecon="${id}"]`);await p.click('[data-entrainer]');await p.waitForSelector('#rep');await p.click('#quit');assert.equal(await etat(),avant)}
  // Les cours de ChatGPT ne changent pas : trois essais, pas d'étapes
  await p.click('#t-cours [data-lecon="pr-reg"]');assert.equal(await p.locator('[data-guide-essai]').count(),3);assert.equal(await p.locator('.guide-etapes').count(),0);await p.click('#quit');
  assert.deepEqual(err,[]);await c.close();console.log(`ok  ${viewport.width} px : cours, étapes, essais, réouverture, rien d’enregistré`)}
}finally{await nav?.close();srv.close()}
