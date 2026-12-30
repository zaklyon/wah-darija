// Usage : node outils/oral/preparer.mjs <nouveau-dossier> [ffmpeg]
// Crée uniquement des fichiers techniques à partir des voix déjà dans le dépôt.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {plan} from './paires.mjs';
const arg=process.argv[2];if(!arg)throw Error('Indiquer un nouveau dossier de travail, hors du dépôt');
const sortie=path.resolve(arg),ffmpeg=process.argv[3]||'ffmpeg',m=plan(),packs=new Map();
if(fs.existsSync(sortie))throw Error('Le dossier existe déjà ; choisir un nouveau dossier');
function lire(pack){
 if(!packs.has(pack))packs.set(pack,new Map(JSON.parse(fs.readFileSync(new URL('../../voix/'+pack+'.json',import.meta.url),'utf8')).map(x=>[x.id,x.a])));
 return packs.get(pack);
}
const sources=m.enregistrements.map(a=>a.source==='synthese'?lire(a.pack).get(a.voix):null);
if(sources.some((x,i)=>m.enregistrements[i].source==='synthese'&&!x))throw Error('Voix source manquante');
const ver=spawnSync(ffmpeg,['-version'],{encoding:'utf8'});if(ver.status!==0)throw Error('FFmpeg indisponible');
fs.mkdirSync(sortie,{recursive:false});
for(const[a,i]of m.enregistrements.map((a,i)=>[a,i])){
 a.fichier=a.id+'.wav';
 const input=a.source==='silence'?['-f','lavfi','-i','anullsrc=r=16000:cl=mono','-t',String(a.secondes)]:['-f','mp3','-i','pipe:0'];
 const r=spawnSync(ffmpeg,['-nostdin','-v','error',...input,'-ac','1','-ar','16000','-c:a','pcm_s16le','-n',path.join(sortie,a.fichier)],{input:sources[i]?Buffer.from(sources[i],'base64'):undefined,timeout:30000});
 if(r.status!==0)throw Error('Conversion interrompue : '+a.id+' (manifest non créé)');
 a.audioSha256=createHash('sha256').update(fs.readFileSync(path.join(sortie,a.fichier))).digest('hex');
}
fs.writeFileSync(path.join(sortie,'manifest.json'),JSON.stringify(m,null,2)+'\n',{flag:'wx'});
console.log(m.enregistrements.length+' WAV, '+m.cas.length+' cas ; corpus de synthèse uniquement, pas de mesure humaine.');
