# Mission Monstro, en une commande. Compare Supertonic 3, VoxCPM2 et Habibi ALG avec une voix entièrement synthétique, sur les 30 phrases du banc.
#   python voice-engine/mission/mission.py                              → dit ce qui sera téléchargé, ne fait rien
#   python voice-engine/mission/mission.py lancer --dossier D --court   → 2 phrases, pour vérifier que tout marche
#   python voice-engine/mission/mission.py lancer --dossier D           → les 30 phrases ; la même commande reprend après un arrêt
#   … --voix-actuelle voix                                              → ajoute les sons actuels de Wah à l'écoute, sur ce PC seulement
# Rien n'est installé hors de D. Aucune clé, aucun compte, aucune dépense, aucune voix de personne, aucun son dans le dépôt.
import argparse,json,os,platform,re,shutil,subprocess,sys,time
ICI=os.path.dirname(os.path.abspath(__file__));VE=os.path.dirname(ICI);RACINE=os.path.dirname(VE);sys.path.insert(0,os.path.join(VE,'adaptateurs'))
from commun import CONTRAT,MODELES,MOTEURS,ecrire,lire,obstacles,propre
# Page officielle d'AMD : rocm.docs.amd.com/projects/ai-ecosystem/en/latest/frameworks/pytorch/install.html (gfx1201 = RX 9070 XT, pilote Adrenalin 26.11.2)
ROCM=['--index-url','https://stable.repo.amd.com/rocm/whl-next/','torch[device-gfx1201]==2.15.0+rocm10.2.0','torchaudio==2.11.1+rocm10.2.0']
CPU=['--index-url','https://download.pytorch.org/whl/cpu','torch==2.15.0','torchaudio==2.11.1']  # la même version que pour la carte
LIBRE=40;PAGE=['supertonic-3/F1','supertonic-3/F3','supertonic-3/M1','supertonic-3/M5','voxcpm2/mere','voxcpm2/ami','habibi-alg/synth-femme','habibi-alg/synth-homme']
COURT=('supertonic-3/F1','supertonic-3/M5','voxcpm2/mere','habibi-alg/synth-femme','habibi-alg/synth-homme')  # ce que produit le passage court
MOTEURS_CARTE=('voxcpm2','habibi-alg')

def etapes(o):
    D=o.dossier;s=os.path.join(D,'sons');r=os.path.join(D,'references');d=os.path.join(D,'demandes.json');a=lambda n:os.path.join(VE,'adaptateurs',n);m=lambda n:os.path.join(ICI,n);v=lambda x:[x] if o.court else []
    return[
     ('env-supertonic','supertonic',None,[],3600),
     ('env-ecoute','ecoute',None,[],3600),
     ('supertonic','supertonic',[a('moteur_supertonic.py'),d,s]+v('F1,M5'),['env-supertonic'],7200),
     ('env-carte','carte',None,[],10800),
     ('carte','carte','verifier',['env-carte'],600),
     ('voxcpm2','carte',[a('moteur_voxcpm2.py'),d,s]+v('mere'),['carte'],28800),
     ('references','carte',[m('reference_synthetique.py'),'fabriquer',r],['carte'],14400),
     ('ecoute-references','ecoute',[os.path.join(VE,'ecoute_auto.py'),m('reference.json'),r],['env-ecoute','references'],3600),
     ('choix-references','ecoute',[m('reference_synthetique.py'),'choisir',r],['ecoute-references'],600),
     ('habibi','carte',[a('moteur_habibi_alg.py'),d,s,os.path.join(r,'retenues')],['carte','choix-references'],28800),
     ('ecoute','ecoute',[os.path.join(VE,'ecoute_auto.py'),d,s],['env-ecoute','supertonic'],14400),
     ('stabilite','carte',[os.path.join(VE,'stabilite.py'),s],['carte','supertonic'],3600),
     *([('temoin','ecoute',[m('temoin.py'),d,o.voix_actuelle,os.path.join(D,'temoin')],['env-ecoute'],600)] if o.voix_actuelle else []),
     ('page','ecoute',[m('page_ecoute.py'),d,s,os.path.join(D,'page')]+[x for x in PAGE if not o.court or x in COURT]+(['temoin/wah-actuel'] if o.voix_actuelle else []),['env-ecoute','supertonic'],600)]

