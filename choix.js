// Répondre sans parler ni écrire : la bonne phrase parmi d'autres qui lui ressemblent (testé dans tests/choix.test.mjs).
//
// Un choix évident n'apprend rien. Les mauvaises réponses partent donc de la bonne : on y change la personne, le temps, la négation
// ou un mot (hier/demain, mon frère/ton frère, gauche/droite). Quand c'est possible, deux changements sont croisés : la bonne, A, B, et
// A avec B. Aucune ne ressemble alors plus aux autres, et il faut vraiment lire. Le correcteur refuse chacune des mauvaises.
//   proposer(q) → [{dz, juste, dit}] mélangé, ou null s'il n'y a pas trois réponses solides
const WahChoix=(()=>{
const N=typeof module!='undefined'&&typeof require!='undefined',L=N?require('./langue.js'):WahLangue,C=N?require('./correction.js'):WahCorrection,X=N?require('./lexique.js'):WahLexique,Th=()=>N?require('./themes.js'):THEMES;
// Mots du même champ : [darija, français]. Uniquement des formes présentes dans le cours
const CHAMPS=[
 [['el-bare7','hier'],['el-youm','aujourd’hui'],['ghedwa','demain']],
 [['hna','ici'],['temma','là-bas']],
 [['bezzaf','beaucoup'],['chwiya','un peu']],
 [['win','où'],['winta','quand'],['chkoun','qui'],['3lach','pourquoi']],
 [['ch7al','combien'],['3lach','pourquoi'],['winta','quand']],
 [['chta','quoi'],['win','où'],['3lach','pourquoi']],
 [['ed-dar','la maison'],['es-souk','le marché'],['el-qahwa','le café'],['la gare','la gare'],['el-farmasi','la pharmacie']],
 [['lel-b7ar','à la mer'],['lel-blad','au pays'],['lel-baladiya','à la mairie']],
 [['el-jame3','la mosquée'],['el-7anout','l’épicerie'],['es-souk','le marché']],
 [['yemma','ma mère'],['khti','ma sœur'],['khalti','ma tante'],['7anna','ma grand-mère']],
 [['bouya','mon père'],['khouya','mon frère'],['3ammi','mon oncle'],['djeddi','mon grand-père']],
 [['latay','thé'],['qahwa','café']],
 [['bla sokkor','sans sucre'],['b es-sokkor','avec du sucre'],['b el-7lib','avec du lait']],
 [['noss kilo','un demi-kilo'],['zouj kilo','deux kilos'],['kilo','un kilo']],
 [['et-tomatich','les tomates'],['es-sardin','les sardines'],['el-khobz','le pain']],
 [['el-khobz','le pain'],['el-7out','le poisson'],['el-l7em','la viande'],['el-khodra','les légumes']],
 [['et-t3am','le couscous'],['el-7out','le poisson'],['ed-djadj','le poulet']],
 [['ghalya','chère'],['griba','proche'],['b3ida','loin']],[['ghali','cher'],['batel','gratuit']],
 [['kbir','grand'],['sghir','petit']],[['3ayyan','fatigué'],['ji3an','affamé'],['khayef','inquiet, qui a peur']],
 [['l-yemna','droite'],['l-yesra','gauche']],
 [['mazal','pas encore'],['saye','ça y est']],
 [['wah','oui'],['la','non']],
 [['sa77it','merci'],['beslama','au revoir'],['merhba','bienvenue']],[['sa77iti','merci (à une femme)'],['beslama','au revoir'],['merhba','bienvenue']],
 [['sa7a','d’accord'],['la','non'],['mazal','pas encore']],[['inchallah','si Dieu veut'],['el-7amdoullah','Dieu merci']],
 [['chbe3t','je suis rassasié'],['3yit','je suis fatigué'],['fre7t','j’ai été content']],[['chritah','je l’ai acheté'],['cheftah','je l’ai vu']],
 [['rabbi ychafik','que Dieu te guérisse'],['rabbi ykhellik','que Dieu te garde'],['allah ybarek','bravo, qu’Il bénisse']],
 [['fransa','France'],['mosta','Mosta'],['tigditt','Tigditt']],
 [['m3a','avec'],['bla','sans']]];
const PERS=['je','tu','tu','il','elle','nous','vous','ils'],nu=s=>s.toLowerCase().replace(/[?!.,;:…]/g,'').trim();
// Passer de « tu » homme à « tu » femme ne se voit pas dans le français : on ne le propose pas
const memeTu=(a,b)=>a!=b&&[1,2].includes(a)&&[1,2].includes(b);
// « djit » veut dire « je suis venu » et « tu es venu » : la forme au féminin serait alors juste une fois sur deux
const ambigu=(l,p)=>[1,2].includes(p)&&l.some(x=>memeTu(x.table?x.i:x.p,p));
// Verbes trop proches par le sens pour s'opposer
const PROCHES=[['ra7','mcha'],['hder','gal'],['dja','rje3','wsol'],['chaf','tferrej'],['dar','khdem']];
// « dar » est ici la maison, pas « il a fait »
const PASVERBE=/^(dar|la|ki)$/,ARTICLE=/^(el|ed|es|et|er|en|ech|ej|ez)-/;
let index=null,noms=null;
const formes=()=>{if(index)return index;index=new Map();const met=(dz,x)=>{const k=nu(dz);if(!index.has(k))index.set(k,[]);index.get(k).push(x)};
 for(const n in L.TABLES)L.TABLES[n].forEach((r,i,T)=>{for(const d of r.dz)met(d,{table:n,i,fr:r.fr,T})});
 for(const v in L.V)for(const t of['past','pres',...(L.V[v].imp?['imp','impneg']:[])])for(const p of/^imp/.test(t)?[1,2,6]:[0,1,2,3,4,5,6,7])for(const neg of/^imp/.test(t)?[0]:[0,1]){let f;try{f=L.phrase({v,t,p,neg,c:99})}catch(e){continue}for(const d of f.dz)if(!PASVERBE.test(nu(d)))met(d,{v,t,p,neg,fr:f.fr})}
 CHAMPS.forEach((c,k)=>c.forEach(([d,fr])=>met(d,{champ:k,fr})));
 // À défaut, un nom du même thème : la cuisine pour la chambre
 noms=Th().map(t=>t.mots.filter(m=>ARTICLE.test(m[0])).map(m=>[m[0],m[2]]));noms.forEach((l,k)=>l.forEach(([d,fr])=>met(d,{theme:k,fr})));return index};
const bas=s=>s[0].toLowerCase()+s.slice(1);
// Ce qu'on peut mettre à la place d'un mot : [{dz, fr}], du plus trompeur au moins trompeur
const remplace=(mot,l)=>{const O=[],vus=new Set(l.map(x=>nu(x.dz||'')).concat(nu(mot))),frs=new Set(l.map(x=>x.fr)),plus=(dz,fr,poids,code='mot')=>{const k=nu(dz);if(vus.has(k)||frs.has(fr)||(formes().get(k)||[]).some(y=>frs.has(y.fr)))return;vus.add(k);O.push({dz,fr,code,p:C.ecart(mot,dz)+poids})};
 for(const x of l){
  if(x.table)x.T.forEach((r,i)=>{if(i!=x.i&&i!=2&&!ambigu(l,i))plus(r.dz[0],r.fr,0,'personne')});
  if(x.v){const ordre=/^imp/.test(x.t);for(const p of ordre?[1,6]:[0,1,2,3,4,5,6,7])if(p!=x.p&&p!=2&&!ambigu(l,p)){const f=L.phrase({...x,p,c:99});plus(f.dz[0],bas(f.fr),0,'personne')}
   if(x.v!='bgha'&&!ordre){const f=L.phrase({...x,t:x.t=='past'?'pres':'past',c:99});plus(f.dz[0],bas(f.fr),.2,'temps')}
   for(const v in L.V)if(v!=x.v&&(!ordre||L.V[v].imp)&&!PROCHES.some(q=>q.includes(v)&&q.includes(x.v))){const f=L.phrase({...x,v,c:99});if(C.ecart(mot,f.dz[0])<1.6)plus(f.dz[0],bas(f.fr),.3)}}
  if(x.champ!=null)for(const[d,fr]of CHAMPS[x.champ])plus(d,fr,.4);
  if(x.theme!=null&&!l.some(y=>y.champ!=null))for(const[d,fr]of noms[x.theme])plus(d,fr,.8)}
 return O.sort((a,b)=>a.p-b.p)};
// Les endroits de la phrase où un échange est possible, sans qu'ils se chevauchent
const places=s=>{const m=s.split(' '),P=[];for(let i=0;i<m.length;)for(let n=Math.min(3,m.length-i);;n--){if(!n){i++;break}const t=m.slice(i,i+n).join(' '),l=formes().get(nu(t));if(l){const ici=' '+[...m.slice(0,i),'/',...m.slice(i+n)].map(nu).join(' ')+' ',r=remplace(nu(t),l).filter(x=>!ici.includes(' '+nu(x.dz)+' '));if(r.length){P.push({i,n,mot:nu(t),r});i+=n;break}}}return P};
const pose=(s,ch)=>{const m=s.split(' ');for(const{i,n,dz}of[...ch].sort((a,b)=>b.i-a.i)){const fin=(m[i+n-1].match(/[?!.,;:…]+$/)||[''])[0];m.splice(i,n,(i==0&&s[0]!=s[0].toLowerCase()?dz[0].toUpperCase()+dz.slice(1):dz)+fin)}return m.join(' ')};
const melange=(l,h)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(h()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const dire=l=>l.map(x=>`« ${x.dz} » : ${x.fr}`).join(' ; ')+'.';
// Phrase composée par le moteur : la personne d'un côté, le temps ou la négation de l'autre
const moteur=(q,h)=>{const o=q.o,f=L.phrase(o);if(!f.dz.includes(q.ok[0]))return[];const me=f.o.p,ordre=['imp','impneg'].includes(o.t),av=q.ok[0].split(' '),
  // Sujet ou « hier » écrits devant : on les garde, seul le verbe change
  nue=x=>L.phrase({...o,s:null,q:null,p:me,...x}),base=nue({}).dz.find(d=>q.ok[0].toLowerCase().endsWith(d.toLowerCase())),pre=base?q.ok[0].slice(0,q.ok[0].length-base.length):'';if(!base)return[];
  const fait=x=>{const y=nue(x),d=y.dz[0];return{code:x.p!=null?'personne':x.t&&!ordre?'temps':'negation',dz:pre?pre+d[0].toLowerCase()+d.slice(1):d,dit:`« ${d} » : ${bas(y.fr+(y.a||''))}.`}};
  const gens=(ordre?[1,2,6]:[0,1,2,3,4,5,6,7]).filter(p=>p!=me&&(ordre||!memeTu(p,me))).map(p=>({p,e:C.ecart(base,nue({p}).dz[0])+h()*.5})).sort((a,b)=>a.e-b.e).map(x=>x.p),p=gens[0];
  const temps=o.t=='past'?'pres':o.t=='pres'?'past':'',autre=ordre?{t:o.t=='imp'?'impneg':'imp'}:temps&&o.q==null&&o.v!='bgha'&&h()<.6?{t:temps}:{neg:o.neg?0:1};
  return[[fait({p}),fait(autre),fait({p,...autre})],gens.slice(0,3).map(p=>fait({p}))]};
// Un mot seul : les mots du cours qui sonnent le plus près, avec un autre sens
const voisinsDeMot=(s,h)=>{const a=ARTICLE.test(s),moi=X.dz().filter(x=>nu(x.dz)==nu(s)).flatMap(x=>x.sens);return X.dz().filter(x=>x.dz.length>2&&ARTICLE.test(x.dz)==a&&nu(x.dz)!=nu(s)&&!X.memeSens(moi,x.sens)).map(x=>({dz:x.dz,dit:`« ${x.dz} » : ${x.fr}.`,e:C.ecart(s,x.dz)/Math.max(3,(s.length+x.dz.length)/2)+h()*.08})).sort((a,b)=>a.e-b.e).slice(0,8)};
// faux : mauvaises réponses déjà connues (l'autre quantité, l'autre côté de la rue), à prendre d'abord
const proposer=(q,{hasard=Math.random,autres=[],faux=[],n=4}={})=>{const s=q.ok[0],bons=[...q.ok,...q.aussi||[],...q.famille||[]],G=[];
 // Une mauvaise réponse doit être vraiment fausse : le correcteur la refuse, et elle diffère des autres
 const solide=l=>{const O=[];for(const x of l)if(x?.dz&&!C.darija(x.dz,{...q,ok:bons,ar:''}).juste&&!O.some(y=>nu(y.dz)==nu(x.dz)))O.push(x);return O};
 // Dans une consigne contextualisée, reprendre les erreurs expliquées du cours.
 // Un seul choix par piège : ses variantes sont des orthographes, pas d'autres erreurs.
 const precis=[];
 if(q.lu?.cue)for(const v of q.voisins||[]){
  if(v?.code!=='precis'||typeof v.dit!=='string'||v.dit.trim().length<=8||!Array.isArray(v.dz))continue;
  const candidats=solide(v.dz.filter(dz=>typeof dz==='string'&&dz.trim()).map(dz=>({dz,dit:v.dit,code:v.code})));
  const x=candidats.find(x=>!precis.some(y=>nu(y.dz)===nu(x.dz)));
  if(x)precis.push(x);
 }
 // Pour l'article/préposition, seuls les contrastes enseignés sont utiles.
 if(q.lecon==='article'&&q.lu?.cue){
  const fin=precis.slice(0,Math.max(0,n-1));
  if(fin.length<2)return null;
  return melange([{dz:s,juste:true,dit:'',code:''},...fin.map(x=>({dz:x.dz,juste:false,dit:x.dit,code:x.code}))],hasard);
 }
 if(faux.length)G.push(faux);
 if(q.o?.v)G.push(...moteur(q,hasard));
 const P=places(s),un=(p,k=0)=>({...p,...p.r[Math.min(k,p.r.length-1)]}),deux=[];
 for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)deux.push([P[a],P[b]]);
 for(const[a,b]of melange(deux,hasard)){const x=un(a,Math.floor(hasard()*2)),y=un(b,Math.floor(hasard()*2));G.push([[x],[y],[x,y]].map(l=>({dz:pose(s,l),dit:dire(l),code:l[0].code})))}
 for(const p of melange(P,hasard))G.push(p.r.slice(0,3).map((r,k)=>({dz:pose(s,[un(p,k)]),dit:dire([un(p,k)]),code:r.code})));
 let choisi=[];for(const g of G){const l=solide(g);if(l.length>=n-1){choisi=l.slice(0,n-1);break}if(l.length>choisi.length)choisi=l}
 // On complète : autres échanges, formes voisines, puis phrases du même genre, les plus proches d'abord
 if(choisi.length<n-1)choisi=solide([...choisi,...G.flat(),...melange(q.voisins||[],hasard).flatMap(v=>v.dz.slice(0,1).map(dz=>({dz,dit:v.dit,code:v.code}))),...(s.includes(' ')?[]:voisinsDeMot(s,hasard)),...[...autres].filter(x=>x[0]&&nu(x[0])!=nu(s)).map(x=>({dz:x[0],dit:`« ${x[0]} » : ${x[2]||x[1]}.`,e:C.ecart(s,x[0])/Math.max(4,s.length)})).filter(x=>x.e<.3).sort((a,b)=>a.e-b.e)]).slice(0,n-1);
 // Les erreurs contextuelles priment sur les substitutions génériques, même si un groupe générique est complet.
 if(precis.length)choisi=solide([...faux,...precis,...choisi]).slice(0,Math.max(0,n-1));
 return choisi.length<2?null:melange([{dz:s,juste:true,dit:'',code:''},...choisi.map(x=>({dz:x.dz,juste:false,dit:x.dit,code:x.code||'mot'}))],hasard)};
return{proposer,CHAMPS,places,remplace}})();
if(typeof module!='undefined')module.exports=WahChoix;
