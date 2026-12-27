// Parcours dans un vrai navigateur : toutes les étapes, deux appareils, hors connexion. CHROMIUM=/chemin pour un navigateur déjà installé.
import {chromium} from 'playwright';import assert from 'node:assert/strict';import {servir} from './serveur.mjs';
const s=await servir(),nav=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}),err=[],dit=x=>console.log('ok  '+x);
const appareil=async(sw='block')=>{const c=await nav.newContext({viewport:{width:390,height:844},serviceWorkers:sw,permissions:['microphone']});
 if(sw=='block'){await c.route('**/vendor/supabase.js',r=>r.fulfill({path:import.meta.dirname+'/faux-supabase.js',contentType:'text/javascript'}));await c.route('**/config.js*',r=>r.fulfill({body:"window.WAH_CONFIG={url:'x',key:'y',mail:true}",contentType:'text/javascript'}))}
 const p=await c.newPage();p.on('pageerror',e=>err.push(String(e)));await p.goto(s.url);await p.waitForTimeout(300);p.ctx=c;return p};
const xp=p=>p.innerText('#hXp').then(Number),etat=(p,cle='')=>p.evaluate(k=>Object.keys(localStorage).filter(x=>x=='wah2'+k||x.startsWith('wah2'+k+'#')).reduce((s,x)=>WahEtat.merge(s,JSON.parse(localStorage.getItem(x)).s),null),cle),attend=async(f,v,m)=>{for(let i=0;i<60;i++){if(await f()===v)return;await new Promise(r=>setTimeout(r,100))}assert.equal(await f(),v,m)};
// Joue l'étape ouverte jusqu'à la fin en répondant juste
const joue=(p,arret='')=>p.evaluate(async arret=>{const $=x=>document.querySelector(x),$$=x=>[...document.querySelectorAll(x)],W=COURSE.flatMap(u=>u.l.flatMap(l=>l.w)),P=COURSE.flatMap(u=>u.l.flatMap(l=>l.s)),pause=()=>new Promise(r=>setTimeout(r));
 const jetons=t=>t.replace(/[?!.,…]/g,'').split(/\s+/).filter(Boolean);
 for(let n=0;n<400;n++){if($('#ses').hidden)return n;await pause();if(arret&&$(arret))return n;if($('.end')){$('#act').click();return n}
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
 throw Error('étape sans fin : '+$('#ex').innerText.slice(0,120))},arret);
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
 // 2 bis. Seconde revue : gains entremêlés de deux onglets partis de la même sauvegarde (même identifiant, 100 points)
 for(const reseau of[1,0]){p=await appareil();const c=p.ctx;await c.route('**/app.js*',async r=>r.fulfill({contentType:'text/javascript',body:(await(await import('node:fs/promises')).readFile(import.meta.dirname+'/../app.js','utf8')).replace('const GAP=','window.essai={gain:(n,e)=>{gain(n);S.done[e]=n},save:()=>save()};const GAP=')}));
  const mail=`onglets${reseau}@ex.com`;await p.reload();await p.click('#who');await p.click('[data-auth=up]');await p.fill('#aN','Lina');await p.fill('#aE',mail);await p.fill('#aP','motdepasse1');await p.click('#aB');await attend(()=>p.innerText('#who'),'Lina');
  const cle=await p.evaluate(()=>':'+JSON.parse(localStorage.getItem('sb-x-auth-token')).user.id);await p.goto('about:blank');await p.waitForTimeout(100);
  // préparée depuis une page du même site sans l'application, pour qu'aucun onglet n'écrive entre-temps
  const o=await c.newPage();await o.goto(s.url+'README.md');await o.addScriptTag({path:import.meta.dirname+'/../etat.js'});await o.evaluate(k=>{for(const x of Object.keys(localStorage))if(x.startsWith('wah2'))localStorage.removeItem(x);const s=WahEtat.gain(WahEtat.fresh(),'meme',100,'2026-12-25');s.done['0-0']=15;localStorage.setItem('wah2'+k,JSON.stringify({id:'meme',s}))},cle);await o.close();
  const A=p,B=await c.newPage();await A.goto(s.url);await B.goto(s.url);for(const x of[A,B])await attend(()=>xp(x),100,'départ');if(!reseau)await c.setOffline(true);
  await A.evaluate(()=>essai.gain(15,'0-1'));await B.evaluate(()=>essai.gain(10,'0-2'));await A.evaluate(()=>essai.save());await B.evaluate(()=>essai.save());
  if(reseau)await A.waitForTimeout(1500);await A.close();await B.close();await c.setOffline(false);const C=await c.newPage();await C.goto(s.url);await attend(()=>xp(C),125,'réouverture');assert.deepEqual(Object.keys((await etat(C,cle)).done).sort(),['0-0','0-1','0-2']);
  const serveur=async()=>(await s.b.admin('select state from public.progress p join auth.users u on u.id=p.user_id where email=$1',[mail]))[0]?.state?.xp;await attend(serveur,125,'serveur');
  // rafale : 300 gains lancés en même temps dans deux onglets
  const D=await c.newPage();await D.goto(s.url);await attend(()=>xp(D),125);const rafale=x=>x.evaluate(async()=>{for(let i=0;i<150;i++){essai.gain(1,'0-1');if(i%3==0)essai.save();if(i%10==0)await new Promise(r=>setTimeout(r))}essai.save()});await Promise.all([rafale(C),rafale(D)]);await C.close();await D.close();
  const F=await c.newPage();await F.goto(s.url);await attend(()=>xp(F),425,'rafale');await attend(serveur,425,'serveur après rafale');dit('deux onglets entremêlés, '+(reseau?'avec':'sans')+' réseau : 125 points après réouverture, puis 300 gains simultanés tous comptés');
  // page restée sur l'ancienne version : elle écrit dans data après la migration et ne revient jamais
  if(reseau){await s.b.admin("update public.progress p set data=$2 from auth.users u where u.id=p.user_id and email=$1",[mail,{r:0,t:9,xp:10,days:{'2026-12-20':10},streak:1,last:'2026-12-20',done:{'0-3':10},w:{},mine:{}}]);
   for(let i=0;i<2;i++){const N=await appareil();await N.click('#who');await N.fill('#aE',mail);await N.fill('#aP','motdepasse1');await N.click('#aB');await attend(()=>xp(N),435,'appareil vierge');assert.deepEqual(Object.keys((await etat(N,cle)).done).sort(),['0-0','0-1','0-2','0-3']);await N.ctx.close()}await attend(serveur,435,'état enrichi enregistré');dit('gain tardif d’une ancienne page repris sur un appareil vierge')}
  await c.close()}
 // 2 ter. Troisième revue : changement de compte depuis un autre onglet pendant une leçon, micro compris
 {p=await appareil();const c=p.ctx;await c.addInitScript(()=>{const m=navigator.mediaDevices,g=m.getUserMedia.bind(m);window.pistes=[];window.urls=new Set();m.getUserMedia=async x=>{if(window.porte)await window.porte;const s=await g(x);pistes.push(...s.getTracks());return s};
   const f=URL.createObjectURL,r=URL.revokeObjectURL;URL.createObjectURL=b=>{const u=f.call(URL,b);if(!/mpeg/.test(b.type))urls.add(u);return u};URL.revokeObjectURL=u=>{urls.delete(u);r.call(URL,u)};const j=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.lecteur=this;return j.call(this)}});
  await p.reload();await p.waitForTimeout(200);const o=await c.newPage();await o.goto(s.url+'README.md'); // l'autre onglet : change la session, comme le ferait l'app ouverte à côté
  const compte=async nom=>{const[u]=await s.b.admin("insert into auth.users(email,pw,raw_user_meta_data) values($1,'motdepasse1',$2) returning id,email,raw_user_meta_data as user_metadata",[nom+'@micro.com',{name:nom}]);return{user:u}},vers=x=>o.evaluate(x=>x?localStorage.setItem('sb-x-auth-token',JSON.stringify(x)):localStorage.removeItem('sb-x-auth-token'),x);
  const nomDe=n=>attend(()=>p.innerText('#who'),n),actives=()=>p.evaluate(()=>pistes.filter(t=>t.readyState=='live').length),micro=async()=>{await p.click('#next');await joue(p,'#rec')};
  const neuf=async(id,m)=>{const e=await etat(p,id?':'+id:'');assert.deepEqual([e?.xp||0,Object.keys(e?.w||{}).length,Object.keys(e?.done||{}).length],[0,0,0],m)};
  const propre=async m=>{assert.deepEqual(await p.evaluate(()=>[document.getElementById('ses').hidden,document.getElementById('ex').innerHTML,document.getElementById('foot').innerHTML,!!document.getElementById('mine2'),urls.size,!!window.lecteur?.getAttribute('src'),pistes.filter(t=>t.readyState=='live').length]),[true,'','',false,0,false,0],m)};
  // a) A s'est enregistré et se réécoute ; A, puis personne, puis B
  let A=await compte('MicroA'),B=await compte('MicroB');await vers(A);await nomDe('MicroA');await micro();await p.click('#rec');await attend(actives,1);await p.waitForTimeout(400);await p.click('#act');await p.waitForSelector('#mine2');await p.click('#mine2');assert.equal(await p.evaluate(()=>urls.size),1);
  const rep=await p.evaluate(()=>[...urls][0]),avantA=await etat(p,':'+A.user.id);await vers({...A,jeton:'renouvelé'});await p.waitForTimeout(150);assert.equal(await p.isVisible('#mine2'),true,'renouveler le jeton ne ferme rien');
  await vers(null);await nomDe('Connexion');await propre('invité');assert.equal(await p.evaluate(u=>fetch(u).then(()=>1,()=>0),rep),0,'réponse de A illisible');await neuf('','invité');await vers(B);await nomDe('MicroB');await propre('B');await neuf(B.user.id,'B');
  // B fait sa propre leçon : seule sa réponse est rejouable
  await micro();assert.equal(await p.locator('#mine2').count(),0);await p.click('#act');assert.equal(await p.locator('#mine2').count(),0);await joue(p);assert.equal(await xp(p),15);await vers(null);await nomDe('Connexion');await vers(A);await nomDe('MicroA');assert.deepEqual((await etat(p,':'+A.user.id)).w,avantA.w);dit('réponse orale : effacée au changement de compte, jeton renouvelé sans effet');
  // b) avant l'arrêt de la prise de son, passage direct de A à B
  B=await compte('MicroB2');await micro();await p.click('#rec');await attend(actives,1);await p.waitForTimeout(300);await vers({...A,jeton:'encore'});await p.waitForTimeout(150);assert.equal(await actives(),1);await vers(B);await nomDe('MicroB2');await propre('pendant');await p.waitForTimeout(500);await propre('après un arrêt tardif');await neuf(B.user.id,'B2');dit('enregistrement en cours : piste arrêtée, aucun retour tardif');
  // c) autorisation du micro accordée seulement après le changement
  await vers(A);await nomDe('MicroA');B=await compte('MicroB3');await micro();const n0=await p.evaluate(()=>{window.porte=new Promise(r=>window.accorde=r);return pistes.length});await p.click('#rec');await vers(null);await nomDe('Connexion');await vers(B);await nomDe('MicroB3');await p.evaluate(()=>{accorde();porte=null});await attend(()=>p.evaluate(()=>pistes.length),n0+1);await p.waitForTimeout(300);await propre('autorisation tardive');await neuf(B.user.id,'B3');dit('autorisation tardive : piste arrêtée aussitôt');
  // d) autorisation accordée après avoir vu la réponse : le micro ne s'ouvre pas dans le dos de la personne
  await micro();await p.evaluate(()=>{window.porte=new Promise(r=>window.accorde=r)});await p.click('#rec');await p.click('#act');await p.evaluate(()=>{accorde();porte=null});await p.waitForTimeout(400);assert.equal(await actives(),0);await p.click('#quit');await p.click('#leave').catch(()=>{});
  // e) une fenêtre de confirmation ouverte par A ne s'applique pas à B
  await vers(A);await nomDe('MicroA');for(const[ouvre,ok]of[['#kill','#killOk'],['#reset','#wipe']]){await p.click('[data-tab=me]');await p.click(ouvre);await p.waitForSelector(ok);await vers(B);await nomDe('MicroB3');assert.equal(await p.evaluate(()=>document.getElementById('dlg').open),false);assert.equal(await p.locator(ok).count(),0);await vers(A);await nomDe('MicroA')}dit('fenêtre « Supprimer ton compte » fermée au changement de compte');
  // e bis) la famille de A, reçue après l'arrivée de B, ne s'affiche pas chez B
  {await s.b.comme(A.user.id,"select public.create_group('Famille de A')",[]);let lache,tenu=new Promise(r=>lache=r),premier=true,vu;const attendu=new Promise(r=>vu=r);await p.route('**/api',async r=>{if(premier&&/my_group/.test(r.request().postData()||'')){premier=false;vu();await tenu}await r.continue()});
   await p.click('[data-tab=fam]');await attendu;await vers(B);await nomDe('MicroB3');await p.click('[data-tab=path]');await p.click('[data-tab=fam]');await p.waitForTimeout(400);lache();await p.waitForTimeout(400);assert.doesNotMatch(await p.innerText('body'),/Famille de A/);await p.unroute('**/api');await vers(A);await nomDe('MicroA');dit('famille reçue en retard : pas montrée à la personne suivante')}
  // f) quatrième revue : la session initiale tarde (le test la retient). Personne n'est mémorisé, deux réponses et une prise ; B se connecte depuis l'autre onglet
  await p.addInitScript(()=>{window.sessionTardive=new Promise(r=>window.arrive=r)});const deux=async()=>{await micro();await p.evaluate(()=>{});for(let i=0;i<2;i++){await p.click('#act');await p.click('[data-g="2"]');await joue(p,'#rec')}};
  for(const reecoute of[0,1]){await vers(null);await p.reload();await p.waitForTimeout(200);const g0=Object.keys((await etat(p))?.w||{}).length;await deux();const g1=Object.keys((await etat(p)).w).length;assert.ok(g1>g0);await p.click('#rec');await attend(actives,1);await p.waitForTimeout(300);if(reecoute){await p.click('#act');await p.waitForSelector('#mine2')}
   const N=await compte('MicroN'+reecoute);await vers(N);await nomDe('MicroN'+reecoute);await propre('premier événement');await neuf(N.user.id,'premier événement');await p.evaluate(()=>arrive());await p.waitForTimeout(300);await propre('session initiale ensuite');await neuf(N.user.id,'session initiale ensuite');assert.equal(Object.keys((await etat(p)).w).length,g1)}
  dit('premier événement venu d’une autre personne : séance fermée, avec et sans « Me réécouter »');
  // g) même compte : connu dès l'ouverture, la leçon et l'enregistrement continuent quand la session arrive
  await vers(A);await p.reload();await nomDe('MicroA');const x0=(await etat(p,':'+A.user.id))?.xp||0,inv=JSON.stringify(await etat(p));await deux();await p.click('#rec');await attend(actives,1);await p.evaluate(()=>arrive());await p.waitForTimeout(300);assert.equal(await actives(),1);await p.click('#act');await p.waitForSelector('#mine2');await p.click('[data-g="2"]');await joue(p);await nomDe('MicroA');assert.ok((await etat(p,':'+A.user.id)).xp>x0);assert.equal(JSON.stringify(await etat(p)),inv,'rien dans le profil sans compte');
  // h) même compte mémorisé, mais B se connecte avant la session initiale
  await p.reload();await nomDe('MicroA');B=await compte('MicroB4');await micro();await p.click('#rec');await attend(actives,1);await vers(B);await nomDe('MicroB4');await propre('B avant la session de A');await neuf(B.user.id,'B4');dit('session initiale lente : même compte gardé, autre compte séparé');await c.close()}
 // 2 quater. Vraie bibliothèque Supabase, jeton expiré et réseau coupé : aucun événement n'arrive tant que le réseau manque
 {const REF='xfvldqeuqiilwqevnxvv',CLE='sb-'+REF+'-auth-token',U={id:'11111111-1111-4111-8111-111111111111',email:'a@a.fr',user_metadata:{name:'Zak'},aud:'authenticated'},b=x=>Buffer.from(JSON.stringify(x)).toString('base64url'),
   jeton=d=>{const t=Math.floor(Date.now()/1000)+d;return{access_token:b({alg:'HS256',typ:'JWT'})+'.'+b({sub:U.id,exp:t})+'.'+'x'.repeat(43),refresh_token:'r',token_type:'bearer',expires_in:3600,expires_at:t,user:U}};
  const ouvre=async()=>{const c=await nav.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),x={c,coupe:true,envois:[],n:0};
   await c.route(u=>u.hostname==REF+'.supabase.co',async r=>{const q=r.request(),h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(q.method()=='OPTIONS')return r.fulfill({status:204,headers:h});if(x.coupe)return r.abort('internetdisconnected');
    if(/\/token/.test(q.url())){x.neuf=jeton(3600);return r.fulfill({status:200,headers:h,json:x.neuf})}if(/save_progress/.test(q.url())){const d=q.postDataJSON();x.envois.push([q.headers().authorization,d.p_state.xp]);return r.fulfill({status:200,headers:h,json:[{ok:true,version:++x.n,state:d.p_state}]})}return r.fulfill({status:200,headers:h,json:[]})});
   const pre=await c.newPage();await pre.goto(s.url+'README.md');await pre.evaluate(([k,j])=>localStorage.setItem(k,JSON.stringify(j)),[CLE,jeton(-100)]);await pre.close();x.p=await c.newPage();x.p.on('pageerror',e=>err.push(String(e)));await x.p.goto(s.url);return x};
  let x=await ouvre();assert.equal(await x.p.innerText('#who'),'Zak');await x.p.click('#next');await joue(x.p);assert.equal((await etat(x.p,':'+U.id)).xp,15);assert.equal((await etat(x.p))?.xp||0,0);
  await x.p.click('#next');await x.p.click('#act');x.coupe=false;for(let i=0;i<400&&!x.envois.length;i++)await x.p.waitForTimeout(150);assert.equal(await x.p.isVisible('#ses'),true,'le retour du réseau ne coupe pas la leçon');assert.deepEqual(x.envois[0],['Bearer '+x.neuf.access_token,15]);await joue(x.p);assert.equal(await xp(x.p),30);await x.c.close();
  // se déconnecter dans cet état tient, même si le renouvellement du jeton aboutit après
  x=await ouvre();await x.p.click('[data-tab=me]');await x.p.click('#out');await x.p.waitForSelector('#outOk',{timeout:12000}).catch(()=>{});if(await x.p.locator('#outOk').count())await x.p.click('#outOk');await attend(()=>x.p.innerText('#who'),'Connexion');x.coupe=false;await x.p.waitForTimeout(35000);assert.equal(await x.p.innerText('#who'),'Connexion');assert.equal(await x.p.evaluate(k=>localStorage.getItem(k),CLE),null);await x.p.reload();await x.p.waitForTimeout(500);assert.equal(await x.p.innerText('#who'),'Connexion');await x.c.close();
  dit('vraie bibliothèque, jeton expiré hors ligne : bon compte, leçon gardée au retour du réseau, déconnexion tenue')}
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
 // 4. Hors connexion, avec le vrai service worker
 p=await appareil('allow');for(let i=0;i<80&&!await p.evaluate(async()=>!!navigator.serviceWorker.controller&&!!await caches.match('voix/15.json'));i++)await p.waitForTimeout(150);
 await p.ctx.setOffline(true);await p.reload();await p.waitForTimeout(300);await p.click('#next');assert.equal(await p.evaluate(()=>fetch('voix/9.json').then(r=>r.json()).then(x=>x.length>30)),true);await joue(p);assert.equal(await xp(p),15);dit('mode avion : rechargement, voix et leçon');
 assert.deepEqual(err,[]);dit('aucune erreur JavaScript');
}finally{await nav.close();s.fermer()}
process.exit(0);
