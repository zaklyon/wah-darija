# Page d'écoute à l'aveugle, à ouvrir sur le PC : les voix n'ont pas de nom avant la fin, l'ordre change à chaque phrase.
#   python page_ecoute.py demandes.json dossier-des-sons dossier-de-la-page moteur/voix moteur/voix …
import hashlib,html,json,os,random,shutil,sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'adaptateurs'))
from commun import lire
PAGE='''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Écoute à l'aveugle</title><style>
*{box-sizing:border-box}body{margin:0;background:#07484c;color:#f4faf5;font:17px/1.5 system-ui,sans-serif}main{max-width:720px;margin:auto;padding:24px 20px 60px}h1{font-size:32px;line-height:1.15;margin:8px 0}p{margin:6px 0;color:#c5e3de}[lang=ar]{font-size:24px;color:#f4faf5}
.l{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:8px 0}button{font:inherit;color:inherit;background:#05363a;border:1.5px solid #4c8f8e;border-radius:12px;min-height:50px;cursor:pointer}button.on{background:#ffc052;color:#0a393c}button.mal.on{background:#ffb3a0}button:focus-visible{outline:3px solid #ffc052;outline-offset:2px}.s{display:flex;gap:8px;margin-top:20px}.s button{padding:0 22px}textarea{width:100%;height:340px;background:#05363a;color:inherit;border:1.5px solid #4c8f8e;border-radius:12px;padding:14px;font:15px/1.5 system-ui}
</style></head><body><main id="m"></main><script>
const Q=__Q__,N=__N__,A=new Audio(),m=document.getElementById('m'),R=Q.map(()=>({mieux:null,mal:[]}));let i=0;
const f=()=>{A.pause();if(i>=Q.length)return fin();const q=Q[i],r=R[i];m.innerHTML=`<p>${i+1} sur ${Q.length}</p><h1>${q.fr}</h1><p>${q.dz}</p><p lang="ar" dir="rtl">${q.ar}</p><p>À écouter : ${q.ec}</p>`+q.s.map((s,k)=>`<div class="l"><button data-j="${k}">Écouter ${k+1}</button><button data-x="${s[1]}" class="${r.mieux===s[1]?'on':''}">La plus naturelle</button><button data-m="${s[1]}" class="mal ${r.mal.includes(s[1])?'on':''}">Un mot mal dit</button></div>`).join('')+`<div class="s"><button data-n="-1" ${i?'':'hidden'}>Retour</button><button data-n="1">Suivante</button></div>`};
const fin=()=>{const t=N.map((n,k)=>[n,R.filter(r=>r.mieux===k).length,R.filter(r=>r.mal.includes(k)).length]).sort((a,b)=>b[1]-a[1]);const x=['Écoute à l’aveugle, '+Q.length+' phrases','',...t.map(([n,a,b])=>`${n} : ${a} fois la plus naturelle, ${b} fois un mot mal dit`),'',...Q.map((q,k)=>`${q.id} ${q.dz} → ${R[k].mieux==null?'aucune':N[R[k].mieux]}${R[k].mal.length?' ; mal dit : '+R[k].mal.map(z=>N[z]).join(', '):''}`)].join('\\n');m.innerHTML='<h1>Merci. Copie ton avis.</h1><textarea readonly></textarea><div class="s"><button data-n="-1">Retour</button></div>';m.querySelector('textarea').value=x};
m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,r=R[i];if(d.j){A.src='sons/'+Q[i].s[d.j][0];A.play()}else if(d.x){r.mieux=r.mieux==d.x?null:+d.x;f2()}else if(d.m){const k=+d.m;r.mal=r.mal.includes(k)?r.mal.filter(z=>z!=k):[...r.mal,k];f2()}else{i+=+d.n;f();scrollTo(0,0)}};
const f2=()=>{const r=R[i];for(const b of m.querySelectorAll('[data-x]'))b.classList.toggle('on',r.mieux===+b.dataset.x);for(const b of m.querySelectorAll('[data-m]'))b.classList.toggle('on',r.mal.includes(+b.dataset.m))};f();
</script></body></html>'''
def page(P,D,S,voix,graine=30):
    J={};noms=[];x=random.Random(graine);Q=[];os.makedirs(os.path.join(S,'sons'),exist_ok=True)
    for v in voix:
        m,n=v.split('/');f=os.path.join(D,m+'.json')
        e={r['phrase']:r['fichier'] for r in lire(f)['essais'] if r.get('fichier') and r['voix']==n} if os.path.exists(f) else {}
        if e:J[v]=e;noms.append(v)
    for p in P:
        # Une phrase n'est proposée que si toutes les voix l'ont dite : sinon la comparaison est faussée
        if not noms or not all(p['id'] in J[v] for v in noms):continue
        s=[]
        for k,v in enumerate(noms):
            o=J[v][p['id']];c=hashlib.sha256(f'{graine}/{o}'.encode()).hexdigest()[:10]+'.wav';shutil.copyfile(os.path.join(D,o),os.path.join(S,'sons',c));s.append([c,k])
        x.shuffle(s);Q.append(dict(id=p['id'],fr=html.escape(p['francais']),dz=html.escape(p['latin']),ar=html.escape(p['arabe']),ec=html.escape(p.get('ecouter','')),s=s))
    if not Q:return 0
    j=lambda o:json.dumps(o,ensure_ascii=False).replace('<','\\u003c')
    with open(os.path.join(S,'index.html'),'w',encoding='utf8') as h:h.write(PAGE.replace('__Q__',j(Q)).replace('__N__',j(noms)))
    return len(Q)
if __name__=='__main__':
    n=page(lire(sys.argv[1]),sys.argv[2],sys.argv[3],sys.argv[4:]);print(n,'phrases dans la page');sys.exit(0 if n else 1)
