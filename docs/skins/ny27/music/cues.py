from lib import *
def sw(txt): return txt
def rooftop():
    c=Cue(80,64,loop=True,tail=5,seed=11,hall=Hall(2.8)); A=chords(CHA); B=chords(CHB)
    pad(c,A,0,.28,center=60,g=.5,swell=(.75,1,.8)); pad(c,B,32,.38,center=62,g=.55,swell=(.75,1,.85))
    arp(c,A,0,'hp',pat=(0,2,1,3,2,4,3,2),step=.5,base=50,v=.42,g=.5,span=5); arp(c,B,32,'hp',pat=(0,2,1,3,2,4,3,5),step=.5,base=50,v=.5,g=.52,span=6)
    c.mel(I('fl'),0,THA,.6,g=.62); c.mel(I('ce'),16,THA.split(' | D')[0] and 'A4:1 D5:1.5 E5:.5 F#5:1 | A5:1.5 G5:.5 F#5:1 D5:1 | F5:1 Bb5:1 G5:1 C6:1 | A5:4',.4,tr=12,g=.3)
    c.mel(I('vn'),32,THB,.55,tr=0,g=.62,swell=(.8,1,.9)); c.mel(I('hn'),32,THB,.35,tr=-12,g=.34,cp=2); c.mel(I('cl'),48,'B4:2 D5:2 | F#4:2 A4:2 | G4:2 E4:2 | A4:4',.4,g=.35)
    pad(c,B,32,.35,parts=('oo','oo'),center=60,g=.2,cello=False,bass=None)
    for b in(0,31.9): chimes(c,b,.1)
    for b in(12,28,44,60): c.mel(I('gl'),b+.5,'A5:.5 D6:.5 F#6:.5 A6:.5' if b!=28 else 'D6:.5 F#6:.5 A6:.5 D7:.5',.4,g=.13)
    timp(c,32,38,.35,.4); swellc(c,32,.12,2.5); c.done('rooftop',-18)
def stall():
    c=Cue(138,96,loop=True,tail=2.5,seed=5,hall=Hall(1.0,.5)); s=lambda b:(int(b)+(.64 if abs(b%1-.5)<.01 else b%1))
    def line(ins,b0,txt,v,tr=0,**k):
        b=0
        for w in txt.split():
            if w=='|': continue
            n,d=w.split(':'); ac=d.endswith('!'); d=float(d.rstrip('!'))
            if n!='r':
                for q in n.split('+'): c.note(I(ins),b0+s(b),max(.3,(s(b+d)-s(b))*.92),midi(q)+tr,min(1,v+(.2 if ac else 0)),**k)
            b+=d
    a='r:.5 A4:.5 D5:.5! E5:.5 F5:1 E5:.5 D5:.5 | C#5:.5 D5:.5 E5:1! A4:2 | r:.5 A4:.5 C#5:.5! D5:.5 E5:1 D5:.5 C#5:.5 | D5:.5 F5:.5 A5:1! D5:1 r:1'
    b_='Bb5:1! A5:.5 G5:.5 F5:1 D5:1 | G5:1! F5:.5 E5:.5 D5:2 | C#5:.5 E5:.5 G5:.5 Bb5:.5 A5:1! G5:1 | F5:.5 E5:.5 D5:1! D5:1 r:1'
    br='A4:1.5! C5:.5 F5:2 | E5:.5 F5:.5 E5:.5 D5:.5 C5:2 | A4:1.5! C5:.5 F5:1 A5:1 | G5:.5 F5:.5 E5:.5 D5:.5 C#5:1! A4:1'
    ha='Dm:4 A7:4 A7:4 Dm:4'; hb='Gm:4 Eo:4 A7:4 Dm:4'; hr='F:4 C7:4 F:4 A7:4'; H=chords(' '.join([ha,hb,ha,hb,hr,hb]))
    for (t,d,r,pcs,ba) in H:
        rt=low(r,33); fi=low((r+(6 if (r+6)%12 in pcs else 7))%12,31)
        for i in range(int(d)):
            if i%2==0: c.note(I('cbpz'),t+i,.9,rt if i%4==0 else fi,.7,g=.95); c.note(I('tust'),t+i,.4,rt if i%4==0 else fi,.35,g=.4)
            else:
                for j,m in enumerate(sorted(near(p,64) for p in pcs[:3])): c.note(I('vapz' if j<2 else 'vnpz'),t+i,.3,m,.55,g=.5)
                c.note(I('vcpz'),t+i,.3,near(pcs[-1],54),.5,g=.4)
    line('clst',0,a,.55,g=.62);line('cl',0,a,.5,g=.42);line('cl',16,b_,.6,g=.66);line('clst',16,b_,.5,g=.35)
    line('cl',32,a,.55,g=.5);line('xy',32,a,.5,tr=12,g=.22);line('flst',32,a,.6,tr=12,g=.42);line('bnst',32,a,.6,tr=-12,g=.5)
    line('cl',48,b_,.6,g=.55);line('sv',48,b_,.6,g=.5);line('bnst',48,b_,.6,tr=-12,g=.45)
    line('tpm',64,br,.7,g=.62);line('bnst',64,'r:1 A3:.5 C4:.5 F3:1 C3:1 | r:1 G3:.5 Bb3:.5 C4:1 E3:1 | r:1 A3:.5 C4:.5 F3:1 A3:1 | C#4:1 E3:1 A3:1! r:1',.6,g=.55)
    for i in range(4): line('clst',64+i*4+2,'r:.5 C6:.5 A5:.5 F5:.5' if i%2==0 else 'r:.5 Bb5:.5 G5:.5 E5:.5',.45,g=.35)
    line('sv',80,b_,.7,tr=0,g=.55);line('cl',80,b_,.65,g=.5);line('xy',80,b_,.5,tr=12,g=.2);line('tpm',80,b_,.55,g=.4);line('tbst',80,'G3:1 r:1 D3:1 r:1 | E3:1 r:1 Bb2:1 r:1 | A2:1! r:1 E3:1 r:1 | D3:1! A2:1 D3:1! r:1',.6,g=.5)
    for i in range(96):
        c.hit(VP+f'varWood/tambourine_Down.wav' if i%2 else P+f'Snare2-taps_v1_rr1_Sum.wav',i,.10 if i%2 else .05,.2,.35)
        if i%4==3: c.hit(VP+f'varWood/wood_click_f{"2" if i%8==7 else ""}.wav',s(i+.5),.16,.25,-.4)
        if i%16==15: c.hit(VP+'varWood/wood_click_f.wav',i,.2,.25,-.4); c.hit(VP+'varMetal/various/cowbell_mf_1.wav',s(i+.5),.12,.25,.3)
    for b in(32,64,80): c.hit(P+'cymbal-crashshort_Sum.wav' if os.path.exists(V+P+'cymbal-crashshort_Sum.wav') else VP+'varMetal/Cymbals/clash/crash_hit_mp_loose.wav',b,.14,.3,.2)
    c.done('stall',-17)
def dun(c,b,m,v=1.,g=1.,cr=None): # low brass, basses and drums on one note
    for k,q in(('tb',0),('tb',7),('hn',12),('tu',-12)): 
        x=m+q; 
        c.note(I(k),b,cr or 1,x if x>=(29 if k=='tu' else 34) else x+12,v,g=.62*g,cp=2,sp=.1)
    c.note(I('cb'),b,cr or 1,low(m%12,28),v,g=.8*g); c.note(I('vc'),b,cr or 1,low(m%12,36),v,g=.8*g); c.note(I('tbst'),b,.5,m if m>=34 else m+12,v,g=.6*g); timp(c,b,low(m%12,40),v,.8*g); boom(c,b,.5*g)
