# Contrat commun à tous les moteurs. Un adaptateur ne fournit que trois choses : charger, dire, et la liste de ses voix.
#   python adaptateurs/moteur_<nom>.py demandes.json dossier [voix1,voix2]
# demandes.json = [{id, arabe, latin, francais, mixte?}] ; le dossier reçoit les sons et <moteur>.json.
# Reprise : un son déjà présent n'est jamais refait ni remplacé.
import json,sys,os,time,re,platform
import numpy as np,soundfile as sf

def sans_voyelles(t):return re.sub('[\u064b-\u0652\u0670]','',t)

def machine():
    d=dict(systeme=platform.system(),processeur=platform.processor() or platform.machine(),coeurs=os.cpu_count(),carte=None)
    try:
        import torch
        d['torch']=torch.__version__
        if torch.cuda.is_available():d['carte']=torch.cuda.get_device_name(0)  # ROCm se présente aussi sous « cuda »
    except Exception:pass
    return d

def lancer(moteur,charger,dire,voix,revision=None,reglages=None,texte=lambda p:p['arabe']):
    P=json.load(open(sys.argv[1],encoding='utf8'));D=sys.argv[2];os.makedirs(D,exist_ok=True);F=f'{D}/{moteur}.json'
    V={v:voix[v] for v in (sys.argv[3].split(',') if len(sys.argv)>3 else voix)};limite=float(os.environ.get('LIMITE','1e9'))
    B=json.load(open(F,encoding='utf8')) if os.path.exists(F) else dict(moteur=moteur,revision=revision,reglages=reglages,machine=machine(),essais=[])
    faits={(r['voix'],r['phrase']) for r in B['essais'] if 'fichier' in r};B['essais']=[r for r in B['essais'] if 'fichier' in r]
    garde=lambda:(json.dump(B,open(F+'.tmp','w',encoding='utf8'),ensure_ascii=False,indent=1),os.replace(F+'.tmp',F))
    t=time.time();m=charger();B['chargement_s']=round(time.time()-t,1);t0=time.time()
    for v,d in V.items():
        for p in P:
            if (v,p['id']) in faits:continue
            if time.time()-t0>limite:garde();print('arrêt propre : relancer la même commande pour continuer');return
            r=dict(voix=v,phrase=p['id']);t=time.time()
            try:
                w,sr=dire(m,d,texte(p));w=np.asarray(w,dtype='float32').squeeze();c=time.time()-t
                if not len(w) or not np.isfinite(w).all() or np.abs(w).max()<1e-3:raise ValueError('son vide ou illisible')
                r['fichier']=f'{moteur}_{v}_{p["id"]}.wav';sf.write(f"{D}/{r['fichier']}",w,sr);r.update(calcul_s=round(c,2),duree_s=round(len(w)/sr,3))
            except Exception as x:r['erreur']=f'{type(x).__name__}: {x}'[:200]
            B['essais'].append(r);garde();print(v,p['id'],r.get('erreur') or f"{r['calcul_s']} s pour {r['duree_s']} s",flush=True)
    o=[r for r in B['essais'] if 'fichier' in r];print(len(o),'sons ; calcul / durée =',round(sum(r['calcul_s'] for r in o)/max(.01,sum(r['duree_s'] for r in o)),2))
