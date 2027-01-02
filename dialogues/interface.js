(()=>{
'use strict';
const $=id=>document.getElementById(id);
if(typeof WahDialogues==='undefined'){ $('statut-accueil').textContent='Les dialogues ne sont pas disponibles. Recharge la page.';return; }
const M=WahDialogues;
const e=(tag,texte,classe)=>{const a=document.createElement(tag);if(texte!=null)a.textContent=texte;if(classe)a.className=classe;return a};
const icones={cafe:'☕',marche:'🛍️',ami:'💬'};
const etiquette={RendezVous:'Rendez-vous'};
let etat=null,audio=null,urlAudio=null,generation=0;
// On utilise exclusivement les packs publics (aucun accès aux vocaux personnels).
const cid=t=>{t=(typeof MEME_VOIX!=='undefined'&&MEME_VOIX[t])||t;let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};
const index=new Map();
if(typeof VOIX_METHODE!=='undefined')for(const [pack,ids] of Object.entries(VOIX_METHODE))for(const id of ids.split(' '))if(id)index.set(id,pack);
const cle=(ar,voix)=>{const perso=cid(ar+'@'+voix),simple=cid(ar);return index.has(perso)?perso:index.has(simple)?simple:null};
function stop(){generation++;if(audio){audio.pause();audio=null}if(urlAudio){URL.revokeObjectURL(urlAudio);urlAudio=null}}
async function parle(){
 if(!etat||M.courant(etat).fin)return;
 const sc=M.scene(etat.id),d=M.courant(etat).dit,id=cle(d.ar,sc.voix);if(!id)return;
 stop();const g=generation;$('audio').disabled=true;$('audio-retour').textContent='Chargement…';
 try{
  const r=await fetch('../voix/'+index.get(id)+'.json');if(!r.ok)throw Error('audio absent');
  const data=await r.json();if(g!==generation)return;
  const a=data.find(x=>x.id===id);if(!a?.a)throw Error('audio absent');
  const bytes=Uint8Array.from(atob(a.a),c=>c.charCodeAt(0));urlAudio=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
  audio=new Audio(urlAudio);await audio.play();if(g===generation)$('audio-retour').textContent='';
 }catch{if(g===generation)$('audio-retour').textContent='Voix indisponible. Tu peux continuer avec le texte.'}
 finally{if(g===generation)$('audio').disabled=false}
}
function affiche(reset=true){
 if(!etat)return;
 const sc=M.scene(etat.id),n=M.courant(etat);
 $('titre').textContent=sc.titre;$('mission').textContent=sc.intro;$('mode-actif').textContent=etat.guide?'Guidé':'Immersion';
 $('faits').replaceChildren(...(Object.keys(etat.faits).length?Object.entries(etat.faits).map(([k,v])=>{const x=e('div');x.append(e('dt',etiquette[k]||k),e('dd',v));return x}):[e('div','Aucune décision prise.','muted')]));
 $('journal').replaceChildren(...etat.journal.map(j=>{const d=e('div',null,'echange');d.append(e('strong',sc.personnage),e('p',j.dit.dz),e('strong','Toi'),e('p',j.texte),e('small',j.modele.fr));return d}));
 $('tour').hidden=!!n.fin;$('fin').hidden=!n.fin;
 if(n.fin){stop();$('fin-titre').textContent=n.titre;$('fin-texte').textContent=n.consigne;
  $('bilan').replaceChildren(e('p',etat.journal.length+' répliques reconnues.'),e('p',etat.sansAide+' sans aide · '+etat.avecAide+' avec aide.'),e('small','Ce bilan décrit cette partie, pas ton niveau de darija. Une réponse non reconnue n’est pas forcément incorrecte.'));$('fin-titre').focus({preventScroll:true});$('fin-titre').scrollIntoView({block:'start'});return;}
 if(reset){
  stop();$('interlocuteur').textContent=sc.personnage;$('initiale').textContent=sc.personnage.split(' ').at(-1).slice(0,1).toUpperCase();
  $('replique').textContent=n.dit.dz;$('replique-ar').textContent=n.dit.ar;$('traduction').textContent=n.dit.fr;
  $('audio').hidden=!cle(n.dit.ar,sc.voix);$('audio').disabled=false;$('audio-retour').textContent='';
  $('consigne').textContent=n.consigne;$('formulaire').dataset.jeton=etat.jeton;$('reponse').value='';$('retour').textContent='';
  $('indice-texte').textContent=n.indice;$('liste-modeles').replaceChildren(...n.options.map(o=>{const d=e('div',null,'aide-modele'),ar=e('p',o.ar,'ar');ar.lang='ar';ar.dir='rtl';d.append(e('b',o.dz),ar,e('small',o.choix+' · '+o.fr));return d}));
 }
 const vu=etat.guide||etat.aides.includes('traduction');
 $('traduction').hidden=!vu;$('voir-traduction').hidden=vu;
 $('indice-texte').hidden=!etat.aides.includes('indice');$('liste-modeles').hidden=!etat.aides.includes('modele');
 $('indice').disabled=etat.aides.includes('indice');$('modeles').disabled=etat.aides.includes('modele');
}
function debut(id){stop();etat=M.cree(id,{guide:document.querySelector('[name=mode]:checked').value==='guide'});$('accueil').hidden=true;$('partie').hidden=false;affiche();$('titre').focus({preventScroll:true});window.scrollTo(0,0)}
for(const s of M.scenes){const b=e('button',null,'scenario');b.type='button';b.dataset.scene=s.id;const texte=e('span');texte.append(e('span',s.titre,'nom'),e('span',s.intro,'detail'),e('small',s.niveau+' · '+s.duree));b.append(e('span',icones[s.id]||'','embleme'),texte,e('span','›','chev'));b.onclick=()=>debut(s.id);$('catalogue').append(b)}
$('quitte').onclick=()=>{stop();etat=null;$('partie').hidden=true;$('accueil').hidden=false;$('journal').replaceChildren();$('faits').replaceChildren();$('reponse').value='';$('retour').textContent='';$('liste-modeles').replaceChildren();$('catalogue').querySelector('button').focus();window.scrollTo(0,0)};
$('rejouer').onclick=()=>{if(etat)debut(etat.id)};
$('formulaire').onsubmit=evt=>{
 evt.preventDefault();if(!etat)return;
 const z=M.repond(etat,Number($('formulaire').dataset.jeton),$('reponse').value);
 etat=z.etat;
 if(z.statut==='reconnu'){affiche();if(!M.courant(etat).fin)$('tour').scrollIntoView({block:'start'});}
 else if(z.statut==='non-reconnu')$('retour').textContent='Je ne reconnais pas encore cette formulation. Elle peut être correcte : essaie une autre façon, ou compare les modèles.';
 else if(z.statut==='vide')$('retour').textContent='Écris une réponse pour continuer.';
};
for(const [id,type] of [['voir-traduction','traduction'],['indice','indice'],['modeles','modele']])$(id).onclick=()=>{if(etat){etat=M.aide(etat,type);affiche(false)}};
$('audio').onclick=parle;window.addEventListener('pagehide',stop);
})();
