// Ouvre le serveur d'essai à l'iPhone et à l'iPad du propriétaire, en HTTPS privé, avec le Tailscale déjà installé sur ce PC.
//   node outils/essai-prive.mjs verifier    regarde seulement, ne change rien
//   node outils/essai-prive.mjs             ouvre l'accès ; Ctrl+C le referme
// Serve tourne au premier plan : l'accès disparaît avec ce programme. Aucune règle réseau, aucun réglage Serve existant n'est modifié, et Funnel n'est jamais utilisé.
import {spawn,execFile} from 'node:child_process';import {promisify} from 'node:util';import {isDeepStrictEqual as pareil} from 'node:util';import fs from 'node:fs';import {creerServeur,DOSSIER} from './serveur-essai.mjs';
const lance=promisify(execFile);
// Ports que Funnel ne sait pas servir (il n'accepte que 443, 8443 et 10000) : l'accès ne peut pas devenir public par erreur
export const PORTS=[8444,8445,8446,9444];
const CHEMINS=[process.env.TAILSCALE_EXE,'tailscale','C:\\Program Files\\Tailscale\\tailscale.exe','/Applications/Tailscale.app/Contents/MacOS/Tailscale'].filter(Boolean);
export async function trouver(){for(const x of CHEMINS)try{const{stdout}=await lance(x,['version'],{timeout:15e3});return{exe:x,version:stdout.split('\n')[0].trim()}}catch(e){if(e.code!='ENOENT')throw Error('Tailscale ne répond pas : '+(e.stderr||e.message))}throw Error('Commande tailscale introuvable. Indique son chemin dans TAILSCALE_EXE.')}
const json=async(exe,a)=>{const{stdout}=await lance(exe,a,{timeout:2e4,maxBuffer:2e7});return stdout.trim()?JSON.parse(stdout)||{}:{}};
const nom=x=>String(x||'').replace(/\.$/,'').toLowerCase();
// Tous les ports déjà pris, y compris par des sessions Serve au premier plan et des services
export const portsPris=c=>{const P=new Set();const voit=x=>{for(const p of Object.keys(x?.TCP||{}))P.add(+p);for(const h of[...Object.keys(x?.Web||{}),...Object.keys(x?.AllowFunnel||{})])P.add(+h.split(':').pop());for(const y of[...Object.values(x?.Foreground||{}),...Object.values(x?.Services||{})])voit(y)};voit(c);return P};
// Ce que Tailscale dit de ce PC, sans rien changer
export function bilan(st,serve,{proprietaire=''}={}){const moi=st.Self||{},hote=nom(moi.DNSName),etiquette=!!moi.Tags?.length,U=st.User||{},login=(proprietaire||(!etiquette&&U[moi.UserID]?.LoginName)||'').toLowerCase(),blocages=[];
 if(st.BackendState!='Running')blocages.push('Tailscale n’est pas connecté sur ce PC (état : '+st.BackendState+').');
 if(!hote)blocages.push('Ce PC n’a pas de nom MagicDNS.');
 else if(!(st.CertDomains||[]).map(nom).includes(hote))blocages.push('Les certificats HTTPS ne sont pas activés pour ce réseau Tailscale. C’est un réglage du compte : je ne l’active pas à ta place.');
 if(!login)blocages.push('Ce PC porte une étiquette Tailscale, son propriétaire n’est pas connu. Ajoute --proprietaire=ton-adresse-tailscale.');
 const pris=portsPris(serve),port=PORTS.find(p=>!pris.has(p));if(!port)blocages.push('Les ports '+PORTS.join(', ')+' sont déjà pris par Serve.');
 const appareils=Object.values(st.Peer||{}).filter(p=>/^(ios|ipados|android|windows|macos|linux)$/i.test(p.OS||'')&&!p.ShareeNode).map(p=>({nom:nom(p.DNSName).split('.')[0]||p.HostName,os:p.OS,enLigne:!!p.Online,ip:p.TailscaleIPs?.[0],admis:!p.Tags?.length&&String(U[p.UserID]?.LoginName||'').toLowerCase()==login}));
 return{hote,login,etiquette,port,pris:[...pris].sort((a,b)=>a-b),funnel:Object.entries(serve.AllowFunnel||{}).filter(([,v])=>v).map(([k])=>k),appareils,blocages}}
export async function verifier(opt={}){const{exe,version}=opt.exe?{exe:opt.exe,version:opt.version}:await trouver(),[st,serve]=[await json(exe,['status','--json']),await json(exe,['serve','status','--json'])];return{exe,version,serve,...bilan(st,serve,opt)}}
const masque=l=>l.replace(/^(.).*(@.*)$/,'$1***$2');
const montre=v=>{const L=['Tailscale '+v.version+' : '+(v.hote||'sans nom'),'Compte admis : '+(v.login?masque(v.login):'inconnu'),'Ports Serve déjà utilisés, laissés tels quels : '+(v.pris.join(', ')||'aucun'),'Port choisi pour Wah : '+(v.port||'aucun')];
 if(v.funnel.length)L.push('À savoir : Funnel est déjà ouvert au public pour '+v.funnel.join(', ')+'. Wah n’y touche pas et ne l’utilise pas.');
 for(const a of v.appareils)L.push(`  ${a.nom} (${a.os}) : ${a.enLigne?'en ligne':'hors ligne'}, ${a.admis?'pourra ouvrir Wah':'n’aura pas accès'}`);for(const b of v.blocages)L.push('BLOCAGE : '+b);return L.join('\n')};
