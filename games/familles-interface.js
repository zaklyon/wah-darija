(()=>{
'use strict';
const $=id=>document.getElementById(id);
const F={fermiers:['Fermiers','#739740'],pecheurs:['Pêcheurs','#317c9a'],boulangers:['Boulangers','#cf8c38'],cuisiniers:['Cuisiniers','#b85b4e'],artisans:['Artisans','#9b6ba3'],commercants:['Commerçants','#cc9c36'],jardiniers:['Jardiniers','#419173']};
const M={pere:'Le père',mere:'La mère',fils:'Le fils',fille:'La fille','grand-pere':'Le grand-père','grand-mere':'La grand-mère'};
const elements=id=>id.split(':'),nom=id=>{const [f,m]=elements(id);return M[m]+' · '+F[f][0]};
const e=(tag,texte,classe)=>{const a=document.createElement(tag);if(texte!=null)a.textContent=texte;if(classe)a.className=classe;return a};
const engine=typeof WahFamilles==='undefined'?null:WahFamilles;
if(!engine||!engine.nouvelle||!engine.vue||typeof WahFamillesIA==='undefined'){$('disponibilite').textContent='Avant-première : le moteur du jeu est encore en cours de développement.';return}
let table=null,mode='ia',niveau='normal',timer=0,generation=0;
const niveaux={facile:'Facile',normal:'Normal',expert:'Expert'};
const nomJ=(j)=>mode==='ia'?(j===0?'Toi':'IA'):'Joueur '+(j+1);
const options=(select,values,label)=>{select.replaceChildren(...values.map(x=>{const o=e('option',label(x));o.value=x;return o}))};
function annonce(v){if(v.termine)return 'Partie terminée.';const d=v.dernier;if(!d)return v.ia?'Au tour de l’IA.':'À toi de jouer.';
 const nomme=nomJ(d.joueur)+' demande '+nom(d.carte)+'. ';
 return nomme+({recu:'Carte récupérée.', 'pioche-cible':'Bonne carte piochée.', 'pioche-autre':'Carte piochée, changement de tour.', 'sans-pioche':'Pas de carte, changement de tour.'}[d.resultat]||'')+(v.ia?' Au tour de l’IA.':'')}
function remplirMembres(v){options($('membre'),v.choix.filter(c=>elements(c)[0]===$('famille').value),c=>M[elements(c)[1]]);}
function affiche(){if(!table)return;const v=table.vue();
 $('scores').replaceChildren(...v.gagnees.map((l,j)=>{const a=e('div',null,'score');a.append(e('span',nomJ(j)),e('strong',l.length+' / 7'),e('small',l.map(f=>F[f][0]).join(' · ')||'Aucune famille complète'));return a}));
 $('statut').textContent=annonce(v);$('rideau').hidden=!v.rideau;$('table').hidden=v.rideau||v.termine;$('fin').hidden=!v.termine;
 $('passage').textContent='Au tour de '+nomJ(v.joueur);
 if(v.termine){$('main').replaceChildren();$('famille').replaceChildren();$('membre').replaceChildren();$('gagnant').textContent=(mode==='ia'&&v.gagnant===0?'Tu as gagné !':nomJ(v.gagnant)+' gagne !');return}
 if(v.rideau){$('main').replaceChildren();$('famille').replaceChildren();$('membre').replaceChildren();$('phrase').hidden=true;$('demande').hidden=true;return}
 $('pioche').textContent=v.pioche+' en pioche · '+v.adversaire+' cartes adverses';
 $('main').replaceChildren(...[...v.main].sort().map(id=>{const [f,m]=elements(id),c=e('div',null,'carte');c.style.setProperty('--accent',F[f][1]);c.append(e('small',F[f][0]),e('strong',M[m]));return c}));
 $('demande').hidden=v.ia||!v.choix.length;$('phrase').hidden=!v.selection;$('demander').disabled=!!v.selection;
 if(!v.selection){const prev=$('famille').value,l=[...new Set(v.choix.map(c=>elements(c)[0]))];options($('famille'),l,f=>F[f][0]);if(l.includes(prev))$('famille').value=prev;remplirMembres(v)}
 if(v.selection){const [f,m]=elements(v.selection.carte);$('consigne').textContent='« Dans la famille des '+F[f][0].toLowerCase()+', je voudrais '+M[m].toLowerCase()+'. »';$('confirmer').dataset.jeton=v.selection.jeton}
 $('famille').disabled=$('membre').disabled=!!v.selection;
 clearTimeout(timer);
 if(v.ia){const g=generation;timer=setTimeout(()=>{if(g===generation&&table&&table.tourIA())affiche()},900)}
}
function debut(m){clearTimeout(timer);generation++;mode=m;table=WahTableFamilles.creer(engine,{mode,niveau,graine:Math.floor(Math.random()*4294967296)});$('titre-partie').textContent=mode==='ia'?'Contre l’IA · '+niveaux[niveau]:'À deux';$('accueil').hidden=true;$('partie').hidden=false;affiche()}
$('solo').disabled=$('duo').disabled=false;
$('disponibilite').textContent='Prototype : pratique orale libre, sans note de prononciation ni point de cours.';
$('solo').onclick=()=>{niveau=$('niveau').value;debut('ia')};$('duo').onclick=()=>debut('local');$('rejouer').onclick=()=>debut(mode);
$('quitte').onclick=()=>{if(!table)return;clearTimeout(timer);generation++;table=null;$('partie').hidden=true;$('accueil').hidden=false;$('main').replaceChildren();$('famille').replaceChildren();$('membre').replaceChildren();$('phrase').hidden=true};
$('pret').onclick=()=>{if(table?.pret())affiche()};
$('famille').onchange=()=>{if(table)remplirMembres(table.vue())};
$('demander').onclick=()=>{if(table&&!table.vue().selection&&table.prepare($('membre').value))affiche()};
$('annuler').onclick=()=>{table?.annule();affiche()};
$('confirmer').onclick=()=>{if(table?.confirme(Number($('confirmer').dataset.jeton)))affiche()};
})();
