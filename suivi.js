// Suivi des acquis : fonctions pures (testées dans tests/suivi.test.mjs).
//
// Une leçon lue n'est pas une compétence acquise. Une compétence monte seulement quand la personne PRODUIT la bonne
// forme, sans choix proposé, et elle n'est « acquise » qu'après des réussites réparties sur plusieurs jours,
// dans plusieurs sortes d'exercices. Une erreur la fait redescendre et la ramène vite.
// Rangé dans S.w à côté des mots (même fusion entre appareils) : '#compétence', '=mot', '!erreur'.
//
// Ce qui est gardé, ce sont les réponses, datées : e = {jour: ['heure.id+sorte', …]}. Tout le reste est recalculé en les rejouant.
// Fusionner deux appareils, c'est réunir leurs réponses : l'ordre et les répétitions ne changent rien, aucune réussite ni aucun
// échec ne disparaît. L'id, tiré au hasard, distingue deux réponses données à la même milliseconde sur deux appareils.
// On garde les derniers jours travaillés seulement (BORNES) : la base refuse une progression de plus de 300 000 octets, et un an
// d'usage intensif doit rester loin de cette limite. n et o portent donc sur les réponses récentes, pas sur toute la vie du compte.
//   recalculé : {b: palier 0 à 5, d: jour de la prochaine révision, t: heure, n: essais, o: réussites, j: jours réussis, g: sortes d'exercices réussies, m: jour du dernier palier gagné}
//   z = l'acquis d'avant ce format, point de départ du calcul
const WahSuivi=(()=>{
const PAS=[0,1,3,7,16,35],BORNES={'#':[12,6],'=':[6,3]},ERREURS=30; // [jours travaillés, réponses par jour]
const jour=(aujourdhui,n)=>new Date(Date.parse(aujourdhui+'T12:00Z')+n*864e5).toISOString().slice(0,10);
// Exercices qui demandent de composer, sans modèle sous les yeux
const LIBRES=new Set(['trad','construis','conversation','dictee','corrige']);
// ---- Une réponse = heure en base 36, un id, un signe, la sorte d'exercice. + juste, ^ jugée par soi-même, ~ presque, - ratée, * bilan réussi d'emblée
const heure=x=>parseInt(x,36),ordre=(a,b)=>heure(a)-heure(b)||(a<b?-1:a>b?1:0),union=(a,b)=>[...new Set([...a||[],...b||[]])].sort(ordre);
const joue=(y,x,auj)=>{const[,h,r,g]=x.match(/^([0-9a-z]+)(?:\.[0-9a-z]*)?([+^~*-])(.*)$/),juste='+^*'.includes(r);y.t=Math.max(y.t||0,parseInt(h,36));y.n++;
 if(juste){y.o++;if(!y.j.includes(auj))y.j.push(auj);if(g&&!y.g.includes(g))y.g.push(g);
  // Un seul palier par jour : dix bonnes réponses de suite ne prouvent pas la mémoire à long terme.
  // Une réponse orale que l'on juge soi-même ne dépasse pas le palier 3, une réponse choisie le palier 2 : reconnaître n'est pas produire.
  const monte=y.m!==auj||!y.b;y.b=r=='*'?Math.max(3,y.b):Math.min(g=='choix'?Math.max(2,y.b):r=='^'?Math.max(3,y.b):5,y.b+(monte?1:0));if(monte)y.m=auj;y.d=jour(auj,PAS[y.b])}
 else if(r=='~')y.d=jour(auj,1);
 else{y.b=Math.max(0,y.b-(y.b>3?2:1));y.d=auj;y.m=''}};
// « J'avais le même sens » : l'app avait compté faux, la personne se juge juste. On n'efface rien, car l'autre appareil a pu recevoir la première
// réponse : on ajoute une ligne avec le MÊME identifiant. À la lecture, le jugement remplace la réponse ; dans les confusions, « -= » annule l'erreur
const ident=x=>x.match(/^[0-9a-z]+(?:\.[0-9a-z]*)?/)[0],signeDe=x=>x[ident(x).length];
const retenus=l=>{const juges=new Set(l.filter(x=>signeDe(x)=='^').map(ident));return l.filter(x=>!('-~'.includes(signeDe(x))&&juges.has(ident(x))))};
const retenues=l=>{const nul=new Set(l.filter(x=>x.endsWith('-=')).map(ident));return l.filter(x=>!x.endsWith('-=')&&!(signeDe(x)=='+'&&nul.has(ident(x))))};
const rejoue=({z,e})=>{const y={b:z?.b||0,d:z?.d||'',t:z?.t||0,n:z?.n||0,o:z?.o||0,j:[...z?.j||[]],g:[...z?.g||[]],m:z?.m||''};
 for(const j of Object.keys(e).sort())for(const x of retenus(e[j]))joue(y,x,j);
 y.j=[...new Set(y.j)].sort().slice(-12);y.g.sort();return{...y,e,...(z?{z}:{})}};
// Une réponse et le jugement qui la remplace ne prennent qu'une place
const derniers=(l,n)=>{const I=new Set([...new Set(l.map(ident))].slice(-n));return l.filter(x=>I.has(ident(x)))};
const borne=(k,e)=>{const[J,N]=BORNES[k[0]]||BORNES['#'];return Object.fromEntries(Object.keys(e).sort().slice(-J).map(j=>[j,derniers(e[j],N)]))};
// ---- Confusions : {n, c: couples confondus, t} se rejoue de la même façon. e = ['heure+couple' ou 'heure-' quand le point est réussi]
const rejoueErreur=({z,e})=>{let n=z?.n||0,t=z?.t||0;const c={...z?.c||{}};
 for(const x of retenues(e)){const i=x.search(/[+-]/),k=x.slice(i+1);t=Math.max(t,heure(x));if(x[i]=='+'){n++;if(k)c[k]=(c[k]||0)+1}else{n=Math.max(0,n-.5);if(!n)for(const d in c)delete c[d]}}
 return{n,c:Object.fromEntries(Object.entries(c).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1)).slice(0,8)),t,e,...(z?{z}:{})}};
