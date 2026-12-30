# Azure Speech : Amina et Ismael. Par défaut, ne fait que compter les caractères et estimer le prix. N'envoie rien.
#   python adaptateurs/moteur_azure.py demandes.json
# Pour générer vraiment : ACCORD_DEPENSE=oui, AZURE_CLE et AZURE_REGION dans l'environnement (jamais dans le dépôt), sur une ressource S0.
# Les conditions de Microsoft n'accordent l'usage des sons qu'aux clients de l'offre payante : F0 ne suffit pas pour les diffuser.
import json,os,sys
P=json.load(open(sys.argv[1],encoding='utf8'));n=sum(len(p['arabe']) for p in P);PRIX=15
print(f'{len(P)} phrases, {n} caractères, soit environ {n*PRIX/1e6:.4f} $ par voix à {PRIX} $ le million.')
if os.environ.get('ACCORD_DEPENSE')!='oui':sys.exit(0)
import re,urllib.request,urllib.error
from xml.sax.saxutils import escape
D=sys.argv[2];K,Z=os.environ['AZURE_CLE'],os.environ['AZURE_REGION'];os.makedirs(D,exist_ok=True);E=[]
if not re.fullmatch('[a-z0-9]+',Z):sys.exit('Région invalide.')
for v in('ar-DZ-AminaNeural','ar-DZ-IsmaelNeural'):
    for p in P:
        f=f'azure_{v}_{p["id"]}.mp3';r=dict(voix=v,phrase=p['id'],fichier=f)
        if not os.path.exists(f'{D}/{f}'):
            x=f"<speak version='1.0' xml:lang='ar-DZ'><voice name='{v}'>{escape(p['arabe'])}</voice></speak>"
            q=urllib.request.Request(f'https://{Z}.tts.speech.microsoft.com/cognitiveservices/v1',x.encode(),{'Ocp-Apim-Subscription-Key':K,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-96kbitrate-mono-mp3','User-Agent':'wah-voice-engine'})
            try:open(f'{D}/{f}','wb').write(urllib.request.urlopen(q,timeout=30).read())
            except urllib.error.HTTPError as h:r=dict(voix=v,phrase=p['id'],erreur=f'HTTP {h.code}')
        E.append(r)
json.dump(dict(moteur='azure',essais=E),open(f'{D}/azure.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
