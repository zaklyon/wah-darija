# Deux écoutes automatiques au plus près du son, sur processeur : phonèmes (xlsr-53 espeak) et lettres (wav2vec2 algérien). Aucune ne réécrit la phrase, contrairement à Whisper.
import json,os,sys
import numpy as np,torch
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,os.path.dirname(D),os.path.join(os.path.dirname(D),'adaptateurs')]
MODELES={'phonemes':('facebook/wav2vec2-xlsr-53-espeak-cv-ft','2c733782da5604684829819a5eb744c193fe9398'),'lettres':('khier12/wav2vec2-xlsr53-algerian-east-v2','04ade7c59803eaf910c1ff3df245aa969f318e29')}
M={}
def modele(k):
    if k not in M:
        from huggingface_hub import snapshot_download
        from transformers import Wav2Vec2ForCTC
        r,v=MODELES[k];p=snapshot_download(r,revision=v);voc=json.load(open(p+'/vocab.json',encoding='utf8'));m=Wav2Vec2ForCTC.from_pretrained(p).eval();M[k]=(m,{i:c for c,i in voc.items()},m.config.pad_token_id)
    return M[k]
def entendre(w,k):
    """w : son mono à 16 kHz."""
    m,v,b=modele(k);w=np.asarray(w,np.float32);w=(w-w.mean())/(w.std()+1e-7)
    with torch.inference_mode():I=m(torch.tensor(w)[None]).logits[0].argmax(-1).tolist()
    o=[];avant=None
    for x in I:
        if x!=avant and x!=b:o.append(v.get(x,'?'))
        avant=x
    return ' '.join(o) if k=='phonemes' else ''.join(o).replace('|',' ')
