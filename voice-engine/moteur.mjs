// Wah Voice Engine : qui parle, avec quel moteur, et les conditions écrites sont-elles réunies ?
// Hors ligne, sans dépendance. L'application ne connaît que des fichiers et des identifiants : elle ignore les moteurs.
//   node voice-engine/moteur.mjs plan demandes.json manifeste.json   → ce qu'il reste à produire
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const lit=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'));
export const MOTEURS=lit('moteurs.json'),VOIX=lit('voix.json').voix,CONTRAT=lit('contrat.json'),MODELES=lit('modeles.json');
// Le même calcul que l'application (idV dans app.js) : changer de moteur ne change jamais un identifiant
const {MEME_VOIX}=createRequire(import.meta.url)('../cours.js'); // un arabe corrigé garde la voix de son ancienne écriture
export const cid=t=>{t=MEME_VOIX[t]||t;let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};
export const idAudio=(ar,voix)=>cid(voix&&voix!='cours'?ar+'@'+voix:ar);

const objet=x=>!!x&&typeof x=='object'&&!Array.isArray(x),texte=x=>typeof x=='string'&&!!x.trim(),propre=(o,k)=>Object.hasOwn(o,k),EMP=/^[0-9a-f]{64}$/;
export const empreinte=x=>typeof x=='string'&&EMP.test(x);
export const jour=(x,max=new Date().toISOString().slice(0,10))=>typeof x=='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)==x&&x<=max;

// L'autorisation n'est jamais crue sur parole : elle doit désigner l'extrait exact (reference), un accord écrit au contrat, et la fiche du son synthétique d'origine.
export const defauts=(a,{usage,reference,moteur},c=CONTRAT,moteurs=MOTEURS)=>{if(!objet(a))return['autorisation absente'];if(a.type=='personne')return[c.personne];if(a.type!='synthetique')return['type d’autorisation inconnu'];const o=[],k=texte(a.accord)&&propre(c.accords,a.accord)?c.accords[a.accord]:null,g=a.origine;
 if(!k)o.push('accord inconnu');else{if(!k.usages.includes(usage))o.push('accord non valable pour : '+usage);if(k.moteur!==moteur)o.push('accord donné pour un autre moteur')}
 if(!Array.isArray(a.usages)||!a.usages.length||!a.usages.every(u=>c.usages.includes(u)))o.push('usages illisibles');else if(!a.usages.includes(usage))o.push('usage non prévu : '+usage);
 if(!jour(a.date)||(k&&a.date<k.date))o.push('date absente ou impossible');if('retiree_le'in a)o.push('autorisation retirée');
 if(!empreinte(a.empreinte_sha256))o.push('empreinte de l’extrait illisible');if(!empreinte(reference))o.push('extrait exact non fourni');else if(a.empreinte_sha256!==reference)o.push('l’extrait n’est pas celui autorisé');
 if(!objet(g))o.push('origine de la voix absente');else{const m=moteurs.find(x=>x.id===g.moteur);if(!m||m.mode!='description'||(k&&g.moteur!==k.origine))o.push('la voix d’origine ne vient pas d’un moteur à description');else if(obstacles(m,{usage}).length)o.push('moteur d’origine non utilisable');if(!texte(g.revision)||!empreinte(g.modele)||!texte(g.description)||!texte(g.texte)||!Number.isInteger(g.graine)||g.sha256!==a.empreinte_sha256)o.push('fiche d’origine incomplète')}
 return o};

// Refus par défaut : exactement quatre droits, chacun dans un état connu, permis pour ce champ et pour cet usage. Rend la liste des obstacles, vide si tout est réuni.
export const obstacles=(m,{usage='application publique',payant=false,autorisation=null,reference=null}={},c=CONTRAT)=>{if(!objet(m))return['moteur inconnu'];if(!c.usages.includes(usage))return['usage inconnu'];const o=[];
 if('desactive'in m)o.push('désactivé : '+(texte(m.desactive)?m.desactive:'sans motif'));if('payant'in m&&typeof m.payant!='boolean')o.push('champ payant illisible');if(!objet(m.droits))return[...o,'droits absents'];
 for(const k of Object.keys(m.droits))if(!c.champs.includes(k))o.push('droit inconnu : '+k);
 for(const k of c.champs){const v=propre(m.droits,k)?m.droits[k]:undefined,e=typeof v=='string'&&propre(c.etats,v)?c.etats[v]:null;if(v===undefined){o.push(k+' : absent');continue}if(!e){o.push(k+' : état inconnu');continue}
  if(e.champs&&!e.champs.includes(k)){o.push(`${k} : ${v} n’a pas de sens ici`);continue}if(!e.usages.includes(usage)){o.push(`${k} : ${v}`);continue}
  if(e.si=='distant'&&m.ou!=='distant')o.push(`${k} : ${v}, mais le moteur est local`);if(e.si=='payant'&&payant!==true)o.push(`${k} : ${v}`);if(e.si=='autorisation'){const d=defauts(autorisation,{usage,reference,moteur:m.id},c);if(d.length)o.push(`${k} : ${v} (${d.join(', ')})`)}}
 if(m.payant&&payant!==true)o.push('dépense non autorisée');return o};
