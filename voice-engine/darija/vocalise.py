# Écrire l'arabe de Wah pour qu'un moteur d'arabe standard prononce la darija.
#   python vocalise.py "ما تروحش للسوق!" "Ma trou7ch lel-souk!"
# L'arabe donne les consonnes, l'écriture latine de Wah donne les voyelles qui existent vraiment. Là où le latin n'a pas de voyelle, un soukoun l'interdit.
# Le texte affiché, ses identifiants et ses sons ne changent pas : ceci ne sert qu'à préparer ce que lit le moteur.
import json,os,re,sys
FA,DA,KA,CH,SO='\u064e','\u064f','\u0650','\u0651','\u0652';SIGNES='[\u064b-\u0652\u0670]'
LETTRES={'ب':'b','ت':'t','ث':'t','ج':'dj j','ح':'7 h','خ':'kh','د':'d','ذ':'d','ر':'r','ز':'z','س':'s','ش':'ch','ص':'s','ض':'d','ط':'t','ظ':'d','ع':'3','غ':'gh','ف':'f','ق':'q k','g':'g','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'ou w o u','ي':'i y é','ى':'a i','ا':'a e i','أ':'a','إ':'i a','آ':'a e','ة':'a t','ء':'','ئ':'y','پ':'p'}
LETTRES={k:v.split() for k,v in LETTRES.items()};VOYELLES={'a':FA,'e':FA,'i':KA,'ou':DA,'o':DA,'u':DA,'é':KA}
LEXIQUE=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lexique.json'),encoding='utf8'))['mots']
def nu(t):return re.sub(SIGNES,'',t)
def jetons(m):
    for a in('kh','ch','gh','dj'):m=m.replace(a[0]+a,a+a)           # « kkh » est un kh double
    r=[]
    for t in re.findall('kh|gh|ch|dj|ou|[^\\s\'’-]',m):
        if r and r[-1][0]==t and t not in VOYELLES:r[-1]=(t,2)
        else:r.append((t,1))
    return r
def aligner(ar,lat):
    """Suite de (nature, lettre arabe, jeton latin) : l = lettre lue, m = lettre muette, v = voyelle brève non écrite. None si les deux écritures ne correspondent pas."""
    A=[c for c in ar if c in LETTRES];T=jetons(lat);n,m=len(A),len(T);C={(0,0):0};B={}
    def pose(c,k,d,q):
        if c<C.get(k,1e9):C[k]=c;B[k]=(d,q)
    for i in range(n+1):
        for j in range(m+1):
            c=C.get((i,j))
            if c is None:continue
            if j<m and T[j][0] in VOYELLES:pose(c+(.1 if T[j][0]=='e' else .4),(i,j+1),(i,j),'v')
            if i<n:
                if j<m and T[j][0] in LETTRES[A[i]]:pose(c,(i+1,j+1),(i,j),'l')
                pose(c+(.6 if A[i] in 'اىآأإةهءئ' else 1 if A[i]=='ل' else 3),(i+1,j),(i,j),'m')
    if C.get((n,m),9)>=3:return None
    S=[];p=(n,m)
    while p!=(0,0):q,k=B[p];S.append((k,A[q[0]] if k!='v' else None,T[q[1]] if k!='m' else None));p=q
    return S[::-1]
def mot(ar,lat):
    S=aligner(nu(ar),lat)
    if S is None:return None
    double=[]                                                       # un redoublement écrit dans l'arabe de Wah est toujours gardé
    for c in ar:
        if c in LETTRES:double.append(0)
        elif c==CH and double:double[-1]=1
    o=[];rang=-1;article=nu(ar)[:2] in('ال','لل')
    for x,(k,a,t) in enumerate(S):
        if k=='v':
            # « lel- » garde sa voyelle libre : avec un a écrit, le juge entendait « la-l-souk »
            if o and o[-1][0] not in 'اىآأإ' and not(nu(ar)[:2]=='لل' and t[0]=='e' and len(o)==1):o[-1][1]+=VOYELLES[t[0]]
            continue
        rang+=1;s=CH if double[rang] or k=='l' and t[1]==2 and (a not in 'اوي' or t[0] in 'wy') else ''
        if a=='ة' and o and o[-1][0] not in 'اىآأإ' and FA not in o[-1][1]:o[-1][1]+=FA
        o.append([a,s]);suite=S[x+1] if x+1<len(S) else None
        if k=='l' and t[0] not in VOYELLES and suite and suite[0]=='l':
            if suite[2][0] not in VOYELLES:
                if not s and not(article and rang<2):o[-1][1]=SO    # sur l'article, le soukoun abîme la lettre suivante
            elif suite[1] in 'اىوي':o[-1][1]+={'ا':FA,'ى':FA,'و':DA,'ي':KA}[suite[1]]
    return ''.join(a+b for a,b in o)
# « ma » est tantôt la négation, tantôt l'eau, tantôt « avant que ». On ne le colle au mot suivant que si la phrase prouve la négation.
CONJONCTION=set('qbel bla kima ki kol koul gedd melli'.split());ANNONCE=set('mazal hadi wallah wellah 3omri 3omrek 3omrah 3omrou 3omrha'.split());RENFORT=set('walou 7atta 7ta 7edd 7ed'.split())
def role_ma(W,clause,j):
    """negation, autre (l'eau, « avant que ») ou doute, pour le mot latin « ma » au rang j"""
    if j+1>=len(W) or clause[j+1]!=clause[j]:return 'autre'
    avant=W[j-1] if j and clause[j-1]==clause[j] else ''
    if avant in CONJONCTION:return 'autre'
    if W[j+1].endswith('ch') and len(W[j+1])>3 or avant in ANNONCE or any(w in RENFORT for w,c in zip(W[j+1:],clause[j+1:]) if c==clause[j]):return 'negation'
    return 'doute'
def vocaliser(ar,lat):
    """Rend (texte à lire, mots à revoir). Un mot non aligné, une exception dont l'arabe ne correspond pas ou un « ma » ambigu n'est jamais deviné : il est laissé tel quel et signalé."""
    lat=lat.lower();A=re.findall(r'[^\s،؟!.,?؛]+|[،؟!.,?؛]+',ar.replace('ڨ','g'));I=[i for i,a in enumerate(A) if re.search(r'\w',a)]
    X=list(re.finditer(r"[\w'’-]+",lat));W=[x[0] for x in X];clause=[len(re.findall('[,;:.!?،]',lat[:x.start()])) for x in X];n,m=len(I),len(W);M={(0,0):(0,None)}
    def lu(i,di,j,dj):
        mots=[nu(A[I[q]]) for q in range(i,i+di)];x=LEXIQUE.get(' '.join(W[j:j+dj]))
        if x:return x['lu'] if ' '.join(mots) in [nu(a.replace('ڨ','g')) for a in x['arabe']] else None
        return mot(''.join(A[I[q]] for q in range(i,i+di)).replace('ى','ا') if di>1 else A[I[i]],''.join(W[j:j+dj]))
    for i in range(n+1):
        for j in range(m+1):
            if (i,j) not in M:continue
            for di,dj in((1,1),(1,2),(2,1),(1,3),(2,2),(3,1)):
                if i+di>n or j+dj>m:continue
                k=M[i,j][0]+(0 if lu(i,di,j,dj) else 5)+(di+dj-2)*.3
                if k<M.get((i+di,j+dj),(9e9,))[0]:M[i+di,j+dj]=(k,(i,j))
    if (n,m) not in M:return nu(ar.replace('ڨ','g')),W
    p=(n,m);E=[]
    while p!=(0,0):q=M[p][1];E.append((q,p));p=q
    o=list(A);revoir=[];colle=set()
    for (i,j),(i2,j2) in E[::-1]:
        v=lu(i,i2-i,j,j2-j)
        if v:
            o[I[i]]=v
            for q in range(i+1,i2):o[I[q]]=''
            if W[j:j2]==['ma'] and nu(v)=='ما':
                r=role_ma(W,clause,j)
                if r=='negation':o[I[i]]='مَ';colle.add(I[i])       # d'un seul élan avec le verbe, a bref : matrou7ch
                elif r=='doute':revoir.append('ma ?')
        else:
            for q in range(i,i2):o[I[q]]=nu(A[I[q]])
            revoir.append(' '.join(W[j:j2]))
    t='';accroche=False
    for k,a in enumerate(o):
        if not a:continue
        t+=a if accroche or re.match('[،؟!.,?؛]',a) else ' '*bool(t)+a;accroche=k in colle
    return t,revoir
def audit(P):
    """Couverture sur de vraies phrases [[latin, arabe]] : ce qui est vocalisé, laissé tel quel, et pourquoi."""
    o=dict(phrases=0,entieres=0,traductions_ecartees=0,a_revoir={},consonnes_changees=[]);lettres=lambda t:re.sub(r'[^\w]','',nu(t)).replace('ڨ','g').replace('ى','ا')
    for lat,ar in P:
        if re.search(r'…|/|\s:|\(|=|→',lat):continue
        t,r=vocaliser(ar,lat)
        if sum(len(x.split()) for x in r)>.6*len(lat.split()) and len(lat.split())>1:o['traductions_ecartees']+=1;continue   # du français à côté de l'arabe, pas la même phrase écrite deux fois
        o['phrases']+=1;o['entieres']+=not r
        for x in r:o['a_revoir'].setdefault(x,[]).append(lat)
        if not any(x['lu'] in t for x in LEXIQUE.values()):
            a,b=(lettres(x).replace('ما','م') for x in(t,ar))                                      # « ma » abrégé devant le verbe
            if a!=b:o['consonnes_changees'].append([lat,ar,t])
    return o
if __name__=='__main__':
    if sys.argv[1:]==['--audit']:json.dump(audit(json.load(sys.stdin)),sys.stdout,ensure_ascii=False,indent=1)
    else:print(*vocaliser(sys.argv[1],sys.argv[2]))
