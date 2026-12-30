# Tests Python du banc des voix : ni modèle, ni carte, ni réseau, ni paquet à installer. Lancés par tests/voice-engine.test.mjs.
import copy,json,math,os,shutil,sys,tempfile,unittest
VE=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'voice-engine');sys.path[:0]=[os.path.join(VE,'adaptateurs'),os.path.join(VE,'mission'),VE]
import commun as c
AZ='a'*64
def ecris(f,x,mode='wb'):
    with open(f,mode,**({} if 'b' in mode else {'encoding':'utf8'})) as h:h.write(x)
def lu(f,mode='rb'):
    with open(f,mode,**({} if 'b' in mode else {'encoding':'utf8'})) as h:return h.read()
def fusion(o,x):
    o=copy.deepcopy(o)
    for k,v in(x or {}).items():
        if v is None:o.pop(k,None)
        else:o[k]=v
    return o
def autorisation(x=None,g=None):
    a=dict(type='synthetique',accord='synthetique-banc-2026-12-30',usages=['banc'],date='2026-12-30',empreinte_sha256=AZ,origine=dict(moteur='voxcpm2',revision='r1',modele='c'*64,description='a woman',graine=11,texte='صباح الخير',sha256=AZ))
    a['origine']=fusion(a['origine'],g);return fusion(a,x)
class Droits(unittest.TestCase):
    J=c.lire(os.path.join(VE,'cas-droits.json'))
    def test_moteurs(self):
        for x in self.J['moteurs']:
            m=fusion(dict(id='essai',mode='integree',ou='local',droits=dict(code='ok',poids='ok',voix='ok',sortie='ok')),x.get('moteur'))
            self.assertEqual(not c.obstacles(m,x.get('usage','application publique'),payant=x.get('payant',False)),x['ok'],x['nom'])
    def test_autorisations(self):
        for x in self.J['autorisations']:
            d=c.defauts(autorisation(x.get('autorisation'),x.get('origine')),x.get('usage','banc'),x.get('reference',AZ),x.get('pour','habibi-alg'));self.assertEqual(not d,x['ok'],x['nom']+' '+str(d))
    def test_moteurs_reels(self):
        m={x['id']:x for x in c.MOTEURS};b=lambda i,**k:not c.obstacles(m[i],'banc',**k)
        self.assertTrue(b('supertonic-3') and b('voxcpm2') and b('chatterbox-v3') and b('habibi-alg',autorisation=autorisation(),reference=AZ))
        self.assertFalse(b('azure',payant=True) or b('omnivoice') or b('habibi-alg') or b('wah-actuel',autorisation=autorisation(),reference=AZ))
        self.assertTrue(c.obstacles(m['habibi-alg'],autorisation=autorisation(),reference=AZ))
        for x in([],None,'ok',{}):self.assertTrue(c.obstacles(x))

