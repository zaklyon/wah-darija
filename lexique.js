// Lexique des formes connues : qui veut dire quoi (testé dans tests/lexique.test.mjs).
//
// Le correcteur pardonne l'orthographe. Mais deux mots proches à l'oreille peuvent être deux vrais mots :
// « 3yit » (je suis fatigué) et « 3ayyet » (appelle), « parlons » et « partons ». Avant de pardonner un écart,
// il demande donc ici si ce qui est écrit est déjà un autre mot, avec un autre sens.
//   dz() : chaque forme du cours, avec ses sens. autreMotFr(a,b) : deux mots français de familles différentes (« parler », « partir »).
const WahLexique=(()=>{
const N=typeof module!='undefined'&&typeof require!='undefined',ici=(nom,f)=>{try{return N?require(f):nom()}catch(e){return null}};
const cours=()=>{const c=ici(()=>COURSE,'./cours.js');return c?.COURSE||c||[]};
const nu=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[’‘]/g,"'");
// ---- Darija : [{dz, ar, fr, sens}]. Deux formes de même sens ne se contredisent jamais
const PRON=/^(je|j|tu|il|elle|on|nous|vous|ils|elles|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|moi|toi|lui|eux)$/,VIDE=/^(le|la|les|l|un|une|des|du|de|d|a|au|aux|en|y|ne|n|pas|que|qu|qui|est|ce|c|s|t|m|et|ou|je|sur|dans|pour|par|avec|plus|tres|bien|homme|femme|plusieurs|etre|avoir|ai|as|suis|es|etes|sont|sommes|avons|avez|ont|ete|va|vais|vas|vont|allons|allez)$/;
const sensDe=fr=>String(fr).replace(/\(.*?\)/g,' ').split(/[,;/]| ou /).map(x=>nu(x).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean)).filter(l=>l.length).map(l=>({q:l.filter(m=>PRON.test(m)).map(m=>m=='j'?'je':m).sort().join(),m:l.filter(m=>!VIDE.test(m)&&!PRON.test(m)).map(racine),t:l.join(' ')}));
const memeSens=(A,B)=>A.some(a=>B.some(b=>a.t==b.t||a.q==b.q&&a.m.some(x=>b.m.includes(x))));
// ---- Français : à quelle famille appartient un mot ? « achetée » et « achètes » → « achet »
const racine=m=>m.length<4?m:m.replace(/(aient|erent|ions|iez|ent|ons|ait|ais|ees|ee|er|ez|es|e|s|x)$/,'');
// Mots courants qui ressemblent à ceux du cours sans y figurer : une vraie faute de sens, pas une coquille
const ER='parler porter poser passer penser pousser garder tirer montrer monter compter tomber laver lever louer jouer tuer tourner trouver couper chanter changer charger chercher marcher manquer marquer manger danser casser cacher gagner laisser baisser rester tester rentrer entrer sauter gouter couter douter ecouter pleurer plier prier crier payer donner sonner tondre aider aimer animer demander commander demeurer deposer nettoyer envoyer essayer oublier publier appeler rappeler epeler apporter emporter importer exporter preparer reparer separer voyager acheter cacheter jeter quitter visiter inviter habiter heriter fermer former dejeuner diner commencer recommencer'.split(' ');
const AUTRES=`partir pars part partons partez partent parti|sortir sors sort sortons sortez sortent sorti|sentir sens sent sentons sentez sentent senti|mentir mens ment mentons mentez mentent menti|dormir dors dort dormons dormez dorment dormi|tenir tiens tient tenons tenez tiennent tenu|venir viens vient venons venez viennent venu|finir finis finit finissons fini|voir vois voit voyons voyez voient vu|boire bois boit buvons buvez boivent bu|croire crois croit croyons croyez croient cru|lire lis lit lisons lisez lisent lu|dire dis dit disons dites disent|rire ris rit rions riez rient|ecrire ecris ecrit ecrivons ecrivez ecrivent|faire fais fait faisons faites font|mettre mets met mettons mettez mettent mis|rendre rends rend rendons rendez rendent rendu|vendre vends vend vendons vendez vendent vendu|prendre prends prend prenons prenez prennent pris|perdre perds perd perdons perdez perdent perdu|attendre attends attend attendons attendez attendent attendu|entendre entends entend entendons entendez entendent entendu|devoir dois doit devons devez doivent|pouvoir peux peut pouvons pouvez peuvent pu|vouloir veux veut voulons voulez veulent voulu|savoir sais sait savons savez savent su|apprendre apprends apprend apprenons apprenez apprennent appris|comprendre comprends comprend comprenons comprenez comprennent compris|conduire conduis conduit conduisons conduisez conduisent|construire construis construit construisons construisez construisent|ouvrir ouvre ouvres ouvrons ouvrez ouvrent ouvert|offrir offre offres offrons offrez offrent offert|connaitre connais connait connaissons connaissez connaissent connu`.split('|');
const NOMS='peur|faim|soif|soir|hier|hiver|mois|mais|fois|foie|foire|froid|voix|voie|doux|cher|chez|chef|tante|tente|verre|vert|verte|livre|libre|poisson|boisson|poison|maison|raison|saison|place|plage|mardi|mari|marin|matin|mille|ville|vide|vite|cousin|coussin|cheval|cheveux|demain|demi|main|pain|bain|salle|sale|table|porte|poste|port|quatre|quarante|quand|cinq|cinquante|sept|soixante|sucre|poule|poulet|pomme|pompe|poire|poivre|boite|bois|sous|sans|dans|avant|apres|avril|jour|jeudi|lundi|lune|long|loin|petit|patte|pate|pere|paire|mere|mer|frere|soeur|heure|heureux|riz|rue|roue|route|rouge|robe|viande|vent|vendredi|fille|fils|file|feuille|famille|femme|ferme|bras|gras|droit|droite|gauche|lait|laid|chaud|chaude|chat|chien|chemin|chemise|cafe|carte|carotte|bouche|bouchon|douche|doigt|dent'.split('|');
let D=null,F=null;
const dz=()=>{if(D)return D;D=[];const met=(forme,ar,fr,sens)=>{for(const f of String(forme).split('|'))if(f&&!/\s/.test(f.trim()))D.push({dz:f.trim(),ar:/\s/.test(String(ar||'').trim())?'':ar||'',fr,sens:sens||sensDe(fr)})};
 for(const u of cours())for(const l of u.l)for(const w of l.w)met(w[0],w[1],w[2]);
 for(const t of ici(()=>THEMES,'./themes.js')||[])for(const m of t.mots){met(m[0],m[1],m[2]);if(m[6])met(m[6],'',m[2])}
 const L=ici(()=>WahLangue,'./langue.js');
 if(L){for(const id in L.V)for(const t of ['pres','past','imp']){const v=L.V[id];if(t=='imp'&&!v.imp)continue;(t=='imp'?[1,2,6]:[0,1,2,3,4,5,6,7]).forEach(p=>{let f;try{f=L.phrase({v:id,p,t,c:99})}catch(e){return}
   const b=f.fr,s=[{q:'v'+p,m:[],t:id+t+p,v:1},...sensDe(b).map(x=>({...x,v:1}))];for(const x of f.dz)met(x,f.ar,b[0].toLowerCase()+b.slice(1),s)})}
  for(const n in L.TABLES)for(const r of L.TABLES[n])r.dz.forEach(x=>met(x,r.ar,r.fr));
  for(const a in L.ADJ){const x=L.ADJ[a];[0,1,2].forEach(i=>met(x[i+3],x[i+6],x[i],[{q:'g'+i,m:[],t:a+i},...sensDe(x[i]).map(s=>({...s,q:'g'+i,t:s.t+i}))]))}}
 return D};