# Les paquets d'AMD, de VoxCPM et de F5-TTS ont été vérifiés pour ces trois versions
def python_convient(v):return(3,11)<=tuple(v[:2])<=(3,13)
def python(D,e):return os.path.join(D,'environnements',e,*(('Scripts','python.exe') if os.name=='nt' else ('bin','python')))
def environnement(D,o):
    e={k:v for k,v in os.environ.items() if not k.startswith(('MODELE_','AZURE','PIP_','PYTHONPATH','PYTHONHOME','WAH_'))}
    e.update(PYTHONUTF8='1',PYTHONIOENCODING='utf-8',WANDB_MODE='disabled',HF_HUB_DISABLE_TELEMETRY='1',GRADIO_ANALYTICS_ENABLED='False',HF_HOME=os.path.join(D,'modeles'),PYTHONPATH=os.pathsep.join([os.path.join(VE,'adaptateurs'),VE]))
    # Chaque moteur choisit et contrôle lui-même sa carte, par son nom. On ne filtre rien par numéro : un filtre ignoré sous Windows désignerait une autre carte sans le dire.
    e.update(WAH_APPAREIL='processeur' if o.processeur else 'carte',WAH_CARTE='9070')
    return e
def courir(cmd,o,nom,delai):
    D=o.dossier
    os.makedirs(os.path.join(D,'journaux'),exist_ok=True);f=os.path.join(D,'journaux',nom+'.log')
    with open(f,'a',encoding='utf8') as x:
        x.write(f'\n=== {time.strftime("%Y-%m-%d %H:%M:%S")}\n');x.flush()
        try:c=subprocess.run(cmd,stdout=x,stderr=subprocess.STDOUT,cwd=D,env=environnement(D,o),timeout=delai).returncode
        except subprocess.TimeoutExpired:c='délai dépassé'
        except OSError as z:c=type(z).__name__
    with open(f,encoding='utf8',errors='replace') as x:t=[l.strip() for l in x if l.strip()][-1:]
    return c,propre(t[0]) if t else ''
def installer(o,e):
    D=o.dossier;p=python(D,e);b=os.path.join(D,'environnements',e)
    L=[[sys.executable,'-m','venv',b],[p,'-m','pip','install','--upgrade','pip']]
    if e=='carte':L.append([p,'-m','pip','install']+(CPU if o.processeur else ROCM))
    L.append([p,'-m','pip','install','-r',os.path.join(ICI,f'exigences-{e}.txt')])
    if e=='carte':L.append([p,'-m','pip','install','--no-deps','chatterbox-tts==0.1.7'])  # seulement pour son petit encodeur de timbre
    for c in L:
        r,t=courir(c,o,'env-'+e,10800)
        if r!=0:return r,t
    return 0,'prêt'
VERIF='import json,commun;print(json.dumps(commun.appareil()))'
def verifier(o):
    # Le même contrôle que celui de chaque moteur, fait ici d'abord pour ne pas télécharger 6 Go pour rien. Il ne remplace pas le leur.
    try:r=subprocess.run([python(o.dossier,'carte'),'-c',VERIF],capture_output=True,text=True,encoding='utf8',errors='replace',timeout=600,env=environnement(o.dossier,o))
    except(OSError,subprocess.TimeoutExpired):return 1,'PyTorch ne répond pas',None
    try:x=json.loads(r.stdout.strip().split('\n')[-1]);return 0,x['nom'],x
    except(ValueError,KeyError,TypeError):return 1,propre((r.stderr.strip().split('\n') or [''])[-1] or 'PyTorch ne répond pas'),None

