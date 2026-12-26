// Parcours dans un vrai navigateur : toutes les étapes, deux appareils, hors connexion. CHROMIUM=/chemin pour un navigateur déjà installé.
import {chromium} from 'playwright';import assert from 'node:assert/strict';import {servir} from './serveur.mjs';
const s=await servir(),nav=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}),err=[],dit=x=>console.log('ok  '+x);
const appareil=async(sw='block')=>{const c=await nav.newContext({viewport:{width:390,height:844},serviceWorkers:sw,permissions:['microphone']});
 if(sw=='block'){await c.route('**/vendor/supabase.js',r=>r.fulfill({path:import.meta.dirname+'/faux-supabase.js',contentType:'text/javascript'}));await c.route('**/config.js*',r=>r.fulfill({body:"window.WAH_CONFIG={url:'x',key:'y',mail:true}",contentType:'text/javascript'}))}
 const p=await c.newPage();p.on('pageerror',e=>err.push(String(e)));await p.goto(s.url);await p.waitForTimeout(300);p.ctx=c;return p};
const xp=p=>p.innerText('#hXp').then(Number),etat=(p,cle='')=>p.evaluate(k=>JSON.parse(localStorage.getItem('wah2'+k))?.s,cle),attend=async(f,v,m)=>{for(let i=0;i<60;i++){if(await f()===v)return;await new Promise(r=>setTimeout(r,100))}assert.equal(await f(),v,m)};
// Joue l'étape ouverte jusqu'à la fin en répondant juste
const joue=p=>p.evaluate(async()=>{const $=x=>document.querySelector(x),$$=x=>[...document.querySelectorAll(x)],W=COURSE.flatMap(u=>u.l.flatMap(l=>l.w)),P=COURSE.flatMap(u=>u.l.flatMap(l=>l.s)),pause=()=>new Promise(r=>setTimeout(r));
 const jetons=t=>t.replace(/[?!.,…]/g,'').split(/\s+/).filter(Boolean);
 for(let n=0;n<400;n++){if($('#ses').hidden)return n;await pause();if($('.end')){$('#act').click();return n}
  if($('.pairs')){for(const l of $$('[data-p^=L]'))for(const r of $$('[data-p^=R]')){if(l.disabled||r.disabled)continue;if(!l.classList.contains('sel'))l.click();r.click()}}
  else if($('[data-g]')){$('[data-g="2"]').click();continue}
  else if($('#ans')){const w=W.find(x=>x[2]==$('.bub').innerText.trim());$('#ans').value=w[0];$('#ans').dispatchEvent(new Event('input',{bubbles:true}));$('#act').click()}
  else if($('#line')){const f=P.find(x=>x[2]==$('.bub').innerText.trim());for(const t of jetons(f[0])){const c=$$('#bank .chip:not(.used)').find(x=>x.innerText.toLowerCase()==t.toLowerCase());c.click()}$('#act').click()}
  else if($('[data-o]')&&!$('[data-o]').disabled){const o=$$('[data-o]'),t=o.map(x=>x.lastChild.textContent),h=$('#ex h2').textContent,say=$('#ex [data-say]')?.dataset.say;let a;
   for(const u of COURSE)for(const q of u.r?.q||[])if(q[0]==h)a=q[1];
   if(!a&&h.startsWith('Comment dit-on'))a=W.find(x=>h.includes('« '+x[2]+' »')&&t.includes(x[0]))[0];
   if(!a&&$('#gap')){const f=P.find(x=>x[2]==$('#ex p').textContent);a=t.find(x=>jetons(f[0]).some(y=>y.toLowerCase()==x.toLowerCase()))}
   if(!a)a=[...W,...P].find(x=>x[1]==say&&t.includes(x[2]))?.[2];
   const i=t.indexOf(a);if(i<0)throw Error('réponse introuvable : '+h);o[i].click();$('#act').click();if($('#ft.bad'))throw Error('refusé : '+a)}
  if($('#act')&&!$('#act').disabled)$('#act').click()}
 throw Error('étape sans fin : '+$('#ex').innerText.slice(0,120))});
