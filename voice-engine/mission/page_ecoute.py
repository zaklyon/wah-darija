# Page d'écoute à l'aveugle, à ouvrir sur le PC : les voix n'ont pas de nom avant la fin, l'ordre change à chaque phrase.
#   python page_ecoute.py demandes.json dossier-des-sons dossier-de-la-page moteur/voix moteur/voix …
import array,glob,hashlib,html,json,math,os,random,shutil,sys,wave
sys.path.insert(0,os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'adaptateurs'))
from commun import ecrire,lire,sha
PAGE='''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Écoute à l'aveugle</title><style>
*{box-sizing:border-box}body{margin:0;background:#07484c;color:#f4faf5;font:17px/1.5 system-ui,sans-serif}main{max-width:720px;margin:auto;padding:24px 20px 60px}h1{font-size:32px;line-height:1.15;margin:8px 0}p{margin:6px 0;color:#c5e3de}[lang=ar]{font-size:24px;color:#f4faf5}
.l{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:8px 0}button{font:inherit;color:inherit;background:#05363a;border:1.5px solid #4c8f8e;border-radius:12px;min-height:50px;cursor:pointer}button.on{background:#ffc052;color:#0a393c}button.mal.on{background:#ffb3a0}button:focus-visible{outline:3px solid #ffc052;outline-offset:2px}.s{display:flex;gap:8px;margin-top:20px}.s button{padding:0 22px}textarea{width:100%;height:340px;background:#05363a;color:inherit;border:1.5px solid #4c8f8e;border-radius:12px;padding:14px;font:15px/1.5 system-ui}
</style></head><body><main id="m"></main><script>
const Q=__Q__,N=__N__,M=__M__,A=new Audio(),m=document.getElementById('m'),R=Q.map(()=>({mieux:null,mal:[]}));let i=0;
const f=()=>{A.pause();if(i>=Q.length)return fin();const q=Q[i],r=R[i];m.innerHTML=`<p>Phrase ${i+1} sur ${Q.length} · ${N.length} voix${M.length?', '+M.length+' manquante'+(M.length>1?'s':''):''} · usage interne</p><h1>${q.fr}</h1><p>${q.dz}</p><p lang="ar" dir="rtl">${q.ar}</p><p>À écouter : ${q.ec}</p>`+q.s.map((s,k)=>`<div class="l"><button data-j="${k}">Écouter ${k+1}</button><button data-x="${s[1]}" class="${r.mieux===s[1]?'on':''}">La plus naturelle</button><button data-m="${s[1]}" class="mal ${r.mal.includes(s[1])?'on':''}">Un mot mal dit</button></div>`).join('')+`<div class="s"><button data-n="-1" ${i?'':'hidden'}>Retour</button><button data-n="1">Suivante</button></div>`};
const fin=()=>{const t=N.map((n,k)=>[n,R.filter(r=>r.mieux===k).length,R.filter(r=>r.mal.includes(k)).length]).sort((a,b)=>b[1]-a[1]);const x=['Écoute à l’aveugle, '+Q.length+' phrases','',...t.map(([n,a,b])=>`${n} : ${a} fois la plus naturelle, ${b} fois un mot mal dit`),...(M.length?['','Voix absentes de cette écoute : ',...M]:[]),'',...Q.map((q,k)=>`${q.id} ${q.dz} → ${R[k].mieux==null?'aucune':N[R[k].mieux]}${R[k].mal.length?' ; mal dit : '+R[k].mal.map(z=>N[z]).join(', '):''}`)].join('\\n');m.innerHTML='<h1>Merci. Copie ton avis.</h1><textarea readonly></textarea><div class="s"><button data-n="-1">Retour</button></div>';m.querySelector('textarea').value=x};
m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,r=R[i];if(d.j){A.src='sons/'+Q[i].s[d.j][0];A.volume=Q[i].s[d.j][2];A.play()}else if(d.x){r.mieux=r.mieux==d.x?null:+d.x;f2()}else if(d.m){const k=+d.m;r.mal=r.mal.includes(k)?r.mal.filter(z=>z!=k):[...r.mal,k];f2()}else{i+=+d.n;f();scrollTo(0,0)}};
const f2=()=>{const r=R[i];for(const b of m.querySelectorAll('[data-x]'))b.classList.toggle('on',r.mieux===+b.dataset.x);for(const b of m.querySelectorAll('[data-m]'))b.classList.toggle('on',r.mal.includes(+b.dataset.m))};f();
</script></body></html>'''
MINIMUM=.8
def niveau(p):
    # Niveau moyen des passages parlés. Un MP3 demande le décodeur de faster-whisper ; sans lui, le volume n'est pas touché
    try:
        if p.endswith('.wav'):
            with wave.open(p,'rb') as x:a=array.array('h',x.readframes(x.getnframes()))
            a=[v/32768 for v in a[::4]]
        else:
            from faster_whisper.audio import decode_audio
            a=decode_audio(p)[::4].tolist()
    except(ImportError,OSError,EOFError,ValueError,wave.Error):return None
    f=[v*v for v in a if abs(v)>.01];return math.sqrt(sum(f)/len(f)) if f else None