// ---- Format d'avant : ce qui était acquis devient le point de départ
const range=(k,x)=>{if(!x||x.e)return x;const{b,d,t,n,o,j,g,m,c}=x;return k[0]=='!'?rejoueErreur({z:{n:n||0,c:c||{},t:t||0},e:[]}):rejoue({z:{b:b||0,d:d||'',t:t||0,n:n||0,o:o||0,j:[...j||[]].sort(),g:[...g||[]].sort(),m:m||''},e:{}})};
const plus=(a,b)=>a.t!=b.t?(a.t>b.t?a:b):JSON.stringify([a.b,a.d,a.m])>=JSON.stringify([b.b,b.d,b.m])?a:b,mx=(a={},b={})=>{const o={...a};for(const k in b)o[k]=Math.max(o[k]||0,b[k]);return o};
const depart=(k,a,b)=>{if(!a||!b)return a||b;if(k[0]=='!')return{n:Math.max(a.n,b.n),c:mx(a.c,b.c),t:Math.max(a.t,b.t)};
 const r=plus(a,b);return{b:r.b,d:r.d,t:r.t,m:r.m,n:Math.max(a.n,b.n),o:Math.max(a.o,b.o),j:[...new Set([...a.j,...b.j])].sort(),g:[...new Set([...a.g,...b.g])].sort()}};
const suivi=k=>'#=!'.includes(k[0]);
const fusion=(k,a,b)=>{a=range(k,a);b=range(k,b);if(!a||!b)return a||b;const z=depart(k,a.z,b.z);
 if(k[0]=='!')return rejoueErreur({z,e:derniers(union(a.e,b.e),ERREURS)});
 const e={};for(const j of new Set([...Object.keys(a.e),...Object.keys(b.e)]))e[j]=union(a.e[j],b.e[j]);return rejoue({z,e:borne(k,e)})};
const signe=t=>(t||0).toString(36)+'.'+Math.random().toString(36).slice(2,6);
const ajoute=(l,x)=>union(l,[x]);
const noter=(w,cle,{juste,presque,genre,oral,bilan},auj,t)=>{const x=range(cle,w[cle])||{e:{}},r=signe(t)+(juste?bilan?'*':oral?'^':'+':presque?'~':'-')+(juste&&genre||'');
 return w[cle]=rejoue({z:x.z,e:borne(cle,{...x.e,[auj]:ajoute(x.e[auj],r)})})};
// La réponse notée à l'heure t devient un jugement de la personne, plafonné comme l'oral, et son erreur est annulée. Rejouable sans rien doubler
const rejuger=(w,cles,code,genre,auj,t)=>{const a=l=>(l||[]).filter(x=>heure(x)==t);
 for(const k of cles){const x=range(k,w[k]),l=a(x?.e?.[auj]).filter(x=>'-~'.includes(signeDe(x)));if(l.length)w[k]=rejoue({z:x.z,e:borne(k,{...x.e,[auj]:l.reduce((r,v)=>ajoute(r,ident(v)+'^'+genre),x.e[auj])})})}
 const k='!'+code,y=code&&range(k,w[k]),l=a(y?.e).filter(x=>signeDe(x)=='+');if(l.length)w[k]=rejoueErreur({z:y.z,e:derniers(l.reduce((r,v)=>ajoute(r,ident(v)+'-='),y.e),ERREURS)})};
