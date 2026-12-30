# VoxCPM2 (OpenBMB) : la voix est conçue à partir d'une description écrite. Aucun enregistrement n'est utilisé.
#   pip install voxcpm==2.0.3
# La même graine et la même description ne garantissent pas exactement le même timbre d'une phrase à l'autre : c'est ce que « stabilité » mesure.
from commun import lancer,sans_voyelles
VOIX={
 'mere':'(A warm Algerian woman in her fifties, gentle and lively, close to the microphone)',
 'ami':'(A relaxed young North African man in his twenties, natural and friendly, medium pitch)',
 'grand-pere':'(An elderly North African man, deep and slightly hoarse voice, slow and kind)',
 'prof':'(A clear and calm woman in her thirties, careful pronunciation, steady pace)'}
def charger():
    import os,torch
    from voxcpm import VoxCPM
    if not torch.cuda.is_available():
        # Moins de 8 Go de mémoire : créer tout de suite les couches en bfloat16, le format des poids publiés, au lieu de float32
        for c in(torch.nn.Linear,torch.nn.Embedding):
            i=c.__init__;c.__init__=lambda self,*a,_i=i,**k:_i(self,*a,**{**k,'dtype':k.get('dtype') or torch.bfloat16})
    return VoxCPM.from_pretrained(os.environ.get('MODELE','openbmb/VoxCPM2'),load_denoiser=False,optimize=torch.cuda.is_available())
def dire(m,v,t):
    import torch
    torch.manual_seed(7);return m.generate(text=v+t,cfg_value=2.0,inference_timesteps=10),m.tts_model.sample_rate
lancer('voxcpm2',charger,dire,VOIX,revision='7936080b41163874f38610f46f438e2c0757f9fd',reglages=dict(cfg=2.0,etapes=10,graine=7),texte=lambda p:sans_voyelles(p.get('mixte') or p['arabe']).replace('ڨ','گ'))
