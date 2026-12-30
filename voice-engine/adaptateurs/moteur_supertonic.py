# Supertonic 3 (Supertone) : dix voix intégrées, processeur seul, aucune voix imitée.
#   pip install supertonic==1.3.1
import os
from commun import lancer,sans_voyelles
def charger():
    from supertonic import TTS
    return TTS(model='supertonic-3',intra_op_num_threads=os.cpu_count())
def dire(m,v,t):
    w,_=m.synthesize(t,voice_style=m.get_voice_style(voice_name=v),lang='ar',total_steps=8,speed=1.0);return w,m.sample_rate
# ڨ est inconnu de ce moteur, et گ donne « d » ou rien du tout. Un g latin au milieu de l'arabe est bien prononcé (mesuré sur quatre phrases)
lancer('supertonic-3',charger,dire,{v:v for v in('F1','F2','F3','F4','F5','M1','M2','M3','M4','M5')},revision='3cadd1ee6394adea1bd021217a0e650ede09a323',reglages=dict(etapes=8,vitesse=1.0),texte=lambda p:sans_voyelles(p['arabe'].replace('ڨ','g')))
