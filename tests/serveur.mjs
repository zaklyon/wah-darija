import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {creerBase} from './base.mjs';
const S=path.resolve(import.meta.dirname,'..');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
// Double de test, sans vérification d'identité : le navigateur déclare qui il est et envoie son SQL. Il n'écoute que sur cette machine et ne sert qu'aux tests.
// Pour essayer sur plusieurs appareils : outils/serveur-essai.mjs.
// Une demande de faux-supabase.js, exécutée avec les droits de la personne
async function repondre(b,t){let o;try{const x=JSON.parse(t);
  if(x.op=='up'){if((await b.admin('select 1 from auth.users where email=$1',[x.email])).length)throw{code:'user_already_exists'};[o]=await b.admin('insert into auth.users(email,pw,raw_user_meta_data) values($1,$2,$3) returning id,email,raw_user_meta_data as user_metadata',[x.email,x.password,x.meta])}
  else if(x.op=='in'){[o]=await b.admin('select id,email,raw_user_meta_data as user_metadata from auth.users where email=$1 and pw=$2',[x.email,x.password]);if(!o)throw{code:'invalid_credentials'}}
  else if(x.op=='mdp')o=await b.admin('update auth.users set pw=$2 where id=$1',[x.id,x.password]);
  else o=await b.comme(x.uid,x.sql,x.p);return JSON.stringify({data:o,error:null},(k,v)=>typeof v=='bigint'?Number(v):v)}catch(e){return JSON.stringify({data:null,error:{code:e.code,message:String(e.message)}})}}
export async function servir(){const b=await creerBase();
 const srv=http.createServer(async(q,r)=>{if(q.method=='POST'){let t='';for await(const c of q)t+=c;r.end(await repondre(b,t));return}
  let p=decodeURI(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';try{r.setHeader('content-type',T[path.extname(p)]||'text/plain');r.end(fs.readFileSync(S+p.replace(/^\/wah/,'')))}catch(e){r.statusCode=404;r.end()}});
 await new Promise(k=>srv.listen(0,'127.0.0.1',k));return{b,url:`http://localhost:${srv.address().port}/wah/`,fermer:()=>srv.close()}}
