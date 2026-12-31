# Fabriquer des sons d'essai en darija avec Supertonic 3 : plusieurs prises par phrase, la meilleure est retenue par deux écoutes automatiques. Banc seulement.
#   python atelier.py dire    lot.json dossier       (environnement de Supertonic)
#   python atelier.py choisir lot.json dossier       (environnement d'écoute : torch, transformers)
# lot.json : [{"cle": "N2", "role": "cours", "arabe": "...", "latin": "..."}], les rôles étant dans distribution.json.
import hashlib,json,os,sys,wave
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,os.path.dirname(D),os.path.join(os.path.dirname(D),'adaptateurs')]
from vocalise import nu,vocaliser
def lire(f):return json.load(open(f,encoding='utf8'))
def ecrire(f,x):
    with open(f+'.tmp','w',encoding='utf8') as h:json.dump(x,h,ensure_ascii=False,indent=1)
    os.replace(f+'.tmp',f)
def prises(lot,roles):
    """Dix prises par phrase : quatre tirages à deux vitesses avec les voyelles de la darija, deux sans voyelles."""
    for l in lot:
        r=roles[l['role']];t=vocaliser(l['arabe'],l['latin'])[0];s=nu(l['arabe'].replace('ڨ','g'))
        for e,x,g,k in[('vocalisee',t,g,k) for g in range(4) for k in(1,1.07)]+[('nue',s,g,1) for g in range(2)]:
            yield dict(cle=l['cle'],role=l['role'],ecriture=e,texte=x,graine=g,debit=round(r['debit']*k,3),taille=r['taille'],melange=r['melange'],arabe=l['arabe'],latin=l['latin'],fichier=f"{l['cle']}_{l['role']}_{e}{g}-{k}.wav")
def dire(lot,dos):
    import numpy as np
    from supertonic import TTS
    from supertonic.core import Style
    from commun import modele
    T=TTS(model='supertonic-3',model_dir=modele('supertonic-3'),auto_download=False,intra_op_num_threads=os.cpu_count());S=T.sample_rate
    def style(m):
        s=[(T.get_voice_style(voice_name=v),p) for v,p in m.items()];return Style(sum(x.ttl*p for x,p in s).astype(np.float32),sum(x.dp*p for x,p in s).astype(np.float32))
    def taille(w,r):                                                # relire plus vite ou plus lentement, sans repliement
        n=int(len(w)/r);F=np.fft.rfft(w);G=np.zeros(n//2+1,F.dtype);k=min(len(F),len(G));G[:k]=F[:k];return(np.fft.irfft(G,n)*n/len(w)).astype(np.float32)
    for p in prises(lot,lire(D+'/distribution.json')['roles']):
        f=os.path.join(dos,p['fichier'])
        if os.path.exists(f):continue
        np.random.seed(p['graine']);w=np.asarray(T.synthesize(p['texte'],voice_style=style(p['melange']),lang='ar',total_steps=8,speed=round(p['debit']/p['taille'],4))[0],np.float32).reshape(-1)
        if p['taille']!=1:w=taille(w,p['taille'])
        a=np.abs(w);i=np.flatnonzero(a>a.max()*.02);w=w[max(0,i[0]-int(.08*S)):i[-1]+int(.12*S)];w=w*(.1/np.sqrt((w[np.abs(w)>np.abs(w).max()*.05]**2).mean()));w=w*min(1,.95/np.abs(w).max())
        with wave.open(f+'.tmp','wb') as x:x.setnchannels(1);x.setsampwidth(2);x.setframerate(S);x.writeframes((w*32767).astype(np.int16).tobytes())
        os.replace(f+'.tmp',f)
def choisir(lot,dos):
    from ecoute_auto import ecart,nz,son
    from oreilles import entendre
    from sons_attendus import mesure
    J=os.path.join(dos,'atelier.json');O=lire(J) if os.path.exists(J) else {}
    for n,p in enumerate(prises(lot,lire(D+'/distribution.json')['roles'])):
        f=os.path.join(dos,p['fichier']);h=hashlib.sha256(open(f,'rb').read()).hexdigest()
        if O.get(p['fichier'],{}).get('sha256')==h:continue
        w=son(f);ph=entendre(w,'phonemes');al=entendre(w,'lettres');m=mesure(p['latin'],ph);l=round(min(1,ecart(nz(p['arabe']),nz(al))),3)
        O[p['fichier']]={**p,'sha256':h,'phonemes':ph,'lettres_entendues':al,'lettres':l,**m,'note':round(m['sons']+.35*m['voyelles_en_trop']+.5*(m['sons'] if '<unk>' in al else l),3)}   # cette écoute ne connaît pas les mots français : elle ne compte alors pas
        if n%50==0:ecrire(J,O)
    G={}
    for x in O.values():
        k=x['cle']+'/'+x['role'];x['retenue']=False
        if k not in G or x['note']<G[k]['note']:G[k]=x
    for x in G.values():x['retenue']=True
    ecrire(J,O);print(len(O),'prises,',len(G),'retenues')
if __name__=='__main__':
    q,l,d=sys.argv[1:4];os.makedirs(d,exist_ok=True);{'dire':dire,'choisir':choisir}[q](lire(l),d)