const verbesFr=()=>{const m=new Map(),add=(x,f)=>{x=nu(x);if(x.length<3)return;if(!m.has(x))m.set(x,new Set());m.get(x).add(f)};
 for(const v of ER){const r=v.slice(0,-2);if(!v.endsWith('er'))continue;const e=r.endsWith('g')?r+'e':r;[v,r+'e',r+'es',e+'ons',r+'ez',r+'ent',r+'ee',r+'ees',e+'ait',e+'ais'].forEach(x=>add(x,v))}
 for(const l of AUTRES){const f=l.split(' ');f.forEach(x=>add(x,f[0]))}
 for(const x of NOMS)add(x,x);
 const L=ici(()=>WahLangue,'./langue.js');if(L)for(const id in L.V){const v=L.V[id].fr,inf=nu(v.inf).split(' ').pop();for(const x of [v.inf,...(v.pr||[]),v.pp].filter(Boolean))for(const y of nu(x).replace(/[^a-z ]/g,' ').split(' '))if(!VIDE.test(y))add(y,inf)}
 const phr=t=>{for(const y of nu(t).replace(/\(.*?\)/g,' ').replace(/[^a-z]/g,' ').split(/\s+/))if(y.length>3&&!m.has(y))add(y,racine(y))};
 for(const t of ici(()=>THEMES,'./themes.js')||[])for(const x of t.mots){phr(x[2]);phr(x[5])}
 for(const u of cours())for(const l of u.l){l.w.forEach(w=>phr(w[2]));l.s.forEach(s=>phr(s[2]))}
 return m};
const famille=x=>(F??=verbesFr()).get(x);
// Deux vrais mots français différents ? Inconnu d'un côté : on ne sait pas, donc non
const autreMotFr=(a,b)=>{const A=famille(a),B=famille(b);if(!B||a==b)return false;if(A)for(const x of A)if(B.has(x))return false;return racine(a)!=racine(b)};
return{dz,memeSens,sensDe,racine,autreMotFr,famille}})();
if(typeof module!='undefined')module.exports=WahLexique;
