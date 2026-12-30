# Supertonic 3 (Supertone) : dix voix intégrées, processeur seul, aucune voix imitée.
#   pip install supertonic==1.3.1
import os,sys
from commun import lancer,sans_voyelles
def charger(d):
    from supertonic import TTS
    return TTS(model='supertonic-3',model_dir=d['supertonic-3'],auto_download=False,intra_op_num_threads=os.cpu_count())
def dire(m,v,t):
    w,_=m.synthesize(t,voice_style=m.get_voice_style(voice_name=v['voix']),lang='ar',total_steps=8,speed=1.0);return w,m.sample_rate
# ڨ est inconnu de ce moteur, et گ donne « d » ou rien du tout. Un g latin au milieu de l'arabe est bien prononcé (mesuré sur quatre phrases)
def texte(p):return sans_voyelles(p['arabe'].replace('ڨ','g')),['voyelles brèves retirées','ڨ écrit g']
if __name__=='__main__':sys.exit(lancer('supertonic-3',charger,dire,{v:dict(voix=v) for v in('F1','F2','F3','F4','F5','M1','M2','M3','M4','M5')},modeles=['supertonic-3'],reglages=dict(etapes=8,vitesse=1.0),texte=texte,logiciels=['supertonic','onnxruntime']))
