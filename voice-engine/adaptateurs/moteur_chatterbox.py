# Chatterbox Multilingual (Resemble AI), avec sa seule voix intégrée. Aucun extrait de référence n'est fourni.
#   pip install chatterbox-tts==0.1.7
from commun import lancer,sans_voyelles
REV='5bb1f6ee58e50c3b8d408bc82a6d3740c2db6e18'
def charger():
    import os,torch,chatterbox.mtl_tts as c
    from huggingface_hub import snapshot_download
    # Le paquet 0.1.7 ne nomme que les poids V2 ; la V3 a la même configuration, seul le fichier change
    lire=c.load_safetensors;c.load_safetensors=lambda f,*a,**k:lire(str(f).replace('_v2.safetensors','_v3.safetensors'),*a,**k)
    d=os.environ.get('MODELE') or snapshot_download('ResembleAI/chatterbox',revision=REV,allow_patterns=['ve.pt','t3_mtl23ls_v3.safetensors','s3gen.pt','grapheme_mtl_merged_expanded_v1.json','conds.pt','Cangjie5_TC.json'])
    return c.ChatterboxMultilingualTTS.from_local(d,'cuda' if torch.cuda.is_available() else 'cpu')
def dire(m,v,t):
    import torch
    torch.manual_seed(v['graine']);w=m.generate(t,language_id='ar',exaggeration=v['expression'],cfg_weight=v['cfg']);return w.cpu().numpy(),m.sr
lancer('chatterbox-v3',charger,dire,{'integree':dict(graine=1,expression=.5,cfg=.5)},revision=REV,texte=lambda p:sans_voyelles(p['arabe'].replace('ڨ','گ')))
