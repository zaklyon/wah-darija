// Wah Voice Engine : qui parle, avec quel moteur, et a-t-on le droit de publier ce son ?
// Hors ligne, sans dépendance. L'application ne connaît que des fichiers et des identifiants : elle ignore les moteurs.
//   node voice-engine/moteur.mjs plan demandes.json manifeste.json   → ce qu'il reste à produire
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const lit=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'));
export const MOTEURS=lit('moteurs.json'),VOIX=lit('voix.json').voix;
// Le même calcul que l'application (idV dans app.js) : changer de moteur ne change jamais un identifiant
const {MEME_VOIX}=createRequire(import.meta.url)('../cours.js'); // un arabe corrigé garde la voix de son ancienne écriture
export const cid=t=>{t=MEME_VOIX[t]||t;let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};
export const idAudio=(ar,voix)=>cid(voix&&voix!='cours'?ar+'@'+voix:ar);

// Un son n'est publiable que si les quatre droits sont établis. Tout le reste est nommé, jamais supposé.
export const obstacles=(m,{payant=false,autorisation=null}={})=>{if(!m)return['moteur inconnu'];const o=[],reg=autorisation?.usages?.includes('application publique')&&autorisation.titulaire&&autorisation.empreinte_sha256;
 for(const[k,v]of Object.entries(m.droits)){if(v=='ok'||v=='service')continue;if(v=='autorisation-requise'&&reg)continue;if(v=='offre-payante-seulement'&&payant)continue;o.push(`${k} : ${v}`)}
 if(m.payant&&!payant)o.push('dépense non autorisée');return o};
export const publiable=(m,c)=>!obstacles(m,c).length;

// La voix demandée, puis ses replis, dans l'ordre écrit. Une boucle ou un repli inconnu est une erreur, pas un silence.
export const chaine=(id,voix=VOIX)=>{const r=[],par=new Map(voix.map(v=>[v.id,v]));for(let i=id;i;i=par.get(i).repli){if(!par.has(i))throw Error('voix inconnue : '+i);if(r.includes(i))throw Error('replis en boucle : '+[...r,i].join(' → '));r.push(i)}return r};
export const choisir=(id,{voix=VOIX,moteurs=MOTEURS,contexte={}}={})=>{const refus=[];for(const v of chaine(id,voix)){const x=voix.find(y=>y.id==v);if(!x.moteur){refus.push(v+' : aucun moteur validé');continue}const m=moteurs.find(y=>y.id==x.moteur),o=obstacles(m,contexte);if(!o.length)return{voix:v,moteur:m.id,reglages:x.reglages||{},repli:v!=id};refus.push(v+' : '+o.join(', '))}return{voix:null,refus}};

// Fiche de naissance d'un son : tout ce qu'il faut pour le refaire, ou pour le retirer si un droit tombe.
export const fiche=({ar,voix,moteur,revision,reglages={},octets,date})=>{if(!revision)throw Error('révision du modèle obligatoire');if(!octets?.length)throw Error('son vide');return{id:idAudio(ar,voix),ar,voix,moteur,revision,reglages,sha256:createHash('sha256').update(octets).digest('hex'),date}};
export const ajouter=(manifeste,f)=>{if(manifeste.some(x=>x.id==f.id))throw Error('ce son existe déjà, il ne sera pas remplacé : '+f.id);return[...manifeste,f]};
// Un moteur devient inutilisable (licence, plainte, qualité) : la liste exacte des sons à refaire
export const aRefaire=(manifeste,moteur)=>manifeste.filter(x=>x.moteur==moteur).map(x=>x.id);
export const plan=(demandes,existants,o={})=>{const deja=new Set(existants),vu=new Set(),faire=[],bloques=[];for(const d of demandes){const voix=d.voix||'cours',id=idAudio(d.ar,voix);if(deja.has(id)||vu.has(id))continue;vu.add(id);const c=choisir(voix,o);(c.voix?faire:bloques).push({id,ar:d.ar,voix,...(c.voix?{par:c.voix,moteur:c.moteur,reglages:c.reglages}:{refus:c.refus})})}return{faire,bloques,caracteres:[...faire,...bloques].reduce((n,x)=>n+x.ar.length,0)}};

if(process.argv[1]&&import.meta.url.endsWith(encodeURI(process.argv[1].split(/[\\/]/).pop()))&&process.argv[2]=='plan'){const l=f=>JSON.parse(fs.readFileSync(f,'utf8')),p=plan(l(process.argv[3]),process.argv[4]?l(process.argv[4]).map(x=>x.id):[]);console.log(`${p.faire.length} sons à produire, ${p.bloques.length} bloqués, ${p.caracteres} caractères`);for(const b of p.bloques.slice(0,10))console.log('-',b.voix,'·',b.ar,'·',b.refus.join(' ; '))}
