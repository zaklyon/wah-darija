// Usage : node outils/oral/whisper-local.mjs manifest.json whisper-cli.exe modele.bin resultats.json
// Le moteur n'obtient ni les réponses attendues ni le texte de référence.
// Une invocation froide par WAV : mesurer cette latence séparément d'un service chaud.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {createHash} from 'node:crypto';import {spawnSync} from 'node:child_process';import {performance} from 'node:perf_hooks';
const[manifest,cli,model,sortie]=process.argv.slice(2);
if(!manifest||!cli||!model||!sortie)throw Error('Arguments : manifest.json whisper-cli modele.bin resultats.json');
if(fs.existsSync(sortie))throw Error('Refus d’écraser un résultat');
const brut=fs.readFileSync(manifest),m=JSON.parse(brut),d=path.dirname(path.resolve(manifest));
if(m.version!==1||!Array.isArray(m.enregistrements)||!m.enregistrements.length||m.enregistrements.length>10000)throw Error('Manifest invalide');
const ids=new Set();
for(const a of m.enregistrements){
 if(typeof a.id!=='string'||!a.id||ids.has(a.id)||typeof a.fichier!=='string'||!/^[-a-zA-Z0-9_]+\.wav$/.test(a.fichier)||!/^([a-f0-9]{64})$/.test(a.audioSha256||''))throw Error('Enregistrement invalide');
 const f=path.join(d,a.fichier),st=fs.statSync(f);
 if(!st.isFile()||st.size>16*1024*1024||createHash('sha256').update(fs.readFileSync(f)).digest('hex')!==a.audioSha256)throw Error('WAV absent, trop lourd ou modifié : '+a.id);ids.add(a.id);
}
const executable=path.resolve(cli),poids=path.resolve(model);
if(!fs.statSync(executable).isFile()||!fs.statSync(poids).isFile())throw Error('Moteur ou poids absent');
const hash=createHash('sha256');for await(const b of fs.createReadStream(poids))hash.update(b);
const exeHash=createHash('sha256');for await(const b of fs.createReadStream(executable))exeHash.update(b);
const moteur={nom:'whisper.cpp',poids:path.basename(poids),sha256:hash.digest('hex'),executableSha256:exeHash.digest('hex'),langue:'ar',latence:'froide (chargement inclus)'};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wah-oral-')),resultats=[];
try{
 for(const [i,a]of m.enregistrements.entries()){
  const prefix=path.join(tmp,'sortie-'+i),wav=path.join(d,a.fichier),t=performance.now();
  // Pas d'initial-prompt, ni de contexte entre les fichiers, ni de traduction.
  const r=spawnSync(executable,['-m',poids,'-f',wav,'-l','ar','-nt','-otxt','-of',prefix],{encoding:'utf8',timeout:120000,maxBuffer:4*1024*1024,windowsHide:true});
  const ms=Math.round(performance.now()-t),texte=r.status===0&&fs.existsSync(prefix+'.txt')?fs.readFileSync(prefix+'.txt','utf8').trim():null;
  resultats.push(texte===null?{id:a.id,statut:'erreur',ms}:{id:a.id,statut:'ok',ms,texte});
  console.log((i+1)+'/'+m.enregistrements.length,a.id,texte===null?'erreur':'ok',ms+' ms');
  if(i===0&&texte===null)throw Error('Échec du premier fichier : vérifier manuellement le moteur et ses dépendances. Aucun résultat valide.');
 }
 fs.writeFileSync(sortie,JSON.stringify({manifestSha256:createHash('sha256').update(brut).digest('hex'),moteur,resultats},null,2)+'\n',{flag:'wx'});
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
