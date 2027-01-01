# Le timbre reste-t-il le même d'une phrase à l'autre ? Et deux voix sont-elles vraiment différentes ?
# Encodeur de locuteur de Chatterbox (MIT), seul, sans le reste du paquet. 1 = même voix, 0 = rien à voir.
#   pip install --no-deps chatterbox-tts==0.1.7 ; python stabilite.py dossier
import importlib.util,os,sys,types
import numpy as np,torch
from ecoute_auto import journaux,son
from commun import ecrire,lire,modele
def encodeur():
    # Charger seulement le petit encodeur : l'entrée du paquet chargerait tout Chatterbox et ses dépendances
    r=importlib.util.find_spec('chatterbox').submodule_search_locations[0]
    for n,p in(('chatterbox',r),('chatterbox.models',os.path.join(r,'models'))):
        m=types.ModuleType(n);m.__path__=[p];sys.modules[n]=m
    from chatterbox.models.voice_encoder import VoiceEncoder
    ve=VoiceEncoder();ve.load_state_dict(torch.load(os.path.join(modele('encodeur-timbre'),'ve.pt'),map_location='cpu',weights_only=True));return ve.eval()
if __name__=='__main__':
    D=sys.argv[1];V={}
    for j in journaux(D):
        for r in lire(j)['essais']:
            if r.get('fichier') and(r.get('duree_s') or 9)>=1.2:V.setdefault(os.path.basename(j)[:-5]+'/'+r['voix'],[]).append(son(os.path.join(D,r['fichier'])))
    V={k:v for k,v in V.items() if len(v)>=2}
    if not V:sys.exit('Au moins deux sons par voix sont nécessaires.')
    ve=encodeur();E={k:ve.embeds_from_wavs(v,sample_rate=16000) for k,v in V.items()};n=lambda x:x/np.linalg.norm(x,axis=-1,keepdims=True);O={}
    for k,e in E.items():
        e=n(e);s=(e@e.T)[np.triu_indices(len(e),1)];O[k]=dict(sons=len(e),stabilite=round(float(np.median(s)),3),pire=round(float(np.percentile(s,5)),3))
    C={k:n(n(e).mean(0)) for k,e in E.items()}
    for k in C:
        p=max(((float(C[k]@C[q]),q) for q in C if q!=k),default=(0,None));O[k].update(voix_la_plus_proche=p[1],ressemblance=round(p[0],3))
    ecrire(os.path.join(D,'stabilite.json'),O)
    for k,o in O.items():print(k,o)
