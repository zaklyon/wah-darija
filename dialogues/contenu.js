// Dialogues à embranchements, à partir du corpus de Wah. R = à relire à Mostaganem,
// y compris les extraits existants. C = assemblé avec les modèles du corpus (également à relire).
const WahDialoguesContenu=(()=>{
 const C=typeof module==='undefined'?CONVERSATIONS:require('../conversations.js');
 const P=typeof module==='undefined'?EPREUVES:require('../epreuves-contenu.js');
 const p=(dz,ar,fr,source,niveau='R')=>({dz,ar,fr,source,niveau});
 const t=(id,i)=>C.find(c=>c.id===id).tours[i];
 const dit=(id,i)=>p(...t(id,i).slice(0,3),'conversations.js:'+id+'/'+i);
 const rep=(id,i)=>{const a=t(id,i);return{...p(a[4].split('|')[0],a[5],a[6],'conversations.js:'+id+'/'+i),ok:a[4].split('|')}};
 const modele=(dz,ar,fr,source,ok=[])=>({...p(dz,ar,fr,source,'C'),ok:[dz,...ok]});
 const opt=(m,suite,choix,fait={})=>({...m,suite,choix,fait});
 const n=(dit,consigne,options,indice)=>({dit,consigne,options,indice});
 const fin=(titre,consigne)=>({fin:true,titre,consigne});
 const accord=modele('sa7a','صحّا','D’accord','epreuves-contenu.js:PAYER/accord',['wah','sa7a hak']);
 const prix=(nombre,dz,ar)=>nombre===300?dit('k-souk',4):p(...P.PAYER.total([nombre,dz,ar]),'epreuves-contenu.js:PAYER/total','C');
 const cafe={
  id:'cafe',titre:'Au café',personnage:'Le serveur',voix:'serveur',niveau:'Débutant',duree:'2–3 min',intro:'Commande une boisson et précise ce que tu veux. Tu décides de ta commande.',debut:'boisson',
  noeuds:{
   boisson:n(dit('k-cafe',0),'Choisis un café ou un thé à la menthe. Commande-le en darija.',[
    opt(rep('k-cafe',0),'sucre','Un café',{Boisson:'Café'}),
    opt(modele('bghit latay b en-na3na3','بغيت لاتاي بالنعناع','Je veux du thé à la menthe','cours.js:Manger et boire',['latay b en-na3na3','3tini latay b en-na3na3']),'the','Un thé à la menthe',{Boisson:'Thé à la menthe'})],'bghit = je veux ; qahwa = café ; latay = thé'),
   sucre:n(dit('k-cafe',1),'Précise si tu le veux avec ou sans sucre.',[
    opt(rep('k-cafe',1),'repas','Sans sucre',{Sucre:'Sans sucre'}),
    opt(modele('b es-sokkor','بالسكّر','Avec du sucre','epreuves-contenu.js:c-cafe/cafe1',['b sokkor','bes-sokkor']),'repas','Avec du sucre',{Sucre:'Avec sucre'})],'bla = sans ; b = avec'),
   repas:n(dit('k-cafe',2),'Tu as déjà mangé. Refuse poliment.',[opt(rep('k-cafe',2),'cafe-prix','Refuser : j’ai mangé')],'la = non ; klit = j’ai mangé'),
   'cafe-prix':n(dit('k-cafe',3),'Remercie et demande le prix.',[opt(rep('k-cafe',3),'cafe-fin','Remercier et demander le prix')],'sa77it = merci ; ch7al = combien'),
   the:n(dit('k-table',3),'Remercie et demande le prix du thé.',[opt(rep('k-cafe',3),'cafe-fin','Remercier et demander le prix')],'sa77it = merci ; ch7al = combien'),
   'cafe-fin':fin('Commande prise !','Tu as commandé et précisé tes préférences, puis demandé le prix.')
  }
 };
 const marche={
  id:'marche',titre:'Au marché',personnage:'Le marchand',voix:'marchand',niveau:'Intermédiaire',duree:'3–5 min',intro:'Achète des tomates. Tu peux accepter le prix ou négocier, puis choisir la quantité.',debut:'prix',
  noeuds:{
   prix:n(dit('k-souk',0),'Demande le prix des tomates.',[opt(rep('k-souk',0),'nego','Demander le prix')],'ch7al = combien'),
   nego:n(dit('k-souk',1),'Accepte le prix ou dis qu’il est trop cher.',[
    opt(accord,'quantite-150','Accepter le prix',{ 'Prix au kilo':'150 DA'}),
    opt(rep('k-souk',1),'quantite-100','Négocier',{ 'Prix au kilo':'100 DA'})],'ghali / ghalya = cher / chère'),
  }
 };
 const kilo=modele('3tini kilo','عطيني كيلو','Donne-moi un kilo','epreuves-contenu.js:QTE/1 et c-marche/veux',['bghit kilo','3tini kilo tomatich','bghit kilo tomatich']);
 const deux=rep('k-souk',2);
 for(const tarif of [100,150]){
  const ditQuantite=tarif===100?p('Sa7a, mya. Ch7al?','صحّا، مية. شحال؟','D’accord, cent. Combien ?','cours.js:Compter et acheter / marchand'):p('Ch7al?','شحال؟','Combien ?','cours.js:Compter et acheter','C');
  marche.noeuds['quantite-'+tarif]=n(ditQuantite,'Choisis un ou deux kilos. Demande la quantité.',[
   opt(kilo,'total-'+tarif,'Un kilo',{Quantité:'1 kg'}),
   opt(deux,'total-'+(tarif*2),'Deux kilos',{Quantité:'2 kg'})],'kilo = un kilo ; zouj kilo = deux kilos');
 }
 const totaux=[[100,'mya','مية'],[150,'mya w khemsin','مية و خمسين'],[200,'myatin','ميتين'],[300,'tlata myat','تلاتة ميات']];
 for(const [total,dz,ar] of totaux){
  marche.noeuds['total-'+total]=n(prix(total,dz,ar),'Répète le montant en darija et confirme le prix.',[
   opt(modele('sa7a '+dz,'صحّا، '+ar,'D’accord, '+total+' dinars','epreuves-contenu.js:PAYER/accord',['sa7a '+dz+' dinar']),'autre-'+total,'Confirmer le montant',{Total:total+' DA'})],'Écoute ou lis le nombre avant de le répéter. Tu peux afficher la traduction.');
  marche.noeuds['autre-'+total]=n(dit('k-souk',3),'Tu ne veux rien d’autre. Remercie le marchand.',[opt(rep('k-souk',3),'payer-'+total,'Ne rien ajouter')],'la = non ; sa77it = merci');
  marche.noeuds['payer-'+total]=n(prix(total,dz,ar),'Tends l’argent et dis au revoir.',[opt(rep('k-souk',4),'marche-fin','Payer et saluer')],'hak = tiens ; beslama = au revoir');
 }
 marche.noeuds['marche-fin']=fin('Courses terminées !','Le montant dépend du prix négocié et de la quantité que tu as choisis.');
 const rendezVous=(i)=>{const a=P.RDV.L[0].m[i];return p(a[0],a[1],a[2],'epreuves-contenu.js:RDV/ami/'+i)};
 const confirmation=(i)=>{
  const a=P.RDV.L[0].m[i],m=P.RDV.confirme(a,P.RDV),lieu=i===0?'7da el-jame3':'f el-qahwa',ar=i===0?'حدا الجامع':'في القهوة';
  return modele(m[0]+' '+lieu,m[1]+' '+ar,m[2]+', '+(i===0?'devant la mosquée':'au café'),'epreuves-contenu.js:RDV/confirme + RDV/ami/'+i,[m[0].toLowerCase()+' '+lieu]);
 };
 const ami={
  id:'ami',titre:'Un ami te propose de sortir',personnage:'Ton ami',voix:'ami',niveau:'Intermédiaire',duree:'2–3 min',intro:'Accepte l’invitation ou explique pourquoi tu ne peux pas. Confirme ensuite le rendez-vous.',debut:'invite',
  noeuds:{
   invite:n(dit('k-ami',3),'Accepte de venir, ou explique que tu ne peux pas maintenant car tu dois aller chez ta tante.',[
    opt(rep('k-plage',0),'ce-soir','Accepter',{Invitation:'Acceptée'}),
    opt(rep('k-ami',3),'demain','Reporter',{Invitation:'Reportée'})],'wah ndji = oui, je viens ; ma neqderch = je ne peux pas'),
   'ce-soir':n(rendezVous(1),'Redis le jour, l’heure et le lieu en darija pour confirmer.',[
    opt(confirmation(1),'ami-fin','Confirmer le rendez-vous',{RendezVous:'Aujourd’hui, 8 heures, au café'})],'el-youm = aujourd’hui ; et-tmenya = huit ; f el-qahwa = au café'),
   demain:n(rendezVous(0),'Redis le jour, l’heure et le lieu en darija pour confirmer.',[
    opt(confirmation(0),'ami-fin','Confirmer le rendez-vous',{RendezVous:'Demain, 5 heures, devant la mosquée'})],'ghedwa = demain ; el-khemsa = cinq ; 7da el-jame3 = devant la mosquée'),
   'ami-fin':fin('Rendez-vous fixé !','Tu as choisi une réponse et confirmé les détails. Tu peux rejouer en prenant l’autre chemin.')
  }
 };
 return{scenes:[cafe,marche,ami]};
})();
if(typeof module!=='undefined')module.exports=WahDialoguesContenu;
