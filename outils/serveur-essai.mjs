// Serveur d'essai multi-appareils : la vraie application, le vrai schéma de base, des comptes inventés en @essai.test. Aucun lien avec Supabase.
//   npm ci --ignore-scripts && node outils/serveur-essai.mjs [port]     pour ce PC seulement
//   node outils/essai-prive.mjs                                         pour l'iPhone et l'iPad, par Tailscale Serve
// Il n'écoute que sur 127.0.0.1 : rien n'est joignable depuis le Wi-Fi ou Internet. La base est gardée dans .essai/ ; l'effacer remet tout à zéro.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
import {creerBase} from '../tests/base.mjs';import {creerApi,Refus} from './essai/api.mjs';import {fichiers} from './construire-essai.mjs';
const R=path.resolve(import.meta.dirname,'..'),MAX=1e6;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const ENTETES={'x-wah-essai':'1','x-content-type-options':'nosniff','x-frame-options':'DENY','referrer-policy':'no-referrer','cross-origin-resource-policy':'same-origin','x-robots-tag':'noindex',
 'content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
const LOCAL=new Set(['localhost','127.0.0.1']);
// hote et proprietaire viennent d'essai-prive.mjs : le nom Tailscale de ce PC et le seul compte Tailscale admis
export async function creerServeur({port=8090,dossier,hote='',proprietaire='',journal=(...x)=>console.error('[essai]',...x),api:reglages}={}){
 hote=hote.toLowerCase();proprietaire=proprietaire.toLowerCase();if(!!hote!=!!proprietaire)throw Error('hote et proprietaire vont ensemble');
 if(dossier)fs.mkdirSync(dossier,{recursive:true,mode:0o700});
 const b=await creerBase({dossier}),api=await creerApi(b,{journal:(nom,e)=>journal('opération '+nom+' :',e?.message),...reglages}),F=new Set(fichiers()),lis=f=>fs.readFileSync(path.join(R,f)),client=lis('outils/essai/client.js'),marque=createHash('sha256').update(client).digest('hex').slice(0,8);
 const contenu=f=>f=='vendor/supabase.js'?client:f=='config.js'?"window.WAH_CONFIG={url:'https://essai.invalid',key:'essai',mail:false};"
  :f=='sw.js'?String(lis(f)).replace(/V='wah-lourd-[^']*'/,x=>x.slice(0,-1)+'-essai-'+marque+"'"):f=='index.html'?String(lis(f)).replace('<small>Darija de Mosta</small>','<small>Essai : e-mails en @essai.test</small>'):lis(f);
 // Passé par Tailscale Serve : seulement vers le bon nom, et seulement pour le propriétaire. Serve efface ces en-têtes s'ils viennent du visiteur.
 const admis=q=>{const h=String(q.headers.host||'').toLowerCase().replace(/:\d+$/,''),relais=Object.keys(q.headers).some(k=>k.startsWith('tailscale-')||k.startsWith('x-forwarded-')||k=='forwarded');
  if(!relais)return LOCAL.has(h);return!!hote&&!q.headers['tailscale-funnel-request']&&h==hote&&String(q.headers['tailscale-user-login']||'').toLowerCase()==proprietaire};
 const envoie=(r,statut,corps,type,plus={})=>{if(r.headersSent)return r.destroy();r.writeHead(statut,{...ENTETES,'content-type':type,'content-length':Buffer.byteLength(corps),...plus});r.end(r.req.method=='HEAD'?undefined:corps)};
 const json=(r,statut,x,plus)=>envoie(r,statut,JSON.stringify(x,(k,v)=>typeof v=='bigint'?Number(v):v),'application/json',{'cache-control':'no-store',...plus});
 const lire=async q=>{if(+q.headers['content-length']>MAX)throw new Refus(413,'trop_grand');const L=[];let n=0;for await(const c of q){n+=c.length;if(n>MAX)throw new Refus(413,'trop_grand');L.push(c)}
  let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(L));return JSON.parse(t)}catch(e){throw new Refus(400,'demande_invalide')}};
 const traiter=async(q,r)=>{
  if(!admis(q))return envoie(r,403,'Accès réservé au propriétaire de cet essai.','text/plain; charset=utf-8',{'cache-control':'no-store'});
  let p;try{p=decodeURIComponent(q.url.split(/[?#]/)[0])}catch(e){throw new Refus(400,'demande_invalide')}
  if(p.startsWith('/api/')){if(q.method!='POST')throw new Refus(405,'methode_refusee');
   const o=q.headers.origin;if(o!==undefined){let h='';try{h=new URL(o).host}catch(e){}if(h!=String(q.headers.host).toLowerCase())throw new Refus(403,'origine_refusee')}
   if(!/^application\/json\s*(;|$)/i.test(q.headers['content-type']||''))throw new Refus(415,'type_refuse');
   return json(r,200,{data:await api.repondre(p.slice(5),await lire(q),/^Bearer (\S+)$/.exec(q.headers.authorization||'')?.[1])??null,error:null})}
  if(q.method!='GET'&&q.method!='HEAD')throw new Refus(405,'methode_refusee');
  let f=p.replace(/^\//,'');if(f==''||f.endsWith('/'))f+='index.html';if(!F.has(f))throw new Refus(404,'introuvable');
  envoie(r,200,contenu(f),TYPES[path.extname(f)]||'text/plain; charset=utf-8',{'cache-control':'no-cache'})};
 const srv=http.createServer({maxHeaderSize:16384,requestTimeout:3e4,headersTimeout:1e4},(q,r)=>{traiter(q,r).catch(e=>{const x=e instanceof Refus?e:null;if(!x&&!q.destroyed)journal('erreur :',e?.message);if(q.destroyed&&!r.writable)return;json(r,x?.statut||500,{data:null,error:{code:x?.code||'erreur_interne',message:x?.code||'erreur_interne'}},q.complete?{}:{connection:'close'})})});
 srv.on('clientError',(e,s)=>{if(s.writable)s.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')});
 await new Promise((ok,non)=>{srv.once('error',non);srv.listen(port,'127.0.0.1',ok)});
 return{b,api,srv,port:srv.address().port,fermer:async()=>{srv.closeAllConnections();await new Promise(k=>srv.close(k));await b.db.close()}}}
export const DOSSIER=process.env.WAH_ESSAI||path.join(R,'.essai');
if(path.resolve(process.argv[1]||'')==import.meta.filename){const s=await creerServeur({port:+process.argv[2]||8090,dossier:DOSSIER});
 console.log('Wah, version d’essai, sur ce PC seulement : http://localhost:'+s.port+'/\nComptes inventés, e-mails en @essai.test. N’utilise aucun vrai mot de passe.\nBase locale : '+DOSSIER);
 for(const k of['SIGINT','SIGTERM'])process.once(k,()=>s.fermer().then(()=>process.exit(0)))}
