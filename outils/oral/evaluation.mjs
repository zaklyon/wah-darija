// Banc de comparaison, jamais un juge de prononciation ou une attribution de XP.
// La normalisation ne supprime ni lettres, ni négation, ni personne, ni ordre.
const normalise=s=>String(s??'').normalize('NFC').toLowerCase()
 .replace(/[\u0640\u064b-\u065f\u0670]/g,'').replace(/[أإآٱ]/g,'ا')
 .replace(/[\p{P}\p{Z}\s]+/gu,' ').trim();
const tokens=s=>s?s.split(' '):[];
const caracteres=s=>[...s.replace(/ /g,'')];
const edit=(a,b)=>{let l=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=0;i<a.length;i++){const m=[i+1];for(let j=0;j<b.length;j++)m.push(Math.min(l[j+1]+1,m[j]+1,l[j]+Number(a[i]!==b[j])));l=m}return l[b.length];};
const taux=(n,d)=>d?n/d:null;
export {normalise};
export function classer(texte,cibles,voisines){
 const t=normalise(texte);if(!t)return 'sans-transcription';
 const c=cibles.map(normalise).includes(t),v=voisines.map(normalise).includes(t);
 if(c&&v)return 'incertain';
 return c?'correspondance':v?'contraste':'incertain';
}
function uniques(xs,nom){
 const m=new Map();for(const x of xs){if(!x||typeof x.id!=='string'||!x.id||m.has(x.id))throw Error(nom+' : ID absent ou répété');m.set(x.id,x)}return m;
}
export function evaluer(manifeste,resultats){
 if(manifeste?.version!==1||!Array.isArray(manifeste.enregistrements)||!Array.isArray(manifeste.cas)||!Array.isArray(resultats))throw Error('Format inconnu');
 const audio=uniques(manifeste.enregistrements,'Enregistrement'),cas=uniques(manifeste.cas,'Cas'),res=uniques(resultats,'Résultat');
 if(!audio.size||!cas.size)throw Error('Banc vide');
 for(const [id,r] of res){if(!audio.has(id)||!['ok','erreur'].includes(r.statut)||r.statut==='ok'&&typeof r.texte!=='string'||r.ms!=null&&(!Number.isFinite(r.ms)||r.ms<0))throw Error('Résultat incohérent : '+id)}
 const groupes=new Map();
 const groupe=nom=>{if(!groupes.has(nom))groupes.set(nom,{enregistrements:0,lus:0,erreurs:0,absents:0,refMots:0,distMots:0,refChars:0,distChars:0,silences:0,silencesHallucines:0,silencesNonLus:0,positifs:0,positifsLus:0,correspondances:0,negatifs:0,negatifsLus:0,fauxPositifs:0,contrastes:0,contrastesIdentifies:0,incertains:0,casSansTranscription:0,casNonLus:0,latences:[]});return groupes.get(nom)};
 for(const [id,a]of audio){
  if(!['synthese','humain','silence'].includes(a.source)||typeof a.ref!=='string'||(a.source==='silence'?!!normalise(a.ref):!normalise(a.ref)))throw Error('Référence invalide : '+id);
  const g=groupe(a.source),r=res.get(id);g.enregistrements++;
  if(a.source==='silence')g.silences++;
  if(!r||r.statut!=='ok'){g[r?'erreurs':'absents']++;if(a.source==='silence')g.silencesNonLus++;continue}
  g.lus++;if(r.ms!=null)g.latences.push(r.ms);
  const t=normalise(r.texte),ref=normalise(a.ref);
  if(a.source==='silence'){if(t)g.silencesHallucines++;continue}
  const [m,n]=[tokens(ref),tokens(t)],[c,d]=[caracteres(ref),caracteres(t)];
  g.refMots+=m.length;g.distMots+=edit(m,n);g.refChars+=c.length;g.distChars+=edit(c,d);
 }
 const axes={};
 for(const [id,c]of cas){
  const a=audio.get(c.audio);
  if(!a||typeof c.axe!=='string'||!['cible','contraste','hors-sujet','silence'].includes(c.attendu)||!Array.isArray(c.cibles)||!Array.isArray(c.voisines)||!c.cibles.length||[...c.cibles,...c.voisines].some(x=>typeof x!=='string'||!normalise(x)))throw Error('Cas invalide : '+id);
  if(c.cibles.map(normalise).some(x=>c.voisines.map(normalise).includes(x)))throw Error('Cibles et voisines se recouvrent : '+id);
  const ref=classer(a.ref,c.cibles,c.voisines);
  if(ref!==({cible:'correspondance',contraste:'contraste','hors-sujet':'incertain',silence:'sans-transcription'})[c.attendu]||(a.source==='silence')!==(c.attendu==='silence'))throw Error('Étiquette en conflit avec la référence : '+id);
  const g=groupe(a.source),r=res.get(c.audio),valide=r?.statut==='ok',z=valide?classer(r.texte,c.cibles,c.voisines):'non-lu';
  const k=a.source+'/'+c.axe,axe=axes[k]??={cas:0,correspondances:0,fauxPositifs:0,contrastesIdentifies:0,nonLus:0};axe.cas++;
  if(!valide){g.casNonLus++;axe.nonLus++}
  if(c.attendu==='cible'){g.positifs++;if(valide)g.positifsLus++;if(z==='correspondance'){g.correspondances++;axe.correspondances++}}
  else{g.negatifs++;if(valide)g.negatifsLus++;if(z==='correspondance'){g.fauxPositifs++;axe.fauxPositifs++}}
  if(c.attendu==='contraste'){g.contrastes++;if(z==='contraste'){g.contrastesIdentifies++;axe.contrastesIdentifies++}}
  if(z==='incertain')g.incertains++;if(z==='sans-transcription')g.casSansTranscription++;
 }
 const rapport={};for(const [nom,g]of groupes){
  const lat=g.latences.sort((a,b)=>a-b),quantile=q=>lat.length?lat[Math.ceil(lat.length*q)-1]:null;
  const {latences,...comptes}=g;
  rapport[nom]={...comptes,wer:taux(g.distMots,g.refMots),cer:taux(g.distChars,g.refChars),tauxCorrespondance:taux(g.correspondances,g.positifs),tauxFauxPositifsParmiLus:taux(g.fauxPositifs,g.negatifsLus),tauxFauxPositifsPireCas:taux(g.fauxPositifs+g.negatifs-g.negatifsLus,g.negatifs),couverture:taux(g.lus,g.enregistrements),p50Ms:quantile(.5),p95Ms:quantile(.95)};
 }
 return {groupes:rapport,axes};
}
