# Tests Python du banc des voix : ni modèle, ni carte, ni réseau, ni paquet à installer. Lancés par tests/voice-engine.test.mjs.
import copy,io,json,math,os,shutil,sys,tempfile,unittest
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

class Carte(unittest.TestCase):
    # Un faux PyTorch : la puce du processeur d'abord, la vraie carte ensuite, comme sur le PC de Zakaria
    IGPU,RX='AMD Radeon(TM) Graphics','AMD Radeon RX 9070 XT'
    def torch(self,noms,panne=None,faux=False):
        T=self;self.choisie=[]
        class Dev:
            def __init__(d,i):d.type,d.index='cuda',i
        class X:
            def __init__(x,i):x.device=Dev(i)
            def reshape(x,*a):return x
            T_=None
            def __matmul__(x,y):return x
            def sum(x):return x
            def __float__(x):return 1. if faux else float(c.CALCUL)
        X.T=property(lambda x:x)
        class Cuda:
            is_available=staticmethod(lambda:bool(noms));device_count=staticmethod(lambda:len(noms));get_device_name=staticmethod(lambda i:noms[i]);set_device=staticmethod(lambda i:T.choisie.append(i));max_memory_allocated=staticmethod(lambda i=0:2**30)
        class Torch:
            __version__='2.15.0';cuda=Cuda;float32=0;version=type('v',(),dict(hip='7'))
            @staticmethod
            def arange(n,dtype=None,device=None):
                if panne:raise RuntimeError(panne)
                return X(int(device.split(':')[1]))
        return Torch
    def avec(self,mode,t,carte=None):
        g={k:os.environ.pop(k,None) for k in('WAH_APPAREIL','WAH_CARTE')}
        if mode:os.environ['WAH_APPAREIL']=mode
        if carte:os.environ['WAH_CARTE']=carte
        try:return c.appareil(t)
        finally:
            for k,v in g.items():
                os.environ.pop(k,None)
                if v is not None:os.environ[k]=v
    def test_choix_de_la_carte(self):
        a=self.avec('carte',self.torch([self.IGPU,self.RX]));self.assertEqual((a['type'],a['nom'],a['index'],c.cible(a)),('carte',self.RX,1,'cuda:1'));self.assertEqual(self.choisie,[1])
        self.assertEqual(self.avec('processeur',self.torch([self.RX]))['type'],'processeur')
        for mode,t in((None,self.torch([self.RX])),('auto',self.torch([self.RX])),('carte',self.torch([])),('carte',self.torch([self.IGPU])),('carte',self.torch([self.IGPU,self.RX],panne='HIP error')),('carte',self.torch([self.RX],faux=True))):
            with self.assertRaises(c.Refus):self.avec(mode,t)
    def modele(self,*ou):return[type('M',(),dict(parameters=lambda s:[type('P',(),dict(device=d)) for d in ou]))()]
    def test_poids_au_bon_endroit(self):
        a=dict(type='carte',index=1);self.assertEqual(c.controler(self.modele('cuda:1','cuda:1'),a),'cuda:1');self.assertEqual(c.controler(self.modele('cpu'),dict(type='processeur')),'cpu')
        for ou in(('cpu',),('cuda:0',),('cuda:1','cpu'),()):self.assertRaises(c.Refus,c.controler,self.modele(*ou),a)
    def lance(self,choisir,ou,D):
        c.ecrire(D+'/d.json',Banc.P);self.vu=[]
        def charger(L,a):self.vu.append(a);return'm'
        def dire(m,v,t):self.vu.append(t);return[.3*math.sin(i/5) for i in range(8000)],16000
        return c.lancer('voxcpm2',charger,dire,{'mere':dict(graine=7)},args=[D+'/d.json',D+'/s'],modules=lambda m:self.modele(ou),choisir=choisir)
    def test_aucun_son_sur_le_mauvais_appareil(self):
        D=tempfile.mkdtemp();self.addCleanup(shutil.rmtree,D,True);sys.modules.setdefault('torch',self.torch([self.RX]))
        def absente():raise c.Refus('Carte non vue')
        self.assertRaises(c.Refus,self.lance,absente,'cuda:1',D);self.assertEqual((self.vu,os.listdir(D+'/s')),([],[]),'refus avant de charger quoi que ce soit')
        rx=lambda:dict(type='carte',nom=self.RX,index=1);self.assertRaises(c.Refus,self.lance,rx,'cpu',D);self.assertEqual((len(self.vu),os.listdir(D+'/s')),(1,[]),'chargé au mauvais endroit : aucun son')
        self.assertEqual(self.lance(rx,'cuda:1',D),0);J=c.lire(D+'/s/voxcpm2.json');self.assertEqual((J['appareil']['nom'],J['appareil']['poids']),(self.RX,'cuda:1'))
        # Reprendre sur un autre appareil mélangerait deux essais
        self.assertRaises(c.Refus,self.lance,lambda:dict(type='processeur',nom='x',index=None),'cpu',D)
    def test_aucun_choix_cache(self):
        for f in('moteur_voxcpm2.py','moteur_habibi_alg.py','moteur_chatterbox.py'):
            t=lu(os.path.join(VE,'adaptateurs',f),'r');self.assertNotIn('is_available',t,f);self.assertIn('modules=modules',t,f);self.assertIn('cible(a)',t,f)
        self.assertIn('modules=v.modules',lu(os.path.join(VE,'mission','reference_synthetique.py'),'r'))
    def test_meme_identite_qu_en_javascript(self):self.assertEqual(c.identite('supertonic-3')['empreinte'],'784aaebbd70408a959bf143deab9fe80b16ff5b03b76d7c4a008334ead51311b')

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
    def test_recalcul_sans_fausse_empreinte(self):
        from ecoute_auto import recalculer
        P={'A':dict(arabe='نروح')};s=self.D;E={}
        for f in'abcd':ecris(f'{s}/{f}.wav',f.encode());E[f+'.wav']='A'
        h=lambda f:c.sha(f'{s}/{f}.wav');O={'a.wav':dict(entendu='نروح',ecart=1,sha256=h('a')),'b.wav':dict(entendu='نروح',sha256=h('b')),'c.wav':dict(entendu='نروح'),'d.wav':dict(entendu='نروح',sha256=h('d')),'z.wav':dict(entendu='x',sha256=AZ)}
        ecris(s+'/b.wav',b'autre son');os.remove(s+'/d.wav');avant=O['a.wav']['sha256'];self.assertEqual(recalculer(P,s,E,O),(1,4));self.assertEqual(list(O),['a.wav']);self.assertEqual((O['a.wav']['ecart'],O['a.wav']['sha256']),(0,avant))
    def sons(self,D,m,v,ids,modifie=()):
        os.makedirs(D,exist_ok=True);E=[]
        for i in ids:
            f=f'{m}_{i}.wav';c.wav(f'{D}/{f}',[.2*math.sin(k/7) for k in range(4000)]+[ord(m[0])/999],8000);E.append(dict(voix=v,phrase=i,fichier=f,sha256=c.sha(f'{D}/{f}')))
            if i in modifie:ecris(f'{D}/{f}',b'x','ab')
        c.ecrire(f'{D}/{m}.json',dict(essais=E))
    def test_page_aveugle(self):
        from page_ecoute import page
        P=[dict(id=i,arabe='نروح',latin='nrou7 <b>',francais='je vais',ecouter='le 7') for i in'ABCDE'];s=self.D+'/sons';S=self.D+'/page';self.sons(s,'un','x','ABCDE');self.sons(s,'deux','y','ABCD');self.sons(s,'trois','z','AB');self.sons(s,'quatre','w','ABCDE',modifie='CD');self.sons(self.D+'/temoin','temoin','wah-actuel','ABCDE')
        o=page(P,s,S,['un/x','deux/y','trois/z','quatre/w','cinq/v','temoin/wah-actuel']);self.assertEqual((o['attendues'],o['presentes'],o['phrases'],o['phrases_ecartees']),(6,3,4,['E']));R={m['voix']:m['raison'] for m in o['manquantes']};self.assertEqual(R['cinq/v'],'aucun son');self.assertEqual(R['trois/z'],'2 sons sur 5');self.assertIn('2 absents ou modifiés',R['quatre/w'])
        h=lu(S+'/index.html','r');self.assertNotIn('<b>',h);self.assertIn('Wah aujourd’hui (témoin interne)',h);self.assertIn('trois/z : 2 sons sur 5',h);F=os.listdir(S+'/sons');self.assertEqual(len(F),12);self.assertFalse(any(m in f for f in F for m in('un','deux','temoin')))
        # Une seule voix ne se compare à rien : pas de page, et surtout pas l'ancienne
        o=page(P,s,S,['un/x','cinq/v']);self.assertEqual((o['presentes'],o['phrases']),(1,0));self.assertFalse(os.path.exists(S+'/index.html'));self.assertEqual(os.listdir(S+'/sons'),[])
    def test_temoin(self):
        import base64
        from temoin import temoin
        V=self.D+'/voix';os.makedirs(V);c.ecrire(V+'/0.json',[dict(id='v1',a=base64.b64encode(b'son un').decode()),dict(id='v9',a='')]);c.ecrire(V+'/x.json',{});avant=lu(V+'/0.json');n,m=temoin([dict(id='A',audio_wah='v1'),dict(id='B',audio_wah='v2'),dict(id='C')],V,self.D+'/t');self.assertEqual((n,m),(1,['B']));J=c.lire(self.D+'/t/temoin.json');self.assertEqual((J['usage'],J['essais'][0]['phrase']),('interne','A'));self.assertEqual(lu(self.D+'/t/'+J['essais'][0]['fichier']),b'son un');self.assertEqual(lu(V+'/0.json'),avant,'les sons d’origine ne bougent pas')
    def deroule(self,echecs=(),carte=True,appareil='carte',**k):
        import mission as m
        faits=self.faits=[];g=(m.installer,m.verifier,m.courir,m.shutil.disk_usage,m.python_convient);m.python_convient=lambda v:True;D=self.D+'/m'
        def courir(cmd,o,n,d):
            faits.append((n,cmd));code=echecs.get(n,0) if isinstance(echecs,dict) else 1 if n in echecs else 0
            if n in('voxcpm2','habibi') and not code:
                f=os.path.join(D,'sons');os.makedirs(f,exist_ok=True);i='voxcpm2' if n=='voxcpm2' else 'habibi-alg';c.ecrire(f'{f}/{i}.json',dict(machine={},appareil=dict(type=appareil,nom='RX 9070 XT',poids='cuda:1' if appareil=='carte' else 'cpu'),configuration={},essais=[]))
            if n=='page' and code<2:
                os.makedirs(D+'/page',exist_ok=True);ecris(D+'/page/index.html','x','w');c.ecrire(D+'/ecoute-etat.json',dict(attendues=9,presentes=9-code,phrases=30,manquantes=[dict(voix='habibi-alg/synth-homme',raison='aucun son')]*code))
            return code,''
        m.installer=lambda o,e:(faits.append(('env-'+e,None)),(1,'réseau') if 'env-'+e in echecs else (0,'prêt'))[1];m.verifier=lambda o:(0,'RX',dict(type='carte',nom='RX 9070 XT')) if carte else (1,'carte non vue',None);m.courir=courir;m.shutil.disk_usage=lambda d:type('x',(),dict(free=99*2**30))
        try:c_=m.main(['lancer','--dossier',D,*k.get('plus',[])])
        finally:m.installer,m.verifier,m.courir,m.shutil.disk_usage,m.python_convient=g
        self.R=c.lire(D+'/resultats-monstro.json');return c_,faits,self.R['etapes']
    def test_mission_complete_puis_pannes(self):
        r,f,E=self.deroule();self.assertEqual(r,0);self.assertTrue(all(x['etat']=='fait' for x in E.values()));self.assertEqual(self.R['appareils_effectifs'],{'voxcpm2':'carte RX 9070 XT cuda:1','habibi-alg':'carte RX 9070 XT cuda:1'});self.assertEqual((self.R['ecoute']['presentes'],self.R['appareils_inattendus']),(9,[]))
        self.D=tempfile.mkdtemp();r,f,E=self.deroule(carte=False);self.assertEqual(r,1);self.assertEqual((E['voxcpm2']['etat'],E['habibi']['etat'],E['supertonic']['etat'],E['ecoute']['etat'],E['page']['etat']),('bloque','bloque','fait','fait','fait'),'sans carte, pas de repli silencieux, et le reste continue')
        self.D=tempfile.mkdtemp();r,f,E=self.deroule(echecs=['choix-references']);self.assertEqual((E['habibi']['etat'],E['voxcpm2']['etat']),('bloque','fait'))
    def test_rapport_dit_l_appareil_reel(self):
        # Le prétest a vu la RX, mais un moteur a tourné sur le processeur : le rapport le dit et la mission échoue
        r,f,E=self.deroule(appareil='processeur');self.assertEqual(r,1);self.assertEqual(self.R['pretest']['nom'],'RX 9070 XT');self.assertEqual(self.R['appareils_inattendus'],['voxcpm2','habibi-alg'])
    def test_page_incomplete_ou_perimee(self):
        r,f,E=self.deroule(echecs={'page':1});self.assertEqual((r,E['page']['etat'],self.R['ecoute']['presentes'],self.R['ecoute']['manquantes'][0]['voix']),(1,'partiel',8,'habibi-alg/synth-homme'));p=self.D+'/m/page/index.html';self.assertTrue(os.path.exists(p))
        # Page impossible, puis étape bloquée : l'ancienne page a disparu et le rapport n'en parle plus
        r,f,E=self.deroule(echecs={'page':2});self.assertEqual((r,E['page']['etat'],self.R['ecoute'],os.path.exists(p)),(1,'erreur',None,False));self.deroule();r,f,E=self.deroule(echecs={'supertonic':2});self.assertEqual((E['page']['etat'],self.R['ecoute'],os.path.exists(p)),('bloque',None,False))
    def test_temoin_sur_demande(self):
        r,f,E=self.deroule();self.assertNotIn('temoin',E);os.makedirs(self.D+'/voix');r,f,E=self.deroule(plus=['--voix-actuelle',self.D+'/voix']);self.assertEqual(E['temoin']['etat'],'fait');self.assertEqual(dict(f)['page'][-1],'temoin/wah-actuel');self.assertEqual(self.R['etapes']['page']['etat'],'fait')
    def test_mission_prudente(self):
        import mission as m
        self.assertEqual([v for v in range(9,16) if m.python_convient((3,v,0))],[11,12,13]);self.assertRaises(SystemExit,m.main,['lancer']);self.assertRaises(SystemExit,m.main,['lancer','--dossier',os.path.join(m.RACINE,'sons')])
        os.environ.update(AZURE_CLE='x',MODELE_VOXCPM2='x')
        e=lambda p:m.environnement(self.D,type('o',(),dict(processeur=p)))
        try:self.assertFalse({'AZURE_CLE','MODELE_VOXCPM2'}&set(e(False)));self.assertEqual((e(False)['WAH_APPAREIL'],e(True)['WAH_APPAREIL']),('carte','processeur'))
        finally:del os.environ['AZURE_CLE'],os.environ['MODELE_VOXCPM2']
        t=lu(m.__file__,'r');self.assertNotIn('moteur_chatterbox',t);self.assertNotIn('omnivoice',t.lower())
