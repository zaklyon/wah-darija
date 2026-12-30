import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
const root=new URL('../',import.meta.url),types={js:'text/javascript',html:'text/html',css:'text/css',json:'application/json'};
const srv=http.createServer(async(q,r)=>{
 const p=new URL(q.url,'http://localhost').pathname.slice(1);
 if(!/^(?:dialogues\/(?:index\.html|dialogues\.css|contenu\.js|moteur\.js|interface\.js)|(?:conversations|epreuves-contenu|cours|voix-methode)\.js|voix\/[a-z0-9]+\.json)$/.test(p)){r.writeHead(404);return r.end()}
 try{const b=await fs.readFile(new URL(p,root));r.writeHead(200,{'content-type':types[p.split('.').at(-1)]});r.end(b)}catch{r.writeHead(404);r.end()}
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+srv.address().port+'/dialogues/index.html',W=process.env.NAVIGATEUR==='webkit';
let nav;
const envoie=async(p,a)=>{await p.fill('#reponse',a);await p.click('#envoyer')};
const debord=async(p)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'débordement horizontal');
try{
 nav=await(W?webkit:chromium).launch(!W&&process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}:{});for(const viewport of [{width:320,height:568},{width:390,height:844},{width:1440,height:900}]){
  const c=await nav.newContext({viewport,serviceWorkers:'block'}),p=await c.newPage(),erreurs=[],sorties=[];
  p.on('pageerror',e=>erreurs.push(String(e)));p.on('request',r=>{if(!r.url().startsWith(url.split('/dialogues/')[0])&&!r.url().startsWith('blob:'))sorties.push(r.url())});
  await p.goto(url);await debord(p);assert.equal(await p.locator('[data-scene]').count(),3);
  const stockage=()=>p.evaluate(()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]));const avant=await stockage();
  await p.check('[name=mode][value=immersion]');await p.click('[data-scene=cafe]');assert.equal(await p.locator('#traduction').isVisible(),false);
  await envoie(p,'pas reconnu');assert.match(await p.locator('#retour').innerText(),/peut être correcte/);assert.equal(await p.locator('#journal .echange').count(),0);
  await p.click('#indice');assert.ok(await p.locator('#indice-texte').isVisible());await p.click('#modeles');assert.equal(await p.locator('.aide-modele').count(),2);assert.equal(await p.locator('#journal .echange').count(),0);await debord(p);
  await envoie(p,'bghit qahwa');assert.match(await p.locator('#replique').innerText(),/sokkor/);assert.equal(await p.locator('#journal .echange').count(),1);
  await envoie(p,'بالسكّر');assert.match(await p.locator('#faits').innerText(),/Avec sucre/);
  await envoie(p,'la klit');await envoie(p,'sa77it ch7al');
  assert.ok(await p.locator('#fin').isVisible());assert.match(await p.locator('#bilan').innerText(),/3 sans aide · 1 avec aide/);
  await p.click('#rejouer');await envoie(p,'bghit latay b en-na3na3');assert.match(await p.locator('#faits').innerText(),/Thé à la menthe/);assert.doesNotMatch(await p.locator('#faits').innerText(),/Avec sucre/);
  await envoie(p,'sa77it ch7al');assert.ok(await p.locator('#fin').isVisible());await p.click('#quitte');
  await p.check('[name=mode][value=guide]');await p.click('[data-scene=marche]');assert.ok(await p.locator('#traduction').isVisible());
  for(const a of ['ch7al et-tomatich','ghalya bezzaf','3tini zouj kilo','sa7a myatin','la sa77it','hak beslama'])await envoie(p,a);
  assert.ok(await p.locator('#fin').isVisible());assert.match(await p.locator('#faits').innerText(),/200 DA/);
  await p.click('#rejouer');for(const a of ['ch7al et-tomatich','sa7a','3tini kilo','sa7a mya w khemsin','la sa77it','hak beslama'])await envoie(p,a);
  assert.ok(await p.locator('#fin').isVisible());assert.match(await p.locator('#faits').innerText(),/150 DA/);await p.click('#quitte');
  await p.check('[name=mode][value=immersion]');await p.click('[data-scene=ami]');await envoie(p,'ma neqderch derwek lazem nrou7 3end khalti');
  assert.match(await p.locator('#replique').innerText(),/ghedwa/);await envoie(p,'sa7a el-youm 3la el-khemsa 7da el-jame3');assert.match(await p.locator('#retour').innerText(),/pas encore/);
  await p.click('#voir-traduction');assert.ok(await p.locator('#traduction').isVisible());await envoie(p,'sa7a ghedwa 3la el-khemsa 7da el-jame3');
  assert.ok(await p.locator('#fin').isVisible());assert.match(await p.locator('#faits').innerText(),/Demain, 5 heures/);
  await p.click('#rejouer');await envoie(p,'wah ndji');await envoie(p,'sa7a el-youm 3la et-tmenya f el-qahwa');assert.match(await p.locator('#faits').innerText(),/Aujourd’hui, 8 heures/);await debord(p);
  await p.click('#quitte');assert.equal(await p.locator('#journal .echange').count(),0);assert.equal(await stockage(),avant);assert.deepEqual(erreurs,[]);assert.deepEqual(sorties,[]);
  console.log('ok',viewport.width+' px : trois scènes, six parcours, aides, bilan et stockage intacts');await c.close();
 }
}finally{await nav?.close();srv.close()}