def midnight(): # ten seconds, one tick each; the clock strikes exactly at 10.000
    c=Cue(60,10+40,tail=6,seed=21,tmap=[(0,60),(10,60),(10.0001,112),(50,112)],hall=Hall(2.8))
    for i in range(10):
        x=i/9; c.hit(VP+'varWood/wood_click_f.wav',i,.3,.5,-.2); c.hit(VP+'varWood/claves_mp.wav',i+.5,.06+.05*x,.5,.3); timp(c,i,38,.3+.6*x,.75)
        if i>=5: timp(c,i+.5,38,.3+.5*x,.5)
        if i>=7: tom(c,i+.25,.5,.35);tom(c,i+.75,.6,.4)
    for i,(m,d) in enumerate([('D4+A4',3),('Eb4+Bb4',2),('E4+B4',2),('F4+C5',1),('G4+D5',1),('A4+E5',1)]):
        b=[0,3,5,7,8,9][i]
        for q in m.split('+'): c.note(I('vatr'),b,d,midi(q),.25+.11*i,g=.7); c.note(I('vntr'),b,d,midi(q)+12 if midi(q)+12<=86 else midi(q),.22+.12*i,g=.6)
    c.note(I('cb'),0,10,38,.5,g=.9,swell=(.3,.6,1.1)); c.note(I('vctr'),0,10,38,.5,g=.8,swell=(.25,.5,1.2)); c.note(I('hn'),6,4,57,.7,g=.5,cp=3,swell=(.1,.5,1.3)); c.note(I('tb'),7,3,50,.8,g=.5,cp=2,swell=(.1,.4,1.3))
    snroll(c,7,3,.05,1.,.45); swellc(c,10,.5,3.); riser(c,5,10,80,700,.16)
    b=10; crash(c,b,.75); boom(c,b,1.); gong(c,b,.35); bd(c,b,1,.8)
    cs=chords('D:4 Bm:4 G:4 A:4 D/F#:4 G:4 Bb:2 C:2 D:8'); mel='A4:1 D5:1.5 E5:.5 F#5:1 | E5:1.5 D5:.5 B4:2 | G4:1 B4:1 D5:1 G5:1 | F#5:1 E5:3 | A4:1 D5:1.5 E5:.5 F#5:1 | A5:1.5 G5:.5 F#5:1 D5:1 | F5:1 Bb5:1 G5:1 C6:1 | D6:8'
    tutti(c,b,mel,cs,.92,.95); pad(c,cs,b,.7,parts=('ch','ch'),center=62,g=.3,cello=False,bass=None)
    ost(c,'vasp',b,28,(0,7),.25,.5,.35,(1,.7),root=50); c.mel(I('tb'),b,'D3:2 A3:2 | B2:2 F#3:2 | G2:2 D3:2 | A2:2 E3:2 | F#2:2 D3:2 | G2:2 B2:2 | Bb2:2 C3:2 | D3:4',.8,g=.5,cp=2)
    for k in range(8):
        t=b+k*4; timp(c,t,[38,47,43,45,42,43,46,38][k],.9,.8); timp(c,t+2,[38,47,43,45,42,43,48,38][k],.7,.6); bd(c,t,.8,.6)
        if k<7:
            for j,(o,v) in enumerate(((2,.5),(2.5,.4),(3,.6),(3.25,.45),(3.5,.5),(3.75,.6))): sn(c,t+o,v,.34)
        if k in(4,7): crash(c,t,.5)
    c.mel(I('tpst'),b+30,'D5:.5 D5:.25 D5:.25 F#5:.5 A5:.5',.9,g=.5,cp=2); c.mel(I('tpst'),b+32,'D5:.5! A4:.25 A4:.25 D5:.5! A4:.25 A4:.25 D5:.5 F#5:.5 A5:1.5!',.95,g=.55,cp=2,sp=.1); 
    troll(c,b+32,4,38,.4,1.); swellc(c,b+36,.35,2.); dun(c,b+36,38,1,.9,cr=3); crash(c,b+36,.7); c.note(I('vn'),b+36,3,86,.9,g=.6); c.mel(I('tpv'),b+36,'F#5+A5+D5:3',.95,g=.45,cp=1); gliss(c,b+36,1.5,62,98,[2,6,9],.7,.5)
    c.done('midnight',-13.5,1.05)
def lantern(): # one lantern pours in: light runs up, a warm chord, a small call
    c=Cue(92,14,tail=5,seed=31,hall=Hall(3.)); gliss(c,0,2.2,50,98,D_,.55,.6); chimes(c,.4,.16,'windchimes_asc1'); pad(c,chords('G:2 A:2 D:7'),.5,.42,center=62,g=.55,swell=(.4,.9,1)); pad(c,chords('G:2 A:2 D:7'),.5,.4,parts=('oo','oo'),center=62,g=.24,cello=False,bass=None)
    c.mel(I('hn'),2.5,'A3:1 D4:1 F#4:1.5 E4:.5 D4:3',.45,g=.55,cp=2); c.mel(I('ce'),4.5,'A5:.5 D6:.5 F#6:.5 A6:.5 D7:2',.5,g=.34); c.mel(I('gl'),4.5,'A5:.5 D6:.5 F#6:.5 A6:.5 D7:2',.4,g=.12); swellc(c,4.5,.16,2.2); timp(c,4.5,38,.5,.6); c.done('lantern',-17)
def liftoff(): # engines at 0, away at 3.8 seconds, then the sky opens
    v=120; c=Cue(v,30,tail=6,seed=41,hall=Hall(2.8)); H=7.6
    troll(c,0,H,38,.15,1.,.8); riser(c,0,H,50,900,.3); c.note(I('cb'),0,H,38,.6,g=.9,swell=(.3,.7,1.2)); ost(c,'vcsp',0,H,(0,0,12,0,0,10,0,12),.5,.6,.6,(1,.6,.8,.6),root=38); ost(c,'vasp',2,H-2,(0,3,7,3),.25,.6,.5,(1,.6,.8,.6),root=62); ost(c,'vnsp',4,H-4,(0,3,7,12),.25,.75,.5,(1,.7,.8,.8),root=74)
    for i,(b,m) in enumerate(((0,34),(2,36),(4,38),(6,40))): dun(c,b,m,.62+.1*i,.6,cr=1.6)
    snroll(c,3,H-3,.1,1.,.42); swellc(c,H,.5,3.); c.mel(I('tpst'),6,'A4:.5 A4:.25 A4:.25 A4:.5',.9,g=.5,cp=2)
    boom(c,H,1.2);gong(c,H,.45);crash(c,H,.45)
    cs=chords('Dm:4 Bb:4 F:4 C:2 D:4'); mel='D4:1.5 A3:.5 D4:1 F4:1 | F4:2 Bb4:2 | A4:1.5 G4:.5 F4:1 C5:1 | E5:2 D5:4'
    c.mel(I('hn'),H,mel,.95,g=.95,cp=4,sp=.14); c.mel(I('tb'),H,mel,.9,tr=-12,g=.7,cp=2,sp=.1); c.mel(I('vc'),H,mel,.9,tr=-12,g=.7); c.mel(I('va'),H,mel,.85,g=.6)
    pad(c,cs,H,.8,parts=('tb','tb','hn'),center=50,g=.42,lo=43,hi=64,cello=False,bass='tu'); pad(c,cs,H,.8,parts=('ch','ch'),center=58,g=.42,cello=False,bass=None); pad(c,cs,H,.75,center=60,g=.5); ostc(c,'vcsp',cs,H,(0,0,12,0,0,7,0,12),.25,36,.75,.45,(1,.55,.7,.6))
    for k in range(4): timp(c,H+4*k,[38,46,48,38][k],.9,.8); bd(c,H+4*k,.8,.7); sn(c,H+4*k+3,.6);sn(c,H+4*k+3.5,.7)
    boom(c,H+14,1.); troll(c,H+14,4,38,1.,.2,.8); c.done('liftoff',-13.5,1.05)
def star(): # one low, warm breath under the new star
    c=Cue(66,9,tail=5,seed=51,hall=Hall(3.6)); cs=chords('Bb:3 F:2 D:4'); pad(c,cs,0,.36,center=57,g=.6,swell=(.5,1,.7)); pad(c,cs,0,.36,parts=('oo','oo'),center=57,g=.34,cello=False,bass=None,swell=(.4,1,.6)); c.mel(I('hn'),1,'F3:1 Bb3:1 | C4:1.5 A3:.5 | A3:1 D4:3',.5,g=.75,cp=2); c.mel(I('hp'),5,'D2:.5 A2:.5 D3:.5 F#3:.5 A3:2',.4,g=.4); bd(c,5,.3,.4); c.done('star',-18.5)
def sevenstars(): # the seventh night: the lines join (2.5 s), then the symbol fills the sky
    c=Cue(72,24,tail=6,seed=52,hall=Hall(3.4)); 
    c.mel(I('ce'),0,'D6:.5 F6:.5 A6:.5 C7:.5 Bb6:.5 D7:.5',.5,g=.4); gliss(c,.5,2.5,50,93,[2,5,7,9,0,10],.5,.45); c.note(I('vctr'),0,3,38,.4,g=.7,swell=(.2,.6,1.3)); c.note(I('vntr'),0,3,74,.3,g=.5,swell=(.2,.6,1.3)); swellc(c,3,.42,2.6); troll(c,1,2,38,.1,.9,.6)
    cs=chords('Dm:4 Bb:4 Gm:2 C:2 Dm:2 Bb:1 C:1 D:5'); b=3; crash(c,b,.55); boom(c,b,1.); gong(c,b,.45)
    pad(c,cs,b,.72,parts=('ch','ch'),center=60,g=.5,cello=False,bass=None,swell=(.9,1,.95)); pad(c,cs,b,.7,g=.6,center=62); pad(c,cs,b,.75,parts=('tb','tb','hn'),center=53,g=.42,lo=45,hi=66,cello=False,bass='tu',cp=1)
    c.mel(I('hn'),b,'D4:1.5 F4:.5 A4:2 | Bb4:1.5 A4:.5 F4:2 | G4:1 Bb4:1 C5:1 E5:1 | F5:2 D5:1 E5:1 | F#5:5',.85,g=.75,cp=3,sp=.15); c.mel(I('vn'),b+8,'G5:1 Bb5:1 C6:1 E5:1 | F5:2 F5:1 G5:1 | A5:5',.8,g=.7)
    for k,m in enumerate((38,46,43,38)): timp(c,b+4*k,m,.8,.8); taiko(c,b+4*k,.9); taiko(c,b+4*k+3,.5); taiko(c,b+4*k+3.5,.65)
    crash(c,b+16,.6); timp(c,b+16,38,1,.9); boom(c,b+16,.8); chimes(c,b+16,.2,'windchimes_slowAsc1'); c.done('sevenstars',-14.5,1.1)
