// Vrai schéma du projet dans un Postgres embarqué, avec un auth.uid() simulé.
import {PGlite} from '@electric-sql/pglite';import fs from 'node:fs';
const R=new URL('../supabase/',import.meta.url);
export const migrations=()=>fs.readdirSync(new URL('migrations/',R)).filter(f=>f.endsWith('.sql')).sort().map(f=>fs.readFileSync(new URL('migrations/'+f,R),'utf8'));
// dossier : garder la base sur le disque (serveur d'essai) ; sinon elle disparaît avec le test
export async function creerBase({jusqua='tout',dossier}={}){
 const db=new PGlite(dossier),deja=(await db.query("select 1 from information_schema.tables where table_schema='public' and table_name='progress'")).rows.length>0;
 if(!deja){await db.exec(`create schema auth;create role anon;create role authenticated;create table auth.users(id uuid primary key default gen_random_uuid(),email text unique,pw text,raw_user_meta_data jsonb);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.uid',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
 alter default privileges in schema public grant all on tables to anon,authenticated;alter default privileges in schema public grant execute on functions to anon,authenticated;`);
 await db.exec(fs.readFileSync(new URL('schema.sql',R),'utf8'));if(jusqua=='tout')for(const m of migrations())await db.exec(m)}
 const admin=(q,p)=>db.query(q,p).then(r=>r.rows);
 // Exécute comme le ferait l'API : rôle « authenticated » (ou « anon ») et identité de la personne
 const comme=(uid,q,p=[])=>db.transaction(async t=>{await t.query("select set_config('app.uid',$1,true)",[uid||'']);await t.exec('set local role '+(uid?'authenticated':'anon'));return(await t.query(q,p)).rows});
 const compte=async(nom,email=nom+'@ex.com')=>(await admin('insert into auth.users(email,raw_user_meta_data) values($1,$2) returning id',[email,{name:nom}]))[0].id;
 return{db,admin,comme,compte}}
// Transport identique à celui de app.js
export const transport=(b,uid)=>({
 charger:async()=>{const[r]=await b.comme(uid,'select state,version,data from public.progress where user_id=$1',[uid]);return{version:Number(r?.version||0),etat:r?.state||null,ancien:r?.data||null}},
 ecrire:async(e,v)=>{const[r]=await b.comme(uid,'select * from public.save_progress($1,$2)',[e,v]);return{ok:r.ok,version:Number(r.version),etat:r.state}}});
