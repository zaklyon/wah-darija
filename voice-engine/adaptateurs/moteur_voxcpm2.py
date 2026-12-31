# VoxCPM2 (OpenBMB) : la voix est conçue à partir d'une description écrite. Aucun enregistrement n'est utilisé, aucune personne n'est nommée.
#   pip install voxcpm==2.0.3
# La même graine et la même description ne garantissent pas le même timbre d'une phrase à l'autre : les graines 8 et 9 de « mere » servent à le mesurer.
import sys
from commun import cible,lancer,sans_voyelles
MERE='A warm Algerian woman in her fifties, gentle and lively, close to the microphone'
AMI='A relaxed young North African man in his twenties, natural and friendly, medium pitch'
VOIX={
 'mere':dict(description=MERE,graine=7),
 'ami':dict(description=AMI,graine=7),
 'grand-pere':dict(description='An elderly North African man, deep and slightly hoarse voice, slow and kind',graine=7),
 'prof':dict(description='A clear and calm woman in her thirties, careful pronunciation, steady pace',graine=7),
 'mere-g8':dict(description=MERE,graine=8),'mere-g9':dict(description=MERE,graine=9)}
REGLAGES=dict(cfg=2.0,etapes=10,longueur_max=1024)
def charger(d,a):
    import torch
    # PyTorch 2.16 a retiré torch.jit.script, dont voxcpm 2.0.3 se sert pour accélérer deux petites fonctions : sans lui, elles tournent en Python, même résultat
    if not hasattr(torch.jit,'script'):torch.jit.script=lambda f=None,*a,**k:f if f is not None else(lambda g:g)
    from voxcpm import VoxCPM
    from voxcpm.model import voxcpm2 as v
    # Mémoire réservée réduite : ces phrases sont courtes. Réglage noté dans le journal, les fichiers du modèle ne sont pas modifiés
    lire=v.VoxCPMConfig.model_validate_json
    def courte(*a,**k):
        c=lire(*a,**k);c.max_length=REGLAGES['longueur_max'];return c
    v.VoxCPMConfig.model_validate_json=staticmethod(courte)
    if a['type']=='processeur':
        # Moins de 8 Go de mémoire : créer tout de suite les couches en bfloat16, le format des poids publiés, au lieu de float32
        for c in(torch.nn.Linear,torch.nn.Embedding):
            i=c.__init__;c.__init__=lambda self,*a,_i=i,**k:_i(self,*a,**{**k,'dtype':k.get('dtype') or torch.bfloat16})
    return VoxCPM.from_pretrained(d['voxcpm2'],load_denoiser=False,optimize=False,local_files_only=True,device=cible(a))
def modules(m):return[m.tts_model]
def dire(m,v,t):
    import torch
    torch.manual_seed(v['graine']);return m.generate(text=f"({v['description']}){t}",cfg_value=REGLAGES['cfg'],inference_timesteps=REGLAGES['etapes']),m.tts_model.sample_rate
def texte(p):return sans_voyelles(p.get('mixte') or p['arabe']).replace('ڨ','گ'),['voyelles brèves retirées','ڨ écrit گ']+(['mots français en lettres latines'] if p.get('mixte') else [])
LOGICIELS=['voxcpm','torch','transformers']
if __name__=='__main__':sys.exit(lancer('voxcpm2',charger,dire,VOIX,modeles=['voxcpm2'],reglages=REGLAGES,texte=texte,logiciels=LOGICIELS,modules=modules))
