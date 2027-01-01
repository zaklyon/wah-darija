# Contrat commun à tous les moteurs. Bibliothèque standard seulement : les tests tournent sans carte, sans réseau et sans modèle.
#   python adaptateurs/moteur_<nom>.py demandes.json dossier [voix1,voix2]
# demandes.json = [{id, arabe, latin, francais, mixte?}] ; le dossier reçoit les sons et <moteur>.json.
# Un son n'est « fait » que si le fichier et le journal sont écrits. À la reprise, on contrôle son empreinte et tout ce qui l'a produit.
# Un autre modèle, un autre réglage ou un autre texte dans le même dossier est refusé : c'est un autre essai, donc un autre dossier.
import array,datetime,hashlib,importlib.metadata,json,math,os,platform,re,sys,time,wave

ICI=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def lire(f):
    with open(f,encoding='utf8') as x:return json.load(x)
CONTRAT,MOTEURS,MODELES=(lire(os.path.join(ICI,f)) for f in('contrat.json','moteurs.json','modeles.json'))
EMP=re.compile('[0-9a-f]{64}')
class Refus(SystemExit):pass

def sans_voyelles(t):return re.sub('[\u064b-\u0652\u0670]','',t)
def sha(f):
    h=hashlib.sha256()
    with open(f,'rb') as x:
        for b in iter(lambda:x.read(1<<20),b''):h.update(b)
    return h.hexdigest()
