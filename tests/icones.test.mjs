// Une icône manquante ne se voit que sur le téléphone des autres : on vérifie que chaque fichier annoncé existe, à la bonne taille
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const lis=f=>fs.readFileSync(new URL('../'+f,import.meta.url)),taille=f=>{const b=lis(f);return b.readUInt32BE(16)+'x'+b.readUInt32BE(20)};
test('icônes de la page, du manifeste et du mode hors ligne',()=>{const m=JSON.parse(lis('manifest.webmanifest')),h=lis('index.html')+'',s=lis('sw.js')+'';
 for(const i of m.icons)assert.equal(taille(i.src),i.sizes,i.src);assert.ok(m.icons.some(i=>i.purpose=='maskable'));
 assert.equal(taille(h.match(/apple-touch-icon" href="([^"]+)/)[1]),'180x180');assert.equal(taille(h.match(/rel="icon" href="([^"]+)/)[1]),'192x192');
 for(const[f]of s.matchAll(/icons\/[\w-]+\.png/g))taille(f)});