def log(): # looking back: a piano alone, then a cello, then the strings
    c=Cue(66,72,loop=True,tail=6,seed=61,hall=Hall(2.6)); cs=chords('D:4 F#m:4 Bm:4 G:4 D/F#:4 G:4 Em7:2 A:2 D:4 | G:4 D/F#:4 Em7:4 Bm:4 G:4 Gm:4 D/A:2 Asus:2 A:4'.replace('D/A:2 Asus:2 A:4','D:2 Asus:2 A:4')); 
    A=cs[:9]; B=[x for x in cs[9:]]
    arp(c,cs,0,'pn',pat=(0,2,1,2),step=.5,base=50,v=.24,g=.5,span=3)
    for (t,d,r,pcs,ba) in cs: c.note(I('pn'),t,d,low(ba,38),.3,g=.7)
    tun='A4:1 D5:1.5 E5:.5 F#5:1 | E5:1 C#5:1 A4:2 | B4:1 D5:1.5 C#5:.5 F#5:1 | D5:1 B4:3 | A4:1 D5:1.5 E5:.5 F#5:1 | A5:1.5 G5:.5 F#5:1 D5:1 | E5:1 G5:1 E5:1 C#5:1 | D5:4'
    c.mel(I('pn'),0,tun,.5,g=1.05,hum=.012); 
    t2='B4:3 A4:.5 G4:.5 | A4:2 F#4:2 | G4:1 B4:1 E5:2 | D5:3 C#5:1 | B4:1.5 C5:.5 D5:2 | Bb4:2 D5:1 G4:1 | F#4:1 A4:1 D5:1 G4:1 | A4:4'
    c.mel(I('vc'),32,t2,.6,tr=0,g=.95,swell=(.8,1,.9)); c.mel(I('pn'),32,t2.replace('B4:3','B4:3'),.3,tr=12,g=.4)
    pad(c,cs[4:9],0,.22,center=60,g=.42,swell=(.6,1,.7),bg=.4); pad(c,B,0,.3,center=62,g=.45,swell=(.7,1,.8),bg=.4)
    c.mel(I('pn'),64,'r:1 A5:1 D6:1 E6:1 | F#6:1.5 E6:.5 C#6:2',.32,g=.6); pad(c,chords('D:4 A:4'),64,.2,center=62,g=.35,cello=True); arp(c,chords('D:4 A:4'),64,'pn',pat=(0,2,1,2),step=.5,base=50,v=.2,g=.45,span=3); c.done('log',-19)
def news(): # the update log: a bright, quick bulletin. Plucked strings and harp keep walking, a small tune hops over the top, the horns open the middle
    c=Cue(116,96,loop=True,tail=4,seed=128,hall=Hall(1.8,.8)); A=chords('G:4 Em7:4 C:4 D:4 G:4 Bm:4 C:2 D:2 G:4'); B=chords('Eb:4 Bb:4 C:4 G/B:4 Am7:4 G/B:4 C:4 D:4')
    a='D5:.5 G5:.5 B5:1! A5:.5 G5:1.5 | r:.5 E5:.5 G5:1! F#5:.5 E5:1.5 | r:.5 C5:.5 E5:.5 G5:.5 C6:1! B5:.5 G5:.5 | A5:2.5 r:1.5'; z='D5:.5 G5:.5 B5:1! D6:.5 B5:1.5 | r:.5 F#5:.5 A5:1! B5:.5 F#5:1.5 | G5:.5 A5:.5 G5:.5 E5:.5 F#5:1! D5:1 | G5:2 r:2'
    b='G5:3 F5:.5 Eb5:.5 | D5:2 F5:2 | E5:3 G5:1 | D5:4 | C5:1.5 D5:.5 E5:2 | D5:1.5 E5:.5 G5:2 | E5:1 G5:1 C6:2 | B5:1 A5:3'
    def walk(H,b0,v): # bass on one and three, plucked answers in between
        for (t,d,r,pcs,ba) in H:
            for i in range(int(d)):
                if i%2==0: c.note(I('cbpz'),b0+t+i,.9,low(ba if i%4==0 else (r+7)%12,31),v,g=.85)
                for q in((.5,) if i%2==0 else (0,.5)):
                    for j,m in enumerate(sorted(near(p,65) for p in pcs[:3])): c.note(I('vapz' if j<2 else 'vnpz'),b0+t+i+q,.25,m,v*(.8 if q else .95),g=.34)
    walk(A,0,.5)
    walk(B,32,.45); walk(A,64,.58)
    c.mel(I('fl'),0,a,.55,g=.6); c.mel(I('fl'),16,z,.6,g=.6); c.mel(I('clst'),16,z,.4,tr=-12,g=.34)
    c.mel(I('vn'),32,b,.6,g=.62,swell=(.8,1,.9)); c.mel(I('hn'),32,b,.45,tr=-12,g=.4,cp=2); pad(c,B,32,.3,center=60,g=.38,swell=(.7,1,.8),bg=.4)
    arp(c,B,32,'hp',pat=(0,2,1,3,2,4,3,5),step=.5,base=50,v=.45,g=.42,span=6)
    c.mel(I('fl'),64,a,.65,g=.55); c.mel(I('vnsp'),64,a,.6,g=.4); c.mel(I('fl'),80,z,.65,g=.55); c.mel(I('sv'),80,z,.5,g=.32); c.mel(I('gl'),64,a,.35,tr=12,g=.09)
    pad(c,A,64,.28,center=62,g=.34,swell=(.7,1,.8),bg=.35); c.mel(I('hn'),64,'r:4 | r:2 B3:1 D4:1 | E4:3 r:1 | F#4:2 A4:2 | G4:4 | F#4:3 D4:1 | E4:2 D4:2 | G4:3 r:1',.45,g=.42,cp=2)
    for b0 in(12,28,76): c.mel(I('hp'),b0+2,'D5:.25 G5:.25 A5:.25 B5:.25 D6:.5',.5,g=.4); c.mel(I('gl'),b0+3,'D6:.5 G6:.5',.35,g=.1)
    for i in range(96):
        k=1. if i>=64 else .55 if i<32 else .7
        if i%2: c.hit(VP+'varWood/tambourine_Down.wav',i,.05*k,.25,.35)
        if i%4==3 and not 32<=i<62: c.hit(VP+'varWood/wood_click_mp.wav',i+.5,.09*k,.3,-.35)
        if i>=62: sn(c,i,.16 if i%2==0 else .26,.2)
    snroll(c,62,2,.05,.4,.22); swellc(c,32,.12,2.2); swellc(c,64,.16,2.2); timp(c,32,39,.4,.35); timp(c,64,43,.5,.4); chimes(c,31.5,.07); c.done('news',-18)
