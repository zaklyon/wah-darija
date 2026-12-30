import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
import M from '../../familles.js';

const root=new URL('../../',import.meta.url);
const fichiers=new Set(['familles.js','familles-ia.js','games/familles.html','games/familles.css','games/table-familles.js','games/familles-interface.js']);
const types={js:'text/javascript',html:'text/html',css:'text/css'};
const srv=http.createServer(async(req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname.slice(1);
 if(!fichiers.has(p)){res.writeHead(404);res.end();return}
 try{res.writeHead(200,{'content-type':types[p.split('.').pop()]});res.end(await fs.readFile(fileURLToPath(new URL(p,root))))}
 catch{res.writeHead(500);res.end()}
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+srv.address().port+'/games/familles.html';
let browser;
const w=process.env.NAVIGATEUR==='webkit';
const depart=M.nouvelle(413);
const legal=M.CARTES.filter(c=>depart.mains[0].some(x=>x.split(':')[0]===c.split(':')[0])&&!depart.mains[0].includes(c));
const rate=legal.find(c=>!depart.mains[1].includes(c)&&depart.pioche[0]!==c);
assert.ok(rate);
const gagne=legal.find(c=>depart.mains[1].includes(c));
assert.ok(gagne);
const choix=async(p,c)=>{await p.selectOption('#famille',c.split(':')[0]);await p.selectOption('#membre',c);await p.click('#demander');await p.locator('#phrase').waitFor({state:'visible'})};
const prive=async(p)=>{await p.locator('#rideau').waitFor({state:'visible'});assert.equal(await p.locator('#main .carte').count(),0);assert.equal(await p.locator('#famille option,#membre option').count(),0);assert.equal(await p.locator('#table').isVisible(),false)};
const bilan=async(p)=>p.locator('#scores .score strong').allTextContents();
const etat=async(p)=>p.evaluate(()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]));
const sansDebord=async(p)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'débordement horizontal');
try{
 browser=await(w?webkit:chromium).launch(!w&&process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}:{});
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:1024,height:768}]){
  const c=await browser.newContext({viewport,serviceWorkers:'block'}),p=await c.newPage(),erreurs=[];
  p.on('pageerror',err=>erreurs.push(String(err)));
  await p.addInitScript(()=>{Math.random=()=>413/4294967296});
  await p.goto(url);const avant=await etat(p);
  assert.ok(await p.locator('#solo').isEnabled());assert.ok(await p.locator('#duo').isEnabled());
  await sansDebord(p);
  await p.click('#duo');assert.equal(await p.locator('#main .carte').count(),6);
  assert.deepEqual(await bilan(p),['0 / 7','0 / 7']);
  await choix(p,gagne);assert.match(await p.locator('#consigne').innerText(),/Dans la famille/);
  assert.equal(await p.locator('#main .carte').count(),6);
  await p.click('#annuler');assert.equal(await p.locator('#phrase').isVisible(),false);
  assert.equal(await p.locator('#main .carte').count(),6);
  await choix(p,rate);
  await p.evaluate(()=>{const b=document.querySelector('#confirmer');b.click();b.click()});
  await prive(p);await sansDebord(p);
  await p.click('#pret');assert.ok(await p.locator('#main .carte').count()>0);
  assert.equal(await p.locator('#rideau').isVisible(),false);
  await sansDebord(p);
  // Une partie complète depuis la table, sans accès à l'état interne.
  const resultat=await p.evaluate(()=>{
   const el=id=>document.getElementById(id);
   let coups=0;
   while(el('fin').hidden&&coups<600){
    if(!el('rideau').hidden){el('pret').click();continue}
    const options=[...el('famille').options];if(!options.length)throw Error('aucune famille disponible');
    el('famille').value=options[coups%options.length].value;el('famille').dispatchEvent(new Event('change'));
    const membres=[...el('membre').options];if(!membres.length)throw Error('aucun membre disponible');
    el('membre').value=membres[coups%membres.length].value;el('demander').click();el('confirmer').click();coups++;
   }
   return{fini:!el('fin').hidden,coups,score:[...document.querySelectorAll('#scores strong')].map(e=>parseInt(e.textContent,10)),cartes:el('main').children.length};
  });
  assert.ok(resultat.fini,JSON.stringify(resultat));assert.equal(resultat.score.reduce((a,b)=>a+b,0),7);assert.equal(resultat.cartes,0);
  await p.click('#rejouer');assert.deepEqual(await bilan(p),['0 / 7','0 / 7']);
  await p.click('#quitte');await p.selectOption('#niveau','expert');await p.click('#solo');assert.match(await p.locator('#titre-partie').innerText(),/Expert/);await choix(p,rate);await p.click('#confirmer');
  assert.match(await p.locator('#statut').innerText(),/tour de l’IA/);assert.equal(await p.locator('#demande').isVisible(),false);
  await p.waitForFunction(()=>document.querySelector('#statut').textContent.startsWith('IA demande'));
  await p.click('#quitte');await p.selectOption('#niveau','facile');await p.click('#solo');assert.match(await p.locator('#titre-partie').innerText(),/Facile/);await choix(p,rate);await p.click('#confirmer');
  // Quitter pendant le délai de l'IA et démarrer une autre partie ne doit pas déclencher un ancien tour.
  await p.click('#quitte');await p.click('#duo');const texte=await p.locator('#statut').innerText();
  await p.waitForTimeout(1100);assert.equal(await p.locator('#statut').innerText(),texte);
  assert.equal(await p.locator('#main .carte').count(),6);await sansDebord(p);
  assert.equal(await etat(p),avant);assert.deepEqual(erreurs,[]);
  console.log('ok',viewport.width+' px',resultat.coups+' coups, deux modes, rideau, annulation et stockage intact');
  await c.close();
 }
}finally{await browser?.close();srv.close()}
