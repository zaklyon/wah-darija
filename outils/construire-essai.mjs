// Version d'essai privée : les fichiers du site, sans aucune adresse Supabase. node outils/construire-essai.mjs <dossier>
// La liste des fichiers est celle du service worker : ce qui manquerait hors connexion manquerait ici aussi.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
const R=path.resolve(import.meta.dirname,'..'),lis=f=>fs.readFileSync(path.join(R,f),'utf8');
export const fichiers=()=>{const s=lis('sw.js');return[...new Set([...vm.runInNewContext(s.slice(0,s.indexOf('const lourd='))+';[...CODE,...LOURD]').filter(f=>f!='./'),'sw.js','icons/wah2-180.png',...JSON.parse(lis('manifest.webmanifest')).icons.map(i=>i.src)])]};
export const CONFIG='window.WAH_CONFIG={};\n'; // ni adresse, ni clé : l'essai ne peut pas joindre les vraies données
if(path.resolve(process.argv[1]||'')==import.meta.filename){const S=process.argv[2];if(!S)throw Error('Dossier de sortie ?');if(fs.existsSync(S)&&fs.readdirSync(S).length)throw Error('Ce dossier n’est pas vide.');
 for(const f of fichiers()){const d=path.join(S,f);fs.mkdirSync(path.dirname(d),{recursive:true});if(f=='config.js')fs.writeFileSync(d,CONFIG);
  else if(f=='index.html')fs.writeFileSync(d,lis(f).replace('<title>Wah, darija de Mosta</title>','<title>Wah, version d’essai</title>\n<meta name="claude:search" content="Version d’essai privée de Wah, l’application pour apprendre le darija de Mostaganem : 46 cours guidés, séance du jour, test de niveau, scénarios, conversations, jeu des 7 familles, Mot mystère, dictionnaire et conjugueur. Fond crème et vert, cartes arrondies. Aucun compte, progression gardée sur l’appareil.">').replace('<small>Darija de Mosta</small>','<small>Version d’essai, sans compte</small>'));
  else fs.copyFileSync(path.join(R,f),d)}
 const reste=fichiers().filter(f=>/\.(js|html|json|css)$/.test(f)&&!f.startsWith('vendor/')&&/[a-z0-9]{20}\.supabase\.co|sb_publishable_|sb_secret_/.test(fs.readFileSync(path.join(S,f),'utf8')));if(reste.length)throw Error('Adresse ou clé Supabase restante : '+reste);
 const o=fichiers().reduce((n,f)=>n+fs.statSync(path.join(S,f)).size,0);console.log(fichiers().length+' fichiers, '+(o/1e6).toFixed(1)+' Mo dans '+S)}