class Banc(unittest.TestCase):
    P=[dict(id='G1',arabe='نروح'),dict(id='G2',arabe='نجي')]
    def setUp(self):self.D=tempfile.mkdtemp();self.n=[];self.demandes(self.P);self.addCleanup(shutil.rmtree,self.D,True)
    def demandes(self,P):c.ecrire(self.D+'/d.json',P)
    def son(self,hz=440):return[.3*math.sin(i*hz/2000) for i in range(8000)],16000
    def go(self,dire=None,reglages=None,voix=None,**k):
        def d(m,v,t):self.n.append((v['voix'],t));return self.son()
        return c.lancer('supertonic-3',lambda L:'modele',dire or d,voix or {'F1':dict(voix='F1')},reglages=reglages or dict(etapes=8),args=[self.D+'/d.json',self.D+'/s'],**k)
    def journal(self):return c.lire(self.D+'/s/supertonic-3.json')
    def test_un_son_complet_et_trace(self):
        self.assertEqual(self.go(texte=lambda p:(p['arabe']+'.',['point ajouté'])),0);r=self.journal()['essais'][0];f=self.D+'/s/'+r['fichier']
        self.assertEqual(r['sha256'],c.sha(f));self.assertEqual((r['envoye'],r['transformations'],r['parametres']),('نروح.',['point ajouté'],{'voix':'F1'}));self.assertAlmostEqual(c.relire(f),.5);self.assertRegex(r['date'],r'^\d{4}-');self.assertEqual(self.go(texte=lambda p:(p['arabe']+'.',['point ajouté'])),0);self.assertEqual(len(self.n),2,'rien n’est refait')
    def test_ecriture_interrompue(self):
        # Le défaut signalé par ChatGPT : une erreur disque après un fichier partiel. Ni fichier, ni succès, ni blocage à la reprise
        vrai=c.wav
        def casse(f,w,sr):
            ecris(f,b'RIFF....','wb');raise OSError('disque plein '+os.path.expanduser('~')+'/secret')
        c.wav=casse
        try:self.assertEqual(self.go(),1)
        finally:c.wav=vrai
        J=self.journal();self.assertTrue(all('erreur' in r and 'fichier' not in r for r in J['essais']));self.assertNotIn(os.path.expanduser('~'),json.dumps(J));self.assertEqual(sorted(os.listdir(self.D+'/s')),['supertonic-3.json'])
        self.assertEqual(self.go(),0);J=self.journal();self.assertEqual(len(J['essais']),2);self.assertTrue(all('erreur' not in r for r in J['essais']))
    def test_arret_entre_le_son_et_le_journal(self):
        vrai=c.ecrire
        def casse(f,o):raise OSError('coupure')
        c.ecrire=casse
        try:self.assertRaises(OSError,self.go)
        finally:c.ecrire=vrai
        self.assertFalse(os.path.exists(self.D+'/s/supertonic-3.json'));self.assertEqual(self.go(),0);self.assertEqual(len(self.journal()['essais']),2)
    def test_fichier_absent_ou_abime(self):
        self.go();s=self.D+'/s/';a,b=[r['fichier'] for r in self.journal()['essais']];os.remove(s+a);ecris(s+b,b'x','ab');self.n.clear();self.assertEqual(self.go(),0)
        self.assertEqual(len(self.n),2);self.assertTrue(os.path.exists(s+b+'.abime1'),'le fichier modifié est mis de côté, pas effacé');self.assertTrue(all(c.sha(s+r['fichier'])==r['sha256'] for r in self.journal()['essais']))
    def test_configuration_differente_refusee(self):
        self.go();avant=lu(self.D+'/s/supertonic-3.json')
        for k in(dict(reglages=dict(etapes=9)),dict(voix={'F1':dict(voix='F2')}),dict(texte=lambda p:(p['arabe']+'!',['x'])),dict(logiciels=['paquet-inexistant'])):self.assertRaises(c.Refus,self.go,**k)
        self.demandes([dict(id='G1',arabe='نقول')]);self.assertRaises(c.Refus,self.go);self.assertEqual(lu(self.D+'/s/supertonic-3.json'),avant)
    def test_autre_revision_refusee(self):
        L=c.MODELES;x=self.D+'/m';os.makedirs(x);ecris(x+'/p',b'poids','wb');M=dict(depot='a/b',revision='r1'*20,licence='MIT',fichiers={'p':dict(sha256=c.sha(x+'/p'),octets=5)});appels=[]
        def chercher(d,revision,allow_patterns):appels.append((d,revision,allow_patterns));return x
        L['essai']=M
        try:
            self.assertEqual(self.go(modeles=['essai'],chercher=chercher),0);self.assertEqual(appels,[('a/b','r1'*20,['p'])]);self.assertEqual(self.journal()['configuration']['modeles']['essai']['revision'],'r1'*20)
            L['essai']=dict(M,revision='r2'*20);self.assertRaises(c.Refus,self.go,modeles=['essai'],chercher=chercher)
            # Un autre fichier sous la même révision annoncée : refusé avant de produire quoi que ce soit
            L['essai']=M;ecris(x+'/p',b'autre','wb');self.D2=self.D;self.D=tempfile.mkdtemp();self.addCleanup(shutil.rmtree,self.D,True);self.demandes(self.P);self.assertRaises(c.Refus,self.go,modeles=['essai'],chercher=chercher);self.assertEqual(os.listdir(self.D+'/s'),[])
            os.environ['MODELE_ESSAI']=x;self.assertRaises(c.Refus,self.go,modeles=['essai'])
        finally:L.pop('essai');os.environ.pop('MODELE_ESSAI',None)
    def test_journaux_illisibles(self):
        os.makedirs(self.D+'/s');f=self.D+'/s/supertonic-3.json'
        for t in('{"moteur":','[]','{"essais":[]}'):
            ecris(f,t,'w');self.assertRaises(c.Refus,self.go);self.assertEqual(lu(f,'r'),t)
    def test_sons_impossibles(self):
        for w in([],[0]*8000,[float('nan')]*8000,[.5]*100,[[.1]*8000,[.1]*8000]):self.assertEqual(self.go(lambda m,v,t:(w,16000)),1);self.assertTrue(all('erreur' in r for r in self.journal()['essais']))
        self.assertEqual(self.go(lambda m,v,t:([[.5,-2]*4000],16000)),0)
    def test_moteurs_refuses(self):
        for m in('azure','omnivoice','habibi-alg','wah-actuel','inconnu'):self.assertRaises(c.Refus,c.lancer,m,None,None,{'x':{}},args=[self.D+'/d.json',self.D+'/s'])
        self.assertRaises(c.Refus,c.lancer,'supertonic-3',None,None,{'F1':{}},args=[self.D+'/d.json',self.D+'/s','F9']);self.assertEqual(os.listdir(self.D+'/s'),[])

