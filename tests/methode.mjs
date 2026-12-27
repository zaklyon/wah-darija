// La méthode dans un vrai navigateur : chaque écran, chaque bouton, clavier, reprise. npm run methode
// NAVIGATEUR=webkit pour le moteur de Safari. DOSSIER=/chemin pour tester la copie faite par outils/apercu.mjs.
import assert from 'node:assert/strict';import http from 'node:http';import fs from 'node:fs';import pw from 'playwright';
const R=process.env.DOSSIER?new URL('file://'+process.env.DOSSIER+'/'):new URL('../',import.meta.url),T={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',woff2:'font/woff2',png:'image/png',webmanifest:'application/json'};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0];fs.readFile(new URL('.'+(p=='/'?'/index.html':p),R),(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/html'});r.end(p=='/config.js'?'window.WAH_CONFIG={}':b)})});
await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/',M=process.env.NAVIGATEUR||'chromium';
const nav=await pw[M].launch({...(M=='chromium'&&process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),...(M=='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{})});
const err=[],dit=x=>console.log('ok ',x),E=await import('../exercices.js').then(x=>x.default);
const ouvre=async(ap={})=>{const c=await nav.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block',...ap}),p=await c.newPage();p.on('pageerror',e=>err.push(String(e)));p.on('dialog',d=>{err.push('dialogue natif : '+d.message());d.dismiss()});await p.goto(url);await p.waitForSelector('#seance');return p};
const etat=p=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k=='wah2'||k.startsWith('wah2#')).reduce((s,k)=>WahEtat.merge(s,JSON.parse(localStorage.getItem(k)).s),null));
const net=async(p,ou)=>{const d=await p.evaluate(()=>{const w=document.documentElement.clientWidth,l=[...document.querySelectorAll('button,input,select,p,h2,h3,td,th')].filter(e=>e.offsetParent&&!e.closest('.fil')&&(e.getBoundingClientRect().right>w+1||e.getBoundingClientRect().left<-1)).map(e=>e.textContent.slice(0,40)||e.id);return{l,s:document.documentElement.scrollWidth>w+1,t:document.body.innerText.match(/undefined|\bnull\b|NaN|\[object/)?.[0]}});assert.deepEqual(d,{l:[],s:false,t:undefined},ou)};
// Répond à la question affichée : bonne réponse, ou celle qu'on lui donne
const q=p=>p.evaluate(()=>window.__q?.());
const passe=async(p,rep,clavier)=>{const x=await q(p);const r=rep??(x.sens=='fr'?x.fr[0]:x.ok[0]);await p.fill('#mot',r);if(clavier)await p.press('#mot','Enter');else await p.click('#ok');await p.waitForSelector('.ret');return{x,bon:await p.locator('.ret.bon').count()==1}};
try{
 // Une fenêtre sur la question en cours, pour répondre juste sans dupliquer la logique de l'app
 const app=fs.readFileSync(new URL('app.js',R),'utf8');assert.ok(app.includes('// ---- Session\nlet Q=null'));
 const orig=ouvre;const page=async o=>{const c=await nav.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block',...o}),p=await c.newPage();await p.route('**/app.js*',r=>r.fulfill({contentType:'text/javascript',body:app.replace('// ---- Session\nlet Q=null','window.__q=()=>Q&&Q.ex&&Q.ex[Q.i];window.__Q=()=>Q;\nlet Q=null')}));p.on('pageerror',e=>err.push(String(e)));p.on('dialog',d=>{err.push('dialogue natif');d.dismiss()});await p.goto(url);await p.waitForSelector('#seance');return p};
 let p=await page();
 // 1. Première séance du jour, tout juste, au clavier puis au doigt
 await net(p,'accueil');await p.click('#seance');let n=0,k=0;while(await p.locator('#mot').count()){const{x,bon}=await passe(p,null,k++%2);assert.ok(bon,x.genre+' '+x.ok[0]);await net(p,'question '+x.genre);n++;await p.click('[data-suite]')}
 assert.ok(n>=9,'séance trop courte : '+n);assert.match(await p.innerText('#ex h2'),new RegExp(`^${n} sur ${n}`));await net(p,'fin de séance');await p.click('[data-ferme]');let s=await etat(p);assert.equal(s.w['#pers'].b,1,'un seul palier le premier jour');assert.ok(s.xp>0);dit('séance du jour : '+n+' questions, palier et points enregistrés');
 // 2. Toutes les leçons s'ouvrent ; chacune lance un entraînement
 await p.click('[data-tab=cours]');await net(p,'cours');const ids=E.LECONS.map(l=>l.id);
 for(const id of ids){await p.click(`#t-cours [data-lecon="${id}"]`);await net(p,'leçon '+id);assert.ok((await p.innerText('#ex')).length>300,id);await p.click('[data-entrainer]');const{x,bon}=await passe(p);assert.ok(bon,id+' '+x.ok[0]);await p.click('#quit');await p.waitForSelector('#t-cours h2')}
 dit(ids.length+' leçons ouvertes et essayées');
 // 3. Erreurs expliquées, réécriture, indice, « je ne sais pas », version de la famille
 await p.click('[data-lecon="pa-reg"]');await p.click('[data-entrainer]');for(let i=0;i<30;i++){const x=await q(p);if(x.o&&x.sens=='dz'&&x.voisins.some(v=>v.code=='personne'))break;await p.click('[data-passe]');await p.click('[data-suite]');if(!await p.locator('#mot').count()){await p.click('[data-ferme]');await p.click('[data-lecon="pa-reg"]');await p.click('[data-entrainer]')}}
 let x=await q(p),v=x.voisins.find(v=>v.code=='personne');await passe(p,v.dz[0]);assert.match(await p.innerText('.ret'),/Tu as écrit la forme de/);assert.equal(await p.locator('.tb .bon').count(),1);assert.equal(await p.locator('[data-suite]').count(),1);await net(p,'erreur');
 await p.click('[data-refaire]');await p.fill('#mot',x.ok[0]);await p.click('#ok');await p.waitForTimeout(150);s=await etat(p);assert.ok(s.w['!personne'].n>=1);dit('erreur nommée, tableau, réécriture');
 await p.click('[data-aide]');assert.ok((await p.innerText('#ind')).length>1);x=await q(p);await passe(p);assert.match(await p.innerText('.ret h3'),/indice|Juste/);await p.click('[data-suite]');
 if(await p.locator('[data-passe]').count()){await p.click('[data-passe]');assert.match(await p.innerText('.ret h3'),/La réponse/);await p.click('[data-suite]')}
 for(let i=0;i<20&&await p.locator('#mot').count();i++){x=await q(p);if(x.sens=='dz'&&!x.lu.audio)break;await p.click('[data-passe]');await p.click('[data-suite]')}
 if(await p.locator('#mot').count()){x=await q(p);await passe(p,'blablabla tout autre');await p.click('[data-chez]');s=await etat(p);assert.equal(s.mine['p:'+x.modele.dz].v,'blablabla tout autre');dit('version de la famille notée')}
 await p.click('#quit');
 // 4. À voix haute, sans micro obligatoire
 await p.click('[data-lecon="nie"]');await p.click('[data-entrainer]');while(!await p.locator('[data-oral]').count()){await p.click('[data-passe]');await p.click('[data-suite]')}await p.click('[data-oral]');assert.equal(await p.locator('#mot').count(),0);await p.click('[data-compare]');await net(p,'oral');const avant=(await etat(p)).w['#nie'].n;await p.click('[data-jug="2"]');s=await etat(p);assert.equal(s.w['#nie'].n,avant+1);assert.ok(s.w['#nie'].b<=3);await p.click('#quit');dit('réponse à voix haute');
 // 5. Lettres du darija, insérées au curseur
 await p.click('[data-lecon="ra"]');await p.click('[data-entrainer]');while(!await p.locator('[data-ltr]').count()){await p.click('[data-passe]');await p.click('[data-suite]')}await p.fill('#mot','ma');await p.click('[data-ltr="7"]');await p.click('[data-ltr="kh"]');assert.equal(await p.inputValue('#mot'),'ma7kh');assert.equal(await p.isEnabled('#ok'),true);await p.click('#quit');dit('lettres 3, 7, q, kh… à portée de pouce');
 // 6. Conversations
 for(const c of E.conversations){await p.click(`[data-conv="${c.id}"]`);for(const t of c.tours){await p.fill('#mot',t[4].split('|')[0]);await p.click('#ok');await p.waitForSelector('#cr .bon');await net(p,'conversation '+c.id);await p.click('[data-tour]')}assert.match(await p.innerText('#ex'),new RegExp(`${c.tours.length} réponses sur ${c.tours.length}`));await p.click('[data-ferme]')}
 await p.click('[data-conv="k-souk"]');await p.fill('#mot','je sais pas trop');await p.click('#ok');assert.match(await p.innerText('#cr'),/Je ne suis pas sûr de te comprendre/);await p.click('[data-tour]');await p.click('#quit');dit(E.conversations.length+' conversations jouées en entier, réponse inconnue reconnue comme telle');
 // 7. Tableau des verbes
 await p.click('[data-verbes]');for(const id of await p.$$eval('#vb option',l=>l.map(o=>o.value))){await p.selectOption('#vb',id);assert.ok(await p.locator('.tb tr').count()>=3,id)}for(const t of['past','fut','impf','cont','imp','pres'])if(await p.isEnabled(`[data-tps=${t}]`)){await p.click(`[data-tps=${t}]`);await net(p,'verbes '+t)}await p.selectOption('#vb','chrob');await p.check('#vneg');assert.match(await p.innerText('.tb'),/ma necchorbouch/);await p.click('[data-ferme]');dit('tableau des verbes');
 // 8. Bilan d'étape, filtres
 await p.click('[data-bilan="0"]');n=0;while(await p.locator('#mot').count()){assert.equal(await p.locator('[data-aide],[data-oral]').count(),0,'sans aide');const x=await q(p);await passe(p,n%5==4?'zzz':null);n++;await p.click('[data-suite]')}assert.ok(n>=9);assert.match(await p.innerText('.but'),/étape/);await net(p,'bilan');await p.click('[data-ferme]');
 for(const f of['C','G','V','K','tout']){await p.click(`[data-filtre="${f}"]`);await net(p,'filtre '+f)}dit('bilan d’étape et filtres');
 // 9. Réviser : compétences du jour, confusions
 await p.click('[data-tab=rev]');await net(p,'réviser');if(await p.locator('[data-dues]').count()){await p.click('[data-dues]');await passe(p);await p.click('#quit')}if(await p.locator('[data-cible]').count()){await p.click('[data-cible]');await p.waitForSelector('#mot');await p.click('#quit')}
 if(await p.locator('[data-ombre]').count()){await p.click('[data-ombre=""]');await net(p,'répéter');await p.click('[data-ombresuite]');await p.click('#quit')}if(await p.locator('[data-dictees]').count()){await p.click('[data-dictees]');assert.equal(await p.locator('.ecoute .rond').count(),1);await passe(p);await p.click('#quit')}dit('révision, confusions, dictée, répétition');
 // 10. Fermer et rouvrir : tout est là
 const c=p.context(),av=await etat(p);await p.close();p=await c.newPage();p.on('pageerror',e=>err.push(String(e)));await p.goto(url);await p.waitForSelector('#seance');assert.deepEqual((await etat(p)).w,av.w);assert.ok(+await p.innerText('#hSur')==ids.length);await p.context().close();dit('progression retrouvée après fermeture');
 // 11. Autres formats
 for(const[nom,vp]of[['iPhone SE',{width:320,height:568}],['iPad',{width:820,height:1180}],['PC',{width:1440,height:900}],['iPhone couché',{width:844,height:390}]]){p=await page({viewport:vp});await net(p,nom);for(const t of['cours','rev','lex','me','path']){await p.click(`[data-tab=${t}]`);await net(p,nom+' '+t)}await p.click('[data-tab=cours]');await p.click('[data-lecon="pr-reg"]');await net(p,nom+' leçon');await p.click('[data-entrainer]');await net(p,nom+' question');await passe(p,'zzz');await net(p,nom+' correction');await p.context().close()}dit('iPhone SE, iPad, PC et paysage : rien ne déborde');
 // 12. Clavier d'iPhone : la partie visible rétrécit, le bouton reste au-dessus
 p=await page();await p.click('#seance');await p.evaluate(()=>{Object.defineProperty(visualViewport,'height',{value:430,configurable:true});visualViewport.dispatchEvent(new Event('resize'))});const b=await p.locator('#ok').boundingBox();assert.ok(b.y+b.height<=431,'bouton caché par le clavier : '+JSON.stringify(b));await p.context().close();dit('le bouton reste visible avec le clavier');
 assert.deepEqual(err,[]);dit('aucune erreur JavaScript ('+M+')')
}finally{await nav.close();srv.close()}