export const conditionsReunies=(m,x)=>!obstacles(m,x).length;

// La voix demandée, puis ses replis, dans l'ordre écrit. Une boucle ou un repli inconnu est une erreur, pas un silence.
export const chaine=(id,voix=VOIX)=>{const r=[],par=new Map(voix.map(v=>[v.id,v]));for(let i=id;i;i=par.get(i).repli){if(!par.has(i))throw Error('voix inconnue : '+i);if(r.includes(i))throw Error('replis en boucle : '+[...r,i].join(' → '));r.push(i)}return r};
export const choisir=(id,{voix=VOIX,moteurs=MOTEURS,contexte={}}={})=>{const refus=[];for(const v of chaine(id,voix)){const x=voix.find(y=>y.id==v);if(!x.moteur){refus.push(v+' : aucun moteur validé');continue}const m=moteurs.find(y=>y.id==x.moteur),o=obstacles(m,contexte);if(!o.length)return{voix:v,moteur:m.id,reglages:x.reglages||{},repli:v!=id};refus.push(v+' : '+o.join(', '))}return{voix:null,refus}};

// Identité d'un modèle verrouillé : la même empreinte que commun.py calcule sur les fichiers réellement chargés
const sha=x=>createHash('sha256').update(x).digest('hex');
export const identite=(nom,M=MODELES)=>{const m=propre(M,nom)?M[nom]:null;return m&&{revision:m.revision,empreinte:sha(JSON.stringify(Object.fromEntries(Object.keys(m.fichiers).sort().map(f=>[f,m.fichiers[f].sha256]))))}};

// Un vrai décodage, pas une empreinte : un fichier texte a lui aussi une empreinte. WAV 16 bits lu ici ; tout autre format passe par FFmpeg, et sans FFmpeg il est refusé.
export const decoder=b=>{let pcm,hz;if(b.length>=44&&b.toString('latin1',0,4)=='RIFF'&&b.toString('latin1',8,12)=='WAVE'){let f=null;for(let p=12;p+8<=b.length;){const n=b.readUInt32LE(p+4),t=b.toString('latin1',p,p+4);if(p+8+n>b.length)throw Error('fichier WAV tronqué');if(t=='fmt '&&n>=16)f={code:b.readUInt16LE(p+8),pistes:b.readUInt16LE(p+10),hz:b.readUInt32LE(p+12),bits:b.readUInt16LE(p+22)};if(t=='data')pcm=b.subarray(p+8,p+8+n);p+=8+n+n%2}if(!f||f.code!=1||f.pistes!=1||f.bits!=16||!f.hz||!pcm)throw Error('WAV illisible ou d’un format inattendu');hz=f.hz}
 else{hz=16000;const r=spawnSync('ffmpeg',['-v','error','-xerror','-i','pipe:0','-ac','1','-ar',String(hz),'-f','s16le','pipe:1'],{input:b,maxBuffer:2**27});if(r.error)throw Error('format non vérifiable sans FFmpeg');if(r.status!==0)throw Error('le son ne se décode pas');pcm=r.stdout}
 const n=pcm.length>>1;let c=0;for(let i=0;i<n;i++)c=Math.max(c,Math.abs(pcm.readInt16LE(2*i)));const d=n/hz;if(d<.15||d>40)throw Error('durée invraisemblable : '+d.toFixed(2)+' s');if(c<33)throw Error('son muet');return{duree_s:d}};