class Mission(unittest.TestCase):
    def setUp(self):self.D=tempfile.mkdtemp();self.addCleanup(shutil.rmtree,self.D,True)
    def test_ecart(self):
        from ecoute_auto import juger
        p=dict(arabe='مية و عشرين الكيلو');self.assertEqual(juger(p,'120 الكيلو')['non_mesurable'],'chiffres');self.assertIsNone(juger(p,'message')['ecart']);self.assertEqual(juger(p,'مية وعشرين الكيلو')['ecart'],0)
    def test_choix_de_l_extrait(self):
        import reference_synthetique as r
        T=c.lire(os.path.join(VE,'mission','reference.json'))
        def dire(m,v,t):return[.3*math.sin(i*v['graine']/90) for i in range(6*8000)],8000
        import moteur_voxcpm2 as v
        c.lancer('voxcpm2',lambda L:0,dire,r.VOIX,modeles=[],reglages=v.REGLAGES,texte=v.texte,args=[os.path.join(VE,'mission','reference.json'),self.D]);J=c.lire(self.D+'/voxcpm2.json');J['configuration']['modeles']={'voxcpm2':c.identite('voxcpm2')};c.ecrire(self.D+'/voxcpm2.json',J)
        E={x['fichier']:dict(ecart=.1 if x['voix']=='synth-femme-g12' else .2 if 'femme' in x['voix'] else .9) for x in J['essais']};c.ecrire(self.D+'/ecoute.json',E);self.assertEqual(r.choisir(self.D),0)
        self.assertEqual(sorted(os.listdir(self.D+'/retenues')),['synth-femme.autorisation.json','synth-femme.wav'],'aucune voix quand aucun essai ne dit son texte');a=c.lire(self.D+'/retenues/synth-femme.autorisation.json');self.assertEqual((a['origine']['graine'],a['usages'],a['origine']['texte']),(12,['banc'],v.texte(T[0])[0]))
        import moteur_habibi_alg as h
        R=h.references(self.D+'/retenues');self.assertFalse(c.obstacles(next(x for x in c.MOTEURS if x['id']=='habibi-alg'),'banc',autorisation=R['synth-femme'][0],reference=R['synth-femme'][1]))
        ecris(self.D+'/retenues/synth-femme.wav',b'x','ab');R=h.references(self.D+'/retenues');self.assertRaises(c.Refus,c.lancer,'habibi-alg',None,None,{'synth-femme':{}},args=[os.path.join(VE,'mission','reference.json'),self.D+'/h'],autorisations={k:x[:2] for k,x in R.items()})
        for d in(r.FEMME,r.HOMME,*[x['description'] for x in v.VOIX.values()]):self.assertNotRegex(d,r'(?i)like |famous|celebrity|singer|actor|amina|ismael')
    def test_page_aveugle(self):
        from page_ecoute import page
        P=[dict(id=i,arabe='نروح',latin='nrou7 <b>',francais='je vais',ecouter='le 7') for i in('A','B')];s=self.D+'/s';os.makedirs(s)
        for m in('un','deux'):
            for i in'AB':ecris(f'{s}/{m}_{i}.wav',(m+i).encode(),'wb')
        c.ecrire(s+'/un.json',dict(essais=[dict(voix='x',phrase=i,fichier=f'un_{i}.wav') for i in'AB']));c.ecrire(s+'/deux.json',dict(essais=[dict(voix='y',phrase='A',fichier='deux_A.wav'),dict(voix='y',phrase='B',erreur='x')]))
        self.assertEqual(page(P,s,self.D+'/p',['un/x','deux/y','absent/z']),1,'une phrase sans toutes les voix est écartée');h=lu(self.D+'/p/index.html','r');self.assertNotIn('<b>',h);self.assertEqual(len(os.listdir(self.D+'/p/sons')),2);self.assertFalse(any('un' in f or 'deux' in f for f in os.listdir(self.D+'/p/sons')))
    def deroule(self,echecs=(),carte=True,**k):
        import mission as m
        faits=[];g=(m.installer,m.verifier,m.courir,m.shutil.disk_usage,m.python_convient);m.python_convient=lambda v:True
        m.installer=lambda o,e:(faits.append('env-'+e),(1,'réseau') if 'env-'+e in echecs else (0,'prêt'))[1];m.verifier=lambda o:(0,'RX',dict(choisie=1)) if carte else (1,'carte non vue',None);m.courir=lambda cmd,D,n,d,q=None:(faits.append((n,q)),(1 if n in echecs else 0,''))[1];m.shutil.disk_usage=lambda d:type('x',(),dict(free=99*2**30))
        try:c_=m.main(['lancer','--dossier',self.D+'/m',*k.get('plus',[])])
        finally:m.installer,m.verifier,m.courir,m.shutil.disk_usage,m.python_convient=g
        return c_,faits,c.lire(self.D+'/m/resultats-monstro.json')['etapes']
    def test_mission_complete_puis_pannes(self):
        r,f,E=self.deroule();self.assertEqual(r,0);self.assertIn(('voxcpm2',1),f,'la vraie carte, pas la puce du processeur');self.assertTrue(all(x['etat']=='fait' for x in E.values()))
        self.D=tempfile.mkdtemp();r,f,E=self.deroule(carte=False);self.assertEqual(r,1);self.assertEqual((E['voxcpm2']['etat'],E['habibi']['etat'],E['supertonic']['etat'],E['ecoute']['etat'],E['page']['etat']),('bloque','bloque','fait','fait','fait'),'sans carte, pas de repli silencieux, et le reste continue')
        self.D=tempfile.mkdtemp();r,f,E=self.deroule(echecs=['choix-references']);self.assertEqual((E['habibi']['etat'],E['voxcpm2']['etat']),('bloque','fait'))
    def test_mission_prudente(self):
        import mission as m
        self.assertEqual([v for v in range(9,16) if m.python_convient((3,v,0))],[11,12,13]);self.assertRaises(SystemExit,m.main,['lancer']);self.assertRaises(SystemExit,m.main,['lancer','--dossier',os.path.join(m.RACINE,'sons')])
        os.environ.update(AZURE_CLE='x',MODELE_VOXCPM2='x')
        try:self.assertFalse({'AZURE_CLE','MODELE_VOXCPM2'}&set(m.environnement(self.D,0)))
        finally:del os.environ['AZURE_CLE'],os.environ['MODELE_VOXCPM2']
        t=lu(m.__file__,'r');self.assertNotIn('moteur_chatterbox',t);self.assertNotIn('omnivoice',t.lower())
if __name__=='__main__':unittest.main()
