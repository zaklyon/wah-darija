// Traduire une question en français : l'ordre est libre, ce qui est demandé ne l'est pas. « Tu es d'où ? » vaut « D'où es-tu ? », « Tu es où ? » non.
// Né de l'essai de Zakaria (« qui est elle » refusé) et de la revue de ChatGPT sur #36 (« d'où » confondu avec « où »).
import test from 'node:test';import assert from 'node:assert/strict';import C from '../correction.js';import E from '../exercices.js';
const juge=(fr,r)=>C.francais(r,{fr:[fr],voisins:[]}),juste=(fr,r)=>juge(fr,r).juste;
// [question attendue, formulations justes, réponses fausses]
const CAS=[
 ["D’où es-tu ? (à une femme)", "tu es d’où|d’où tu es|d’où est-ce que tu es|D’OU ES TU|t’es d’où|tu es de où", "tu es où|où es-tu|où tu es|où est-ce que tu es|d’où est-il|d’où êtes-vous|qui es-tu|tu es par où|tu n’es pas d’où"],
 ["Où travailles-tu ?", "tu travailles où|où tu travailles|où est-ce que tu travailles|ou travailles tu|tu travaille où", "tu travailles d’où|d’où travailles-tu|d’où tu travailles|d’où est-ce que tu travailles|par où tu travailles|il travaille où|tu ne travailles pas où|où travaillais-tu|où travailleras-tu|tu travaillais où|où travaillez-vous|quand travailles-tu|tu travailles chez qui"],
 ["De qui parles-tu ?", "tu parles de qui|de qui tu parles|de qui est-ce que tu parles", "tu parles à qui|à qui parles-tu|avec qui tu parles|qui parle|tu parles de quoi|de qui parle-t-il"],
 ["À qui parles-tu ?", "tu parles à qui|à qui tu parles", "tu parles de qui|de qui parles-tu|tu parles avec qui|qui te parle"],
 ["Où est mon père ?", "mon père est où|il est où mon père|où il est mon père|où est papa", "où est ton père|où est ma mère|qui est mon père|d’où est mon père|où est mon frère|mon père est là"],
 ["Où est l’hôpital ?", "l’hôpital est où|il est où l’hôpital|c’est où l’hôpital|où c’est l’hôpital", "où est l’hôtel|l’hôpital est loin|d’où est l’hôpital"],
 ["Où sont mes affaires ?", "mes affaires sont où|elles sont où mes affaires", "où sont tes affaires|où sont mes amis"],
 ["Où est la voiture de mon père ?", "la voiture de mon père est où|elle est où la voiture de mon père", "où est la voiture de mon frère|où est mon père|où est la voiture de ton père"],
 ["Quand arrive le bus ?", "le bus arrive quand|quand est-ce que le bus arrive|quand le bus arrive|il arrive quand le bus", "où arrive le bus|quand part le bus|quand arrive le train|depuis quand arrive le bus"],
 ["Combien le kilo ?", "c’est combien le kilo|le kilo est à combien|combien coûte le kilo|combien est-ce que coûte le kilo|il est à combien le kilo|le kilo c’est combien|quel est le prix du kilo", "combien de kilos|combien la pièce|où est le kilo|combien de kilos tu veux"],
 ["Combien coûte le poisson ?", "c’est combien le poisson|combien vaut le poisson|le poisson coûte combien", "combien de poisson|combien coûte le poulet|combien pèse le poisson|tu as combien de poissons"],
 ["Depuis combien de temps tu travailles là-bas ?", "tu travailles là-bas depuis combien de temps|depuis combien de temps travailles-tu là-bas|depuis combien de temps est-ce que tu travailles là-bas", "combien de temps tu travailles là-bas|pendant combien de temps tu travailles là-bas|depuis combien de temps il travaille là-bas|depuis quand tu travailles ici"],
 ["Qu’as-tu fait hier ?", "tu as fait quoi hier|qu’est-ce que tu as fait hier|hier tu as fait quoi|t’as fait quoi hier", "qu’a-t-il fait hier|tu as fait ça hier|qu’est-ce que tu fais aujourd’hui|pourquoi tu as fait ça hier"],
 ["Où étiez-vous hier ?", "vous étiez où hier|hier vous étiez où|où est-ce que vous étiez hier", "où étais-tu hier|d’où étiez-vous hier|vous étiez où"],
 ["Où as-tu mis la clé ?", "tu as mis la clé où|où est-ce que tu as mis la clé|t’as mis où la clé", "où a-t-il mis la clé|pourquoi as-tu mis la clé|tu n’as pas mis la clé où"],
 ["Pourquoi le petit pleure-t-il ?", "pourquoi le petit pleure|pourquoi est-ce que le petit pleure|pourquoi il pleure le petit|le petit pleure pourquoi", "pourquoi la petite pleure|pourquoi le petit ne pleure pas|quand le petit pleure|pourquoi tu pleures"],
 ["Pourquoi es-tu fâché ?", "pourquoi tu es fâché|tu es fâché pourquoi|pourquoi t’es fâché", "pourquoi est-il fâché|pourquoi tu n’es pas fâché|contre qui es-tu fâché"],
 ["Quand mange-t-on le déjeuner ?", "on mange le déjeuner quand|quand est-ce qu’on mange le déjeuner|quand on mange le déjeuner", "où mange-t-on le déjeuner|quand mange-t-il le déjeuner"],
 ["Où y a-t-il une pharmacie ici ?", "il y a une pharmacie où ici|où est-ce qu’il y a une pharmacie ici|où il y a une pharmacie ici", "il y a une pharmacie ici|où il y a une boulangerie ici"],
 ["Si tu étais à ma place, que ferais-tu ?", "si tu étais à ma place tu ferais quoi|si tu étais à ma place qu’est-ce que tu ferais", "si j’étais à ta place que ferais-tu|si tu étais à ma place où irais-tu"],
 ["Que s’est-il passé ? Dis-moi", "qu’est-ce qui s’est passé dis-moi|il s’est passé quoi dis-moi|qu’est-ce qu’il s’est passé dis-moi", "où ça s’est passé dis-moi|quand est-ce que ça s’est passé dis-moi"],
 ["T’es où, mon pote ? On t’attend !", "tu es où mon pote on t’attend|où es-tu mon pote on t’attend|t’es où mon pote on t’attend", "t’es d’où mon pote on t’attend|il est où mon pote on l’attend"],
 ["Que veux-tu ? (à un homme)", "tu veux quoi|qu’est-ce que tu veux|que tu veux", "qui veux-tu|tu veux qui|que veut-il|pourquoi tu veux"],
 ["Tu me comprends ?", "est-ce que tu me comprends|me comprends-tu", "tu le comprends|je te comprends|qui me comprend|tu ne me comprends pas"],
 ["Qui est venu ?", "qui est-ce qui est venu|c’est qui qui est venu", "avec qui es-tu venu|qui n’est pas venu|qui vient|il est venu|chez qui est-il venu"],
 ["Qui appelle mon frère ?", "qui est-ce qui appelle mon frère", "mon frère appelle qui|qui mon frère appelle"],
 ["C’est qui, elle ?", "qui est-elle|elle c’est qui", "avec qui est-elle|chez qui elle est|c’est à qui|de qui est-elle"],
 ["Combien d’enfants as-tu ?", "tu as combien d’enfants", "combien de frères as-tu|combien d’enfants a-t-il"],
 ["Quelle heure est-il ?", "il est quelle heure|quelle heure il est", "à quelle heure est-il là|quel jour est-il"],
 ["Tu viens avec qui ?", "avec qui viens-tu|avec qui est-ce que tu viens", "tu viens chez qui|qui vient avec toi|tu viens sans qui"],
 ["Qui te voit ?", "qui est-ce qui te voit", "qui vois-tu|tu vois qui|qui il voit"]];
