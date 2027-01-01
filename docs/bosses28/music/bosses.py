# The six rank-up bosses' music. Original. Uses the orchestra in docs/skins/ny27/music. python3.13 bosses.py <name...>
# in_*: the entrance, written at 60 beats a minute so a beat is a second: the times must match SCN in js/boss28-fx.js.
import sys,os
sys.path.insert(0,os.environ.get('ORCH') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../skins/ny27/music')); os.chdir(sys.path[0]) # ORCH: a working copy of that folder, with cache/ and out/ in it
from lib import *
def dun(c,b,m,v=1.,g=1.,cr=None):
    for k,q in(('tb',0),('tb',7),('hn',12),('tu',-12)): x=m+q; c.note(I(k),b,cr or 1,x if x>=(29 if k=='tu' else 34) else x+12,v,g=.62*g,cp=2,sp=.1)
    c.note(I('cb'),b,cr or 1,low(m%12,28),v,g=.8*g); c.note(I('vc'),b,cr or 1,low(m%12,36),v,g=.8*g); c.note(I('tbst'),b,.5,m if m>=34 else m+12,v,g=.6*g); timp(c,b,low(m%12,40),v,.8*g); boom(c,b,.5*g)
def hit(c,b,ms,v=1.,g=1.,d=2.2): # everyone on one chord
    for m in ms:
        for k,lo,hi,q in(('tb',34,58,.5),('hn',46,72,.5),('tpv',58,82,.42),('vn',62,90,.42)):
            x=m
            while x<lo: x+=12
            while x>hi: x-=12
            c.note(I(k),b,d,x,v,g=q*g,cp=2,sp=.12)
    r=ms[0]%12; c.note(I('tu'),b,d,low(r,30),v,g=.7*g); c.note(I('cb'),b,d,low(r,28),v,g=.8*g); c.note(I('vc'),b,d,low(r,36),v,g=.7*g); boom(c,b,.75*g); crash(c,b,.5*g); timp(c,b,low(r,40),1.,.8*g)
def chant(c,b,m,v=.9,d=.5,g=.5): [c.note(I('ch'),b,d,x,v,g=g) for x in(m,m+7,m+12)]
def two(c,ins,b,mel,v,tr=0,**k): [c.mel(I(i),b,mel,v,tr=tr+t,g=g,**k) for i,t,g in ins]
# ---------- 1. Jango Fett: dry, quick, a hunter who never hurries ----------
def jango():
    c=Cue(126,96,loop=True,tail=4,seed=201,hall=Hall(1.7)); H=chords('Dm:8 Bb:4 A7:4 Dm:8 Gm:4 A7:4 Bb:4 C:4 F:4 A7:4 Gm:4 Eb:4 A7:8 Dm:8 Bb:4 A7:4 Dm:8 Gm:4 A7:4')
    ostc(c,'cbpz',H,0,(0,None,None,0,None,None,7,None),.5,30,.8,1.,(1,)); ostc(c,'vcpz',H,0,(0,None,12,None,None,3,None,7),.5,38,.65,.6,(1,.7))
    ostc(c,'vcsp',H,0,(0,0,12,0,0,7,0,0),.25,38,.5,.4,(1,.5,.8,.5))
    a='r:1 D4:.5 F4:.5 G#4:1.5 A4:.5 | F4:1 D4:3 | r:1 D4:.5 F4:.5 Bb4:1.5 A4:.5 | G4:.5 F4:.5 E4:3'; b_='r:1 A4:.5 D5:.5 F5:1.5 E5:.5 | D5:1 A4:3 | r:1 Bb4:.5 D5:.5 G5:1.5 F5:.5 | E5:.5 F5:.5 C#5:3'
    c.mel(I('cl'),0,a,.6,g=.8); c.mel(I('bn'),0,a,.55,tr=-12,g=.6); two(c,(('tpm',0,.6),('hn',-12,.5)),16,b_,.8,cp=2,sp=.12)
    m='F5:1.5 D5:.5 Bb4:2 | G5:1.5 E5:.5 C5:2 | A5:1.5 F5:.5 C5:2 | G5:1 E5:1 C#5:2 | D5:1 Bb4:1 G5:2 | Bb5:1.5 G5:.5 Eb5:2 | C#5:1 E5:1 G5:1 Bb5:1 | A5:4'; two(c,(('vn',0,.8),('vn',-12,.5),('tpv',-12,.55)),32,m,.8)
    pad(c,H[8:14],0,.55,parts=('hn','hn'),center=54,g=.35,lo=47,hi=67,cello=False,bass='tu')
    two(c,(('tpv',0,.6),('hn',-12,.6),('vn',0,.6)),64,b_.replace('r:1 A4:.5','r:1 A4:.5'),.9,cp=2,sp=.12); two(c,(('tb',0,.6),('hn',0,.5),('vn',12,.6)),80,a,.9,cp=2,sp=.12)
    for k in range(24):
        q=k*4; big=.75 if k<8 else 1.
        for o,v in((0,.9),(1.5,.55),(3,.75)): taiko(c,q+o,v*big,.75)
        for o in(.5,1,2,2.5,3.5): c.hit(VP+'varWood/claves_mp.wav',q+o,.1,.3,.35 if o%1 else -.35)
        for o in range(8): c.hit(VP+'varWood/wood_click_f.wav',q+o*.5,.07 if o%2 else .13,.25,-.3)
        if k>=8 and k%2: [tom(c,q+3+i*.25,.4+i*.12,.5,-.3+i*.2) for i in range(4)]
        if k>=8: sn(c,q+1,.45,.3); sn(c,q+3,.6,.32)
    for b in(32,64,80): crash(c,b,.38)
    swellc(c,32,.3,1.8); swellc(c,64,.3,1.8); snroll(c,60,4,.1,.8,.34); snroll(c,94,2,.2,.7,.3); c.done('jango',-14)
def in_jango():
    c=Cue(60,7,tail=3,seed=202,hall=Hall(2.4)); c.note(I('cb'),0,4,38,.5,g=.9,swell=(.3,1,1)); c.note(I('vntr'),0,1.6,81,.25,g=.5,swell=(.2,.6,1.2)); c.note(I('vatr'),0,1.6,69,.25,g=.5,swell=(.2,.6,1.2)); riser(c,.5,1.6,90,900,.3)
    dun(c,1.6,38,1.,1.1,cr=.7); crash(c,1.6,.35); c.note(I('vntr'),1.8,2.4,74,.35,g=.45,swell=(.4,.6,1.2)); c.mel(I('tpm'),2.3,'A4:.25 D5:.25 G#4:.2',.7,g=.6,cp=2)
    for t in(3.,3.16,3.32,3.6): c.note(I('tbst'),t,.14,38,.9,g=.6); c.note(I('hnst'),t,.14,57,.9,g=.5); taiko(c,t,.8,.7)
    swellc(c,4.2,.35,1.); hit(c,4.2,[38,53,57],1.,1.,1.5); c.mel(I('hn'),4.5,'D4:.25 F4:.25 G#4:.5',.8,g=.7,cp=3)
    for i,t in enumerate((4.9,5.15,5.4)): c.note(I('vnpz'),t,.2,86,.8,g=.6)
    c.note(I('vntr'),4.9,.9,86,.3,g=.4,swell=(.3,.7,1.3)); dun(c,5.8,38,1.,.9,cr=.8); c.done('in_jango',-14)
# ---------- 2. Savage Opress: drums, chanting, rage ----------
def ninth():
    c=Cue(150,96,loop=True,tail=5,seed=211,hall=Hall(2.6)); H=chords('Cm:12 Db:6 Cm:6 Cm:12 Ab:6 G:6 Fm:6 Db:6 Cm:12 Ab:6 Bbm:6 G:12')
    for k in range(16):
        q=k*6; big=1. if k>=4 else .8
        for o,v,p in((0,1,-.2),(1,.4,.3),(2,.5,.3),(3,.9,-.2),(3.5,.45,.3),(4,.6,.1),(5,.65,.3)): taiko(c,q+o,v*big,.95,p)
        for o in(0,3): boom(c,q+o,.4 if k%2 or o else .6); timp(c,q+o,36+12,.8*big,.6)
        if k%4==3: [tom(c,q+3+i*.5,.5+i*.08,.7,-.4+i*.15) for i in range(6)]
        c.hit(P+'Anvil_Hit1_v2_Sum.wav',q+3,.06,.6,.4)
        if k not in(8,9): [chant(c,q+o,(36+12 if k not in(2,10) else 49) if k<12 else 43,.95,.45,.42) for o in(0,1.5,3)]
    ostc(c,'vcsp',H,0,(0,0,1,0,3,1),.5,36,.75,.6,(1,.6,.7)); ostc(c,'cbpz',H,0,(0,None,None,0,None,None),1,24+4,.8,.7)
    a='C3:3 Eb3:2 Db3:1 | C3:3 G2:3 | Db3:3 F3:2 Eb3:1 | C3:6'; two(c,(('tb',0,.9),('hn',12,.6),('tu',-12,.5)),24,a,1.,cp=3,sp=.15); two(c,(('tb',0,.5),('bn',0,.6)),0,a,.7,cp=2)
    m='F4:3 Ab4:2 C5:1 | Db5:3 C5:2 Ab4:1 | G4:3 Eb4:2 F4:1 | G4:6 | Ab4:3 C5:2 Eb5:1 | Db5:3 F5:3 | D5:3 B4:3 | G4:3 G5:3'; two(c,(('hn',0,.9),('tpv',0,.5),('vn',12,.7),('vn',0,.5)),48,m,.9,cp=3,sp=.14); pad(c,[(t-48,d,r,p,b) for t,d,r,p,b in H if t>=48],48,.7,parts=('ch','ch'),center=58,g=.36,cello=False,bass='tu')
    for b in(0,24,48,72): crash(c,b,.42)
    for b in(24,48): swellc(c,b,.35,1.8)
    gong(c,48,.3); snroll(c,90,6,.1,.9,.34); c.done('ninth',-13.5)
def in_ninth():
    c=Cue(60,7,tail=3.5,seed=212,hall=Hall(3.)); 
    for t,v in((0,.55),(.75,.65),(1.35,.75),(1.8,.85)): boom(c,t,v*.8); taiko(c,t+.18,v*.6,.7,.3); chant(c,t,36,v,.3,.42)
    c.note(I('cb'),0,3,36,.6,g=.9,swell=(.4,.8,1.2)); c.note(I('vctr'),1.2,1.8,37,.5,g=.7,swell=(.3,.7,1.3)); c.note(I('hn'),2.2,.8,60,.9,g=.7,cp=3,swell=(.4,1,1.3)); c.note(I('hn'),2.2,.8,61,.9,g=.6,cp=3,swell=(.4,1,1.3)); swellc(c,3,.4,.8)
    hit(c,3,[36,48,55],1.,1.05,.9); gong(c,3,.35); troll(c,3.3,1.3,36+12,.3,1.,.8); c.note(I('tb'),4,.6,37,1.,g=.8,cp=3); c.note(I('hn'),4,.6,61,1.,g=.6,cp=3); chant(c,4,37,1.,.5,.5)
    hit(c,4.6,[36,51,55],1.,1.1,1.6); chant(c,4.6,36,1.,1.6,.6); [taiko(c,t,.9,.9) for t in(5.3,5.6,5.8,6.0)]; dun(c,6.2,36,1.,1.,cr=.8); c.done('in_ninth',-13.5)
# ---------- 3. General Grievous: seven beats, bones and machinery ----------
def krell():
    c=Cue(164,112,loop=True,tail=4,seed=221,hall=Hall(1.8)); H=chords('Em:14 C:7 B7:7 Em:14 Am:7 B7:7 G:7 D:7 Am:7 Em:7 C:7 Am:7 B7:14')
    R={0:1,2:.7,4:.9,5.5:.6}
    ostc(c,'vnsp',H,0,(0,3,7,3,0,3,7,3,0,3,12,7,3,7),.5,64,.6,.4,(1,.55,.7,.55)); ostc(c,'vasp',H,0,(0,0,7,0,0,3,0,0,7,0,1,0,3,0),.5,52,.7,.5,(1,.55,.7,.55)); ostc(c,'vcsp',H,0,(0,None,0,None,0,None,0,0,None,0,None,7,None,3),.5,40,.85,.8)
    ostc(c,'xy',H,0,(0,None,3,None,None,7,None,0,None,12,None,None,7,None),.5,76,.5,.2)
    for k in range(16):
        q=k*7
        for o,v in R.items(): taiko(c,q+o,v,.7,-.2 if o%2==0 else .3); timp(c,q+o,40,v*.8,.55)
        for o in range(14): c.hit(P+f'Snare2-taps_v1_rr1_Sum.wav',q+o*.5,.07 if o%2 else .12,.2,.35)
        for o in(1,3,5,6): c.hit(VP+'varWood/wood_click_f.wav',q+o,.13,.25,-.35)
        sn(c,q+2,.5,.3); sn(c,q+5.5,.65,.32); c.hit(P+'Anvil_Hit1_v2_Sum.wav',q+4,.07,.5,.45)
        if k%4==3: snroll(c,q+5,2,.2,.9,.34)
    a='E4:2 G4:2 F#4:1.5 E4:1.5 | B4:4 A4:1.5 G4:1.5 | E4:2 G4:2 C5:1.5 B4:1.5 | D#4:4 F#4:3'; two(c,(('hn',0,.85),('tb',-12,.6)),28,a,.95,cp=3,sp=.14); two(c,(('bn',-12,.7),('cl',0,.4)),0,a,.65)
    m='B4:2 D5:2 G5:3 | F#5:2 D5:2 A4:3 | C5:2 E5:2 A5:3 | G5:2 F#5:2 E5:3 | G5:2 E5:2 C5:3 | A5:2 E5:2 C5:3 | B5:4 A5:3 | F#5:2 D#5:2 B4:3'; two(c,(('vn',0,.85),('tpv',0,.55),('hn',-12,.6)),56,m,.92,cp=2,sp=.13); pad(c,[(t-56,d,r,p,b) for t,d,r,p,b in H if t>=56],56,.65,parts=('tb','tb','hn'),center=52,g=.36,lo=45,hi=66,cello=False,bass='tu')
    for b in(28,56,84): crash(c,b,.4)
    swellc(c,56,.3,1.6); c.done('krell',-14)
def in_krell():
    c=Cue(60,7,tail=3,seed=222,hall=Hall(2.4)); c.note(I('cb'),0,4,28,.6,g=1.,swell=(.4,.8,1.3)); [c.hit(VP+'varWood/wood_click_f.wav',.1+i*.2,.12+.02*i,.4,-.4+.2*(i%5)) for i in range(12)]
    for i,(t,m) in enumerate(((.8,52),(1.3,55),(1.8,58),(2.3,61))): c.note(I('vatr'),t,4.2-t-.1,m,.35+.08*i,g=.5,swell=(.6,.8,1.3)); c.note(I('hn'),t,.5,m,.6+.1*i,g=.5,cp=2); c.hit(P+'Anvil_Hit1_v2_Sum.wav',t,.1,.6,-.4+i*.27); taiko(c,t,.4+.15*i,.7)
    n=18
    for i in range(n): t=2.9+1.2*i/n; c.note(I('vnsp'),t,.08,64+[0,3,6,9][i%4]+(i//4)*3,.6+.02*i,g=.55); taiko(c,t,.25+.035*i,.5,.3 if i%2 else -.3)
    swellc(c,4.2,.45,1.2); hit(c,4.2,[40,55,59,61],1.,1.1,1.6); [c.note(I('tbst'),t,.15,40,1.,g=.7) for t in(5.2,5.35,5.5)]; dun(c,5.9,40,1.,.9,cr=.7); c.done('in_krell',-14)
# ---------- 4. Darth Revan: one tune, light then dark ----------
def malak():
    c=Cue(92,96,loop=True,tail=6,seed=231,hall=Hall(3.1)); A=chords('Db:4 Ab/C:4 Bbm:4 Gb:4 Db:4 Ab:4 Gb:4 Ab:4'); B=chords('Fm:4 Db:4 Bbm:4 C:4 Fm:4 Eb:4 Db:4 C7:4 Fm:4 Db:4 Bbm:4 C:4 Db:4 Eb:4 C:8')
    t1='Ab4:1.5 Db5:.5 F5:2 | Eb5:1.5 Db5:.5 C5:2 | Db5:1.5 F5:.5 Ab5:2 | Gb5:1 F5:1 Db5:2 | Ab5:1.5 Gb5:.5 F5:2 | Eb5:1.5 F5:.5 C5:2 | Bb4:1 Db5:1 Gb5:2 | Eb5:4'
    pad(c,A,0,.4,parts=('oo','oo'),center=60,g=.5,cello=False,bass=None,swell=(.7,1,.8)); pad(c,A,0,.35,center=60,g=.5,swell=(.75,1,.85)); arp(c,A,0,'hp',pat=(0,2,1,3,2,4,3,2),step=.5,base=53,v=.45,g=.5,span=5); arp(c,A,16,'ce',pat=(3,1,2,0),step=.5,base=72,v=.35,g=.22,span=4); c.mel(I('vn'),0,t1,.55,g=.8,swell=(.8,1,.9)); c.mel(I('hn'),16,'Ab4:1.5 Gb4:.5 F4:2 | Eb4:1.5 F4:.5 C4:2 | Bb3:1 Db4:1 Gb4:2 | Eb4:4',.5,g=.5,cp=2)
    for b in(8,16,24): timp(c,b,41,.35,.4)
    swellc(c,32,.45,2.6); troll(c,28,4,41,.1,1.,.7); snroll(c,30,2,.1,.8,.32)
    t2='C5:1.5 F5:.5 Ab5:2 | F5:1.5 Eb5:.5 Db5:2 | Db5:1.5 F5:.5 Bb5:2 | G5:1 E5:1 C5:2 | Ab5:1.5 G5:.5 F5:2 | G5:1.5 Ab5:.5 Bb5:2 | Ab5:1 F5:1 Db5:2 | E5:4'
    t3='C5:1.5 F5:.5 Ab5:2 | F5:1.5 Eb5:.5 Db5:2 | Bb5:1.5 Ab5:.5 F5:2 | G5:1 E5:1 C5:2 | F5:1.5 Ab5:.5 Db5:2 | G5:1.5 Bb5:.5 Eb5:2 | C6:2 Bb5:1 G5:1 | E5:4'
    for b,t in((32,t2),(64,t3)): two(c,(('hn',-12,.95),('tb',-24,.6),('vn',0,.7),('tpv',0,.45 if b==32 else .6)),b,t,.95,cp=3,sp=.15)
    pad(c,B,32,.75,parts=('ch','ch'),center=58,g=.48,lo=48,hi=74,cello=False,bass='tu',bg=.7,swell=(.85,1,.9)); pad(c,B,32,.7,parts=('vatr','vntr'),center=62,g=.34,lo=53,hi=79,cello=False,bass=None); ostc(c,'vcsp',B,32,(0,0,12,0,0,7,0,1),.25,36,.8,.65,(1,.55,.75,.55)); ostc(c,'cb',B,32,(0,),4,28,.8,.7)
    for k in range(16): q=32+k*4; [taiko(c,q+o,v,.9,p) for o,v,p in((0,1,-.2),(1.5,.6,.3),(2,.8,-.2),(3,.5,.3),(3.5,.65,.3))]; timp(c,q,41,.9,.6); timp(c,q+2,48,.7,.5); boom(c,q,.4)
    for b in(32,48,64,80): crash(c,b,.42)
    gong(c,32,.35); c.done('malak',-14)
def malak2(): # the other choice for Malak: the Star Forge as a machine that never stops, a choir over it, and a fallen Jedi's tune in the middle
    c=Cue(108,96,loop=True,tail=6,seed=261,hall=Hall(3.)); A=chords('Fm:8 Db:4 C:4 Fm:8 Gb:4 C:4'); B=chords('Fm:4 Db:4 Bbm:4 C:4 Fm:4 Ab:4 Gb:4 C:4'); M=chords('Db:4 Ab/C:4 Bbm:4 Fm:4 Gb:4 Db:4 Bbm:4 C:4')
    H=A+B+M+B
    ostc(c,'cbsp',H,0,(0,None,0,0,None,0,1,0),.5,29,.85,.9,(1,.6,.8,.6)); ostc(c,'vcsp',H,0,(0,0,12,0,0,13,12,0),.25,41,.6,.5,(1,.5,.85,.5))
    t1='F3:3 Ab3:1 | G3:1.5 F3:.5 C3:2 | Db3:3 F3:1 | E3:4 | F3:3 C4:1 | B3:1.5 Ab3:.5 F3:2 | Gb3:2 Bb3:2 | C4:4'; two(c,(('tb',0,.95),('hn',0,.8),('tb',-12,.5)),0,t1,.92,cp=3,sp=.15)
    t2='C5:2 F5:2 | Ab5:1.5 G5:.5 F5:2 | Db5:1.5 F5:.5 Bb5:2 | G5:1 E5:1 C5:2 | Ab5:2 C6:2 | Eb5:1.5 F5:.5 Ab5:2 | Bb5:1.5 Ab5:.5 Gb5:2 | E5:1 G5:1 C6:2'
    for b,v in((32,.88),(80,.98)):
        q=t2 if b==32 else ' | '.join(t2.split(' | ')[:4]); two(c,(('vn',0,.75),('hn',-12,1.),('tb',-24,.6),('tpv',0,.5)),b,q,v,cp=3,sp=.15)
    pad(c,B,32,.8,parts=('ch','ch'),center=58,g=.5,lo=48,hi=74,cello=False,bass='tu',bg=.7,swell=(.85,1,.9)); pad(c,B[:4],80,.9,parts=('ch','ch'),center=60,g=.58,lo=48,hi=76,cello=False,bass='tu',bg=.8,swell=(.85,1,.9))
    for k in range(4):
        for o in(0,1.5,3): chant(c,k*4+16+o,41 if k<3 else 36,.85,.4,.42)
    M1=M[:4]; pad(c,M1,64,.45,parts=('oo','oo'),center=60,g=.55,cello=False,bass=None,swell=(.7,1,.8)); arp(c,M1,64,'hp',pat=(0,2,1,3,2,4,3,2),step=.5,base=53,v=.5,g=.55,span=5); c.mel(I('vn'),64,'Ab4:1.5 Db5:.5 F5:2 | Eb5:1.5 Db5:.5 C5:2 | Db5:1.5 F5:.5 Bb5:2 | Ab5:4',.7,g=.9); c.mel(I('fl'),64,'Ab4:1.5 Db5:.5 F5:2 | Eb5:1.5 Db5:.5 C5:2 | Db5:1.5 F5:.5 Bb5:2 | Ab5:4',.5,tr=12,g=.35)
    for k in range(24):
        q=k*4; soft=16<=k<20; g=.5 if soft else 1.
        for o,v,p in((0,1,-.2),(1.5,.65,.3),(2,.5,.2),(3,.85,-.2),(3.5,.6,.3)): taiko(c,q+o,v*g,.95*g,p)
        timp(c,q,41,1.*g,.75*g); boom(c,q,.6*g)
        for o,r in((1,.9),(3,.72)): c.hit(P+'Anvil_Hit1_v2_Sum.wav',q+o,.13*g,.6,.35 if o==1 else -.35,r=r)
        if k>=8 and not soft: sn(c,q+1,.5,.3); sn(c,q+3,.7,.34); [sn(c,q+3.5+i*.25,.35,.24) for i in(0,1)]
    for b in(0,16,32,48,80): crash(c,b,.4)
    gong(c,0,.28); gong(c,32,.32); swellc(c,32,.45,2.4); swellc(c,80,.5,2.6); troll(c,76,4,41,.15,1.,.75); snroll(c,30,2,.1,.85,.34); snroll(c,78,2,.1,.9,.36); c.done('malak2',-14)
def in_malak():
    c=Cue(60,7,tail=4,seed=232,hall=Hall(3.4)); [c.note(I('oo'),0,2,m,.4,g=.5,swell=(.3,1,.9)) for m in(56,61,65)]; c.note(I('cb'),0,4,29,.5,g=.9,swell=(.3,.8,1.3)); gliss(c,1.2,.7,65,92,[1,5,8],.5,.5); chimes(c,1.2,.2,'windchimes_fastAsc1'); [c.note(I('vn'),1.2,.9,m,.5,g=.5,swell=(.5,1,.7)) for m in(73,77,80)]
    [c.note(I('tb'),2.,1.,m,.95,g=.6,cp=2,swell=(.7,1,1.2)) for m in(41,44,48)]; [c.note(I('ch'),2.,1.,m,.9,g=.5) for m in(41,53,56)]; boom(c,2.,.7); troll(c,2.,1.,41,.3,1.,.8)
    c.hit(P+'Anvil_Hit1_v2_Sum.wav',3,.2,.7,0); boom(c,3,.6); c.note(I('vntr'),3,1.2,84,.4,g=.5,swell=(.4,.7,1.4)); c.note(I('vntr'),3,1.2,85,.4,g=.4,swell=(.4,.7,1.4)); riser(c,3.1,4.2,80,1200,.3); swellc(c,4.2,.5,1.1)
    hit(c,4.2,[41,56,60],1.,1.1,2.4); [c.note(I('ch'),4.2,2.2,m,1.,g=.55) for m in(53,60,65,68)]; gong(c,4.2,.35); c.mel(I('hn'),4.8,'C4:.4 F4:.2 Ab4:1.2',.95,g=.8,cp=3); c.done('in_malak',-14)
# ---------- 5. Yoda: small, quick, and enormous ----------
def yaddle():
    c=Cue(112,96,loop=True,tail=5,seed=241,hall=Hall(2.4)); A=chords('G:4 C:4 Em:4 D:4 G:4 C:4 Am7:4 D:4'); B=chords('Em:4 C:4 G/B:4 D:4 Em:4 Am:4 C:4 D:4'); C2=chords('G:4 D/F#:4 Em:4 C:4 G/B:4 C:4 Am7:4 D:4')
    a='G4:1 D5:1.5 B4:.5 G4:1 | A4:.5 B4:.5 C5:2 E5:1 | D5:1 B4:1.5 A4:.5 G4:1 | A4:4 | G4:1 D5:1.5 B4:.5 G5:1 | E5:.5 D5:.5 C5:2 E5:1 | D5:1 C5:1 B4:1 A4:1 | D5:4'
    c.mel(I('cl'),0,a,.55,g=.75); c.mel(I('fl'),16,'G5:1 D6:1.5 B5:.5 G5:1 | E5:.5 D5:.5 C5:2 E5:1 | D5:1 C5:1 B4:1 A4:1 | D5:4',.55,g=.55); ostc(c,'vapz',A,0,(0,7,3,7),.5,55,.5,.6,(1,.6,.7,.6)); ostc(c,'cbpz',A,0,(0,None,7,None),1,31,.7,.8); arp(c,A,0,'ce',pat=(3,1,2,0,1,3,2,1),step=.5,base=74,v=.32,g=.2,span=4); pad(c,A,16,.35,center=60,g=.36)
    b_='E5:1.5 F#5:.5 G5:1 B5:1 | A5:1.5 G5:.5 E5:2 | D5:1 G5:1 B5:1.5 A5:.5 | F#5:4 | G5:1.5 F#5:.5 E5:1 B4:1 | C5:1 E5:1 A5:2 | G5:1 E5:1 C5:1 G5:1 | A5:4'; two(c,(('vn',0,.8),('hn',-12,.7)),32,b_,.75,cp=2,sp=.12); ostc(c,'vcsp',B,32,(0,7,12,7),.25,40,.6,.5,(1,.5,.7,.5)); ostc(c,'vasp',B,32,(0,7,3,7),.25,52,.55,.42,(1,.5,.7,.5)); pad(c,B,32,.45,parts=('oo','oo'),center=60,g=.34,cello=False)
    tutti(c,64,a,C2,.88,.9); c.mel(I('fl'),64,a,.7,tr=12,g=.4); ostc(c,'vnsp',C2,64,(0,3,7,3),.25,67,.55,.34,(1,.5,.7,.5)); c.mel(I('xy'),80,'G5:1 D6:1.5 B5:.5 G5:1 | E5:.5 D5:.5 C5:2 E5:1',.4,g=.14)
    for k in range(24):
        q=k*4
        if k<8: c.hit(VP+'varWood/wood_click_f.wav',q+1,.12,.3,-.3); c.hit(VP+'varWood/wood_click_f.wav',q+3,.12,.3,.3); timp(c,q,43,.3,.4)
        else: [taiko(c,q+o,v*(1 if k>=16 else .7),.7,p) for o,v,p in((0,1,-.2),(1.5,.55,.3),(2.5,.6,.3),(3,.75,-.2))]; timp(c,q,43,.7,.55); timp(c,q+2,50,.55,.45); sn(c,q+1,.35,.28); sn(c,q+3,.5,.3)
    for b in(32,64,80): crash(c,b,.38)
    swellc(c,32,.25,2.); swellc(c,64,.4,2.2); troll(c,60,4,50,.1,1.,.6); gliss(c,63,1,62,98,[7,11,2],.5,.5); c.done('yaddle',-14)
def in_yaddle():
    c=Cue(60,7,tail=4,seed=242,hall=Hall(3.)); c.mel(I('ce'),.2,'G5:.4 D6:.6 B5:.2 G5:.8',.5,g=.5); c.mel(I('fl'),1.4,'D5:.3 G5:.3 B5:.8',.45,g=.5); [c.note(I('oo'),.4,3.2,m,.4,g=.42,swell=(.2,.7,1.3)) for m in(55,62,67)]; c.note(I('cb'),0,3.6,31,.5,g=.9,swell=(.2,.7,1.4)); c.note(I('vctr'),1.4,2.2,43,.4,g=.6,swell=(.2,.7,1.4)); troll(c,1.8,1.8,43,.1,.9,.8); [c.note(I('hn'),1.8+i*.45,1.8-i*.45,m,.6,g=.5,cp=2,swell=(.4,.9,1.2)) for i,m in enumerate((55,59,62,66))]
    swellc(c,4.3,.5,1.5); gliss(c,3.7,.6,62,98,[7,11,2],.6,.6); hit(c,4.3,[43,59,62],.95,1.05,2.2); [c.note(I('ch'),4.3,2.,m,.9,g=.45) for m in(55,62,67,71)]; c.mel(I('hn'),4.6,'G4:.4 D5:.6 B4:.2 G4:1',.9,g=.8,cp=3); c.done('in_yaddle',-14)
# ---------- 6. Darth Vader: weight. Then Anakin: the same notes, running ----------
def plagueis():
    c=Cue(76,64,loop=True,tail=7,seed=251,hall=Hall(3.4)); H=chords('F#m:8 D:4 C#:4 F#m:8 G:4 C#:4 Bm:4 G:4 F#m:4 C#:4 D:4 G:4 C#:8')
    pad(c,H,0,.8,parts=('ch','ch'),center=54,g=.55,lo=44,hi=70,cello=False,bass='tu',bg=.8,swell=(.8,1,.85)); pad(c,H,0,.75,parts=('vatr','vntr'),center=61,g=.34,lo=52,hi=78,cello=False,bass=None)
    a='F#3:3 C#3:1 | A3:1.5 G3:.5 F#3:2 | D3:3 F#3:1 | G#3:2 C#3:2'; two(c,(('tb',0,.9),('hn',0,.7),('tu',-12,.6)),0,a,.95,cp=3,sp=.16); two(c,(('tb',0,.8),('hn',12,.8),('tu',-12,.6)),16,'F#3:3 C#3:1 | A3:1.5 G3:.5 F#3:2 | G3:2 B3:2 | C#4:2 G#3:2',1.,cp=3,sp=.16)
    m='D5:3 C#5:.5 B4:.5 | B4:2 G4:2 | A4:3 G#4:.5 F#4:.5 | G#4:4 | F#5:3 E5:.5 D5:.5 | D5:2 B4:2 | C#5:2 F5:2 | G#5:4'; two(c,(('vn',0,.9),('vn',-12,.6),('hn',-12,.8),('tpv',0,.4)),32,m,.92,cp=3,sp=.14)
    ostc(c,'vcsp',H,0,(0,0,0,0,0,0,1,0),.25,37,.75,.6,(1,.5,.7,.5)); ostc(c,'cb',H,0,(0,None),2,30,.9,.9)
    for k in range(16):
        q=k*4; [boom(c,q+o,g) for o,g in((0,.8),(2.5,.5))]; [taiko(c,q+o,v,.95,p) for o,v,p in((0,1,-.2),(1,.5,.3),(2.5,.9,-.2),(3,.5,.3),(3.5,.7,.3),(3.75,.55,.2))]; timp(c,q,42,1.,.75); timp(c,q+2.5,42,.85,.65); c.hit(P+'Anvil_Hit1_v2_Sum.wav',q+1,.07,.7,.4)
    for b in(0,16,32,48): crash(c,b,.4); gong(c,b,.22)
    swellc(c,32,.4,2.6); troll(c,58,6,49,.2,1.,.6); c.done('plagueis',-13.5)
def in_plagueis():
    c=Cue(60,7.4,tail=4,seed=252,hall=Hall(3.6)); c.note(I('cb'),0,4.4,30,.5,g=1.,swell=(.3,.8,1.3)); c.note(I('vctr'),1.8,2.6,42,.4,g=.6,swell=(.3,.8,1.4)); [c.note(I('ch'),2.2,2.3,m,.6,g=.45,swell=(.4,.8,1.4)) for m in(42,49,55)]
    dun(c,3.2,42,1.,1.1,cr=.5); dun(c,3.9,42,1.,1.2,cr=.5); swellc(c,4.6,.5,1.2); troll(c,4.0,.6,42,.3,1.,.8); hit(c,4.6,[42,57,61,55],1.,1.15,2.6); [c.note(I('ch'),4.6,2.5,m,1.,g=.6) for m in(42,54,61,66,69)]; gong(c,4.6,.4); two(c,(('tb',0,.9),('hn',12,.7)),5.2,'F#3:.7 C#3:.2 G3:1.1',1.,cp=3,sp=.16); c.done('in_plagueis',-13.5)
for n in sys.argv[1:]: globals()[n]()