try{
 // 1. Toutes les étapes, avec exercices écrits, depuis une sauvegarde de l'ancien format
 let p=await appareil();await p.evaluate(()=>localStorage.setItem('wah1',JSON.stringify({r:0,t:1,xp:15,days:{'2026-12-20':15},streak:1,last:'2026-12-20',done:{'0-0':15},w:{salam:{b:3,d:'2026-12-22',t:5}},mine:{salam:{v:'slam',t:6}},goal:60,ecr:true,snd:true})));await p.reload();await p.waitForTimeout(200);
 assert.equal(await xp(p),15);const total=await p.evaluate(()=>COURSE.reduce((a,u)=>a+u.l.length+1+(u.r?1:0),0));
 for(let i=1;i<total;i++){await p.click('#next');await joue(p)}
 let e=await etat(p);assert.equal(Object.keys(e.done).length,total);assert.equal(e.mine.salam.v,'slam');assert.equal(e.goal,60);assert.ok(await p.evaluate(()=>localStorage.getItem('wah1')),'ancienne sauvegarde gardée');dit(total+' étapes jouées avec exercices écrits, ancienne sauvegarde reprise');
 for(const r of['srs','pairs']){await p.click('[data-tab=rev]');await p.click(`[data-rev=${r}]`);await joue(p)}await p.click('[data-rev=free]');await p.waitForTimeout(300);await p.click('#quit');dit('révision, paires, mains libres');
 await p.ctx.close();
 // 2. Deux onglets du même appareil
 p=await appareil();const q=await p.ctx.newPage();await q.goto(s.url);await q.waitForTimeout(200);
 await p.click('#next');await joue(p);await q.waitForTimeout(150);assert.equal(await xp(q),15);await q.click('#next');await joue(q);await p.waitForTimeout(150);assert.deepEqual([await xp(p),await xp(q)],[30,30]);dit('deux onglets : 30 points des deux côtés');await p.ctx.close();
 // 3. Scénario 2 de l'issue : deux appareils, coupure, reconnexion dans les deux ordres
 for(const ordre of[0,1]){const mail=`zak${ordre}@ex.com`,A=await appareil();await A.click('#who');await A.click('[data-auth=up]');await A.fill('#aN','Zak');await A.fill('#aE',mail);await A.fill('#aP','motdepasse1');await A.click('#aB');await attend(()=>A.innerText('#who'),'Zak');
  await A.click('#next');await joue(A);await A.click('[data-tab=me]');await attend(()=>A.evaluate(()=>document.body.innerText.includes('Progression sauvegardée.')),true);await A.click('[data-tab=path]');
  const B=await appareil();await B.click('#who');await B.fill('#aE',mail);await B.fill('#aP','motdepasse1');await B.click('#aB');await attend(()=>xp(B),15);
  for(const x of[A,B])await x.ctx.setOffline(true);await A.click('#next');await joue(A);await B.click('[data-node="0"]');await joue(B);await B.click('#next');await joue(B);assert.deepEqual([await xp(A),await xp(B)],[30,45]);
  await B.click('[data-tab=me]');await attend(()=>B.evaluate(()=>document.body.innerText.includes("attendent d'être envoyés")),true);await B.click('[data-tab=path]');
  const[x,y]=ordre?[B,A]:[A,B];await x.ctx.setOffline(false);await x.waitForTimeout(500);await y.ctx.setOffline(false);await attend(()=>xp(y),60,'second');await x.evaluate(()=>dispatchEvent(new Event('online')));await attend(()=>xp(x),60,'premier');
  const[r]=await s.b.admin("select state from public.progress p join auth.users u on u.id=p.user_id where email=$1",[mail]);assert.equal(r.state.xp,60);assert.equal(Object.keys(r.state.dev).length,2);dit('deux appareils, ordre '+(ordre?'B puis A':'A puis B')+' : 60 points partout');
  if(!ordre){// déconnexion hors ligne : rien ne se perd
   await A.ctx.setOffline(true);await A.click('#next');await joue(A);await A.click('[data-tab=me]');await A.click('#out');await A.click('#outOk');await attend(()=>A.innerText('#who'),'Connexion');assert.equal(await xp(A),0);await A.ctx.setOffline(false);await A.click('#who');await A.fill('#aE',mail);await A.fill('#aP','motdepasse1');await A.click('#aB');await attend(()=>xp(A),75);dit('déconnexion hors ligne : le gain en attente revient et part');
   // remise à zéro sur A, vieille copie sur B
   await B.ctx.setOffline(true);await A.click('[data-tab=me]');await A.click('#reset');await A.click('#wipe');await attend(()=>xp(A),0);await A.waitForTimeout(1200);await B.ctx.setOffline(false);await B.evaluate(()=>dispatchEvent(new Event('online')));await attend(()=>xp(B),0);dit('remise à zéro : la vieille copie ne la défait pas')}
  await A.ctx.close();await B.ctx.close()}
 // 4. Vocaux des proches : chacun les siens sur un navigateur partagé
 const vocal=(n=11,f=16000)=>{const o=[];for(let k=0;k<n;k++){for(let i=0;i<f*1.4;i++)o.push(0);for(let i=0;i<f*(.5+.05*k);i++)o.push(Math.sin(i*(.08+.01*k))*9000|0)}const b=Buffer.alloc(44+o.length*2);b.write('RIFF');b.writeUInt32LE(36+o.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(f,24);b.writeUInt32LE(f*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(o.length*2,40);o.forEach((x,i)=>b.writeInt16LE(x,44+i*2));return b};
 const voixDe=async(p,l='0-0')=>{await p.click('[data-tab=me]');await p.click('summary');await p.click(`[data-voix="${l}"]`);const t=await p.innerText('#ex p');return t},ferme=async p=>{await p.click('#quit');await p.click('[data-tab=path]')};
 const importe=async(p,l,part)=>{await voixDe(p,l);await p.setInputFiles('#vf',{name:'v.wav',mimeType:'audio/wav',buffer:vocal(await p.evaluate(l=>{const[a,b]=l.split('-');return COURSE[a].l[b].w.length+COURSE[a].l[b].s.length},l))});await p.waitForSelector('[data-seg]');if(part)await p.check('#vpart');await p.click('#act');await p.waitForFunction(()=>/enregistrée/.test(document.getElementById('vmsg').textContent));await ferme(p)};
 const entre=async(p,nom,mdp='motdepasse1')=>{await p.click('#who');if(nom!='retour'){await p.click('#dlg [data-auth=up]');await p.fill('#aN',nom);await p.fill('#aE',nom+'@voix.com')}else await p.fill('#aE','Ana@voix.com');await p.fill('#aP',mdp);await p.click('#aB');await p.waitForFunction(()=>!document.getElementById('dlg').open)},sort=async p=>{await p.click('[data-tab=me]');await p.click('#out');await attend(()=>p.innerText('#who'),'Connexion');await p.click('[data-tab=path]')};
 p=await appareil();
 // un vocal importé avant cette version, rangé sans compte
 await importe(p,'0-1',true);assert.match(await voixDe(p,'0-1'),/12 sont partagés/);await ferme(p);
 await importe(p,'0-0');await entre(p,'Ana');await p.waitForTimeout(400);assert.match(await voixDe(p),/11 sur 11/);await ferme(p);await sort(p);
 assert.match(await voixDe(p),/0 sur 11/);await ferme(p);await entre(p,'Lina');assert.match(await voixDe(p),/0 sur 11/);await ferme(p);assert.match(await voixDe(p,'0-1'),/12 sur 12.*partagés/);
 await p.click('#vmoi');await p.waitForFunction(()=>/réservées/.test(document.getElementById('vmsg').textContent));assert.doesNotMatch(await p.innerText('#ex p'),/partagé/);await ferme(p);await sort(p);
 await entre(p,'retour');assert.match(await voixDe(p),/11 sur 11/);await ferme(p);assert.match(await voixDe(p,'0-1'),/0 sur 12/);await ferme(p);
 await p.click('[data-node="0"]');const src=await p.evaluate(async()=>{let u='';const j=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){u=this.src;return j.call(this)};document.querySelector('#ex .li .spk').click();await new Promise(r=>setTimeout(r,300));return fetch(u).then(r=>r.blob()).then(b=>b.type)});assert.equal(src,'audio/wav');await p.click('#quit');dit('vocaux : séparés par compte, partage choisi, reprise à l’inscription');
 // 5. Mot de passe oublié
 await sort(p);await p.click('#who');await p.fill('#aE','Ana@voix.com');await p.click('#oubli');assert.equal(await p.inputValue('#oE'),'Ana@voix.com');await p.click('#fo .cta');await p.waitForFunction(()=>/Si un compte existe/.test(document.getElementById('oM').textContent));assert.equal(await p.evaluate(()=>LIEN),s.url);await p.click('#fo [data-x]');
 await entre(p,'retour');await p.evaluate(()=>{location.hash='retour-mail'});await p.reload();await p.waitForSelector('#pP');await p.fill('#pP','nouveau-mdp');await p.click('#fp .cta');await p.waitForFunction(()=>/Mot de passe changé/.test(document.getElementById('dlg').textContent));await p.click('#dlg [data-x]');await sort(p);await entre(p,'retour','nouveau-mdp');assert.equal(await p.innerText('#who'),'Ana');dit('mot de passe oublié : lien, nouveau mot de passe, reconnexion');
 const avant=await p.evaluate(()=>new Promise(r=>{indexedDB.open('wah').onsuccess=e=>{const q=e.target.result.transaction('voix').objectStore('voix').getAllKeys();q.onsuccess=()=>r(q.result.length)}}));await p.click('[data-tab=me]');await p.click('#kill');await p.click('#killOk');await attend(()=>p.innerText('#who'),'Connexion');
 const apres=await p.evaluate(()=>new Promise(r=>{indexedDB.open('wah').onsuccess=e=>{const q=e.target.result.transaction('voix').objectStore('voix').getAllKeys();q.onsuccess=()=>r(q.result.length)}}));assert.deepEqual([avant,apres],[23,12]);dit('compte supprimé : ses vocaux aussi, pas ceux des autres');await p.ctx.close();
 // 6. Hors connexion, avec le vrai service worker
 p=await appareil('allow');for(let i=0;i<80&&!await p.evaluate(async()=>!!navigator.serviceWorker.controller&&!!await caches.match('voix/15.json'));i++)await p.waitForTimeout(150);
 await p.ctx.setOffline(true);await p.reload();await p.waitForTimeout(300);await p.click('#next');assert.equal(await p.evaluate(()=>fetch('voix/9.json').then(r=>r.json()).then(x=>x.length>30)),true);await joue(p);assert.equal(await xp(p),15);dit('mode avion : rechargement, voix et leçon');
 assert.deepEqual(err,[]);dit('aucune erreur JavaScript');
}finally{await nav.close();s.fermer()}
process.exit(0);
