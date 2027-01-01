// Moteur de difficulté adaptative : fonctions pures, testées dans tests/adaptation.test.mjs. Intégration : docs/adaptation.md.
//
// Il ne touche ni à l'écran, ni au réseau, ni aux sauvegardes. Il lit la progression (S.w) sans la modifier, et rend des questions au
// format d'exercices.js, avec en plus : l'aide à montrer, la raison du choix, et ce qu'il faut noter après la réponse.
//
//   profil(w, auj, {niveau})   où en est la personne, pour cinq compétences indépendantes
//   ouvrir({w, auj, niveau, plan, …}) → {prochaine(), repondre(q, z, x), …}   une séance qui s'ajuste à chaque réponse
//   composer({…})              la même séance sous forme de liste, si l'on ne peut pas s'ajuster en route
//   expliquer(q, z), nouvelleTentative(q, z)   l'erreur nommée, puis la même règle dans une autre phrase
//   pourPlanning(w, auj, …)    ce que le planning de la semaine peut placer ; lirePlan, lirePositionnement : ce qu'on reçoit d'eux
const WahAdaptation=(()=>{
const N=typeof module!='undefined'&&typeof require!='undefined',E=N?require('./exercices.js'):WahExercices,L=N?require('./langue.js'):WahLangue,C=N?require('./correction.js'):WahCorrection,K=N?require('./suivi.js'):WahSuivi,X=N?require('./choix.js'):WahChoix;
const COMPETENCES={conjugaison:'Conjugaison',grammaire:'Grammaire',vocabulaire:'Vocabulaire',comprehension:'Compréhension',expression:'Expression'},IDS=Object.keys(COMPETENCES);
const DE={C:'conjugaison',G:'grammaire',V:'vocabulaire'},TYPE={conjugaison:'C',grammaire:'G',vocabulaire:'V'};
// Six marches, de la reconnaissance à la production libre
const MARCHES=['Découvrir','Reconnaître','Assembler','Compléter, transformer','Produire','Produire librement'];
const entre=(x,a,b)=>Math.min(b,Math.max(a,x)),ecartJ=(a,b)=>Math.round((Date.parse(b+'T12:00Z')-Date.parse(a+'T12:00Z'))/864e5),rond=x=>Math.round(x*10)/10;

// ---- Ce qu'il faut savoir avant une leçon. Si une règle bloque, on redescend ici
const AVANT={ra:['pers'],accord:['ra'],poss:['pers'],'pr-reg':['pers'],'pr-creux':['pr-reg'],'pr-fin':['pr-reg'],'pr-part':['pr-reg'],nie:['pr-reg'],encours:['ra','pr-reg'],question:['pr-reg'],
 'pa-reg':['pr-reg'],'pa-creux':['pa-reg'],'pa-fin':['pa-reg'],'pa-long':['pa-reg'],pasencore:['nie','pa-reg'],impf:['pa-reg','pr-reg'],raconter:['pa-reg'],fut:['pr-reg'],ordre:['pr-reg'],interdit:['ordre','nie'],vouloir:['pr-reg'],
 avoir:['poss'],nta3:['poss'],objet:['pa-reg','poss'],datif:['objet'],prep:['poss'],lli:['pa-reg'],comparer:['accord'],relier:['nie'],pluriel:['article'],participe:['accord']};
// La leçon qui enseigne la règle derrière chaque nature d'erreur
const PORTE={personne:'pr-reg',temps:'pa-reg',negation:'nie',genre:'accord',article:'article',ordre:'question',precis:null,mot:null,forme:null,manque:null,sens:null,ailleurs:null};

// ---- Lire le journal
// Les anciens échecs n'ont pas de sorte ; les nouveaux la conservent. La confusion est reliée par son heure.
const LIT=/^([0-9a-z]+)(?:\.[0-9a-z]*)?([+^~*-])(.*)$/;
const journal=w=>{const fautes=new Map(),J=[];
 for(const k in w)if(k[0]=='!')for(const x of w[k]?.e||[]){const m=x.match(/^([0-9a-z]+)(?:\.[0-9a-z]*)?([+-])(.*)$/);if(!m||m[2]!='+')continue;const t=parseInt(m[1],36);if(!fautes.has(t))fautes.set(t,[]);fautes.get(t).push({code:k.slice(1),detail:m[3]})}
 for(const k in w)if(k[0]=='#'&&w[k]?.e)for(const jour in w[k].e)for(const x of w[k].e[jour]){const m=x.match(LIT);if(!m)continue;const t=parseInt(m[1],36),r=m[2];J.push({t,jour,id:k.slice(1),r,genre:m[3]||'',juste:'+^*'.includes(r),presque:r=='~',oral:r=='^'||m[3]=='oral',bilan:r=='*',fautes:'+^*'.includes(r)?[]:fautes.get(t)||[]})}
 // Deux échecs à la même milliseconde : impossible de savoir à qui est l'erreur. Elle reste comptée dans les confusions, mais n'accuse aucune leçon
 const rates={};for(const a of J)if(!a.juste)rates[a.t]=(rates[a.t]||0)+1;for(const a of J)if(rates[a.t]>1)a.fautes=[];
 return J.sort((a,b)=>a.jour<b.jour?-1:a.jour>b.jour?1:a.t-b.t)};

// ---- Estimer un niveau, de 0 à 5, réponse après réponse
// Une réussite attendue ne prouve presque rien ; réussir plus difficile que son niveau le fait monter. Chaque sorte d'exercice a sa difficulté
// et son PLAFOND : reconnaître, assembler ou se juger soi-même ne mène jamais au niveau de celui qui produit seul.
const DUR={choix:.8,ecoute:1,tuiles:1.5,mot:1.5,conj:2,trou:2,sens:2,sujet:2.5,nie:2.5,oral:3,temps:3,dictee:3,corrige:3,trad:3.5,construis:4,conversation:4,situation:4,enchaine:4.5};
const PLAFOND={choix:2,ecoute:2,sens:2,tuiles:2.5,mot:3,conj:3.5,trou:3.5,oral:3,sujet:4,nie:4,temps:4,dictee:4};
// À quoi sert une réponse : [compétence, poids, plafond]
const PROUVE={choix:[['contenu',1,2],['comprehension',.5,3]],ecoute:[['comprehension',1,4.5],['contenu',.3,2]],sens:[['comprehension',1,5],['contenu',.3,2]],dictee:[['comprehension',.7,5],['contenu',.5]],tuiles:[['contenu',1],['expression',.2,1.5]],oral:[['expression',.5,3],['contenu',.4,3]],
 trad:[['contenu',1],['expression',1]],construis:[['contenu',1],['expression',1]],conversation:[['contenu',.7],['expression',1]],situation:[['contenu',.7],['expression',1],['comprehension',.5]],enchaine:[['contenu',1],['expression',1]],corrige:[['contenu',1],['expression',.5]]},GUIDE=[['contenu',1],['expression',.3,2.5]];
const chance=(th,d,hasard=0)=>hasard+(1-hasard)/(1+Math.exp(-1.2*(th-d)));
const bouge=(x,y,d,poids,plafond=5,hasard=0)=>{const pas=poids*(.35+.75/(1+x.n/6)),n=x.th+pas*(y-chance(x.th,d,hasard));x.n+=poids;x.th=entre(n>x.th?Math.max(x.th,Math.min(n,plafond)):n,0,5)};
// Pour une compétence, une phrase d'une étape avancée est plus difficile qu'une phrase du début
const compte=(P,type,lec,a,e=1)=>{const y=a.juste?1:a.presque?.5:0,g=a.genre,bon=y==1;
 // Ancien échec sans sorte : ne pas inventer une épreuve d'expression. Un contresens reste une indication de compréhension.
 const cible=g?PROUVE[g]||GUIDE:!bon&&a.fautes.some(f=>f.code=='sens')?[['comprehension',1]]:bon?[['contenu',1],['expression',.4]]:[['contenu',1]];
 for(const[c,poids,plaf]of cible)for(const x of c=='contenu'?[P[DE[type]],lec]:[P[c]])if(x)bouge(x,y,g?(DUR[g]??2.5)+(x==lec?0:(e-1)*.25):x.th,a.oral&&g!='oral'?poids*.5:poids,Math.min(plaf??PLAFOND[g]??5,a.oral?3:5),g=='choix'?.25:0);
 // Un bilan réussi d'emblée vaut une production
 if(a.bilan&&lec)lec.th=Math.max(3,lec.th)};
// Ce qu'on retient après une pause dépend du chemin déjà fait : une leçon revue cinq fois tient des mois, une leçon vue une fois quelques jours
const reste=(b,jours)=>jours<=1?1:Math.exp(-(jours-1)/(2.5*Math.max(1.5,K.PAS[entre(b,0,5)])));

// ---- Positionnement et planning : ce qu'on accepte de recevoir. Tout ce qui est absent ou bizarre est ignoré, jamais bloquant
const nombre=x=>typeof x=='number'&&isFinite(x)?entre(x,0,5):null;
// Le bilan du test de niveau (positionnement.js, version 1) : quatre repères, de 0 à 3, par domaine. Une leçon ratée pendant le test n'est pas supposée connue
const REPERE=[.5,1.5,2.8,4],lireBilan=x=>{const c={},l={};for(const d of x.domaines){if(!d||typeof d!='object')continue;const i=d.id=='ecoute'?'comprehension':d.id;if(IDS.includes(i)&&Number.isInteger(d.niveau)&&REPERE[d.niveau]!=null)c[i]=REPERE[d.niveau];for(const e of Array.isArray(d.erreurs)?d.erreurs:[])if(e&&E.PAR[e.lecon])l[e.lecon]=.8}return{competences:c,lecons:l,date:x.date,horodatage:x.horodatage}};
const lirePositionnement=x=>{if(!x||typeof x!='object')return null;if(Array.isArray(x.domaines))x=lireBilan(x);const c={},l={};for(const i of IDS){const n=nombre(x.competences?.[i]);if(n!=null)c[i]=n}for(const i in x.lecons||{}){const n=nombre(x.lecons[i]);if(E.PAR[i]&&n!=null)l[i]=n}return Object.keys(c).length||Object.keys(l).length?{competences:c,lecons:l,date:/^\d{4}-\d\d-\d\d$/.test(x.date||'')&&Number.isFinite(Date.parse(x.date))&&new Date(Date.parse(x.date)).toISOString().slice(0,10)===x.date?x.date:'',horodatage:Number.isSafeInteger(x.horodatage)&&x.horodatage>=0?x.horodatage:null}:null};
const lirePlan=(x,auj)=>{if(!x||typeof x!='object')return null;const de=d=>d?.date||d?.jour,j=Array.isArray(x)?x.find(d=>de(d)==auj):Array.isArray(x.jours)?x.jours.find(d=>de(d)==auj):x.jours?x.jours[auj]:de(x)&&de(x)!=auj?null:x;if(!j||typeof j!='object')return null;
 // Le planning de la semaine donne des activités {id, type:'revision'|'nouvelle', minutes} ; la forme {lecons, revisions} reste acceptée
 const act=(Array.isArray(j.activites)?j.activites:[]).filter(a=>a&&typeof a=='object'),avec=(l,f)=>[...(Array.isArray(l)?l:[]),...act.filter(f).map(a=>a.id)];
 const m=typeof j.minutes=='number'&&j.minutes>0?j.minutes:null,ids=l=>[...new Set(l)].filter(i=>E.PAR[i]);return{minutes:m,taille:m?entre(Math.round(m*1.2),4,24):null,focus:(Array.isArray(j.focus)?j.focus:[j.focus]).filter(i=>IDS.includes(i)),lecons:ids(avec(j.lecons,a=>a.type!='revision')),revisions:ids(avec(j.revisions,a=>a.type=='revision')),repos:!!j.repos}};

// ---- Le profil : tout est recalculé depuis le journal, rien n'est stocké en plus
const profil=(w,auj,{niveau}={})=>{const N0=lirePositionnement(niveau),J=journal(w||{}),P={},lec={},vu={};
 for(const i of IDS)P[i]={th:N0?.competences[i]??0,n:0,avant:N0?.competences[i]??null};
 const essais={};
 // Le dernier test est une nouvelle estimation, pas un niveau initial à faire traverser de nouveau à tout l'historique.
 // Le journal des leçons et celui des domaines non évalués restent intacts. Sans heure fiable, garder les réponses du même jour.
 const date=N0?.date&&N0.date<=auj?N0.date:'',heure=N0?.horodatage,avant=a=>!!date&&(a.jour<date||a.jour==date&&heure!=null&&a.t<heure);
 const avantP=Object.fromEntries(IDS.filter(i=>N0?.competences[i]==null).map(i=>[i,P[i]]));
 for(const a of J){const conv=E.conversations.find(c=>c.id==a.id),l=E.PAR[a.id],p=avant(a)?avantP:P;vu[a.id]=a.jour;if(conv){compte(p,'',null,{...a,genre:a.genre||(a.juste?'conversation':'')});continue}if(!l)continue;(lec[a.id]??={th:avant(a)?0:Math.min(3,N0?.lecons[a.id]??0),n:0});compte(p,l.type,lec[a.id],a,l.e);(essais[a.id]??=[]).push(a)}
 // Leçons travaillées avant le journal daté
 for(const l of E.LECONS){const x=w?.['#'+l.id];if(x?.n&&!lec[l.id]){lec[l.id]={th:x.b||0,n:x.n};vu[l.id]=x.d&&x.d<auj?x.d:auj}}
 const jours=Object.values(vu).sort(),dernier=jours.at(-1)||'',ecart=dernier?Math.max(0,ecartJ(dernier,auj)):0,LE={};
 for(const l of E.LECONS){const x=lec[l.id],s=w?.['#'+l.id],b=s?.b||0;
  if(x){const j=vu[l.id]?Math.max(0,ecartJ(vu[l.id],auj)):0,r=reste(b,j),th=Math.min(x.th,b+2);LE[l.id]={th:th*(.5+.5*r),haut:th,n:x.n,b,jours:j,reste:r,du:!!s?.d&&s.d<=auj,preuve:1}}
  // Jamais travaillée : le positionnement laisse supposer, sans jamais dépasser 3. Une supposition se vérifie, elle ne vaut pas une preuve
  else{const p=N0?.lecons[l.id]??(N0?.competences[DE[l.type]]!=null?N0.competences[DE[l.type]]-l.e:0);LE[l.id]={th:entre(p,0,3),haut:entre(p,0,3),n:0,b:0,jours:0,reste:1,du:false,preuve:0}}}
 // La reprise dure : tant que la personne n'a pas retravaillé trois jours depuis la coupure, on réveille avant d'ajouter.
 // Et ce qu'elle a réussi ou raté depuis renseigne sur tout le reste, pas seulement sur les leçons déjà revues
 const actifs=[...new Set(J.map(a=>a.jour))].sort();let coupure='';actifs.forEach((d,i)=>{if(i&&ecartJ(actifs[i-1],d)>=14&&J.filter(a=>a.jour<d).length>=10)coupure=d});if(J.length>=10&&ecart>=14)coupure=auj;
 const depuis=coupure?J.filter(a=>a.jour>=coupure):[],revenus=coupure?actifs.filter(d=>d>=coupure).length:0,reprise=!!coupure&&revenus<3;
 if(reprise&&depuis.length>=5){const f=entre(depuis.filter(a=>a.juste).length/depuis.length/.7,.5,1.15);for(const l of E.LECONS){const x=LE[l.id];if(x.preuve&&vu[l.id]<coupure)x.th=Math.min(x.haut,x.th*f)}}
 // Après une pause, le niveau de chaque compétence baisse comme ce qui la compose
 const travail=Object.values(LE).filter(x=>x.preuve),perte=travail.length?travail.reduce((s,x)=>s+x.reste,0)/travail.length:1,c={};
 for(const i of IDS){const x=P[i],r=reprise&&!(x.avant!=null&&date>=coupure)?.6+.4*perte:1;c[i]={niveau:rond(x.th*r),avant:rond(x.th),preuves:Math.round(x.n),confiance:x.n>=12?'bonne':x.n>=4?'moyenne':x.avant!=null?'supposée':'aucune'}}
 // Qui sait le dire le comprend : sans preuve directe, on ne le renvoie pas écouter ce qu'il produit déjà
 if(c.comprehension.preuves<6)c.comprehension.niveau=Math.max(c.comprehension.niveau,rond(c.expression.niveau-1));
 const p={competences:c,lecons:LE,ecart,dernier,essais:J.length,reprise,confusions:confusions(w||{},J),blocages:[]};
 p.blocages=blocages(p,essais,auj);p.traits=traits(p,N0);return p};
const PRENOMS=['je','tu, à un homme','tu, à une femme','il','elle','nous','vous','ils'];
// « ils pour nous » : écrit « ils », il fallait « nous »
const paire=d=>{const[a,b]=String(d||'').split(' pour '),i=PRENOMS.indexOf(a),j=PRENOMS.indexOf(b);return i>=0&&j>=0?{ecrit:i,voulu:j}:null};
const confusions=(w,J)=>Object.keys(w).filter(k=>k[0]=='!'&&w[k]?.n>=1.5).map(k=>{const code=k.slice(1),l={};for(const a of J)for(const f of a.fautes)if(f.code==code)l[a.id]=(l[a.id]||0)+1;return{code,nom:K.NOMS[code]||code,n:rond(w[k].n),detail:Object.entries(w[k].c||{}).sort((a,b)=>b[1]-a[1])[0]?.[0]||'',lecons:Object.entries(l).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}}).sort((a,b)=>b.n-a.n);
// Règle non comprise : la même nature d'erreur au moins deux fois dans les derniers essais d'une leçon, ou une confusion installée.
// Un oubli isolé n'en est pas une, ni un mot manquant ou mal écrit : là, il faut de la pratique, pas une explication.
const REGLES=new Set(['personne','temps','negation','genre','article','ordre']);
// Une règle travaillée deux jours de suite se repose un jour : la mémoire a besoin de sommeil, et la personne d'autre chose
const repos=(d,auj)=>[1,2].every(k=>d.filter(a=>a.jour==K.jour(auj,-k)).length>=4);
const blocages=(p,essais,auj)=>{const B=[];
 for(const id in essais){if(repos(essais[id],auj))continue;const d=essais[id].slice(-6),n={};for(const a of d)for(const f of a.fautes)if(REGLES.has(f.code))(n[f.code]??=[]).push(f.detail);for(const c in n)if(n[c].length>=2&&n[c].length/d.length>=.34&&!d.slice(-2).every(a=>a.juste))B.push({lecon:id,code:c,detail:n[c].at(-1),n:n[c].length})}
 for(const c of p.confusions)if(c.n>=3&&REGLES.has(c.code)&&!B.some(b=>b.code==c.code)){const l=c.lecons.find(i=>E.PAR[i]&&!repos(essais[i]||[],auj))||PORTE[c.code];if(l&&!repos(essais[l]||[],auj))B.push({lecon:l,code:c.code,detail:c.detail,n:c.n})}
 return B.sort((a,b)=>b.n-a.n)};
const traits=(p,N0)=>{const c=p.competences,T=[],n=i=>c[i].niveau,moy=IDS.reduce((s,i)=>s+n(i),0)/5;if(!p.essais&&!N0||moy<1)T.push('débutant');if(p.reprise)T.push('reprise');if(n('comprehension')>=3&&n('comprehension')-n('expression')>=1.3)T.push('comprend mieux qu’il ne parle');if(moy>=1.2&&(n('conjugaison')+n('vocabulaire'))/2-n('grammaire')>=1)T.push('lacunes en grammaire');if(moy>=1.2&&(n('grammaire')+n('vocabulaire'))/2-n('conjugaison')>=1)T.push('lacunes en conjugaison');if(moy>=3.2&&!T.length)T.push('avancé');return T};

// ---- Fabriquer une question pour une leçon et une marche
const GENRES=[['choix'],['choix','sens','ecoute'],['tuiles','trou','mot'],['trou','conj','sujet','nie','temps','mot'],['trad','corrige','temps','dictee','sujet'],['trad','construis','corrige','enchaine','situation']],PALIER=[[0,3],[1,3,4],[1,3],[0,1,2],[2,3],[4,5]];
const net=s=>String(s||'').toLowerCase().replace(/[?!.,;:…]/g,'').trim(),mots=s=>String(s||'').replace(/[?!.,؟،]/g,'').split(' ').filter(Boolean);
const contient=(a,b)=>{const n=s=>C.sons(s||'').map(x=>x.t).join('');return n(b).length>3&&n(a).includes(n(b))};
// Une aide qui contient la réponse n'aide plus : on en retire les phrases qui la donnent
const donne=(t,q)=>[q.attendu,...q.ok].filter(Boolean).some(x=>contient(t,x)||net(x).length>3&&(' '+mots(net(t).replace(/[()«»'’]/g,' ')).join(' ')+' ').includes(' '+net(x)+' ')),expurge=(t,q)=>String(t||'').split(/(?<=[.!?])\s+/).filter(x=>!donne(x,q)).join(' ');
const outils=(hasard=Math.random)=>{const un=l=>l[Math.floor(hasard()*l.length)],mele=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(hasard()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 // Mots à assembler : les intrus viennent d'abord des confusions de la personne
 const tuiles=(q,perso=[])=>{const M=mots(q.ok[0]),bas=new Set(M.map(net)),I=[],V=mele(q.voisins||[]).sort((a,b)=>perso.includes(b.detail)-perso.includes(a.detail));for(const v of V)for(const d of v.dz)for(const m of mots(d))if(!bas.has(net(m))&&!I.some(x=>net(x)==net(m)))I.push(m);return M.length>1&&M.length<8&&I.length?mele([...M,...I.slice(0,M.length<4?3:2)]):null};
 // Choix : si la personne confond « nous » et « ils », c'est « ils » qu'elle trouvera en face, croisé avec la négation ou le temps
 const calcul=(q,perso)=>{const faux=[],o=q.o;if(o?.v&&o.s==null&&o.q==null&&!/^imp/.test(o.t)){const me=o.p,c=perso.map(paire).find(x=>x&&x.voulu==me&&x.ecrit!=me);if(c){const f=y=>{const z=L.phrase({...o,...y});return{dz:z.dz[0],dit:`« ${z.dz[0]} » : ${z.fr[0].toLowerCase()+z.fr.slice(1)}.`,code:y.p!=null?'personne':'negation'}};faux.push(f({p:c.ecrit}),f({neg:o.neg?0:1}),f({p:c.ecrit,neg:o.neg?0:1}))}}
  if(q.genre!='trou'){const l=X.proposer(q,{hasard,faux});return l&&propre(l)}
  // Un mot à trouver dans une phrase : même longueur, et pris parmi ce qui peut vraiment tenir à cette place. Un mot qui sonne pareil mais ne veut rien dire là se repère sans rien savoir
  const n=mots(q.ok[0]).length,tient=new Set([...X.places(q.ok[0]).flatMap(p=>p.r.map(x=>x.dz)),...(q.voisins||[]).flatMap(v=>v.dz)].map(net)),l=X.proposer(q,{hasard,faux,n:9});const pr=l&&propre(l);if(!pr)return null;const f=pr.filter(x=>!x.juste&&mots(x.dz).length==n&&tient.has(net(x.dz))).slice(0,3);return f.length<2?null:mele([l.find(x=>x.juste),...f])};
 // Deux mauvaises réponses qui veulent dire la même chose s'éliminent toutes seules
 const propre=l=>{const S=new Set(),f=l.filter(x=>{const k=net(x.dit.split(' : ').slice(1).join(' : '))||net(x.dz);return x.juste||!S.has(k)&&S.add(k)});return f.length<3?null:f};
 // Chercher de vrais sosies coûte cher (tout le lexique est comparé) : une fois par phrase et par séance suffit, même quand il n'y en a pas
 // budget(n) : au plus n recherches d'ici la prochaine question, pour que l'écran ne se fige jamais
 let reste=Infinity;const budget=n=>{reste=n},deja=new Map(),choix=(q,perso=[])=>{const k=[q.genre,q.ok[0],q.lu?.dz,perso[0]].join('|');if(!deja.has(k)){if(reste--<=0)return null;deja.set(k,calcul(q,perso))}const c=deja.get(k);return c&&[...c]};
 return{un,mele,tuiles,choix,budget}};
// Une phrase du moteur de langue, dans la forme attendue par la séance
const verbe=(o,genre,x={})=>{const f=L.phrase(o),q={o,sens:'dz',ok:f.dz,aussi:f.aussi||[],ar:f.ar,fr:L.traductions(o),voisins:E.voisinage(o),regle:E.pourquoi(o),modele:{dz:f.dz[0],ar:f.ar,fr:f.fr+f.a},mot:'='+o.v,doute:L.V[o.v].sur=='R'};return{...q,genre,h:'Dis-le en darija',lu:{fr:q.modele.fr},...x}};
const tpsV=id=>{const m=E.PAR[id]?.moteur;return m?{v:m.v.filter(v=>L.V[v]),t:m.t,neg:m.neg}:null};
// « Elle n'a pas acheté de pain, mais elle a acheté du poisson » : deux phrases du cours reliées par bessa7 (leçon « relier »)
const enchaine=(id,O)=>{const m=tpsV(id);if(!m)return null;const t=O.un(m.t.filter(t=>['pres','past','fut'].includes(t)));if(!t)return null;const v=O.un(m.v.filter(v=>v!='kan'&&L.V[v].co.filter(c=>c[1]).length>1));if(!v)return null;
 const ix=O.mele(L.V[v].co.map((c,i)=>c[1]?i:-1).filter(i=>i>=0)),p=O.un([0,3,4,5,6,7]),a={v,p,t,c:ix[0],neg:1,s:null,q:null},b={...a,c:ix[1],neg:0},A=L.phrase(a),B=L.phrase(b),lie=(x,y)=>x+', bessa7 '+y,V=[];
 // La même personne fausse des deux côtés, ou une seule des deux négations
 for(const q of[0,1,2,3,4,5,6,7])if(q!=p){const x=L.phrase({...a,p:q}),y=L.phrase({...b,p:q});if(!A.dz.includes(x.dz[0])&&!B.dz.includes(y.dz[0])){const w=E.voisinage(a).find(z=>z.code=='personne'&&z.dz.includes(x.dz[0]));if(w)V.push({dz:[lie(x.dz[0],y.dz[0]),lie(A.dz[0],y.dz[0]),lie(x.dz[0],B.dz[0])],ar:null,fr:null,code:'personne',dit:w.dit,detail:w.detail})}}
 const sans=L.phrase({...a,neg:0});V.push({dz:[lie(sans.dz[0],B.dz[0])],ar:null,fr:null,code:'negation',dit:'La première partie est négative : ma … ch.',detail:'négation oubliée'});
 const fb=B.fr+B.a,fr=(A.fr+A.a).replace(/[.!]$/,'')+', mais '+fb[0].toLowerCase()+fb.slice(1);return{o:a,sens:'dz',genre:'trad',sorte:'enchaine',h:'Dis-le en darija, en une seule phrase',lu:{fr},ok:A.dz.slice(0,2).flatMap(x=>B.dz.slice(0,2).map(y=>lie(x,y))),aussi:[],ar:A.ar+'، بصّح '+B.ar,fr:[fr],voisins:V,regle:'La première partie est niée avec ma … ch, bessa7 veut dire « mais », puis le verbe revient sans négation.',modele:{dz:lie(A.dz[0],B.dz[0]),ar:A.ar+'، بصّح '+B.ar,fr},mot:'='+v,lecon:id}};
// Une règle ancienne dans une vraie conversation : on te parle, et ta réponse a besoin de cette leçon
const situations=id=>E.conversations.flatMap(c=>c.tours.map((t,i)=>({c,t,i})).filter(x=>x.t[7]==id));
const situation=(id,O,vus=new Set())=>{const l=situations(id).filter(x=>!vus.has(net(x.t[4].split('|')[0])));if(!l.length)return null;const{c,t}=O.un(l),ok=t[4].split('|');return{sens:'dz',genre:'conversation',sorte:'situation',h:c.t,lu:{dz:t[0],ar:t[1],cue:t[3]},ok,ar:t[5],fr:[t[6]],voisins:[],regle:'',modele:{dz:ok[0],ar:t[5],fr:t[6]},lecon:id}};
// Une règle récente avec un verbe d'une leçon plus ancienne, ou l'inverse : la phrase n'a jamais été vue dans aucune des deux
const croise=(id,connues,O)=>{const m=tpsV(id);if(!m)return null;const t=O.un(m.t.filter(t=>!/^imp/.test(t)||t=='impf'));if(!t)return null;const autres=connues.map(tpsV).filter(Boolean).flatMap(x=>x.v).filter(v=>!m.v.includes(v)&&v!='kan'&&!(v=='bgha'&&t=='bgha')&&!(v=='qder'&&t=='qder'));if(!autres.length)return null;
 const v=O.un(autres),co=L.V[v].co,s=O.un([null,O.un(L.SUJETS.map((_,i)=>i))]),q=L.QUAND[t]?O.un([null,O.un(L.QUAND[t].map((_,i)=>i))]):null;return{...verbe({v,t,neg:q==null&&O.un([0,0,1]),s,p:s!=null?L.SUJETS[s][3]:O.un([0,1,2,3,4,5,6,7]),c:co.length?O.un(co.map((_,i)=>i)):0,q},'trad'),sorte:'croise',lecon:id}};

// L'aide baisse quand le niveau monte : règle et exemple, puis règle, puis indices à la demande, puis rien
const aideDe=(th,plus=0)=>entre((th<.8?4:th<1.6?3:th<2.8?2:th<4?1:0)+plus,0,4);
const soutien=(q,l,a)=>{if(a<3||!l)return null;const s={};const r=(l.regle||[]).find(r=>!donne(r,q));if(r)s.regle=r;if(a>3){const x=(l.ex||l.mots?.map(m=>[m[3],m[4],m[5]])||[]).find(x=>!donne(x[0],q)&&!contient(q.ok[0],x[0])&&net(x[0])!=net(q.modele.dz));if(x)s.exemple={dz:x[0],ar:x[1],fr:x[2]}}return Object.keys(s).length?s:null};
const estVue=(q,vus)=>vus.has(net(q.modele.dz))||vus.has(net(q.ok[0]));
const sorteDe=q=>q.forme=='choix'?'choix':q.forme=='tuiles'?'tuiles':q.sorte||q.genre;
// Une question pour cette leçon, à cette marche. genres : pour n'en garder que certains. accepte(q) : condition de plus
const question=(id,marche,{O=outils(),w={},audio,vus=new Set(),perso=[],genres,accepte=()=>true,aide}={})=>{const l=E.PAR[id];if(!l)return null;const m=entre(Math.round(marche),0,5);let essais=15;
 // Avec des réponses toutes faites, « remets les mots dans l'ordre » n'a plus de sens : on demande la phrase, simplement
 const nue=(q,f)=>q.genre=='construis'?{...q,h:'Dis-le en darija',lu:{fr:q.modele.fr}}:q.genre=='dictee'?{...q,h:f=='choix'?'Choisis ce que tu entends':'Assemble ce que tu entends'}:q,habille=(q,g)=>{if(!q)return null;if(g=='choix'){if(q.sens!='dz'||q.genre=='corrige'||essais--<=0)return null;const c=O.choix(q,perso);return c&&{...nue(q,'choix'),forme:'choix',choix:c}}if(g=='tuiles'){if(q.sens!='dz'||['trou','mot','conj'].includes(q.genre))return null;const t=O.tuiles(q,perso);return t&&{...nue(q,'tuiles'),forme:'tuiles',tuiles:t}}// Quelques leçons (être, l'accord, la possession) n'ont pas d'exercice de compréhension : on retourne la phrase, à lire au lieu d'écrire
  if(g=='sens'&&q.genre=='trad'&&q.sens=='dz'&&l.type=='G')return{...q,genre:'sens',sens:'fr',h:'Traduis en français',lu:{dz:q.modele.dz,ar:q.modele.ar},voisins:(q.voisins||[]).filter(v=>v.fr?.length)};
  return q.genre==g||q.sorte==g?q:null};
 // Tout début : des mots et des phrases de trois mots, pas davantage
 // On ne s'éloigne de la marche demandée que si elle n'existe pas dans cette leçon
 for(const k of[m,...(genres?[]:[m-1,m+1,m-2,m+2,m-3,m+3])].filter(k=>k>=0&&k<=5)){const G=genres||GENRES[k],simples=G.filter(g=>!['choix','tuiles','enchaine','situation'].includes(g));for(let i=0;i<(genres?90:60);i++){const g=O.un(G);
   // Une sorte ordinaire ? On prend celle que le générateur propose, si elle convient à la marche : certaines leçons n'en ont que deux ou trois
   const brut=g=='enchaine'?enchaine(id,O):g=='situation'?situation(id,O,vus):E.question(id,O.un(PALIER[k]),{w,audio:audio||(()=>false)}); // Déjà vue, ou à côté de la règle travaillée : inutile de lui chercher des réponses
   if(!brut||estVue(brut,vus)&&i<70||g!='sens'&&!accepte(brut))continue;const q=habille(brut,simples.includes(g)&&simples.includes(brut?.genre)?brut.genre:g);if(!q||estVue(q,vus)&&i<70||!accepte(q)||m<2&&k<2&&i<45&&marche<1.2&&mots(q.sens=='dz'?q.ok[0]:q.lu.dz).length>(l.type=='V'?2:3))continue;
   const th=marche,a=aide??aideDe(th);return{...q,marche:k,aides:entre(a,0,2),soutien:soutien(q,l,a)}}}
 return null};

// ---- Expliquer une erreur, puis la refaire autrement
const TRUCS={personne:o=>o?.t=='past'?'Au passé, la personne se lit à la fin du verbe : -t (je, tu), -na (nous), -tou (vous), -ou ou -aw (ils), rien pour « il ».':'Au présent, regarde les deux bouts : n- pour moi, n- … -ou pour nous, t- pour toi et elle, y- pour lui, y- … -ou pour eux.',temps:()=>'Le présent change au début du verbe, le passé change à la fin. Ghadi devant le verbe annonce le futur, kan la situation d’avant.',negation:()=>'La négation entoure le verbe : ma devant, -ch à la fin. L’un ne va pas sans l’autre.',
 genre:()=>'L’adjectif suit la personne : rien pour un homme, -a pour une femme, une autre forme pour plusieurs.',article:()=>'El- se fond dans la première lettre de beaucoup de mots : ed-dar, es-souk, ech-chems. Sans article, on parle d’une chose en général.',ordre:()=>'Dis d’abord qui, puis le verbe, puis le reste. Le mot de question se met devant.',manque:()=>'Compte les idées de la phrase française : chacune a son mot en darija.',ailleurs:()=>'Ce mot se comprend, mais le cours suit l’usage de l’Ouest algérien.',mot:()=>'Compare les deux mots, puis redis la phrase entière.',forme:()=>'La racine est bonne, c’est la forme qui change : compare lettre à lettre.',sens:()=>'Repère d’abord la personne et le temps, puis traduis.',precis:()=>''};
const voisinDe=(q,z)=>(q.voisins||[]).find(v=>v.dit&&v.dit==z?.dit);
const expliquer=(q,z)=>{if(!z||z.juste)return null;const code=z.code||'inconnu',v=voisinDe(q,z),o=q.o?.v?q.o:null,p=paire(v?.detail),l=E.PAR[PORTE[code]&&!E.PAR[q.lecon]?.moteur&&!['personne','genre'].includes(code)?PORTE[code]:q.lecon],x={code,nature:K.NOMS[code]||(code=='vide'?'Pas de réponse':'Réponse non reconnue'),constat:z.dit||'',regle:q.regle||'',truc:['personne','temps'].includes(code)&&!o?'':TRUCS[code]?.(o)||'',contraste:[],lecon:l?{id:l.id,titre:l.t}:null,modele:q.modele};
 // La forme écrite et la bonne, côte à côte, avec ce que chacune veut dire
 if(q.sens=='dz'&&o&&p){const nu=y=>{const f=L.phrase({...o,s:null,q:null,c:99,p:y});return{dz:f.dz[0],fr:f.fr}};x.contraste=[{...nu(p.ecrit),toi:true},nu(p.voulu)]}
 // « tefhem » vaut pour « tu » et pour « elle » : c'est alors la phrase entière qu'il faut montrer
 if(x.contraste.length&&net(x.contraste[0].dz)==net(x.contraste[1].dz))x.contraste=[];
 if(q.sens=='dz'&&!x.contraste.length&&v?.dz?.[0])x.contraste=[{dz:v.dz[0],fr:v.fr?.[0]||'',toi:true},{dz:q.ok[0],fr:q.modele.fr}];
 if(code=='vide'||code=='inconnu')x.constat=code=='vide'?'Pas grave. Lis le modèle, puis essaie avec une phrase plus simple.':z.dit;return x};
// La même règle, une autre phrase : jamais celle qu'on vient de corriger, sinon on recopie
const nouvelleTentative=(q,z,x={})=>{const O=x.O||outils(),code=z?.code,m=entre(x.marche??(q.marche??3)-1,1,4),vus=new Set([...(x.vus||[]),net(q.modele.dz),net(q.ok[0])]),o=q.o?.v?q.o:null,t=tpsV(q.lecon),fin=y=>y&&{...y,lecon:y.lecon||q.lecon,marche:y.marche??m,aides:y.aides??(aideDe(m)>1?2:1),soutien:y.soutien??null,vise:code||''};
 if(o&&t&&q.sens=='dz'&&['personne','temps','negation','forme'].includes(code)){// même personne, même temps, un autre verbe de la leçon
  const vs=O.mele(t.v.filter(v=>v!=o.v&&(!/^imp(neg)?$/.test(o.t)||L.V[v].imp))),p=o.s!=null?L.SUJETS[o.s][3]:o.p;
  for(const v of vs){const co=L.V[v].co,base={v,t:o.t,p,s:null,q:null,neg:code=='negation'?1:o.neg||0,c:co.length?O.un(co.map((_,i)=>i)):0};if(/^imp(neg)?$/.test(o.t))base.neg=0;
   const y=verbe(base,'trad');if(estVue(y,vus)||q.ok.some(d=>net(d)==net(y.ok[0])))continue;if(m<=2){const T=O.tuiles(y,x.perso);if(T)return fin({...y,forme:'tuiles',tuiles:T})}return fin(y)}}
 // Un mot oublié se retrouve lui-même, autrement : seul s'il manquait dans une phrase, dans une phrase s'il manquait seul
 if(E.PAR[q.lecon]?.type=='V'&&q.mot&&q.sens=='dz'){const y=question(q.lecon,m,{O,genres:[q.genre=='mot'?'trou':'mot'],accepte:y=>y.mot==q.mot&&y.genre!=q.genre});if(y){const c=m<=2&&q.forme!='choix'&&O.choix(y);return fin({...y,aides:Math.max(1,y.aides),...(c?{forme:'choix',choix:c}:{})})}}
 const veut=y=>!code||!['personne','temps','negation','genre','article','precis'].includes(code)||E.points(y).includes(code)||y.voisins?.some(v=>v.code==code);
 return fin(question(q.lecon,m,{...x,O,vus,accepte:y=>y.sens==q.sens&&veut(y)})||question(q.lecon,m,{...x,O,vus,accepte:veut})||question(q.lecon,m,{...x,O,vus}))};

// ---- Remédiation : pas plus d'exercices du même genre, un autre chemin
// 1 voir la différence, 2 transformer avec un appui, 3 produire seul une autre phrase, 4 vérifier plus tard, ailleurs et sans aide
const remede=(b,{O=outils(),w={},vus=new Set(),audio,connues=[]}={})=>{const id=b.lecon,m=tpsV(id),p=paire(b.detail),R=[],met=(q,etape,aides,s)=>{if(!q)return;vus.add(net(q.modele.dz));if(s){s={...s};for(const k of['regle','truc'])if(s[k]&&!(s[k]=expurge(s[k],q)))delete s[k];if(s.contraste?.some(x=>donne(x.dz,q)))delete s.contraste}R.push({...q,lecon:q.lecon||id,aides,soutien:s&&Object.keys(s).length?s:q.soutien??null,vise:b.code,etape,raison:'remediation'})};
 if(m&&['personne','negation','temps'].includes(b.code)){const vs=O.mele(m.v.filter(v=>v!='kan'||m.v.length<2)),t=O.un(m.t),ordre=/^imp(neg)?$/.test(t),pv=p?.voulu??O.un(ordre?[1,2,6]:[0,3,4,5,7]),pe=p?.ecrit??null,V=i=>vs[i%vs.length],c=v=>L.V[v].co.length?O.un(L.V[v].co.map((_,i)=>i)):0,f=(v,y)=>{const z=L.phrase({v,t,c:99,s:null,q:null,neg:0,...y});return{dz:z.dz[0],fr:z.fr}};
  const neg=!ordre&&(b.code=='negation'||!!(m.neg==1))?1:0,perso=[b.detail],s1={contraste:b.code=='personne'&&pe!=null?[f(V(0),{p:pe,neg}),f(V(0),{p:pv,neg})]:b.code=='negation'&&!ordre?[f(V(0),{p:pv}),f(V(0),{p:pv,neg:1})]:!ordre?[{...f(V(0),{p:pv,t:'pres'})},{...f(V(0),{p:pv,t:'past'})}]:[],truc:TRUCS[b.code]({t})};
  const q1=verbe({v:V(1),t,p:pv,neg,s:null,q:null,c:c(V(1))},'trad'),ch=O.choix(q1,perso);if(ch)met({...q1,forme:'choix',choix:ch,marche:1},1,1,s1);
  // Partir de la forme confondue pour aller vers la bonne
  const o2={v:V(2),t,neg,s:null,q:null,c:c(V(2))};if(b.code=='negation'&&!ordre){const a=L.phrase({...o2,p:pv,neg:0});met({...verbe({...o2,p:pv,neg:1},'nie'),h:'Mets cette phrase à la forme négative',lu:{dz:a.dz[0],ar:a.ar,fr:a.fr+a.a},marche:3},2,2,{truc:TRUCS.negation()})}
  else if(b.code=='personne'){const de=pe!=null&&L.phrase({...o2,p:pe}).dz[0]!=L.phrase({...o2,p:pv}).dz[0]?pe:(ordre?[1,2,6]:[0,3,5,7]).find(x=>x!=pv&&L.phrase({...o2,p:x}).dz[0]!=L.phrase({...o2,p:pv}).dz[0]),a=L.phrase({...o2,p:de});met({...verbe({...o2,p:pv},'sujet'),h:ordre?`Même phrase, mais ${['','à un homme','à une femme','','','','à plusieurs personnes'][pv]}`:`Même phrase, avec « ${L.PERS[pv]} »`,lu:{dz:a.dz[0],ar:a.ar,fr:a.fr+a.a},marche:3},2,2,{truc:TRUCS.personne({t})})}
  else met(question(id,3,{O,w,vus,genres:['temps','trou','conj']}),2,2,{truc:TRUCS.temps()});
  met({...verbe({v:V(3),t,p:pv,neg,s:null,q:null,c:c(V(3))},'trad'),marche:4},3,1);
  // Un verbe d'une autre leçon, à condition que la phrase demande bien la règle travaillée
  let x=null;for(let k=0;k<40&&!x;k++){const y=croise(id,connues,O);if(!y)break;if(!estVue(y,vus)&&(b.code=='negation'?y.o.neg==1:b.code=='personne'?y.o.p==pv:y.o.t==t))x=y}const v4=x||verbe({v:V(4),t,p:pv,neg,s:null,q:!ordre&&L.QUAND[t]&&!neg?0:null,c:c(V(4))},'trad');met({...v4,marche:5},4,0)}
 else{const vise=q=>E.points(q).includes(b.code)||q.voisins?.some(v=>v.code==b.code),libre=['precis','genre','article','personne','negation'].includes(b.code)?vise:()=>true,tr=['personne','temps'].includes(b.code)?'':TRUCS[b.code]?.()||''; // sans verbe à conjuguer, les terminaisons n'aident pas
  
  // Certains contrastes de l'article n'ont pas deux distracteurs légitimes.
  // Garder les étapes, avec une production guidée plutôt qu'un QCM artificiel.
  const article=id=='article'&&b.code=='article',accepte=article?q=>libre(q)&&!estVue(q,vus):libre;
  const cherche=(marche,genres)=>question(id,marche,{O,w,vus,genres,accepte});
  const secours=marche=>article?cherche(marche,['trad']):null;
  met(cherche(1,['choix'])||secours(1),1,2,{truc:tr,regle:(E.PAR[id].regle||[])[0]||''});
  met(cherche(2,['tuiles','trou'])||secours(2),2,2,{truc:tr});
  met(cherche(4,['trad','corrige','mot']),3,1);
  const v=situation(id,O,vus);met(v?{...v,marche:5}:cherche(5,['trad','construis','mot','trou']),4,0)}
 return R};

// ---- Composer : ce que la séance doit travailler, et pourquoi
const RAISONS={remediation:'une règle à éclaircir',reactivation:'à réveiller, dans une phrase nouvelle',verification:'à vérifier : supposé connu',nouveau:'une nouvelle leçon',progres:'la suite de ta leçon',besoin:'comprendre et s’exprimer avec ce qui est déjà su',defi:'plus exigeant',reprise:'pour te remettre dans le bain',tentative:'la même règle, une autre phrase',cible:'dans ton carnet d’erreurs'};
const BESOIN={comprehension:'pour mieux comprendre',expression:'pour t’exprimer avec ce que tu sais'};
const pret=(p,id)=>(AVANT[id]||[]).every(a=>p.lecons[a].th>=1.6||p.lecons[a].haut>=2);
const enCours=(p,type)=>{const l=E.LECONS.filter(l=>l.type==type),f=x=>p.lecons[x.id],cours=l.filter(x=>f(x).preuve&&f(x).haut<3).sort((a,b)=>f(b).jours-f(a).jours||f(b).haut-f(a).haut),neuf=l.filter(x=>!f(x).preuve&&f(x).th<2.5&&pret(p,x.id)).slice(0,2);
 // Trois leçons ouvertes au plus : la moins récente d'abord, pour qu'aucune ne soit oubliée. Une nouvelle s'ouvre quand les autres tiennent debout
 if(cours.length<3&&cours.filter(x=>f(x).haut<1.5).length<2)cours.splice(1,0,...neuf.splice(0,1));return[...cours,...neuf,...l.filter(x=>f(x).preuve&&f(x).haut>=3).sort((a,b)=>f(a).th-f(b).th)]};
const marcheDe=(p,id,type)=>{const x=p.lecons[id],c=p.competences,cc=c[DE[E.PAR[id].type]].niveau,e=c.expression.niveau;
 // Une leçon neuve ne repart pas de zéro pour quelqu'un d'avancé, ni après deux ou trois réponses : ses propres résultats prennent le dessus peu à peu. Et produire librement demande un minimum d'aisance à s'exprimer
 const attendu=cc-entre(2-(cc-2.5)*.93,.6,2);let th=Math.max(x.th,x.preuve?(x.th*x.n+attendu*4)/(x.n+4):attendu);
 // Quelqu'un qui comprend bien n'a rien à apprendre d'un choix : il commence par assembler
 if(c.comprehension.niveau>=3)th=Math.max(th,1.7);const haut=th>=3.4&&type!='expression'?e+2.2:type=='expression'?Math.max(2.6,e+1.2):5;return entre(Math.min(th+(type=='expression'?.8:.3),haut),0,5)};
// Répartir les questions entre les cinq compétences selon leur retard, le planning, et sans en abandonner aucune
const partage=(p,n,plan)=>{const moy=IDS.reduce((s,i)=>s+p.competences[i].niveau,0)/5,b={};for(const i of IDS){const x=p.competences[i];b[i]=Math.max(.35,1+.9*(moy-x.niveau))}
 // Sans rien savoir dire, on ne travaille ni l'expression ni la compréhension à part : ce sont les premières leçons qui les nourrissent
 // Qui comprend tout n'a pas besoin qu'on le lui fasse prouver
 if(p.competences.comprehension.niveau>=4.3&&!plan?.focus.includes('comprehension'))b.comprehension*=.5;
 if(moy<.6){b.expression*=.4;b.comprehension*=.6}
 // L'objectif du jour pèse lourd, même sur un point fort : le planning a pu avoir ses raisons
 if(plan?.focus.length)for(const i of plan.focus){const reste=IDS.reduce((t,j)=>t+(plan.focus.includes(j)?0:b[j]),0);b[i]=Math.max(b[i]*2.2,reste*.8/plan.focus.length)}
 if(!plan?.focus.includes('comprehension'))b.comprehension=Math.min(b.comprehension,(IDS.reduce((t,i)=>t+b[i],0)-b.comprehension)*.5);
 const s=IDS.reduce((t,i)=>t+b[i],0),r=Object.fromEntries(IDS.map(i=>[i,n>=6?Math.max(1,Math.floor(b[i]/s*n)):Math.floor(b[i]/s*n)]));let q=n-IDS.reduce((t,i)=>t+r[i],0);const o=[...IDS].sort((x,y)=>(b[y]/s*n-r[y])-(b[x]/s*n-r[x]));for(let k=0;q>0;k++,q--)r[o[k%5]]++;for(let k=0;q<0&&k<40;k++){const i=IDS.reduce((a,j)=>r[j]>r[a]?j:a);r[i]--;q++}return r};
const intentions=(p,{taille,plan,O})=>{const I=[],pris=new Set(),sait=E.LECONS.filter(l=>p.lecons[l.id].preuve&&p.lecons[l.id].haut>=2.5).map(l=>l.id);
 // Après une longue pause, les vieilles confusions ne prouvent plus rien : on regarde d'abord ce qui est resté
 const prevu=[...(plan?.revisions||[]),...(plan?.lecons||[]).filter(id=>!plan.revisions.includes(id))].slice(0,taille),B=p.reprise||taille<5?[]:p.blocages.slice(0,Math.min(taille>=14?2:1,Math.floor((taille-prevu.length)/4)));for(const b of B)I.push({raison:'remediation',blocage:b});let reste=taille-4*B.length;
 // Ce que le planning a prévu aujourd'hui passe d'abord, une fois chacun : le reste de la séance suit les besoins de la personne
 for(const id of prevu){const x=p.lecons[id],revu=plan.revisions.includes(id)&&sait.includes(id);I.push(revu?{raison:p.reprise?'reprise':'reactivation',lecon:id}:{raison:x.preuve?'progres':'nouveau',lecon:id,competence:DE[E.PAR[id].type]});if(revu)pris.add(id);reste--}
 // Réactiver : ce qui est dû ou s'endort, le plus fragile d'abord ; à défaut, une chose supposée connue après le positionnement
 const dort=sait.filter(id=>!pris.has(id)&&(p.lecons[id].du||p.lecons[id].reste<.6)).sort((x,y)=>p.lecons[x].reste-p.lecons[y].reste),suppose=E.LECONS.filter(l=>!p.lecons[l.id].preuve&&p.lecons[l.id].th>=2.5).map(l=>l.id);
 const nr=pris.size>=taille*.25&&!p.reprise?0:Math.min(p.reprise?Math.ceil(reste*.7):Math.ceil(reste*.25),dort.length*(p.reprise?2:1)),ordre=p.reprise?[...dort].sort((x,y)=>p.lecons[y].b-p.lecons[x].b):dort;for(let i=0;i<nr;i++){const id=ordre[i%ordre.length];I.push({raison:p.reprise?'reprise':'reactivation',lecon:id});pris.add(id)}reste-=nr;
 const nv=Math.min(suppose.length,Math.ceil(reste*.25));for(const id of O.mele(suppose).slice(0,nv))I.push({raison:'verification',lecon:id});reste-=nv;
 const parts=partage(p,reste,plan);
 for(const c of IDS){let l;if(TYPE[c]){l=[...(plan?.lecons||[]).filter(id=>E.PAR[id].type==TYPE[c]),...enCours(p,TYPE[c]).map(x=>x.id)];if(p.reprise)l=l.filter(id=>p.lecons[id].preuve).concat(l)}
  // Comprendre et s'exprimer se travaillent avec ce qu'on connaît déjà un peu
  else{const comp=p.competences.comprehension.niveau,f=x=>p.lecons[x.id],base=E.LECONS.filter(x=>x.type!='V'&&(f(x).th>=(c=='expression'?1.8:1)||comp-x.e*.8>=2.2&&pret(p,x.id)));
   // Comprendre : des phrases à la hauteur de la personne. S'exprimer : d'abord ce qu'elle a déjà travaillé
   const recent=(x,y)=>f(x).jours-f(y).jours||f(x).th-f(y).th,actif=base.filter(x=>f(x).preuve&&f(x).haut<4.2).sort(recent);
   l=(c=='comprehension'?O.mele(base.filter(x=>x.e>=Math.min(comp-1.5,3))).concat(base).slice(0,2):[...actif.slice(0,2),...(actif.length<2?base.filter(x=>!f(x).preuve).slice(0,2-actif.length):[]),...O.mele(base.filter(x=>f(x).haut>=4.2)).slice(0,actif.length?1:3)]).map(x=>x.id);if(!l.length)l=enCours(p,'G').slice(0,1).map(x=>x.id)}
  l=[...new Set(l)];for(let i=0;i<parts[c]&&l.length;i++){const id=l[TYPE[c]?i%2==1&&l.length>1?1:0:i%l.length],x=p.lecons[id];I.push({raison:!x.preuve?'nouveau':!TYPE[c]?'besoin':x.th>=4?'defi':'progres',lecon:id,competence:c})}}
 return I};
// Seulement ce que le planning a prévu : deux questions par révision, cinq pour une nouvelle leçon
const intentionsPlan=(p,l)=>l.filter(a=>E.PAR[a?.id]).flatMap(a=>{const x=p.lecons[a.id],sait=a.type=='revision'&&x.preuve&&x.haut>=2.5;return Array.from({length:a.type=='revision'?2:5},()=>sait?{raison:p.reprise?'reprise':'reactivation',lecon:a.id}:{raison:x.preuve?'progres':'nouveau',lecon:a.id,competence:DE[E.PAR[a.id].type]})});
// Le carnet d'erreurs : la règle qui coince, d'abord là où la personne s'est trompée, puis dans les autres leçons qui la travaillent
const intentionsCible=(p,{code,lecons},n)=>{const L1=lecons.filter(i=>E.PAR[i]),c=p.confusions.find(c=>c.code==code),l=c?.lecons.find(i=>L1.includes(i))||(L1.includes(PORTE[code])?PORTE[code]:L1[0]);if(!l)return[];const I=REGLES.has(code)?[{raison:'remediation',blocage:{lecon:l,code,detail:c?.detail||'',n:c?.n||1}}]:[],suite=[l,...L1.filter(i=>i!=l)].slice(0,4);
 const deja=I.length;for(let k=0;k<n-4*deja;k++){const id=suite[(k+deja)%suite.length];I.push({raison:'cible',lecon:id,vise:code,competence:code=='sens'?'comprehension':DE[E.PAR[id].type]})}return I};
const materialise=(i,p,ctx)=>{const{O,w,audio,vus,perso}=ctx,l=E.PAR[i.lecon],x=p.lecons[i.lecon],type=i.competence,c=p.competences,opt={O,w,audio,vus,perso,...(i.vise&&REGLES.has(i.vise)?{accepte:q=>E.points(q).includes(i.vise)||!!q.voisins?.some(v=>v.code==i.vise)}:{})},m0=i.marche??marcheDe(p,i.lecon,type),bonus=ctx.appui[i.lecon]||0;let q=null;
 const m=entre(m0+(ctx.pousse[i.lecon]||0)+ctx.global,0,5),aide=aideDe(m,bonus);
 // Réactiver : jamais l'exercice d'origine. Une conversation, un verbe d'une autre leçon, ou deux idées reliées
 if(['reactivation','reprise','verification'].includes(i.raison)){const cible=i.raison=='reprise'?ctx.reussi.has(i.lecon)?Math.max(3.4,m):entre(m-.4,1.5,3):i.raison=='verification'?Math.max(3,m,Math.min(4.2,c[DE[l.type]].niveau)):Math.max(3,m),autres=E.LECONS.filter(y=>y.id!=i.lecon&&p.lecons[y.id].haut>=2).map(y=>y.id),e=c.expression.niveau;
  if(cible>=3&&e>=1.5&&(i.raison!='reprise'||ctx.reussi.has(i.lecon)))for(const f of O.mele([()=>situation(i.lecon,O,vus),()=>croise(i.lecon,autres,O),...(cible>=4&&e>=2.5?[()=>enchaine(i.lecon,O)]:[])])){q=f();if(q&&!estVue(q,vus))break;q=null}
  if(q)q={...q,marche:q.sorte=='croise'?4:5,aides:entre(aide,0,2),soutien:null};else q=question(i.lecon,cible,{...opt,aide})}
 // Une leçon bien installée se vérifie sur un verbe qu'elle n'a jamais montré, ou dans une vraie réponse
 else if(TYPE[type]&&m>=3.8&&c.expression.niveau>=2.5&&O.un([1,0,0])&&(q=O.un([0,1])&&situation(i.lecon,O,vus)||croise(i.lecon,E.LECONS.filter(y=>y.id!=i.lecon&&p.lecons[y.id].haut>=2).map(y=>y.id),O))&&!estVue(q,vus))q={...q,marche:q.sorte=='croise'?4:5,aides:entre(aide,0,2),soutien:null};
 else if(type=='comprehension'){const n=c.comprehension.niveau;q=question(i.lecon,n<1?0:1,{...opt,genres:n<1?['choix']:n<2.2?['sens','ecoute','choix']:['sens','ecoute','dictee'],aide:aideDe(n,bonus)})||question(i.lecon,1,{...opt,genres:n<2.2?['sens','choix']:['sens']})}
 else if(type=='expression')q=question(i.lecon,Math.max(2,m),{...opt,genres:m<2.6?['tuiles','trou']:m<3.6?['sujet','nie','temps','trou','tuiles']:m<4.5?['trad','corrige','sujet']:['trad','construis','enchaine','situation'],aide})||question(i.lecon,Math.max(2,m),{...opt,aide});
 else q=question(i.lecon,m,{...opt,aide});
 // Aucune phrase de cette leçon ne travaille la règle à cette marche : on prend la leçon telle quelle
 if(!q&&i.vise)q=question(i.lecon,m,{O,w,audio,vus,perso,aide});
 if(!q)return null;
 // Dire à voix haute : seulement quand on sait déjà produire, et jamais comme preuve
 if(!q.forme&&q.sens=='dz'&&(type=='expression'?m>=3.6:m>=4)&&!['dictee','corrige'].includes(q.genre)&&O.un([0,0,1]))q.parler=1;
 return{...q,lecon:q.lecon||i.lecon,raison:i.raison,competence:type||DE[l.type],pourquoi:i.raison=='besoin'?BESOIN[type]:i.raison=='progres'&&x.th>=3?'pour consolider':RAISONS[i.raison]}};

// ---- Une séance qui s'ajuste
const ouvrir=({w={},auj=new Date().toISOString().slice(0,10),niveau,plan,seulement,cible,taille,audio,muet=false,hasard=Math.random,vus=[]}={})=>{const O=outils(hasard),pl=lirePlan(plan,auj),p=profil(w,auj,{niveau}),etroit=seulement?.length||cible,n=entre(taille||(seulement?.length?seulement.reduce((s,a)=>s+(a.type=='revision'?2:5),0):pl?.taille)||12,2,30),ctx={O,w,audio,vus:new Set(vus.map(net)),perso:p.confusions.filter(c=>c.code=='personne').map(c=>c.detail),appui:p.reprise?Object.fromEntries(E.LECONS.map(l=>[l.id,1])):{},pousse:{},reussi:new Set(),global:0};
 const file=[],fait=[],fautes={},parRegle={},remedies=new Set(),connues=E.LECONS.filter(l=>p.lecons[l.id].haut>=2).map(l=>l.id);let ajout=0,rendue=null,manque=0,secours=30,stop=null;
 const permis=etroit?(seulement?.length?seulement.map(a=>a.id):cible.lecons).filter(i=>E.PAR[i]):null;
 const prepare=b=>{remedies.add(b.code+b.lecon);return remede(b,{O,w,vus:ctx.vus,audio,connues}).map(q=>({q:{...q,competence:DE[E.PAR[q.lecon].type],pourquoi:RAISONS.remediation}}))};
 {const I=seulement?.length?intentionsPlan(p,seulement):cible?intentionsCible(p,cible,n):intentions(p,{taille:n,plan:pl,O}),R=I.filter(i=>i.blocage).flatMap(i=>prepare(i.blocage));let A=I.filter(i=>!i.blocage);
  // Une compétence qui n'a encore aucune leçon ouverte laisse sa place : on la rend aux autres
  manque=Math.max(0,n-A.length-R.length);
  // Commencer par une chose sûre, alterner les leçons, finir par le plus libre
  const sur=A.find(i=>p.lecons[i.lecon].preuve&&p.lecons[i.lecon].th>=2)||A[0],fin=A.findLast?.(i=>i!==sur&&(i.competence=='expression'||i.raison=='reactivation'));A=O.mele(A.filter(i=>i!==sur&&i!==fin));const L1=[];while(A.length){const d=L1.at(-1)?.lecon,k=A.findIndex(i=>i.lecon!=d);L1.push(A.splice(k<0?0:k,1)[0])}
  file.push(...[sur,...L1,fin].filter(Boolean).map(i=>({i})));if(R.length){file.splice(1,0,...R.slice(0,2));file.splice(Math.min(file.length,5),0,...R.slice(2,3));file.push(...R.slice(3))}}
 const troisieme=q=>{const d=fait.slice(-2).map(x=>x.q);return d.length==2&&d.every(x=>sorteDe(x)==sorteDe(q)&&x.lecon==q.lecon)},monotone=q=>{const d=fait.slice(-2).map(x=>x.q);return d.length==2&&d.every(x=>sorteDe(x)==sorteDe(q)&&x.lecon==q.lecon)||fait.filter(x=>sorteDe(x.q)==sorteDe(q)&&x.q.lecon==q.lecon&&(x.q.h==q.h)).length>=3};
 // Une leçon ne prend jamais plus d'un tiers de la séance, remédiation à part : au-delà, on récite
 const place=etroit?n:Math.max(3,Math.round(n*.34)),servies={},pleine=x=>{const id=x.q?.lecon||x.i.lecon,r=x.q?.raison=='remediation';return(servies[id]||0)>=place+(r?1:0)&&!(p.reprise&&!x.q)};
 const prochaine=()=>{if(rendue)return rendue;O.budget(10);return cherche()},cherche=()=>{const v=aParler();if(v){ctx.vus.add(net(v.modele.dz));return rendue=v}while(file.length){const x=file.shift();if(pleine(x)){// Comprendre ou s'exprimer peut se faire avec une autre leçon déjà vue
   const l=x.i?.competence&&!TYPE[x.i.competence]&&E.LECONS.filter(l=>l.type!='V'&&(!permis||permis.includes(l.id))&&p.lecons[l.id].preuve&&p.lecons[l.id].haut>=1.5&&(servies[l.id]||0)<place);if(l?.length)x.i={...x.i,lecon:O.un(l).id};else{if(!x.q?.encore)manque++;continue}}let q=x.q||null;if(!q)for(let k=0;k<6;k++){q=materialise(x.i,p,ctx);if(q&&!monotone(q))break}if(!q||!x.q&&secours>0&&troisieme(q)){manque++;continue}if(!x.q&&(q.parler||aDire(q)))q=enVoix(q);ctx.vus.add(net(q.modele.dz));ctx.vus.add(net(q.ok[0]));servies[q.lecon]=(servies[q.lecon]||0)+1;return rendue=q}
  // Un tirage impossible (leçon épuisée, pas de vrais sosies) ne raccourcit pas la séance
  if(manque>0&&secours-->0){manque--;// Séance du planning ou du carnet : on ne sort pas de ses leçons. Si une règle bloque, on finit plus tôt plutôt que de parler d'autre chose
  const bloquees=stop?new Set(fait.filter(f=>f.code==stop.code).map(f=>f.q.lecon)):new Set(),l=(permis?permis.filter(i=>!bloquees.has(i)).map(i=>E.PAR[i]):[...enCours(p,'G'),...enCours(p,'C'),...enCours(p,'V')]).filter(x=>(servies[x.id]||0)<place&&(permis||p.lecons[x.id].preuve||pret(p,x.id))),autre=l.filter(x=>x.id!=fait.at(-1)?.q.lecon);if(l.length){const x=O.un(autre.length?autre:l);file.push({i:{lecon:x.id,raison:p.lecons[x.id].preuve?'progres':'nouveau',competence:DE[x.type]}});return cherche()}}
  return null};
 // Un double appui, une réponse en retard, une copie : seule la question affichée compte, et une seule fois
 const active=q=>!!q&&q===rendue,PERIME=()=>({perime:true,juste:null,explication:null,arret:null,suivi:{noter:[],reponse:null,erreur:null,apaise:[]}});
 // Parler dès le début : une phrase courte d'une leçon déjà réussie, à dire puis à comparer. La personne se juge seule, donc cela ne prouve rien
 const dite=q=>q.forme=='voix'||!!q.dire,aDire=q=>{const v=fait.filter(f=>dite(f.q)).length;return q.sens=='dz'&&['trad','construis','mot','sujet','nie','temps'].includes(q.genre)&&!q.lu.audio&&!q.lu.faux&&(q.lu.fr||q.lu.cue)&&q.forme!='voix'&&!q.sorte&&(ctx.reussi.has(q.lecon)||p.lecons[q.lecon].haut>=1.5)&&v<Math.ceil(n/5)&&!fait.slice(-2).some(f=>dite(f.q))&&mots(q.ok[0]).length<=5&&p.lecons[q.lecon].th<3.6};
 // Sans parler : la même phrase, à choisir parmi des réponses proches
 const enVoix=({choix,tuiles,forme,parler,...q})=>{if(!muet)return{...q,forme:'voix'};const c=O.choix(q,ctx.perso);return c?{...q,forme:'choix',choix:c,dire:1}:{...q,...(choix?{choix}:{}),...(tuiles?{tuiles}:{}),...(forme?{forme}:{})}};
 // À la moitié de la séance, si le hasard n'a rien fait dire, on ajoute une phrase à voix haute sur une leçon réussie aujourd'hui
 const aParler=()=>{if(etroit||n<6||ctx.parle||fait.length<n/2||fait.some(f=>dite(f.q)))return null;for(const id of O.mele([...ctx.reussi])){const l=E.PAR[id],q=question(id,4,{O,w,audio,vus:ctx.vus,genres:['trad','construis','mot','sujet','nie'],accepte:y=>aDire({...y,lecon:id})});if(q){ctx.parle=1;return enVoix({...q,lecon:id,marche:3,raison:'progres',competence:'expression',pourquoi:BESOIN.expression,soutien:soutien(q,l,3)})}}return null};
 const passer=q=>active(q)&&(rendue=null,true);
 // Le mode change en route. Son coupé : plus rien à écouter, et la question affichée est remplacée si elle avait besoin du son. Rien n'est noté
 const regler=x=>{if(x.muet!=null)muet=!!x.muet;if(x.son===false){coupe=true;audio=ctx.audio=()=>false;for(let k=file.length-1;k>=0;k--)if(file[k].q?.lu.audio){file.splice(k,1);manque++}if(rendue?.lu.audio){servies[rendue.lecon]--;rendue=null;manque++;return true}}return false};
 // z vient de correction.js. x : {aide: a demandé un indice, oral: s'est jugé soi-même, choix: a choisi parmi des réponses, ecrit: a préféré écrire au lieu de choisir}
 let derniere=null,coupe=false;const effectifs=Object.fromEntries(IDS.map(i=>[i,p.competences[i].preuves]));
 const photo=()=>({file:[...file],fait:[...fait],fautes:{...fautes},parRegle:{...parRegle},remedies:[...remedies],servies:{...servies},ajout,manque,secours,stop,ctx:{...ctx,vus:ctx.vus,appui:{...ctx.appui},pousse:{...ctx.pousse},reussi:new Set(ctx.reussi),perso:[...ctx.perso]},niveaux:IDS.map(i=>({...p.competences[i]})),effectifs:{...effectifs},lecons:Object.fromEntries(E.LECONS.map(l=>[l.id,[p.lecons[l.id].th,p.lecons[l.id].n]]))});
 const remet=(o,v)=>{for(const k in o)delete o[k];Object.assign(o,v)};
 const revient=v=>{file.splice(0,file.length,...v.file.filter(x=>!coupe||!x.q?.lu.audio));fait.splice(0,fait.length,...v.fait);remet(fautes,v.fautes);remet(parRegle,v.parRegle);remet(servies,v.servies);remedies.clear();v.remedies.forEach(x=>remedies.add(x));({ajout,manque,secours,stop}=v);remet(ctx,v.ctx);ctx.audio=audio;IDS.forEach((i,k)=>Object.assign(p.competences[i],v.niveaux[k]));remet(effectifs,v.effectifs);for(const i in v.lecons)[p.lecons[i].th,p.lecons[i].n]=v.lecons[i]};
 // « J'avais le même sens » : la dernière réponse est rejouée comme un jugement de la personne. Une seule fois, et avant de répondre à la suivante
 const rejuger=q=>{const v=derniere;if(!v||v.q!==q||v.juste)return PERIME();revient(v.photo);rendue=q;const r=repondre(q,{juste:true},{soi:true});derniere=null;return r};
 const repondre=(q,z,x={})=>{if(!active(q)||!z)return PERIME();O.budget(10);derniere={q,juste:!!z.juste,photo:photo()};const l=E.PAR[q.lecon],juste=!!z.juste&&!x.aide,presque=!!(z.presque||z.juste&&x.aide),genre=x.oral?'oral':x.choix||q.forme=='choix'&&!x.ecrit?'choix':q.forme=='tuiles'?'tuiles':q.genre,v=voisinDe(q,z),detail=['personne','temps','genre','negation'].includes(z.code)?v?.detail||'':'',code=z.juste?'':z.code||'';rendue=null;
  fait.push({q,juste,presque,code,aide:!!x.aide});if(z.juste)ctx.reussi.add(q.lecon);const a={juste,presque,genre,oral:x.oral||x.soi,fautes:code?[{code,detail}]:[]},le=p.lecons[q.lecon],P=Object.fromEntries(IDS.map(i=>[i,{th:p.competences[i].niveau,n:effectifs[i]}])),y={th:le.th,n:le.n};compte(P,l.type,y,{...a,genre:genre=='conversation'&&q.sorte?q.sorte:genre},l.e);for(const i of IDS){const c=p.competences[i];c.niveau=P[i].th;effectifs[i]=P[i].n;c.preuves=Math.round(P[i].n);if(P[i].n>=12)c.confiance='bonne';else if(P[i].n>=4)c.confiance='moyenne'}le.th=y.th;le.n=y.n;
  // Deux réussites sans aide : un cran d'aide en moins, puis une marche de plus. Un échec rend l'aide
  // Le bon réglage : réussir environ trois fois sur quatre. En dessous de la moitié on s'épuise, à tous les coups on n'apprend rien
  const six=fait.filter(f=>f.q.raison!='remediation').slice(-5),ok=six.filter(f=>f.juste).length;if(six.length==5&&fait.length-(ctx.regle||0)>=3){if(ok<=2){ctx.global=Math.max(-1.2,ctx.global-.4);ctx.regle=fait.length}else if(ok==5){ctx.global=Math.min(1.6,ctx.global+.4);ctx.regle=fait.length}}
  const suite=fait.filter(f=>f.q.lecon==q.lecon).slice(-2);if(suite.length==2&&suite.every(f=>f.juste)){if((ctx.appui[q.lecon]||0)>-1)ctx.appui[q.lecon]=(ctx.appui[q.lecon]||0)-1;else ctx.pousse[q.lecon]=Math.min(1.5,(ctx.pousse[q.lecon]||0)+.5)}
  if(!z.juste){ctx.appui[q.lecon]=Math.min(1,(ctx.appui[q.lecon]||0)+1);ctx.pousse[q.lecon]=Math.max(-1,(ctx.pousse[q.lecon]||0)-.5);const k=code+q.lecon;fautes[k]=(fautes[k]||0)+1;if(code=='personne'&&detail&&!ctx.perso.includes(detail))ctx.perso.unshift(detail);
   if(REGLES.has(code))parRegle[code]=(parRegle[code]||0)+1;
   // Quatre fois la même erreur dans une séance : insister ne sert plus. On laisse la règle pour un autre jour et on conseille la leçon
   if(parRegle[code]>=4){stop=stop||{code,lecon:PORTE[code]||q.lecon};for(let k=file.length-1;k>=0;k--)if(file[k].q?.vise==code){file.splice(k,1);manque++}}
   else if(ajout<Math.max(3,n/3)){ajout++;
    // La règle ne passe pas : deux fois la même erreur. On change de chemin. Et si le chemin lui-même échoue, on redescend d'une leçon
    const avant=(AVANT[q.lecon]||[]).find(i=>p.lecons[i].th<4);
    if(q.raison=='remediation'&&fautes[k]>=2&&avant&&!q.recul){const y=question(avant,2,{...ctx,aide:3});if(y)file.splice(Math.min(1,file.length),0,{q:{...y,lecon:avant,raison:'remediation',recul:1,vise:code,competence:DE[E.PAR[avant].type],pourquoi:'la base de cette règle'}})}
    else if(fautes[k]>=2&&!remedies.has(k)&&code&&REGLES.has(code)){const R=prepare({lecon:q.lecon,code,detail});file.splice(0,0,...R.slice(0,2));file.splice(Math.min(file.length,4),0,...R.slice(2,3))}
    else if(!q.recul){const y=nouvelleTentative(q,z,{...ctx,marche:(q.marche??3)-1});if(y)file.splice(Math.min(2,file.length),0,{q:{...y,raison:'tentative',encore:1,competence:q.competence,pourquoi:l.type=='V'&&y.mot==q.mot?'le même mot, autrement':REGLES.has(code)?RAISONS.tentative:'la même leçon, une autre phrase'}})}}}
  return{juste,explication:expliquer(q,z),arret:stop&&stop.code==code&&parRegle[code]>=4?stop:null,
   // De quoi alimenter le suivi existant, exactement comme le fait déjà la séance : K.noter, K.erreur, K.apaise
   suivi:{noter:q.encore||q.recul?[]:['#'+q.lecon,...(q.mot?[q.mot]:[])],reponse:{juste,presque,genre,oral:x.oral||x.soi?1:undefined},erreur:juste||z.juste?null:[code,detail],apaise:juste&&!x.oral&&!x.soi?genre=='choix'?[]:E.points(q):[]}}};
 return{profil:p,taille:n,prochaine,repondre,rejuger,regler,passer,get reste(){return file.length+(rendue?1:0)},get fait(){return fait},bilan:()=>({faites:fait.length,justes:fait.filter(f=>f.juste).length,aidees:fait.filter(f=>f.aide).length,competences:Object.fromEntries(IDS.map(i=>[i,rond(p.competences[i].niveau)]))})}};
// Sans réponse en route : la séance prévue, telle quelle
const composer=o=>{const s=ouvrir(o),l=[];for(let q;l.length<40&&(q=s.prochaine());s.passer(q))l.push(q);return l};

// ---- Pour le planning : quoi placer, quand, pourquoi, combien de temps
const pourPlanning=(w,auj,{niveau,jours=7}={})=>{const p=profil(w,auj,{niveau}),l=[],met=(lecon,raison,jour,minutes,priorite,x={})=>l.push({lecon,titre:E.PAR[lecon].t,competence:DE[E.PAR[lecon].type],raison,pourquoi:RAISONS[raison],jour,minutes,priorite,...x});
 for(const b of p.blocages.slice(0,2))met(b.lecon,'remediation',auj,4,1,{code:b.code});
 for(let j=0;j<jours;j++){const d=K.jour(auj,j);for(const x of E.LECONS){const s=w?.['#'+x.id];if(s?.n&&s.d&&(j?s.d==d:s.d<=d)&&p.lecons[x.id].haut>=2)met(x.id,p.reprise?'reprise':'reactivation',d,2,2)}}
 for(const t of['C','G','V']){const x=enCours(p,t).filter(x=>p.lecons[x.id].haut<3)[0];if(x)met(x.id,p.lecons[x.id].preuve?'progres':'nouveau',null,5,3-Math.min(1,Math.max(0,3-p.competences[DE[t]].niveau)/3))}
 return{competences:p.competences,traits:p.traits,reprise:p.reprise,propositions:l.sort((a,b)=>a.priorite-b.priorite||((a.jour||'9')<(b.jour||'9')?-1:1))}};
// L'ordre des nouvelles leçons pour le planning : ce que le test de niveau suppose connu passe à la fin. Sans test, l'ordre du cours
const ordre=(w,auj,{niveau}={})=>{if(!lirePositionnement(niveau))return[...E.LECONS];const p=profil(w,auj,{niveau}),su=l=>!p.lecons[l.id].preuve&&p.lecons[l.id].th>=2.5;return[...E.LECONS.filter(l=>!su(l)),...E.LECONS.filter(su)]};
// Ce que la séance du jour va travailler, en quelques mots : pour l'accueil
const apercu=(w,auj,{niveau,plan}={})=>{const p=profil(w,auj,{niveau}),pl=lirePlan(plan,auj),neuve=pl?.lecons.find(i=>!p.lecons[i].preuve),cours=['G','C','V'].flatMap(t=>enCours(p,t)).filter(l=>p.lecons[l.id].preuve&&p.lecons[l.id].haut<3).sort((a,b)=>p.lecons[a.id].jours-p.lecons[b.id].jours)[0],id=neuve||cours?.id||enCours(p,'G')[0]?.id||E.LECONS[0].id;
 return{lecon:id,neuf:!p.lecons[id].preuve,revoir:pl?pl.revisions.length:0,regle:p.reprise?null:p.blocages[0]||null,reprise:p.reprise,teste:!!lirePositionnement(niveau)}};
return{ordre,apercu,COMPETENCES,MARCHES,RAISONS,AVANT,PORTE,profil,ouvrir,composer,question,expliquer,nouvelleTentative,remede,pourPlanning,lirePositionnement,lirePlan,journal,outils,sorteDe,DUR,PLAFOND,enchaine,situation,croise}})();
if(typeof module!='undefined')module.exports=WahAdaptation;

