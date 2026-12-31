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
def vocaliser(ar,lat):
    """Rend (texte à lire, mots laissés tels quels). Un mot non aligné n'est jamais deviné."""
    A=re.findall(r'[^\s،؟!.,?؛]+|[،؟!.,?؛]+',ar.replace('ڨ','g'));I=[i for i,a in enumerate(A) if re.search(r'\w',a)];W=re.findall(r"[\w'’-]+",lat.lower());n,m=len(I),len(W);M={(0,0):(0,None)}
    lu=lambda i,di,j,dj:LEXIQUE.get(' '.join(W[j:j+dj])) or mot(''.join(A[I[q]] for q in range(i,i+di)).replace('ى','ا') if di>1 else A[I[i]],''.join(W[j:j+dj]))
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
    o=list(A);rate=[]
    for (i,j),(i2,j2) in E:
        v=lu(i,i2-i,j,j2-j)
        if v:
            o[I[i]]=v
            for q in range(i+1,i2):o[I[q]]=''
        else:
            for q in range(i,i2):o[I[q]]=nu(A[I[q]])
            rate.append(' '.join(W[j:j2]))
    t=''
    for a in o:
        if a:t+=a if re.match('[،؟!.,?؛]',a) else ' '*bool(t)+a
    # « ma » de la négation se dit d'un seul élan avec le verbe, avec un a bref : matrou7ch
    return re.sub('(^| )مَا (?=\\w)','\\1مَ',t),rate
if __name__=='__main__':print(*vocaliser(sys.argv[1],sys.argv[2]))
