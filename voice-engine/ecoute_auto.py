# Écoute automatique, identique pour tous les moteurs : Whisper large-v3-turbo (MIT), processeur.
#   python ecoute_auto.py phrases.json dossier [moteur.json…]
# Il entend mal le darija : l'écart sert à comparer des moteurs entre eux, jamais à juger un accent.
import json,sys,re,time,glob,os,subprocess
import numpy as np
from faster_whisper import WhisperModel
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
def son(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
if __name__=='__main__':
    P={p['id']:p for p in json.load(open(sys.argv[1],encoding='utf8'))};D=sys.argv[2];J=sys.argv[3:] or [f for f in glob.glob(D+'/*.json') if not f.endswith('ecoute.json')]
    F=D+'/ecoute.json';O=json.load(open(F,encoding='utf8')) if os.path.exists(F) else {};m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=os.cpu_count());n=0;t0=time.time();L=float(os.environ.get('LIMITE','1e9'))
    for j in J:
        for r in json.load(open(j,encoding='utf8'))['essais']:
            f=r.get('fichier')
            if not f or f in O:continue
            if time.time()-t0>L:break
            s,_=m.transcribe(son(f'{D}/{f}'),language='ar',beam_size=1,condition_on_previous_text=False,temperature=0);h=' '.join(x.text for x in s).strip()
            O[f]=dict(entendu=h,ecart=round(min(1,ecart(nz(P[r['phrase']]['arabe']),nz(h))),3));n+=1
            if n%20==0:json.dump(O,open(F,'w',encoding='utf8'),ensure_ascii=False,indent=0);print(n,round((time.time()-t0)/n,1),'s/son',flush=True)
    json.dump(O,open(F,'w',encoding='utf8'),ensure_ascii=False,indent=0);print('total',len(O))