const ETATS=['Pas commencé','En cours','Fragile','Solide','Acquis'];
// 0 à 4 : l'état affiché. « Acquis » exige au moins trois jours et une production libre
const etat=(x,auj)=>!x?.n?0:x.b>=4&&(x.j||[]).length>=3&&(x.g||[]).some(g=>LIBRES.has(g))?4:x.b>=3?3:x.n>=6&&(x.o||0)/x.n<.6||x.d&&x.d<auj&&x.b<2?2:1;
const dues=(w,auj,prefixe='#')=>Object.keys(w).filter(k=>k.startsWith(prefixe)&&w[k].n&&w[k].d<=auj).sort((a,b)=>w[a].b-w[b].b||(w[a].d<w[b].d?-1:1));
// Erreurs récurrentes : on compte par nature, avec les couples confondus (« nous » écrit « ils »)
const marqueErreur=(w,code,x)=>{const k='!'+code,y=range(k,w[k])||{e:[]};w[k]=rejoueErreur({z:y.z,e:derniers(ajoute(y.e,x),ERREURS)})};
const erreur=(w,code,detail,t)=>{if(code&&!['vide','inconnu'].includes(code))marqueErreur(w,code,signe(t)+'+'+(detail||''))};
// Une réussite sur le même point efface peu à peu l'erreur
const apaise=(w,code,t)=>{if(w['!'+code]?.n)marqueErreur(w,code,signe(t)+'-')};
const NOMS={personne:'La personne (je, tu, nous…)',temps:'Le temps du verbe',negation:'La négation ma … ch',genre:'Masculin, féminin, pluriel',article:'L’article el-',ordre:'L’ordre des mots',manque:'Des mots oubliés',forme:'La forme du mot',ailleurs:'Des formes marocaines',sens:'Le sens en français',precis:'La tournure exacte',mot:'Le choix du mot'};
const faibles=(w,max=4)=>Object.keys(w).filter(k=>k[0]=='!'&&w[k].n>=2).sort((a,b)=>w[b].n-w[a].n).slice(0,max).map(k=>({code:k.slice(1),nom:NOMS[k.slice(1)]||k.slice(1),n:Math.round(w[k].n),c:Object.entries(w[k].c||{}).sort((a,b)=>b[1]-a[1])[0]?.[0]||''}));
// Date.parse normalise certaines dates impossibles : verifier le retour ISO.
const dateValide=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(Date.parse(d)).toISOString().slice(0,10)===d;
const planSemaine=(w,lecons,auj,budget=10)=>{
 if(![5,10,15].includes(budget))throw new RangeError('budget');
 if(!dateValide(auj))throw new RangeError('date');
 const dates=Array.from({length:7},(_,i)=>jour(auj,i));
 const fin=dates[6];
 const ids=new Set();
 const valid=lecons.filter(l=>{const id=l.id;if(!id||ids.has(id))return false;ids.add(id);return true;});
 const revs=[];
 const news=[];
 valid.forEach((l,idx)=>{
  const x=w['#'+l.id];
  if(x&&typeof x.n==='number'&&x.n>0){
   let d=x.d;
   if(!dateValide(d))d=auj;
   revs.push({id:l.id,b:x.b||0,d,idx});
  } else news.push({id:l.id,idx});
 });
 const jours=dates.map(d=>({date:d,minutes:0,activites:[]}));
 const used=new Set();
 revs.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.b<b.b?-1:a.b>b.b?1:a.idx-b.idx);
 const queue=[...revs];
 let reste=0;
 for(let i=0;i<7;i++){
  let rest=budget;
  while(queue.length&&rest>=2){
   const r=queue[0];
   if(r.d>dates[i])break;
   if(used.has(r.id)){queue.shift();continue;}
   jours[i].activites.push({id:r.id,type:'revision',minutes:2});
   jours[i].minutes+=2;
   rest-=2;
   used.add(r.id);
   queue.shift();
  }
  if(rest>=5){
   const n=news.find(n=>!used.has(n.id));
   if(n){
    jours[i].activites.push({id:n.id,type:'nouvelle',minutes:5});
    jours[i].minutes+=5;
    used.add(n.id);
   }
  }
 }
 queue.forEach(r=>{if(r.d<=fin&&!used.has(r.id))reste++});
 return{jours,reste};
};
return{PAS,ETATS,NOMS,LIBRES,retenus,retenues,rejuger,noter,etat,dues,erreur,apaise,faibles,jour,fusion,range,suivi,planSemaine}})();
if(typeof module!='undefined')module.exports=WahSuivi;
