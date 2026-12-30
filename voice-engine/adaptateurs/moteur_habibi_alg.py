# Habibi-TTS, modèle algérien (Apache 2.0). Il lui faut un extrait de référence : il refuse de démarrer sans autorisation écrite.
#   REFERENCE=voix.wav REFERENCE_TEXTE='…' AUTORISATION=autorisation.json python adaptateurs/moteur_habibi_alg.py demandes.json dossier
# autorisation.json = {"titulaire","date","usages":["application publique"],"empreinte_sha256" de l'extrait}. Voir docs/voice-engine/voix-autorisees.md
import hashlib,json,os,sys
from commun import lancer,sans_voyelles
R,T,A=(os.environ.get(x) for x in('REFERENCE','REFERENCE_TEXTE','AUTORISATION'))
if not(R and T and A):sys.exit('Extrait, texte et autorisation obligatoires.')
a=json.load(open(A,encoding='utf8'))
if not isinstance(a,dict) or not a.get('titulaire') or not a.get('date') or 'application publique' not in a.get('usages',[]) or a.get('empreinte_sha256')!=hashlib.sha256(open(R,'rb').read()).hexdigest():sys.exit('Autorisation incomplète, ou qui ne correspond pas à cet extrait.')
def charger():
    import torch
    from huggingface_hub import hf_hub_download as h
    from f5_tts.infer.utils_infer import load_model,load_vocoder,preprocess_ref_audio_text
    from f5_tts.model import DiT
    n='SWivid/Habibi-TTS';rev='3ad11a152851245c002156526c5e1d0b12f2b9d5';d='cuda' if torch.cuda.is_available() else 'cpu'
    return dict(voc=load_vocoder('vocos',device=d),m=load_model(DiT,dict(dim=1024,depth=22,heads=16,ff_mult=2,text_dim=512,conv_layers=4),h(n,'Specialized/ALG/model_100000.safetensors',revision=rev),vocab_file=h(n,'Specialized/ALG/vocab.txt',revision=rev),device=d),ref=preprocess_ref_audio_text(R,T),d=d)
def dire(m,v,t):
    from f5_tts.infer.utils_infer import infer_process
    w,sr,_=infer_process(*m['ref'],t,m['m'],m['voc'],nfe_step=16,device=m['d']);return w,sr
lancer('habibi-alg',charger,dire,{'autorisee':1},revision='3ad11a152851245c002156526c5e1d0b12f2b9d5',texte=lambda p:sans_voyelles(p['arabe']))
