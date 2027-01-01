// « Quoi de neuf » : montré une seule fois à une personne qui revient, jamais à un nouveau visiteur (testé dans tests/nouveautes.*).
//
// Pour annoncer une mise à jour : ajouter une entrée EN TÊTE, avec v = numéro suivant. N'annoncer que ce qui change
// quelque chose pour la personne, en quatre points au plus. Une correction interne ne mérite pas de fenêtre.
//   p : [ce que c'est, ce qu'on peut y faire]   ou : où retrouver ce qui a changé de place
const WahNouveautes=(()=>{
const LISTE=[
 {v:7,t:'Parle, apprends et joue en darija',p:[
  ['46 cours guidés','Apprends à relier tes phrases, comparer et raconter ; écoute 526 nouvelles phrases.'],
  ['Conversations libres','Au café, au marché ou entre amis : réponds en darija et la situation change.'],
  ['Deux jeux','Les 7 familles, à deux ou contre l’IA, et Mot mystère. Ils sont dans S’entraîner.'],
  ['Un dictionnaire','Et un conjugueur : cherche en français, en darija ou en arabe. Il est dans Cours, puis Lexique.']]},
 {v:6,t:'Prévoir et demander en darija',p:[
  ['Neuf nouveaux cours','Futur, ordres, interdictions, envies, possession, émotions, santé et argent.'],
  ['À toi de construire','36 phrases à construire avec des explications propres à chaque erreur, sans points.']]},
 {v:5,t:'Apprends à raconter hier',p:[
  ['Le passé et l’imparfait','Neuf nouveaux cours guidés pour raconter des faits et des habitudes.'],
  ['Construis tes phrases','36 phrases à écrire, avec les explications des erreurs, sans points.']]},
 {v:4,t:'Des cours pour construire tes phrases',p:[
  ['Cours guidés','17 leçons expliquées en situation : compare les phrases et comprends ce qui change.'],
  ['À toi de construire','Trois phrases à écrire dans chaque cours guidé, avec un modèle expliqué, sans points.']]},
 {v:3,t:'Des séances faites pour toi',p:[
  ['Test de niveau','Tu connais déjà un peu le darija ? Vingt-quatre questions et tu pars du bon endroit.'],
  ['Séance du jour','Chaque question s’adapte à tes réponses, avec de moins en moins d’aide.'],
  ['Planning','Choisis 5, 10 ou 15 minutes par jour : ta semaine se prépare toute seule.'],
  ['Carnet d’erreurs','Ce que tu confonds, dans S’entraîner. Touche une ligne pour la travailler.']]},
 {v:2,t:'Tu ne peux pas parler ?',p:[
  ['Dans le bus, au travail','Touche « Je ne peux pas parler » : tu choisis entre des réponses proches.']]},
 {v:1,t:'Wah a changé',p:[
  ['Séance du jour','Tu assembles, tu parles et tu écris, selon ce que tu as à revoir.'],
  ['Scénarios','Au marché, en taxi, au téléphone avec ta grand-mère : 12 personnages, chacun sa voix.'],
  ['46 leçons','Pour construire tes propres phrases. Si tu te trompes, l’app t’explique pourquoi.'],
  ['À deux','Avec quelqu’un qui parle darija : tu lis le français, il ou elle te le dit à sa façon.']],
  ou:'Tes anciennes étapes sont dans Cours, puis Parcours oral.'}];
const derniere=l=>l[0]?.v||0;
// Quelqu'un qui revient a déjà gagné ou noté quelque chose
const revient=s=>!!(s.xp>0||Object.keys(s.done||{}).length||Object.keys(s.mine||{}).length||Object.keys(s.w||{}).some(k=>k[0]!='@'));
const vu=s=>s.w?.['@nouveautes']?.v||0;
// Ce qui n'a pas été vu, le plus récent d'abord. Après une longue absence, deux annonces suffisent
const aVoir=(s,l=LISTE)=>revient(s)?l.filter(x=>x.v>vu(s)).slice(0,2):[];
// Gardé avec la progression : vu sur le téléphone, vu aussi sur l'ordinateur
const marque=(s,t,l=LISTE)=>{if(derniere(l)>vu(s))s.w['@nouveautes']={v:derniere(l),t}};
return{LISTE,derniere,revient,vu,aVoir,marque}})();
if(typeof module!='undefined')module.exports=WahNouveautes;
