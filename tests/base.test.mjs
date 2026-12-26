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
