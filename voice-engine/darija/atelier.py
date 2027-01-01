# Fabriquer des sons d'essai en darija avec Supertonic 3 : plusieurs prises par phrase, deux écoutes automatiques pour trier, un juge indépendant pour écarter. Banc seulement.
#   python atelier.py dire      lot.json dossier     environnement de Supertonic : dix prises par phrase
#   python atelier.py trier     lot.json dossier     environnement d'écoute (torch, transformers) : note chaque prise
#   python atelier.py completer lot.json dossier     Supertonic : seize prises de plus pour les phrases dont la meilleure note dépasse 0,17 ; relancer ensuite « trier »
#   python atelier.py juger     lot.json dossier     faster-whisper, modèle OIST converti (JUGE_OIST=dossier) : veto, puis manifeste
# lot.json : [{"cle": "N2", "role": "cours", "arabe": "...", "latin": "..."}], les rôles étant dans distribution.json.
#
# Une prise n'est reprise que si tout ce qui l'a produite est identique et si son fichier est intact. Un autre texte, un autre mélange, une autre règle de
# vocalisation ou une autre version, c'est un autre essai : le dossier déjà commencé est refusé, rien n'y est écrasé. Seules les prises du lot demandé sont triées.
import json,os,sys
D=os.path.dirname(os.path.abspath(__file__));V=os.path.dirname(D);sys.path[:0]=[D,V,os.path.join(V,'adaptateurs')]
from commun import Refus,ecrire,identite,lire,modele,paquets,relire,resume,sha,wav
from vocalise import nu,vocaliser
ETAPES=8;SEUIL=.17;LOGICIELS=('supertonic','onnxruntime','numpy')
REGLES=('vocalise.py','lexique.json','distribution.json')
def configuration():return dict(format=1,modele=identite('supertonic-3'),etapes=ETAPES,langue='ar',logiciels=paquets(LOGICIELS),regles={f:sha(os.path.join(D,f)) for f in REGLES})
def prises(lot,roles,C,suite=()):
    """Dix prises par phrase : quatre tirages à deux débits avec les voyelles de la darija, deux sans voyelles. Seize de plus pour les phrases de « suite »."""
    vus=set()
    for l in lot:
        q=(l['cle'],l['role'])
        if q in vus:raise Refus(f'{q[0]}, {q[1]} : deux fois dans le lot.')
        vus.add(q)
        if l['role'] not in roles:raise Refus('rôle inconnu : '+l['role'])
        if not nu(l['arabe']).strip() or not l['latin'].strip():raise Refus('texte vide : '+l['cle'])
        r=roles[l['role']];t,revoir=vocaliser(l['arabe'],l['latin']);s=nu(l['arabe'].replace('ڨ','g'))
        plan=[('vocalisee',t,g,k) for g in range(4) for k in(1,1.07)]+[('nue',s,g,1) for g in(0,1)]
        if q in suite:plan+=[('vocalisee',t,g,k) for g in range(4,10) for k in(1,1.07)]+[('nue',s,g,1) for g in range(4,8)]
        for e,x,g,k in plan:
            p=dict(cle=l['cle'],role=l['role'],arabe=l['arabe'],latin=l['latin'],ecriture=e,texte=x,a_revoir=revoir,graine=g,debit=round(r['debit']*k,3),taille=r['taille'],melange=r['melange'])
            p['empreinte']=resume(dict(configuration=C,prise=p));yield dict(p,fichier=f"{l['cle']}_{l['role']}_{p['empreinte'][:16]}.wav")
def ouvrir(dos,C=None):
    """Journal du dossier. Sa configuration doit être celle d'aujourd'hui (C), ou simplement lisible quand le moteur n'est pas installé ici."""
    F=os.path.join(dos,'atelier.json')
    if not os.path.exists(F):
        if C is None:raise Refus('Aucun essai dans ce dossier : commencer par « dire ».')
        if os.path.isdir(dos) and os.listdir(dos):raise Refus('Ce dossier contient déjà autre chose : en choisir un vide.')
        return dict(configuration=C,prises={})
    try:J=lire(F);K=J['configuration'];J['prises'].items()
    except(ValueError,KeyError,TypeError,AttributeError):raise Refus('atelier.json est illisible ou d’un ancien format. Choisir un autre dossier, sans effacer celui-ci.')
    if C is not None and K!=C:raise Refus('Modèle, réglages, logiciels ou règles différents de l’essai déjà commencé : utiliser un autre dossier.')
    if K.get('regles')!={f:sha(os.path.join(D,f)) for f in REGLES}:raise Refus('Les règles de vocalisation, le lexique ou la distribution ont changé depuis cet essai : utiliser un autre dossier.')
    return J
