# Fabrique l'extrait dont Habibi a besoin, sans enregistrer ni imiter personne : VoxCPM2 invente deux voix à partir d'une phrase écrite.
#   python reference_synthetique.py fabriquer dossier      (puis ecoute_auto.py mission/reference.json dossier)
#   python reference_synthetique.py choisir dossier        → <voix>.wav et <voix>.autorisation.json, usage « banc » seulement
import os,shutil,sys
ICI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(os.path.dirname(ICI),'adaptateurs'))
from commun import Refus,defauts,ecrire,lire,sha
FEMME='A warm North African woman in her forties, natural conversational voice, clear and lively, quiet room'
HOMME='A friendly North African man in his thirties, natural conversational voice, medium pitch, quiet room'
VOIX={f'{n}-g{g}':dict(description=d,graine=g) for n,d in(('synth-femme',FEMME),('synth-homme',HOMME)) for g in(11,12,13)}
ACCORD='synthetique-banc-2026-12-30'
def choisir(D):
    J=lire(os.path.join(D,'voxcpm2.json'));E=lire(os.path.join(D,'ecoute.json'));M=J['configuration']['modeles']['voxcpm2'];faits=0
    for n in('synth-femme','synth-homme'):
        # Habibi a besoin que l'extrait dise bien son texte : l'écart sert ici à vérifier cela, pas à juger la voix
        c=sorted((E[r['fichier']]['ecart'],r['parametres']['graine'],r) for r in J['essais'] if r.get('fichier') and r['voix'].startswith(n) and 4<=r['duree_s']<=11.5 and isinstance(E.get(r['fichier'],{}).get('ecart'),(int,float)) and E[r['fichier']]['ecart']<=.25)
        if not c:print(n,': aucun essai fidèle au texte, voix non créée');continue
        r=c[0][2];w=os.path.join(D,'retenues',n+'.wav');os.makedirs(os.path.dirname(w),exist_ok=True)
        if sha(os.path.join(D,r['fichier']))!=r['sha256']:raise Refus(r['fichier']+' a changé depuis sa création.')
        if os.path.exists(w) and sha(w)!=r['sha256']:raise Refus(n+' : un autre extrait est déjà retenu. Utiliser un autre dossier.')
        shutil.copyfile(os.path.join(D,r['fichier']),w)
        a=dict(type='synthetique',accord=ACCORD,usages=['banc'],date=r['date'],empreinte_sha256=r['sha256'],origine=dict(moteur='voxcpm2',revision=M['revision'],modele=M['empreinte'],description=r['parametres']['description'],graine=r['parametres']['graine'],texte=r['envoye'],sha256=r['sha256']))
        x=defauts(a,'banc',sha(w),'habibi-alg')
        if x:raise Refus(' ; '.join(x))
        ecrire(w[:-4]+'.autorisation.json',a);faits+=1;print(n,': graine',r['parametres']['graine'],', écart',c[0][0])
    return 0 if faits else 1
if __name__=='__main__':
    if sys.argv[1]=='choisir':sys.exit(choisir(sys.argv[2]))
    import moteur_voxcpm2 as v
    from commun import lancer
    sys.exit(lancer('voxcpm2',v.charger,v.dire,VOIX,modeles=['voxcpm2'],reglages=v.REGLAGES,texte=v.texte,logiciels=v.LOGICIELS,modules=v.modules,args=[os.path.join(ICI,'reference.json'),sys.argv[2]]))
