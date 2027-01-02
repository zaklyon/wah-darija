// Diagnostic indépendant : aucune écriture de progression, aucune note de prononciation.
// Le catalogue et le correcteur existants sont les seules sources linguistiques.
const WahPositionnement=(()=>{
 const N=typeof module!='undefined'&&typeof require!='undefined';
 const E=N?require('./exercices.js'):WahExercices,C=N?require('./correction.js'):WahCorrection;
 const DOMAINES=[
  {id:'grammaire',nom:'Grammaire'},
  {id:'conjugaison',nom:'Conjugaison'},
  {id:'vocabulaire',nom:'Vocabulaire'},
  {id:'expression',nom:'Expression écrite'},
  {id:'ecoute',nom:'Compréhension orale'}
 ];
 const NB=6, MODE=['Premiers repères','Bases du quotidien','Phrases plus complexes'];
 // Distinguer les étapes du cours des paliers de difficulté : la conjugaison
 // est concentrée aux étapes 2, 3 et 4, les autres aux étapes 1–2, 3–4, 5–6.
 const bande=(id,l)=>id==='conjugaison'?Math.max(0,Math.min(2,l.e-1)):Math.min(2,Math.floor(l.e/2));
 const candidats=(id,b)=>E.LECONS.filter(l=>bande(id,l)===b&&(
  id==='grammaire'?l.type==='G':id==='conjugaison'?l.type==='C':id==='vocabulaire'?l.type==='V':
  id==='expression'?l.type==='C'||l.type==='G':true));
 const norm=s=>String(s||'').toLocaleLowerCase('fr').replace(/[?!.,،؟]/g,'').trim().replace(/\s+/g,' ');
 const unique=q=>norm(q.modele.dz);
 const audioQuestions=(b,can)=>candidats('ecoute',b).flatMap(l=>(l.type==='V'?(l.mots||[]).map(m=>[m[3],m[4],m[5]]):l.ex||[]).filter(x=>x[0]&&x[1]&&x[2]&&can(x[1])).map(([dz,ar,fr])=>({
  lecon:l.id,genre:'ecoute',sens:'fr',h:'Que veut dire cette phrase ?',lu:{audio:ar},ok:[dz],fr:[fr],ar,voisins:[],modele:{dz,ar,fr}
 })));
 // Dans le diagnostic, le titre de la leçon ne donne pas le contexte.
 // Écarter uniquement les formes nues de être/avoir, pas les groupes courts
 // complets comme « ma maison » ou les pronoms indépendants.
 const contexte=q=>{
  const fr=norm(q?.modele?.fr).replace(/[’]/g,"'").replace(/\s*\([^)]*\)\s*$/,'');
  if(q?.lecon==='ra')return !/^(je suis|tu es|il est|elle est|nous sommes|vous êtes|ils sont|je ne suis pas|tu n'es pas|il n'est pas|elle n'est pas|nous ne sommes pas|vous n'êtes pas|ils ne sont pas)$/.test(fr);
  if(q?.lecon==='avoir')return !/^(j'ai|tu as|il a|elle a|nous avons|vous avez|ils ont|je n'ai pas|tu n'as pas|il n'a pas|elle n'a pas|nous n'avons pas|vous n'avez pas|ils n'ont pas)$/.test(fr);
  return true;
 };
 // Explorer plus vite les difficultés élevées ; une erreur seule ne fait pas redescendre.
 const avance=(d,juste)=>{
  if(juste){d.bande=Math.min(2,d.bande+1);d.echecs=0}
  else if(++d.echecs>=2){d.bande=Math.max(0,d.bande-1);d.echecs=0}
 };
 // Un palier peut être étayé par des réponses à ce palier ou à des paliers
 // plus difficiles. Deux réussites et 60 % minimum ; ne pas prétendre à une maîtrise.
 const estime=preuves=>{
  if(preuves.length<2)return null;
  const solide=l=>{const ok=l.filter(e=>e.juste).length;return ok>=2&&ok/l.length>=.6};
  let niveau=0;
  for(let b=0;b<3;b++)if(solide(preuves.filter(e=>e.bande===b))||solide(preuves.filter(e=>e.bande>=b)))niveau=b+1;
  return niveau;
 };
 const valide=(id,q)=>q&&contexte(q)&&q.sens==='dz'&&q.ok?.length&&q.modele?.dz&&q.lu&&!q.lu.audio&&!q.lu.morceaux&&(
  id==='expression'?q.genre==='trad'&&(q.lu.fr||q.lu.cue)&&norm(q.ok[0]).split(' ').length>=2:
  id==='conjugaison'?q.o?.v&&['conj','sujet','temps','nie','trou','trad','corrige'].includes(q.genre):
  id==='vocabulaire'?['mot','trou','trad'].includes(q.genre):['trad','conj','trou','corrige','sujet','nie','temps'].includes(q.genre)
 );
 const melange=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const cree=({audio=()=>false,hasard=Math.random}={})=>{
  const ec=Array.from({length:3},(_,b)=>audioQuestions(b,audio));
  // L'écoute est facultative ; s'il y a trop peu de phrases sonores à un niveau,
  // ne pas prétendre avoir testé les différents niveaux.
  const avecAudio=ec.every(a=>new Set(a.map(unique)).size>=NB);
  const domaines=DOMAINES.filter(d=>d.id!=='ecoute'||avecAudio).map(d=>({...d,bande:0,echecs:0,preuves:[],absentes:0}));
  return {domaines,ec,avecAudio,hasard,vus:new Set(),position:0,actuelle:null,phase:'questions',ticket:0,limite:domaines.length*NB};
 };
 const question=(p,d)=>{
  const vus=p.vus,b=d.bande;
  if(d.id==='ecoute')return melange(p.ec[b],p.hasard).find(q=>!vus.has(unique(q)))||null;
  // Varier aussi les leçons, surtout quand deux réponses testent un même palier.
  const ls=melange(candidats(d.id,b),p.hasard).sort((a,b)=>
   (d.preuves.filter(x=>x.lecon===a.id).length)-(d.preuves.filter(x=>x.lecon===b.id).length));
  const n=d.id==='vocabulaire'?b:Math.min(5,1+2*b);
  for(const l of ls)for(let k=0;k<18;k++){
   const q=E.question(l.id,n,{w:{},audio:()=>false});
   if(valide(d.id,q)&&!vus.has(unique(q)))return q;
  }
  return null;
 };
 const suivant=p=>{
  if(p.actuelle)return p.actuelle;
  if(p.phase!=='questions')return null;
  let tour=0;
  while(tour++<p.domaines.length){
   const d=p.domaines[p.position++%p.domaines.length];
   if(d.preuves.length+d.absentes>=NB)continue;
   const q=question(p,d);
   if(!q){d.absentes=NB-d.preuves.length;continue}
   p.vus.add(unique(q));return p.actuelle={id:++p.ticket,domaine:d.id,bande:d.bande,q,ecoute:false};
  }
  p.phase='termine';return null;
 };
 const repond=(p,id,rep,{famille=[],indisponible=false,passe=false}={})=>{
  const a=p.actuelle;
  if(!a||a.id!==id||p.phase!=='questions')return false;
  const d=p.domaines.find(d=>d.id===a.domaine),q=a.q;
  if(indisponible||(passe&&d.id==='ecoute'&&!a.ecoute)){if(d.id!=='ecoute')return false;d.absentes++;d.echecs=0}
  else{
   if(!passe&&(typeof rep!=='string'||!rep.trim()||rep.length>500))return false;
   // Une écoute non lancée ne constitue pas un essai d'écoute.
   if(d.id==='ecoute'&&!a.ecoute&&!passe)return false;
   const z=passe?{juste:false,code:'non-su',dit:'Tu as passé cette question.'}:
    q.sens==='fr'?C.francais(rep,q):C.darija(rep,{...q,famille});
   const juste=!!z.juste;
   d.preuves.push({lecon:q.lecon,bande:a.bande,juste,code:juste?'':z.code||'sens',rep:passe?'':rep,attendu:q.attendu|| (q.sens==='fr'?q.fr[0]:q.ok[0]),dit:z.dit||'',regle:q.regle||'',question:q.h,stim:q.lu.fr||q.lu.cue||q.lu.dz||''});
   avance(d,juste);
  }
  p.actuelle=null;return true;
 };
 const ecoute=(p,id)=>{const a=p.actuelle;if(!a||a.id!==id||a.domaine!=='ecoute')return false;a.ecoute=true;return true};
 const compte=p=>p.domaines.reduce((n,d)=>n+d.preuves.length+d.absentes,0);
 const bilan=p=>{
  if(p.phase!=='termine')return null;
  const domaines=DOMAINES.map(d=>{
   const x=p.domaines.find(x=>x.id===d.id),preuves=x?.preuves||[];
   const parNiveau=Array.from({length:3},(_,b)=>{const l=preuves.filter(x=>x.bande===b);return{b,n:l.length,ok:l.filter(x=>x.juste).length}});
   const niveau=estime(preuves);
   const erreurs=preuves.filter(x=>!x.juste);
   // Une lacune explicite vaut mieux qu'un palier extrapolé.
   const cible=niveau===null?null:Math.min(niveau,2);
   const faibles=[...erreurs].sort((a,b)=>a.bande-b.bande);
   const ids=niveau===null?[]:[...new Set([...faibles.map(e=>e.lecon),...candidats(d.id,cible).map(l=>l.id)])].slice(0,2);
   return{id:d.id,nom:d.nom,niveau,parNiveau,n:preuves.length,ok:preuves.filter(x=>x.juste).length,nonEvalue:NB-preuves.length,lecons:ids,erreurs};
  });
  const effectifs=domaines.filter(d=>d.niveau!==null),minimum=effectifs.length?Math.min(...effectifs.map(d=>d.niveau)):null;
  const ordre=[...effectifs].sort((a,b)=>a.niveau-b.niveau||a.ok/a.n-b.ok/b.n||DOMAINES.findIndex(x=>x.id===a.id)-DOMAINES.findIndex(x=>x.id===b.id));
  const lecons=[...new Set(ordre.flatMap(d=>d.lecons.slice(0,1)))].slice(0,3);
  return{version:1,domaines,premiereEtape:lecons.length?E.PAR[lecons[0]].e:null,repere:minimum,lecons,questions:domaines.reduce((n,d)=>n+d.n,0)};
 };
 // Un emplacement réservé dans la carte extensible de la sauvegarde, pas
 // un mot, une leçon ou un événement de suivi. Les anciens clients le
 // fusionnent déjà comme une valeur datée, et une remise à zéro l'efface.
 const CLE='@wah-positionnement';
 const CODES=new Set(['personne','temps','negation','genre','article','ordre','manque','forme','ailleurs','sens','precis','mot','non-su','inconnu','vide']);
 const repere=n=>['À travailler','Premiers repères','Bases du quotidien','Phrases plus complexes'][n]||'Non évalué';
 const idCours=id=>typeof id==='string'&&Object.hasOwn(E.PAR,id);
 const ids=(a,max)=>Array.isArray(a)?[...new Set(a.slice(0,30).filter(idCours))].slice(0,max):[];
 const dateValide=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(Date.parse(d)).toISOString().slice(0,10)===d;
 const entier=n=>Number.isInteger(n)&&n>=0&&n<=NB;
 // Liste blanche : ni réponse saisie, ni modèle, consigne, détail, transcription,
 // nom de compte, ni enregistrement. Recalcule les indicateurs depuis les effectifs.
 const synthese=(r,date)=>{
  if(r?.version!==1||!dateValide(date)||!Array.isArray(r.domaines)||r.domaines.length!==DOMAINES.length)return null;
  const domaines=[];
  for(const d of DOMAINES){
   const x=r.domaines.find(e=>e?.id===d.id);
   if(!x||!Array.isArray(x.parNiveau)||x.parNiveau.length!==3)return null;
   const parNiveau=[];
   for(let b=0;b<3;b++){
    const y=x.parNiveau[b];
    if(y?.b!==b||!entier(y.n)||!entier(y.ok)||y.ok>y.n)return null;
    parNiveau.push({b,n:y.n,ok:y.ok});
   }
   const n=parNiveau.reduce((s,y)=>s+y.n,0),ok=parNiveau.reduce((s,y)=>s+y.ok,0);
   if(n>NB)return null;
   const preuves=parNiveau.flatMap(y=>Array.from({length:y.n},(_,i)=>({bande:y.b,juste:i<y.ok})));
   const niveau=estime(preuves),erreurs=[];
   if(Array.isArray(x.erreurs))for(const e of x.erreurs.slice(0,NB)){
    if(erreurs.length>=n-ok)break;
    if(idCours(e?.lecon)&&typeof e.code==='string'&&CODES.has(e.code))erreurs.push({lecon:e.lecon,code:e.code});
   }
   domaines.push({id:d.id,nom:d.nom,niveau,parNiveau,n,ok,nonEvalue:NB-n,lecons:niveau===null?[]:ids(x.lecons,2),erreurs});
  }
  const effectifs=domaines.filter(d=>d.niveau!==null);
  if(!effectifs.length)return null;
  const ordre=[...effectifs].sort((a,b)=>a.niveau-b.niveau||a.ok/a.n-b.ok/b.n||DOMAINES.findIndex(x=>x.id===a.id)-DOMAINES.findIndex(x=>x.id===b.id));
  const lecons=[...new Set(ordre.flatMap(d=>d.lecons.slice(0,1)))].slice(0,3);
  return{version:1,date,domaines,premiereEtape:lecons.length?E.PAR[lecons[0]].e:null,repere:Math.min(...effectifs.map(d=>d.niveau)),lecons,questions:domaines.reduce((n,d)=>n+d.n,0)};
 };
 const horodatage=t=>Number.isSafeInteger(t)&&t>=0;
 // Le résumé public reste inchangé. Le moteur peut demander l'heure déjà enregistrée, sans modifier l'archive.
 const lireSauve=(w,{avecHeure=false}={})=>{
  const x=w?.[CLE],b=horodatage(x?.t)?synthese(x.bilan,x.bilan?.date):null;return b&&avecHeure?{...b,horodatage:x.t}:b;
 };
 const archive=(w,r,date,t)=>{
  if(!horodatage(t))return null;
  const bilan=synthese(r,date);if(!bilan)return null;
  const ancien=w?.[CLE]?.t;
  return{t:Math.max(t,horodatage(ancien)&&ancien<Number.MAX_SAFE_INTEGER?ancien+1:0),bilan};
 };
 // Suivi réellement travaillé, séparé du test initial. Pas de pourcentage de
 // maîtrise de l'oral ou de l'expression déduit d'un simple exercice écrit.
 const parcours=(w,auj,K)=>DOMAINES.filter(d=>['grammaire','conjugaison','vocabulaire'].includes(d.id)).map(d=>{
  const l=E.LECONS.filter(l=>l.type===({grammaire:'G',conjugaison:'C',vocabulaire:'V'}[d.id]));
  return{id:d.id,nom:d.nom,total:l.length,solides:l.filter(l=>K.etat(w?.['#'+l.id],auj)>=3).length};
 });
 const tableau=(w,auj,K,esc)=>{
  const r=lireSauve(w),pr=parcours(w,auj,K);
  const ligne=d=>'<div class="li"><div class="m"><b>'+esc(d.nom)+'</b><p>'+esc(d.niveau===null?'Non évalué':repere(d.niveau))+(d.n?' · '+d.ok+'/'+d.n+' réponses justes':'')+'</p></div></div>';
  const bilanHtml=r?'<p class="jn">Dernier test : '+esc(new Date(r.date+'T12:00Z').toLocaleDateString('fr-FR',{timeZone:'UTC'}))+'</p>'+r.domaines.map(ligne).join('')+'<p class="jn">Repères du test, pas une mesure de maîtrise ni un niveau officiel.</p>'+(r.lecons.length?'<h4>Cours conseillés</h4>'+r.lecons.map(id=>'<button class="cours" data-lecon="'+esc(id)+'"><span class="t">'+esc(E.PAR[id].t)+'</span><span aria-hidden="true">›</span></button>').join(''):''):'<p>Fais le test pour obtenir tes repères par compétence.</p>';
  const progress=pr.map(d=>'<div class="li"><div class="m"><b>'+esc(d.nom)+'</b><p>'+d.solides+'/'+d.total+' cours solides ou acquis</p><div class="bar" role="img" aria-label="'+esc(d.solides+' cours solides sur '+d.total)+'"><i style="width:'+(d.total?100*d.solides/d.total:0)+'%"></i></div></div></div>').join('');
  return '<div class="box" id="diag-bilan"><h3>Mon niveau</h3>'+bilanHtml+'<button class="ghost large" data-pos="ouvrir">'+(r?'Refaire le test de niveau':'Faire le test de niveau')+'</button></div><div class="box"><h3>Mes cours par compétence</h3>'+progress+'<p class="jn">L’écoute et l’expression écrite sont évaluées séparément dans le diagnostic.</p></div>';
 };
 // Écran autonome dans le conteneur de leçon déjà protégé contre les changements de compte.
 const interfacePour=o=>{
  const {$,esc,foot}=o;
  const entete=(n,total)=>{$('pbar').style.width=(total?100*n/total:0)+'%';$('hearts').innerHTML='';$('hearts').removeAttribute('aria-label');$('body').scrollTop=0};
  const intro=()=>{
   entete(0,1);$('ex').innerHTML='<p class="eyebrow">Mon parcours</p><h2 class="tt" tabindex="-1">Où en es-tu en darija ?</h2><p class="but">Un diagnostic pour trouver les cours qui te correspondent, même si tu comprends déjà ta famille.</p><div class="box"><p>24 à 30 questions, environ 8 à 12 minutes. Écris en lettres latines ou en arabe, sans aide. La difficulté évolue selon tes réponses.</p><p>Tu peux passer une question. Rien ne modifie tes points ni tes cours acquis. Seul le bilan résumé sera conservé dans ton profil, sans tes réponses.</p><p>Le test estime tes compétences dans Wah, pas un niveau officiel. Il ne note ni ta prononciation ni ton expression orale.</p></div>';
   const audio=o.canAudio&&[0,1,2].every(b=>new Set(audioQuestions(b,o.canAudio).map(unique)).size>=NB);
   foot((audio?'<button class="cta" data-pos="avec">Commencer avec écoute</button><button class="ghost large" data-pos="sans">Sans le son</button>':'<button class="cta" data-pos="sans">Commencer sans le son</button>'));
  };
  const affichage=Q=>{
   if(!Q.diagnostic)return intro();
   const p=Q.diagnostic;
   const a=suivant(p);if(!a)return resultat(Q);
   entete(compte(p),p.limite);
   const q=a.q,l=q.lu,oral=a.domaine==='ecoute',d=DOMAINES.find(x=>x.id===a.domaine),num=compte(p)+1;
   const son=oral?'<div class="row"><button type="button" class="ghost" data-pos="ecouter" data-pos-id="'+a.id+'">Écouter</button><button type="button" class="ghost" data-pos="lent" data-pos-id="'+a.id+'">Plus lent</button></div><p id="pos-son" class="jn" aria-live="polite">Écoute avant de répondre.</p>':'';
   const stim=oral?'':(l.cue?'<p class="ask">'+esc(l.cue)+'</p>':'')+(l.dz?'<p class="ask dzq">'+esc(l.dz)+'</p>':'')+(l.ar&&!l.faux?'<p class="ar arq" lang="ar">'+esc(l.ar)+'</p>':'')+(l.fr?'<p class="ask">'+esc(l.fr)+'</p>':'');
   $('ex').innerHTML='<form class="q" id="position-rep" data-pos-id="'+a.id+'" autocomplete="off"><p class="eyebrow">'+esc(d.nom)+' · '+num+' / '+p.limite+'</p><h2 class="tt" tabindex="-1">'+esc(q.h)+'</h2>'+son+stim+'<label for="pos-rep">'+(q.sens==='fr'?'Ta réponse en français':'Ta réponse en darija')+'</label><input id="pos-rep" class="inp" type="text" maxlength="500" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="'+(q.sens==='fr'?'fr':'ar-Latn')+'" placeholder="'+(q.sens==='fr'?'En français':'En lettres latines ou en arabe')+'"><div class="aides"><button class="skip" type="button" data-pos="passe" data-pos-id="'+a.id+'">Je ne sais pas</button>'+(oral?'<button class="skip" type="button" data-pos="inaudible" data-pos-id="'+a.id+'">Je n’entends pas le son</button>':'')+'</div><p id="pos-msg" role="status"></p></form>';
   foot('<button class="cta" type="submit" form="position-rep" id="pos-valide">Valider ma réponse</button>');
   if(Q.transition){
    Q.transition=false;
    const boutons=[...$('ex').querySelectorAll('[data-pos=passe],[data-pos=inaudible]')];
    boutons.forEach(b=>b.disabled=true);
    setTimeout(()=>boutons.forEach(b=>b.disabled=false),250);
   }
   $('ex').querySelector('h2')?.focus({preventScroll:true});
  };
  const resultat=Q=>{
   const r=bilan(Q.diagnostic);entete(1,1);
   if(Q.bilanEnregistre===undefined)Q.bilanEnregistre=o.sauve?.(Q,r)||'non';
   const niveaux=['À travailler','Premiers repères repérés','Bases repérées','Phrases plus complexes repérées'];
   const cards=r.domaines.map(d=>'<div class="box"><h3>'+esc(d.nom)+'</h3><p><b>'+esc(d.niveau===null?'Non évalué':niveaux[d.niveau])+'</b>'+(d.n? ' · '+d.ok+' / '+d.n+' bonnes réponses':'')+'</p>'+(d.nonEvalue&&d.n?'<p class="jn">'+d.nonEvalue+' question(s) non évaluée(s).</p>':'')+(d.lecons.length?'<p class="jn">Cours conseillés : '+d.lecons.map(id=>esc(E.PAR[id].t)).join(', ')+'</p>':'')+'</div>').join('');
   const rec=r.lecons.map(id=>'<button class="cours" data-pos="lecon" data-pos-lecon="'+esc(id)+'"><span class="t">'+esc(E.PAR[id].t)+'<small>Étape '+(E.PAR[id].e+1)+'</small></span><span aria-hidden="true">›</span></button>').join('');
   const erreurs=r.domaines.flatMap(d=>d.erreurs).slice(0,8).map(e=>'<div class="li"><div class="m"><b>'+esc(E.PAR[e.lecon].t)+'</b><p>'+esc(e.question)+(e.stim?' — '+esc(e.stim):'')+'</p><p>Ta réponse : '+esc(e.rep||'Question passée')+'</p><p>Réponse attendue : <b>'+esc(e.attendu)+'</b></p>'+(e.dit?'<p>'+esc(e.dit)+'</p>':'')+(e.regle?'<p>'+esc(e.regle)+'</p>':'')+'</div></div>').join('');
   $('ex').innerHTML='<p class="eyebrow">Diagnostic terminé</p><h2 class="tt" tabindex="-1">Ton profil d’apprentissage</h2><p class="but">'+r.questions+' réponses évaluées. Ce bilan est indicatif, il ne déverrouille ni ne valide de cours.</p>'+cards+'<h3>Par où commencer ?</h3>'+(rec||'<p>Refais le test pour obtenir davantage de repères.</p>')+(erreurs?'<details><summary>Revoir quelques réponses et explications</summary>'+erreurs+'</details>':'')+'<div class="box"><h3>Et à l’oral ?</h3><p>Essaie de raconter ta journée à un proche. Wah ne peut pas mesurer ta fluidité ni ta prononciation : le résultat écrit ne remplace pas une conversation.</p></div><p class="jn">'+(Q.bilanEnregistre==='local'?'Bilan conservé dans ton profil. Retrouve-le dans Moi → Progrès.':Q.bilanEnregistre==='attente'?'Bilan en mémoire ; synchronisation en attente.':'Le bilan n’a pas pu être enregistré.')+' Les réponses détaillées restent dans cette séance.</p>';
   foot('<button class="cta" data-pos="fin">Terminer</button>');$('ex').querySelector('h2')?.focus({preventScroll:true});
  };
  const traite=(Q,id,rep,options)=>{
   if(!Q?.diagnostic)return false;
   if(repond(Q.diagnostic,id,rep,options)){o.tais();Q.transition=true;affichage(Q);return true}
   return false;
  };
  const envoyer=(Q,f)=>{
   if(!Q?.diagnostic)return false;
   const a=Q.diagnostic.actuelle;if(!a||String(a.id)!==f.dataset.posId)return false;
   const inp=$('pos-rep'),rep=inp?.value||'';
   if(!traite(Q,a.id,rep,{famille:o.famille(a.q)})){$('pos-msg').textContent=a.domaine==='ecoute'&&!a.ecoute?'Écoute la phrase, ou indique que le son est indisponible.':'Écris une réponse, ou passe la question.';inp?.focus()}
   return true;
  };
  const clic=(Q,d)=>{
   if(Q?.kind!=='positionnement')return false;
   if(d.pos==='avec'||d.pos==='sans'){
    if(Q.diagnostic)return true;
    Q.diagnostic=cree({audio:d.pos==='avec'?o.canAudio:()=>false});affichage(Q);return true;
   }
   if(d.pos==='fin'){o.ferme();return true}
   if(d.pos==='lecon'){
    const r=Q.diagnostic&&bilan(Q.diagnostic);
    if(r?.lecons.includes(d.posLecon))o.lecon(d.posLecon);
    return true;
   }
   const p=Q.diagnostic,a=p?.actuelle;
   if(!a||String(a.id)!==d.posId)return true;
   if(d.pos==='ecouter'||d.pos==='lent'){
    if(a.domaine==='ecoute'&&o.canAudio(a.q.lu.audio)&&ecoute(p,a.id)){o.say(a.q.lu.audio,d.pos==='lent');$('pos-son').textContent='Tu peux réécouter ou répondre.'}
    return true;
   }
   if(d.pos==='passe'||d.pos==='inaudible')traite(Q,a.id,'',{passe:d.pos==='passe',indisponible:d.pos==='inaudible'});
   return true;
  };
  return{montre:affichage,clic,envoie:envoyer};
 };
 return{DOMAINES,NB,CLE,bande,candidats,contexte,avance,estime,cree,suivant,repond,ecoute,compte,bilan,synthese,lireSauve,archive,parcours,tableau,interfacePour};
})();
if(typeof module!='undefined')module.exports=WahPositionnement;