def transmission(): # a bad radio line, something wakes up, then dun... dun... DUUUN
    c=Cue(60,23,tail=8,seed=71,hall=Hall(3.4)); g=c.g; n=int(6.5*SR); q=np.arange(n)/SR; z=sosfilt(butter(2,[260,2400],'band',fs=SR,output='sos'),g.standard_normal((n,2)),axis=0); gate=np.interp(q,np.linspace(0,6.5,120),np.clip(g.normal(.35,.35,120),.03,1)); c.put((z/np.abs(z).max()*(gate*np.interp(q,[0,.2,1.5,5,6.5],[0,1,.5,.35,0]))[:,None]).astype(np.float32),0,.16,.15)
    c.note(I('cb'),0,22,38,.5,g=1.,swell=(.15,.6,1,.8)); c.note(I('cb'),1,7,39,.35,g=.5,swell=(0,.8,1.2)); c.note(I('vctr'),1.5,6.5,38,.4,g=.75,swell=(.1,.6,1.4)); c.hit(P+'susCymb1-bow-2.wav',1,.12,.6,.4,r=.6); c.hit(VP+'varMetal/Gong/gong_scrape_2.wav',3.4,.13,.6,-.4,r=.7)
    for m,b,v in((45,2,.3),(46,4,.4),(44,6,.55)): c.note(I('hn'),b,2,m+12,v,g=.6,cp=2,swell=(.3,1,.5)); c.note(I('ch'),b,2,m,v,g=.45,swell=(.3,1,.5))
    for i,(m,b) in enumerate(((62,3),(63,4.7),(66,6.3))): c.note(I('vntr'),b,8-b,m+12,.25+.12*i,g=.5,swell=(.3,.8,1.3))
    swellc(c,8,.45,2.6); troll(c,5.5,2.5,38,.05,1.,.8); riser(c,4.5,8,50,420,.14)
    for i,(b,m,d,ch) in enumerate(((8,38,2.,'Dm'),(10.4,36,2.2,'C'),(13,32,7.,'Ab'))):
        v=(.88,.94,1.)[i]; dun(c,b,m,v,(1.,1.05,1.25)[i],cr=d); cs=chords(f'{ch}:{d}'); pad(c,cs,b,v,parts=('ch','ch','ch'),center=54,n=3,g=(.42,.5,.62)[i],lo=42,hi=74,cello=False,bass=None,swell=(1,.75,.4)); pad(c,cs,b,v,parts=('tb','hn'),center=52,g=.36,lo=43,hi=66,cello=False,bass='tu',swell=(1,.7,.45)); pad(c,cs,b,v*.9,center=58,g=.5,swell=(1,.7,.5)); taiko(c,b,1.,.8)
        if i<2: troll(c,b+d-.9,1.2,38,.1,1.,.7); swellc(c,(10.4,13)[i],.4,1.4)
    gong(c,13,.7); taiko(c,14.2,.6,.6);taiko(c,15.4,.45,.5);taiko(c,16.6,.3,.45); c.mel(I('ch'),13,'Ab4:2 G4:1.5 Eb4:3.5',.85,g=.5); c.mel(I('vc'),13,'Ab3:2 G3:1.5 Eb3:3.5',.8,g=.6); c.done('transmission',-15.5,1.1)
def waiting(): # minutes to go. The clock comes close, drifts off, and comes back
    c=Cue(60,64,loop=True,tail=7,seed=81,hall=Hall(3.4)); cs=chords('Dm:8 Bb:8 Gm:8 A:8 Dm:8 F:8 Eb:8 A:8')
    for i in range(64):
        x=.5-.5*np.cos(2*np.pi*(i+4)/16.); v=.06+.94*x**1.4; c.hit(VP+'varWood/wood_click_f.wav',i,.34*v,.5-.25*x,-.25,r=.82); c.hit(VP+'varWood/wood_click_mp.wav',i+.5,.2*v,.5-.25*x,.25,r=.66); c.hit(VP+'varWood/log_drum/'+sorted(f for f in os.listdir(V+VP+'varWood/log_drum') if f.endswith('.wav'))[1],i,.1*v,.5,-.1,r=.6)
        if i%8 in(0,4): bd(c,i,.4,.55);bd(c,i+.34,.26,.42)
    pad(c,cs,0,.34,center=55,g=.6,swell=(.5,1,.6)); pad(c,cs[4:],0,.36,parts=('ch','oo'),center=57,g=.34,cello=False,bass=None,swell=(.4,1,.5)); c.note(I('cb'),0,64,38,.35,g=.5)
    c.mel(I('hn'),16,'G3:2 Bb3:2 D4:4 | C#4:4 A3:4',.45,g=.75,cp=2,swell=(.6,1,.7)); c.mel(I('vc'),32,'A3:2 D4:3 E4:1 F4:2 | C4:3 A3:1 F3:4',.55,g=.8,swell=(.7,1,.8)); c.mel(I('hn'),48,'G3:2 Bb3:2 Eb4:4 | E4:3 C#4:1 A3:4',.6,g=.8,cp=3,swell=(.6,1,.8)); c.mel(I('hp'),0,'D2:4 A2:4 | Bb2:4 F2:4 | G2:4 D3:4 | A2:4 E2:4 | D2:4 A2:4 | F2:4 C3:4 | Eb2:4 Bb2:4 | A2:4 E2:4',.45,g=.5)
    troll(c,58,6,45,.05,.6,.6); c.hit(P+'susCymb1-bow-1.wav',26,.08,.7,.4,r=.6); c.done('waiting',-18)
def shaft(): # The Drop, upper stops: sneaking
    c=Cue(112,64,loop=True,tail=3,seed=91,hall=Hall(1.9)); cs=chords('Dm:8 Dm:8 Eb:4 Dm:4 Bb:4 A:4 Dm:8 Gm:8 Eb:4 Bb:4 A7:8')
    ostc(c,'vcsp',cs,0,(0,0,3,0,7,0,3,0),.5,36,.55,.62,(1,.5,.75,.5,.85,.5,.75,.6)); ostc(c,'cbpz',cs,0,(0,None,None,0,None,None,0,None),.5,31,.6,.85)
    for (t,d,r,pcs,ba) in cs:
        for i in range(int(d/2)):
            for m in lead([(0,0,r,pcs,ba)],60,3,52,80)[0]: c.note(I('vapz'),t+i*2+1.5,.3,m,.45,g=.34)
    c.mel(I('tpm'),8,'r:1 A4:.5 D5:1.5 C5:.5 Bb4:.5 | A4:3 r:1 | Bb4:.5 G4:.5 Eb4:1 F4:1 D4:1 | r:4',.6,g=.7); c.mel(I('cl'),24,'D4:.5 F4:.5 Bb4:1 A4:1 F4:1 | E4:.5 G4:.5 C#5:1 A4:2',.5,g=.6); c.mel(I('bn'),32,'D3:1 F3:1 Eb3:.5 D3:1.5 | A2:2 D3:2 | G3:1 Bb3:1 A3:.5 G3:1.5 | D3:4',.6,g=.75); c.mel(I('tpm'),48,'G4:.5 Bb4:.5 Eb5:1 D5:1 Bb4:1 | F4:.5 Bb4:.5 D5:1 C5:1 Bb4:1 | A4:1 C#5:1 E5:1 G5:1 | F5:.5 E5:.5 C#5:1 A4:2',.65,g=.7)
    for i in range(64):
        if i%4==0: taiko(c,i,.55,.6,-.2)
        if i%4==2: c.hit(VP+'varWood/log_drum/'+sorted(os.listdir(V+VP+'varWood/log_drum'))[i%5*3],i+.5,.18,.4,.4)
        c.hit(VP+f'varMetal/various/cabasa_{1+i%6}.wav',i+.5,.07,.3,.35); 
        if i%8==7: tom(c,i+.5,.4,.35,-.3);tom(c,i+.75,.5,.4,-.3)
    pad(c,cs,0,.22,parts=('vatr','vatr'),center=62,g=.26,cello=False,bass=None); c.hit(VP+'varMetal/Gong/gong_hit_p.wav',0,.2,.6); c.done('shaft',-17)
def deep(): # The Drop, lower stops: they know you're here
    c=Cue(132,64,loop=True,tail=3,seed=92,hall=Hall(1.9)); cs=chords('Dm:8 Eb:4 Dm:4 Bb:4 C:4 Dm:8 Gm:8 Bb:4 A:4 Eb:4 Bb:4 A:8')
    ostc(c,'vcsp',cs,0,(0,0,12,0,0,7,0,12),.5,36,.8,.7,(1,.6,.85,.6)); ostc(c,'cbsp',cs,0,(0,None,0,0),.5,31,.8,.8,(1,.6,.6,.7)); ostc(c,'vasp',cs[3:],16-cs[3][0],(0,3,7,3,12,7,3,7),.25,57,.65,.5,(1,.6,.7,.6))
    for b,m in((0,38),(8,39),(12,38),(16,34),(20,36),(24,38),(32,43),(40,46),(44,45),(48,39),(52,34),(56,45)):
        for k,q in(('tbst',0),('tust',-12),('hnst',12)): x=m+q; [c.note(I(k),b+o,.5,x if x>=34 else x+12,.8,g=.55,cp=2) for o in(0,1.5)]
    c.mel(I('hn'),16,'F4:1.5 G4:.5 F4:1 D4:1 | E4:1.5 F4:.5 G4:2 | A4:3 F4:1 | D4:4',.75,g=.72,cp=3,sp=.12); c.mel(I('hn'),32,'Bb4:1.5 A4:.5 G4:1 D4:1 | G4:2 Bb4:2 | D5:1.5 C5:.5 Bb4:2 | C#5:2 E4:2 | G4:1 Bb4:1 Eb5:2 | D5:1 Bb4:1 F4:2 | E4:1 G4:1 Bb4:1 C#5:1 | A4:4',.85,g=.75,cp=3,sp=.12); c.mel(I('vn'),32,'Bb5:1.5 A5:.5 G5:1 D5:1 | G5:2 Bb5:2 | D6:1.5 C6:.5 Bb5:2 | C#6:2 E5:2 | G5:1 Bb5:1 Eb5:2 | D5:1 F5:1 Bb5:2 | E5:1 G5:1 Bb5:1 C#6:1 | A5:4',.7,g=.6)
    for k in range(16):
        b=k*4; taiko(c,b,.9,.8,-.2);taiko(c,b+1.5,.7,.6,.2);taiko(c,b+2.5,.55,.5,-.2);taiko(c,b+3,.75,.6,.2); sn(c,b+1,.4,.25);sn(c,b+3,.5,.28);sn(c,b+3.5,.35,.22)
        if k%4==3: [tom(c,b+2+j*.25,.5+.05*j,.5,-.4+.1*j) for j in range(8)]
    for b in(0,16,32,48): crash(c,b,.3,.4,'crash_hit_ff_loose')
    swellc(c,32,.22,2.5); swellc(c,64,.22,2.5); c.done('deep',-15)
