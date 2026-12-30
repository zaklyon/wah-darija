// Extraits existants des cours guidés ; ces paires sont des exemples techniques,
// pas un corpus indépendant ni une validation linguistique de Mostaganem.
// Chaque audio est transcrit une fois, puis jugé dans les deux sens.
export const paires=[
 ['genre','g0','راني عيّان','راني عيّانة'],
 ['personne','g1','نخدم في الدار','نخدمو في الدار'],
 ['temps-marche','g2','كلّ نهار نخدم في السوق','البارح خدمت في السوق'],
 ['temps-the','g2','كلّ نهار يشربو لاتاي','البارح شربو لاتاي'],
 ['futur','g3','كلّ نهار نروح للسوق','غدوة غادي نروح للسوق'],
 ['possession','g3','اللوطو نتاعي','اللوطو نتاع بويا'],
 ['volonte','g3','نشرب قهوة','بغيت نشرب قهوة'],
 ['obligation','g3','نخدم غدوة','لازم نخدم غدوة'],
 ['negation-marche','g3','روح للسوق!','ما تروحش للسوق!'],
 ['negation-porte','g3','حلّو الباب!','ما تحلّوش الباب!'],
 ['imparfait','g2','نلعب البالون','كنت نلعب البالون'],
 ['objet-lieu','g4','شفتَه في السوق','حطّيتَه هنا'],
];
export const cle=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};
export function plan(){
 const enregistrements=[],cas=[];
 for(const[axe,pack,a,b]of paires){
  const A=axe+'-a',B=axe+'-b';
  enregistrements.push({id:A,source:'synthese',ref:a,pack,voix:cle(a)},{id:B,source:'synthese',ref:b,pack,voix:cle(b)});
  for(const[id,cible,voisine]of [[A,a,b],[B,b,a]]){
   cas.push({id:id+'-correct',audio:id,axe,cibles:[cible],voisines:[voisine],attendu:'cible'},
            {id:id+'-contraste',audio:id,axe,cibles:[voisine],voisines:[cible],attendu:'contraste'});
  }
 }
 for(const secondes of [1,3]){
  const id='silence-'+secondes;
  enregistrements.push({id,source:'silence',ref:'',secondes});
  // Tester aussi si le silence se transforme en transcription de la cible.
  cas.push({id:id+'-controle',audio:id,axe:'silence',cibles:[paires[0][2]],voisines:[paires[0][3]],attendu:'silence'});
 }
 // Des phrases sans rapport. Pas de nouvelle synthèse et pas d'indice au modèle.
 cas.push({id:'hors-sujet-1',audio:'possession-a',axe:'hors-sujet',cibles:[paires[0][2]],voisines:[paires[0][3]],attendu:'hors-sujet'},
          {id:'hors-sujet-2',audio:'volonte-b',axe:'hors-sujet',cibles:[paires[8][2]],voisines:[paires[8][3]],attendu:'hors-sujet'});
 return {version:1,enregistrements,cas};
}
