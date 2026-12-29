// Écrans de la méthode : cours, séances, bilans, conversations, répétition avec la voix, tableau des verbes.
// Reçoit de app.js ce dont il a besoin (o) ; la logique est dans exercices.js, correction.js et suivi.js.
const WahSeance=(()=>{
const creer=o=>{
 const{$,esc,svg,foot,say,load,can,micro}=o,spk=ar=>can(ar)?o.spk(ar):'<i class="muet"></i>',E=WahExercices,L=WahLangue,K=WahSuivi,C=WahCorrection,W=()=>o.etat().w,auj=()=>o.jour();
 const TYPES={C:'Conjugaison',G:'Grammaire',V:'Vocabulaire',K:'Conversation'},etatDe=id=>K.etat(W()['#'+id],auj()),palier=id=>W()['#'+id]?.b||0;
 const son=(ar,t='Écouter')=>can(ar)?`<div class="row pls"><button class="ghost" data-say="${esc(ar)}">${svg('play')}${t}</button><button class="ghost" data-say="${esc(ar)}" data-slow="1">Plus lent</button></div>`:'';
 const jauge=n=>`<span class="jg" role="img" aria-label="${K.ETATS[n]}">${[1,2,3,4].map(i=>`<i class="${n==2?(i==1?'fr':''):i<=n?'on':''}"></i>`).join('')}</span>`;
 const audio=ar=>o.sonActif()&&can(ar),opts=()=>({w:W(),audio});
 const titre=q=>E.PAR[q.lecon]?.t||q.titre||'';
 const EP=WahEpreuves.creer(o);let filtre='tout';let planBudget=10;
 // Trois façons de répondre qui alternent : assembler, écrire, parler. Écrire reste la preuve, le reste évite la page de devoirs
 const habille=WahEpreuves.habille;

 // ---- Le moteur adaptatif (adaptation.js) choisit les questions une par une, d'après les réponses, le test de niveau, le planning et le carnet d'erreurs.
 // Il ne fait que lire : c'est noter(), plus bas, qui écrit dans le suivi, une seule fois par question
 const A=WahAdaptation,niveau=()=>WahPositionnement.lireSauve(W()),semaine=()=>K.planSemaine(W(),A.ordre(W(),auj(),{niveau:niveau()}),auj(),planBudget),QUESTIONS={5:6,10:12,15:18};
 const adapte=(x,y)=>{const m=A.ouvrir({w:W(),auj:auj(),niveau:niveau(),audio,muet:o.muet(),...x}),q=m.prochaine();return q?(o.ouvre({kind:'meth',moteur:m,ex:[q],fait:[],...y}),1):0};
 // ---- Accueil : la séance du jour, composée pour cette personne
 const resume=()=>{const plan=semaine(),a=A.apercu(W(),auj(),{niveau:niveau(),plan}),n=E.PAR[a.lecon],l=[];if(a.reprise)l.push('on réveille ce que tu savais');else if(a.revoir)l.push(a.revoir>1?`${a.revoir} points à revoir`:'1 point à revoir');if(a.regle)l.push('une règle à éclaircir');if(!a.reprise)l.push(`${a.neuf?'nouvelle leçon':'suite de la leçon'} « ${n.t} »`);const ls=E.LECONS.filter(x=>x.e==n.e);return{l,n,neuf:a.neuf&&!a.reprise,plan,etape:{n:n.e,t:METHODE.ETAPES[n.e].t,ok:ls.filter(x=>etatDe(x.id)>=3).length,sur:ls.length}}};
 const dJour=()=>{const r=resume(),e=r.etape;
  $('jour').innerHTML=`<p class="ou">Étape ${e.n+1}, ${esc(e.t)}</p><h2>Séance du jour</h2><p class="jl">${(t=>t[0].toUpperCase()+t.slice(1))(r.l.map(esc).join(', '))}. Environ ${{5:'cinq',10:'dix',15:'quinze'}[planBudget]} minutes.</p>
   <div class="bar" role="img" aria-label="${e.ok} compétences solides sur ${e.sur} dans cette étape"><i style="width:${e.ok/e.sur*100}%"></i></div><p class="jn">${e.ok} compétence${e.ok>1?'s':''} solide${e.ok>1?'s':''} sur ${e.sur} dans cette étape</p>
   <button class="cta" id="seance">${r.neuf?'Commencer':'Continuer'}</button>${r.neuf?`<button class="skip" data-lecon="${r.n.id}">Lire d’abord la leçon</button>`:''}${o.muetB()}${(()=>{const p=r.plan;const d0=p.jours[0];const act=d0.activites;const btn=act.length?`<button class="ghost large" data-plan-lancer>Lancer la séance du planning</button>`:`<button class="ghost large" data-plan-lancer disabled>Lancer la séance du planning</button>`;const reste=p.reste>0?`<p data-plan-reste="${p.reste}">${p.reste} révisions en attente après ces sept jours</p>`:'';const jours=p.jours.map(j=>`<div class="box" data-plan-date="${j.date}"><h3>${new Date(j.date+'T12:00:00Z').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})}</h3><p>${j.minutes} min estimées</p>${j.activites.length?j.activites.map(a=>`<p class="${a.type}">${a.type==='revision'?'Révision : ':'Nouvelle leçon : '}${esc(E.PAR[a.id]?.t||'')}</p>`).join(''):'<p>Repos</p>'}</div>`);return`<div class="box planning"><h3>Planning de la semaine</h3><p>Choisis ton temps par jour. Estimation indicative.</p><div class="seg" role="group" aria-label="Temps par jour">${[5,10,15].map(b=>`<button class="ghost" data-plan-budget="${b}" aria-pressed="${b===planBudget?'true':'false'}">${b} min</button>`).join('')}</div>${btn}${jours[0]}<details class="sem"><summary>Les six jours suivants</summary>${jours.slice(1).join('')}</details>${reste}</div>`})()}`};

 // ---- Onglet Cours
 const rang=l=>{const n=etatDe(l.id);return`<button class="cours" data-lecon="${l.id}"><span class="ty ty${l.type}" aria-hidden="true">${{C:'C',G:'G',V:'V'}[l.type]}</span><span class="t">${esc(l.t)}<small>${TYPES[l.type]}, ${K.ETATS[n].toLowerCase()}</small></span>${jauge(n)}</button>`};
 const dCours=()=>{const conv=E.conversations;
  $('t-cours').innerHTML=`<h2>Cours</h2><p class="intro">Toutes les leçons sont ouvertes. Une leçon devient « solide » quand tu produis les bonnes formes, et « acquise » quand tu y arrives encore plusieurs jours plus tard.</p>
   <div class="seg fil" role="group" aria-label="Filtrer">${[['tout','Tout'],['C','Conjugaison'],['G','Grammaire'],['V','Mots'],['K','Dialogues']].map(([k,t])=>`<button data-filtre="${k}" aria-pressed="${filtre==k}">${t}</button>`).join('')}</div>
   ${filtre=='tout'||filtre=='C'?`<button class="ghost large" data-verbes>Tableau des ${Object.keys(L.V).length} verbes</button>`:''}
   ${METHODE.ETAPES.map((e,i)=>{const ls=E.LECONS.filter(l=>l.e==i&&(filtre=='tout'||l.type==filtre)),cs=filtre=='tout'||filtre=='K'?conv.filter(c=>c.e==i):[];if(!ls.length&&!cs.length)return'';const tous=E.LECONS.filter(l=>l.e==i),ok=tous.filter(l=>etatDe(l.id)>=3).length;
    return`<section class="etape"><header><h3>${i+1}. ${esc(e.t)}</h3><span>${ok}/${tous.length}</span></header><p>${esc(e.but)}</p>${ls.map(rang).join('')}${cs.map(c=>`<button class="cours" data-conv="${c.id}"><span class="ty tyK" aria-hidden="true">${svg('chat')}</span><span class="t">${esc(c.t)}<small>Conversation, ${W()['#'+c.id]?.o?'déjà jouée':'à jouer'}</small></span></button>`).join('')}${filtre=='tout'?`<button class="skip" data-bilan="${i}">Bilan de l’étape : ${tous.length>10?12:10} phrases, sans aide</button>`:''}</section>`}).join('')}
   <section class="etape"><header><h3>Fiches du parcours oral</h3></header><p>Les 48 fiches courtes qui accompagnent les chapitres de l’accueil.</p><div class="subjects">${['Conjugaison','Grammaire','Vocabulaire'].map((s,i)=>`<button data-subject="${i}" aria-pressed="false">${s}</button>`).join('')}</div></section>`};

 // ---- Une leçon
 const tableau=(id,t,{bon,mal,neg}={})=>{const v=L.V[id],tt=t=='bgha'||t=='qder'||t=='lazem'||t=='cont'||t=='fut'||t=='impf'?t:t;
  if(['imp','impneg'].includes(t))return`<table class="tb"><tbody>${[['à un homme',1],['à une femme',2],['à plusieurs',6]].map(([n,p])=>{const f=L.phrase({v:id,p,t,c:99});return`<tr class="${p==bon?'bon':p==mal?'mal':''}"><th>${n}</th><td>${esc(f.dz[0])}</td></tr>`}).join('')}</tbody></table>`;
  return`<table class="tb"><tbody>${L.PERS.map((n,p)=>{const f=L.phrase({v:id,p,t:tt,c:99,neg});return`<tr class="${p==bon?'bon':p==mal?'mal':''}"><th>${esc(n)}</th><td>${marque(id,t,p,f.dz[0],neg)}</td></tr>`}).join('')}</tbody></table>`};
 // Met en valeur ce qui change d'une personne à l'autre
 const marque=(id,t,p,f,neg)=>{if(neg||!['pres','past'].includes(t))return esc(f);
  if(t=='past'){const s=['t','t','ti','','et','na','tou','ou'][p],a=s&&f.endsWith(s)?s:p==4&&f.endsWith('at')?'at':p==7&&f.endsWith('aw')?'aw':'';return a?esc(f.slice(0,-a.length))+'<b>'+a+'</b>':esc(f)}
  const fin=p==2&&/i$/.test(f)?'i':p>4?(/ou$/.test(f)?'ou':/aw$/.test(f)?'aw':''):'',c=f.slice(1,fin?-fin.length:undefined);return'<b>'+f[0]+'</b>'+esc(c)+(fin?'<b>'+fin+'</b>':'')};
 const tablePetite=n=>`<table class="tb"><tbody>${L.TABLES[n].map(x=>`<tr><th>${esc(x.fr)}</th><td>${esc(x.dz[0])}</td></tr>`).join('')}</tbody></table>`;
 const exemples=x=>x.map(([dz,ar,fr])=>`<div class="li">${spk(ar)}<div class="m"><span class="dz">${esc(dz)}</span> <span class="ar" lang="ar">${esc(ar)}</span><p>${esc(fr)}</p></div></div>`).join('');
 const lecon=(q,id)=>{const l=E.PAR[id],n=etatDe(id),x=W()['#'+id];
  $('ex').innerHTML=`<button class="skip" data-retour>← Tous les cours</button><p class="eyebrow">${TYPES[l.type]}, étape ${l.e+1}</p><h2 class="tt" tabindex="-1">${esc(l.t)}</h2><p class="but">${esc(l.but)}</p>
   ${(l.regle||[]).map(p=>`<p class="rg">${esc(p)}</p>`).join('')}${l.note?`<p class="rg">${esc(l.note)}</p>`:''}
   ${l.verbe?`<h3>${esc(L.maj(L.V[l.verbe].fr.inf))} ${l.temps=='pres'?'au présent':l.temps=='past'?'au passé':l.temps=='fut'?'au futur':l.temps=='impf'?'à l’imparfait':'en ce moment'}</h3>${tableau(l.verbe,l.temps)}${(l.verbes2||[]).map(v=>`<details><summary>${esc(L.maj(L.V[v].fr.inf))}</summary>${tableau(v,l.temps)}</details>`).join('')}`:''}
   ${l.table?tablePetite(l.table):''}${l.table2?`<details><summary>${l.table2.endsWith('neg')?'À la forme négative':'Un autre exemple'}</summary>${tablePetite(l.table2)}</details>`:''}
   ${l.modeles?`<table class="tb"><tbody>${l.modeles.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`:''}
   ${l.piege?`<div class="tip"><b>Le piège.</b> ${esc(l.piege)}</div>`:''}
   ${l.mots?`<h3>Les mots, dans une phrase</h3>${l.mots.map(m=>`<div class="li">${spk(m[4])}<div class="m"><span class="mt">${esc(m[0])}</span> <small>${esc(m[2])}</small><br><span class="dz">${esc(m[3])}</span> <span class="ar" lang="ar">${esc(m[4])}</span><p>${esc(m[5])}</p></div></div>`).join('')}`:`<h3>Dans des phrases</h3>${exemples(l.ex)}`}
   ${l.doute?`<p class="doute">À confirmer avec ta famille. ${esc(l.doute)}</p>`:''}
   ${x?.n?`<p class="jn">${K.ETATS[n]}. Réponses récentes : ${x.o||0} juste${x.o>1?'s':''} sur ${x.n}, réparties sur ${(x.j||[]).length} jour${(x.j||[]).length>1?'s':''}.</p>`:''}
   ${o.sonActif()&&(l.ex||l.mots.map(m=>[m[3],m[4],m[5]])).some(e=>can(e[1]))?`<button class="ghost large" data-ombre="${id}">Répéter avec la voix</button>`:''}`;
  foot(`<button class="cta" data-entrainer="${id}">S’entraîner</button>`)};

 // ---- Poser une question
 const LETTRES=['3','7','q','kh','gh','ch','ou','-'];
 const stim=q=>{const l=q.lu;return(l.audio?`<div class="ecoute"><button class="cta rond" data-say="${esc(l.audio)}" aria-label="Écouter">${svg('play')}</button><button class="ghost" data-say="${esc(l.audio)}" data-slow="1">Plus lent</button></div>`:'')+
   (l.morceaux?`<div class="mcx">${l.morceaux.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:'')+(l.cue?`<p class="ask">${esc(l.cue)}</p>`:'')+
   (l.dz?`<p class="ask dzq ${l.faux?'fx':''}">${esc(l.dz).replace('____','<span class="blank">&nbsp;</span>')}</p>${l.ar&&!l.faux?`<p class="ar arq" lang="ar">${esc(l.ar)}</p>`:''}`:'')+(l.fr?`<p class="${l.dz||l.morceaux?'sfr':'ask'}">${esc(l.fr)}</p>`:'')};
 // L'appui que le moteur juge utile : la règle, un exemple, deux formes face à face. Il s'efface quand le niveau monte
 const face=l=>`<table class="tb face"><tbody>${l.map(x=>`<tr class="${x.toi?'mal':''}"><td>${esc(x.dz)}</td><td>${esc(x.fr)}</td></tr>`).join('')}</tbody></table>`;
 const appui=q=>{const s=q.soutien;if(!s)return'';const t=(s.contraste?.length?face(s.contraste):'')+(s.truc||s.regle?`<p>${esc(s.truc||s.regle)}</p>`:'')+(s.exemple?`<p><b class="dz">${esc(s.exemple.dz)}</b> : ${esc(s.exemple.fr)}</p>`:'');return t?`<div class="tip appui">${t}</div>`:''};
 const poser=Q=>{const q=Q.ex[Q.i];Q.r=null;Q.aide=0;
  $('pbar').style.width=(Q.moteur?Q.i/(Q.i+Q.moteur.reste||1):Q.i/Q.ex.length)*100+'%';$('hearts').innerHTML='';$('hearts').removeAttribute('aria-label');$('body').scrollTop=0;
  if(o.muet()&&!Q.ecrit&&(q.forme=='voix'||Q.choisir==Q.i)&&q.sens=='dz')q.choix??=WahChoix.proposer(q);const choix=o.muet()&&!Q.ecrit&&(q.forme=='voix'||Q.choisir==Q.i)&&q.choix||q.forme=='choix'&&!Q.ecrit&&q.choix,forme=choix?'choix':q.forme=='choix'||q.forme=='voix'&&(Q.ecrit||o.muet())?'':q.forme,tu=forme=='tuiles',doublon=tu&&q.lu.morceaux?.every(m=>q.tuiles.includes(m)),vu=doublon?{...q,lu:{...q.lu,morceaux:null}}:q;Q.pris=[];
  $('ex').innerHTML=`<form id="rep" class="q" autocomplete="off"><p class="eyebrow">${esc(titre(q))}${Q.bilan!=null?`, ${Q.i+1} sur ${Q.ex.length}`:''}${q.pourquoi?`<span class="pq">${esc(q.pourquoi)}</span>`:''}</p><h2>${esc(tu&&(q.genre=='trad'||doublon)?'Assemble la phrase':q.h)}</h2>${stim(vu)}${appui(q)}
   ${tu?'<div id="tuiles"></div>':''}<input class="inp" id="mot" ${tu||choix?'hidden':''} type="text" enterkeyhint="send" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="${q.sens=='fr'?'fr':'ar-Latn'}" aria-label="${q.sens=='fr'?'Ta traduction en français':'Ta réponse en darija'}" placeholder="${q.sens=='fr'?'En français':'En lettres latines ou en arabe'}">
   ${q.sens=='fr'||tu||choix?'':`<div class="ltr" role="group" aria-label="Lettres du darija">${LETTRES.map(x=>`<button type="button" data-ltr="${x}">${x}</button>`).join('')}</div>`}
   ${choix?`<div class="opts" id="choix">${choix.map((x,i)=>`<button type="button" class="opt dz" data-qc="${i}">${esc(x.dz)}</button>`).join('')}</div><div class="aides"><button type="button" class="skip" data-ecrire>Je préfère écrire</button>${Q.moteur?'<button type="button" class="skip" data-passe>Je ne sais pas</button>':''}</div>${o.muet()?o.muetB():''}`:''}
   <div class="aides" ${choix?'hidden':''}>${Q.bilan!=null||q.aides===0?'':`<button type="button" class="skip" data-aide>Un indice</button>`}${q.sens=='fr'||tu||Q.bilan!=null?'':o.muet()?'<button type="button" class="skip" data-choisir>Choisir une réponse</button>':`<button type="button" class="skip" data-oral>Répondre à voix haute</button>`}<button type="button" class="skip" data-passe>Je ne sais pas</button></div><div id="ind" aria-live="polite"></div></form>`;
  foot(choix?'':'<button class="cta" id="ok" type="submit" form="rep" disabled>Vérifier</button>');
  if(q.lu.audio)say(q.lu.audio);if(q.modele.ar)load(q.modele.ar);if(tu)etalT(Q);else if(forme=='voix')oral(Q);else if(!choix&&matchMedia('(pointer:fine)').matches)$('mot').focus()};
 const etalT=Q=>{const q=Q.ex[Q.i];$('tuiles').innerHTML=`<div class="ligneT" aria-label="Ta phrase">${Q.pris.map((i,k)=>`<button type="button" data-ot="${k}">${esc(q.tuiles[i])}</button>`).join('')||'<span>Touche les mots dans l’ordre</span>'}</div><div class="bancT">${q.tuiles.map((t,i)=>`<button type="button" data-tu="${i}" ${Q.pris.includes(i)?'disabled':''}>${esc(t)}</button>`).join('')}</div>`;$('mot').value=Q.pris.map(i=>q.tuiles[i]).join(' ');if($('ok'))$('ok').disabled=!Q.pris.length};
 const indice=Q=>{const q=Q.ex[Q.i];Q.aide++;const m=(q.attendu||q.ok[0]).split(' ');
  $('ind').innerHTML=Q.aide==1&&q.sens=='dz'&&q.regle&&!q.regle.includes(':')?`<p>${esc(q.regle)}</p>`:q.sens=='fr'?`<p>${esc(q.modele.fr.split(' ').slice(0,2).join(' '))}…</p>`:`<p>${m.map(x=>esc(x.replace(/^(el|ed|es|et|er|en|ech|ej|ez|lel)-/,'').slice(0,Math.min(3,Q.aide+1)))+'…').join(' ')}</p>`};

 // ---- Corriger
 const famille=q=>[o.etat().mine['p:'+q.modele.dz]?.v].filter(Boolean);
 const corriger=(Q,rep)=>{const q=Q.ex[Q.i],z=q.sens=='fr'?C.francais(rep,q):C.darija(rep,{...q,famille:famille(q)});
  if(!z.juste&&q.o?.v&&q.sens=='dz'&&['inconnu','forme','manque'].includes(z.code)&&rep.trim().split(/\s+/).length<=(q.attendu||q.ok[0]).split(' ').length){const x=E.autreVerbe(rep,q,C.ecart);if(x)Object.assign(z,{dit:x,code:'mot'})}
  if($('choix'))z.choix=1;if(z.juste&&Q.aide)z.aide=1;Q.r={rep,z};if(Q.essai){if(z.juste){Q.essai=0;return suite(Q)}return retour(Q,z,rep,true)}
  noter(Q,q,{juste:z.juste&&!z.aide,presque:z.presque||z.aide,genre:z.choix?'choix':q.forme=='tuiles'?'tuiles':q.genre},z);retour(Q,z,rep)};
 // Choisir : les mauvaises réponses ressemblent à la bonne, et disent ce qu'elles veulent dire
 const choisit=(Q,i)=>{const q=Q.ex[Q.i],l=q.choix,x=l[i];if(!x||Q.r)return;$('choix').querySelectorAll('.opt').forEach((b,k)=>{b.disabled=true;if(l[k].juste)b.classList.add('good');else if(k==i)b.classList.add('bad')});
  const z={juste:!!x.juste,exact:!!x.juste,dit:x.dit,code:x.code,modele:q.ok[0],choix:1},nie=/\bma\b/.test(q.ok[0]);Q.r={rep:x.dz,z};
  noter(Q,q,{juste:z.juste,genre:'choix',codes:[...new Set(l.map(y=>y.code))].filter(c=>c=='personne'||c=='temps'||c=='negation'&&nie)},z);retour(Q,z,x.dz)};
 // Une réponse s'écrit UNE fois dans le suivi, et ne change plus jamais : les autres appareils, et les anciennes versions de l'app, ne savent
 // que réunir des réponses. Elle porte le jour et l'heure où elle a été donnée, même si elle s'écrit après minuit.
 // Presque toujours, c'est tout de suite. Seule exception : quand la personne peut encore dire « J'avais le même sens », on attend sa décision.
 // Sans décision, solde() écrit l'échec : question suivante, séance quittée, changement de compte, app cachée ou fermée
 // En attendant, la réponse est notée sur l'appareil (WahMemoire.attente) avec ses lignes déjà prêtes : si l'app est tuée, une ouverture suivante
 // les réunit au suivi, comme celles d'un autre appareil. Réunir deux fois les mêmes lignes ne change rien.
 // T.r : la remise à zéro en vigueur au début de la séance. Une réponse d'avant ne s'écrit jamais dans la progression d'après
 const jugeable=(q,z)=>!!z&&!z.juste&&q.sens=='fr'&&q.libre,gen=()=>o.etat().r||0;
 const ecrire=T=>{if(T.r!==gen())return;const w=W();for(const k of T.cles)K.noter(w,k,k[0]=='#'?T.reponse:{...T.reponse,bilan:false},T.jour,T.t);if(T.erreur)K.erreur(w,T.erreur[0],T.erreur[1],T.t);else for(const c of T.apaise)K.apaise(w,c,T.t);o.garde()};
 const lignesDe=T=>{const f={};for(const k of T.cles)K.noter(f,k,k[0]=='#'?T.reponse:{...T.reponse,bilan:false},T.jour,T.t);if(T.erreur)K.erreur(f,T.erreur[0],T.erreur[1],T.t);return f},note=T=>({f:T.f,r:T.r,t:T.t});
 // Vrai quand la note ne sert plus : lignes enregistrées, ou progression remise à zéro depuis
 const reunit=T=>{if(T.r!==gen())return true;const w=W();for(const k in T.f)w[k]=K.fusion(k,w[k],T.f[k]);return o.garde()!==false};
 const depose=(Q,q,z,T)=>{T={q,jour:auj(),t:Date.now(),r:Q.gen??gen(),...T};if(jugeable(q,z)){Q.attente=T;T.f=lignesDe(T);T.note=!!o.attente?.poser(note(T))}else ecrire(T);return T};
 // On écrit d'abord, on enlève la note ensuite, et seulement si l'écriture a réussi
 const solde=(Q,garder)=>{const T=Q?.attente;if(!T)return 0;Q.attente=null;if(reunit(T)&&(!garder||T.r!==gen()))o.attente?.oter();return 1};
 const noter=(Q,q,r,z)=>{if(Q.moteur)return noterMoteur(Q,q,r,z);const w=W(),premiere=!q.encore;
  // Bilan réussi sur une leçon jamais ouverte : inutile de la refaire depuis le début
  // Une réussite n'apaise que les points que la question testait, et seulement si l'app a vérifié la réponse
  const T=depose(Q,q,z,{cles:premiere?['#'+q.lecon,...(q.mot?[q.mot]:[])]:[],reponse:{...r,bilan:Q.bilan!=null&&r.genre!='choix'&&!w['#'+q.lecon]?.n},erreur:!r.juste&&z?[z.code,z.code=='personne'||z.code=='temps'||z.code=='genre'?(q.voisins||[]).find(v=>v.dit==z.dit)?.detail:'']:null,apaise:r.juste&&!r.oral?r.codes||E.points(q):[]});
  if(premiere)Q.fait.push({q,juste:!!r.juste,presque:!!r.presque,z,soi:!!(r.juste&&r.oral),aide:!!z?.aide});
  // Raté : une question du même type revient plus loin, avec une autre phrase
  if(!r.juste&&!r.presque&&Q.bilan==null&&(Q.rev=(Q.rev||0)+1)<=4){const n=E.question(q.lecon,Math.max(0,palier(q.lecon)-1),opts());if(n)Q.ex.splice(Math.min(Q.ex.length,Q.i+4),0,T.reprise={...n,encore:1})}};
 // Séance adaptative : le moteur dit quoi noter, puis choisit la question suivante
 const noterMoteur=(Q,q,r,z)=>{const x=Q.moteur.repondre(q,z||{juste:r.juste,presque:r.presque},{aide:!!z?.aide,oral:!!r.oral,choix:r.genre=='choix',ecrit:r.genre!='choix'});if(x.perime)return;const s=x.suivi;
  depose(Q,q,z,{cles:s.noter,reponse:s.reponse,erreur:s.erreur,apaise:s.apaise});
  if(s.noter.length)Q.fait.push({q,juste:!!s.reponse.juste,presque:!!s.reponse.presque,z,soi:!!(r.juste&&r.oral),aide:!!z?.aide});
  Q.x=x.explication;if(x.arret)Q.arret=x.arret;const n=Q.moteur.prochaine();if(n)Q.ex.push(n)};
 // « J'avais le même sens » : la réponse en attente devient un jugement de la personne, plafonné comme l'oral, puis s'écrit.
 // La même décision partout : suivi, bilan de la séance, moteur
 const memeSens=(Q,q)=>{const T=Q.attente;if(!T||T.q!==q)return 0;const J={...T,reponse:{juste:true,genre:q.genre,oral:1},erreur:null};J.f=lignesDe(J);
  // Trop tard, remise à zéro, ou décision impossible à noter : la réponse reste un échec, compté une fois
  if(T.r!==gen()||T.note&&!(o.attente.la()&&o.attente.changer(note(J)))){range(Q);return 0}
  Q.attente=J;solde(Q);
  const x=Q.fait.at(-1);if(x?.q===q){x.juste=true;x.presque=false;x.soi=true}
  if(Q.moteur){const y=Q.moteur.rejuger(q);if(!y.perime){Q.arret=y.arret;Q.ex.length=Q.i+1;const n=Q.moteur.prochaine();if(n)Q.ex.push(n)}}else if(T.reprise){const i=Q.ex.indexOf(T.reprise);if(i>Q.i)Q.ex.splice(i,1);Q.rev--}
  Q.essai=0;return 1};
 // L'app est cachée ou se ferme : la réponse s'écrit telle quelle, et le bouton disparaît puisque c'est décidé.
 // La note reste jusqu'au retour, au cas où cette écriture-là serait jetée
 const range=Q=>{if(solde(Q,1))document.querySelector('[data-memesens]')?.remove()};
 // Son coupé pendant une séance : ce qui s'écoute sort, question affichée comprise, sans être noté. Rend 0 s'il ne reste rien à faire
 const sourd=q=>!!q.lu?.audio||['dictee','ecoute'].includes(q.genre);
 const sansSon=Q=>{if(!Q.ex)return 1;if(Q.moteur){Q.moteur.regler({son:false});if(Q.r)Q.ex.length=Q.i+1;else if(sourd(Q.ex[Q.i]))Q.ex.length=Q.i;else return 1;const n=Q.moteur.prochaine();if(n)Q.ex.push(n)}else Q.ex=Q.ex.filter((q,i)=>i<Q.i||i==Q.i&&Q.r||!sourd(q));
  if(Q.i<Q.ex.length)return 1;if(!Q.fait.length)return 0;fin(Q);return 2};
 const regleMuet=(Q,v)=>Q.moteur?.regler({muet:v});
 const diff=z=>z.mots?z.mots.map(m=>m.faux?`<mark>${esc(m.texte)}</mark>`:esc(m.texte)).join(' '):esc(z.modele);
 const retour=(Q,z,rep,encore)=>{const q=Q.ex[Q.i],bon=z.juste,m=q.modele,f=$('rep');f.querySelectorAll('.aides,#ind,.sansvoix').forEach(x=>x.remove());f.querySelectorAll('.ltr').forEach(x=>x.hidden=true);f.querySelectorAll('#tuiles button,#choix button').forEach(x=>x.disabled=true);$('mot').disabled=true;$('mot').blur();o.bip(bon);
  const mal=(q.voisins||[]).find(v=>v.dit==z.dit&&v.code=='personne'),pm=mal?.detail?.split(' pour ')[0],ix=['je','tu, à un homme','tu, à une femme','il','elle','nous','vous','ils'].indexOf(pm);
  const rate=z.code!='vide';
  const div=document.createElement('div');div.className='ret '+(bon?'bon':'non');div.innerHTML=`<h3 tabindex="-1">${bon?(z.aide?'Juste, avec un indice':'Juste'):!rate?'La réponse':z.presque?'Presque':'Pas encore'}</h3>${bon?'':rate&&z.dit?`<p class="dit">${esc(z.dit)}</p>`:''}${z.note?`<p>${esc(z.note)}</p>`:''}
   ${bon&&!z.note&&q.genre!='dictee'&&q.genre!='ecoute'&&z.exact&&q.genre!='trou'?'':q.sens=='fr'?`<p class="mod">${esc(m.fr)}</p>`:`<p class="mod dz">${bon?esc(q.genre=='trou'?m.dz:z.modele):diff(z)}</p>`}
   ${m.ar&&q.genre!='conj'?`<p class="ar" lang="ar">${esc(m.ar)}</p>`:''}${q.sens=='fr'&&(q.lu.audio)?`<p class="dz">${esc(m.dz)}</p>`:''}${q.genre=='dictee'?`<p>${esc(m.fr)}</p>`:''}${son(m.ar)}
   ${!bon&&q.regle?`<p class="rg">${esc(q.regle)}</p>`:''}${!bon&&rate&&!encore&&Q.x?`${Q.x.contraste.length?face(Q.x.contraste):''}${Q.x.truc&&Q.x.truc!=q.regle?`<p class="rg">${esc(Q.x.truc)}</p>`:''}`:''}${q.doute&&!bon&&q.o?'<p class="doute">Forme construite avec la règle de l’Ouest, à confirmer avec ta famille.</p>':''}
   ${!bon&&q.o?.v&&!['mot'].includes(q.genre)?`<details ${ix>=0?'open':''}><summary>${esc(L.maj(L.V[q.o.v].fr.inf))}, toutes les personnes</summary>${tableau(q.o.v,q.o.t,{bon:q.o.s!=null?L.SUJETS[q.o.s][3]:q.o.p,mal:ix})}</details>`:''}
   ${!bon&&rate&&q.sens=='dz'&&!q.tuiles&&!z.choix&&Q.bilan==null&&!C.estArabe(rep)?`<button type="button" class="skip" data-chez>Chez nous, on le dit comme je l’ai écrit</button>`:''}${Q.attente?.q===q&&!bon&&rate?`<button type="button" class="skip" data-memesens>J’avais le même sens, dit autrement</button>`:''}`;
  $('rep').append(div);
  foot(bon||z.choix||Q.bilan!=null?`<button class="cta" data-suite>${Q.i+1<Q.ex.length?'Continuer':'Voir le résultat'}</button>`:`<div class="duo"><button class="ghost" data-suite>Continuer</button><button class="cta" data-refaire>Réécrire la phrase</button></div>`,'');
  div.querySelector('h3').focus({preventScroll:true});div.scrollIntoView({block:'nearest'});if(m.ar&&q.genre!='dictee'&&q.genre!='ecoute')say(m.ar)};
 // À voix haute : on dit, on compare, on se juge sur un point précis
 const oral=Q=>{const q=Q.ex[Q.i],f=$('rep');f.querySelectorAll('.aides,.ltr,#ind,#mot').forEach(x=>x.remove());micro.jette();
  const d=document.createElement('div');d.id='voixHaute';d.innerHTML=`<p class="haute">Dis-le à voix haute, puis compare.</p>${o.micB()} <button type="button" class="skip" data-ecrire>Je préfère écrire</button>${o.muetB()}`;f.append(d);foot('<button class="cta" data-compare>Comparer avec le modèle</button>')};
 const compare=Q=>{const q=Q.ex[Q.i],m=q.modele;micro.arreter();const pt=q.o?.v?`As-tu dit exactement « ${(q.attendu||q.ok[0])} » ?`:'As-tu dit la même chose ?';
  $('voixHaute').innerHTML=`<div class="ret"><p class="mod dz">${esc(m.dz)}</p>${m.ar?`<p class="ar" lang="ar">${esc(m.ar)}</p>`:''}${son(m.ar)}<button class="ghost" id="mine2" ${micro.url?'':'hidden'}>Me réécouter</button>${q.regle?`<p class="rg">${esc(q.regle)}</p>`:''}<p><b>${esc(pt)}</b></p></div>`;
  foot('<div class="trio"><button class="ghost" data-jug="0">Non</button><button class="ghost" data-jug="1">Presque</button><button class="cta" data-jug="2">Oui</button></div>');if(m.ar)say(m.ar)};
 const suite=Q=>{solde(Q);micro.jette();o.tais();if(++Q.i<Q.ex.length)return poser(Q);fin(Q)};

 // ---- Bilan de la séance : ce qui tient, ce qui se confond, quand ça revient
 const fin=Q=>{solde(Q);const f=Q.fait,ok=f.filter(x=>x.juste).length,soi=f.filter(x=>x.soi).length,aide=f.filter(x=>x.aide).length,sur=ok-soi,pl=(n,a,b)=>n>1?b:a,ids=[...new Set(f.map(x=>x.q.lecon))],w=W();$('pbar').style.width='100%';$('body').scrollTop=0;
  if(!Q.compte){Q.compte=1;const pts=Math.min(20,5+ok);o.gagne(pts);Q.pts=pts}
  const err=f.filter(x=>!x.juste&&x.z?.dit).slice(0,4),fb=K.faibles(w,2);
  $('ex').innerHTML=`<p class="eyebrow">${Q.titre?esc(Q.titre):'Séance terminée'}</p><h2 class="tt" tabindex="-1">${ok} sur ${f.length} du premier coup</h2>
   ${soi||aide?`<ul class="dont">${soi?`<li><b>${sur}</b> vérifiée${pl(sur,'','s')} par l’app</li><li><b>${soi}</b> que tu as jugée${pl(soi,'','s')} juste${pl(soi,'','s')} toi-même</li>`:''}${aide?`<li><b>${aide}</b> de plus avec un indice, non comptée${pl(aide,'','s')}</li>`:''}</ul>`:''}
   ${Q.bilan!=null?`<p class="but">${sur/f.length>=.8?'Cette étape tient. Tu peux passer à la suivante, les révisions reviendront toutes seules.':sur/f.length>=.5?'La base est là. Reprends les leçons marquées ci-dessous avant de continuer.':'Trop tôt pour cette étape : commence par les leçons ci-dessous.'}</p>`:''}
   <h3>Tes compétences</h3>${ids.filter(i=>E.PAR[i]&&w['#'+i]).map(id=>{const x=w['#'+id],n=etatDe(id),j=Math.round((Date.parse(x.d)-Date.parse(auj()))/864e5);return`<button class="cours" data-lecon="${id}"><span class="t">${esc(E.PAR[id].t)}<small>${K.ETATS[n]}, ${j<=0?'à reprendre aujourd’hui':j==1?'à revoir demain':`à revoir dans ${j} jours`}</small></span>${jauge(n)}</button>`}).join('')}
   ${err.length?`<h3>À retenir</h3>${err.map(x=>`<div class="li"><div class="m"><span class="dz">${esc(x.q.sens=='fr'?x.q.modele.fr:x.q.modele.dz)}</span><p>${esc(x.z.dit)}</p></div></div>`).join('')}`:''}
   ${fb.length?`<h3>Ce que tu confonds le plus</h3>${fb.map(b=>`<button class="cours" data-cible="${b.code}"><span class="t">${esc(b.nom)}<small>${b.c?'Surtout : '+esc(b.c):b.n+' fois'}</small></span><span aria-hidden="true">›</span></button>`).join('')}`:''}`;
  if(Q.arret&&E.PAR[Q.arret.lecon])$('ex').insertAdjacentHTML('beforeend',`<div class="tip"><p>${esc(K.NOMS[Q.arret.code]||'Cette règle')} : c’est revenu plusieurs fois, alors on l’a laissée de côté pour aujourd’hui. Relis la leçon, on y reviendra un autre jour.</p><button class="ghost" data-lecon="${Q.arret.lecon}">${esc(E.PAR[Q.arret.lecon].t)}</button></div>`);
  if(Q.bilan==null)$('ex').insertAdjacentHTML('beforeend',EP.invite());foot('<button class="cta" data-ferme>Terminer</button>');$('ex').querySelector('h2').focus({preventScroll:true})};

 // ---- Travailler une confusion
 const CIBLES={personne:l=>l.moteur||l.phrases||l.etat,temps:l=>l.moteur&&['pa-reg','pa-creux','pa-fin','impf','fut'].includes(l.id),negation:l=>['nie','pasencore','ra'].includes(l.id),genre:l=>['accord','participe','ra'].includes(l.id),article:l=>['article','montrer','poss'].includes(l.id),ordre:l=>l.moteur,manque:l=>l.moteur||l.type=='V',forme:l=>l.moteur||l.type=='V',ailleurs:l=>['encours','nta3','question'].includes(l.id),sens:l=>l.moteur,precis:l=>l.liste,mot:l=>l.type=='V'||l.moteur};
 const ciblees=code=>{const vues=E.LECONS.filter(l=>W()['#'+l.id]?.n&&CIBLES[code]?.(l));return(vues.length?vues:E.LECONS.filter(CIBLES[code]||(()=>false)).slice(0,3)).map(l=>l.id)};
 const lance=(ex,x={})=>ex.length?o.ouvre({kind:'meth',ex,fait:[],...x}):0;

 // ---- Conversation
 const conv=Q=>{const c=Q.c,t=c.tours[Q.i];$('pbar').style.width=Q.i/c.tours.length*100+'%';$('hearts').innerHTML='';
  const bulles=c.tours.slice(0,Q.i).map((x,i)=>`<div>${spk(x[1])}<span><b class="dz">${esc(x[0])}</b><p>${esc(x[2])}</p></span></div><div class="me"><span><b class="dz">${esc(Q.dits[i])}</b></span></div>`).join('');
  if(!t){const ok=Q.fait.filter(Boolean).length;K.noter(W(),'#'+c.id,{juste:ok>=c.tours.length-1,presque:true,genre:'conversation'},auj(),Date.now());if(!Q.compte){Q.compte=1;o.gagne(5+ok)}
   $('ex').innerHTML=`<h2 class="tt" tabindex="-1">${esc(c.t)}</h2><p class="but">${ok} réponse${ok>1?'s':''} sur ${c.tours.length} comprise${ok>1?'s':''} du premier coup.</p><div class="chat">${bulles}</div>`;foot(`<div class="duo"><button class="ghost" data-conv="${c.id}">Rejouer</button><button class="cta" data-ferme>Terminer</button></div>`);$('body').scrollTop=0;return}
  $('ex').innerHTML=`<p class="eyebrow">${esc(c.t)}</p><div class="chat">${bulles}<div class="new">${spk(t[1])}<span>${can(t[1])&&o.sonActif()?`<details><summary>Voir ce qui est dit</summary><b class="dz">${esc(t[0])}</b> <span class="ar" lang="ar">${esc(t[1])}</span><p>${esc(t[2])}</p></details>`:`<b class="dz">${esc(t[0])}</b><details><summary>Traduire</summary><p>${esc(t[2])}</p></details>`}</span></div></div>
   <form id="rep" class="q" autocomplete="off"><h2>${esc(t[3])}</h2><input class="inp" id="mot" type="text" enterkeyhint="send" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="ar-Latn" aria-label="Ta réponse en darija" placeholder="Ta réponse en darija"><div class="ltr" role="group" aria-label="Lettres du darija">${LETTRES.map(x=>`<button type="button" data-ltr="${x}">${x}</button>`).join('')}</div><div class="aides"><button type="button" class="skip" data-passe>Je ne sais pas</button></div><div id="cr" aria-live="polite"></div></form>`;
  foot('<button class="cta" id="ok" type="submit" form="rep" disabled>Répondre</button>');say(t[1]);load(t[5]);$('rep').scrollIntoView({block:'end'})};
 const repond=(Q,rep)=>{const c=Q.c,t=c.tours[Q.i],q={ok:t[4].split('|'),ar:t[5],voisins:[]},z=C.darija(rep,q);
  if(Q.i in Q.fait===false)Q.fait[Q.i]=z.juste;if(z.juste){Q.dits[Q.i]=rep;o.bip(true)}else{K.erreur(W(),z.code,'',Date.now());o.bip(false)}
  if(t[7]&&E.PAR[t[7]]&&!Q.nots?.[Q.i]){(Q.nots??={})[Q.i]=1;K.noter(W(),'#'+t[7],{juste:z.juste,presque:!z.juste,genre:'conversation'},auj(),Date.now());o.garde()}
  $('rep').querySelectorAll('.aides,.ltr').forEach(x=>x.remove());$('mot').disabled=true;
  $('cr').innerHTML=`<div class="ret ${z.juste?'bon':'non'}"><h3 tabindex="-1">${z.juste?'Compris':z.code=='vide'?'Une réponse possible':'Je ne suis pas sûr de te comprendre'}</h3>${!z.juste&&z.code!='vide'?`<p class="dit">${esc(z.dit)}</p><p>Ta phrase est peut-être correcte autrement. Une réponse possible :</p>`:z.juste&&C.ecart(rep,q.ok[0])>.5?'<p>On dirait aussi :</p>':''}<p class="mod dz">${esc(q.ok[0])}</p><p class="ar" lang="ar">${esc(t[5])}</p><p>${esc(t[6])}</p>${son(t[5])}</div>`;
  if(!z.juste)Q.dits[Q.i]=q.ok[0];foot('<button class="cta" data-tour>Continuer</button>');$('cr').scrollIntoView({block:'end'});say(t[5])};

 // ---- Répéter avec la voix (shadowing)
 const ombre=Q=>{const x=Q.items[Q.i];$('pbar').style.width=Q.i/Q.items.length*100+'%';$('hearts').innerHTML='';micro.jette();$('body').scrollTop=0;
  if(!x){$('ex').innerHTML='<h2 class="tt" tabindex="-1">Série terminée</h2><p class="but">Refais-la demain, d’abord sans regarder le texte. L’app ne note pas ta prononciation : aucune technologie disponible ici ne sait juger l’accent de Mosta. Ta famille, oui.</p>';return foot('<button class="cta" data-ferme>Terminer</button>')}
  $('ex').innerHTML=`<p class="eyebrow">Répéter avec la voix, ${Q.i+1} sur ${Q.items.length}</p><h2>Écoute, puis parle en même temps que la voix.</h2><div class="pas"><button class="ghost large" data-say="${esc(x[1])}">${svg('play')}1. Écoute</button><button class="ghost large" data-say="${esc(x[1])}" data-slow="1">${svg('play')}2. Lentement, avec la voix</button><button class="ghost large" data-say="${esc(x[1])}">${svg('play')}3. À vitesse normale, avec la voix</button></div>
   <details><summary>Voir le texte</summary><p class="ask">${esc(x[0])}</p><p class="ar arq" lang="ar">${esc(x[1])}</p><p class="sfr">${esc(x[2])}</p></details><div class="row" id="repO">${o.micB()}<button class="ghost" id="mine2" hidden>Me réécouter</button></div>`;
  foot('<button class="cta" data-ombresuite>Phrase suivante</button>');say(x[1])};

 // ---- Tableau des verbes
 const verbes=Q=>{const v=L.V[Q.v],t=Q.t;$('pbar').style.width='0%';$('hearts').innerHTML='';const T=[['pres','Présent'],['past','Passé'],['fut','Futur'],['impf','Imparfait'],['cont','En cours'],['imp','Ordre']];const ok=v.passeSeul&&['cont','impf'].includes(t)?'pres':t;
  $('ex').innerHTML=`<button class="skip" data-retour>← Tous les cours</button><h2 class="tt" tabindex="-1">Les verbes</h2><label class="fld" for="vb">Verbe</label><select class="inp" id="vb">${Object.values(L.V).sort((a,b)=>a.fr.inf.localeCompare(b.fr.inf,'fr')).map(x=>`<option value="${x.id}" ${x.id==Q.v?'selected':''}>${esc(x.fr.inf)} (${esc(x.past[3])})</option>`).join('')}</select>
   <div class="seg fil tps">${T.map(([k,n])=>`<button data-tps="${k}" aria-pressed="${k==ok}" ${k=='imp'&&!v.imp?'disabled':''}>${n}</button>`).join('')}</div>${ok=='imp'?'':`<label class="coche"><input type="checkbox" id="vneg" ${Q.neg?'checked':''}>Forme négative</label>`}
   ${tableau(v.id,ok,{neg:Q.neg})}${v.note?`<p class="rg">${esc(v.note)}</p>`:''}<p class="doute">${v.sur=='A'?'Forme caractéristique relevée dans une étude sur Mostaganem ou Oran.':'Construit avec la règle décrite par ces études. À confirmer avec ta famille.'}</p>`;foot('<button class="cta" data-ferme>Fermer</button>')};

 const montre=Q=>{if(Q.stage=='ep')return EP.montre(Q);if(Q.stage=='lecon')return lecon(Q,Q.id);if(Q.stage=='conv')return conv(Q);if(Q.stage=='ombre')return ombre(Q);if(Q.stage=='verbes')return verbes(Q);return poser(Q)};
 const ouvreLecon=id=>o.ouvre({kind:'meth',stage:'lecon',id,fait:[]});
 // ---- Boutons. Renvoie vrai si le clic était pour nous
 const clic=(d,b,Q)=>{const q=Q?.ex?.[Q.i];if(EP.clic(d,b,Q))return 1;
  if(d.planBudget!=null){const v=String(d.planBudget);if(!Q&&['5','10','15'].includes(v)){planBudget=+v;dJour()}return 1}
  if(d.planLancer!=null){if(Q)return 1;const l=semaine().jours[0].activites;if(l.length)adapte({seulement:l},{titre:'Planning du jour'});return 1}
  if(b.id=='seance'){adapte({plan:semaine(),taille:QUESTIONS[planBudget]},{titre:'Séance du jour'});return 1}
  if(d.lecon){ouvreLecon(d.lecon);return 1}
  if(d.filtre){filtre=d.filtre;dCours();return 1}
  if(d.bilan!=null){const ls=E.LECONS.filter(l=>l.e==+d.bilan),ids=[...ls,...ls.filter(l=>l.type!='V')].slice(0,ls.length>10?12:10).map(l=>l.id);lance(E.serie(ids,ids.map(()=>3),opts()),{bilan:+d.bilan,titre:'Bilan de l’étape '+(+d.bilan+1)});return 1}
  if(d.cible!=null){const code=d.cible,n=W()['!'+code]?.n;if(Object.hasOwn(K.NOMS,code)&&Number.isFinite(n)&&n>0)adapte({cible:{code,lecons:ciblees(code)},taille:8},{titre:K.NOMS[code]});return 1}
  if(d.conv){o.ouvre({kind:'meth',stage:'conv',c:E.conversations.find(c=>c.id==d.conv),dits:[],fait:[]});return 1}
  if(d.ombre!=null){const l=E.PAR[d.ombre],src=l?[l]:E.LECONS.filter(x=>W()['#'+x.id]?.n),x=(src.length?src:E.LECONS.slice(0,4)).flatMap(l=>l.ex||l.mots.map(m=>[m[3],m[4],m[5]])).filter(e=>can(e[1])).sort(()=>Math.random()-.5).slice(0,l?12:8);if(x.length)o.ouvre({kind:'meth',stage:'ombre',items:x,fait:[]});return 1}
  if(d.verbes!=null){o.ouvre({kind:'meth',stage:'verbes',v:'khdem',t:'pres',neg:false,fait:[]});return 1}
  if(d.dictees!=null){const v=E.LECONS.filter(l=>W()['#'+l.id]?.n),src=(v.length?v:E.LECONS.slice(0,4)).flatMap(l=>(l.ex||l.mots.map(m=>[m[3],m[4],m[5]])).map(e=>({l,e}))).filter(x=>audio(x.e[1])).sort(()=>Math.random()-.5).slice(0,8);
   lance(src.map(({l,e},i)=>({genre:i%2?'ecoute':'dictee',sens:i%2?'fr':'dz',h:i%2?'Que veut dire cette phrase ?':'Écris ce que tu entends',lu:{audio:e[1]},ok:[e[0]],ar:e[1],fr:[e[2]],voisins:[],regle:'',modele:{dz:e[0],ar:e[1],fr:e[2]},libre:i%2==1,lecon:l.id})),{titre:'À l’oreille'});return 1}
  if(Q?.kind!='meth')return 0;
  if(d.retour!=null){o.ferme();return 1}if(d.ferme!=null){o.ferme();return 1}
  if(d.entrainer){lance(habille(E.lecon(d.entrainer,opts())),{titre:E.PAR[d.entrainer].t});return 1}
  if(d.ltr){const i=$('mot'),a=i.selectionStart??i.value.length,z=i.selectionEnd??a;i.value=i.value.slice(0,a)+d.ltr+i.value.slice(z);i.focus();i.setSelectionRange(a+d.ltr.length,a+d.ltr.length);$('ok').disabled=false;return 1}
  if(d.aide!=null){indice(Q);return 1}if(d.oral!=null){oral(Q);return 1}if(d.choisir!=null){Q.choisir=Q.i;q.choix??=WahChoix.proposer(q);if(q.choix)poser(Q);else b.outerHTML='<span class="skip">Pas de choix pour cette phrase</span>';return 1}if(d.qc!=null){choisit(Q,+d.qc);return 1}if(d.compare!=null){compare(Q);return 1}
  if(d.passe!=null){if(Q.stage=='conv')repond(Q,'');else corriger(Q,'');return 1}
  if(d.jug!=null){const g=+d.jug;noter(Q,q,{juste:g==2,presque:g==1,genre:'oral',oral:1},null);suite(Q);return 1}
  if(d.suite!=null){Q.essai=0;suite(Q);return 1}
  if(d.refaire!=null){Q.essai=1;const m=$('mot');$('rep').querySelectorAll('.ret').forEach(x=>x.remove());$('rep').querySelectorAll('.ltr').forEach(x=>x.hidden=false);m.disabled=false;m.value='';foot('<button class="cta" id="ok" type="submit" form="rep" disabled>Vérifier</button>');if($('tuiles')){Q.pris=[];etalT(Q)}else m.focus();return 1}
  if(d.tu!=null){Q.pris.push(+d.tu);etalT(Q);return 1}if(d.ot!=null){Q.pris.splice(+d.ot,1);etalT(Q);return 1}
  if(d.ecrire!=null){Q.ecrit=1;poser(Q);return 1}
  if(d.chez!=null){o.etat().mine['p:'+q.modele.dz]={v:Q.r.rep,t:Date.now()};o.garde();b.outerHTML='<p>Noté. Ta version sera acceptée la prochaine fois.</p>';return 1}
  if(d.memesens!=null){if(memeSens(Q,q)){b.outerHTML='<p>D’accord : compté juste, d’après toi.</p>';foot(`<button class="cta" data-suite>${Q.i+1<Q.ex.length?'Continuer':'Voir le résultat'}</button>`)}return 1}
  if(d.tour!=null){Q.i++;conv(Q);return 1}if(d.ombresuite!=null){Q.i++;ombre(Q);return 1}
  if(d.tps){Q.t=d.tps;verbes(Q);return 1}
  return 0};
 const envoie=Q=>{const v=$('mot')?.value.trim();if(!v||$('mot').disabled)return;Q.stage=='conv'?repond(Q,v):corriger(Q,v)};
 const change=(e,Q)=>{if(Q.stage=='ep')return EP.change(e,Q);if(e.id=='vb'){Q.v=e.value;verbes(Q)}if(e.id=='vneg'){Q.neg=e.checked;verbes(Q)}};
 const compte=()=>{const n=E.LECONS.map(l=>etatDe(l.id));return{solides:n.filter(x=>x>=3).length,acquis:n.filter(x=>x==4).length,sur:n.length}};
 // Haut de l'onglet Réviser
 const revise=()=>{const w=W(),d=K.dues(w,auj()).filter(k=>E.PAR[k.slice(1)]),c=compte(),vus=E.LECONS.filter(l=>w['#'+l.id]?.n).length;
  return`<div class="box"><h3 style="margin-top:0">Ce que tu sais vraiment</h3><div class="st"><div><b>${c.acquis}</b>acquises</div><div><b>${c.solides-c.acquis}</b>solides</div><div><b>${vus-c.solides}</b>en cours</div><div><b>${c.sur-vus}</b>à découvrir</div></div>${d.length?`<div class="row" style="margin-top:16px"><button class="cta" data-dues>Revoir ${d.length>1?`les ${Math.min(10,d.length)} compétences`:'la compétence'} du jour</button></div>`:vus?'<p style="margin-top:12px">Rien à revoir aujourd’hui : tes prochaines révisions arrivent au bon moment.</p>':'<p style="margin-top:12px">Fais ta première séance : tes révisions se rempliront ici.</p>'}</div>
  ${WahCarnet.rendu(w,esc)}
  ${o.sonActif()?`<div class="box"><h3 style="margin-top:0">L’oreille et la voix</h3><div class="row"><button class="ghost" data-dictees>Dictée et compréhension</button><button class="ghost" data-ombre="">Répéter avec la voix</button></div></div>`:''}`};
 const reviserDues=()=>{const ids=K.dues(W(),auj()).map(k=>k.slice(1)).filter(id=>E.PAR[id]).slice(0,10),l=[...ids,...(ids.length<5?ids:[])];lance(habille(E.serie(l,l.map(id=>Math.max(1,palier(id))),opts())),{titre:'Révision'})};
 return{sansSon,regleMuet,solde,range,dJour,dEp:EP.dAccueil,dScenes:EP.dScenes,jeux:EP.jeux,aRevoir:()=>K.dues(W(),auj()).filter(k=>E.PAR[k.slice(1)]).length,dCours,montre,clic:(d,b,Q)=>d.dues!=null?(reviserDues(),1):clic(d,b,Q),envoie,change,compte,revise,suite}};
return{creer}})();
