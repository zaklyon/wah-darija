# Chatterbox Multilingual (Resemble AI), avec sa seule voix intégrée. Aucun extrait de référence n'est fourni.
#   pip install chatterbox-tts==0.1.7
import sys
from commun import cible,lancer,sans_voyelles
def charger(d,a):
    import chatterbox.mtl_tts as c
    # Le paquet 0.1.7 ne nomme que les poids V2 ; la V3 a la même configuration, seul le fichier change
    lire=c.load_safetensors;c.load_safetensors=lambda f,*a,**k:lire(str(f).replace('_v2.safetensors','_v3.safetensors'),*a,**k)
    return c.ChatterboxMultilingualTTS.from_local(d['chatterbox-v3'],cible(a))
def modules(m):return[m.t3,m.s3gen,m.ve]
def dire(m,v,t):
    import torch
    torch.manual_seed(v['graine']);w=m.generate(t,language_id='ar',exaggeration=v['expression'],cfg_weight=v['cfg']);return w.cpu().numpy(),m.sr
def texte(p):return sans_voyelles(p['arabe'].replace('ڨ','گ')),['voyelles brèves retirées','ڨ écrit گ']
if __name__=='__main__':sys.exit(lancer('chatterbox-v3',charger,dire,{'integree':dict(graine=1,expression=.5,cfg=.5)},modeles=['chatterbox-v3'],texte=texte,logiciels=['chatterbox-tts','torch'],modules=modules))