def etat():
    go=lambda n:sum(f['octets'] for f in MODELES[n]['fichiers'].values())/1e9
    print('Modèles téléchargés, vérifiés fichier par fichier :')
    for n in('supertonic-3','voxcpm2','habibi-alg','vocos','whisper','encodeur-timbre'):M=MODELES[n];print(f'- {M["depot"]} @ {M["revision"][:8]} : {go(n):.2f} Go, {M["licence"]}')
    print(f'Logiciels gratuits, dans des environnements séparés : PyTorch pour AMD (plusieurs Go), VoxCPM, F5-TTS, Supertonic, faster-whisper.\nPrévoir {LIBRE} Go libres. Python {platform.python_version()} ; il faut 3.11, 3.12 ou 3.13.')
    print('Droits pour ce banc :')
    for i in('supertonic-3','voxcpm2','habibi-alg'):
        m=next(x for x in MOTEURS if x['id']==i);p=obstacles(m);print(f'- {m["nom"]} : banc oui ; publication '+('possible sous conditions' if not p else 'non ('+' ; '.join(p)[:150]+')'))
    print('Accord utilisé :',CONTRAT['accords']['synthetique-banc-2026-12-30']['objet'],'(banc seulement).\nRien n’a été téléchargé. Pour commencer : lancer --dossier <dossier hors du dépôt> --court')
def rapport(o,E,carte):
    D=o.dossier;s=os.path.join(D,'sons');M={};B=None
    for i in('supertonic-3','voxcpm2','habibi-alg'):
        f=os.path.join(s,i+'.json')
        if os.path.exists(f):j=lire(f);ok=[r for r in j['essais'] if r.get('fichier')];M[i]=dict(machine=j['machine'],appareil=j.get('appareil'),configuration=j['configuration'],chargement_s=j.get('chargement_s'),memoire_carte_go=j.get('memoire_carte_go'),premier_son_s=ok[0]['calcul_s'] if ok else None,sons=len(ok),erreurs=sorted({r['erreur'] for r in j['essais'] if 'erreur' in r}))
    # Les appareils réellement utilisés, relus dans le journal de chaque moteur : ils doivent tous être ceux qu'on a demandés
    X={i:(M[i]['appareil'] or {}) for i in MOTEURS_CARTE if i in M};veut='processeur' if o.processeur else 'carte';faux=[i for i,x in X.items() if x.get('type')!=veut]
    f=os.path.join(D,'ecoute-etat.json');L=lire(f) if E.get('page',{}).get('etat') in('fait','partiel') and os.path.exists(f) else None
    n=shutil.which('node')
    if n and os.path.isdir(s) and not o.court:
        x=subprocess.run([n,os.path.join(VE,'bilan.mjs'),s],capture_output=True,text=True,encoding='utf8')
        if x.returncode==0:B=json.loads(x.stdout)
    V={}
    for e in('supertonic','ecoute','carte'):
        if os.path.exists(python(D,e)):
            x=subprocess.run([python(D,e),'-m','pip','freeze'],capture_output=True,text=True,encoding='utf8');V[e]=[l for l in x.stdout.split('\n') if re.fullmatch(r'[\w.\-]+==[\w.+!\-]+',l)]
    R=dict(format=2,date=time.strftime('%Y-%m-%d'),court=o.court,processeur_seul=o.processeur,pretest=carte,appareils_effectifs={i:' '.join(str(x.get(k)) for k in('type','nom','poids')) for i,x in X.items()},appareils_inattendus=faux,etapes=E,moteurs=M,ecoute=L,bilan=B,bilan_absent=None if B else('passage court' if o.court else 'node introuvable ou bilan en échec'),logiciels=V);ecrire(os.path.join(D,'resultats-monstro.json'),R);return R