// Fiche de naissance d'un son : tout ce qu'il faut pour le refaire, ou pour le retirer si un droit tombe. Aucune identité, aucun chemin : elle est publique.
// Ces contrôles attrapent les oublis et les incohérences. Quelqu'un qui écrit une fausse fiche à la main peut toujours mentir : ils ne prouvent pas l'origine d'un son.
const REF=['accord','empreinte_sha256','moteur','revision'],CHAMPS=['id','ar','voix','par','moteur','modeles','envoye','transformations','reglages','reference','sha256','date','historique'];
export const defautsFiche=(f,{moteurs=MOTEURS,voix=VOIX,modeles=MODELES}={})=>{if(!objet(f))return['fiche illisible'];const o=[],m=moteurs.find(x=>x.id===f.moteur);let c=[];if(texte(f.voix))try{c=chaine(f.voix,voix)}catch{}if(!c.length)o.push('voix demandée inconnue');
 if(!texte(f.ar))o.push('texte absent');else if(!texte(f.voix)||f.id!==idAudio(f.ar,f.voix))o.push('identifiant qui ne correspond pas au texte et à la voix demandée');if(!m)o.push('moteur inconnu');if(!c.includes(f.par))o.push('voix produite absente ou hors des replis');
 // Le modèle annoncé doit être celui que le dépôt verrouille, fichier par fichier : une révision inventée ne passe pas
 const L=m?.modeles;if(m&&(!Array.isArray(L)||!L.length))o.push('ce moteur n’a pas de modèle verrouillé');else if(m){const F=objet(f.modeles)?f.modeles:{};if(Object.keys(F).sort().join()!==[...L].sort().join())o.push('modèle non identifié');else for(const n of L){const v=identite(n,modeles);if(!v||F[n]?.revision!==v.revision||F[n]?.empreinte!==v.empreinte)o.push('modèle différent de celui qui est verrouillé : '+n)}}
 if(!texte(f.envoye))o.push('texte envoyé absent');if(!Array.isArray(f.transformations)||!f.transformations.every(texte)||(f.envoye!==f.ar&&!f.transformations.length))o.push('transformations du texte non décrites');
 if(!objet(f.reglages))o.push('réglages absents');if(!empreinte(f.sha256))o.push('empreinte du son absente');if(!jour(f.date))o.push('date absente ou impossible');
 if(m?.mode=='extrait'?!objet(f.reference)||REF.some(k=>!texte(f.reference[k]))||!empreinte(f.reference.empreinte_sha256):f.reference!=null)o.push('extrait : référence manquante ou inattendue');if(objet(f.reference)&&Object.keys(f.reference).some(k=>!REF.includes(k)))o.push('la référence contient autre chose que son empreinte et son accord');
 if('historique'in f&&(!Array.isArray(f.historique)||!f.historique.length||!f.historique.every(h=>objet(h)&&empreinte(h.sha256)&&empreinte(h.migration)&&Object.keys(h).length==2)))o.push('historique illisible');for(const k of Object.keys(f))if(!CHAMPS.includes(k))o.push('champ inattendu : '+k);return o};
const refuse=(quoi,d)=>{if(d.length)throw Error(quoi+' refusée : '+d.join(' ; '))};
export const fiche=({octets,...x},ctx)=>{if(!Buffer.isBuffer(octets)||!octets.length)throw Error('son vide');const f={id:texte(x.ar)&&texte(x.voix)?idAudio(x.ar,x.voix):null,reglages:{},transformations:[],...x,par:x.par||x.voix,sha256:sha(octets)},d=defautsFiche(f,ctx);try{decoder(octets)}catch(e){d.push(e.message)}refuse('fiche',d);return f};

// Remplacer un son demande une migration écrite, préparée à part, qui nomme ce son et son empreinte actuelle. Elle sert une seule fois par son.
export const defautsMigration=(g,moteurs=MOTEURS)=>{if(!objet(g))return['migration absente'];const o=[];if(!moteurs.some(x=>x.id===g.moteur))o.push('moteur inconnu');if(!texte(g.motif))o.push('motif absent');if(!jour(g.date))o.push('date absente ou impossible');if(!Array.isArray(g.sons)||!g.sons.length||!g.sons.every(s=>objet(s)&&texte(s.id)&&empreinte(s.sha256)))o.push('liste des sons absente ou illisible');else if(new Set(g.sons.map(s=>s.id)).size!=g.sons.length)o.push('un son en double');for(const k of Object.keys(g))if(!['moteur','motif','date','sons'].includes(k))o.push('champ inattendu : '+k);return o};
const cleMigration=g=>sha(JSON.stringify([g.moteur,g.motif,g.date,[...g.sons].map(s=>[s.id,s.sha256]).sort((a,b)=>a[0]<b[0]?-1:1)]));
export const migration=(manifeste,moteur,{motif,date}={})=>{const g={moteur,motif,date,sons:manifeste.filter(x=>x.moteur===moteur).map(x=>({id:x.id,sha256:x.sha256}))};refuse('migration',defautsMigration(g));return g};
export const ajouter=(manifeste,f,mig=null,ctx)=>{refuse('fiche',defautsFiche(f,ctx));if('historique'in f)throw Error('fiche refusée : l’historique s’écrit pendant une migration');const a=manifeste.find(x=>x.id===f.id);if(!a)return[...manifeste,f];
 if(mig===null)throw Error('ce son existe déjà, il ne sera pas remplacé : '+f.id);refuse('migration',defautsMigration(mig,ctx?.moteurs));const cle=cleMigration(mig),h=a.historique||[];
 if(h.some(x=>x.migration===cle)){if(a.sha256===f.sha256)return manifeste;throw Error('cette migration a déjà servi pour '+f.id)} // la rejouer à l'identique ne change rien
 if(a.sha256===f.sha256)throw Error('le nouveau son est identique à l’ancien : '+f.id);if(a.moteur!==mig.moteur)throw Error('la migration vise un autre moteur que celui de ce son : '+f.id);if(!mig.sons.some(s=>s.id===f.id&&s.sha256===a.sha256))throw Error('la migration ne nomme pas ce son dans son état actuel : '+f.id);
 return manifeste.map(x=>x===a?{...f,historique:[...h,{sha256:a.sha256,migration:cle}]}:x)};
