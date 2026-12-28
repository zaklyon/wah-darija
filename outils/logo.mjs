// Icônes de l'app : « واه » en safran sur vert, dans la police du site. node outils/logo.mjs (demande Chromium, variable CHROMIUM)
// Changer le dessin demande aussi un nouveau nom de fichier : les téléphones gardent longtemps une icône déjà vue.
import fs from 'node:fs';import pw from 'playwright';
const R=new URL('../',import.meta.url),police=fs.readFileSync(new URL('fonts/reem-kufi-arabic-700-normal.woff2',R)).toString('base64'),NOM='wah2';
// Android découpe l'icône « maskable » en rond : le mot y est plus petit, pour rester entier
const TAILLES=[['180',180,318],['192',192,318],['512',512,318],['rond-512',512,262]];
const nav=await pw.chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
for(const[n,s,z]of TAILLES){const p=await nav.newPage({viewport:{width:s,height:s}});
 await p.setContent(`<style>@font-face{font-family:K;font-weight:700;src:url(data:font/woff2;base64,${police})}body{margin:0}svg{display:block}</style><svg viewBox="0 0 512 512" width="${s}" height="${s}"><rect width="512" height="512" fill="#07484c"/><text x="256" y="300" font-family="K" font-weight="700" font-size="${z}" fill="#ffc052" text-anchor="middle" direction="rtl">واه</text></svg>`);
 await p.evaluate(()=>document.fonts.load('700 20px K','واه'));
 // Centré sur le dessin réel, pas sur la boîte de la police
 await p.evaluate(async s=>{const svg=document.querySelector('svg'),t=svg.querySelector('text'),c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.font=`700 ${t.getAttribute('font-size')}px K`;x.direction='rtl';x.textAlign='center';const m=x.measureText('واه');t.setAttribute('x',256+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2);t.setAttribute('y',256+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)},s);
 await p.screenshot({path:new URL(`icons/${NOM}-${n}.png`,R).pathname});await p.close()}
await nav.close();
