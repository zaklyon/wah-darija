// Suivi des acquis : fonctions pures (testées dans tests/suivi.test.mjs).
//
// Une leçon lue n'est pas une compétence acquise. Une compétence monte seulement quand la personne PRODUIT la bonne
// forme, sans choix proposé, et elle n'est « acquise » qu'après des réussites réparties sur plusieurs jours,
// dans plusieurs sortes d'exercices. Une erreur la fait redescendre et la ramène vite.
// Rangé dans S.w à côté des mots (même fusion entre appareils) : '#compétence', '=mot', '!erreur'.
//   {b: palier 0 à 5, d: jour de la prochaine révision, t: heure, n: essais, o: réussites, j: jours réussis, g: sortes d'exercices réussies}
const WahSuivi=(()=>{
const PAS=[0,1,3,7,16,35];
const jour=(aujourdhui,n)=>new Date(Date.parse(aujourdhui+'T12:00Z')+n*864e5).toISOString().slice(0,10);
// Exercices qui demandent de composer, sans modèle sous les yeux
const LIBRES=new Set(['trad','construis','conversation','dictee','corrige']);
const noter=(w,cle,{juste,presque,genre,oral},auj,t)=>{const x=w[cle]||{b:0,n:0,o:0,j:[],g:[]},y={...x,n:(x.n||0)+1,j:[...(x.j||[])],g:[...(x.g||[])],t};
 if(juste){y.o=(x.o||0)+1;if(!y.j.includes(auj))y.j=[...y.j,auj].slice(-6);if(genre&&!y.g.includes(genre)&&y.g.length<8)y.g.push(genre);
  // Un seul palier par jour : dix bonnes réponses de suite ne prouvent pas la mémoire à long terme.
  // Une réponse orale que l'on juge soi-même ne dépasse pas le palier 3.
  const monte=x.m!==auj||!x.b;y.b=Math.min(oral?Math.max(3,x.b||0):5,(x.b||0)+(monte?1:0));if(monte)y.m=auj;y.d=jour(auj,PAS[y.b])}
 else if(presque){y.b=x.b||0;y.d=jour(auj,1)}
 else{y.b=Math.max(0,(x.b||0)-(x.b>3?2:1));y.d=auj;y.m=''}
 w[cle]=y;return y};
const ETATS=['Pas commencé','En cours','Fragile','Solide','Acquis'];
// 0 à 4 : l'état affiché. « Acquis » exige au moins trois jours et une production libre
const etat=(x,auj)=>!x?.n?0:x.b>=4&&(x.j||[]).length>=3&&(x.g||[]).some(g=>LIBRES.has(g))?4:x.b>=3?3:x.n>=6&&(x.o||0)/x.n<.6||x.d&&x.d<auj&&x.b<2?2:1;
const dues=(w,auj,prefixe='#')=>Object.keys(w).filter(k=>k.startsWith(prefixe)&&w[k].n&&w[k].d<=auj).sort((a,b)=>w[a].b-w[b].b||(w[a].d<w[b].d?-1:1));
// Erreurs récurrentes : on compte par nature, avec les couples confondus (« nous » écrit « ils »)
const erreur=(w,code,detail,t)=>{if(!code||['vide','inconnu'].includes(code))return;const k='!'+code,x=w[k]||{n:0,c:{}},c={...x.c};if(detail)c[detail]=(c[detail]||0)+1;
 w[k]={n:(x.n||0)+1,c:Object.fromEntries(Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,8)),t}};
// Une réussite sur le même point efface peu à peu l'erreur
const apaise=(w,code,t)=>{const k='!'+code,x=w[k];if(x?.n)w[k]={...x,n:Math.max(0,x.n-.5),t}};
const NOMS={personne:'La personne (je, tu, nous…)',temps:'Le temps du verbe',negation:'La négation ma … ch',genre:'Masculin, féminin, pluriel',article:'L’article el-',ordre:'L’ordre des mots',manque:'Des mots oubliés',forme:'La forme du mot',ailleurs:'Des formes marocaines',sens:'Le sens en français',precis:'La tournure exacte',mot:'Le choix du mot'};
const faibles=(w,max=4)=>Object.keys(w).filter(k=>k[0]=='!'&&w[k].n>=2).sort((a,b)=>w[b].n-w[a].n).slice(0,max).map(k=>({code:k.slice(1),nom:NOMS[k.slice(1)]||k.slice(1),n:Math.round(w[k].n),c:Object.entries(w[k].c||{}).sort((a,b)=>b[1]-a[1])[0]?.[0]||''}));
return{PAS,ETATS,NOMS,LIBRES,noter,etat,dues,erreur,apaise,faibles,jour}})();
if(typeof module!='undefined')module.exports=WahSuivi;