def intacte(dos,p,J):
    r=J['prises'].get(p['fichier']);f=os.path.join(dos,p['fichier'])
    try:return bool(r) and r['empreinte']==p['empreinte'] and sha(f)==r['sha256'] and relire(f)>0
    except Exception:return False
def dire(lot,dos,suite=(),moteur=None):
    C=configuration();J=ouvrir(dos,C);os.makedirs(dos,exist_ok=True);R=lire(D+'/distribution.json')['roles'];L=list(prises(lot,R,C,suite));F=os.path.join(dos,'atelier.json');faits=0
    for n,p in enumerate(L):
        if intacte(dos,p,J):continue
        moteur=moteur or supertonic();f=os.path.join(dos,p['fichier']);w,sr=moteur(p);s=wav(f+'.partiel',w,sr);h=sha(f+'.partiel');os.replace(f+'.partiel',f)
        J['prises'][p['fichier']]=dict(p,sha256=h,duree_s=round(s,3));faits+=1;ecrire(F,J)
    ecrire(F,J);print(len(L),'prises demandées,',faits,'nouvelles');return J
def supertonic():
    import numpy as np
    from supertonic import TTS
    from supertonic.core import Style
    T=TTS(model='supertonic-3',model_dir=modele('supertonic-3'),auto_download=False,intra_op_num_threads=os.cpu_count());S=T.sample_rate
    def style(m):
        s=[(T.get_voice_style(voice_name=v),p) for v,p in m.items()];return s[0][0] if len(s)==1 else Style(sum(x.ttl*p for x,p in s).astype(np.float32),sum(x.dp*p for x,p in s).astype(np.float32))
    def taille(w,r):                                                # relire plus vite ou plus lentement, sans repliement
        n=int(len(w)/r);A=np.fft.rfft(w);G=np.zeros(n//2+1,A.dtype);k=min(len(A),len(G));G[:k]=A[:k];return(np.fft.irfft(G,n)*n/len(w)).astype(np.float32)
    def un(p):
        np.random.seed(p['graine']);w=np.asarray(T.synthesize(p['texte'],voice_style=style(p['melange']),lang='ar',total_steps=ETAPES,speed=round(p['debit']/p['taille'],4))[0],np.float32).reshape(-1)
        if p['taille']!=1:w=taille(w,p['taille'])
        a=np.abs(w);i=np.flatnonzero(a>a.max()*.02);w=w[max(0,i[0]-int(.08*S)):i[-1]+int(.12*S)];w=w*(.1/np.sqrt((w[np.abs(w)>np.abs(w).max()*.05]**2).mean()));return w*min(1,.95/np.abs(w).max()),S
    return un
def du_lot(lot,dos,J):
    """Les prises de ce lot seulement, avec leurs suppléments, toutes intactes. Une prise étrangère au lot n'est jamais candidate."""
    R=lire(D+'/distribution.json')['roles'];tout={p['fichier']:p for p in prises(lot,R,J['configuration'],{(l['cle'],l['role']) for l in lot})};base=[p['fichier'] for p in prises(lot,R,J['configuration'])]
    abimees=[f for f in base if not intacte(dos,tout[f],J)]+[f for f in tout if f in J['prises'] and f not in base and not intacte(dos,tout[f],J)]
    if abimees:raise Refus(f'{len(abimees)} prises absentes ou abîmées (par exemple {abimees[0]}) : relancer « dire ».')
    G={}
    for f in tout:
        if f in J['prises']:x=J['prises'][f];G.setdefault((x['cle'],x['role']),[]).append(x)
    return G
def noter(x,ph,al):
    from ecoute_auto import ecart,nz
    from sons_attendus import mesure
    m=mesure(x['latin'],ph);l=round(min(1,ecart(nz(x['arabe']),nz(al))),3)
    return dict(phonemes=ph,lettres_entendues=al,lettres=l,**m,note=round(m['sons']+.35*m['voyelles_en_trop']+.5*(m['sons'] if '<unk>' in al else l),3))   # « <unk> » : cette écoute ne connaît pas les mots français, elle ne compte alors pas
def trier(lot,dos,ecoute=None):
    J=ouvrir(dos);G=du_lot(lot,dos,J)
    if ecoute is None:
        from oreilles import MODELES,entendre
        from ecoute_auto import son
        V_=MODELES;ecoute=lambda f:(lambda w:(entendre(w,'phonemes'),entendre(w,'lettres')))(son(f))
    else:V_='essai'
    e=resume(dict(oreilles=V_,regles={f:sha(os.path.join(p,f)) for p,f in((D,'sons_attendus.py'),(D,'oreilles.py'),(V,'ecoute_auto.py'))}));n=0
    for l in G.values():
        for x in l:
            if (x.get('tri') or {}).get('ecoute')==[e,x['sha256']]:continue
            x['tri']=dict(noter(x,*ecoute(os.path.join(dos,x['fichier']))),ecoute=[e,x['sha256']]);n+=1
            if n%50==0:ecrire(os.path.join(dos,'atelier.json'),J)
    ecrire(os.path.join(dos,'atelier.json'),J);f=faibles(G);print(n,'prises notées ;',len(f),'phrases faibles');return f
def faibles(G):
    if any('tri' not in x for l in G.values() for x in l):raise Refus('Des prises ne sont pas encore notées : lancer « trier ».')
    return{q for q,l in G.items() if min(x['tri']['note'] for x in l)>SEUIL}
def juger(lot,dos,juge=None,nom=None):
    """Le juge n'a pas servi au tri. Il écoute la meilleure prise ; s'il ne retrouve pas la phrase, il écoute les suivantes (six au plus, de note proche) et garde la mieux comprise."""
    import re
    from ecoute_auto import ecart,nz
    J=ouvrir(dos);G=du_lot(lot,dos,J);faibles(G)
    if juge is None:juge,nom=oist()
    meme=(('آن روطار','أو روتار'),('ميساج','مساج'),('اللي','لي'),('120','مية و عشرين'),('100','مية'));O=[]
    def simple(t):
        for a,b in meme:t=t.replace(a,b)
        return nz(t)
    for q,l in sorted(G.items()):
        l=sorted(l,key=lambda x:(x['tri']['note'],x['fichier']));b=None
        for x in l[:6]:
            if x['tri']['note']>l[0]['tri']['note']+.16:break
            v=x.get('veto') or {}
            if v.get('juge')!=nom or v.get('sha256')!=x['sha256']:h=juge(os.path.join(dos,x['fichier']));v=x['veto']=dict(juge=nom,sha256=x['sha256'],entendu=h,ecart=round(min(1,ecart(simple(x['arabe']),simple(h))),3))
            k=(v['ecart']*1.5+x['tri']['note'],x['fichier'])
            if b is None or k<b[0]:b=(k,x)
            if v['ecart']<=.07:break
        x=b[1];O.append(dict({k:x[k] for k in('cle','role','arabe','latin','ecriture','texte','a_revoir','graine','debit','taille','melange','empreinte','fichier','sha256','duree_s')},prises=len(l),premiere_au_tri=x is l[0],note=x['tri']['note'],ecart_sons=x['tri']['sons'],voyelles_en_trop=x['tri']['voyelles_en_trop'],entendu=x['veto']['entendu'],ecart_juge=x['veto']['ecart'],a_reecouter=x['veto']['ecart']>.12 or bool(x['a_revoir'])))
        ecrire(os.path.join(dos,'atelier.json'),J)
    M=dict(note='Banc seulement : prises retenues par des écoutes automatiques, pas une validation de l’accent.',configuration=J['configuration'],juge=nom,total_prises=sum(o['prises'] for o in O),essais=O)
    ecrire(os.path.join(dos,'manifeste.json'),M);print(len(O),'phrases,',M['total_prises'],'prises,',sum(not o['premiere_au_tri'] for o in O),'changées par le juge,',sum(o['a_reecouter'] for o in O),'à réécouter');return M
def oist():
    # ct2-transformers-converter --model oist/whisper-large-v3-algerian-code-switched --revision 1325aad1996a2e9125ad2d4002e4314a5cc87b6d --quantization int8 --output_dir <dossier> --copy_files tokenizer.json preprocessor_config.json
    d=os.environ.get('JUGE_OIST')
    if not d or not os.path.isfile(os.path.join(d,'model.bin')):raise Refus('JUGE_OIST doit désigner le modèle OIST converti pour CTranslate2 (commande dans atelier.py). Rien n’est téléchargé à votre place.')
    from ecoute_auto import son
    from faster_whisper import WhisperModel
    m=WhisperModel(d,device='cpu',compute_type='int8',cpu_threads=os.cpu_count())
    return lambda f:' '.join(x.text for x in m.transcribe(son(f),language='ar',beam_size=1,temperature=0,condition_on_previous_text=False)[0]).strip(),dict(depot='oist/whisper-large-v3-algerian-code-switched',revision='1325aad1996a2e9125ad2d4002e4314a5cc87b6d',modele_sha256=sha(os.path.join(d,'model.bin')))
if __name__=='__main__':
    if len(sys.argv)<4 or sys.argv[1] not in('dire','trier','completer','juger'):raise Refus('python atelier.py dire|trier|completer|juger lot.json dossier')
    q,l,d=sys.argv[1:4];l=lire(l)
    if q=='completer':
        J=ouvrir(d,configuration());dire(l,d,faibles(du_lot(l,d,J)))
    else:{'dire':dire,'trier':trier,'juger':juger}[q](l,d)
