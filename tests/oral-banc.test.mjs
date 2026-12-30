import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {plan,paires,cle} from '../outils/oral/paires.mjs';
import {normalise,classer,evaluer} from '../outils/oral/evaluation.mjs';
const m=plan(),ok=()=>m.enregistrements.map(a=>({id:a.id,statut:'ok',texte:a.ref,ms:100}));
test('le banc ne crée aucune voix ; les 24 MP3 existants sont réellement distincts et indexés',()=>{
 const ids=new Set(),packs=new Map();
 for(const[axe,pack,a,b]of paires){assert.notEqual(normalise(a),normalise(b),axe);
  if(!packs.has(pack))packs.set(pack,new Map(JSON.parse(fs.readFileSync(new URL('../voix/'+pack+'.json',import.meta.url),'utf8')).map(x=>[x.id,x.a])));
  for(const s of[a,b]){const i=cle(s);assert.ok(!ids.has(i));ids.add(i);assert.ok(packs.get(pack).has(i),axe+' : '+i)}
 }
 assert.equal(ids.size,24);assert.equal(m.enregistrements.length,26);assert.equal(m.cas.length,52);
});
test('les signes facultatifs ne changent pas le sens ; les mots et lettres discriminants restent',()=>{
 assert.equal(normalise(' رَانِي  عيّان! '),'راني عيان');
 assert.equal(normalise('إنت'),'انت');
 assert.notEqual(normalise('راني عيان'),normalise('راني عيانة'));
 assert.notEqual(normalise('نخدم'),normalise('نخدمو'));
 assert.notEqual(normalise('قهوة'),normalise('ڨهوة'));
 assert.notEqual(normalise('روح للسوق'),normalise('ما تروحش للسوق'));
 assert.equal(classer('نخدمو في الدار',['نخدم في الدار'],['نخدمو في الدار']),'contraste');
 assert.equal(classer('نخدم في السوق',['نخدم في الدار'],['نخدمو في الدار']),'incertain');
 assert.equal(classer('',['نخدم'],['نخدمو']),'sans-transcription');
 assert.equal(classer('نخدم',['نخدم'],['نخدم']),'incertain');
});
test('oracle simulé : pas de faux positif, métriques par audio non doublées',()=>{
 const r=evaluer(m,ok()).groupes;
 assert.equal(r.synthese.enregistrements,24);assert.equal(r.synthese.wer,0);assert.equal(r.synthese.cer,0);
 assert.equal(r.synthese.positifs,24);assert.equal(r.synthese.correspondances,24);
 assert.equal(r.synthese.negatifs,26);assert.equal(r.synthese.fauxPositifs,0);assert.equal(r.synthese.contrastesIdentifies,24);
 assert.equal(r.silence.silencesHallucines,0);assert.equal(r.silence.wer,null);
 assert.equal(r.synthese.p95Ms,100);
});
test('une transcription erronée peut faussement donner raison, même si les mots se ressemblent',()=>{
 const r=ok();r.find(x=>x.id==='genre-a').texte='راني عيّانة';
 const a=evaluer(m,r).groupes.synthese;
 assert.equal(a.correspondances,23);assert.equal(a.fauxPositifs,1);assert.equal(a.contrastesIdentifies,23);
 assert.ok(a.wer>0&&a.cer>0);
});
test('le silence halluciné et une transcription hors sujet restent des échecs distincts',()=>{
 const r=ok();r.find(x=>x.id==='silence-1').texte='راني عيان';r.find(x=>x.id==='silence-3').texte='مرحبا';
 const a=evaluer(m,r).groupes.silence;
 assert.equal(a.silencesHallucines,2);assert.equal(a.fauxPositifs,1);assert.equal(a.silences,2);
});
test('défaillance et absence ne peuvent être présentées comme des succès',()=>{
 const r=ok().filter(x=>x.id!=='genre-a');
 r.find(x=>x.id==='genre-b').statut='erreur';r.find(x=>x.id==='silence-1').statut='erreur';
 const a=evaluer(m,r).groupes;assert.equal(a.synthese.lus,22);assert.equal(a.synthese.absents,1);assert.equal(a.synthese.erreurs,1);
 assert.equal(a.synthese.correspondances,22);assert.equal(a.synthese.tauxCorrespondance,22/24);assert.equal(a.synthese.tauxFauxPositifsParmiLus,0);assert.equal(a.synthese.tauxFauxPositifsPireCas,2/26);
 assert.equal(a.silence.silencesNonLus,1);
 const vide=evaluer(m,[]).groupes.synthese;assert.equal(vide.tauxFauxPositifsParmiLus,null);assert.equal(vide.tauxFauxPositifsPireCas,1);assert.equal(vide.couverture,0);assert.equal(vide.wer,null);
});
test('un résultat en double ou sans audio, un corpus mal étiqueté et des variantes contradictoires sont rejetés',()=>{
 assert.throws(()=>evaluer(m,[...ok(),ok()[0]]),/répété/);
 assert.throws(()=>evaluer(m,[{id:'intrus',statut:'ok',texte:''}]),/incohérent/);
 const n=structuredClone(m);n.cas[0].attendu='contraste';assert.throws(()=>evaluer(n,ok()),/conflit/);
 const b=structuredClone(m);b.cas[0].voisines.push(b.cas[0].cibles[0]);assert.throws(()=>evaluer(b,ok()),/recouvrent/);
});
test('les voix humaines sont mesurées à part, avec plusieurs variantes validées',()=>{
 const h=structuredClone(m);h.enregistrements.push({id:'h1',source:'humain',ref:'انا نخدم'});
 h.cas.push({id:'h1-bon',audio:'h1',axe:'personne',attendu:'cible',cibles:['نخدم','انا نخدم'],voisines:['نخدمو']});
 const a=evaluer(h,[...ok(),{id:'h1',statut:'ok',texte:'نخدم'}]).groupes;
 assert.equal(a.humain.correspondances,1);assert.equal(a.humain.wer,.5);assert.equal(a.synthese.enregistrements,24);
});