def boss(): # the Heavy Bruiser
    c=Cue(100,80,loop=True,tail=5,seed=93,hall=Hall(2.7)); 
    rif=((0,38,1.),(1.5,38,.9),(3,34,1.)); H=chords('Dm:8 Bb:4 A:4 Dm:8 Gm:4 Eb:4 Dm:8 Eb:4 Bb:4 Gm:4 Eb:4 A:4 A7:4 Dm:8 Bb:4 A:4')
    def bar(b,m,v=1.,g=.85): dun(c,b,m,v,g,cr=.9); dun(c,b+1.5,m,v*.9,g*.8,cr=.5); dun(c,b+3,m-4 if m in(38,43) else m,v,g*.9,cr=.9)
    for k in range(0,20): 
        m=[38,38,34,33+12-12+0,38,38,43,39,38,38,39,34,43,39,45,45,38,38,34,33][k]; m=m if m>=34 else m+12
        if k in(8,9): 
            taiko(c,k*4,.8);taiko(c,k*4+2,.6);continue
        bar(k*4,m)
    ost(c,'vcsp',0,80,(0,0,0,12,0,0,11,0),.25,.75,.5,(1,.55,.7,.75),root=38); ost(c,'vnsp',16,16,(0,1,0,3,0,1,0,-1),.25,.7,.42,(1,.6,.7,.6),root=74); ost(c,'vasp',48,32,(0,1,0,3,0,1,0,-1),.25,.75,.5,(1,.6,.7,.6),root=62)
    c.mel(I('tb'),16,'D3:1.5 F3:.5 A3:2 | G#3:1 A3:1 F3:2 | Bb3:1.5 A3:.5 G3:2 | G3:1 F3:1 Eb3:2',.95,g=.8,cp=3,sp=.15); c.mel(I('hn'),16,'D4:1.5 F4:.5 A4:2 | G#4:1 A4:1 F4:2 | Bb4:1.5 A4:.5 G4:2 | G4:1 F4:1 Eb4:2',.9,g=.6,cp=3,sp=.15)
    cl=chords('Dm:8 Dm:8 Dm:8 Gm:4 Eb:4'); pad(c,cl,0,.7,parts=('ch','ch'),center=50,n=3,g=.42,lo=41,hi=66,cello=False,bass=None,swell=(.8,1,.85)); pad(c,cl,0,.65,parts=('vatr','vntr'),center=58,g=.34,lo=50,hi=74,cello=False,bass=None)
    c.mel(I('va'),0,'D4:3 Eb4:1 | D4:2 C#4:2 | D4:3 F4:1 | E4:2 C#4:2',.75,g=.7); c.mel(I('vc'),0,'D3:3 Eb3:1 | D3:2 C#3:2 | D3:3 F3:1 | E3:2 C#3:2',.8,g=.7); c.mel(I('vn'),64,'A5:2 F5:2 | A5:1.5 Bb5:.5 A5:2 | Bb5:2 F5:1 D5:1 | C#5:4',.85,g=.55)
    # the floor drops out, then he gets up again
    c.note(I('vntr'),32,8,86,.2,g=.45,swell=(.2,1,.6)); c.note(I('cb'),32,8,38,.5,g=.8); c.mel(I('bn'),33,'D3:1 Eb3:1 D3:2 r:1 A2:1 D3:1',.6,g=.7); c.hit(VP+'varMetal/Gong/gong_scrape_1.wav',34,.16,.6); snroll(c,37,3,.05,.8,.36); troll(c,36,4,38,.1,1.,.7); swellc(c,40,.4,2.4)
    c.mel(I('tpv'),40,'Eb5:2 Bb4:1 G4:1 | F5:2 D5:1 Bb4:1 | G5:2 D5:1 Bb4:1 | Bb5:2 G5:1 Eb5:1 | A5:3 G5:1 | E5:1 G5:1 Bb5:1 C#6:1 | D6:4 | A5:2 F5:2 | Bb5:2 F5:1 D5:1 | C#5:4',.92,g=.6,cp=2,sp=.15); c.mel(I('vn'),40,'Eb5:2 Bb4:1 G4:1 | F5:2 D5:1 Bb4:1 | G5:2 D5:1 Bb4:1 | Bb5:2 G5:1 Eb5:1 | A5:3 G5:1 | E5:1 G5:1 Bb5:1 C#6:1 | D6:4 | A5:2 F5:2 | Bb5:2 F5:1 D5:1 | C#5:4',.85,g=.6)
    pad(c,chords('Eb:4 Bb:4 Gm:4 Eb:4 A:4 A7:4 Dm:8 Bb:4 A:4'),40,.8,parts=('ch','ch'),center=60,g=.42,cello=False,bass=None)
    for k in range(20):
        if k in(8,9): continue
        b=k*4; [taiko(c,b+o,v*.85,.5,p) for o,v,p in((0,1,-.2),(.75,.45,.3),(1.5,.9,-.2),(2.25,.4,.3),(2.5,.5,.3),(3,1,-.2),(3.5,.5,.2),(3.75,.6,.3))]; [timp(c,b+o,q,v,.55,.6) for o,q,v in((0,38,.9),(1.5,38,.7),(3,45,.8),(3.5,45,.6))]; c.hit(P+'Anvil_Hit1_v2_Sum.wav',b+2,.05,.6,.4)
    for b in(0,16,40,56,64): crash(c,b,.42)
    c.done('boss',-13.5)
def victory():
    c=Cue(116,16,tail=5,seed=101,hall=Hall(2.6)); swellc(c,0.01,.01,1.); c.mel(I('tpst'),0,'D5:.5! D5:.25 D5:.25 D5:.5! F#5:.5',.9,g=.6,cp=2,sp=.15); c.mel(I('hnst'),0,'D4:.5 D4:.25 D4:.25 D4:.5 F#4:.5',.9,g=.6,cp=3); snroll(c,0,2,.2,.8,.34); swellc(c,2,.3,1.4)
    cs=chords('D:3 Bb:2 C:2 D:7'); mel='A5:1.5 F#5:.5 A5:1 | Bb5:1 F5:1 | C6:1 G5:.5 Bb5:.5 | A5:1 D6:6'; tutti(c,2,mel,cs,.9,.9); crash(c,2,.6);boom(c,2,.6);crash(c,9,.6);boom(c,9,.8);gliss(c,9,1.6,62,98,[2,6,9],.6,.5); timp(c,2,38,.9);timp(c,5,46,.9);timp(c,7,48,.9);troll(c,9,3,38,.9,.3,.7); chimes(c,9.5,.14,'windchimes_fastAsc1'); c.done('victory',-14)
def sparklers(): # the show opens: the main tune, walking tall
    c=Cue(108,64,loop=True,tail=4,seed=111,hall=Hall(2.4)); A=chords(CHA); B=chords('Bm:4 G:4 D/F#:4 A:4 Bm:4 G:4 Em7:4 A:4')
    ostc(c,'vcsp',A+[(t+32,d,r,p,ba) for t,d,r,p,ba in B],0,(0,0,7,0,12,0,7,0),.5,36,.55,.55,(1,.55,.75,.55)); ostc(c,'vasp',A,0,(0,7,3,7),.5,57,.45,.32,(1,.6,.7,.6))
    c.mel(I('hn'),0,THA,.7,tr=-12,g=.95,cp=3,sp=.14); c.mel(I('vc'),0,THA,.6,tr=-12,g=.55); pad(c,A,0,.42,center=60,g=.42,swell=(.8,1,.85))
    m='F#5:1.5 E5:.5 D5:2 | B4:1 D5:1 G5:2 | F#5:1.5 A5:.5 D5:2 | E5:1 C#5:1 A4:2 | F#5:1.5 E5:.5 D5:2 | G5:1 B5:1 D5:2 | E5:1 G5:1 B5:2 | A5:4'; c.mel(I('vn'),32,m,.75,g=.85); c.mel(I('va'),32,m,.65,tr=-12,g=.5); c.mel(I('tpv'),48,'F#4:1.5 E4:.5 D4:2 | G4:1 B4:1 D5:2 | E4:1 G4:1 B4:2 | A4:4',.75,g=.55,cp=2,sp=.12); pad(c,B,32,.55,parts=('hn','hn'),center=54,g=.36,lo=47,hi=67,cello=False,bass='tu'); pad(c,B,32,.5,center=60,g=.4)
    for k in range(16):
        b=4*k; r=[38,47,43,45,42,43,46,38,47,43,42,45,47,43,40,45][k]; timp(c,b,r,.7,.6); timp(c,b+2,r,.45,.45); bd(c,b,.55,.55); [sn(c,b+o,v,.24) for o,v in((1,.4),(2.5,.3),(3,.45),(3.5,.35),(3.75,.35))]
    crash(c,0,.32);crash(c,32,.38);swellc(c,32,.25,2.2);swellc(c,64,.25,2.2); c.done('sparklers',-15.5)
