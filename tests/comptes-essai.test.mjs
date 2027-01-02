// Quatre comptes inventés, douze appareils, une vraie base embarquée : coupures, réponses perdues et envois croisés tirés au hasard (graine fixe).
// Rien ne sort de l'ordinateur : aucune adresse Supabase n'est utilisée.
// Portée : la base et la synchronisation, avec un auth.uid() simulé. Les sessions et les refus par HTTP sont testés dans serveur-essai.test.mjs.
import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {creerBase,transport} from './base.mjs';
const E=createRequire(import.meta.url)('../etat.js'),Y=createRequire(import.meta.url)('../synchro.js'),S=createRequire(import.meta.url)('../suivi.js');
const hasard=g=>()=>(g=Math.imul(g^g>>>15,g|1),g^=g+Math.imul(g^g>>>7,g|61),((g^g>>>14)>>>0)/4294967296);
const jour=n=>new Date(Date.UTC(2026,11,1+n,12)).toISOString().slice(0,10);
const appareil=(id,tr,r)=>{const a={id,s:E.fresh(),coupe:0,perdu:0};
 const net=f=>async(...x)=>{if(a.coupe)throw Error('réseau');const y=await f(...x);if(a.perdu&&r()<.3)throw Error('réponse perdue');return y};
 a.sync=Y.creer({charger:net(tr.charger),ecrire:net(tr.ecrire),lire:()=>a.s,absorber:x=>{a.s=E.merge(a.s,x)},canon:E.canon,attendre:()=>0,annuler:()=>{}});return a};
test('quatre comptes, douze appareils, coupures et réponses perdues : chaque point est compté une fois, chez la bonne personne',async()=>{
 const b=await creerBase(),r=hasard(20270101),G=[];
 for(let c=0;c<4;c++){const uid=await b.compte('essai'+c),tr=transport(b,uid);G.push({uid,xp:0,jours:{},done:new Set,A:[0,1,2].map(k=>appareil(`c${c}a${k}`,tr,r))})}
 for(let t=0;t<900;t++){const g=G[r()*4|0],a=g.A[r()*3|0],q=r();
  if(q<.5){const x=5+(r()*4|0)*5,j=jour(t/60|0),id=`${r()*12|0}-${r()*4|0}`;E.gain(a.s,a.id,x,j);a.s.done[id]=Math.max(a.s.done[id]||0,x);g.xp+=x;g.jours[j]=(g.jours[j]||0)+x;g.done.add(id)}
  else if(q<.62)a.coupe=!a.coupe;else if(q<.7)a.perdu=!a.perdu;
  // Deux appareils du même compte envoient en même temps
  else if(q<.85)await Promise.all(g.A.map(x=>x.sync.envoyer()));else await(r()<.5?a.sync.relire():a.sync.envoyer())}
 for(const g of G){for(const a of g.A)a.coupe=a.perdu=0;for(let k=0;k<3;k++)for(const a of g.A)await a.sync.relire();
  for(const a of g.A){assert.equal(a.s.xp,g.xp);assert.deepEqual(a.s.days,g.jours);assert.deepEqual(new Set(Object.keys(a.s.done)),g.done);assert.equal(E.canon(a.s),E.canon(g.A[0].s));assert.ok(Object.keys(a.s.dev).every(d=>d.slice(0,2)==g.A[0].id.slice(0,2)),'compteur venu d’un autre compte')}}
});
test('aucun compte ne lit ni n’écrit chez un autre, même en insistant ; un visiteur n’a accès à rien',async()=>{
 const b=await creerBase(),A=await b.compte('a'),B=await b.compte('b');for(const u of[A,B]){const s=E.fresh();E.gain(s,u,u==A?10:70,jour(0));await transport(b,u).ecrire(s,0)}
 const avant=JSON.stringify(await b.admin('select * from public.progress order by user_id'));
 assert.equal((await b.comme(A,'select * from public.progress')).length,1);assert.equal((await b.comme(A,'select * from public.profiles')).length,1);
 assert.deepEqual(await b.comme(A,'select * from public.progress where user_id=$1',[B]),[]);
 for(const[q,p]of[['update public.progress set data=$2 where user_id=$1 returning 1',[B,{xp:1}]],['update public.profiles set name=$2 where id=$1 returning 1',[B,'volé']]])assert.deepEqual(await b.comme(A,q,p),[]);
 for(const[q,p]of[['insert into public.progress(user_id,data) values($1,$2)',[B,{}]],['update public.progress set state=$2 where user_id=$1',[A,{}]],['update public.progress set version=9 where user_id=$1',[A]],['delete from public.progress where user_id=$1',[B]],['select * from public.groups',[]],['select * from public.members',[]]])await assert.rejects(b.comme(A,q,p));
 for(const q of['select * from public.progress','select * from public.profiles','select * from public.my_group()','select * from public.group_board()',"select * from public.save_progress('{}'::jsonb,0)",'select public.delete_account()'])await assert.rejects(b.comme(null,q));
 assert.equal(JSON.stringify(await b.admin('select * from public.progress order by user_id')),avant);
 // Le classement familial montre prénom et points, jamais la progression elle-même
 const code=(await b.comme(A,"select public.create_group('Essai') as c"))[0].c;await b.comme(B,'select public.join_group($1)',[code]);assert.deepEqual(Object.keys((await b.comme(A,'select * from public.group_board()'))[0]).sort(),['me','name','steps','streak','week','xp']);
});