def main(a=None):
    p=argparse.ArgumentParser();p.add_argument('action',nargs='?',default='etat',choices=['etat','lancer']);p.add_argument('--dossier');p.add_argument('--court',action='store_true');p.add_argument('--voix-actuelle',help='dossier voix/ de Wah : témoin pour l’écoute, jamais recopié ailleurs');p.add_argument('--processeur',action='store_true',help='sans carte graphique, très lent')
    o=p.parse_args(a)
    if o.action=='etat':etat();return 0
    if not o.dossier:p.error('--dossier est obligatoire')
    o.dossier=D=os.path.abspath(o.dossier)
    if os.path.commonprefix([os.path.normcase(D)+os.sep,os.path.normcase(RACINE)+os.sep])==os.path.normcase(RACINE)+os.sep:sys.exit('Choisir un dossier hors du dépôt : ni sons ni modèles dedans.')
    if not python_convient(sys.version_info):sys.exit('Python 3.11, 3.12 ou 3.13 est nécessaire.')
    os.makedirs(D,exist_ok=True)
    if not os.path.isdir(os.path.join(D,'environnements','carte')) and shutil.disk_usage(D).free<LIBRE*2**30:sys.exit(f'Moins de {LIBRE} Go libres : choisir un autre disque.')
    P=lire(os.path.join(VE,'phrases.json'));ecrire(os.path.join(D,'demandes.json'),[x for x in P if x['id'] in('N3','K2')] if o.court else P)
    F=os.path.join(D,'mission.json');J=lire(F) if os.path.exists(F) else {};E={};carte=None
    if J.get('processeur',o.processeur)!=o.processeur:sys.exit('Ce dossier a commencé dans l’autre mode (carte ou processeur) : utiliser un autre dossier.')
    prets=set(J.get('prets',[]))
    if o.voix_actuelle:
        o.voix_actuelle=os.path.abspath(o.voix_actuelle)
        if not os.path.isdir(o.voix_actuelle):sys.exit('Le dossier des voix actuelles est introuvable.')
    # Une page d'un passage précédent ne doit jamais passer pour celle-ci, même si cette étape reste bloquée
    for f in(os.path.join(D,'page','index.html'),os.path.join(D,'ecoute-etat.json')):
        if os.path.exists(f):os.remove(f)
    for nom,env,cmd,avant,delai in etapes(o):
        manque=[x for x in avant if E[x]['etat'] not in('fait','partiel')];t=time.time()
        if manque:E[nom]=dict(etat='bloque',message='attend : '+', '.join(manque));print('–',nom,E[nom]['message'],flush=True);continue
        print('…',nom,flush=True)
        if cmd is None:
            c,m=(0,'déjà prêt') if nom in prets and os.path.exists(python(D,env)) else installer(o,env)
            if c==0:prets.add(nom)
        elif cmd=='verifier':c,m,carte=verifier(o)
        else:c,m=courir([python(D,env)]+cmd,o,nom,delai)
        # Code 1 d'un moteur : des phrases ont échoué, mais les autres sont bonnes. On continue, et relancer les reprend.
        partiel=c==1 and nom=='page' and os.path.exists(os.path.join(D,'page','index.html')) or c==1 and nom in('supertonic','voxcpm2','habibi','references') and os.path.exists(os.path.join(D,'references' if nom=='references' else 'sons',dict(supertonic='supertonic-3',habibi='habibi-alg').get(nom,'voxcpm2')+'.json'))
        E[nom]=dict(etat='fait' if c==0 else 'partiel' if partiel else 'erreur',code=c,duree_s=round(time.time()-t),message=m);print('✓' if c==0 else '✗',nom,m,flush=True);ecrire(F,dict(processeur=o.processeur,prets=sorted(prets),etapes=E))
    R=rapport(o,E,carte);e=R['ecoute']
    if R['appareils_inattendus']:print('ATTENTION, appareil inattendu pour :',', '.join(R['appareils_inattendus']))
    r=[n for n,x in E.items() if x['etat']!='fait'];print(f'\nPage d’écoute : {e["presentes"]} voix sur {e["attendues"]}, {e["phrases"]} phrases.' if e else '\nAucune page d’écoute.')
    for x in(e or {}).get('manquantes',[]):print('  manque',x['voix'],':',x['raison'])
    print('Résultats : resultats-monstro.json.' if not r else 'À reprendre : '+', '.join(r)+'. Détails dans journaux/. Relancer la même commande.');return 1 if r or R['appareils_inattendus'] else 0
if __name__=='__main__':sys.exit(main())
