// Copie locale de la progression, sans perte entre onglets (testée dans tests/memoire.test.mjs).
//
// Chaque onglet est seul à écrire dans son emplacement (« wah2#id ») et seul à augmenter le compteur du même id.
// Lire, c'est fusionner tous les emplacements : deux onglets qui écrivent en même temps ne peuvent pas s'écraser.
// Un verrou du navigateur réserve l'id tant que l'onglet est ouvert ; il resservira ensuite, donc leur nombre reste
// celui des onglets ouverts en même temps. Sans verrous (navigateur ancien), chaque ouverture prend un id neuf ;
// au-delà de 12, les emplacements sans écriture depuis un jour sont réunis dans celui de l'onglet qui s'ouvre.
// Un onglet encore ouvert n'y perd rien : il garde tout en mémoire et réécrit son emplacement au gain suivant.
const WahMemoire=(()=>{
const neuf=()=>'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const creer=({stockage,verrous=null,merge,id=neuf,heure=Date.now})=>{
 let P='',app='',ecrits=false,rend=null,tour=0;
 const lis=k=>{try{return JSON.parse(stockage.getItem(k))}catch(e){return null}};
 const cles=(p=P)=>{const l=[];for(let i=0;i<stockage.length;i++){const k=stockage.key(i);if(k==p||k.startsWith(p+'#'))l.push(k)}return l.sort()};
 const tout=(p=P)=>cles(p).reduce((s,k)=>{const x=lis(k);return x?.s?merge(s,x.s):s},null);
 const range=(k,s)=>{try{stockage.setItem(k,JSON.stringify({s,t:heure()}));return true}catch(e){return false}};
 // Prend un id libre. Refusé si on a changé de compte entre-temps, ou si on a déjà écrit sous un autre id.
 const essaie=(nom,t)=>new Promise(ok=>{Promise.resolve(verrous.request(`wah ${P}#${nom}`,{ifAvailable:true},v=>{
   if(!v||t!=tour||ecrits&&nom!=app)return ok(false);app=nom;ok(true);return new Promise(r=>{rend=r})})).catch(()=>ok(false))});
 const reserve=async t=>{if(!verrous)return;for(const k of cles())if(k!=P&&!ecrits&&t==tour&&await essaie(k.slice(P.length+1),t))return;if(t==tour)await essaie(app,t)};
 const menage=()=>{const l=cles();if(verrous||l.length<=12)return;const vu=l.map(k=>[k,stockage.getItem(k)]),s=tout();if(!s||!range(P+'#'+app,s))return;ecrits=true;
  for(const[k,v]of vu)if(heure()-(JSON.parse(v)?.t||0)>864e5&&stockage.getItem(k)==v)stockage.removeItem(k)};
 return{
  ouvrir(p){rend?.();rend=null;P=p;app=id();ecrits=false;menage();return reserve(++tour)}, // la promesse ne sert qu'aux tests
  tout,cles,
  ecrire(s){ecrits=true;return range(P+'#'+app,s)},
  deplacer(de,vers){const s=tout(de);if(!s||!range(vers+'#'+id(),s))return false;for(const k of cles(de))stockage.removeItem(k);return true},
  effacer(p){for(const k of cles(p))stockage.removeItem(k)},
  concerne:k=>k==P||!!k?.startsWith(P+'#'),
  get id(){return app}}};
// Une réponse pas encore décidée, gardée sur l'appareil dès qu'elle est donnée : Safari peut jeter ce qu'une page écrit en se fermant.
// Une note par réponse (« wah-attente#onglet.n » : ses lignes f, la remise à zéro r et l'heure t de la réponse), jamais synchronisée.
// Une seule décision par note, sans verrou (WebKit peut garder celui d'un onglet fermé) : la personne a LIMITE pour décider dans son onglet,
// un autre onglet ne range la note qu'après LIMITE + MARGE. Même appareil, même horloge : jamais les deux à la fois.
// Écrire l'échec deux fois ne risque rien : ce sont exactement les mêmes lignes
const LIMITE=12e4,MARGE=6e4;
const attente=({stockage,id=neuf,heure=Date.now})=>{const A='wah-attente',nom=id();let k='',n=0;
 const lis=x=>{try{return JSON.parse(stockage.getItem(x))}catch(e){return null}},mets=v=>{try{stockage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
 const cles=p=>{const l=[];for(let i=0;i<stockage.length;i++){const x=stockage.key(i);if(x?.startsWith(A+p+'#'))l.push(x)}return l};
 return{
  poser(p,v){k=`${A}${p}#${nom}.${++n}`;return mets(v)},
  la(){const v=k&&lis(k);return!!v&&heure()-v.t<LIMITE}, // encore à décider ici
  changer:v=>mets(v), // la décision, à la place de l'échec
  oter(){try{if(k)stockage.removeItem(k)}catch(e){}},
  reste(){try{return!!k&&stockage.getItem(k)!=null}catch(e){return false}},
  effacer(p){for(const x of cles(p))stockage.removeItem(x)},
  // ranger(note) rend true quand on n'en a plus besoin. Rend le temps avant la prochaine note à ranger, 0 s'il n'y en a pas
  reprendre(p,ranger){let d=0;for(const x of cles(p))if(x!=k){const v=lis(x);if(!v?.f)continue;const q=v.t+LIMITE+MARGE-heure();if(q>0)d=d?Math.min(d,q):q;else if(ranger(v))stockage.removeItem(x)}return d},
  concerne:x=>!!k&&x==k}};
return{creer,attente,LIMITE,MARGE}})();
if(typeof module!='undefined')module.exports=WahMemoire;