def page(P,D,S,voix,graine=30):
    """Rend l'état de la page. Une page n'existe que si au moins deux voix peuvent être comparées ; l'ancienne est retirée d'abord, pour ne jamais passer pour la nouvelle."""
    for f in[os.path.join(S,'index.html'),*glob.glob(os.path.join(S,'sons','*'))]:
        if os.path.isfile(f):os.remove(f)
    J={};M=[]
    for v in voix:
        m,n=v.split('/');d=os.path.join(os.path.dirname(os.path.abspath(D)),'temoin') if m=='temoin' else D;f=os.path.join(d,m+'.json');e={};abimes=0
        for r in(lire(f)['essais'] if os.path.exists(f) else []):
            if r['voix']!=n or not r.get('fichier'):continue
            p=os.path.join(d,r['fichier'])
            # Le son copié est celui du journal, à l'octet près
            if os.path.isfile(p) and sha(p)==r.get('sha256'):e[r['phrase']]=p
            else:abimes+=1
        e={p['id']:e[p['id']] for p in P if p['id'] in e}
        if len(e)<max(1,MINIMUM*len(P)):M.append(dict(voix=v,sons=len(e),raison='aucun son' if not e and not abimes else f'{len(e)} sons sur {len(P)}'+(f', {abimes} absents ou modifiés' if abimes else '')))
        else:J[v]=e
    noms=list(J);O=dict(attendues=len(voix),presentes=len(noms),manquantes=M,phrases=0,phrases_ecartees=[]);x=random.Random(graine);Q=[]
    if len(noms)<2:return O
    os.makedirs(os.path.join(S,'sons'),exist_ok=True)
    for p in P:
        # Une phrase n'est proposée que si toutes les voix présentes l'ont dite : sinon la comparaison est faussée
        if not all(p['id'] in J[v] for v in noms):O['phrases_ecartees'].append(p['id']);continue
        # La voix la plus forte gagne souvent pour cette seule raison : on baisse les autres au niveau de la plus faible
        s=[];F={v:niveau(J[v][p['id']]) for v in noms};bas=min((x for x in F.values() if x),default=0)
        for k,v in enumerate(noms):
            o=J[v][p['id']];c=hashlib.sha256(f'{graine}/{os.path.basename(o)}'.encode()).hexdigest()[:10]+os.path.splitext(o)[1];shutil.copyfile(o,os.path.join(S,'sons',c));s.append([c,k,round(bas/F[v],3) if F[v] else 1])
        x.shuffle(s);Q.append(dict(id=p['id'],fr=html.escape(p['francais']),dz=html.escape(p['latin']),ar=html.escape(p['arabe']),ec=html.escape(p.get('ecouter','')),s=s))
    O['phrases']=len(Q)
    if not Q:return O
    j=lambda o:json.dumps(o,ensure_ascii=False).replace('<','\\u003c')
    ecrire_texte(os.path.join(S,'index.html'),PAGE.replace('__Q__',j(Q)).replace('__N__',j([NOMS.get(n,n) for n in noms])).replace('__M__',j([NOMS.get(m['voix'],m['voix'])+' : '+m['raison'] for m in M])))
    return O
NOMS={'temoin/wah-actuel':'Wah aujourd’hui (témoin interne)'}
def ecrire_texte(f,t):
    with open(f,'w',encoding='utf8') as h:h.write(t)
if __name__=='__main__':
    # 0 : toutes les voix attendues ; 1 : page utilisable mais incomplète ; 2 : pas de page
    S=sys.argv[3];o=page(lire(sys.argv[1]),sys.argv[2],S,sys.argv[4:]);ecrire(os.path.join(os.path.dirname(os.path.abspath(S)),'ecoute-etat.json'),o)
    print(f"{o['presentes']} voix sur {o['attendues']}, {o['phrases']} phrases"+(' ; manque '+', '.join(m['voix'] for m in o['manquantes']) if o['manquantes'] else ''));sys.exit(2 if not o['phrases'] else 1 if o['manquantes'] else 0)
