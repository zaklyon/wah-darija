import test from 'node:test';import assert from 'node:assert/strict';import E from '../etat.js';import W from '../synchro.js';import {creerBase,transport} from './base.mjs';
const H='2026-12-25',J='2026-12-26',dors=ms=>new Promise(r=>setTimeout(r,ms));
const depart={r:0,t:0,xp:100,days:{[H]:100},streak:1,last:H,done:{'0-0':15},w:{salam:{b:2,d:J,t:5}},mine:{salam:{v:'slam',t:6}},goal:30,snd:true};
const b=await creerBase();
// Un appareil : sa copie locale, son réseau qu'on coupe, sa synchro
const appareil=(id,uid,local=depart)=>{const T=transport(b,uid),a={s:E.lire(local),statuts:[],reseau:true,perd:0,envois:0};
 const net=f=>async(...x)=>{if(!a.reseau)throw Error('hors ligne');return f(...x)};
 a.sync=W.creer({charger:net(T.charger),ecrire:net(async(...x)=>{a.envois++;const r=await T.ecrire(...x);if(a.perd-->0)throw Error('réponse perdue');return r}),lire:()=>a.s,absorber:x=>{a.s=E.merge(a.s,x)},canon:E.canon,statut:s=>a.statuts.push(s),delai:1e9,attendre:()=>0,annuler:()=>{}});
 a.joue=(xp,etape)=>{E.gain(a.s,id,xp,J);a.s.done[etape]=xp;a.sync.modifie()};return a};
const serveur=async u=>(await b.admin('select state,data,version from public.progress where user_id=$1',[u]))[0];
const attendu=s=>{assert.deepEqual([s.xp,s.days[J],Object.keys(s.done).sort().join(' ')],[125,25,'0-0 0-1 0-2'])};
const paire=async n=>{const u=await b.compte(n);await b.comme(u,'insert into public.progress(user_id,data) values($1,$2)',[u,depart]);const A=appareil('A',u),B=appareil('B',u);await A.sync.envoyer();await B.sync.envoyer();return{u,A,B}};

for(const ordre of['A puis B','B puis A'])test('scénario 2 : reconnexion '+ordre,async()=>{
 const{u,A,B}=await paire('s2'+ordre[0]);A.reseau=B.reseau=false;A.joue(15,'0-1');B.joue(10,'0-2');
 assert.equal(await A.sync.envoyer(),false);assert.equal(A.sync.confirme,false);
 const[x,y]=ordre[0]=='A'?[A,B]:[B,A];x.reseau=y.reseau=true;assert.ok(await x.sync.envoyer());assert.ok(await y.sync.envoyer());
 attendu((await serveur(u)).state);await x.sync.relire();attendu(A.s);attendu(B.s);assert.equal((await serveur(u)).state.mine.salam.v,'slam');
});
test('écritures simultanées : personne n’écrase l’autre',async()=>{
 const{u,A,B}=await paire('simul');A.joue(15,'0-1');B.joue(10,'0-2');await Promise.all([A.sync.envoyer(),B.sync.envoyer()]);attendu((await serveur(u)).state);
});
test('réponse perdue puis même envoi rejoué deux fois : toujours 125',async()=>{
 const{u,A,B}=await paire('rejeu');B.joue(10,'0-2');await B.sync.envoyer();A.joue(15,'0-1');await A.sync.relire();A.joue(0,'0-1');A.s.t=1;A.perd=1;
 assert.equal(await A.sync.envoyer(),false,'réponse perdue = non confirmé');assert.ok(await A.sync.envoyer());attendu((await serveur(u)).state);
 const v=(await serveur(u)).version,T=transport(b,u),copie=E.copy(A.s);
 const r=await T.ecrire(copie,Number(v)-1);assert.equal(r.ok,false);assert.equal((await serveur(u)).version,v,'une version périmée n’écrit rien');
 const n=A.envois;assert.ok(await A.sync.envoyer());assert.equal(A.envois,n,'rien à renvoyer');attendu(A.s);
});
test('« sauvegardée » seulement après confirmation, et nouvel essai après échec',async()=>{
 const{A}=await paire('statut');assert.equal(A.statuts.at(-1),'ok');A.joue(15,'0-1');assert.equal(A.statuts.at(-1),'attente');assert.equal(A.sync.confirme,false);
 A.reseau=false;await A.sync.envoyer();assert.equal(A.statuts.at(-1),'erreur');assert.equal(A.s.xp,115,'le gain reste en local');A.reseau=true;await A.sync.envoyer();assert.equal(A.statuts.at(-1),'ok');assert.ok(A.sync.confirme);
 // relance automatique, avec de vrais minuteurs
 let ok=false,panne=1,s=E.fresh(),v=0;const y=W.creer({charger:async()=>({version:0,etat:null}),ecrire:async()=>{if(panne-->0)throw 1;return{ok:true,version:++v}},lire:()=>s,absorber(){},canon:E.canon,statut:x=>ok=x=='ok',delai:1,attendre:(f,ms)=>setTimeout(f,Math.min(ms,5)),annuler:clearTimeout});y.modifie();await dors(60);assert.ok(ok);y.arreter();
});
test('remise à zéro : un appareil resté hors ligne ne la défait pas',async()=>{
 const{u,A,B}=await paire('zero');B.reseau=false;B.joue(10,'0-2');A.s=E.zero(A.s);await A.sync.envoyer();B.reseau=true;await B.sync.envoyer();
 assert.equal((await serveur(u)).state.xp,0);assert.equal(B.s.xp,0);assert.deepEqual(B.s.done,{});
});
test('migration : ancienne sauvegarde serveur reprise, colonne data intacte, ancien client toujours accepté',async()=>{
 const u=await b.compte('migre'),riche={...depart,xp:140,days:{[H]:140}};await b.comme(u,'insert into public.progress(user_id,data) values($1,$2)',[u,riche]);
 const A=appareil('A',u);A.joue(15,'0-1');await A.sync.envoyer();const r=await serveur(u);assert.equal(r.state.xp,155);assert.deepEqual(r.data,riche);
 await b.comme(u,'insert into public.progress(user_id,data,updated_at) values($1,$2,now()) on conflict(user_id) do update set user_id=excluded.user_id,data=excluded.data,updated_at=excluded.updated_at',[u,{...riche,xp:150}]);assert.equal((await serveur(u)).state.xp,155);
});
test('nouveau compte sans ligne en base',async()=>{const u=await b.compte('neuf'),A=appareil('A',u,null);A.s=E.fresh();A.joue(15,'0-0');assert.ok(await A.sync.envoyer());assert.equal((await serveur(u)).state.xp,15)});

