// Moteur pur : seul un modèle explicitement accepté peut choisir une branche.
// Pas de rapprochement phonétique sur les détails qui changent le sens (prix, sucre, jour, quantité).
const WahDialogues=(()=>{
 const D=typeof module==='undefined'?WahDialoguesContenu:require('./contenu.js');
 const norm=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/ـ/g,'').replace(/[أإآٱ]/g,'ا').replace(/[’'ʼ]/g,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
 const scenes=new Map(D.scenes.map(s=>[s.id,s]));
 const scene=id=>scenes.get(id);
 const courant=s=>scene(s.id).noeuds[s.noeud];
 const cree=(id,{guide=true}={})=>{const sc=scene(id);if(!sc)throw Error('Scénario inconnu');return{id,noeud:sc.debut,jeton:1,guide,faits:{},journal:[],aides:[],essais:0,nonReconnu:0,avecAide:0,sansAide:0}};
 const aide=(s,type)=>{
  if(courant(s).fin||!['traduction','indice','modele'].includes(type)||s.aides.includes(type))return s;
  return{...s,aides:[...s.aides,type]};
 };
 const phrases=o=>[...o.ok,o.ar].map(norm);
 const identifier=(node,texte)=>{const a=norm(texte);if(!a)return[];return node.options.filter(o=>phrases(o).includes(a))};
 const repond=(s,jeton,texte)=>{
  const node=courant(s);
  if(node.fin||jeton!==s.jeton)return{etat:s,statut:'inactif'};
  if(typeof texte!=='string'||texte.length>180||!norm(texte))return{etat:s,statut:'vide'};
  const trouve=identifier(node,texte);
  if(trouve.length!==1)return{etat:{...s,essais:s.essais+1,nonReconnu:s.nonReconnu+1},statut:'non-reconnu'};
  const o=trouve[0],aideModele=s.aides.includes('modele'),aideIndice=s.aides.includes('indice'),aideTraduction=s.aides.includes('traduction')||s.guide,assist=aideModele||aideIndice||aideTraduction;
  const entree={noeud:s.noeud,dit:node.dit,texte:texte.trim(),modele:{dz:o.dz,ar:o.ar,fr:o.fr},aides:[...(s.guide&&!s.aides.includes('traduction')?['traduction']:[]),...s.aides],essais:s.essais+1};
  return{etat:{...s,noeud:o.suite,jeton:s.jeton+1,faits:{...s.faits,...o.fait},journal:[...s.journal,entree],aides:[],essais:0,avecAide:s.avecAide+Number(assist),sansAide:s.sansAide+Number(!assist)},statut:'reconnu'};
 };
 return{scenes:D.scenes,scene,courant,cree,norm,identifier,aide,repond};
})();
if(typeof module!=='undefined')module.exports=WahDialogues;
