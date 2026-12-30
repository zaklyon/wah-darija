'use strict';
(()=>{
 const $=id=>document.getElementById(id),deck=WahMystere.cartes(COURSE);
 let partie,guide=true;
 function afficher(){
  const v=partie.vue();$('accueil').hidden=true;$('tour').hidden=v.phase==='fini';$('fin').hidden=v.phase!=='fini';$('cache').hidden=v.phase!=='cache';$('carte').hidden=v.phase!=='visible';
  $('compteur').textContent='Manche '+Math.min(v.tour,v.total)+' / '+v.total;$('score').textContent=v.score+' trouvés';
  // Ne pas laisser le secret dans le DOM (ni sur l'écran, ni dans l'arbre d'accessibilité).
  for(const id of ['mot','ar','fr','indice'])$(id).textContent='';$('interdits').replaceChildren();$('indice').hidden=true;
  if(v.phase==='cache'){$('joueur').textContent='Joueur '+v.joueur+' : à toi de décrire';$('joueur').focus()}
  if(v.carte){const c=v.carte;$('mot').textContent=c.mot.dz;$('ar').textContent=c.mot.ar;$('fr').textContent=c.mot.fr;
   for(const w of c.non.slice(0,guide?2:3)){const li=document.createElement('li');li.textContent=w.dz+' — '+w.fr;$('interdits').append(li)}
   if(guide){$('indice').textContent='Piste : '+c.indice;$('indice').hidden=false}
   $('mot').focus();
   // Chaque bouton garde le numéro de la manche qu'il affiche.
   for(const[id,ok]of [['trouve',true],['passe',false]])$(id).onclick=()=>{if(partie.decide(ok,v.tour))afficher()};
  }
  if(v.phase==='fini'){$('resultat').textContent=v.score+' / '+v.total+' mots trouvés';$('bilan').replaceChildren();for(const x of v.historique){const li=document.createElement('li');li.textContent=(x.trouve?'Trouvé : ':'À revoir : ')+x.mot.dz+' — '+x.mot.fr;$('bilan').append(li)}$('resultat').focus()}
 }
 $('jouer').onclick=()=>{guide=document.querySelector('[name=niveau]:checked').value==='guide';partie=WahMystere.partie(deck);afficher()};
 $('reveler').onclick=()=>{if(partie.revele())afficher()};
 $('rejouer').onclick=()=>{$('fin').hidden=true;$('bilan').replaceChildren();$('accueil').hidden=false;$('jouer').focus()};
 if(deck.length<8){$('jouer').disabled=true;$('accueil').querySelector('.note').textContent='Le jeu est momentanément indisponible : le lexique est incomplet.'}
})();
