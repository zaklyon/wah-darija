# Témoin : les sons actuels de Wah pour les phrases du banc, à comparer à l'aveugle avec les nouvelles voix.
#   python temoin.py demandes.json dossier-voix-de-Wah dossier-du-témoin
# Usage interne, sur ce PC. Les droits de ce timbre ne sont pas établis : rien n'est généré, rien n'est modifié, rien ne va dans le dépôt ni dans une PR.
import base64,glob,os,sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'adaptateurs'))
from commun import ecrire,lire,sha
def temoin(P,V,D):
    veut={p['audio_wah']:p['id'] for p in P if p.get('audio_wah')};os.makedirs(D,exist_ok=True);E=[]
    for f in sorted(glob.glob(os.path.join(V,'*.json'))):
        L=lire(f)
        for x in L if isinstance(L,list) else []:
            if isinstance(x,dict) and x.get('id') in veut:
                i=veut.pop(x['id']);n=f'wah-actuel_{i}.mp3';p=os.path.join(D,n)
                with open(p,'wb') as h:h.write(base64.b64decode(x['a']))
                E.append(dict(voix='wah-actuel',phrase=i,fichier=n,sha256=sha(p)))
    ecrire(os.path.join(D,'temoin.json'),dict(format=2,moteur='temoin',usage='interne',essais=E));return len(E),sorted(veut.values())
if __name__=='__main__':
    n,m=temoin(lire(sys.argv[1]),sys.argv[2],sys.argv[3]);print(n,'sons actuels'+(' ; absents : '+', '.join(m) if m else ''));sys.exit(0 if n else 1)