def comets(): # show, part two: the theme takes off
    c=Cue(118,80,loop=True,tail=4,seed=112,hall=Hall(2.6)); A=chords(CHA);B=chords(CHB); Z=chords('G:4 A:4 Bb:4 C:4')
    ost(c,'vasp',0,80,(0,7,12,7),.5,.5,.42,(1,.6,.8,.6),root=50); ost(c,'vcsp',0,80,(0,None,0,0),.5,.55,.5,(1,.6,.7),root=38)
    c.mel(I('hn'),0,THA,.75,tr=-12,g=.85,cp=3,sp=.15); pad(c,A,0,.4,center=62,g=.42,swell=(.8,1,.85)); c.mel(I('vn'),32,THB,.78,g=.95,swell=(.85,1,.9)); c.mel(I('vn'),32,THB,.6,tr=-12,g=.45,pan=-.1); pad(c,B,32,.55,parts=('hn','hn'),center=53,g=.32,lo=47,hi=67,cello=False,bass=None); pad(c,B,32,.55,center=60,g=.4)
    arp(c,B,32,'hp',pat=(0,1,2,3,4,5,6,5),step=.5,base=50,v=.5,g=.45,span=7)
    c.mel(I('hn'),64,'B3:1 D4:1 G4:2 | C#4:1 E4:1 A4:2 | D4:1 F4:1 Bb4:2 | E4:1 G4:1 C5:2',.85,g=.8,cp=3,sp=.15); c.mel(I('tpv'),64,'r:2 D5:2 | r:2 E5:2 | r:2 F5:2 | r:1 G5:1 E5:1 C5:1',.8,g=.5,cp=2); pad(c,Z,64,.65,center=62,g=.45,swell=(.7,1,1)); 
    for k in range(20):
        b=4*k; timp(c,b,[38,47,43,45,42,43,46,38,40,45,42,47,43,42,40,45,43,45,46,48][k],.6 if k<8 else .75,.6); bd(c,b,.5,.5)
        if k>=8: sn(c,b+3,.4,.24);sn(c,b+3.5,.45,.26);sn(c,b+3.75,.4,.24)
    crash(c,32,.45);crash(c,64,.35);swellc(c,32,.25,2.4);swellc(c,80,.25,2.4);crash(c,0,.35); snroll(c,78,2,.1,.7,.3); chimes(c,30,.1,'windchimes_fastAsc1'); c.done('comets',-15)
def crests(): # show, part three: the sky goes quiet
    c=Cue(84,72,loop=True,tail=6,seed=113,hall=Hall(3.2)); cs=chords('Bm:3 G:3 D/F#:3 A:3 Bm:3 G:3 Em:3 F#:3 | G:3 A:3 F#m:3 Bm:3 Em:3 Gm:3 D/F#:3 A:3 | Bm:3 G:3 D/F#:3 A:3 G:3 Em:3 F#sus:3 F#:3')
    arp(c,cs,0,'hp',pat=(0,2,3,4,3,2),step=.5,base=47,v=.36,g=.55,span=5); pad(c,cs,0,.24,center=62,g=.42,swell=(.6,1,.65))
    c.mel(I('sv'),0,'F#4:2 B4:1 | D5:2 B4:1 | A4:1 D5:1 F#5:1 | E5:3 | D5:2 F#5:1 | G5:2 D5:1 | E5:1 D5:1 B4:1 | C#5:3',.45,g=.75); c.mel(I('vc'),24,'B3:2 D4:1 | C#4:2 E4:1 | A3:2 C#4:1 | D4:3 | G3:1 B3:1 E4:1 | D4:2 Bb3:1 | A3:2 F#3:1 | E3:3',.55,tr=12,g=.8); c.mel(I('fl'),48,'F#5:2 B5:1 | D6:2 B5:1 | A5:1 F#5:1 D5:1 | E5:3 | D5:2 B4:1 | G5:2 E5:1 | F#5:3 | C#5:3',.5,g=.55); c.mel(I('oo'),24,'D5:3 C#5:3 A4:3 B4:3 G4:3 G4:3 A4:3 A4:3',.35,g=.3)
    for b in(11,23,35,47,59): c.mel(I('ce'),b,'F#6:.5 B6:.5',.3,g=.22)
    chimes(c,0,.07); chimes(c,24,.07); c.done('crests',-19.5)
