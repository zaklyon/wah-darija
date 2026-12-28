// « Je ne peux pas parler » dans un vrai navigateur : plus aucun écran ne demande de parler. NAVIGATEUR=webkit, DOSSIER=/copie
import assert from 'node:assert/strict';import http from 'node:http';import fs from 'node:fs';import pw from 'playwright';
const R=process.env.DOSSIER?new URL('file://'+process.env.DOSSIER+'/'):new URL('../',import.meta.url),T={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',woff2:'font/woff2',png:'image/png',webmanifest:'application/json'};
const app=fs.readFileSync(new URL('app.js',R),'utf8').replace('// ---- Session\nlet Q=null','window.__Q=()=>Q;window.__lance=x=>open(x);window.__S=()=>S;window.__mk=()=>mk;\nlet Q=null');assert.ok(app.includes('window.__Q'));
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0];try{const b=p=='/config.js'?'window.WAH_CONFIG={}':p=='/app.js'?app:fs.readFileSync(new URL('.'+(p=='/'?'/index.html':p),R));r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/html'});r.end(b)}catch{r.writeHead(404);r.end()}});await new Promise(r=>srv.listen(0,r));
const url='http://localhost:'+srv.address().port+'/',M=process.env.NAVIGATEUR||'chromium',nav=await pw[M].launch(M=='chromium'?{args:['--autoplay-policy=no-user-gesture-required'],...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})}:{}),err=[],dit=x=>console.log('ok ',x);
const ouvre=async(o={})=>{const c=await nav.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block',...o}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>err.push(String(e)));await p.addInitScript(()=>{const j=HTMLMediaElement.prototype.play;window.joues=0;HTMLMediaElement.prototype.play=function(){joues++;this.playbackRate=16;setTimeout(()=>this.onended?.(),40);return j.call(this).catch(()=>{})}});await p.goto(url);await p.waitForSelector('#seance');return p};
const texte=p=>p.innerText('#ses'),net=async(p,ou)=>{const t=await texte(p);assert.doesNotMatch(t,/voix haute|Je l’ai dit|J’ai répondu|Tu l’as dit|undefined|\bnull\b|NaN/,ou+' : '+t.slice(0,300));const d=await p.evaluate(()=>[...document.querySelectorAll('#ses button,#ses p,#ses h2')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().right>document.documentElement.clientWidth+1||e.getBoundingClientRect().left<-1)).map(e=>e.textContent.slice(0,40)));assert.deepEqual(d,[],ou+' déborde')};
const photo=async(p,n)=>{if(process.env.PHOTOS)await p.screenshot({path:process.env.PHOTOS+'/'+n+'.png'})};
// Choisit : la bonne, ou une mauvaise
const choisis=async(p,bon=true)=>{await p.waitForSelector('[data-qe]:enabled');const i=await p.evaluate(b=>__Q().qc.l.findIndex(x=>x.juste==b),bon);assert.equal(await p.locator('[data-qe]').count()>=3,true);await p.click(`[data-qe="${i}"]`);assert.equal(await p.locator('.opt.good').count(),1);assert.equal(await p.locator('.opt.bad').count(),bon?0:1);if(!bon)assert.match(await p.innerText('#rqc .dit'),/«/)};
try{
 // Planning Monstro : vrais boutons et vrai moteur, même sur petit écran.
 const pp=await ouvre({viewport:{width:320,height:568}});
 assert.equal(await pp.locator('[data-plan-date]').count(),7);
 assert.match(await pp.innerText('#jour'),/Je ne peux pas parler/);
 await pp.click('#jour [data-muet="1"]');
 for(const b of [5,15,10]){
  await pp.click('#jour [data-plan-budget="'+b+'"]');
  assert.equal(await pp.locator('[data-plan-budget][aria-pressed=true]').getAttribute('data-plan-budget'),String(b));
 }
 await pp.click('#jour [data-plan-budget="5"]');
 assert.match(await pp.innerText('#jour'),/Sans parler/);
 const avantPlan=await pp.evaluate(()=>JSON.stringify(__S().w));
 const idsPlan=await pp.evaluate(()=>{const d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return WahSuivi.planSemaine(__S().w,WahExercices.LECONS,date,5).jours[0].activites.map(a=>a.id)});
 assert.ok(idsPlan.length);
 const hors=await pp.evaluate(()=>[...document.querySelectorAll('#jour button,#jour h3,#jour p')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().right>document.documentElement.clientWidth+1||e.getBoundingClientRect().left<-1)).map(e=>e.textContent));
 assert.deepEqual(hors,[]);
 await pp.click('#jour [data-plan-lancer]');
 await pp.waitForSelector('#ses:not([hidden])');
 const exPlan=await pp.evaluate(()=>__Q().ex.map(q=>q.lecon));assert.ok(exPlan.length);assert.ok(exPlan.every(id=>idsPlan.includes(id)));
 assert.equal(await pp.evaluate(()=>JSON.stringify(__S().w)),avantPlan);
 await net(pp,'planning silencieux');await pp.context().close();dit('planning : 7 jours, budgets, lancement réel sans modifier la progression, mode silencieux et 320 px');
 // 1. Dans une séance : le bouton là où l'app demande de parler, et tout le reste suit
 let p=await ouvre();assert.match(await p.innerText('#jour'),/Je ne peux pas parler/);await p.click('#seance');let n=0,q=0,erreurs=0,bascule=0;
 for(;await p.locator('#rep').count();n++){const x=await p.evaluate(()=>{const Q=__Q(),q=Q.ex[Q.i];return{forme:q.forme||'',sens:q.sens}});
  if(!bascule&&x.forme=='voix'){assert.match(await texte(p),/Dis-le à voix haute/);await p.click('#rep [data-muet="1"]');bascule=1;await photo(p,'seance')}
  if(bascule)await net(p,'séance');
  if(await p.locator('[data-qc]').count()){const faux=q++%3==1,i=await p.evaluate(b=>{const Q=__Q();return Q.ex[Q.i].choix.findIndex(y=>y.juste!=b)},faux);await p.click(`[data-qc="${i}"]`);await p.waitForSelector('.ret');assert.equal(await p.locator('.opt.good').count(),1);if(faux){erreurs++;assert.match(await p.innerText('.ret .dit'),/«|Tu |Il |C’est/);await photo(p,'seance-faux')}}
  else{if(await p.locator('[data-passe]:visible').count())await p.click('[data-passe]')}
  await net(p,'retour');await p.click('[data-suite]')}
 assert.ok(bascule&&q>=2&&erreurs,'questions à choix : '+q);await p.click('[data-ferme]');let s=await p.evaluate(()=>Object.values(__S().w).flatMap(x=>Object.values(x.e||{}).flat?.()||[]).filter(x=>/choix$/.test(x)).length);assert.ok(s,'réponses choisies notées');dit(`séance : ${n} questions, dont ${q} à choix, plus rien à dire à voix haute`);
 // 2. Gardé après rechargement, visible et réversible
 await p.reload();await p.waitForSelector('#jour');if(await p.locator('#dlg[open]').count())await p.click('#dlg [data-x]');assert.match(await p.innerText('#jour'),/Sans parler\s*Je peux parler/);await photo(p,'accueil');await p.click('#jour [data-muet="0"]');assert.match(await p.innerText('#jour'),/Je ne peux pas parler/);await p.click('#jour [data-muet="1"]');dit('gardé d’une visite à l’autre, coupé en un geste');
 // 3. Tous les scénarios, en se trompant de temps en temps
 await p.click('nav [data-tab=sce]');const ids=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#t-sce [data-sc]')].map(b=>b.dataset.sc))]);assert.ok(ids.length>=23);let tot=0;
 for(const id of ids){await p.click(`#t-sce [data-sc="${id}"] >> nth=0`);let k=0;for(let i=0;i<90;i++){await net(p,id);
   if(await p.locator('[data-epf]').count()&&await p.locator('#ex h2').count()&&await p.locator('[data-sc]:visible, [data-ep]:visible').count())break;
   if(await p.locator('[data-qs]').count()){await p.click('[data-qs]');continue}
   if(await p.locator('[data-qe]:visible:enabled').count()){if(!k)await photo(p,id);await choisis(p,k++%4!=2);await net(p,id);continue}
   const fait=await p.evaluate(()=>{const v=s=>[...document.querySelectorAll(s)].find(e=>e.offsetParent&&!e.disabled),Q=__Q(),c=x=>{const b=v(x);if(b){b.click();return x}};
    if(c('[data-ed=go]')||c('[data-eh=go]'))return 1;if(Q.ep=='marche'){if(Q.ph=='liste'){if(c('[data-ea=aller]'))return 1;if(!Q.dep){Q.panier=[...Q.liste];document.getElementById('pret').disabled=false;return c('[data-ea=pret]')}}if(Q.ph=='manque')return c('[data-ea=caisse]')||c(`[data-ea=ote${Q.liste.indexOf(Q.manque)}]`);if(Q.ph=='payer'){if(!Q.nego&&c('[data-ea=nego]'))return 1;if(c('[data-ea=rentre]'))return 1;let r=Q.prix[0];Q.main=[];for(const b of[1000,500,200,100,50,20,10])while(r>=b){v(`[data-ea=b${b}]`).click();r-=b}return c('[data-ea=payer]')}}
    if(Q.ep=='chemin'&&!Q.C.guide&&!Q.fige){const s=Q.etapes[Q.i];return s&&c(`[data-ec=${s.coups[Q.k||0]}]`)}
    if(Q.ep=='rdv'&&Q.r&&!document.getElementById('cf')){const m=Q.l[Q.i].m;for(const[k,x]of[['j',m[3]],['h',m[4]],['l',m[5]]])v(`[data-eh=${k}${x}]`)?.click();return c('#okm')}});
   if(!fait)await p.waitForTimeout(140)}
  assert.ok(await p.locator('[data-epf]').count(),id+' ne se termine pas : '+(await texte(p)).slice(0,200));tot+=k;await p.click('[data-epf]');await p.waitForSelector('#t-sce h2')}
 dit(`${ids.length} scénarios terminés sans parler, ${tot} réponses choisies`);
 // 4. Réflexe : choisir avant la fin du cercle
 await p.click('nav [data-tab=rev]');await p.click('[data-ep=reflexe]');await net(p,'réflexe');await p.click('[data-er=go]');let r=0;for(let i=0;i<60&&!await p.locator('[data-epf]').count();i++){if(await p.locator('[data-ej]').count()){await net(p,'réflexe');await p.click('[data-ej]');continue}if(await p.locator('[data-qr]:visible').count()){const j=await p.evaluate(b=>{const Q=__Q();return Q.arme?Q.l[Q.i].c.findIndex(x=>x.juste==b):-1},r%5!=1);if(j>=0){if(!r)await photo(p,'reflexe');await p.click(`[data-qr="${j}"]`);r++;continue}}await p.waitForTimeout(80)}
 assert.ok(r>=10,'réflexe : '+r);assert.match(await texte(p),/trouvées à temps/);await p.click('[data-epf]');dit('réflexe : '+r+' phrases choisies, retour compris');
 // 5. Parcours oral : étape, dialogue, situation
 await p.click('nav [data-tab=cours]');await p.click('#sous [data-tab=oral]');await p.click('#next');await p.click('#act');let sp=0;for(let i=0;i<60;i++){const e=await p.evaluate(()=>{const Q=__Q();return Q?.ex?.[Q.i]&&{t:Q.ex[Q.i].t,mq:Q.ex[Q.i].mq?.findIndex(x=>x.juste),fini:Q.stage}});if(!e||await p.locator('.end').count())break;if(e.t=='sp'&&e.mq>=0){if(!sp)await photo(p,'parcours');await net(p,'étape');await p.click(`[data-o="${e.mq}"]`);await p.click('#act');sp++;await p.waitForSelector('.opt.good')}else if(await p.locator('[data-g]').count()){await p.click('[data-g="2"]');continue}await p.click('#act')}
 assert.ok(sp>=4,'mots à choisir : '+sp);await p.evaluate(()=>document.getElementById('quit').click());if(await p.locator('#leave').count())await p.click('#leave');
 await p.evaluate(()=>__lance({kind:'dlg',u:0}));let dq=0;for(let i=0;i<40&&!await p.locator('.end').count();i++){if(await p.locator('[data-dq]').count()){await net(p,'dialogue');await p.click(`[data-dq="${await p.evaluate(b=>__Q().dq.findIndex(x=>x.juste==b),dq%2==0)}"]`);dq++}await p.click('#act')}assert.ok(dq>=2,'dialogue : '+dq);await p.evaluate(()=>{const b=document.getElementById('quit');b.click()});
 await p.click('nav [data-tab=rev]');await p.click('#quick [data-scene] >> nth=0');assert.ok(await p.locator('[data-qx]').count()>=3);await net(p,'situation');await p.click(`[data-qx="${await p.evaluate(()=>__Q().mc.findIndex(x=>!x.juste))}"]`);assert.match(await texte(p),/Ton choix/);await p.click('#quit');dit(`parcours oral : ${sp} mots, ${dq} répliques de dialogue, situations`);
 // 6. Couper le son en même temps : plus un bruit, et la suite marche
 await p.click('nav [data-tab=path]');await p.click('#jour [data-muet="son"]');await p.evaluate(()=>window.joues=0);await p.click('nav [data-tab=sce]');await p.click('#t-sce [data-sc="k-cafe"] >> nth=0');await p.click('[data-ed=go]');await choisis(p);await net(p,'son coupé');assert.equal(await p.evaluate(()=>joues),0,'aucun son');await p.click('[data-qs]');await p.click('#quit');dit('son coupé d’un geste : rien ne sort du téléphone');
 // 7. Réglages, et retour à la parole en plein scénario
 await p.click('nav [data-tab=me]');await p.click('#sous [data-tab=reg]');assert.equal(await p.getAttribute('#t-reg [data-muet="1"]','aria-pressed'),'true');await p.click('nav [data-tab=sce]');await p.click('#t-sce [data-sc="k-cafe"] >> nth=0');await p.click('[data-ed=go]');await p.click('#qcD [data-muet="0"]');await p.waitForSelector('[data-ed=dit]');assert.equal(await p.locator('[data-qe]').count(),0);await p.click('#quit');dit('réglages, et retour à la parole en plein scénario');await p.context().close();
 // 8. Petit écran
 p=await ouvre({viewport:{width:320,height:568}});await p.click('#jour [data-muet="1"]');await p.click('nav [data-tab=sce]');for(const id of['k-debat','c-couscous']){await p.click(`#t-sce [data-sc="${id}"] >> nth=0`);if(id=='k-debat'){await p.click('[data-ed=go]');await p.waitForSelector('[data-qe]');await photo(p,'petit')}await net(p,'320 px '+id);await p.click('#quit')}dit('iPhone SE : rien ne déborde');
 // 9. Carnet d’erreurs : vrai bouton, exercice ciblé, pas de nouveau gain au clic.
 await p.context().close();p=await ouvre({viewport:{width:320,height:568}});await p.click('#jour [data-muet="1"]');
 await p.evaluate(()=>{const w=__S().w;WahSuivi.erreur(w,'negation','ma … ch',Date.now()-1);WahSuivi.erreur(w,'negation','ma … ch',Date.now());WahSuivi.erreur(w,'genre','x'.repeat(120),Date.now())});
 await p.click('nav [data-tab=rev]');assert.equal(await p.locator('#carnet-erreurs').count(),1);assert.match(await p.innerText('#carnet-erreurs'),/Prioritaire/);
 assert.equal(await p.locator('#carnet-erreurs [data-cible]').count(),2);
 assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#carnet-erreurs button')].every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=document.documentElement.clientWidth+1&&e.scrollWidth<=e.clientWidth+1})));
 const avantCarnet=await p.evaluate(()=>JSON.stringify(__S().w));await p.click('#carnet-erreurs [data-cible="negation"]');
 assert.ok(await p.evaluate(()=>__Q().kind==='meth'&&__Q().ex.length>0&&__Q().ex.every(q=>['nie','pasencore','ra'].includes(q.lecon))));assert.equal(await p.evaluate(()=>JSON.stringify(__S().w)),avantCarnet);await net(p,'carnet silencieux');await p.context().close();dit('carnet d’erreurs : ciblage réel et petit écran');
 assert.deepEqual(err,[]);dit('aucune erreur JavaScript ('+M+')');
}finally{await nav.close();srv.close()}
