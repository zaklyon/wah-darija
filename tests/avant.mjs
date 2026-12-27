// Rejoue les deux scénarios de l'issue #1 avec l'ANCIEN code (extrait de git). À lancer à la main : node tests/avant.mjs [commit]
import {execFileSync} from 'node:child_process';
const c=process.argv[2]||'175b841',src=execFileSync('git',['show',c+':app.js'],{encoding:'utf8',maxBuffer:1e8});
const line=p=>{const i=src.indexOf(p);if(i<0)throw Error(p);return i};
const code=src.slice(line('const fresh='),line('let S=fresh();'))+src.slice(line('const merge='),line('const canon='));
const {fresh,merge}=new Function(code+';return{fresh,merge}')();
const D='2026-12-26',base=()=>({...fresh(),xp:100,days:{'2026-12-25':100},streak:1,last:'2026-12-25',done:{'0-0':15}});
const gain=(s,x,id)=>{s.xp+=x;s.days[D]=(s.days[D]||0)+x;s.done[id]=x;s.last=D;return s};
const A=gain(base(),15,'0-1'),B=gain(base(),10,'0-2'),m=merge(A,B);
console.log('ancien code',c);
console.log('1. fusion            :',m.xp,'points,',m.days[D],'ce jour, étapes',Object.keys(m.done).join(' '),'(attendu 125, 25)');
let serveur=structuredClone(A);serveur=structuredClone(B); // « online » → push() direct, écriture complète sans relire
console.log('2. B se reconnecte   :',serveur.xp,'points, étapes',Object.keys(serveur.done).join(' '),'(attendu 125, avec 0-1 et 0-2)');
