# OmniVoice (k2-fsa) : comparaison seulement. Poids en CC-BY-NC : aucun son ne doit entrer dans l'application.
#   pip install omnivoice==0.1.*     (non testé ici : à vérifier par Monstro)
import os,sys
from commun import lancer
if os.environ.get('USAGE')!='comparaison-non-commerciale':sys.exit('Poids CC-BY-NC. Relancer avec USAGE=comparaison-non-commerciale, et ne rien publier.')
def charger():
    import torch
    from omnivoice import OmniVoice
    return OmniVoice.from_pretrained('k2-fsa/OmniVoice',device_map='cuda:0' if torch.cuda.is_available() else 'cpu',dtype=torch.float16 if torch.cuda.is_available() else torch.float32)
def dire(m,v,t):
    import torch
    torch.manual_seed(7);return m.generate(text=t,instruct=v)[0],24000
lancer('omnivoice',charger,dire,{'femme':'female, middle-aged','homme':'male, young adult'},revision='3fc979d1',texte=lambda p:p.get('mixte') or p['arabe'])
