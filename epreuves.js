// Les épreuves : on écoute, on parle, on agit, sans clavier. Contenu dans epreuves-contenu.js.
// Reçoit de seance.js les mêmes outils (o). État gardé dans S.w : « @épreuve » (parties) et « ~question » (réponses de la famille).
const WahEpreuves=(()=>{
const alea=l=>l[Math.floor(Math.random()*l.length)],melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// ---- Parties calculées sans écran (testées dans tests/epreuves.test.mjs)
const LARG=7,PAS_=[[0,-1],[1,0],[0,1],[-1,0]]; // nord, est, sud, ouest
const trajet=P=>{for(let essai=0;essai<4000;essai++){
  let x=3,y=6,cap=0,ok=true;const vus=new Set([x+','+y]),etapes=[],reps=melange(P.REPERES),poses=[];
  const avance=()=>{x+=PAS_[cap][0];y+=PAS_[cap][1];if(x<0||y<0||x>=LARG||y>=LARG||vus.has(x+','+y))ok=false;vus.add(x+','+y)};
  const sortes=melange(['tourne','tourne','apres','apres','droit']);if(sortes[0]=='tourne'&&Math.random()<.5)sortes.reverse();
  for(const s of sortes){const cote=alea(['g','d']),tourne=()=>{cap=(cap+(cote=='d'?1:3))%4;avance()};
   if(s=='droit'){avance();etapes.push({dit:alea(P.t),coups:['t']})}
   else if(s=='tourne'){tourne();etapes.push({dit:P[cote],coups:[cote]})}
   else{const r=reps.pop(),n=1+Math.floor(Math.random()*2),coups=[];for(let i=0;i<n;i++){const a=[x,y];avance();coups.push('t');if(i==n-1)poses.push({r,x:(a[0]+x)/2,y:(a[1]+y)/2,cap})}tourne();coups.push(cote);etapes.push({dit:P.apres(cote,r),coups})}
   if(!ok)break}
  if(ok){const pris=new Set(poses.map(p=>p.x+','+p.y));for(const r of reps)for(let k=0;k<60;k++){const a=1+Math.floor(Math.random()*(LARG-2)),b=.5+Math.floor(Math.random()*(LARG-1));if(!pris.has(a+','+b)&&poses.every(p=>Math.abs(p.x-a)+Math.abs(p.y-b)>1)&&!(vus.has(a+','+(b-.5))&&vus.has(a+','+(b+.5)))){poses.push({r,x:a,y:b,cap:0,leurre:1});pris.add(a+','+b);break}}return{etapes,poses,fin:[x,y]}}}
 throw Error('aucun trajet')};
const courses=(n,M,QTE=EPREUVES.QTE)=>{const poids=melange(M.POIDS).slice(0,!M.POIDS.length?0:n>3?2:Math.random()<.5?2:1).map(p=>({p,q:alea(QTE)}));
 // Au café, chacun commande une chose
 const l=M.tour?[...new Set(M.PIECE.map(p=>p[4]))].map(v=>({p:alea(M.PIECE.filter(p=>p[4]==v))})):[...poids,...melange(M.PIECE).slice(0,n-poids.length).map(p=>({p}))],m=l.find(x=>!x.q&&M.peutManquer.includes(x.p[0]))||null,prix=alea(M.prix.slice(1)),bas=M.nego?M.prix.filter(p=>p[0]<prix[0]&&prix[0]-p[0]<=100):[];
 return{liste:M.tour?l:melange(l),manque:Math.random()<.7?m:null,prix,baisse:bas.length?alea(bas):null}};
const memeListe=(a,b)=>a.length==b.length&&a.every(x=>b.some(y=>x.p[0]==y.p[0]&&(x.q?.[0]||0)==(y.q?.[0]||0)));
const convient=(L,cible,reglage)=>L.phrase(reglage).dz.some(d=>L.phrase(cible).dz.includes(d));
// Tuiles : les mots de la réponse et des mots voisins qui changent le sens
const tuiles=q=>{const n=s=>s.replace(/[?!.,؟]/g,'').split(' ').filter(Boolean),M=n(q.ok[0]),bas=new Set(M.map(x=>x.toLowerCase())),I=[];for(const v of melange(q.voisins||[]))for(const d of v.dz)for(const m of n(d))if(!bas.has(m.toLowerCase())&&!I.some(x=>x.toLowerCase()==m.toLowerCase()))I.push(m);return M.length>1&&M.length<8&&I.length?melange([...M,...I.slice(0,M.length<4?3:2)]):null};

// Répartit assembler, parler et écrire : la forme la moins utilisée d'abord, jamais trois fois la même de suite
const habille=ex=>{const n={tuiles:0,voix:0,'':0},der=[];return ex.map(q=>{if(q.sens!='dz'||['dictee','ecoute'].includes(q.genre)||q.forme!=null){der.push(null);return q}
 const t=['trou','mot','conj'].includes(q.genre)?null:tuiles(q),l=melange(['voix','',...(t?['tuiles']:[])]).filter(f=>!(der.length>1&&der.at(-1)===f&&der.at(-2)===f)).sort((a,b)=>n[a]-n[b]),f=l[0];n[f]++;der.push(f);return f=='tuiles'?{...q,forme:f,tuiles:t}:f?{...q,forme:f}:q})};

const creer=o=>{
 const{$,esc,svg,foot,can}=o,E=WahExercices,L=WahLangue,K=WahSuivi,P=EPREUVES,W=()=>o.etat().w,auj=()=>o.jour(),dit=(ar,v)=>o.sonActif()&&can(ar,v),nomV=v=>P.PERSOS[v];
 // Le visage d'un personnage : son initiale, sa couleur
 const tete1=(v,g)=>`<span class="tetep t-${v}${g?' g':''}" aria-hidden="true">${esc(nomV(v).split(' ').at(-1)[0].toUpperCase())}</span>`;
 const ici=Q=>o.courant()==Q,apres=(Q,ms,f)=>{const c=Q.pas=(Q.pas||0);setTimeout(()=>{if(ici(Q)&&Q.pas==c)f()},ms)},cran=Q=>{Q.pas=(Q.pas||0)+1;o.tais()};
 const attends=ms=>new Promise(r=>setTimeout(r,ms));
 // Dit plusieurs phrases à la suite ; s'arrête si on change d'écran
 const avec=(x,v)=>Object.assign([...x],{v}),enchaine=async(Q,l,lent)=>{o.tais();const c=Q.pas,j=Q.voixNo=(Q.voixNo||0)+1;for(const x of l){if(!ici(Q)||Q.pas!=c||Q.voixNo!=j)return false;await o.say(x[1],lent,x.v);await attends(320)}return ici(Q)&&Q.pas==c&&Q.voixNo==j};
 const vague='<span class="vague" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
 const tete=(t,Q)=>{$('hearts').innerHTML='';$('hearts').removeAttribute('aria-label');$('body').scrollTop=0;$('pbar').style.width=t*100+'%'};
 const partie=(id,m)=>{const a=W()['@'+id]||{n:0},r={n:a.n+1,t:Date.now(),d:auj(),m,a:a.m??null};W()['@'+id]=r;return r};
 const noteOral=(cle,juste)=>K.noter(W(),cle,o.muet()?{juste,presque:!juste,genre:'choix'}:{juste,presque:!juste,genre:'oral',oral:1},auj(),Date.now());
 // Sans parler : la bonne phrase parmi des phrases qui lui ressemblent (choix.js). fini(juste) reprend le scénario
 const qcm=(Q,ou,[dz,ar,fr],fini,x={})=>{const l=WahChoix.proposer({ok:x.ok||[dz],ar,voisins:[]},{faux:x.faux||[]});if(!l)return false;Q.qc={l,fini,m:[dz,ar,fr]};
  ou.innerHTML=`${fr&&!x.tait?`<p class="veut">Tu veux dire : <b>${esc(fr)}</b></p>`:''}<div class="opts" id="choix">${l.map((y,i)=>`<button type="button" class="opt dz" data-qe="${i}">${esc(y.dz)}</button>`).join('')}</div><div id="rqc" aria-live="polite"></div>${o.muetB()}`;foot('');return true};
 const choisit=(Q,i)=>{const c=Q.qc,x=c?.l[i];if(!x||c.pris)return;c.pris=1;c.ok=x.juste;o.tais();o.bip(x.juste);$('choix').querySelectorAll('.opt').forEach((b,k)=>{b.disabled=true;if(c.l[k].juste)b.classList.add('good');else if(k==i)b.classList.add('bad')});$('ex').querySelector('.sansvoix')?.remove();
  $('rqc').innerHTML=`<div class="ret ${x.juste?'bon':'non'}">${x.juste?'':`<p class="dit">${esc(x.dit)}</p>`}${modele([c.m[0],c.m[1],c.m[2]||''],!c.m[2])}</div>`;foot('<button class="cta" data-qs>Continuer</button>');$('rqc').scrollIntoView({block:'nearest'});if(dit(c.m[1]))o.say(c.m[1])};
 // La même chose avec un détail changé, puis l'autre, puis les deux
 const croise=(f,a,a2,b,b2)=>[f(a2,b),f(a,b2),f(a2,b2)].map(y=>({dz:y[0],dit:`« ${y[0]} » : ${y[2]}.`}));
 const paye=(Q,n)=>{if(!Q.compte){Q.compte=1;o.gagne(n)}};
 const juge=(a,b,c)=>`<div class="${c?'trio':'duo'}"><button class="ghost" data-ej="0">${a}</button>${c?`<button class="ghost" data-ej="1">${b}</button><button class="cta" data-ej="2">${c}</button>`:`<button class="cta" data-ej="2">${b}</button>`}</div>`;
 const modele=([dz,ar,fr],petit,v)=>`<div class="mdl">${can(ar,v)?o.spk(ar,v):''}<div><p class="mod dz">${esc(dz)}</p><p class="ar" lang="ar">${esc(ar)}</p>${petit?'':`<p>${esc(fr)}</p>`}</div></div>`;
 const fin=(Q,titre,corps,rejoue)=>{cran(Q);tete(1);$('ex').innerHTML=`<h2 class="tt" tabindex="-1">${titre}</h2>${corps}`;const sv=Q.sc&&conseil(Q.sc);foot(`<div class="duo"><button class="ghost" ${Q.sc?`data-sc="${Q.sc}"`:`data-ep="${Q.ep}"`}>Recommencer</button>${sv?`<button class="cta" data-sc="${sv.id}">Scénario suivant</button></div><button class="skip" data-epf>Terminer</button>`:'<button class="cta" data-epf>Terminer</button></div>'}`);$('ex').querySelector('h2').focus({preventScroll:true});o.garde()};

 // ---- Catalogue
 const convs=()=>E.conversations,PIC={direct:'<path d="M4 5h16v11H9l-5 4z"/>',tel:'<path d="M6 4h4l2 5-2.500 1.500a11 11 0 0 0 4 4L15 12l5 2v4a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z"/>',marche:'<path d="M5 9h14l-1.500 11h-11zM9 9V7a3 3 0 0 1 6 0v2"/>',chemin:'<path d="M7 20v-6a4 4 0 0 1 4-4h7M14 6l4 4-4 4"/>',rdv:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>'};
 const GROUPES=[['tel','Au téléphone'],['ville','En ville'],['maison','En famille']],DUREE={direct:'3 min',marche:'5 min',chemin:'3 min',rdv:'4 min'};
 const VILLE=['k-souk','k-cafe','k-taxi','k-perdu','k-pharmacie'];
 const SC=[...convs().map(c=>{const[v,,tel]=P.DIRECT.qui[c.id];return{id:c.id,type:'direct',tel,v,t:c.t,sous:c.but,e:c.e,g:tel?'tel':VILLE.includes(c.id)?'ville':'maison'}}),...P.COURSES.map((c,i)=>({id:c.id,type:'marche',v:c.dem({p:[0,0,0,0,'ami']}),t:c.t,sous:c.sous+'.',e:i+1,g:'ville'})),...P.CHEMINS.map((c,i)=>({id:c.id,type:'chemin',v:c.v,t:c.nom,sous:c.sous+'.',e:i+1,g:'ville'})),{id:'r-rdv',type:'rdv',v:'ami',t:'Trois rendez-vous',sous:'Écoute, note le jour, l’heure et le lieu.',e:2,g:'tel'}].sort((a,b)=>a.e-b.e);
 const joue=id=>W()['@'+id]?.n||(id[0]=='k'?W()['#'+id]?.o||0:0),NIV=['Facile','Facile','Moyen','Moyen','Avancé','Avancé'];
 // Le prochain : le plus simple pas encore joué, en changeant de genre d'une fois sur l'autre
 const conseil=apres=>{const der=apres||W()['@dernier']?.m,ty=SC.find(s=>s.id==der)?.type,l=SC.filter(s=>s.id!=der).map((s,i)=>({s,p:joue(s.id)*100+s.e*2+(s.type==ty?3:0)+i/100}));return l.sort((a,b)=>a.p-b.p)[0].s};
 const icone=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
 const grande=s=>`<button class="ep grand sg-${s.g}" data-sc="${s.id}"><span class="epv">${tete1(s.v,1)}${icone(PIC[s.tel?'tel':s.type])}</span><b>${esc(s.t)}</b><small>${esc(s.sous)} ${DUREE[s.type]}</small></button>`;
 const rangee=s=>{const n=joue(s.id);return`<button class="sce" data-sc="${s.id}">${tete1(s.v)}<span class="t"><b>${esc(s.t)}</b><small>${esc(s.sous)}</small></span><span class="etq${n?' vu':''}">${n?'Joué':NIV[s.e]}</span></button>`};
 let groupe='tout';
 const CARTES=[['reflexe','Réflexe',()=>'Dis la phrase avant la fin du temps.','<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.500 2M9.500 3h5"/>'],
  ['machine','La machine à phrases',()=>'Retrouve qui parle, quand, oui ou non.','<path d="M5 7h14M5 12h14M5 17h14"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="17" r="2"/>'],
  ['duo','À deux',()=>'Avec quelqu’un de ta famille, un seul téléphone.','<circle cx="8.500" cy="9" r="3"/><circle cx="16" cy="10" r="2.500"/><path d="M3 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M15 14.500c3 0 5.500 1.500 5.500 4.500"/>']];
 const carte=c=>`<button class="ep ep-${c[0]}" data-ep="${c[0]}">${icone(c[3])}<b>${esc(c[1])}</b><small>${esc(c[2]())}</small></button>`;
 const dAccueil=()=>{const s=conseil(),n=SC.filter(x=>joue(x.id)).length;$('epreuves').innerHTML=`<div class="titre2"><h2 class="sec">À vivre maintenant</h2><button class="skip" data-tab="sce">Les ${SC.length} scénarios</button></div>${grande(s)}`;return{joues:n,sur:SC.length}};
 const dScenes=()=>{const n=SC.filter(x=>joue(x.id)).length,l=SC.filter(x=>groupe=='tout'||x.g==groupe);
  $('t-sce').innerHTML=`<h2>Scénarios</h2><p class="intro">On te parle, ${o.muet()?'tu choisis ta réponse':'tu réponds à voix haute'}. ${n} joué${n>1?'s':''} sur ${SC.length}.</p>${o.muetB()}${o.sonActif()?'':'<p class="secp">Le son est coupé : le texte s’affiche à la place des voix.</p>'}<div class="seg fil" role="group" aria-label="Filtrer">${[['tout','Tout'],...GROUPES].map(([k,t])=>`<button data-gr="${k}" aria-pressed="${groupe==k}">${t}</button>`).join('')}</div>${groupe=='tout'?grande(conseil()):''}${GROUPES.filter(g=>groupe=='tout'||g[0]==groupe).map(([k,t])=>`<h3>${t}</h3>${l.filter(x=>x.g==k).map(rangee).join('')}`).join('')}`};
 const jeux=()=>`<div class="eps trois">${CARTES.map(carte).join('')}</div>`;
 const invite=()=>`<h3>Et maintenant, sans clavier</h3>${grande(conseil())}`;
 const ouvre=(ep,x={})=>o.ouvre({kind:'meth',stage:'ep',ep,fait:[],pas:0,...x});
 const lance=id=>{if(id=='reflexe')return ouvre('reflexe',{i:-1});if(id=='machine')return ouvre('machine',{mode:'defi',i:-1});if(id=='duo')return ouvre('duo',{menu:1})};
 const lanceSc=id=>{const s=SC.find(x=>x.id==id),x={sc:id,lieu:s.g};if(s.type=='direct')return ouvre('direct',{...x,c:E.convPar?.[id]||convs().find(c=>c.id==id),i:-1});
  if(s.type=='marche'){const M=P.COURSES.find(c=>c.id==id);return ouvre('marche',{...x,M,ph:'liste',...courses(joue(id)>1?4:3,M),panier:[],essais:0,dits:0})}
  if(s.type=='chemin'){const C=P.CHEMINS.find(c=>c.id==id);return ouvre('chemin',{...x,C,...trajet(C),i:0,k:0,err:0,x:3,y:6,cap:0,rot:0,dits:0})}
  return ouvre('rdv',{...x,i:-1,l:P.RDV.L.map(r=>({v:r.v,m:alea(r.m)}))})};
 const finSc=(Q,m)=>{partie(Q.sc,m);W()['@dernier']={n:1,t:Date.now(),m:Q.sc}};

 // ---- 1. En direct : l'autre parle, on répond à voix haute
 const mn=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const direct=Q=>{const c=Q.c,t=c.tours[Q.i],[v,fait,tel]=P.DIRECT.qui[c.id],nom=nomV(v);Q.v=v;cran(Q);tete(Math.max(0,Q.i)/c.tours.length);
  if(Q.i<0){$('ex').innerHTML=`<div class="appel">${tete1(v,1)}<h2 class="tt" tabindex="-1">${esc(nom)}</h2><p>${esc(fait)}</p><p class="pt">${o.muet()?'Tu entends, puis tu choisis ta réponse. Elles se ressemblent : lis bien.':'Tu entends, tu réponds à voix haute, puis tu compares. Le texte n’apparaît qu’après.'}</p>${o.muetB()}</div>`;if(tel&&o.sonActif())o.sonne();return foot(`<button class="cta" data-ed="go">${tel?'Décrocher':'Commencer'}</button><button class="skip" data-conv="${c.id}">Répondre par écrit</button>`)}
  if(!t){const ok=Q.fait.filter(x=>x==2).length;noteOral('#'+c.id,ok>=c.tours.length-1);finSc(Q,ok);paye(Q,5+ok);const r=c.tours.filter((_,i)=>Q.fait[i]<2);
   return fin(Q,ok==c.tours.length?'Tu as tenu toute la conversation':`${ok} réponse${ok>1?'s':''} sur ${c.tours.length}`,`<p class="but">${esc(nom)}, ${mn((Date.now()-Q.t0)/1000)} de conversation${Q.redit?`, ${Q.redit} fois « 3awed »`:''}.</p>${r.length?`<h3>À redire</h3>${r.map(x=>modele([x[4].split('|')[0],x[5],x[6]])).join('')}`:''}<details><summary>Toute la conversation</summary>${c.tours.map(x=>modele([x[0],x[1],x[2]],0,v)+modele([x[4].split('|')[0],x[5],x[6]])).join('')}</details>`)}
  const son=dit(t[1],v);
  $('ex').innerHTML=`<div class="appel en"><p class="qui">${tete1(v)}<b>${esc(nom)}</b><span id="chrono">${mn((Date.now()-Q.t0)/1000)}</span></p><div class="parle" id="parle">${vague}</div>${son?'':modele([t[0],t[1],t[2]])}
   <div class="tour" id="tour" ${son?'hidden':''}><p>À toi</p><h2 tabindex="-1">${esc(t[3])}</h2><div class="temps"><i id="temps"></i></div><p id="aideD" aria-live="polite"></p><div id="qcD">${o.muet()?'':o.muetB()}</div></div>
   ${son?`<div class="redis"><button class="ghost" data-ed="redit"><b>3awed</b><small>Répète</small></button><button class="ghost" data-ed="lent"><b>Bel-3qel</b><small>Doucement</small></button></div>`:''}</div>`;
  foot(o.muet()?'':'<button class="cta" data-ed="dit">J’ai répondu</button>');
  const c0=Q.pas,tic=()=>{if(!ici(Q)||Q.pas!=c0||!$('chrono'))return;$('chrono').textContent=mn((Date.now()-Q.t0)/1000);setTimeout(tic,1000)};tic();
  if(son)parle(Q,false);else tour(Q)};
 const parle=async(Q,lent)=>{const t=Q.c.tours[Q.i];$('parle')?.classList.add('on');const ok=await enchaine(Q,[avec(t,Q.v)],lent);if(!ok)return;$('parle')?.classList.remove('on');tour(Q)};
 const tour=Q=>{if(!$('tour'))return;$('tour').hidden=false;
  if(o.muet()){const t=Q.c.tours[Q.i];$('tour').querySelector('.temps').hidden=true;$('tour').querySelector('h2').textContent=t[6]; // le sens exact, sinon deux réponses conviendraient
   if(Q.qc?.t==t&&$('choix'))return;const ok=t[4].split('|');if(qcm(Q,$('qcD'),[ok[0],t[5],t[6]],bon=>repondu(Q,bon?2:0),{ok,tait:1})){Q.qc.t=t;return}foot('<button class="cta" data-ed="dit">J’ai répondu</button>')}
  const b=$('temps');b.style.transition='none';b.style.width='100%';b.offsetWidth;b.style.transition='width 14s linear';b.style.width='0%';const n=Q.tourNo=(Q.tourNo||0)+1,t=Q.c.tours[Q.i];
  apres(Q,14000,()=>{if(Q.tourNo!=n||!$('aideD'))return;const m=t[4].split('|')[0].split(' ');$('aideD').innerHTML=`Ça commence par <b class="dz">${esc(m.slice(0,m.length>3?2:1).join(' '))}…</b>`;const rl=P.DIRECT.relance[P.DIRECT.qui[Q.c.id][2]?'tel':'face'];if(dit(rl[1],Q.v))o.say(rl[1],0,Q.v)})};
 const repondu=(Q,v)=>{Q.fait[Q.i]=v;const t=Q.c.tours[Q.i];if(t[7]&&E.PAR[t[7]])noteOral('#'+t[7],v==2);Q.i++;direct(Q)};
 const compareD=Q=>{const t=Q.c.tours[Q.i];cran(Q);$('ex').innerHTML=`<div class="chat"><div>${can(t[1],Q.v)?o.spk(t[1],Q.v):''}<span><b class="dz">${esc(t[0])}</b><p>${esc(t[2])}</p></span></div></div><div class="ret"><p>Une réponse possible</p>${modele([t[4].split('|')[0],t[5],t[6]])}${t[4].split('|').slice(1,3).map(x=>`<p>Ou : <span class="dz">${esc(x)}</span></p>`).join('')}<p class="qst"><b>Tu l’as dit ?</b></p></div>`;foot(juge('Pas su','À peu près','Oui'));if(dit(t[5]))o.say(t[5])};

 // ---- 2. Réflexe : dire avant la fin du temps, qui s'ajuste
 const bassin=()=>{const vues=E.LECONS.filter(l=>W()['#'+l.id]?.n),src=vues.length>1?vues:E.LECONS.filter(l=>l.e==0),e=Math.max(0,...src.map(l=>l.e)),ph=melange(src.flatMap(l=>(l.ex||l.mots.map(m=>[m[3],m[4],m[5]])).map(x=>({x,cle:'#'+l.id})))).filter(y=>y.x[2].length<52),qr=melange(convs().filter(c=>c.e<=e).flatMap(c=>c.tours.map(t=>({x:[t[4].split('|')[0],t[5],t[6]],q:t,cle:t[7]&&E.PAR[t[7]]?'#'+t[7]:null,v:P.DIRECT.qui[c.id][0]}))));
  const l=[];for(let i=0;l.length<12&&(ph.length||qr.length);i++)l.push((i%3==2&&qr.length?qr:ph.length?ph:qr).pop());return l};
 const reflexe=Q=>{cran(Q);
  if(Q.i<0){tete(0);const a=W()['@reflexe'];$('ex').innerHTML=`<div class="appel"><div class="rondeur">${icone(CARTES[0][3])}</div><h2 class="tt" tabindex="-1">Réflexe</h2><p>12 phrases. Tu vois le français, ou on te parle. ${o.muet()?'Choisis':'Réponds à voix haute'} avant la fin du cercle.</p><p class="pt">Quand tu réponds vite, le temps raccourcit. Quand tu hésites, il s’allonge.</p>${o.muetB()}${a?.m?`<p class="pt">Ta dernière moyenne : ${String(a.m).replace('.',',')} s</p>`:''}</div>`;Q.lim=Math.min(10,Math.max(4,(a?.m||6)+2));return foot('<button class="cta" data-er="go">C’est parti</button>')}
  Q.l??=bassin();
  // Sans parler, on garde les phrases qui ont de vraies ressemblantes
  if(o.muet())while(Q.l[Q.i]&&!(Q.l[Q.i].c??=WahChoix.proposer({ok:Q.l[Q.i].q?Q.l[Q.i].q[4].split('|'):[Q.l[Q.i].x[0]],ar:Q.l[Q.i].x[1],voisins:[]})))Q.l.splice(Q.i,1);
  const y=Q.l[Q.i];
  if(!y){const b=Q.fait.filter(f=>f.ok),m=b.length?Math.round(b.reduce((s,f)=>s+f.s,0)/b.length*10)/10:null,a=W()['@reflexe']?.m,r=[...new Map(Q.fait.filter(f=>!f.ok).map(f=>[f.y.x[0],f.y])).values()];partie('reflexe',o.muet()?a??null:m);paye(Q,5+Math.min(12,b.length));
   return fin(Q,m!=null?`${String(m).replace('.',',')} secondes en moyenne`:'Encore un peu de temps',`<p class="but">${b.length} phrase${b.length>1?'s':''} ${o.muet()?'trouvée':'dite'}${b.length>1?'s':''} à temps sur ${Q.fait.length}.${a&&m!=null&&!o.muet()?m<a?` Plus rapide que la dernière fois (${String(a).replace('.',',')} s).`:` La dernière fois : ${String(a).replace('.',',')} s.`:''}</p>${r.length?`<h3>À redire tranquillement</h3>${r.map(x=>modele(x.x)).join('')}`:''}`)}
  tete(Q.i/Q.l.length);const t=y.q,parler=t&&dit(t[1],y.v);
  $('ex').innerHTML=`<div class="rfx">${t?`<p>${parler?esc(nomV(y.v))+' te parle. Réponds.':'On te dit :'}</p>${parler?`<div class="parle on" id="parle">${vague}</div>`:modele([t[0],t[1],t[2]])}`:`<p>${o.muet()?'En darija':'Dis en darija'}</p>`}<h2 tabindex="-1" id="cueR" ${parler?'hidden':''}>${esc(t?o.muet()?t[6]:t[3]:y.x[2])}</h2><div class="cercle"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle id="arc" cx="50" cy="50" r="44" pathLength="100"/></svg><span id="sec"></span></div>${o.muet()?`<div class="opts" id="choixR" ${parler?'hidden':''}>${y.c.map((x,i)=>`<button type="button" class="opt dz" data-qr="${i}">${esc(x.dz)}</button>`).join('')}</div>`:o.muetB()}</div>`;
  $('ex').firstElementChild.classList.toggle('qr',o.muet());foot(o.muet()?'':'<button class="cta geant" data-er="dit">Dit</button>');
  const part=()=>{$('cueR').hidden=false;if($('choixR'))$('choixR').hidden=false;$('parle')?.classList.remove('on');const lim=Q.lim+y.x[0].split(' ').length*(o.muet()?1:.35)+(o.muet()?4:0),t0=Q.t0=performance.now(),c=Q.pas;Q.arme=1;const tic=()=>{if(!ici(Q)||Q.pas!=c||!$('arc'))return;const r=Math.max(0,1-(performance.now()-t0)/1000/lim);$('arc').style.strokeDashoffset=100-100*r;$('sec').textContent=Math.ceil(r*lim);if(r<=0)return montreR(Q,false,lim);requestAnimationFrame(tic)};tic()};
  Q.arme=0;if(parler)enchaine(Q,[avec(t,y.v)]).then(ok=>ok&&part());else part()};
 const choisitR=(Q,i)=>{const y=Q.l[Q.i],x=y.c?.[i];if(!x||!Q.arme)return;Q.arme=0;o.bip(x.juste);montreR(Q,true,x)};
 const montreR=(Q,aTemps,x)=>{const y=Q.l[Q.i];Q.s=Math.round((performance.now()-Q.t0)/100)/10;cran(Q);$('ex').innerHTML=`<div class="rfx"><p>${aTemps?`${String(Q.s).replace('.',',')} s`:'Temps écoulé'}</p><h2>${esc(y.q?y.q[3]:y.x[2])}</h2>${x&&!x.juste?`<p class="dit">${esc(x.dit)}</p>`:''}${modele(y.x,1)}</div>`;if(o.muet()){foot(`<button class="cta" data-ej="${x?.juste?2:0}">${x?.juste?'Juste, continuer':'Continuer'}</button>`)}else foot(aTemps?juge('Pas ça','C’était ça'):'<button class="cta" data-ej="0">Je la répète, puis je continue</button>');if(dit(y.x[1]))o.say(y.x[1])};
 const jugeR=(Q,bon)=>{const y=Q.l[Q.i];Q.fait.push({y,ok:bon,s:Q.s});if(y.cle&&!y.bis)noteOral(y.cle,bon);Q.lim=bon?Math.max(3,Q.lim-.5):Math.min(12,Q.lim+1);if(!bon&&!y.bis&&Q.l.length<16)Q.l.push({...y,c:null,bis:1});Q.i++;reflexe(Q)};

 // ---- 3. La machine à phrases : décoder qui, quand, oui ou non
 const QUI=['moi','toi, un homme','toi, une femme','lui','elle','nous','vous','eux'],QUAND=[['past','Passé'],['pres','Présent'],['fut','Futur']];
 const reglages=r=>`<fieldset class="cad"><legend>Qui ?</legend><div class="roue">${QUI.map((q,i)=>`<button type="button" data-em="p${i}" aria-pressed="${r.p===i}">${q}</button>`).join('')}</div></fieldset><fieldset class="cad"><legend>Quand ?</legend><div class="roue r3">${QUAND.map(([k,n])=>`<button type="button" data-em="t${k}" aria-pressed="${r.t==k}">${n}</button>`).join('')}</div></fieldset><fieldset class="cad"><legend>Oui ou non ?</legend><div class="roue r2">${[[0,'Affirmatif'],[1,'Négatif']].map(([k,n])=>`<button type="button" data-em="n${k}" aria-pressed="${r.neg===k}">${n}</button>`).join('')}</div></fieldset>`;
 const change=(avant,ap)=>{const a=avant?avant.split(' '):[];return ap.split(' ').map(m=>a.includes(m)?esc(m):`<mark>${esc(m)}</mark>`).join(' ')};
 const machine=Q=>{if(Q.mode=='libre')return libre(Q);cran(Q);
  if(Q.i<0){tete(0);$('ex').innerHTML=`<div class="appel"><div class="rondeur">${icone(CARTES[1][3])}</div><h2 class="tt" tabindex="-1">La machine à phrases</h2><p>Tu entends une phrase. Règle la machine pour dire qui parle, quand, et si c’est oui ou non.</p><p class="pt">Tout se joue sur une lettre au début ou à la fin du verbe.</p></div>`;return foot('<div class="duo"><button class="ghost" data-emode="libre">Essayer librement</button><button class="cta" data-emode="defi">Commencer</button></div>')}
  Q.l??=(vu=>melange(P.MACHINE).filter(c=>{const d=L.phrase(c).dz[0];return!vu.has(d)&&vu.add(d)}))(new Set()).slice(0,8);const c=Q.l[Q.i];
  if(!c){const ok=Q.fait.filter(x=>x==1).length,r=Q.l.filter((_,i)=>Q.fait[i]!=1);partie('machine',ok);paye(Q,5+ok);return fin(Q,`${ok} sur 8 du premier coup`,r.length?`<h3>À réécouter</h3>${r.map(x=>{const f=L.phrase(x);return modele([f.dz[0],f.ar,f.fr+f.a])}).join('')}`:'<p class="but">Tu entends la personne, le temps et la négation. C’est la base pour suivre une conversation.</p>')}
  tete(Q.i/8);const f=L.phrase(c);Q.r={p:null,t:null,neg:null};Q.coups=0;
  $('ex').innerHTML=`<div class="mach">${dit(f.ar)?`<div class="ecoute"><button class="cta rond" data-say="${esc(f.ar)}" aria-label="Écouter">${svg('play')}</button><button class="ghost" data-say="${esc(f.ar)}" data-slow="1">Plus lent</button></div>`:`<p class="ask">${esc(f.dz[0])}</p>`}<p class="secp">Verbe : ${esc(L.V[c.v].fr.inf)} (${esc(L.V[c.v].past[3])})</p><div id="regl">${reglages(Q.r)}</div><div id="retM" aria-live="polite"></div></div>`;
  foot('<button class="cta" data-ev disabled id="okm">Valider</button>');if(dit(f.ar))o.say(f.ar)};
 const tourne=(Q,k)=>{const r=Q.r,x=k.slice(1);if(k[0]=='p')r.p=+x;if(k[0]=='t')r.t=x;if(k[0]=='n')r.neg=+x;if(Q.mode=='libre')return libre(Q,1);
  if(Q.clos)return;$('regl').innerHTML=reglages(r);$('regl').querySelector(`[data-em="${k}"]`).focus({preventScroll:true});$('retM').innerHTML='';$('okm').disabled=r.p==null||r.t==null||r.neg==null};
 const valideM=Q=>{const c=Q.l[Q.i],r={...Q.r,v:c.v,c:c.c},ok=convient(L,c,r),f=L.phrase(c),g=L.phrase(r);o.bip(ok);if(!Q.coups)Q.fait[Q.i]=ok?1:0;Q.coups++;
  if(!ok&&Q.coups<2){$('retM').innerHTML=`<div class="ret non"><h3>Pas encore</h3><p>Avec ton réglage, on entendrait <b class="dz">${esc(g.dz[0])}</b>.</p><p>${esc(g.fr+g.a)}</p><p>Réécoute et corrige.</p></div>`;$('retM').scrollIntoView({block:'nearest'});if(dit(f.ar))o.say(f.ar);return}
  Q.clos=1;K.noter(W(),'='+c.v,{juste:Q.fait[Q.i]==1,presque:ok,genre:'ecoute'},auj(),Date.now());$('retM').innerHTML=`<div class="ret ${ok?'bon':'non'}"><h3>${ok?'C’est ça':'La réponse'}</h3>${modele([f.dz[0],f.ar,f.fr+f.a])}<p class="rg">${esc(E.pourquoi({...f.o}))}</p></div>`;$('regl').hidden=true;foot('<button class="cta" data-en>Continuer</button>');if(!ok&&dit(f.ar))o.say(f.ar)};
 const libre=(Q,bouge)=>{Q.r??={p:0,t:'pres',neg:0};Q.v??='khdem';const c=P.VERBES.find(x=>x[0]==Q.v)[1],r={...Q.r,v:Q.v,c},f=L.phrase(r),av=Q.avant;if(!bouge){cran(Q);tete(0)}
  const cache=Q.devine&&bouge&&!Q.voir;$('ex').innerHTML=`<div class="mach"><h2 class="tt" tabindex="-1">La machine à phrases</h2><div class="sortie">${cache?`<p class="sfr">${esc(f.fr+f.a)}</p><button class="ghost" data-emode="voir">Je l’ai dit, montre</button>`:`<p class="ask">${change(av,f.dz[0])}</p><p class="ar arq" lang="ar">${esc(f.ar)}</p><p class="sfr">${esc(f.fr+f.a)}</p>${dit(f.ar)?`<button class="ghost" data-say="${esc(f.ar)}">Écouter</button>`:''}`}</div>
   <label class="fld" for="vm">Verbe</label><select class="inp" id="vm">${P.VERBES.map(([v])=>`<option value="${v}" ${v==Q.v?'selected':''}>${esc(L.V[v].fr.inf)}</option>`).join('')}</select>${reglages(Q.r)}<label class="coche"><input type="checkbox" id="devine" ${Q.devine?'checked':''}>Me laisser deviner avant de montrer</label></div>`;foot('<div class="duo"><button class="ghost" data-epf>Fermer</button><button class="cta" data-emode="defi">Passer au défi</button></div>');if(!cache){Q.avant=f.dz[0];Q.voir=0;if(bouge&&dit(f.ar))o.say(f.ar)}};

 // ---- 4. Les courses : liste entendue, commande à voix haute, prix entendu. Q.M = le scénario
 const PY=P.PAYER,nomP=x=>(x.q?x.q[1]+' de ':'')+x.p[1];
 const annonce=Q=>{const M=Q.M,d=M.debut&&avec(M.debut,M.dem()),f=M.fin&&avec(M.fin,M.dem());return[...(d?[d]:[]),...Q.liste.map(x=>avec(M.jib(x),M.dem(x))),...(f?[f]:[])]};
 const jouListe=(Q,lent)=>{$('msg')?.classList.add('on');enchaine(Q,annonce(Q),lent).then(ok=>ok&&$('msg')?.classList.remove('on'))};
 const marche=Q=>{cran(Q);const M=Q.M,V=M.vend,ph=Q.ph,son=dit(M.jib(Q.dep?.[0]||Q.liste[0])[1],M.dem(Q.dep?.[0]||Q.liste[0]));
  if(ph=='liste'){tete(0);$('ex').innerHTML=`<div class="mar"><h2 class="tt" tabindex="-1">${esc(M.titre)}</h2><p class="but">${M.consigne?esc(M.consigne):'Écoute, puis touche ce qu’il faut acheter. Attention aux quantités.'}</p>${son?`<div class="message" id="msg">${[...new Set(Q.liste.map(x=>M.dem(x)))].map(v=>tete1(v)).join('')}<button class="cta rond" data-ea="msg" aria-label="Écouter le message">${svg('play')}</button>${vague}<button class="ghost" data-ea="lent">Plus lent</button></div>`:`<div class="message">${Q.liste.map(x=>`<b class="dz">${esc(M.jib(x)[0])}</b>`).join('<br>')}</div>`}<div id="etal"></div><div id="retA" aria-live="polite"></div></div>`;etal(Q);foot('<button class="cta" data-ea="pret" id="pret" disabled>J’ai ma liste</button>');return}
  if(ph=='commande'){const x=Q.liste[Q.i],n=Q.liste.length;tete((1+Q.i)/(n+3));
   $('ex').innerHTML=`<div class="mar"><p class="eyebrow">${esc(M.lieu)}</p>${Q.i?'':modele(M.accueil,0,V)}<ul class="ticket">${Q.liste.map((y,i)=>`<li class="${i<Q.i?'ok':i==Q.i?'la':''}">${esc(nomP(y))}</li>`).join('')}</ul><p>Demande ${M.tour?'au serveur':'au marchand'}${o.muet()?'':', à voix haute'}</p><h2 class="ask" tabindex="-1">${esc(L.maj(nomP(x)))}</h2><div id="retA" aria-live="polite"></div></div>`;const v=M.veux(x);if(!(o.muet()&&qcm(Q,$('retA'),[v[0],v[1],''],bon=>jugeA(Q,bon),{faux:fauxAchats(M,x)}))){$('retA').innerHTML=o.muetB();foot('<button class="cta" data-ea="dit">Je l’ai demandé</button>')}if(!Q.i&&dit(M.accueil[1],V))o.say(M.accueil[1],0,V);return}
  if(ph=='manque'){tete(.7);const a=P.manque(Q.manque);$('ex').innerHTML=`<div class="mar"><p class="eyebrow">${esc(nomV(V))} te prévient</p>${dit(a[1],V)?`<div class="message on">${`<button class="cta rond" data-say="${esc(a[1])}" data-voix-de="${V}" aria-label="Réécouter">${svg('play')}</button>`}${vague}</div>`:`<p class="ask">${esc(a[0])}</p>`}<h2>Qu’est-ce que tu retires de ta liste ?</h2><div class="roue r1">${Q.liste.map((y,i)=>`<button type="button" data-ea="ote${i}">${esc(L.maj(y.p[1]))}</button>`).join('')}</div><div id="retA" aria-live="polite"></div></div>`;foot('');if(dit(a[1],V))o.say(a[1],0,V);return}
  if(ph=='payer'){tete(.85);const p=Q.prix,t=Q.nego?PY.accord(p):PY.total(p);Q.main=[];$('ex').innerHTML=`<div class="mar"><p class="eyebrow">Au moment de payer</p>${dit(t[1],V)?`<div class="message">${tete1(V)}<button class="cta rond" data-say="${esc(t[1])}" data-voix-de="${V}" aria-label="Réécouter le prix">${svg('play')}</button>${vague}<button class="ghost" data-say="${esc(t[1])}" data-voix-de="${V}" data-slow="1">Plus lent</button></div>`:`<p class="ask">${esc(t[0])}</p>`}<h2>Donne la somme exacte</h2><p class="somme" id="somme" aria-live="polite">0 dinar</p><div class="billets">${PY.billets.map(b=>`<button type="button" class="b${b>=200?'n':'p'}" data-ea="b${b}">${b}</button>`).join('')}<button type="button" class="ghost" data-ea="b0">Effacer</button></div>${Q.baisse&&!Q.nego?'<button class="skip" data-ea="nego">Trop cher ? Négocie</button>':''}<div id="retA" aria-live="polite"></div></div>`;foot('<button class="cta" id="payer" data-ea="payer" disabled>Payer</button>');if(dit(t[1],V))o.say(t[1],0,V);return}
  if(ph=='nego'){const n=PY.marchander;$('ex').innerHTML=`<div class="mar"><p class="eyebrow">Négocier</p><p>Dis-lui${o.muet()?'':', à voix haute'}</p><h2 class="ask">Baisse-moi un peu, c’est cher</h2><div id="retA"></div></div>`;if(!(o.muet()&&qcm(Q,$('retA'),[n[0],n[1],''],()=>agit(Q,'baisse')))){$('retA').innerHTML=o.muetB();foot('<button class="cta" data-ea="negodit">Je l’ai dit</button>')}return}
  const b=Q.fait,ok=b.filter(Boolean).length;finSc(Q,ok);paye(Q,5+ok);noteOral('#v-courses',Q.dits>=Q.liste.length-1);if(M.fin&&dit(M.fin[1],M.dem()))o.say(M.fin[1],0,M.dem());
  fin(Q,ok==b.length?'Sans une erreur':M.tour?'La table est servie':'Les courses sont faites',`<ul class="ticket fini"><li class="${Q.fait[0]?'ok':'ko'}">Liste comprise ${Q.fait[0]?'du premier coup':'après réécoute'}</li><li class="${Q.dits==Q.nb?'ok':'ko'}">${Q.dits} demande${Q.dits>1?'s':''} bien dite${Q.dits>1?'s':''} sur ${Q.nb}</li>${Q.manque?`<li class="${Q.fait[2]?'ok':'ko'}">Produit manquant ${Q.fait[2]?'compris':'à réécouter'}</li>`:''}<li class="${Q.fait.at(-1)?'ok':'ko'}">Prix ${Q.fait.at(-1)?'entendu du premier coup':'à réécouter'} : ${Q.prix[0]} dinars</li>${Q.nego?'<li class="ok">Prix négocié</li>':''}</ul><h3>${M.tour?'Les commandes':'La liste'}</h3>${Q.dep.map(x=>{const j=M.jib(x);return modele([j[0],j[1],L.maj(nomP(x))],0,M.dem(x))}).join('')}`)};
 // Un autre produit, une autre quantité, ou les deux
 const fauxAchats=(M,x)=>{const f=y=>[...M.veux(y),nomP(y)],mel=l=>melange(l).sort((a,b)=>WahCorrection.ecart(a[2],x.p[2])-WahCorrection.ecart(b[2],x.p[2])),memes=(x.q?M.POIDS:M.PIECE).filter(p=>p[0]!=x.p[0]);
  if(x.q){const q2=melange(P.QTE.filter(q=>q!=x.q))[0];return croise((p,q)=>f({p,q}),x.p,mel(memes)[0],x.q,q2)}return mel(memes).slice(0,3).map(p=>f({p})).map(y=>({dz:y[0],dit:`« ${y[0]} » : ${y[2]}.`}))};
 const etal=Q=>{const M=Q.M,a=k=>Q.panier.find(x=>x.p[0]==k);$('etal').innerHTML=`<div class="etal">${M.POIDS.map(p=>`<div class="poids"><b>${esc(L.maj(p[1]))}</b><span>${P.QTE.map((q,i)=>`<button type="button" data-ea="q${p[0]}:${i}" aria-pressed="${a(p[0])?.q==q}">${q[1]}</button>`).join('')}</span></div>`).join('')}<div class="pieces">${M.PIECE.map(p=>`<button type="button" data-ea="p${p[0]}" aria-pressed="${!!a(p[0])}">${esc(L.maj(p[1]))}</button>`).join('')}</div></div>`;if($('pret'))$('pret').disabled=!Q.panier.length};
 const somme=Q=>Q.main.reduce((a,b)=>a+b,0);
 const agit=(Q,a)=>{const M=Q.M,V=M.vend,R=h=>{$('retA').innerHTML=h;$('retA').scrollIntoView({block:'nearest'})};
  if(a=='msg'||a=='lent')return jouListe(Q,a=='lent');
  if(a[0]=='q'||a[0]=='p'&&Q.ph=='liste'&&a!='pret'){const[k,i]=a.slice(1).split(':'),y=Q.panier.find(x=>x.p[0]==k),q=i!=null?P.QTE[+i]:undefined,meme=y&&y.q==q;Q.panier=Q.panier.filter(x=>x.p[0]!=k);if(!meme)Q.panier.push({p:[...M.POIDS,...M.PIECE].find(p=>p[0]==k),...(q?{q}:{})});const id=a;etal(Q);$('etal').querySelector(`[data-ea="${id}"]`)?.focus({preventScroll:true});return $('retA').innerHTML=''}
  if(a=='pret'){const ok=memeListe(Q.liste,Q.panier);o.bip(ok);if(!Q.essais)Q.fait[0]=ok;Q.essais++;
   if(!ok&&Q.essais<3){const bons=Q.panier.filter(x=>Q.liste.some(y=>memeListe([x],[y]))).length;return R(`<div class="ret non"><h3>Pas tout à fait</h3><p>${bons} bon${bons>1?'s':''} sur ${Q.liste.length} dans ta liste${Q.panier.length>Q.liste.length?', et des choses en trop':''}. Réécoute le message.</p></div>`)}
   Q.dep=[...Q.liste];Q.nb=Q.liste.length;
   R(`<div class="ret ${ok?'bon':'non'}"><h3>${ok?'C’est la bonne liste':'Voici la liste'}</h3>${Q.liste.map(x=>{const j=M.jib(x);return modele([j[0],j[1],L.maj(nomP(x))],0,M.dem(x))}).join('')}</div>`);return foot(`<button class="cta" data-ea="aller">${M.tour?'Appeler le serveur':'Aller au marché'}</button>`)}
  if(a=='aller'){Q.ph='commande';Q.i=0;return marche(Q)}
  if(a=='dit'){const v=M.veux(Q.liste[Q.i]);cran(Q);R(`<div class="ret">${modele([v[0],v[1],L.maj(nomP(Q.liste[Q.i]))])}<p class="qst"><b>Tu l’as dit comme ça ?</b></p></div>`);foot(juge('Non','Oui'));if(dit(v[1]))o.say(v[1]);return}
  if(a.startsWith('ote')){const x=Q.liste[+a.slice(3)],ok=x==Q.manque;o.bip(ok);Q.fait[2]??=ok;if(!ok)return R('<p class="dit">Non. Réécoute la fin de sa phrase.</p>');const m=P.manque(x);R(`<div class="ret bon">${modele(m,0,V)}</div>`);return foot('<button class="cta" data-ea="caisse">Continuer</button>')}
  if(a=='caisse'){Q.ph='payer';Q.essaiP=0;return marche(Q)}
  if(/^b\d+$/.test(a)){const b=+a.slice(1);b?Q.main.push(b):Q.main=[];$('somme').textContent=somme(Q)+(somme(Q)>1?' dinars':' dinar');$('payer').disabled=!somme(Q);return $('retA').innerHTML=''}
  if(a=='payer'){const s=somme(Q),ok=s==Q.prix[0];o.bip(ok);if(!Q.essaiP)Q.fait[3]=ok;Q.essaiP++;const t=Q.nego?PY.accord(Q.prix):PY.total(Q.prix);if(!ok&&Q.essaiP<3){R(`<div class="ret non"><p class="dit">${s<Q.prix[0]?'Il manque de l’argent.':'Tu donnes trop.'}</p><p>Réécoute le prix.</p></div>`);if(dit(t[1],V))o.say(t[1],0,V);return}
   R(`<div class="ret ${ok?'bon':'non'}"><h3>${ok?'Le compte est bon':'Le prix'}</h3>${modele(t,0,V)}</div>`);return foot(`<button class="cta" data-ea="rentre">${M.tour?'Terminer':'Rentrer à la maison'}</button>`)}
  if(a=='nego'){Q.ph='nego';return marche(Q)}
  if(a=='negodit'){const n=PY.marchander;R(`<div class="ret">${modele(n)}</div>`);foot('<button class="cta" data-ea="baisse">Écouter sa réponse</button>');if(dit(n[1]))o.say(n[1]);return}
  if(a=='baisse'){Q.nego=1;Q.prix=Q.baisse;Q.ph='payer';Q.essaiP=0;return marche(Q)}
  if(a=='rentre'){Q.fait=Q.manque?[!!Q.fait[0],Q.dits==Q.nb,!!Q.fait[2],!!Q.fait[3]]:[!!Q.fait[0],Q.dits==Q.nb,!!Q.fait[3]];Q.ph='fin';return marche(Q)}};
 const jugeA=(Q,bon)=>{if(bon)Q.dits++;Q.i++;if(Q.i<Q.liste.length)return marche(Q);Q.ph=Q.manque?'manque':'payer';Q.essaiP=0;marche(Q)};

 // ---- 5. Le bon chemin : la carte tourne avec soi, comme un GPS
 const U=60,carteV=Q=>{const s=[];for(let i=0;i<LARG;i++)s.push(`<path d="M${i*U} ${-3*U}V${(LARG+2)*U}M${-3*U} ${i*U}H${(LARG+2)*U}"/>`);
  return`<svg class="plan" viewBox="-110 -150 220 220" role="img" aria-label="Plan du quartier"><g id="monde"><g class="rues">${s.join('')}</g>${Q.poses.map(({r,x,y,cap})=>{const h=cap%2==0,cx=x*U+(h?30:0),cy=y*U+(h?0:-22);return`<g class="rep" data-x="${cx}" data-y="${cy}"><rect x="-20" y="-11" width="40" height="22" rx="4"/><text y="3">${esc(r[1].replace(/^(La |Le |L’)/,''))}</text></g>`}).join('')}<path class="prevu" id="prevu"/><path class="trace" id="trace" d="M${Q.x*U} ${Q.y*U}"/></g><path class="moi" d="M0 -11L8 9L0 5L-8 9Z"/></svg>`};
 const place=Q=>{const g=$('monde');if(!g)return;g.style.transform=`rotate(${-Q.rot*90}deg) translate(${-Q.x*U}px,${-Q.y*U}px)`;g.querySelectorAll('.rep').forEach(r=>r.style.transform=`translate(${r.dataset.x}px,${r.dataset.y}px) rotate(${Q.rot*90}deg)`)};
 const FLE={g:'<path d="M19 19v-5a4 4 0 0 0-4-4H5M9 6l-4 4 4 4"/>',t:'<path d="M12 20V5M7 10l5-5 5 5"/>',d:'<path d="M5 19v-5a4 4 0 0 1 4-4h10M15 6l4 4-4 4"/>'};
 const chemin=Q=>{cran(Q);const s=Q.etapes[Q.i];tete(Q.i/Q.etapes.length);
  if(!s){finSc(Q,Q.err);paye(Q,5+Math.max(0,5-Q.err));const F=Q.C.fin;if(dit(F[1],Q.C.v))setTimeout(()=>ici(Q)&&o.say(F[1],0,Q.C.v),50);return fin(Q,Q.C.guide?'Le taxi est arrivé':Q.err?'Tu es arrivé':'Arrivé sans te tromper',`${modele(F,0,Q.C.v)}${Q.C.guide?`<p class="but">${Q.dits} indication${Q.dits>1?'s':''} bien dite${Q.dits>1?'s':''} sur ${Q.etapes.length}.</p>`:''}<h3>L’itinéraire</h3>${Q.etapes.map(x=>modele(x.dit,0,Q.C.guide?'':Q.C.v)).join('')}`)}
  if(!Q.peint||!$('monde')){Q.peint=1;$('ex').innerHTML=`<div class="chm"><p class="eyebrow">${esc(Q.C.nom)}</p>${carteV(Q)}<div class="message" id="msgC"></div><div id="retA" aria-live="polite"></div></div>`;place(Q)}
  if(Q.C.guide)return guide(Q,s);
  const v=Q.C.v,son=dit(s.dit[1],v);$('msgC').innerHTML=son?`${tete1(v)}<button class="cta rond" data-say="${esc(s.dit[1])}" data-voix-de="${v}" aria-label="Réécouter">${svg('play')}</button><button class="ghost" data-say="${esc(s.dit[1])}" data-voix-de="${v}" data-slow="1">Plus lent</button>`:`<b class="dz">${esc(s.dit[0])}</b>`;
  foot(`<div class="trio fl">${[['g','À gauche'],['t','Tout droit'],['d','À droite']].map(([k,n])=>`<button class="cta" data-ec="${k}" aria-label="${n}">${icone(FLE[k])}</button>`).join('')}</div>`);if(son)o.say(s.dit[1],0,v)};
 // Le taxi : la route est dessinée, c'est à toi de la dire
 const guide=(Q,s)=>{const pts=[[Q.x,Q.y]];let c=Q.cap;for(const k of s.coups){if(k=='g')c=(c+3)%4;if(k=='d')c=(c+1)%4;const a=pts.at(-1);pts.push([a[0]+PAS_[c][0],a[1]+PAS_[c][1]])}$('prevu').setAttribute('d','M'+pts.map(p=>p[0]*U+' '+p[1]*U).join('L'));
  const d=Q.C.debut;$('msgC').innerHTML=Q.i?`${tete1(Q.C.v)}<p>Le chauffeur attend ton indication.</p>`:`${tete1(Q.C.v)}${modele(d,0,Q.C.v)}`;if(o.muet()){$('retA').innerHTML='<p class="ask">Dis-lui par où passer</p><div id="qcG"></div>'}if(!(o.muet()&&qcm(Q,$('qcG'),[s.dit[0],s.dit[1],''],bon=>roule(Q,bon),{faux:fauxChemins(Q.C,s)}))){$('retA').innerHTML='<p class="ask">Dis-lui par où passer, à voix haute</p>'+o.muetB();foot('<button class="cta" data-eg="dit">Je l’ai dit</button>')}if(!Q.i&&dit(d[1],Q.C.v))o.say(d[1],0,Q.C.v)};
 // L'autre côté, l'autre repère, ou les deux
 const fauxChemins=(C,s)=>{for(const c of['d','g'])for(const r of C.REPERES)if(C.apres(c,r)[0]==s.dit[0])return croise((a,b)=>C.apres(a,b),c,c=='d'?'g':'d',r,melange(C.REPERES.filter(x=>x!=r))[0]);
  const t=C.t.some(x=>x[0]==s.dit[0]),l=[...(t?[C.d,C.g]:[s.dit[0]==C.d[0]?C.g:C.d,C.t[0]]),C.apres(s.dit[0]==C.d[0]?'d':'g',melange(C.REPERES)[0])];return l.map(y=>({dz:y[0],dit:`« ${y[0]} » : ${y[2]}.`}))};
 const guideDit=Q=>{const s=Q.etapes[Q.i];cran(Q);$('retA').innerHTML=`<div class="ret">${modele(s.dit)}<p class="qst"><b>Tu l’as dit comme ça ?</b></p></div>`;foot(juge('Non','Oui'));if(dit(s.dit[1]))o.say(s.dit[1])};
 const roule=(Q,bon)=>{const s=Q.etapes[Q.i];if(bon)Q.dits++;else Q.err++;foot('');$('retA').innerHTML='';$('prevu').setAttribute('d','');let i=0;const pas=()=>{if(!ici(Q))return;if(i<s.coups.length){avanceC(Q,s.coups[i++]);return setTimeout(pas,620)}Q.i++;chemin(Q)};pas()};
 const avanceC=(Q,k)=>{if(k=='g'){Q.cap=(Q.cap+3)%4;Q.rot--}if(k=='d'){Q.cap=(Q.cap+1)%4;Q.rot++}Q.x+=PAS_[Q.cap][0];Q.y+=PAS_[Q.cap][1];$('trace').setAttribute('d',$('trace').getAttribute('d')+`L${Q.x*U} ${Q.y*U}`);place(Q)};
 const bougeC=(Q,k)=>{if(Q.fige)return;const s=Q.etapes[Q.i];if(!s)return;
  if(s.coups[Q.k]!=k){o.bip(false);if(!s.rate){s.rate=1;Q.err++}const pas=Q.k,av=s.coups[pas]=='t'&&s.coups.length>1;$('retA').innerHTML=`<div class="ret non"><p class="dit">Pas ${k=='g'?'à gauche':k=='d'?'à droite':'tout droit'}${av?' : tu n’as pas encore dépassé le repère':''}.</p><p>Réécoute, ou lis :</p>${modele(s.dit,1,Q.C.v)}</div>`;if(dit(s.dit[1],Q.C.v))o.say(s.dit[1],0,Q.C.v);return}
  $('retA').innerHTML='';avanceC(Q,k);Q.k++;
  if(Q.k>=s.coups.length){Q.k=0;Q.i++;Q.fige=1;o.tais();$('retA').innerHTML=`<p class="passe"><b class="dz">${esc(s.dit[0])}</b> ${esc(s.dit[2])}</p>`;setTimeout(()=>{if(ici(Q)){Q.fige=0;chemin(Q)}},900)}};

 // ---- 5 bis. Trois rendez-vous : noter le jour, l'heure, le lieu, puis confirmer à voix haute
 const RV=P.RDV,quand=([,,,j,h,l])=>`${RV.JOURS[j]}, ${h} h, ${RV.LIEUX[l].toLowerCase()}`;
 const choixR=Q=>{const f=(k,t,l)=>`<fieldset class="cad"><legend>${t}</legend><div class="roue${k=='h'?' r3':''}">${l.map(([v,n])=>`<button type="button" data-eh="${k}${v}" aria-pressed="${Q.r[k]===v}">${n}</button>`).join('')}</div></fieldset>`;$('regl').innerHTML=f('j','Quel jour ?',RV.JOURS.map((x,i)=>[i,x]))+f('h','À quelle heure ?',RV.HEURES.map(h=>[h,h+' h']))+f('l','Où ?',RV.LIEUX.map((x,i)=>[i,x]));$('okm').disabled=Object.values(Q.r).some(x=>x==null)};
 const rdv=Q=>{cran(Q);
  if(Q.i<0){tete(0);$('ex').innerHTML=`<div class="appel"><div class="trioT">${Q.l.map(x=>tete1(x.v,1)).join('')}</div><h2 class="tt" tabindex="-1">Trois rendez-vous</h2><p>Ton ami, ta tante et ton oncle te laissent chacun un message. Note le jour, l’heure et le lieu, puis confirme${o.muet()?'':' à voix haute'}.</p>${o.muetB()}</div>`;return foot('<button class="cta" data-eh="go">Écouter le premier</button>')}
  const x=Q.l[Q.i];if(!x){const ok=Q.fait.filter(f=>f).length;finSc(Q,ok);paye(Q,5+ok*2);return fin(Q,ok==3?'Trois rendez-vous, zéro erreur':`${ok} sur 3 du premier coup`,`<h3>Ton agenda</h3>${Q.l.map(y=>`<p class="but"><b>${esc(nomV(y.v))}</b> : ${esc(quand(y.m).toLowerCase())}</p>${modele(y.m,1,y.v)}`).join('')}`)}
  tete(Q.i/3);Q.r={j:null,h:null,l:null};Q.coups=0;const son=dit(x.m[1],x.v);
  $('ex').innerHTML=`<div class="mach"><p class="eyebrow">Message ${Q.i+1} sur 3</p><h2 class="tt" tabindex="-1">${esc(nomV(x.v))}</h2>${son?`<div class="message">${tete1(x.v)}<button class="cta rond" data-say="${esc(x.m[1])}" data-voix-de="${x.v}" aria-label="Réécouter">${svg('play')}</button><button class="ghost" data-say="${esc(x.m[1])}" data-voix-de="${x.v}" data-slow="1">Plus lent</button></div>`:`<p class="ask">${esc(x.m[0])}</p>`}<div id="regl"></div><div id="retM" aria-live="polite"></div></div>`;foot('<button class="cta" id="okm" data-eh="ok" disabled>Valider</button>');choixR(Q);if(son)o.say(x.m[1],0,x.v)};
 const confirmeR=Q=>{const m=Q.l[Q.i].m,c=RV.confirme(m,RV);$('cf').innerHTML=`<p>Confirme-lui le jour et l’heure${o.muet()?'':', à voix haute'}.</p><div id="cfq"></div>`;
  if(o.muet()){const[,,,j,h]=m,autre=(n,x)=>melange([...Array(n).keys()].filter(i=>i!=x))[0],h2=RV.HEURES[autre(RV.HEURES.length,RV.HEURES.indexOf(h))];if(qcm(Q,$('cfq'),[c[0],c[1],''],()=>agitR(Q,'suite'),{faux:croise((a,b)=>RV.confirme([,,,a,b],RV),j,autre(4,j),h,h2)}))return}
  $('cfq').innerHTML=o.muetB();foot('<button class="cta" data-eh="conf">Je l’ai dit</button>')};
 const agitR=(Q,a)=>{if(a=='go'||a=='suite'){Q.i++;return rdv(Q)}const x=Q.l[Q.i];
  if(a=='ok'){const m=x.m,faux=[['j','le jour',3],['h','l’heure',4],['l','le lieu',5]].filter(([k,,i])=>Q.r[k]!=m[i]),ok=!faux.length;o.bip(ok);if(!Q.coups)Q.fait[Q.i]=ok;Q.coups++;
   if(!ok&&Q.coups<3){$('retM').innerHTML=`<div class="ret non"><h3>À revoir : ${faux.map(f=>f[1]).join(' et ')}</h3><p>Réécoute le message.</p></div>`;$('retM').scrollIntoView({block:'nearest'});if(dit(m[1],x.v))o.say(m[1],0,x.v);return}
   $('regl').innerHTML='';$('retM').innerHTML=`<div class="ret ${ok?'bon':'non'}"><h3>${esc(quand(m))}</h3>${o.muet()?'':modele(m,0,x.v)}</div><div id="cf"></div>`;return confirmeR(Q)}
  if(a=='conf'){const c=RV.confirme(x.m,RV);$('retM').innerHTML=`<div class="ret">${modele(c)}</div>`;foot(`<button class="cta" data-eh="suite">${Q.i<2?'Message suivant':'Voir mon agenda'}</button>`);if(dit(c[1]))o.say(c[1]);return}
  Q.r[a[0]]=+a.slice(1);$('retM').innerHTML='';choixR(Q);$('regl').querySelector(`[data-eh="${a}"]`)?.focus({preventScroll:true})};

 // ---- 6. À deux : la fiche de relecture, un téléphone entre deux personnes
 const PAQUETS=()=>({questions:['Les questions qui comptent','Elles changent des leçons entières',P.QUESTIONS.map(([fr,f,l])=>({k:'q:'+fr,fr,f,l}))],
  conversations:['Les conversations','Questions et réponses de tous les jours',E.conversations.flatMap(c=>c.tours.flatMap(t=>[{k:t[0],fr:t[2],dz:t[0],ar:t[1],v:P.DIRECT.qui[c.id][0]},{k:t[4].split('|')[0],fr:t[6],dz:t[4].split('|')[0],ar:t[5]}]))],
  verbes:['Les verbes','Une femme, puis nous',Object.values(L.V).filter(v=>v.sur=='R').flatMap(v=>[2,5].map(p=>{const f=L.phrase({v:v.id,p,t:'pres',c:0});return{k:f.dz[0],fr:f.fr+f.a,dz:f.dz[0],ar:f.ar}}))],
  mots:['Le vocabulaire','Chaque mot dans sa phrase',E.LECONS.filter(l=>l.type=='V').flatMap(l=>l.mots.map(m=>({k:m[3],fr:m[5],dz:m[3],ar:m[4]})))]});
 const rep=k=>W()['~'+k],nbRep=()=>Object.keys(W()).filter(k=>k[0]=='~').length;
 const duo=Q=>{cran(Q);
  if(Q.menu){tete(0);const n=nbRep(),A=PAQUETS();$('ex').innerHTML=`<h2 class="tt" tabindex="-1">À deux</h2><p class="but">Installe-toi avec quelqu’un qui parle darija. Tu lis le français, la personne le dit à sa façon, et vous comparez avec l’app.</p><div class="seg" role="group" aria-label="Où a grandi la personne">${[[1,'Grandi à Mosta'],[0,'Ailleurs']].map(([k,t])=>`<button data-eo="${k}" aria-pressed="${(Q.mosta??1)==k}">${t}</button>`).join('')}</div>${Object.entries(A).map(([k,[t,s,l]])=>`<button class="cours" data-eq="${k}"><span class="t">${esc(t)}<small>${esc(s)}, ${l.filter(x=>rep(x.k)).length} sur ${l.length}</small></span><span aria-hidden="true">›</span></button>`).join('')}${n?`<div class="row"><button class="ghost" data-ecopie>Copier les ${n} réponse${n>1?'s':''}</button></div><p class="secp" id="copie" aria-live="polite">Colle-les dans la discussion avec Claude pour corriger le cours.</p>`:''}`;return foot('<button class="cta" data-epf>Fermer</button>')}
  const l=Q.l,x=l[Q.i];if(!x){const v=Q.fait;partie('duo',v.length);paye(Q,5+Math.min(10,v.length));return fin(Q,`${v.length} réponse${v.length>1?'s':''} notée${v.length>1?'s':''}`,`<p class="but">${v.filter(y=>y==1).length} pareilles, ${v.filter(y=>y==2).length} dites autrement. Les formes de ta famille sont acceptées dans les exercices sur les mêmes phrases.</p>`)}
  tete(Q.i/l.length);$('ex').innerHTML=`<div class="duoc"><p>Demande : comment tu dis…</p><h2 class="ask" tabindex="-1">${esc(x.fr)}</h2><div id="retA" aria-live="polite"></div></div>`;foot(`<div class="duo"><button class="ghost" data-ex="passe">Passer</button><button class="cta" data-ex="voir">Comparer avec l’app</button></div>`)};
 const noteDuo=(Q,v,texte)=>{const x=Q.l[Q.i];W()['~'+x.k]={n:1,t:Date.now(),v,r:texte||'',m:Q.mosta??1};if(v==2&&texte&&x.dz)o.etat().mine['p:'+x.dz]={v:texte,t:Date.now()};Q.fait.push(v);o.garde();Q.i++;duo(Q)};
 const agitD=(Q,a)=>{const x=Q.l[Q.i];if(a=='passe'){Q.i++;return duo(Q)}
  if(a=='voir'){if(x.f){$('retA').innerHTML=`<p class="qst"><b>Laquelle a été dite ?</b></p><div class="roue r1">${x.f.map((f,i)=>`<button type="button" class="dz" data-ex="f${i}">${esc(f)}</button>`).join('')}</div>`;return foot('<button class="ghost large" data-ex="autre">Autrement</button>')}
   $('retA').innerHTML=`<div class="ret">${modele([x.dz,x.ar,x.fr],1,x.v)}<p class="qst"><b>C’est pareil ?</b></p></div>`;foot('<div class="duo"><button class="ghost" data-ex="autre">Autrement</button><button class="cta" data-ex="pareil">Pareil</button></div>');if(dit(x.ar,x.v))o.say(x.ar,0,x.v);return}
  if(a=='pareil')return noteDuo(Q,1);if(a[0]=='f')return noteDuo(Q,1,x.f[+a[1]]);
  if(a=='autre'){$('retA').innerHTML=`<label class="fld" for="autre">Écris ce que tu entends, à ta façon</label><input class="inp" id="autre" type="text" maxlength="90" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">`;foot('<button class="cta" data-ex="note">Noter</button>');return $('autre').focus()}
  if(a=='note')return noteDuo(Q,2,$('autre').value.trim())};
 const copie=()=>{const A=PAQUETS(),l=Object.values(A).flatMap(a=>a[2]),vu=new Set(),t='Réponses de la famille, app Wah\n'+l.filter(x=>rep(x.k)&&!vu.has(x.k)&&vu.add(x.k)).map(x=>{const r=rep(x.k);return`- ${x.fr} | app : ${x.dz||x.f.join(' ou ')} | ${r.v==1?r.r||'pareil':'autrement : '+(r.r||'non noté')}${r.m?'':' (pas de Mosta)'}`}).join('\n');
  navigator.clipboard.writeText(t).then(()=>$('copie').textContent='Copié. Colle-les dans la discussion avec Claude.',()=>{$('copie').innerHTML=`<textarea class="inp" rows="6" readonly></textarea>`;$('copie').firstChild.value=t})};

 // ---- Boutons
 const montre=Q=>Q.ep=='rdv'&&$('cf')?confirmeR(Q):({direct,reflexe,machine,marche,chemin,rdv,duo})[Q.ep](Q);
 const clic=(d,b,Q)=>{if(d.ep){lance(d.ep);return 1}if(d.sc){lanceSc(d.sc);return 1}if(d.gr){groupe=d.gr;dScenes();return 1}if(Q?.stage!='ep')return 0;
  if(d.epf!=null){o.ferme();return 1}
  if(d.say!=null&&Q.ep!='direct'){Q.voixNo=(Q.voixNo||0)+1;return 0}
  if(d.ed){if(d.ed=='go'){Q.i=0;Q.t0=Date.now();direct(Q)}else if(d.ed=='dit')compareD(Q);else{Q.redit=(Q.redit||0)+1;$('tour').hidden=true;Q.tourNo=(Q.tourNo||0)+1;parle(Q,d.ed=='lent')}return 1}
  if(d.er){if(d.er=='go'){Q.i=0;reflexe(Q)}else if(Q.arme)montreR(Q,true);return 1}
  if(d.qe!=null){choisit(Q,+d.qe);return 1}if(d.qs!=null){const c=Q.qc;Q.qc=null;c?.fini(c.ok);return 1}if(d.qr!=null){choisitR(Q,+d.qr);return 1}
  if(d.ej!=null){const v=+d.ej;if(Q.ep=='direct')repondu(Q,v);else if(Q.ep=='reflexe')jugeR(Q,v==2);else if(Q.ep=='chemin')roule(Q,v==2);else jugeA(Q,v==2);return 1}
  if(d.eg){guideDit(Q);return 1}if(d.eh){agitR(Q,d.eh);return 1}
  if(d.emode){if(d.emode=='voir'){Q.voir=1;libre(Q,1)}else if(d.emode=='libre'){Q.mode='libre';Q.r=null;machine(Q)}else{Q.mode='defi';Q.i=0;Q.clos=0;machine(Q)}return 1}
  if(d.em){tourne(Q,d.em);return 1}if(d.ev!=null){valideM(Q);return 1}if(d.en!=null){Q.i++;Q.clos=0;machine(Q);return 1}
  if(d.ea){agit(Q,d.ea);return 1}if(d.ec){bougeC(Q,d.ec);return 1}
  if(d.eo!=null){Q.mosta=+d.eo;duo(Q);return 1}if(d.eq){const l=PAQUETS()[d.eq][2],vu=new Set(),u=l.filter(x=>!vu.has(x.k)&&vu.add(x.k)),r=u.filter(x=>!rep(x.k));Q.l=(r.length?r:u).slice(0,12);Q.menu=0;Q.i=0;Q.fait=[];duo(Q);return 1}
  if(d.ex){agitD(Q,d.ex);return 1}if(d.ecopie!=null){copie();return 1}return 0};
 const changeE=(e,Q)=>{if(e.id=='vm'){Q.v=e.value;Q.avant='';libre(Q,1)}if(e.id=='devine'){Q.devine=e.checked;libre(Q)}};
 return{dAccueil,dScenes,jeux,montre,clic,invite,change:changeE}};
return{creer,habille,trajet,courses,memeListe,convient,tuiles}})();
if(typeof module!='undefined')module.exports=WahEpreuves;
