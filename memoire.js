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
// Une note par onglet (« wah-attente#id »), jamais synchronisée. Qui trouve celle d'un autre demande d'abord s'il est encore là (canal) :
// un onglet ouvert répond et garde sa note. Sans réponse, elle est rangée. Pas de verrou ici : WebKit peut garder celui d'un onglet fermé.
// Un onglet qui répond trop tard voit que sa note n'est plus là, et n'écrit rien ; deux onglets qui la rangent réunissent les mêmes lignes
const attente=({stockage,canal=null,id=neuf,delai=1000})=>{const A='wah-attente',nom=id(),vivants=new Set();let k='',parti=false;
 const cles=p=>{const l=[];for(let i=0;i<stockage.length;i++){const x=stockage.key(i);if(x?.startsWith(A+p+'#'))l.push(x)}return l},la=()=>{try{return stockage.getItem(k)!=null}catch(e){return false}};
 const dit=x=>{try{canal?.postMessage(x)}catch(e){}};if(canal)canal.onmessage=({data:d})=>{if(d?.ici)vivants.add(d.ici);else if(d?.qui&&d.qui==k&&!parti&&la())dit({ici:k})};
 return{la,
  poser(p,f){k=A+p+'#'+nom;try{stockage.setItem(k,JSON.stringify(f));return true}catch(e){return false}},
  oter(){try{if(k)stockage.removeItem(k)}catch(e){}},
  effacer(p){for(const x of cles(p))stockage.removeItem(x)},
  part(v){parti=v}, // la page se ferme : elle ne répond plus
  // ranger(note) rend true quand elle est écrite dans la progression
  async reprendre(p,ranger){const l=cles(p).filter(x=>x!=k);if(!l.length)return;if(canal){for(const x of l){vivants.delete(x);dit({qui:x})}await new Promise(r=>setTimeout(r,delai))}
   for(const x of l)if(!vivants.has(x)){let v=null;try{v=JSON.parse(stockage.getItem(x))}catch(e){}if(v&&ranger(v))stockage.removeItem(x)}}}};
return{creer,attente}})();
if(typeof module!='undefined')module.exports=WahMemoire;
