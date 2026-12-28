import test from 'node:test';import assert from 'node:assert/strict';import {creerBase} from './base.mjs';
const b=await creerBase(),z=await b.compte('Zak'),l=await b.compte('Lina'),non=/permission denied|row-level security/;
const sauve=(u,e,v=0)=>b.comme(u,'select * from public.save_progress($1,$2)',[e,v]);
test('isolation : chacun ses données',async()=>{
 await sauve(z,{xp:5});await sauve(l,{xp:7});
 assert.deepEqual((await b.comme(l,'select state from public.progress')).map(x=>x.state.xp),[7]);
 for(const q of["update public.progress set state='{}'","update public.progress set version=9",'select * from public.groups','select * from public.members',"select public.week_points('{}',current_date)",'select public.on_new_user()'])await assert.rejects(b.comme(l,q),non,q);
 await assert.rejects(b.comme(l,"insert into public.progress(user_id,data) values($1,'{}') on conflict(user_id) do update set data='{}'",[z]),non);
 for(const q of['select * from public.progress',"select * from public.save_progress('{}',0)",'select * from public.group_board()',"select public.join_group('AAAAAAAA')"])await assert.rejects(b.comme(null,q),non,q);
 await assert.rejects(sauve(z,'[]'),/etat_invalide/);await assert.rejects(sauve(z,{x:Array.from({length:60000},()=>Math.random())},1),/check/);
});
test('semaine : le dimanche compte, le lundi repart à zéro',async()=>{
 const jours={'2026-12-20':1,'2026-12-21':10,'2026-12-27':5,'2026-12-28':100,x:'texte'},sem=async d=>Number((await b.admin('select public.week_points($1,$2) n',[jours,d]))[0].n);
 assert.equal(await sem('2026-12-20'),1);assert.equal(await sem('2026-12-21'),10+5);assert.equal(await sem('2026-12-27'),15);assert.equal(await sem('2026-12-28'),100);assert.equal(await sem('2027-01-03'),100);assert.equal(await sem('2027-01-04'),0);
 assert.equal(Number((await b.admin("select public.week_points('[1]',current_date) n"))[0].n),0);
});
test('classement : nouvel état, repli sur l’ancien, données tordues sans casse',async()=>{
 const[{create_group:code}]=await b.comme(z,"select public.create_group('Nous')");await b.comme(l,'select public.join_group($1)',[code]);const v=await b.compte('Vieux');await b.comme(v,'select public.join_group($1)',[code]);
 const[{j}]=await b.admin("select to_char((now() at time zone 'Europe/Paris')::date,'YYYY-MM-DD') j");
 await sauve(z,{xp:125,days:{[j]:25},streak:3,last:j,done:{'0-0':1,'0-1':1}},1);await b.comme(v,'insert into public.progress(user_id,data) values($1,$2)',[v,{xp:40,days:{[j]:40},streak:1,last:j,done:{}}]);await sauve(l,{xp:'a',days:[1],done:3,streak:null},1);
 const t=(await b.comme(l,'select * from public.group_board()')).map(x=>[x.name,x.me,Number(x.week),Number(x.xp),x.streak,Number(x.steps)]);
 assert.deepEqual(t,[['Vieux',false,40,40,1,0],['Zak',false,25,125,3,2],['Lina',true,0,0,0,0]]);
});
test('suppression de compte',async()=>{await b.comme(z,'select public.delete_account()');assert.equal((await b.admin('select 1 from public.progress where user_id=$1',[z])).length,0);assert.equal((await b.admin('select 1 from public.progress where user_id=$1',[l])).length,1)});
test('trois ans d’usage intensif tiennent dans la base, avec de la marge',async()=>{
 const E=(await import('../etat.js')).default,S=(await import('../suivi.js')).default,X=(await import('../exercices.js')).default,{identifiants}=await import('./cours.mjs');
 const s=E.fresh(),ids=identifiants(),m=X.LECONS.flatMap(l=>(l.mots||[]).map(w=>'='+w[0])),cles=[...X.LECONS.map(l=>'#'+l.id),...X.conversations.map(c=>'#'+c.id)],verbes=(await import('../langue.js')).default.V,mots=[...m,...Object.keys(verbes).map(v=>'='+v)];let k=0;
 for(let d=0;d<1000;d++){const j=S.jour('2027-01-01',d);for(let i=0;i<50;i++,k++){const t=Date.parse(j+'T08:00Z')+i*3e4,r={juste:k%4>0,genre:'conversation'};S.noter(s.w,cles[k*7%cles.length],r,j,t);S.noter(s.w,mots[k*13%mots.length],r,j,t);if(k%4==0)S.erreur(s.w,Object.keys(S.NOMS)[k%12],'tu, à une femme pour tu, à un homme',t)}
  for(const id of['tel','ordi'])E.gain(s,id,20,j)}
 for(const w of ids.mots)s.w[w]={b:5,d:'2029-12-31',t:Date.now()};for(const e in ids.etapes)s.done[e]=15;for(let i=0;i<150;i++)s.mine['p:une phrase de la famille '+i]={v:'une phrase de la famille '+i,t:Date.now()};
 const[r]=await b.admin('select pg_column_size($1::jsonb) as n',[JSON.stringify(E.derive(s))]);console.log('  taille :',r.n,'octets sur 300000');assert.ok(r.n<240000,r.n+' octets');
});