def kyber(): # show, part four: deep and slow, a cello under a wall of voices
    c=Cue(66,64,loop=True,tail=8,seed=114,hall=Hall(4.2,1.2)); cs=chords('Bm:8 G:8 D:8 A:8 Bm:8 Em7:8 G:8 F#sus:4 F#:4')
    pad(c,cs,0,.48,parts=('ch','ch','oo'),center=57,n=4,g=.5,lo=45,hi=74,cello=False,bass=None,swell=(.6,1,.7)); pad(c,cs,0,.42,center=59,g=.62,swell=(.55,1,.65),bg=.6)
    c.mel(I('vc'),0,'B3:3 C#4:1 D4:4 | B3:2 D4:2 G3:4 | A3:3 B3:1 F#4:4 | E4:3 C#4:1 A3:4',.6,g=.95,swell=(.75,1,.85)); t='F#4:3 G4:1 F#4:4 | E4:2 G4:2 B4:4 | D5:3 B4:1 G4:4 | B4:2 C#5:2 A#4:4'; c.mel(I('hn'),32,t,.6,g=.75,cp=3,sp=.12,swell=(.7,1,.85)); c.mel(I('vn'),32,t,.6,g=.7,swell=(.7,1,.85)); c.mel(I('vc'),32,t,.55,tr=-12,g=.6)
    arp(c,cs,0,'hp',pat=(0,2,3,4,5,4,3,2),step=1,base=47,v=.4,g=.42,span=6); arp(c,cs[4:],0,'vb',pat=(0,2,1,3),step=2,base=57,v=.35,g=.22,span=4)
    for b in(0,16,32,48): boom(c,b,.3); timp(c,b,[47,38,47,43][b//16],.4,.5)
    gong(c,0,.22,'p',.7);gong(c,32,.28,'mf',.7); troll(c,28,4,45,.05,.5,.5); swellc(c,32,.16,2.8); c.hit(P+'susCymb1-bow-3.wav',14,.07,.8,-.4,r=.6); c.done('kyber',-17.5,1.15)
def legends(): # show, part five: giants in the sky
    c=Cue(96,64,loop=True,tail=4,seed=115,hall=Hall(2.8)); cs=chords('Dm:4 Bb:4 C:4 Dm:4 Gm:4 Dm/F:4 Eb:4 A:4 Bb:4 C:4 Am:4 Dm:4 Gm:4 C:4 Bb:2 C:2 D:4')
    m='D4:1.5 A3:.5 D4:1 F4:1 | F4:1.5 E4:.5 D4:2 | E4:1.5 C4:.5 E4:1 G4:1 | F4:.5 E4:.5 D4:3 | G4:1.5 D4:.5 G4:1 Bb4:1 | A4:1.5 G4:.5 F4:2 | G4:1 Bb4:1 Eb4:2 | E4:4'; m2='F4:1 Bb4:1 D5:2 | E5:1.5 D5:.5 C5:2 | C5:1 A4:1 E4:2 | F4:1 A4:1 D5:2 | D5:1.5 C5:.5 Bb4:2 | E4:1 G4:1 C5:2 | D5:2 E5:2 | F#5:4'
    c.mel(I('hn'),0,m,.9,g=.8,cp=3,sp=.15); c.mel(I('tb'),0,m,.9,tr=-12,g=.7,cp=2,sp=.1); c.mel(I('vn'),32,m2,.9,tr=0,g=.8); c.mel(I('hn'),32,m2,.9,tr=-0,g=.6,cp=3); c.mel(I('tpv'),48,'Bb4:1.5 A4:.5 G4:2 | C5:1 E5:1 G5:2 | F5:2 G5:2 | A5:4',.92,g=.55,cp=2,sp=.1)
    pad(c,cs,0,.75,parts=('tb','tb'),center=50,n=3,g=.4,lo=43,hi=62,cello=True,bass='tu',bg=.7); pad(c,cs[8:],0,.8,parts=('ch','ch'),center=60,g=.46,cello=False,bass=None); pad(c,cs[:8],0,.6,center=60,g=.4); ostc(c,'vcsp',cs,0,(0,0,0,0,0,0,12,0),.25,36,.7,.42,(1,.5,.6,.7)); ostc(c,'vasp',cs[8:],0,(0,7,3,7),.25,52,.7,.42,(1,.6,.7,.6))
    for k in range(16):
        b=4*k; r=[38,46,48,38,43,41,39,45,46,48,45,38,43,48,46,38][k]; timp(c,b,r,1,.8); timp(c,b+2.5,r,.6,.5);timp(c,b+3,r,.8,.6); boom(c,b,.55); [sn(c,b+o,v,.32) for o,v in((1,.55),(1.5,.35),(1.75,.4),(2,.6),(3,.6),(3.5,.4),(3.75,.5))]
    for b in(0,16,32,48,60): crash(c,b,.45)
    swellc(c,32,.35,2.6);swellc(c,64,.35,2.6); c.done('legends',-13.8,1.05)
def topthree(): # three names, five seconds apart: each one higher
    c=Cue(120,30,tail=5,seed=116,hall=Hall(2.8)); 
    for k,(r,q) in enumerate(((-4,.78),(-2,.88),(0,1.))):
        b=k*10; tr=r; (crash(c,b+2,.4+.15*k) if k<2 else gong(c,b+2,.5)); boom(c,b+2,.5+.3*k); snroll(c,b,2,.15,.85,.36); (swellc(c,b+2,.3,1.0 if k==0 else 1.4) if k<2 else None); troll(c,b,2,38+tr if 38+tr>=38 else 50+tr,.2,.9,.6)
        c.mel(I('tpst'),b+2,'A4:.5! A4:.25 A4:.25 A4:.5 D5:.5 F#5:.5 D5:.5',q,tr=tr,g=.6,cp=2,sp=.15); c.mel(I('tpv'),b+5,'A5:4' if k<2 else 'A5:1 B5:.5 C#6:.5 D6:5',q,tr=tr,g=.62,cp=2,sp=.15); c.mel(I('hn'),b+2,'A3:1 A3:.5 D4:.5 F#4:.5 D4:.5 F#4:4',q,tr=tr,g=.75,cp=3,sp=.12)
        x=[(t,d,(p+tr)%12,[(z+tr)%12 for z in pc],(a+tr)%12) for t,d,p,pc,a in chords('D:3 G:1 D:4' if k<2 else 'D:3 G:1 A:1 D:5')]; pad(c,x,b+2,q*.85,parts=('tb','tb','hn'),center=54,g=.42,lo=43,hi=67,cello=False,bass='tu'); pad(c,x,b+2,q*.8,center=64,g=.55); 
        if k<2: gliss(c,b+5,1.4,60,96,[(z+tr)%12 for z in(2,6,9)],.6,.42)
        timp(c,b+2,50+tr if 50+tr<57 else 38,.9); 
        for o in(5,5.5,6,6.25,6.5): timp(c,b+o,38 if tr==0 else 50+tr,.7,.6)
        if k==2: pad(c,x,b+2,.8,parts=('ch','ch'),center=64,g=.4,cello=False,bass=None); boom(c,b+7,1.3); gong(c,b+7,.55); troll(c,b+7,4,38,1.,.2,.9); [taiko(c,b+7+o,v) for o,v in((0,1.),(1,.6),(1.5,.7),(2,.9))]; c.mel(I('ch'),b+7,'D5+A4+F#4:4',1.,g=.5)
    c.done('topthree',-14,1.05)
def heartbeat(): # show, part six: here it comes. 32 seconds that only ever climb, straight into the rocket
    c=Cue(120,64,tail=3,seed=117,hall=Hall(2.6)); L=64
    cs=chords('Dm:8 Bb:8 Gm:8 A:8 Dm:4 F:4 Gm:4 Bb:4 C:4 Eb:4 F:4 A:4')
    for i in range(128):
        x=i/128; b=i/2; q=next(z for z in cs[::-1] if z[0]<=b); r=q[2]; c.note(I('vcsp'),b,.5,low(r,36)+(12 if i%8==6 else 0),.35+.55*x,g=.45+.25*x)
        if x>.25: [c.note(I('vasp'),b+o,.25,[z for z in range(55,80) if z%12 in q[3]][(i*2+k)%4],.35+.5*x,g=.3+.25*x) for k,o in enumerate((0,.25))]
        if x>.5: [c.note(I('vnsp'),b+o,.25,[z for z in range(67+int(8*x),90) if z%12 in q[3]][(i*2+k)%4],.35+.55*x,g=.25+.3*x) for k,o in enumerate((0,.25))]
    for i in range(64): 
        x=i/64; bd(c,i,.25+.5*x,.4+.3*x) if i%2==0 or x>.5 else None
        if x>.35: taiko(c,i,.3+.6*x,.6,-.2);taiko(c,i+.5,.2+.5*x,.5,.2)
        if x>.7: tom(c,i+.25,.6,.35);tom(c,i+.75,.6,.35)
    pad(c,cs,0,.5,center=58,g=.45,swell=(.8,1,1)); pad(c,cs[4:],0,.7,parts=('hn','hn'),center=55,g=.4,lo=48,hi=69,cello=False,bass='tu'); pad(c,cs[6:],0,.75,parts=('ch','ch'),center=62,g=.4,cello=False,bass=None)
    c.mel(I('hn'),16,'G3:2 Bb3:2 D4:4 | C#4:2 E4:2 A3:4',.55,g=.6,cp=2); c.mel(I('hn'),32,'D4:1 F4:1 A4:2 | A4:1 C5:1 F4:2 | G4:1 Bb4:1 D5:2 | F4:1 Bb4:1 D5:2',.8,g=.7,cp=3,sp=.1); c.mel(I('tpv'),48,'E5:2 G5:2 | G5:2 Bb5:2 | A5:2 C6:2 | C#6:4',.9,g=.55,cp=2,sp=.1); c.mel(I('vn'),48,'E5:2 G5:2 | G5:2 Bb5:2 | A5:2 C6:2 | C#6:4',.9,g=.7)
    snroll(c,52,12,.05,1.,.42); troll(c,56,8,45,.1,1.,.8); riser(c,40,64,60,1200,.22); swellc(c,64,.5,3.); swellc(c,32,.25,2.4); dun(c,63.98,38,1.,.6,cr=.4); c.done('heartbeat',-14.5)
def finale(): # everything at once
    c=Cue(126,96,loop=True,tail=4,seed=118,hall=Hall(2.8)); A=chords(CHA);B=chords(CHB);Z=chords('G:4 A:4 F#m:4 Bm:4 G:4 A:4 Bb:4 C:4')
    tutti(c,0,THA.replace('A5:4','D6:4'),A,.95,.95); c.mel(I('vn'),32,THB,.95,g=1.);c.mel(I('hn'),32,THB,.95,tr=-12,g=.85,cp=3,sp=.15);c.mel(I('tpv'),32,THB,.85,g=.4,cp=2); pad(c,B,32,.8,parts=('tb','tb','hn'),center=52,g=.42,lo=45,hi=66,cello=False,bass='tu');pad(c,B,32,.8,center=62,g=.45)
    zm='D5:1 G5:1 B5:2 | C#6:1.5 B5:.5 A5:2 | A5:1 C#6:1 F#5:2 | B5:2 D6:2 | B5:1 D6:1 G5:2 | A5:1 C#6:1 E5:2 | F5:1 Bb5:1 D6:2 | G5:1 C6:1 E5:1 G5:1'; tutti(c,64,zm,Z,.92,.95)
    for cs,b in((A,0),(B,32),(Z,64)): pad(c,cs,b,.8,parts=('ch','ch'),center=64,g=.4,cello=False,bass=None)
    ost(c,'vasp',0,96,(0,7,12,7),.25,.65,.4,(1,.6,.8,.6),root=50); ost(c,'vnsp',32,64,(0,7,0,12),.25,.55,.26,(1,.6,.8,.6),root=74)
    for i in range(96): c.note(I('gl'),i,1,[86,93,90,93][i%4],.45,g=.1)
    R=[38,47,43,45,42,43,46,38,40,45,42,47,43,42,40,45,43,45,42,47,43,45,46,48]
    for k in range(24):
        b=4*k; timp(c,b,R[k],1,.75);timp(c,b+2,R[k],.7,.5);timp(c,b+3.5,R[k],.6,.45); bd(c,b,.85,.6);bd(c,b+2,.6,.4); [sn(c,b+o,v,.32) for o,v in((1,.6),(2.5,.4),(2.75,.45),(3,.65),(3.5,.5),(3.75,.55))]
        if k%2==0: crash(c,b,.42 if k%4==0 else .26)
    for b in(32,64,96): swellc(c,b,.35,2.4)
    boom(c,0,.7);boom(c,32,.8);boom(c,64,.8); gliss(c,30,2,60,98,D_,.6,.4);gliss(c,62,2,60,98,D_,.6,.4); c.done('finale',-13)
def ending(): # Happy New Year: the last climb, the last chord, then voices on their own, fading out
    c=Cue(92,36,tail=10,seed=119,tmap=[(0,100),(6,80),(12,66),(36,58)],hall=Hall(4.2)); cs=chords('Bb:3 C:3 D:8'); mel='F5:1 Bb5:1 D6:1 | E5:1 G5:1 C6:1 | D6:7'; tutti(c,0,mel,cs,.95,.95); pad(c,cs,0,.95,parts=('ch','ch'),center=62,g=.6,cello=False,bass=None); crash(c,0,.45);boom(c,0,.8);swellc(c,6,.45,2.4);crash(c,6,.55);boom(c,6,1.2);gong(c,6,.5); troll(c,3,3,48,.3,1.,.8);troll(c,6,7,38,1.,.1,.9)
    v=chords('G:4 D/F#:4 Bb:3 C:3 D:10'); pad(c,v,13,.6,parts=('ch','ch','oo'),center=57,n=4,g=.62,lo=45,hi=76,cello=False,bass=None,swell=(.8,1,.75)); pad(c,v[:4],13,.3,center=57,g=.42,swell=(.8,1,.6)); c.mel(I('ch'),13,'B4:1.5 A4:.5 G4:2 | F#4:2 A4:2 | F4:1 Bb4:2 | G4:1 C5:2',.85,g=.62,swell=(.8,1,.85)); c.mel(I('hn'),21,'D4:3 E4:3',.4,g=.5,cp=2)
    c.mel(I('ch'),27,'D5:9',.7,g=.6,swell=(1,.8,.45,.15,0)); c.note(I('ch'),27,9,62,.6,g=.55,swell=(1,.8,.45,.15,0)); c.note(I('vc'),27,9,50,.4,g=.6,swell=(1,.8,.45,.15,0)); c.note(I('va'),27,9,66,.35,g=.45,swell=(1,.8,.4,.1,0)); bd(c,27,.35,.5); c.done('ending',-15,1.15)
def peek(): # the sneak peek at the end of the log. Seconds, not beats: the times are the picture's own (js/rankup27.js, veil)
    c=Cue(60,11,tail=3.5,seed=131,hall=Hall(2.6)); T=[.3,.85,1.4,1.95,2.5]; Q=[(38,'D4+A4','A4'),(41,'F4+C5','C5'),(43,'G4+D5','D5'),(46,'Bb4+F5','F5'),(48,'C5+G5','G5')]
    def stab(t,r,mid,top,v,g=1.): # everyone on one short note
        c.note(I('tust'),t,.25,r,v,g=.7*g); c.note(I('cbsp'),t,.2,r-12 if r-12>=28 else r,v,g=.8*g); c.note(I('tbst'),t,.25,r+12,v,g=.7*g,cp=2,sp=.1); c.note(I('vcsp'),t,.2,r,v,g=.8*g)
        for m in mid.split('+'): c.note(I('hnst'),t,.25,midi(m)-12 if midi(m)>70 else midi(m),v,g=.65*g,cp=2,sp=.12); c.note(I('vasp'),t,.2,midi(m),v,g=.5*g); c.note(I('vnsp'),t,.2,midi(m)+12,v,g=.5*g)
        c.note(I('tpst'),t,.25,midi(top),v,g=.75*g,cp=2,sp=.12)
    for k,(t,(r,mid,top)) in enumerate(zip(T,Q)):
        v=.74+.05*k; stab(t,r,mid,top,v); boom(c,t,.42+.07*k); timp(c,t,r if r>=41 else 50,.85,.7); crash(c,t,.16+.03*k); swellc(c,t,.12,.5)
        for i in range(1,4): # running strings in the gap
            u=t+i*.1375; m=[z for z in range(62+2*k,92) if z%12 in(midi(x)%12 for x in mid.split('+'))]; c.note(I('vnsp'),u,.12,m[i%len(m)],.5+.06*k,g=.42); c.note(I('vasp'),u,.12,m[(i+1)%len(m)]-12,.5+.06*k,g=.4); c.note(I('vcsp'),u,.12,r,.5+.05*k,g=.5); taiko(c,u,.3+.1*i,.5,(-.3,.3,0)[i-1])
    # the sixth stays and shakes: a chord that wants out
    stab(3.05,45,'E4+A4','A5',1.); boom(c,3.05,.85); crash(c,3.05,.34); troll(c,3.05,1.12,45,.25,1.,.7); snroll(c,3.25,.95,.15,.9,.34,26); riser(c,3.05,4.22,90,1100,.2); swellc(c,4.24,.4,1.1)
    for m,w in((57,'hn'),(64,'hn'),(45,'tb'),(52,'tb')): c.note(I(w),3.08,1.1,m,.85,g=.5,cp=2,sp=.1,swell=(.35,.5,1.))
    for m in(76,81,85): c.note(I('vntr'),3.08,1.1,m,.8,g=.5,swell=(.25,.5,1.))
    boom(c,4.25,.9); crash(c,4.25,.36); gong(c,4.25,.3); [c.note(I('gl'),4.27+i*.045,.5,m,.6,g=.14) for i,m in enumerate((98,93,90,86,81))]
    # light against dark: a low engine that keeps climbing, a bright call, a dark answer
    n=int((7.82-4.55)/.1375)
    for i in range(n):
        t=4.55+i*.1375; x=i/n; r=38+int(x*4)*1; c.note(I('vcsp'),t,.12,r+(12 if i%4==3 else 0),.5+.45*x,g=.6+.2*x); c.note(I('cbsp'),t,.12,r,.5+.4*x,g=.55) if i%2==0 else None
        if x>.25: c.note(I('vasp'),t,.12,50+int(x*4)+(0,7,12,7)[i%4],.5+.4*x,g=.4)
        if x>.5: c.note(I('vnsp'),t,.12,62+int(x*4)+(0,7,12,15)[i%4],.5+.45*x,g=.38)
        if i%4==0: taiko(c,t,.5+.5*x,.75); 
        elif x>.4: taiko(c,t,.25+.4*x,.5,(-.3,.3)[i%2])
    boom(c,5.27,.6); c.mel(I('tpv'),5.27,'D5:.3 A5:.62',.9,g=.6,cp=2,sp=.1); c.mel(I('hn'),5.27,'D4:.3 A4:.62',.9,g=.6,cp=3,sp=.1)
    for t,bright,m in((6.2,0,38),(6.61,1,81),(6.97,0,41),(7.33,1,84)):
        boom(c,t,.5+.1*(t-6)); timp(c,t,50 if m==38 else 53,.9,.6)
        if bright: c.note(I('tpv'),t,.33,m,.95,g=.62,cp=2,sp=.1); c.note(I('hn'),t,.33,m-12,.95,g=.6,cp=3,sp=.1); crash(c,t,.16)
        else: [c.note(I(w),t,.34,q,1.,g=.62,cp=2,sp=.08) for w,q in(('tb',m+12),('tb',m+18),('tu',m))]
    snroll(c,6.9,.93,.1,1.,.42,26); troll(c,6.4,1.45,45,.15,1.,.75); riser(c,5.3,7.84,60,1500,.26); swellc(c,7.86,.5,2.4)
    for m in(69,76,81,85): c.note(I('vntr'),6.97,.87,m,.9,g=.5,swell=(.3,.6,1.))
    # a breath, then both at once
    t=8.25; boom(c,t,1.25); gong(c,t,.42); crash(c,t,.5); [taiko(c,t+o,v) for o,v in((0,1.),(.28,.55),(.42,.65),(.56,.9),(1.12,.6))]; troll(c,t,1.6,50,1.,.15,.6); gliss(c,t,.9,62,98,D_,.6,.4)
    for w,ns,g,cp in(('tu',(38,),.8,1),('cb',(38,),.9,1),('tb',(50,57,62),.6,2),('hn',(62,66,69),.62,3),('tpv',(69,74,78),.5,2),('va',(57,62,66),.6,1),('vn',(74,78,81,86),.6,1),('vc',(50,57),.8,1)):
        for m in ns: c.note(I(w),t,2.5,m,.95,g=g,cp=cp,sp=.1,swell=(1.,.72,.62,.3))
    c.mel(I('tpv'),t+.56,'D5:.28 F#5:.28 A5:1.3',.95,g=.5,cp=2,sp=.1); c.mel(I('hn'),t+.56,'D4:.28 F#4:.28 A4:1.3',.95,g=.6,cp=3,sp=.1); c.mel(I('gl'),t+1.12,'A5:.14 D6:.14 F#6:.14 A6:.6',.5,g=.12); chimes(c,t+1.3,.1); c.done('peek',-14.5)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