test('runner et rapport : fichiers vérifiés, pas de transmission des cibles au moteur (faux CLI uniquement)',{skip:process.platform==='win32'},async()=>{
 const {mkdtempSync,writeFileSync,rmSync,readFileSync}=fs,{tmpdir}=await import('node:os'),{join}=await import('node:path');
 const {spawnSync}=await import('node:child_process'),{createHash}=await import('node:crypto');
 const tmp=mkdtempSync(join(tmpdir(),'wah-oral-test-')),sha=b=>createHash('sha256').update(b).digest('hex'),wav=Buffer.from('fixture (aucun vrai audio)');
 try{
  const manifest=join(tmp,'manifest.json'),resultats=join(tmp,'resultats.json'),cli=join(tmp,'fake-cli'),model=join(tmp,'modele.bin');
  writeFileSync(join(tmp,'a.wav'),wav);writeFileSync(model,'fake model');
  const mm={version:1,enregistrements:[{id:'a',source:'humain',ref:'SECRET-CIBLE',fichier:'a.wav',audioSha256:sha(wav)}],cas:[{id:'a1',audio:'a',axe:'simulation',attendu:'cible',cibles:['SECRET-CIBLE'],voisines:[]}]};
  writeFileSync(manifest,JSON.stringify(mm));
  writeFileSync(cli,'#!'+process.execPath+'\nconst fs=require("node:fs"),a=process.argv.slice(2);if(a.join(" ").includes("SECRET-CIBLE")||a.includes("--prompt")||a[a.indexOf("-l")+1]!=="ar")process.exit(2);fs.writeFileSync(a[a.indexOf("-of")+1]+".txt","transcription fictive");\n',{mode:0o700});
  const run=()=>spawnSync(process.execPath,[new URL('../outils/oral/whisper-local.mjs',import.meta.url).pathname,manifest,cli,model,resultats],{encoding:'utf8'});
  const a=run();assert.equal(a.status,0,a.stderr);
  const r=JSON.parse(readFileSync(resultats));assert.equal(r.resultats[0].texte,'transcription fictive');assert.equal(r.moteur.sha256,sha('fake model'));assert.ok(r.resultats[0].ms>=0);
  const p=spawnSync(process.execPath,[new URL('../outils/oral/rapport.mjs',import.meta.url).pathname,manifest,resultats],{encoding:'utf8'});
  assert.equal(p.status,0,p.stderr);assert.equal(JSON.parse(p.stdout).groupes.humain.correspondances,0);
  rmSync(resultats);writeFileSync(join(tmp,'a.wav'),'modifié');const b=run();assert.notEqual(b.status,0);assert.match(b.stderr,/modifié/);
 }finally{rmSync(tmp,{recursive:true,force:true})}
});
