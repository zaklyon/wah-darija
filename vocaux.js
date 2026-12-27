// Vocaux des proches : gardés sur l'appareil, jamais envoyés (testé dans tests/vocaux.test.mjs).
//
// Deux choses séparées : les enregistrements (IndexedDB, chacun sous une clé unique qui ne change jamais) et les
// index (localStorage), qui disent à qui ils sont : « wah-voix:compte », « wah-voix:invite » (sans compte) et
// « wah-voix » (partagés avec tous les comptes de l'appareil). Changer de propriétaire, c'est déplacer une ligne
// d'index, sans attente et sans copier l'enregistrement : rien ne peut s'intercaler.
// Un coffre reste lié au compte pour lequel il a été ouvert, même si quelqu'un d'autre se connecte entre-temps.
// Ligne d'index : {on:1, t, k: clé de l'enregistrement}. Sans k : ancien rangement, « voix » ou « compte/voix ».
const WahVocaux=(()=>{
const creer=({stockage,base,nom='wah-voix',neuf=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)})=>{
 const vus={},morts=new Set();let actif=null;
 const lis=c=>{const t=stockage.getItem(c);if(vus[c]?.t!==t){let d={};try{d=JSON.parse(t)||{}}catch(e){}vus[c]={t,d}}return vus[c].d};
 const ecris=(c,d)=>Object.keys(d).length||c==nom?stockage.setItem(c,JSON.stringify(d)):stockage.removeItem(c);
 const cleDe=(c,i,e)=>e.k||(c==nom?i:c.slice(nom.length+1)+'/'+i),actives=c=>Object.entries(lis(c)).filter(([,e])=>e?.on);
 const index=()=>{const l=[];for(let i=0;i<stockage.length;i++){const k=stockage.key(i);if(k==nom||k.startsWith(nom+':'))l.push(k)}return l};
 const cite=k=>index().some(c=>actives(c).some(([i,e])=>cleDe(c,i,e)==k)),jette=async k=>{if(!cite(k))await base.delete(k)};
 // Déplace des lignes d'un index à l'autre. L'arrivée est écrite d'abord : si l'écriture échoue, rien n'a bougé.
 // Une voix déjà présente à l'arrivée n'est pas remplacée : les deux enregistrements sont gardés, chacun à sa place.
 const deplace=(de,vers,ids)=>{const D={...lis(de)},V={...lis(vers)},pris=[],restent=[];
  for(const i of new Set(ids)){if(!D[i]?.on)continue;if(V[i]?.on){restent.push(i);continue}V[i]={...D[i],k:cleDe(de,i,D[i])};delete D[i];pris.push(i)}
  if(pris.length){ecris(vers,V);ecris(de,D)}return{pris,restent}};
 // Page fermée entre ces deux écritures : la voix a déjà un compte, elle quitte l'index de départ
 const repare=()=>{const a=new Set(index().filter(c=>c!=nom&&c!=nom+':invite').flatMap(c=>actives(c).map(([i,e])=>cleDe(c,i,e))));
  for(const c of[nom,nom+':invite']){const d={...lis(c)},n=Object.keys(d).length;for(const[i,e]of actives(c))if(a.has(cleDe(c,i,e)))delete d[i];if(Object.keys(d).length<n)ecris(c,d)}};
 const ouvrir=(qui='')=>{qui=qui||'invite';const moi=nom+':'+qui,ou=x=>x=='com'?nom:moi;try{repare()}catch(e){}
  const o={qui,
   a:(i,x)=>!!lis(ou(x))[i]?.on,
   trouve:i=>{for(const c of[moi,nom]){const e=lis(c)[i];if(e?.on)return cleDe(c,i,e)}return''},
   vide:()=>!actives(moi).length&&!actives(nom).length,
   lit:async k=>{const d=await base.get(k);return o==actif?d:null}, // jamais remis à la personne suivante
   async range(i,x,d){const c=ou(x),k=(x=='com'?'':qui+'/')+i+'~'+neuf();await base.set(k,d);
    try{if(morts.has(qui))throw Error('compte supprimé');const T={...lis(c)},vieux=T[i]?.on?[cleDe(c,i,T[i])]:[];T[i]={on:1,t:Date.now(),k};ecris(c,T);
     if(x=='com'&&lis(moi)[i]?.on){const P={...lis(moi)};vieux.push(cleDe(moi,i,P[i]));delete P[i];ecris(moi,P)}
     for(const v of vieux)await jette(v).catch(()=>{});return k}
    catch(e){await jette(k).catch(()=>{});throw e}},
   async ote(ids,x){const c=ou(x);for(const i of new Set(ids)){const e=lis(c)[i];if(!e?.on)continue;const k=cleDe(c,i,e),T={...lis(c)};
     // l'enregistrement d'abord : en cas d'échec la ligne reste, et on peut réessayer
     if(!index().some(z=>actives(z).some(([j,f])=>!(z==c&&j==i)&&cleDe(z,j,f)==k)))await base.delete(k);
     const N={...lis(c)};if(N[i]&&cleDe(c,i,N[i])==k){delete N[i];ecris(c,N)}}},
   reserve:ids=>deplace(nom,moi,ids),
   recueille:()=>deplace(nom+':invite',moi,Object.keys(lis(nom+':invite'))),
   async efface(){morts.add(qui);const l=new Set(actives(moi).map(([i,e])=>cleDe(moi,i,e)));for(const k of await base.cles())if(String(k).startsWith(qui+'/'))l.add(k);
    stockage.removeItem(moi);for(const k of l)await jette(k).catch(()=>{})}};
  return actif=o};
 return{ouvrir}};
return{creer}})();
if(typeof module!='undefined')module.exports=WahVocaux;