export const aRefaire=(manifeste,moteur)=>manifeste.filter(x=>x.moteur===moteur).map(x=>x.id);
// Un son sans fiche n'est pas « autorisé » : ses droits sont inconnus. C'est le cas des 1 760 sons d'aujourd'hui.
export const sansFiche=(ids,manifeste)=>{const s=new Set(manifeste.map(x=>x.id));return[...ids].filter(i=>!s.has(i))};
// Avant toute sortie publique. fichiers = Map(identifiant → contenu) de TOUT ce qui sera réellement publié : c'est cette liste qui fait foi, pas le manifeste.
// Un fichier sans fiche, une fiche sans fichier, un son qui ne se décode pas ou un modèle non verrouillé bloquent la sortie.
export const verifierExport=(manifeste,fichiers,{contextes={},moteurs=MOTEURS,voix=VOIX,modeles=MODELES}={})=>{if(!Array.isArray(manifeste)||!(fichiers instanceof Map))return[{id:null,defauts:['il faut le manifeste et la liste complète des fichiers publiés']}];if(!fichiers.size)return[{id:null,defauts:['aucun fichier à publier']}];
 const o=[],vu=new Set();for(const f of manifeste){const id=objet(f)?f.id:null,d=defautsFiche(f,{moteurs,voix,modeles});if(vu.has(id))d.push('en double');vu.add(id);const m=objet(f)?moteurs.find(x=>x.id===f.moteur):null,x=(objet(contextes)&&m&&propre(contextes,m.id)&&contextes[m.id])||{};
  if(m)d.push(...obstacles(m,{...x,usage:'application publique',reference:f.reference?.empreinte_sha256??null}));const b=fichiers.get(id);if(!Buffer.isBuffer(b)||!b.length)d.push('son absent');else{if(sha(b)!==f.sha256)d.push('le son ne correspond pas à sa fiche');try{decoder(b)}catch(e){d.push(e.message)}}if(d.length)o.push({id,defauts:d})}
 for(const id of fichiers.keys())if(!vu.has(id))o.push({id,defauts:['fichier publié sans fiche : droits inconnus']});return o};
export const plan=(demandes,existants,o={})=>{const deja=new Set(existants),vu=new Set(),faire=[],bloques=[];for(const d of demandes){const voix=d.voix||'cours',id=idAudio(d.ar,voix);if(deja.has(id)||vu.has(id))continue;vu.add(id);const c=choisir(voix,o);(c.voix?faire:bloques).push({id,ar:d.ar,voix,...(c.voix?{par:c.voix,moteur:c.moteur,reglages:c.reglages}:{refus:c.refus})})}return{faire,bloques,caracteres:[...faire,...bloques].reduce((n,x)=>n+x.ar.length,0)}};

if(process.argv[1]&&import.meta.url.endsWith(encodeURI(process.argv[1].split(/[\\/]/).pop()))&&process.argv[2]=='plan'){const l=f=>JSON.parse(fs.readFileSync(f,'utf8')),p=plan(l(process.argv[3]),process.argv[4]?l(process.argv[4]).map(x=>x.id):[]);console.log(`${p.faire.length} sons à produire, ${p.bloques.length} bloqués, ${p.caracteres} caractères`);for(const b of p.bloques.slice(0,10))console.log('-',b.voix,'·',b.ar,'·',b.refus.join(' ; '))}