def resume(o):return hashlib.sha256(json.dumps(o,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def ecrire(f,o):
    with open(f+'.tmp','w',encoding='utf8') as x:json.dump(o,x,ensure_ascii=False,indent=1);x.flush();os.fsync(x.fileno())
    os.replace(f+'.tmp',f)

# ---- Droits : les mêmes règles que moteur.mjs. cas-droits.json fait passer les mêmes cas aux deux.
def texte_ok(x):return isinstance(x,str) and bool(x.strip())
def emp(x):return isinstance(x,str) and bool(EMP.fullmatch(x))
def jour(x):
    if not(isinstance(x,str) and re.fullmatch('[0-9]{4}-[0-9]{2}-[0-9]{2}',x)):return False
    try:return datetime.date.fromisoformat(x)<=datetime.datetime.now(datetime.timezone.utc).date()
    except ValueError:return False
def defauts(a,usage,reference,moteur):
    if not isinstance(a,dict):return['autorisation absente']
    if a.get('type')=='personne':return[CONTRAT['personne']]
    if a.get('type')!='synthetique':return['type d’autorisation inconnu']
    o=[];k=CONTRAT['accords'].get(a['accord']) if texte_ok(a.get('accord')) else None;u=a.get('usages');g=a.get('origine')
    if not k:o.append('accord inconnu')
    else:
        if usage not in k['usages']:o.append('accord non valable pour : '+usage)
        if k['moteur']!=moteur:o.append('accord donné pour un autre moteur')
    if not isinstance(u,list) or not u or any(x not in CONTRAT['usages'] for x in u):o.append('usages illisibles')
    elif usage not in u:o.append('usage non prévu : '+usage)
    if not jour(a.get('date')) or(k and a['date']<k['date']):o.append('date absente ou impossible')
    if 'retiree_le' in a:o.append('autorisation retirée')
    if not emp(a.get('empreinte_sha256')):o.append('empreinte de l’extrait illisible')
    if not emp(reference):o.append('extrait exact non fourni')
    elif a.get('empreinte_sha256')!=reference:o.append('l’extrait n’est pas celui autorisé')
    if not isinstance(g,dict):o.append('origine de la voix absente')
    else:
        m=next((x for x in MOTEURS if x['id']==g.get('moteur')),None)
        if not m or m['mode']!='description' or(k and g['moteur']!=k['origine']):o.append('la voix d’origine ne vient pas d’un moteur à description')
        elif obstacles(m,usage):o.append('moteur d’origine non utilisable')
        if not texte_ok(g.get('revision')) or not emp(g.get('modele')) or not texte_ok(g.get('description')) or not texte_ok(g.get('texte')) or type(g.get('graine')) is not int or g.get('sha256')!=a.get('empreinte_sha256'):o.append('fiche d’origine incomplète')
    return o
def obstacles(m,usage='application publique',payant=False,autorisation=None,reference=None):
    c=CONTRAT
    if not isinstance(m,dict):return['moteur inconnu']
    if usage not in c['usages']:return['usage inconnu']
    o=[];d=m.get('droits')
    if 'desactive' in m:o.append('désactivé : '+(m['desactive'] if texte_ok(m['desactive']) else 'sans motif'))
    if 'payant' in m and not isinstance(m['payant'],bool):o.append('champ payant illisible')
    if not isinstance(d,dict):return o+['droits absents']
    o+=['droit inconnu : '+k for k in d if k not in c['champs']]
    for k in c['champs']:
        v=d.get(k);e=c['etats'].get(v) if isinstance(v,str) else None
        if k not in d:o.append(k+' : absent')
        elif not e:o.append(k+' : état inconnu')
        elif k not in e.get('champs',c['champs']):o.append(f'{k} : {v} n’a pas de sens ici')
        elif usage not in e['usages']:o.append(f'{k} : {v}')
        elif e.get('si')=='distant' and m.get('ou')!='distant':o.append(f'{k} : {v}, mais le moteur est local')
        elif e.get('si')=='payant' and payant is not True:o.append(f'{k} : {v}')
        elif e.get('si')=='autorisation':
            x=defauts(autorisation,usage,reference,m.get('id'))
            if x:o.append(f"{k} : {v} ({', '.join(x)})")
    if m.get('payant') and payant is not True:o.append('dépense non autorisée')
    return o

# ---- Modèles : on ne note pas une révision, on vérifie les fichiers réellement chargés.
def modele(nom,chercher=None):
    M=MODELES[nom];d=os.environ.get('MODELE_'+nom.upper().replace('-','_'))
    if not d:
        if chercher is None:from huggingface_hub import snapshot_download as chercher
        d=chercher(M['depot'],revision=M['revision'],allow_patterns=list(M['fichiers']))
    for f,x in M['fichiers'].items():
        p=os.path.join(d,*f.split('/'))
        if not os.path.isfile(p) or os.path.getsize(p)!=x['octets'] or sha(p)!=x['sha256']:raise Refus(f'{nom} : {f} absent ou différent de la révision {M["revision"][:8]}. Rien n’a été produit.')
    return d
def identite(nom):M=MODELES[nom];return dict(depot=M['depot'],revision=M['revision'],empreinte=resume({f:x['sha256'] for f,x in M['fichiers'].items()}))
def paquets(noms):
    o={}
    for n in noms:
        try:o[n]=importlib.metadata.version(n)
        except importlib.metadata.PackageNotFoundError:o[n]=None
    return o

# ---- Sons : WAV 16 bits mono, écrit à part, relu, puis seulement renommé.
def wav(f,w,sr):
    w=getattr(w,'tolist',lambda:list(w))();sr=int(sr)
    while w and isinstance(w[0],(list,tuple)):
        if len(w)!=1:raise ValueError('son à plusieurs pistes')
        w=list(w[0])
    if not w or not all(map(math.isfinite,w)):raise ValueError('son vide ou illisible')
    c=max(map(abs,w))
    if c<1e-3:raise ValueError('son muet')
    if not .15<=len(w)/sr<=40:raise ValueError(f'durée invraisemblable : {len(w)/sr:.2f} s')
    a=array.array('h',(round(max(-1,min(1,x))*32767) for x in w))
    if sys.byteorder=='big':a.byteswap()
    with wave.open(f,'wb') as x:x.setnchannels(1);x.setsampwidth(2);x.setframerate(sr);x.writeframes(a.tobytes())
    return relire(f,len(w),sr)
def relire(f,n=None,sr=None):
    with wave.open(f,'rb') as x:
        m,r=x.getnframes(),x.getframerate();lu=len(x.readframes(m))
        if x.getnchannels()!=1 or x.getsampwidth()!=2 or lu!=2*m or not m or(n is not None and(m,r)!=(n,sr)):raise ValueError('fichier son incomplet')
        return m/r

# ---- Carte graphique : chaque processus vérifie lui-même. Le contrôle fait par un autre processus ne garantit rien, et un repli silencieux sur le processeur fausserait tout.
#   WAH_APPAREIL=carte (avec WAH_CARTE, un morceau du nom, « 9070 » par défaut) ou WAH_APPAREIL=processeur. Sans choix écrit : refus.
def appareil(t=None):
    mode=os.environ.get('WAH_APPAREIL')
    if mode not in('carte','processeur'):raise Refus('Choisir WAH_APPAREIL=carte ou WAH_APPAREIL=processeur : rien n’est décidé à votre place.')
    if t is None:import torch as t
    if mode=='processeur':return dict(type='processeur',nom=platform.machine(),index=None,torch=t.__version__,hip=None)
    voulu=os.environ.get('WAH_CARTE') or '9070';noms=[t.cuda.get_device_name(i) for i in range(t.cuda.device_count())] if t.cuda.is_available() else []
    i=next((i for i,n in enumerate(noms) if voulu.lower() in n.lower()),None)
    if i is None:raise Refus(f'Carte « {voulu} » non vue par PyTorch dans ce processus (vues : {", ".join(noms) or "aucune"}). Rien n’a été produit.')
    # Un calcul dont on connaît le résultat, sur cette carte et pas une autre
    try:
        t.cuda.set_device(i);x=t.arange(4096,dtype=t.float32,device=f'cuda:{i}').reshape(64,64);y=(x@x.T).sum();ok=y.device.type=='cuda' and y.device.index==i and abs(float(y)/CALCUL-1)<1e-3
    except Exception as e:raise Refus(f'Calcul impossible sur {noms[i]} : {propre(e)}. Rien n’a été produit.')
    if not ok:raise Refus(f'Calcul faux sur {noms[i]}. Rien n’a été produit.')
    return dict(type='carte',nom=noms[i],index=i,torch=t.__version__,hip=getattr(t.version,'hip',None))
CALCUL=sum(sum(range(j,4096,64))**2 for j in range(64))
def cible(a):return f"cuda:{a['index']}" if a['type']=='carte' else 'cpu'
def controler(modules,a):
    # Après le chargement : où sont vraiment les poids ? Un seul resté ailleurs, et on s'arrête avant le premier son
    v=sorted({str(p.device) for m in modules for p in m.parameters()})
    if v!=[cible(a)]:raise Refus(f'Le modèle est sur {", ".join(v) or "aucun appareil"} au lieu de {cible(a)}. Rien n’a été produit.')
    return v[0]

def machine():
    return dict(systeme=platform.system(),version=platform.version(),python=platform.python_version(),processeur=platform.machine(),coeurs=os.cpu_count())
def memoire(a):
    return round(sys.modules['torch'].cuda.max_memory_allocated(a['index'])/2**30,2) if a['type']=='carte' else None  # ROCm se présente aussi sous « cuda »
def propre(x):  # ni nom d'utilisateur, ni chemin personnel dans un journal destiné à une PR
    return str(x).replace(os.path.expanduser('~'),'~').replace('\n',' ')[:200]

def lancer(moteur,charger,dire,voix,modeles=(),reglages=None,texte=lambda p:(p['arabe'],[]),logiciels=(),autorisations=None,args=None,chercher=None,modules=None,choisir=appareil):
    """voix = {nom: réglages de cette voix} ; texte(p) = (texte envoyé, [transformations]) ; autorisations = {voix: (autorisation, empreinte de l'extrait)}
    modules(m) = les réseaux PyTorch chargés : leur présence veut dire que le moteur a besoin d'un appareil choisi et contrôlé"""
    args=sys.argv[1:] if args is None else args;P=lire(args[0]);D=args[1];os.makedirs(D,exist_ok=True);F=os.path.join(D,moteur+'.json');A=autorisations or {}
    if len(args)>2:
        inconnues=[v for v in args[2].split(',') if v not in voix]
        if inconnues:raise Refus('voix inconnue : '+', '.join(inconnues))
        voix={v:voix[v] for v in args[2].split(',')}
    if not voix:raise Refus('aucune voix à produire')
    m0=next((x for x in MOTEURS if x['id']==moteur),None)
    for v in voix:
        o=obstacles(m0,'banc',autorisation=A.get(v,(None,None))[0],reference=A.get(v,(None,None))[1])
        if o:raise Refus(f'{moteur}, voix {v} : '+' ; '.join(o))
    a=choisir() if modules else dict(type='processeur',nom=platform.machine(),index=None)
    # Tout ce qui change le son : modèles, réglages, versions des logiciels, appareil
    C=dict(modeles={n:identite(n) for n in modeles},reglages=reglages or {},logiciels=paquets(logiciels),appareil=dict(type=a['type'],nom=a['nom']))
    if os.path.exists(F):
        try:B=lire(F)
        except ValueError:raise Refus(f'{moteur}.json est illisible. Choisir un autre dossier, sans effacer celui-ci.')
        if not isinstance(B,dict) or B.get('format')!=2:raise Refus(f'{moteur}.json vient d’un ancien format : utiliser un autre dossier.')
        if B['configuration']!=C:raise Refus('Modèle, réglages, logiciels ou appareil différents de l’essai déjà commencé : utiliser un autre dossier.')
    else:B=dict(format=2,moteur=moteur,configuration=C,machine=None,essais=[])
    T={(v,p['id']):texte(p) for v in voix for p in P};K={}
    for(v,i),(t,_) in T.items():
        if not texte_ok(t):raise Refus('texte vide : '+i)
        K[v,i]=resume(dict(configuration=C,voix=v,parametres=voix[v],envoye=t,reference=A.get(v,(None,None))[1]))
    # Reprise : un son n'est gardé que s'il est lisible, identique à son empreinte, et né exactement de la même demande
    bons=[];abimes=[]
    for r in B['essais']:
        if 'fichier' not in r:continue
        k=(r['voix'],r['phrase'])
        if k in K and K[k]!=r['cle']:raise Refus(f'{k[0]}, {k[1]} : texte ou réglages différents du son déjà fait. Utiliser un autre dossier.')
        p=os.path.join(D,r['fichier'])
        try:ok=sha(p)==r['sha256'] and relire(p)>0
        except(OSError,EOFError,ValueError,wave.Error):ok=False
        (bons if ok else abimes).append(r)
    for r in abimes:
        p=os.path.join(D,r['fichier']);n=1
        while os.path.exists(p) and os.path.exists(f'{p}.abime{n}'):n+=1
        if os.path.exists(p):os.replace(p,f'{p}.abime{n}')
        print('à refaire :',r['fichier'],'absent ou abîmé',flush=True)
    B['essais']=bons;faits={(r['voix'],r['phrase']) for r in bons};reste=[(v,p['id']) for v in voix for p in P if(v,p['id']) not in faits]
    if not reste:ecrire(F,B);print(len(bons),'sons, rien à refaire');return 0
    limite=float(os.environ.get('LIMITE','1e9'));L={n:modele(n,chercher) for n in modeles};t=time.time();m=charger(L,a) if modules else charger(L)
    # L'appareil inscrit est celui où se trouvent les poids, pas celui qu'on espérait
    B['appareil']=dict(a,poids=controler(modules(m),a) if modules else 'cpu');B['chargement_s']=round(time.time()-t,1);B['machine']=machine();t0=time.time();rates=0
    for v,i in reste:
        if time.time()-t0>limite:print('arrêt propre : relancer la même commande pour continuer');return 3
        r=dict(voix=v,phrase=i,envoye=T[v,i][0],transformations=T[v,i][1],parametres=voix[v],cle=K[v,i]);f=f'{moteur}_{v}_{i}.wav';p=os.path.join(D,f);t=time.time()
        if v in A:r['reference']=dict(accord=A[v][0]['accord'],empreinte_sha256=A[v][1],moteur=A[v][0]['origine']['moteur'],revision=A[v][0]['origine']['revision'])
        try:
            w,sr=dire(m,voix[v],T[v,i][0]);c=time.time()-t;s=wav(p+'.partiel',w,sr);h=sha(p+'.partiel');os.replace(p+'.partiel',p)
            r.update(fichier=f,sha256=h,calcul_s=round(c,2),duree_s=round(s,3),date=datetime.datetime.now(datetime.timezone.utc).date().isoformat())
        except Exception as x:
            rates+=1;r['erreur']=propre(f'{type(x).__name__}: {x}')
            try:os.remove(p+'.partiel')
            except OSError:pass
        B['essais'].append(r);B['memoire_carte_go']=memoire(a);ecrire(F,B);print(v,i,r.get('erreur') or f"{r['calcul_s']} s pour {r['duree_s']} s",flush=True)
    o=[r for r in B['essais'] if 'fichier' in r]
    if o:print(len(o),'sons ; calcul / durée =',round(sum(r['calcul_s'] for r in o)/sum(r['duree_s'] for r in o),2))
    if rates:print(rates,'phrases en erreur : relancer la même commande pour les reprendre')
    return 1 if rates else 0
