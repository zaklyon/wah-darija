// Wah Voice Engine : qui parle, avec quel moteur, et les conditions écrites sont-elles réunies ?
// Hors ligne, sans dépendance. L'application ne connaît que des fichiers et des identifiants : elle ignore les moteurs.
//   node voice-engine/moteur.mjs plan demandes.json manifeste.json   → ce qu'il reste à produire
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const lit=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'));
export const MOTEURS=lit('moteurs.json'),VOIX=lit('voix.json').voix,CONTRAT=lit('contrat.json');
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

// Fiche de naissance d'un son : tout ce qu'il faut pour le refaire, ou pour le retirer si un droit tombe. Aucune identité, aucun chemin : elle est publique.
const REF=['accord','empreinte_sha256','moteur','revision'];
export const defautsFiche=(f,{moteurs=MOTEURS,voix=VOIX}={})=>{if(!objet(f))return['fiche illisible'];const o=[],m=moteurs.find(x=>x.id===f.moteur);let c=[];try{c=chaine(f.voix,voix)}catch{o.push('voix demandée inconnue')}
 if(!texte(f.ar))o.push('texte absent');if(f.id!==idAudio(f.ar||'',f.voix))o.push('identifiant qui ne correspond pas au texte et à la voix demandée');if(!m)o.push('moteur inconnu');if(!c.includes(f.par))o.push('voix produite absente ou hors des replis');
 if(!objet(f.modele)||!texte(f.modele.revision)||!empreinte(f.modele.empreinte))o.push('modèle non identifié');if(!texte(f.envoye))o.push('texte envoyé absent');if(!Array.isArray(f.transformations)||!f.transformations.every(texte)||(f.envoye!==f.ar&&!f.transformations.length))o.push('transformations du texte non décrites');
 if(!objet(f.reglages))o.push('réglages absents');if(!empreinte(f.sha256))o.push('empreinte du son absente');if(!jour(f.date))o.push('date absente ou impossible');
 if(m?.mode=='extrait'?!objet(f.reference)||REF.some(k=>!texte(f.reference[k]))||!empreinte(f.reference.empreinte_sha256):f.reference!=null)o.push('extrait : référence manquante ou inattendue');if(objet(f.reference)&&Object.keys(f.reference).some(k=>!REF.includes(k)))o.push('la référence contient autre chose que son empreinte et son accord');
 const X=['id','ar','voix','par','moteur','modele','envoye','transformations','reglages','reference','sha256','date'].concat('remplace');for(const k of Object.keys(f))if(!X.includes(k))o.push('champ inattendu : '+k);return o};
export const fiche=({octets,...x})=>{if(!octets?.length)throw Error('son vide');const f={id:idAudio(x.ar||'',x.voix),reglages:{},transformations:[],...x,par:x.par||x.voix,sha256:createHash('sha256').update(octets).digest('hex')},d=defautsFiche(f);if(d.length)throw Error('fiche refusée : '+d.join(' ; '));return f};

// Remplacer un son demande une migration écrite, préparée à part, qui nomme ce son et son empreinte actuelle.
export const migration=(manifeste,moteur,{motif,date})=>{if(!texte(motif)||!jour(date))throw Error('une migration demande un motif et une date');return{moteur,motif,date,sons:manifeste.filter(x=>x.moteur===moteur).map(x=>({id:x.id,sha256:x.sha256}))}};
export const ajouter=(manifeste,f,mig=null)=>{const d=defautsFiche(f);if(d.length)throw Error('fiche refusée : '+d.join(' ; '));const a=manifeste.find(x=>x.id==f.id);if(!a)return[...manifeste,f];if(!mig?.sons?.some(s=>s.id==f.id&&s.sha256===a.sha256))throw Error('ce son existe déjà, il ne sera pas remplacé : '+f.id);return manifeste.map(x=>x.id==f.id?{...f,remplace:a.sha256}:x)};
export const aRefaire=(manifeste,moteur)=>manifeste.filter(x=>x.moteur===moteur).map(x=>x.id);
// Un son sans fiche n'est pas « autorisé » : ses droits sont inconnus. C'est le cas des 1 760 sons d'aujourd'hui.
export const sansFiche=(ids,manifeste)=>{const s=new Set(manifeste.map(x=>x.id));return[...ids].filter(i=>!s.has(i))};
// Avant toute sortie publique : chaque fiche complète, chaque moteur aux conditions réunies, chaque fichier identique à sa fiche. octets(id) rend le contenu du son.
export const verifierExport=(manifeste,octets,{contextes={},moteurs=MOTEURS,voix=VOIX}={})=>{const o=[],vu=new Set();for(const f of manifeste){const d=defautsFiche(f,{moteurs,voix});if(vu.has(f?.id))d.push('en double');vu.add(f?.id);const m=moteurs.find(x=>x.id===f?.moteur),x=(objet(contextes)&&propre(contextes,f?.moteur)&&contextes[f.moteur])||{};
 if(m)d.push(...obstacles(m,{...x,usage:'application publique',reference:f.reference?.empreinte_sha256??null}));let b=null;try{b=octets(f?.id)}catch{}if(!b?.length)d.push('son absent');else if(createHash('sha256').update(b).digest('hex')!==f.sha256)d.push('le son ne correspond pas à sa fiche');if(d.length)o.push({id:f?.id,defauts:d})}return o};
export const plan=(demandes,existants,o={})=>{const deja=new Set(existants),vu=new Set(),faire=[],bloques=[];for(const d of demandes){const voix=d.voix||'cours',id=idAudio(d.ar,voix);if(deja.has(id)||vu.has(id))continue;vu.add(id);const c=choisir(voix,o);(c.voix?faire:bloques).push({id,ar:d.ar,voix,...(c.voix?{par:c.voix,moteur:c.moteur,reglages:c.reglages}:{refus:c.refus})})}return{faire,bloques,caracteres:[...faire,...bloques].reduce((n,x)=>n+x.ar.length,0)}};

if(process.argv[1]&&import.meta.url.endsWith(encodeURI(process.argv[1].split(/[\\/]/).pop()))&&process.argv[2]=='plan'){const l=f=>JSON.parse(fs.readFileSync(f,'utf8')),p=plan(l(process.argv[3]),process.argv[4]?l(process.argv[4]).map(x=>x.id):[]);console.log(`${p.faire.length} sons à produire, ${p.bloques.length} bloqués, ${p.caracteres} caractères`);for(const b of p.bloques.slice(0,10))console.log('-',b.voix,'·',b.ar,'·',b.refus.join(' ; '))}
