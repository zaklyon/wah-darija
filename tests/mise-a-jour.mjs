// Répétition de la mise en ligne : un téléphone resté sur la version en production reçoit la nouvelle, puis on revient en arrière.
// À lancer à la main avant une fusion : npm run mise-a-jour [commit de production]. Demande l'historique git.
import assert from 'node:assert/strict';import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync,execSync} from 'node:child_process';import {createRequire} from 'node:module';import pw from 'playwright';
const ICI=path.dirname(path.dirname(new URL(import.meta.url).pathname)),AV=fs.mkdtempSync(os.tmpdir()+'/wah-prod-'),c=process.argv[2]||'origin/main',dit=x=>console.log('ok ',x);
execSync(`git archive ${c} | tar -x -C ${AV}`,{cwd:ICI});console.log('production :',execFileSync('git',['log','-1','--format=%h %s',c],{cwd:ICI,encoding:'utf8'}).trim());
const T={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',woff2:'font/woff2',png:'image/png',webmanifest:'application/json'};let R=AV,coupe=false;
const srv=http.createServer((q,r)=>{if(coupe)return q.socket.destroy();let p=q.url.split('?')[0];if(p=='/')p='/index.html';fs.readFile(R+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/html','cache-control':'no-cache'});r.end(p=='/config.js'?'window.WAH_CONFIG={}':b)})});await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/';
const nav=await pw.chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})}),ctx=await nav.newContext({viewport:{width:390,height:844},hasTouch:true}),err=[],p=await ctx.newPage();p.on('pageerror',e=>err.push(String(e)));
const etat=()=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k=='wah2'||k.startsWith('wah2#')).reduce((s,k)=>WahEtat.merge(s,JSON.parse(localStorage.getItem(k)).s),null)),garde=s=>({xp:s.xp,done:s.done,streak:s.streak,mots:Object.fromEntries(Object.entries(s.w).filter(([k])=>!'#=!@~'.includes(k[0]))),mine:s.mine});
const cache=n=>p.waitForFunction(async n=>(await caches.keys()).includes(n)&&(await navigator.serviceWorker.getRegistration())?.active&&!(await navigator.serviceWorker.getRegistration()).installing,n,{timeout:60000}),version=d=>fs.readFileSync(d+'/sw.js','utf8').match(/C='([^']+)'/)[1];
try{
 // 1. Une progression faite avec la version en production
 await p.goto(url);await p.waitForSelector('nav');await cache(version(AV));const jour=await p.evaluate(()=>new Date().toLocaleDateString('sv'));
 await p.evaluate(j=>{const s=WahEtat.fresh();WahEtat.gain(s,'tel',55,j);Object.assign(s.done,{'0-0':15,'0-1':20,'0-2':20});s.w={salam:{b:4,d:j,t:9},wah:{b:2,d:j,t:8}};s.mine={salam:{v:'slam',t:3}};s.goal=60;for(const k of Object.keys(localStorage))if(k.startsWith('wah2'))localStorage.removeItem(k);localStorage.setItem('wah2#depart',JSON.stringify({s,t:Date.now()}))},jour);
 await p.reload();await p.waitForSelector('nav');const a=garde(await etat());assert.equal(a.xp,55);assert.equal(await p.locator('#seance').count(),0,'la production n’a pas encore la séance');dit('version en production installée, 55 points, 3 étapes, 2 mots, 1 variante de la famille');
 // 2. Fusion : la page suivante est la nouvelle, sans rien perdre
 R=ICI;await p.goto(url);await p.waitForSelector('#seance');await cache(version(ICI));await p.waitForFunction(async n=>!(await caches.keys()).includes(n),version(AV),{timeout:30000}); // l'ancien cache doit disparaître
 assert.deepEqual(garde(await etat()),a);assert.match(await p.innerText('body'),/55|Séance du jour/);dit('nouvelle version reçue à l’ouverture suivante, progression identique');
 await p.click('#seance');for(let i=0;i<40&&await p.locator('#rep').count();i++){if(await p.locator('[data-ecrire]').count())await p.click('[data-ecrire]');await p.click('[data-passe]');await p.click('[data-suite]')}await p.click('[data-ferme]');const s=await etat();assert.ok(Object.keys(s.w).some(k=>k[0]=='#'&&s.w[k].e));assert.ok(s.xp>55);const b=garde(s);dit('une séance faite avec la nouvelle version : '+s.xp+' points');
 // 3. Mode avion
 coupe=true;await p.goto(url);await p.waitForSelector('#seance');await p.click('nav [data-tab=cours]');await p.waitForSelector('#t-cours h2');assert.deepEqual(garde(await etat()),b);await p.click('nav [data-tab=home]').catch(()=>{});coupe=false;dit('nouvelle version ouverte sans réseau');
 // 4. Un appareil resté sur l'ancienne version reçoit puis rend l'état commun
 const O=createRequire(AV+'/x.js')('./etat.js'),N=createRequire(ICI+'/x.js')('./etat.js'),vieux=O.lire(JSON.parse(JSON.stringify(a.done?{...O.fresh(),...s}:s)));O.gain(vieux,'vieux',10,jour);const rendu=O.merge(vieux,s),fin=N.merge(s,rendu);assert.equal(fin.xp,s.xp+10);for(const k in s.w)assert.equal(N.canon(fin.w[k]),N.canon(s.w[k]),k);dit('ancienne et nouvelle version sur le même compte : points additionnés, suivi intact');
 // 5. Retour arrière
 R=AV;await p.goto(url);await p.waitForSelector('nav');await cache(version(AV));assert.equal(await p.locator('#seance').count(),0);assert.deepEqual(garde(await etat()),b);await p.click('nav button >> nth=1');dit('retour à la version en production : points, étapes et mots gardés');
 R=ICI;await p.goto(url);await p.waitForSelector('#seance');const z=await etat();for(const k in s.w)assert.equal(N.canon(z.w[k]),N.canon(s.w[k]),k);dit('nouvelle version remise : le suivi des compétences est retrouvé');
 assert.deepEqual(err,[]);dit('aucune erreur JavaScript');
}finally{await nav.close();srv.close();fs.rmSync(AV,{recursive:true,force:true})}