test('chaque question accepte ses formulations courantes',()=>{for(const[fr,oui]of CAS)for(const r of oui.split('|'))assert.ok(juste(fr,r),`${fr} ← ${r}`)});
test('chaque question refuse une autre préposition, personne, négation, un autre temps ou un autre rôle',()=>{for(const[fr,,non]of CAS)for(const r of non.split('|'))assert.ok(!juste(fr,r),`${fr} ← ${r}`)});
test('les deux exercices signalés en revue, tels que Wah les pose',()=>{const q=(id,dz)=>{for(let p=0;p<=5;p++)for(let k=0;k<400;k++){const x=E.question(id,p,{});if(x?.sens=='fr'&&x.modele.dz==dz)return x}assert.fail(dz)};
 const nti=q('pers','mnin nti'),win=q('question','win tekhdem');for(const r of['Tu es d’où ?','D’où es-tu ?','d’où tu es','d\'ou es tu'])assert.ok(C.francais(r,nti).juste,r);for(const r of['Tu es où ?','Où es-tu ?','où tu es'])assert.ok(!C.francais(r,nti).juste,r);
 for(const r of['Tu travailles où ?','Où travailles-tu ?','où est-ce que tu travailles'])assert.ok(C.francais(r,win).juste,r);for(const r of['Tu travailles d’où ?','D’où travailles-tu ?','d’où est-ce que tu travailles'])assert.ok(!C.francais(r,win).juste,r);
 assert.match(C.francais('Tu es où ?',nti).dit,/« d’où », pas « où »/)});
// Toutes les questions écrites dans les cours, avec chaque autre mot interrogatif, au début et à la fin
const ECRITES=new Set(),cherche=x=>{if(Array.isArray(x))x.forEach((y,i)=>typeof y=='string'?y.includes('?')&&/[\u0621-\u064a]/.test(String(x[i-1]||''))&&ECRITES.add(y.replace(/\(.*?\)/g,'').trim()):cherche(y));else if(x&&typeof x=='object')Object.values(x).forEach(cherche)};E.LECONS.forEach(cherche);
const TETES=['où','d’où','par où','qui','à qui','de qui','avec qui','chez qui','de quoi','à quoi','quand','depuis quand','comment','pourquoi'],TETE=/^(d’où|où|quand|comment|pourquoi|qui)(?= )/i;
test('sur toutes les questions du cours, changer le mot interrogatif change la question',()=>{let n=0;for(const fr of ECRITES){const m=fr.match(TETE);assert.ok(juste(fr,fr),fr);if(!m)continue;const reste=fr.slice(m[0].length).replace(/[?!.]/g,'').trim();
  for(const t of TETES)for(const r of[t+' '+reste,reste+' '+t,t+' est-ce que '+reste]){if(t==m[0].toLowerCase())continue;n++;assert.ok(!juste(fr,r),`${fr} ← ${r}`)}}assert.ok(ECRITES.size>35&&n>500,ECRITES.size+' questions, '+n+' pièges')});
test('une affirmation ne répond pas à une question, et une faute de frappe sur le mot interrogatif se pardonne',()=>{for(const fr of ECRITES){const m=fr.match(TETE);if(m)assert.ok(!juste(fr,fr.slice(m[0].length)),fr)}for(const[fr,r]of[['Pourquoi tu n’as pas mangé ?','pourqoi tu n’as pas mangé'],['Combien coûte le poisson ?','conbien coûte le poisson']])assert.ok(juste(fr,r),r)});