class Darija(unittest.TestCase):
    # L'écriture préparée pour le moteur : les voyelles viennent du latin de Wah, les consonnes de l'arabe
    P=c.lire(os.path.join(VE,'phrases.json'))
    @classmethod
    def setUpClass(k):
        sys.path.insert(0,os.path.join(VE,'darija'));import vocalise as v;k.v=v
    def test_formes_courtes(self):
        f=lambda a,l:self.v.vocaliser(a,l)[0]
        # Un soukoun là où la darija n'a pas de voyelle, et « ma » d'un seul élan avec le verbe
        self.assertEqual(f('ما تخافش','Ma tkhafch'),'مَتْخَافْش');self.assertEqual(f('ختي','Khti'),'خْتِي');self.assertEqual(f('ما على باليش','Ma 3labalich'),'مَعْلَابَالِيش')
        self.assertEqual(f('ڨول لها!','Goul lha!'),'gُول لْهَا!');self.assertEqual(f('كول الحوت!','Koul el-7out!'),'كُول الحُوت!')                 # g et k restent distincts ; pas de soukoun sur l'article
        self.assertEqual(f('عطيني شويّة ما','3tini chwiya ma')[-3:],'مَا')                                                                     # « ma », l'eau, n'est pas une négation
    def test_trente_phrases(self):
        for p in self.P:
            t,r=self.v.vocaliser(p['arabe'],p['latin']);self.assertEqual(r,[],p['id'])
            if not any(k in p['latin'].lower().split() or ' ' in k and k in p['latin'].lower() for k in self.v.LEXIQUE):
                n=lambda x:self.v.nu(x).replace(' ','').replace('ڨ','g').replace('ى','ا');self.assertEqual(n(t),n(__import__('re').sub('(^| )ما ','\\1م',p['arabe'])),p['id'])      # aucune consonne changée
    def test_doute_jamais_devine(self):
        t,r=self.v.vocaliser('كتاب كبير','loto kbir');self.assertEqual((r,t.split()[0]),(['loto'],'كتاب'))
        for a,l in(('',''),('ما',''),('','ma'),('abc','3'),('ككك','zz zz zz')):self.v.vocaliser(a,l)
    def test_distribution(self):
        R=c.lire(os.path.join(VE,'darija','distribution.json'))['roles'];V=c.lire(os.path.join(VE,'voix.json'));V=V if isinstance(V,list) else V['voix'];self.assertEqual(sorted(R),sorted(v['id'] for v in V))
        for i,r in R.items():
            self.assertAlmostEqual(sum(r['melange'].values()),1,msg=i);self.assertTrue(all(x[0] in 'FM' and x[1:] in '12345' for x in r['melange']),i);self.assertTrue(.85<=r['taille']<=1.15 and .8<=r['debit']<=1.2,i)
        self.assertEqual(len({json.dumps([r['melange'],r['taille']],sort_keys=True) for r in R.values()}),18)
    def test_sons_attendus(self):
        import sons_attendus as s
        self.assertEqual(s.sons('Ma trou7ch'),list('matruħʃ'));court=s.mesure('Ma 3labalich','m ʕ l a b a l i ʃ');long=s.mesure('Ma 3labalich','m aː ʕ a l a b i l iː ʃ i')
        self.assertLess(court['sons'],long['sons']);self.assertLess(court['voyelles_en_trop'],long['voyelles_en_trop'])
    def test_exceptions_liees_a_leur_arabe(self):
        # Revue de ChatGPT du 1er janvier : une exception du lexique ne s'applique jamais à un autre mot arabe
        for l in self.v.LEXIQUE:
            t,r=self.v.vocaliser('كتاب',l);self.assertEqual((t,bool(r)),('كتاب',True),l)
        for l,x in self.v.LEXIQUE.items():
            for a in x['arabe']:self.assertEqual(self.v.vocaliser(a,l),(x['lu'],[]),l)
    def test_ma_negation_ou_pas(self):
        f=self.v.vocaliser
        for a,l in(('عطيني ما بارد','3tini ma bared'),('ما بارد','Ma bared')):t,r=f(a,l);self.assertIn('مَا بَارَد',t);self.assertEqual(r,['ma ?'])                                # de l'eau : jamais collé, et signalé
        for a,l in(('كليت قبل ما نخرج','Klit qbel ma nekhrej'),('بلا ما نعيّط','bla ma n3ayyet'),('عطيني ما، بزّاف','3tini ma, bezzaf')):t,r=f(a,l);self.assertIn('مَا',t);self.assertEqual(r,[])   # « avant que », l'eau : pas la négation
        for a,l,m in(('ما شفت والو','Ma cheft walou','مَشَفْت'),('شحال هادي ما شفتك! وين كنت؟','Ch7al hadi ma cheftek! Win kount?','مَشَفْتَك'),('ما جا حتى واحد','Ma dja 7atta wa7ed','مَجَا'),('ما على باليش، ما ڨالو لي والو','Ma 3labalich, ma galou li walou','مَgَالُو')):t,r=f(a,l);self.assertIn(m,t);self.assertEqual(r,[])
        self.assertNotIn('مَبَارَد',f('ما بارد، والو','ma bared, walou')[0])                                                                                                                       # « walou » dans une autre partie de la phrase ne prouve rien
