// Serveur d'essai à la maison : la vraie application, le vrai schéma de base, des comptes inventés. Rien ne part sur Internet.
//   npm ci && node outils/serveur-essai.mjs [port]
// Ouvrir l'adresse affichée sur le PC, l'iPhone et l'iPad reliés au même Wi-Fi. La base est gardée dans .essai/ ; l'effacer remet tout à zéro.
// Ne pas exposer ce port sur Internet : l'API d'essai fait confiance au réseau de la maison.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {creerBase} from '../tests/base.mjs';import {repondre,TYPES} from '../tests/serveur.mjs';import {fichiers} from './construire-essai.mjs';
const R=path.resolve(import.meta.dirname,'..'),port=+process.argv[2]||8090,dossier=process.env.WAH_ESSAI||path.join(R,'.essai'),b=await creerBase({dossier}),F=new Set(fichiers());
const srv=http.createServer(async(q,r)=>{
 if(q.method=='POST'&&q.url=='/api'){let t='';for await(const c of q){t+=c;if(t.length>1e6){r.writeHead(413);return r.end()}}return r.end(await repondre(b,t))}
 let f=decodeURIComponent(q.url.split('?')[0]).replace(/^\//,'');if(f==''||f.endsWith('/'))f+='index.html';if(!F.has(f)){r.writeHead(404);return r.end()}
 const x=f=='vendor/supabase.js'?'tests/faux-supabase.js':f;r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'text/plain','cache-control':'no-cache'});
 if(f=='config.js')return r.end("window.WAH_CONFIG={url:'https://essai.invalid',key:'essai',mail:false};");if(f=='index.html')return r.end(fs.readFileSync(path.join(R,f),'utf8').replace('<small>Darija de Mosta</small>','<small>Essai, comptes fictifs</small>'));r.end(fs.readFileSync(path.join(R,x)))});
srv.listen(port,()=>{console.log('Wah, version d’essai. Comptes fictifs, base locale :',dossier);console.log('  Sur ce PC : http://localhost:'+port+'/');for(const l of Object.values(os.networkInterfaces()).flat())if(l.family=='IPv4'&&!l.internal)console.log('  Sur le même Wi-Fi : http://'+l.address+':'+port+'/')});
export const fermer=async()=>{srv.close();await b.db.close()};
