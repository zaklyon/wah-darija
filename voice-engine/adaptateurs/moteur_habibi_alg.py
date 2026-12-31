# Habibi-TTS, modèle algérien. Il lui faut un extrait : ici, uniquement une voix synthétique, fabriquée par reference_synthetique.py. Banc seulement.
#   python adaptateurs/moteur_habibi_alg.py demandes.json dossier dossier-des-references
import glob,os,sys
from commun import Refus,cible,lancer,lire,sans_voyelles,sha
def references(D):
    o={}
    for f in sorted(glob.glob(os.path.join(D,'*.autorisation.json'))):
        w=f.replace('.autorisation.json','.wav')
        try:o[os.path.basename(w)[:-4]]=(lire(f),sha(w),w)
        except(OSError,ValueError):raise Refus('Extrait ou autorisation illisible : '+os.path.basename(f))
    if not o:raise Refus('Aucun extrait synthétique autorisé dans ce dossier.')
    return o
def charger(d,a):
    import torch,torchaudio,wave
    import numpy as np
    # Les extraits sont nos propres WAV 16 bits mono : les lire directement évite d'exiger FFmpeg sous Windows
    def ouvrir(f,*a,**k):
        with wave.open(f,'rb') as x:return torch.from_numpy(np.frombuffer(x.readframes(x.getnframes()),np.int16).astype(np.float32)/32768)[None],x.getframerate()
    torchaudio.load=ouvrir
    from f5_tts.infer.utils_infer import load_model,load_vocoder
    from f5_tts.model import DiT
    c=cible(a);h=os.path.join(d['habibi-alg'],'Specialized','ALG')
    return dict(d=c,voc=load_vocoder('vocos',is_local=True,local_path=d['vocos'],device=c),m=load_model(DiT,dict(dim=1024,depth=22,heads=16,ff_mult=2,text_dim=512,conv_layers=4),os.path.join(h,'model_100000.safetensors'),vocab_file=os.path.join(h,'vocab.txt'),device=c))
def modules(m):return[m['m'],m['voc']]
def preparer(R):
    def dire(m,v,t):
        import torch
        from f5_tts.infer.utils_infer import infer_process
        a,_,w=R[v['extrait']];torch.manual_seed(v['graine']);s,sr,_=infer_process(w,a['origine']['texte'].rstrip('. ')+'. ',t,m['m'],m['voc'],nfe_step=16,device=m['d']);return s,sr
    return dire
def texte(p):return sans_voyelles(p['arabe']),['voyelles brèves retirées']
if __name__=='__main__':
    if len(sys.argv)<4:raise Refus('Dossier des références obligatoire.')
    R=references(sys.argv[3]);sys.exit(lancer('habibi-alg',charger,preparer(R),{v:dict(extrait=v,graine=7) for v in R},modeles=['habibi-alg','vocos'],reglages=dict(etapes=16),texte=texte,logiciels=['f5-tts','vocos','torch'],autorisations={v:x[:2] for v,x in R.items()},args=sys.argv[1:3]+sys.argv[4:],modules=modules))
