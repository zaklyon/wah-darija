# Écoute automatique, identique pour tous les moteurs : Whisper large-v3-turbo (MIT), processeur.
#   python ecoute_auto.py phrases.json dossier [moteur.json…]      python ecoute_auto.py --recalcul phrases.json dossier
# Il entend mal le darija : l'écart sert à repérer un son à réécouter, jamais à juger un accent ni à choisir une voix.
import glob,json,os,re,subprocess,sys,time
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'adaptateurs'))
from commun import ecrire,lire,modele,sha
def nz(t):
    t=re.sub('[\u064b-\u0652\u0670\u0640]','',t.lower());t=re.sub('[إأآٱ]','ا',t)
    for a,b in(('ى','ي'),('ة','ه'),('ڨ','ق'),('گ','ق'),('ک','ك'),('ؤ','و'),('ئ','ي'),('ث','ت'),('ذ','د'),('ڤ','ف'),('پ','ب')):t=t.replace(a,b)
    t=re.sub(r'[^\w]','',t);return re.sub(r'(.)\1+',r'\1',t)
def ecart(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1):p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]/max(1,len(a))
def juger(p,h):
    # « 120 » pour « mya w 3echrin », ou « message » en lettres latines, n'est pas une faute : l'écart n'a alors aucun sens
    raison='chiffres' if re.search(r'\d',h) else 'lettres latines' if re.search('[A-Za-zÀ-ÿ]',h) else None
    return dict(entendu=h,ecart=None,non_mesurable=raison) if raison else dict(entendu=h,ecart=round(min(1,ecart(nz(p['arabe']),nz(h))),3))
def son(f,sr=16000):
    import numpy as np
    if not f.endswith('.wav'):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    import wave
    with wave.open(f,'rb') as x:w=np.frombuffer(x.readframes(x.getnframes()),np.int16).astype(np.float32)/32768;r=x.getframerate()
    n=round(len(w)*sr/r);S=np.fft.rfft(w);T=np.zeros(n//2+1,S.dtype);k=min(len(S),len(T));T[:k]=S[:k];return(np.fft.irfft(T,n)*n/len(w)).astype(np.float32)
def recalculer(P,D,E,O):
    # Seul le calcul de l'écart est refait. Une transcription sans empreinte, ou dont le son a changé depuis, est retirée : il faudra réécouter
    n=x=0
    for f in list(O):
        p=os.path.join(D,f)
        if f in E and O[f].get('sha256') and os.path.exists(p) and sha(p)==O[f]['sha256']:O[f]={**juger(P[E[f]],O[f]['entendu']),'sha256':O[f]['sha256']};n+=1
        else:del O[f];x+=1
    return n,x
def journaux(D):return[f for f in sorted(glob.glob(os.path.join(D,'*.json'))) if os.path.basename(f) not in('ecoute.json','stabilite.json')]
if __name__=='__main__':
    recalcul=sys.argv[1]=='--recalcul';a=sys.argv[2:] if recalcul else sys.argv[1:];P={p['id']:p for p in lire(a[0])};D=a[1];F=os.path.join(D,'ecoute.json');O=lire(F) if os.path.exists(F) else {};L=float(os.environ.get('LIMITE','1e9'))
    E={r['fichier']:r['phrase'] for j in(a[2:] or journaux(D)) for r in lire(j)['essais'] if r.get('fichier')}
    if recalcul:
        n,ecartees=recalculer(P,D,E,O);ecrire(F,O);print('recalculés',n,'; à réécouter',ecartees);sys.exit()
    # Un son refait a une autre empreinte : il est réécouté
    reste=[(f,i,h) for f,i in E.items() for h in[sha(os.path.join(D,f))] if O.get(f,{}).get('sha256')!=h]
    if not reste:print('rien à réécouter');sys.exit()
    from faster_whisper import WhisperModel
    m=WhisperModel(modele('whisper'),device='cpu',compute_type='int8',cpu_threads=os.cpu_count());t0=time.time()
    for n,(f,i,h) in enumerate(reste,1):
        if time.time()-t0>L:break
        s,_=m.transcribe(son(os.path.join(D,f)),language='ar',beam_size=1,condition_on_previous_text=False,temperature=0);O[f]={**juger(P[i],' '.join(x.text for x in s).strip()),'sha256':h}
        if n%20==0:ecrire(F,O);print(n,round((time.time()-t0)/n,1),'s/son',flush=True)
    ecrire(F,O);print('total',len(O))
