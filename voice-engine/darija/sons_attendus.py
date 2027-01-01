# De l'écriture latine de Wah aux sons attendus, puis distance avec les sons entendus. Sert à trier des prises et à repérer un son à réécouter, jamais à juger un accent.
import re
FR={'lycée':'l i s i','taxi':'t a k s i','rendez-vous':'ʁ ɔ d i v u','médecin':'m i t s a','le':'l','message':'m i s a ʒ','en':'ɔ','retard':'ʁ o t a ʁ','patron':'p a t ʁ o','allo':'a l o','kilo':'k i l u'}
D=[('kh','x'),('gh','ɣ'),('ch','ʃ'),('dj','ʒ'),('ou','u'),('3','ʕ'),('7','ħ'),('9','q'),('j','ʒ'),('y','j'),('g','ɡ'),('é','i'),('è','ə'),('e','ə'),('ay','a j')]
V=set('aiuoɔəeɛɐɑæɪʊøœyʌɜɒᵻɨɯ')
def sons(latin):
    out=[]
    for m in re.findall(r"[\w'\-]+",latin.lower()):
        parts=[m] if m in FR else m.split('-')
        for p in parts:
            if p in FR:out+=FR[p].split();continue
            i=0;prev=None
            while i<len(p):
                for a,b in D:
                    if p.startswith(a,i):s=b;n=len(a);break
                else:s=p[i];n=1
                i+=n
                if s in("'",'-') :continue
                if s=='j' and (i>=len(p)) and out and out[-1] not in V:s='i'
                if s==prev and s not in V:continue
                out.append(s);prev=s
    # doublons entre mots (el-lycée → el lycée)
    o=[]
    for s in out:
        if o and o[-1]==s:continue
        o.append(s)
    return o
N={'χ':'x','ʁ':'ɣ','ɹ':'r','ɾ':'r','ʀ':'r','r̝̊':'r','ɚ':'ər','ɡʰ':'ɡ','ʔ':'','ŋ':'n','ɲ':'n','ʎ':'l','ɫ':'l','v':'v','θ':'t','ð':'d','tʃ':'ʃ','dʒ':'ʒ','ts':'t','ç':'x','ʝ':'j','β':'b','ʋ':'w','q':'q','c':'k','ɟ':'ɡ','ʐ':'ʒ','ʂ':'ʃ','ɕ':'ʃ','ʑ':'ʒ','ɬ':'l','ɸ':'f','ɖ':'d','ʈ':'t','S':'ʃ','N':'n','X':'x'}
def entendus(ph):
    o=[];longues=0
    for t in ph.split():
        t=re.sub(r'[0-9.\^"\[ʲʰˤ̝̞̪̩̃̊̈ᵝ]','',t);L='ː' in t;t=t.replace('ː','')
        for k in sorted(N,key=len,reverse=True):
            if t==k:t=N[k];break
        for c in t:
            if o and o[-1]==c:continue
            o.append(c)
            if c in V and L:longues+=1
    return o,longues
G={**{c:'A' for c in 'aɐɑæʌɛɜ'},**{c:'I' for c in 'iɪeyᵻɨø'},**{c:'U' for c in 'uoɔʊɒɯœ'},'ə':'E'}
def cout(a,b):
    if a==b:return 0
    if a in V and b in V:
        x,y=G.get(a,'A'),G.get(b,'A')
        return 0 if x==y else .2 if 'E' in(x,y) else .6
    if (a in V)!=(b in V):
        return .3 if {a,b} in({'j','i'},{'w','u'},{'j','e'},{'w','o'},{'ʕ','a'}) else 1.4
    P={frozenset('ħh'):.2,frozenset('xh'):.5,frozenset('ħx'):.5,frozenset('xk'):.5,frozenset('xq'):.5,frozenset('ɣr'):.2,frozenset('ɣɡ'):.4,frozenset('qk'):.4,frozenset('qɡ'):.7,frozenset('kɡ'):.7,frozenset('ʕh'):.4,frozenset('ʃs'):.5,frozenset('ʒʃ'):.4,frozenset('ʒz'):.5,frozenset('zs'):.4,frozenset('td'):.4,frozenset('pb'):.1,frozenset('mn'):.4,frozenset('ʕr'):.6,frozenset('vw'):.3,frozenset('vf'):.4}
    return P.get(frozenset((a,b)),1)
def ote(a):return .1 if a=='ə' else .35 if a=='ʕ' else .3 if a in('j','w') else .8 if a in V else 1       # attendu, pas entendu
def ajoute(b):return .15 if b=='ə' else .5 if b in V else .4 if b in('h','ʕ','j','w') else .9                # entendu, pas attendu
def ecart(A,B):
    n,m=len(A),len(B);T=[[0]*(m+1) for _ in range(n+1)]
    for i in range(1,n+1):T[i][0]=T[i-1][0]+ote(A[i-1])
    for j in range(1,m+1):T[0][j]=T[0][j-1]+ajoute(B[j-1])
    for i in range(1,n+1):
        for j in range(1,m+1):T[i][j]=min(T[i-1][j]+ote(A[i-1]),T[i][j-1]+ajoute(B[j-1]),T[i-1][j-1]+cout(A[i-1],B[j-1]))
    return T[n][m]/max(1,sum(1 for a in A if a!='ə'))
def mesure(latin,ph):
    A=sons(latin);B,L=entendus(ph);va=sum(a in V for a in A);pl=sum(a in V and a!='ə' for a in A);vb=sum(b in V for b in B)
    return dict(sons=round(ecart(A,B),3),voyelles_en_trop=round(max(0,vb-va)/max(1,va),3),longues=round(L/max(1,vb),3))