// Écritures tardives d'une page restée sur l'ancienne version (seconde revue de la PR #2)
const V1=(xp,etape,r=0)=>({...depart,r,xp:100+xp,days:{...depart.days,[J]:xp},last:J,streak:2,done:{...depart.done,[etape]:xp}});
const ecritV1=(u,d)=>b.comme(u,'insert into public.progress(user_id,data,updated_at) values($1,$2,now()) on conflict(user_id) do update set user_id=excluded.user_id,data=excluded.data,updated_at=excluded.updated_at',[u,d]);
test('ancienne page : son gain tardif est repris, même si elle ne revient jamais',async()=>{
 const u=await b.compte('tardif');await ecritV1(u,depart);const A=appareil('A',u);A.joue(15,'0-1');assert.ok(await A.sync.envoyer());
 await ecritV1(u,V1(10,'0-2')); // B n'est jamais mis à jour et disparaît
 const N=appareil('N',u,null);N.s=E.fresh();assert.ok(await N.sync.envoyer());attendu(N.s);attendu((await serveur(u)).state);
 const v=(await serveur(u)).version;for(let i=0;i<2;i++){assert.ok(await A.sync.relire());assert.ok(await N.sync.relire());attendu(A.s);attendu(N.s)}
 assert.equal((await serveur(u)).version,v,'relire ne réécrit pas');
 // B finit par se mettre à jour avec sa copie locale : rien n'est compté deux fois
 const B=appareil('B',u,V1(10,'0-2'));assert.ok(await B.sync.envoyer());attendu(B.s);B.joue(5,'0-d');await B.sync.envoyer();await A.sync.relire();assert.equal(A.s.xp,130);
});
test('ancienne page : une remise à zéro n’est pas défaite, une remise à zéro tardive est respectée',async()=>{
 const u=await b.compte('tardif0');await ecritV1(u,depart);const A=appareil('A',u);await A.sync.envoyer();A.s=E.zero(A.s);await A.sync.envoyer();
 await ecritV1(u,V1(10,'0-2'));await A.sync.relire();assert.deepEqual([A.s.xp,Object.keys(A.s.done).length],[0,0]);assert.equal((await serveur(u)).state.xp,0);
 A.joue(15,'0-1');await A.sync.envoyer();await ecritV1(u,{...depart,r:A.s.r+1,xp:0,days:{},streak:0,last:'',done:{}});await A.sync.relire();assert.equal(A.s.xp,0);assert.equal((await serveur(u)).state.xp,0);
});
