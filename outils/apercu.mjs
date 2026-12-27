// Fabrique une copie d'essai du site : sans compte, sans hors connexion, avec sa propre progression.
// node outils/apercu.mjs <dossier>
import fs from 'node:fs';import path from 'node:path';
const R=path.dirname(path.dirname(new URL(import.meta.url).pathname)),D=process.argv[2];if(!D){console.error('Dossier manquant');process.exit(1)}
fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
let h=fs.readFileSync(R+'/index.html','utf8').replace(/\?v=\d+/g,'').replace(/<link rel="manifest"[^>]*>/,'').replace(/<script src="vendor\/supabase\.js"><\/script>/,'');
const met=(a,b)=>{if(!h.includes(a))throw Error('Introuvable : '+a);h=h.replace(a,b)};
met('</title>','</title>\n<meta name="claude:search" content="Aperçu de Wah, une application pour apprendre à parler le darija de Mostaganem. Séance du jour, 46 leçons de grammaire et de vocabulaire, tableau de conjugaison, conversations, dictées et corrections expliquées. Interface sobre, vert profond, pensée pour le téléphone.">');
met('<small>Darija de Mosta</small></h1>','<small>Darija de Mosta</small></h1>\n <p class="secp">Aperçu à essayer. Pas de compte ici : la progression reste sur cet appareil.</p>');
fs.writeFileSync(D+'/index.html',h);fs.writeFileSync(D+'/config.js','window.WAH_CONFIG={};\n');
const vus=new Set(['config.js']);for(const[,f]of h.matchAll(/(?:src|href)="([^"#:]+)"/g))if(!vus.has(f)){vus.add(f);fs.mkdirSync(path.dirname(D+'/'+f),{recursive:true});fs.copyFileSync(R+'/'+f,D+'/'+f)}
for(const d of['voix','fonts'])fs.cpSync(R+'/'+d,D+'/'+d,{recursive:true});
const l=fs.readdirSync(D,{recursive:true}).filter(f=>fs.statSync(D+'/'+f).isFile());console.log(l.length+' fichiers, '+Math.round(l.reduce((s,f)=>s+fs.statSync(D+'/'+f).size,0)/1024)+' Ko');console.log(l.sort().join('\n'));