class Atelier(unittest.TestCase):
    A=dict(cle='N2',role='cours',arabe='ما تروحش!',latin='Ma trou7ch!');B=dict(cle='N2',role='cours',arabe='كول الحوت!',latin='Koul el-7out!')
    def setUp(self):
        sys.path.insert(0,os.path.join(VE,'darija'));import atelier as a;self.a=a;self.d=tempfile.mkdtemp();self.n=0;self.lus=[]
    def tearDown(self):shutil.rmtree(self.d,ignore_errors=True)
    def moteur(self,p):self.n+=1;self.lus.append(p['texte']);h=int(p['empreinte'][:6],16)%300+200;return [math.sin(i/44100*h*6.283)*.4 for i in range(22050)],44100
    def fait(self,lot,**k):
        sys.stdout,o=io.StringIO(),sys.stdout
        try:return self.a.dire(lot,self.d,moteur=self.moteur,**k)
        finally:sys.stdout=o
    def muet(self,f,*x,**k):
        sys.stdout,o=io.StringIO(),sys.stdout
        try:return f(*x,**k)
        finally:sys.stdout=o
    oreille=staticmethod(lambda f:('m a t r u ħ ʃ','ما تروحش'))
    def test_meme_cle_autre_phrase(self):
        # Reproduction de ChatGPT : même identifiant, autre texte, même dossier. Les noms diffèrent et l'ancienne prise n'est jamais attribuée à la nouvelle phrase
        self.fait([self.A]);a=set(os.listdir(self.d));self.fait([self.B]);self.assertEqual(self.n,20);self.assertEqual(len(a&set(os.listdir(self.d))),11)
        J=self.a.ouvrir(self.d);G=self.a.du_lot([self.B],self.d,J);self.assertEqual({x['latin'] for l in G.values() for x in l},{self.B['latin']});self.assertEqual([len(l) for l in G.values()],[10])
    def test_reprise(self):
        self.fait([self.A]);self.fait([self.A]);self.assertEqual(self.n,10)
        f=sorted(x for x in os.listdir(self.d) if x.endswith('.wav'))
        with open(os.path.join(self.d,f[0]),'ab') as x:x.write(b'zz')                      # abîmé
        os.remove(os.path.join(self.d,f[1]))                                               # disparu
        shutil.copy(os.path.join(self.d,f[3]),os.path.join(self.d,f[2]))                   # remplacé par un autre son
        with self.assertRaises(c.Refus):self.a.du_lot([self.A],self.d,self.a.ouvrir(self.d))
        self.fait([self.A]);self.assertEqual(self.n,13);self.muet(self.a.trier,[self.A],self.d,ecoute=self.oreille)
    def test_configuration_changee_refusee(self):
        self.fait([self.A]);F=os.path.join(self.d,'atelier.json');avant=open(F,encoding='utf8').read()
        for k,x in(('etapes',16),('regles',{}),('logiciels',{}),('modele',{})):
            J=json.loads(avant);J['configuration'][k]=x
            with open(F,'w',encoding='utf8') as h:json.dump(J,h)
            with self.assertRaises(c.Refus,msg=k):self.fait([self.A])
            self.assertEqual(json.load(open(F,encoding='utf8')),J)                         # rien n'est écrasé
        for t in('{','[]','{"prises":{}}'):
            with open(F,'w',encoding='utf8') as h:h.write(t)
            with self.assertRaises(c.Refus):self.fait([self.A])
        self.assertEqual(self.n,10)
        e=tempfile.mkdtemp();open(os.path.join(e,'vacances.txt'),'w').close()
        with self.assertRaises(c.Refus):self.a.dire([self.A],e,moteur=self.moteur)
        shutil.rmtree(e)
    def test_lot_invalide(self):
        for l in([self.A,self.B],[dict(self.A,role='inconnu')],[dict(self.A,arabe=' ')],[dict(self.A,latin='')]):
            with self.assertRaises(c.Refus):self.fait(l)
    def test_tri_supplements_veto_manifeste(self):
        lot=[self.A,dict(self.B,cle='K1')];self.fait(lot)
        with self.assertRaises(c.Refus):self.muet(self.a.juger,lot,self.d,juge=lambda f:'',nom='j')                                                 # pas encore trié
        bon={'N2':('m a t r u ħ ʃ','ما تروحش'),'K1':('b b b b','بببب')};cle=lambda f:os.path.basename(f).split('_')[0];self.assertEqual(self.muet(self.a.trier,lot,self.d,ecoute=lambda f:bon[cle(f)]),{('K1','cours')})
        self.fait(lot,suite={('K1','cours')});self.assertEqual(self.n,36);self.muet(self.a.trier,lot,self.d,ecoute=lambda f:bon[cle(f)])
        G=self.a.du_lot(lot,self.d,self.a.ouvrir(self.d));tete=min(G['N2','cours'],key=lambda x:(x['tri']['note'],x['fichier']))['fichier'];vu=[]
        def juge(f):vu.append(os.path.basename(f));return 'كلام آخر' if os.path.basename(f)==tete else 'ما تروحش' if cle(f)=='N2' else 'كول الحوت'
        M=self.muet(self.a.juger,lot,self.d,juge=juge,nom='essai');E={e['cle']:e for e in M['essais']}
        self.assertEqual((M['total_prises'],E['N2']['prises'],E['K1']['prises']),(36,10,26));self.assertNotEqual(E['N2']['fichier'],tete);self.assertFalse(E['N2']['premiere_au_tri']);self.assertEqual((E['N2']['ecart_juge'],E['N2']['a_reecouter']),(0,False))
        for e in M['essais']:self.assertEqual(c.sha(os.path.join(self.d,e['fichier'])),e['sha256'])
        n=len(vu);self.muet(self.a.juger,lot,self.d,juge=juge,nom='essai');self.assertEqual(len(vu),n);self.assertEqual(c.lire(os.path.join(self.d,'manifeste.json')),M)     # rejouer ne change rien
if __name__=='__main__':unittest.main()