const attends=ms=>new Promise(r=>setTimeout(r,ms));
// Ouvre Serve au premier plan vers 127.0.0.1, puis vérifie que seule notre entrée s'est ajoutée
export async function ouvrir(v,portLocal,{delai=6e4}={}){
 const p=spawn(v.exe,['serve','--https='+v.port,'http://127.0.0.1:'+portLocal],{stdio:['ignore','pipe','pipe'],windowsHide:true});let dit='',fini=null;p.stdout.on('data',d=>dit+=d);p.stderr.on('data',d=>dit+=d);const sortie=new Promise(r=>{p.once('error',e=>r(fini=e.message));p.once('exit',c=>r(fini??='code '+c))});
 const fermer=async()=>{if(fini==null){p.kill('SIGINT');await Promise.race([sortie,attends(5e3)]);if(fini==null){p.kill('SIGKILL');await sortie}}
  let apres;for(let i=0;i<10;i++){apres=await json(v.exe,['serve','status','--json']);if(!portsPris(apres).has(v.port))break;await attends(500)}return{restaure:pareil(apres,v.serve),apres}};
 try{for(const t=Date.now();;await attends(500)){
   if(/https:\/\/login\.tailscale\.com\S*/.test(dit))throw Error('Tailscale demande d’activer Serve ou HTTPS sur le compte. Rien n’a été activé. Adresse donnée par Tailscale : '+dit.match(/https:\/\/login\.tailscale\.com\S*/)[0]);
   if(fini!=null)throw Error('tailscale serve s’est arrêté ('+fini+') : '+dit.trim().slice(0,400));
   const c=await json(v.exe,['serve','status','--json']);if(portsPris(c).has(v.port)){
    const{Foreground:a,...x}=c,{Foreground:z,...y}=v.serve;if(!pareil(x,y))throw Error('La configuration Serve existante a changé pendant l’ouverture. Accès refermé par prudence.');
    if(JSON.stringify(c).includes('"'+v.hote+':'+v.port+'":true'))throw Error('Funnel est actif sur ce port. Accès refermé.');break}
   if(Date.now()-t>delai)throw Error('tailscale serve ne s’ouvre pas : '+(dit.trim().slice(0,400)||'aucune réponse'))}}catch(e){await fermer().catch(()=>{});throw e}
 return{url:`https://${v.hote}:${v.port}/`,fermer,sortie}}
// Depuis ce PC : 200 si Tailscale nous reconnaît, 403 signé par notre serveur sinon. Les deux prouvent que le chemin HTTPS fonctionne.
export async function joindre(url,{essais=12,pause=5e3}={}){let e;for(let i=0;i<essais;i++){try{const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(2e4)});if(r.headers.get('x-wah-essai')=='1')return{statut:r.status};e=Error('réponse inattendue '+r.status)}catch(x){e=x}if(i<essais-1)await attends(pause)}throw Error('HTTPS ne répond pas encore : '+(e?.cause?.message||e?.message))}
if(process.argv[1]&&fs.realpathSync(process.argv[1])==import.meta.filename){const A=process.argv.slice(2),proprietaire=A.find(a=>a.startsWith('--proprietaire='))?.slice(15)||'';
 try{const v=await verifier({proprietaire});console.log(montre(v));
  for(const a of v.appareils.filter(a=>a.admis&&a.enLigne&&a.ip)){const ok=await lance(v.exe,['ping','--c=2','--timeout=4s',a.ip],{timeout:2e4}).then(()=>1,e=>/pong/.test(e.stdout||''));console.log(`  Connexion avec ${a.nom} : ${ok?'bonne':'pas de réponse (Tailscale ouvert sur l’appareil ?)'}`)}
  if(v.blocages.length)process.exitCode=1;else if(A.includes('verifier'))console.log('Prêt. Rien n’a été modifié.');
  else{const s=await creerServeur({port:+process.env.WAH_PORT||8090,dossier:DOSSIER,hote:v.hote,proprietaire:v.login});let acces;
   const fin=async code=>{const r=await acces?.fermer().catch(e=>({erreur:e.message}));await s.fermer();console.log(!acces?'Arrêté.':r.restaure?'Accès refermé. Configuration Serve identique à celle du départ.':'Accès refermé, mais vérifie « tailscale serve status » : '+(r.erreur||'la configuration diffère du départ.'));process.exit(code)};
   try{acces=await ouvrir(v,s.port)}catch(e){console.error('BLOCAGE : '+e.message);await fin(1)}
   let clos=0;for(const k of['SIGINT','SIGTERM','SIGHUP'])process.on(k,()=>{if(!clos++)fin(0)});acces.sortie.then(()=>{if(!clos++){console.error('Tailscale Serve s’est arrêté.');fin(1)}});
   console.log('\nAdresse pour tes appareils (Tailscale allumé) : '+acces.url+'\nSur ce PC : http://localhost:'+s.port+'/\nComptes inventés, e-mails en @essai.test. N’utilise aucun vrai mot de passe.\nCtrl+C pour refermer.\n');
   joindre(acces.url).then(()=>console.log('Vérifié : HTTPS répond, certificat valide.'),e=>console.log(e.message+'. Le premier certificat peut prendre une minute ; essaie depuis l’iPhone.'))}}
 catch(e){console.error('BLOCAGE : '+e.message);process.exit(1)}}
