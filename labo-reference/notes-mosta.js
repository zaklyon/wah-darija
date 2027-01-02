// Retours distincts du lexique général : PR #31, contexte vérifié dans PR #32 (7623af8).
// Une seule locutrice, aucune graphie arabe ni généralisation ajoutée.
const WahMostaNotes = (() => {
  const source='Retour de terrain à Mostaganem · une locutrice · 30 décembre 2026';
  return [
    {dz:'qare3ni',fr:'attends-moi',note:'Variante de stennani, uniquement pour « attends-moi » ; pas une règle pour les autres personnes.'},
    {dz:'el-7emma',fr:'la fièvre (maladie)',note:'Dans un contexte de fièvre, jamais pour la chaleur du temps. Exemple du cours : Weldi 3andah el-7emma.'},
    {dz:'la chaîne',aliases:'la chaine',fr:'la file d’attente',note:'Nom seul. L’accord de l’adjectif reste à confirmer ; pas de phrase construite avec cette variante.'},
    {dz:'yak',fr:'… non ? / n’est-ce pas ?',note:'En fin de phrase : Golt lek, yak ? Ne remplace pas yakhi au début d’une phrase d’étonnement.'},
    {dz:'koun 3andi',fr:'si j’avais…',note:'Hypothèse imaginée à la première personne, variante de loukan 3andi. Ne remplace pas ila pour une condition possible.'},
    {dz:'mertou',fr:'sa femme (à lui)',note:'Le cours explique aussi martah. Ne pas généraliser cette terminaison à d’autres possessifs.'},
    {dz:'kbir 3liya',fr:'plus âgé que moi',note:'Forme donnée pour « mon frère est plus âgé que moi ». Autres personnes et féminin à confirmer.'}
  ].map(n=>({...n,source}));
})();
if(typeof module!=='undefined')module.exports=WahMostaNotes;
