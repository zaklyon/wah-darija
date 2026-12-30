# Le timbre reste-t-il le même d'une phrase à l'autre ? Et deux voix sont-elles vraiment différentes ?
# Encodeur de locuteur de Chatterbox (MIT). 1 = même voix, 0 = rien à voir.   python stabilite.py dossier ve.pt
import json,sys,glob,os,subprocess
import numpy as np,torch
from chatterbox.models.voice_encoder import VoiceEncoder
D=sys.argv[1];ve=VoiceEncoder();ve.load_state_dict(torch.load(sys.argv[2],map_location='cpu',weights_only=True));ve.eval()
son=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
V={}
for j in sorted(glob.glob(D+'/*.json')):
    d=json.load(open(j,encoding='utf8'))
    if not isinstance(d,dict) or 'essais' not in d:continue
    m=os.path.basename(j)[:-5]
    for r in d['essais']:
        if 'fichier' in r and (r.get('duree_s') or 9)>=1.2:V.setdefault(m+'/'+r['voix'],[]).append(son(f"{D}/{r['fichier']}"))
E={k:ve.embeds_from_wavs(v,sample_rate=16000) for k,v in V.items()};n=lambda x:x/np.linalg.norm(x,axis=-1,keepdims=True);O={}
for k,e in E.items():
    e=n(e);s=e@e.T;O[k]=dict(sons=len(e),stabilite=round(float(np.median(s[np.triu_indices(len(e),1)])),3),pire=round(float(np.percentile(s[np.triu_indices(len(e),1)],5)),3))
C={k:n(n(e).mean(0)) for k,e in E.items()}
for k in C:
    p=max(((float(C[k]@C[q]),q) for q in C if q!=k),default=(0,None));O[k]['voix_la_plus_proche']=p[1];O[k]['ressemblance']=round(p[0],3)
json.dump(O,open(D+'/stabilite.txt','w',encoding='utf8'),ensure_ascii=False,indent=1)
for k,o in O.items():print(k,o)
