# The bosses' own sound effects. Original, all made from noise and sine waves (no recordings of the films). python3.13 sfx28.py <name...>
import sys,os
sys.path.insert(0,os.environ.get('ORCH') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../skins/ny27/music')); os.chdir(sys.path[0])
ARGS=sys.argv[1:]; sys.argv=sys.argv[:1]
from sfx import *
R2=Hall(1.6,.8,seed=15); BIG=Hall(3.2,1.4,seed=19)
def ph(f): return 2*np.pi*np.cumsum(f)/SR
def env(q,a,d): return np.minimum(1,q/a)*np.exp(-np.maximum(0,q-a)/d)
def fit(x,q): return x[:len(q)] if len(x)>=len(q) else np.concatenate([x,np.zeros((len(q)-len(x),)+x.shape[1:])])
def hum(d,f0,bend=None,seed=3): # an energy blade: detuned buzzes beating against each other, moving with the swing
    q=T(d); f=f0*(np.ones(len(q)) if bend is None else np.interp(q,*bend)); x=np.zeros(len(q))
    for m,a in((1,1),(1.012,.8),(2.004,.55),(3.01,.4),(4.03,.22),(5.02,.14)): x+=a*np.sin(ph(f*m)+.4*np.sin(ph(np.full(len(q),50.))))
    z=np.random.default_rng(seed).standard_normal((len(q),2)); return st2(np.tanh(x*.9))+bp(z,900,3800)*.05
def ignite(name,f0,seed):
    s=S(1.5,R2); q=T(1.4); up=np.minimum(1,q/.16); s.add(hum(1.4,f0,([0,.05,.22,1.4],[.35,1.9,1.02,1.]),seed)*(up*np.exp(-np.maximum(0,q-.5)/.4))[:,None],0,.7,.25); s.add(bp(nz(.5),1200,9000)*env(T(.5),.05,.1)[:,None],0,.5,.3); s.add(np.sin(ph(90+260*np.exp(-T(.3)/.04)))*np.exp(-T(.3)/.09),.02,.5,.2); s.done(name,.75)
def b_ignite(): ignite('b_ignite',92,3)
def b_ignite2(): ignite('b_ignite2',122,5)
def swing(name,f0,d,pk,seed,rise=1.7):
    s=S(d+.1,R2); q=T(d); e=np.exp(-((q/d-.42)/.2)**2); s.add(hum(d,f0,([0,d*.42,d],[.8,rise,.75]),seed)*e[:,None],0,.75,.2); s.add(bp(nz(d),500,3600)*e[:,None],0,.35,.25); s.done(name,pk)
def b_swing(): swing('b_swing',104,.42,.62,2)
def b_swing2(): swing('b_swing2',134,.34,.58,4,2.)
def clashx(s,t=0,g=1.,seed=1):
    r=np.random.default_rng(seed); q=T(.7); s.add(bp(r.standard_normal((len(q),2)),1800,12000)*(np.exp(-q/.05)*(1+.8*np.sign(np.sin(2*np.pi*61*q))))[:,None],t,.8*g,.35); s.add(st2(sum(np.sin(2*np.pi*f*q+r.uniform(0,6))*a for f,a in((311,.7),(523,.6),(1370,.4),(2210,.3))))*np.exp(-q/.11)[:,None],t,.45*g,.4); s.add(np.sin(ph(60+140*np.exp(-q/.03)))*np.exp(-q/.09),t,.7*g,.2)
def b_slice(): s=S(.9,R2); s.add(swish(.22,2600,900,.3),0,.3,.2); clashx(s,.03,.9,3); s.done('b_slice',.72)
def b_clash(): s=S(1.6,BIG); clashx(s,0,1.,5); clashx(s,.05,.6,6); q=T(1.3); s.add(hum(1.3,98,None,8)*np.exp(-q/.35)[:,None],0,.4,.4); s.done('b_clash',.85)
def b_whirl(): # four blades spinning up
    s=S(1.9,R2); q=T(1.8); rate=np.interp(q,[0,1.4,1.8],[5,15,17]); p=ph(rate); m=(.5+.5*np.sin(p))**3; m2=(.5+.5*np.sin(p+np.pi))**3; h=hum(1.8,104,([0,1.4,1.8],[.9,1.5,1.6]),2); h2=hum(1.8,138,([0,1.4,1.8],[.9,1.45,1.5]),7); e=np.minimum(1,q/.25)*np.minimum(1,(1.8-q)/.12); x=np.stack([(h[:,0]*m+h2[:,0]*m2*.7),(h[:,1]*m2+h2[:,1]*m*.7)],1)*e[:,None]; s.add(x,0,.8,.2); s.add(bp(nz(1.8),500,4200)*(e*(m+m2)*.6)[:,None],0,.35,.25); s.done('b_whirl',.7)
def blast(s,t,g,seed): r=np.random.default_rng(seed); q=T(.35); f=2100*np.exp(-q/.055)+190; s.add(st2(np.tanh(2.2*np.sin(ph(f)))*np.exp(-q/.07)),t,.6*g,.25); s.add(bp(r.standard_normal((len(q),2)),900,8000)*np.exp(-q/.018)[:,None],t,.6*g,.3); s.add(np.sin(ph(52+150*np.exp(-q/.02)))*np.exp(-q/.06),t,.6*g,.15)
def b_twin(): s=S(1.,R2); blast(s,0,1,1); blast(s,.11,.95,2); s.done('b_twin',.72)
def b_shot(): s=S(.8,R2); blast(s,0,1,4); s.done('b_shot',.7)
def b_jet(): # a jetpack lights and climbs
    s=S(2.1,R2); q=T(2.); z=nz(2.); e=np.minimum(1,q/.05)*np.exp(-np.maximum(0,q-.9)/.4); s.add(lp(z,300,3)*(e*(1+.4*np.sin(2*np.pi*37*q)))[:,None],0,.9,.25); s.add(bp(z,700,5200)*(e*np.interp(q,[0,.3,2],[1,.6,.2]))[:,None],0,.55,.3); s.add(bp(nz(.12),500,6000)*np.exp(-T(.12)/.03)[:,None],0,.5,.3); s.done('b_jet',.72)
def b_lock(): # targeting beeps, closer and closer, then a solid tone
    s=S(1.3,ROOM)
    for t,f,d in((0,1180,.06),(.22,1180,.06),(.4,1180,.06),(.54,1180,.05),(.65,1570,.42)): q=T(d); s.add(st2(np.tanh(1.6*np.sin(2*np.pi*f*q))*np.minimum(1,np.minimum(q,d-q)/.004)),t,.4,.2)
    s.done('b_lock',.42)
def b_unlock():
    s=S(.9,ROOM)
    for t,a,b in((0,1500,1100),(.1,1100,700),(.2,700,320)): q=T(.09); s.add(st2(np.tanh(1.5*np.sin(ph(np.interp(q,[0,.09],[a,b]))))*np.minimum(1,(.09-q)/.01)),t,.4,.2)
    s.add(crackle(.5,60,2500,9000,3),.05,.4,.3); s.done('b_unlock',.55)
def b_missile(): # launch, whistle, and the hit at .62
    s=S(2.9,BIG); q=T(.62); s.add(bp(nz(.62),500,5000)*(np.minimum(1,q/.03)*np.interp(q,[0,.62],[.5,1]))[:,None],0,.5,.3); s.add(np.sin(ph(np.interp(q,[0,.62],[900,1900])))*.4*np.minimum(1,q/.05),0,.16,.3); burst(s,.62,1.25,1.); s.add(crackle(1.4,120,1500,8000,6),.7,.3,.4); s.done('b_missile',.88)
def b_fire(): # flamethrower
    s=S(1.8,R2); q=T(1.7); z=nz(1.7); r=np.random.default_rng(3); w=np.interp(q,np.linspace(0,1.7,40),r.uniform(.55,1,40)); e=np.minimum(1,q/.12)*np.minimum(1,np.maximum(0,1.7-q)/.5)*w; s.add(bp(z,140,1500)*e[:,None],0,.8,.2); s.add(bp(z,2000,7500)*(e**2)[:,None],0,.28,.25); s.add(crackle(1.5,140,1800,8000,9,.6),.1,.2,.2); s.done('b_fire',.7)
def b_whip(): s=S(1.,R2); s.add(swish(.3,700,5200,.8),0,.5,.25); s.add(bp(nz(.1),1500,14000)*np.exp(-T(.1)/.012)[:,None],.27,1.,.35); q=T(.5); s.add(bp(nz(.5),2500,9000)*(np.exp(-q/.16)*(np.sin(2*np.pi*88*q)>0))[:,None],.28,.35,.3); s.done('b_whip',.68)
def b_slam(): # the ground breaks
    s=S(3.,BIG); q=T(2.2); s.add(np.sin(ph(30+95*np.exp(-q/.05)))*np.exp(-q/.33),0,1.,.15); s.add(lp(nz(1.6),380)*np.exp(-T(1.6)/.16)[:,None],0,.9,.4); s.add(bp(nz(.5),700,6000)*np.exp(-T(.5)/.03)[:,None],0,.5,.4); g=np.random.default_rng(8)
    for i in range(38):
        t=.06+g.beta(1.2,3)*1.7; d=g.uniform(.02,.07); q=T(d); x=bp(g.standard_normal((len(q),2)),g.uniform(180,700),g.uniform(1200,3600))[:,0]*np.exp(-q/(d*.3)); s.add(st2(x,g.uniform(-.8,.8)),t,g.uniform(.08,.3),.35)
    s.done('b_slam',.92)
def b_roar(): # rough low voice through moving formants
    s=S(2.1,BIG); q=T(1.9); g=np.random.default_rng(4); f=np.interp(q,[0,.15,.7,1.5,1.9],[70,118,126,92,60])*(1+.05*np.interp(q,np.linspace(0,1.9,90),g.standard_normal(90))); p=ph(f)/(2*np.pi); saw=2*(p%1)-1; rough=saw*(1+.8*np.sin(ph(f*.5)))+.5*g.standard_normal(len(q)); x=np.zeros(len(q))
    for lo,hi,a in((260,520,1.),(620,980,.8),(1500,2300,.35),(60,190,.8)): x+=a*nrm(sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),rough))
    s.add(st2(np.tanh(1.6*x)*np.minimum(1,q/.1)*np.minimum(1,(1.9-q)/.6)),0,.9,.4); s.done('b_roar',.82)
def b_heart(): s=S(.8,ROOM); [s.add(np.sin(ph(42+50*np.exp(-T(.3)/.02)))*np.exp(-T(.3)/.07),t,g,.15) for t,g in((0,1.),(.17,.7))]; s.done('b_heart',.7)
def b_drop():
    s=S(1.5,R2); q=T(.5); s.add(hum(.5,110,([0,.5],[1.,.2]),4)*np.exp(-q/.16)[:,None],0,.5,.3)
    for t,g in((.3,1),(.52,.6),(.66,.4),(.75,.25)): s.add(st2(tones([(1240*(1+.02*t),1),(2930,.6),(4610,.35)],.4,.05,.0008)),t,.55*g,.4); s.add(bp(nz(.03),900,8000)*np.exp(-T(.03)/.006)[:,None],t,.4*g,.3)
    s.done('b_drop',.62)
def b_light(): s=S(3.,BIG); [s.add(st2(tones([(f,1),(f*2,.3),(f*3.01,.12)],2.6,.9,.03),p),i*.05,.35,.8) for i,(f,p) in enumerate(((554.4,0),(830.6,-.5),(1108.7,.5),(1661.2,-.2),(2217.5,.3)))]; s.add(swish(.9,700,5000,.5),0,.2,.6); s.done('b_light',.55)
def b_dark(): s=S(3.,BIG); q=T(2.6); s.add(st2(np.tanh(1.8*sum(np.sin(ph(np.interp(q,[0,2.6],[f*1.5,f]))) for f in(43.6,46.2,65.4)))*np.minimum(1,q/.05)*np.exp(-q/.8)),0,.9,.4); s.add(swish(1.1,3800,160,.25),0,.4,.6); s.add(np.sin(ph(34+80*np.exp(-T(1.)/.05)))*np.exp(-T(1.)/.3),0,.8,.2); s.done('b_dark',.78)
def b_storm(): # lightning
    s=S(2.2,R2); g=np.random.default_rng(12); q=T(1.7); gate=np.interp(q,np.linspace(0,1.7,130),(g.random(130)**2)); x=bp(g.standard_normal((len(q),2)),1200,11000)*(gate*(np.sin(2*np.pi*118*q)>-.2)*np.minimum(1,(1.7-q)/.4))[:,None]; s.add(x,0,.7,.35); s.add(st2(np.tanh(3*np.sin(2*np.pi*59*q))*gate*np.minimum(1,(1.7-q)/.4)),0,.4,.25); [burst(s,t,.45,.5) for t in(0,.5,1.05)]; s.done('b_storm',.75)
def b_pebbles():
    s=S(2.9,Hall(2.2)); g=np.random.default_rng(5); q=T(2.6); s.add(lp(nz(2.6),140,3)*(np.minimum(1,q/1.2)*np.minimum(1,(2.6-q)/.4))[:,None],0,.6,.3); [s.add(st2(tones([(g.uniform(700,2600),1)],.09,.014,.0006),g.uniform(-.8,.8)),g.uniform(0,1.4),g.uniform(.05,.2),.5) for _ in range(34)]; s.add(st2(sum(np.sin(2*np.pi*f*q+3*np.sin(2*np.pi*.7*q+i)) for i,f in enumerate((98,147,196)))*np.sin(np.pi*q/2.6)**2),0,.4,.6); s.done('b_pebbles',.55)
def b_force(): # a push: the air leaves, then arrives. Hit at .3
    s=S(2.4,BIG); s.add(swish(.32,2600,200,.85),0,.4,.4); q=T(1.8); s.add(np.sin(ph(36+110*np.exp(-q/.07)))*np.exp(-q/.3),.3,1.,.2); s.add(bp(nz(1.4),120,1500)*np.exp(-T(1.4)/.22)[:,None],.3,.8,.5); s.done('b_force',.85)
def b_guard(): s=S(1.1,R2); s.add(st2(tones([(988,1),(1976,.4),(2960,.25)],.9,.16,.002)),0,.5,.5); s.add(bp(nz(.06),1500,9000)*np.exp(-T(.06)/.012)[:,None],0,.4,.3); s.add(hum(.4,128,([0,.4],[1.6,1.]),2)*np.exp(-T(.4)/.09)[:,None],0,.5,.2); s.done('b_guard',.55)
def b_break(): s=S(2.2,BIG); g=np.random.default_rng(9); [s.add(st2(tones([(f,1),(f*1.51,.5),(f*2.3,.3)],.9,.12,.0006),g.uniform(-.9,.9)),g.beta(1,4)*.6,.32,.5) for f in g.uniform(1500,5600,26)]; s.add(np.sin(ph(48+130*np.exp(-T(.8)/.04)))*np.exp(-T(.8)/.2),0,.9,.2); s.add(bp(nz(.4),1800,12000)*np.exp(-T(.4)/.05)[:,None],0,.6,.5); s.done('b_break',.8)
def b_grip(): # a hand closing on the air
    s=S(1.9,BIG); q=T(1.7); s.add(st2(np.tanh(2*(np.sin(ph(np.interp(q,[0,1.7],[38,62])))+.6*np.sin(ph(np.interp(q,[0,1.7],[57,95])))))*np.minimum(1,q/.5)*np.minimum(1,(1.7-q)/.25)),0,.8,.3); s.add(bp(nz(1.7),200,900)*(np.minimum(1,q/.8)**2*np.minimum(1,(1.7-q)/.2)*(1+.5*np.sin(2*np.pi*21*q)))[:,None],0,.35,.4); g=np.random.default_rng(3); [s.add(st2(tones([(g.uniform(300,900),1)],.07,.012,.0008),g.uniform(-.5,.5)),g.uniform(.4,1.5),.16,.3) for _ in range(16)]; s.done('b_grip',.7)
def b_crack():
    s=S(1.3,R2); g=np.random.default_rng(2)
    for t,v in((0,1),(.03,.5),(.07,.35),(.16,.2),(.24,.25)): q=T(.05); s.add(bp(g.standard_normal((len(q),2)),900,11000)*np.exp(-q/.007)[:,None],t,v,.4)
    s.add(st2(tones([(620,1),(1470,.5)],.2,.03,.0008)),0,.5,.35); s.add(np.sin(ph(60+90*np.exp(-T(.3)/.02)))*np.exp(-T(.3)/.06),0,.7,.2); s.done('b_crack',.75)
def b_sleep(): # an old art: a slow bell falls, and a heartbeat slows down underneath it
    s=S(3.6,BIG); [s.add(st2(tones([(f,1),(f*2.01,.25),(f*2.99,.1)],2.6,.8,.02),p),t,.34,.8) for t,f,p in((0,739.99,-.4),(.28,587.33,.4),(.6,493.88,-.3),(1.0,369.99,.3),(1.5,293.66,0))]
    for t,g in((0,1.),(.42,.85),(.96,.7),(1.7,.5)): q=T(.35); s.add(np.sin(ph(40+44*np.exp(-q/.02)))*np.exp(-q/.09),t,g,.2)
    q=T(3.2); s.add(bp(nz(3.2),180,700)*(np.sin(np.pi*q/3.2)**2)[:,None],0,.16,.6); s.done('b_sleep',.6)
def b_raise(): # life pulled back into someone: everything runs in, then a heart starts
    s=S(3.,BIG); q=T(1.05); up=(q/1.05)**2.4; s.add(st2(sum(np.sin(ph(np.interp(q,[0,1.05],[f*.5,f]))) for f in(220.,277.2,329.6,440.))*up*np.minimum(1,(1.05-q)/.02)),0,.3,.6); s.add(bp(nz(1.05),500,6000)*(up*np.minimum(1,(1.05-q)/.02))[:,None],0,.4,.4)
    q=T(1.6); s.add(np.sin(ph(38+100*np.exp(-q/.05)))*np.exp(-q/.28),1.05,1.,.2); s.add(st2(tones([(440,1),(554.4,.7),(659.3,.6),(880,.3)],1.7,.5,.006)),1.05,.28,.8); q=T(.3); s.add(np.sin(ph(42+50*np.exp(-q/.02)))*np.exp(-q/.07),1.5,.8,.15); s.done('b_raise',.8)
def b_glass(): # a tank cracks and lets go: glass, then a rush of water
    s=S(2.8,R2); g=np.random.default_rng(31); burst(s,.02,.7,.6)
    for _ in range(46): f=g.uniform(1900,7800); s.add(st2(tones([(f,1),(f*1.47,.5),(f*2.21,.25)],.5,.06,.0005),g.uniform(-.9,.9)),.02+g.beta(1,3.4)*.95,g.uniform(.06,.24),.4)
    q=T(2.); lf=bp(nz(2.),220,2600)*(np.minimum(1,q/.09)*np.exp(-np.maximum(0,q-.3)/.45)*(1+.35*np.sin(2*np.pi*9*q)*np.sin(2*np.pi*3.3*q)))[:,None]; s.add(lf,.08,.75,.35); s.add(lp(nz(1.),240)*np.exp(-T(1.)/.2)[:,None],.06,.7,.2); s.done('b_glass',.8)
def b_volley(): # two rifles open up together
    s=S(1.9,R2); g=np.random.default_rng(17); [blast(s,t+g.uniform(-.015,.015),.62+g.uniform(0,.3),40+i) for i,t in enumerate((0,.05,.2,.27,.4,.48,.62,.7,.86,.92))]; s.done('b_volley',.8)
def b_hammer(): # an electrohammer lands: iron, ground, and the charge running out through it
    s=S(2.2,R2); q=T(1.2); s.add(np.sin(ph(40+120*np.exp(-q/.04)))*np.exp(-q/.22),0,1.,.15); s.add(st2(tones([(331,1),(873,.7),(1487,.5),(2310,.3)],.7,.09,.0008)),0,.42,.35); s.add(bp(nz(.2),900,8000)*np.exp(-T(.2)/.018)[:,None],0,.55,.3)
    g=np.random.default_rng(23); q=T(1.); gate=np.interp(q,np.linspace(0,1.,80),g.random(80)**2)*np.exp(-q/.34); s.add(bp(g.standard_normal((len(q),2)),1300,9000)*(gate*(np.sin(2*np.pi*120*q)>-.3))[:,None],.03,.7,.3); s.add(st2(np.tanh(3*np.sin(2*np.pi*60*q))*gate),.03,.4,.2); s.done('b_hammer',.85)
def b_drain(): # something being drawn out of the air toward one point
    s=S(2.4,BIG); q=T(1.8); e=np.sin(np.pi*q/1.8)**1.2; s.add(st2(sum(np.sin(ph(np.interp(q,[0,1.8],[f,f*1.5]))+2.4*np.sin(2*np.pi*(5+i)*q)) for i,f in enumerate((110,164.8,233.1)))*e),0,.4,.5); s.add(bp(nz(1.8),600,4200)*(e*(.5+.5*np.sin(ph(np.interp(q,[0,1.8],[6,17])))))[:,None],0,.42,.45); q=T(.6); s.add(np.sin(ph(46+70*np.exp(-q/.04)))*np.exp(-q/.16),1.6,.6,.2); s.done('b_drain',.62)
# ---------- the crews: every trooper has sounds of their own (c_*) ----------
def bolt(s,t,g,seed,hi=2100,lo=190,fd=.055,d=.07,sub=.6,drive=2.2,send=.25): # one blaster shot. hi/lo: where the pitch starts and ends
    r=np.random.default_rng(seed); q=T(max(.35,d*6)); f=hi*np.exp(-q/fd)+lo; s.add(st2(np.tanh(drive*np.sin(ph(f)))*np.exp(-q/d)),t,.6*g,send); s.add(bp(r.standard_normal((len(q),2)),900,8000)*np.exp(-q/.018)[:,None],t,.6*g,send); s.add(np.sin(ph(52+150*np.exp(-q/.02)))*np.exp(-q/.06),t,sub*g,.12)
def servo(s,t,d,a,b,g=.3,seed=1): q=T(d); f=np.interp(q,[0,d*.5,d],[a,b,a*1.1]); e=np.minimum(1,np.minimum(q,d-q)/.02); s.add(st2((np.tanh(1.3*np.sin(ph(f)))+.4*np.sin(ph(f*2.01)))*e*(1+.25*np.sin(2*np.pi*46*q))),t,g,.2)
def clank(s,t,fs,g,d=.12): s.add(st2(tones([(f,1/(i*.5+1)) for i,f in enumerate(fs)],d*6,d,.0006)),t,.5*g,.3); s.add(bp(nz(.05),900,9000)*np.exp(-T(.05)/.008)[:,None],t,.5*g,.3)
def chirp(s,t,n,seed,g=.2,lo=900,hi=3200):
    r=np.random.default_rng(seed)
    for _ in range(n): d=r.uniform(.03,.09); q=T(d); s.add(st2(np.sin(ph(np.interp(q,[0,d],r.uniform(lo,hi,2))))*np.minimum(1,np.minimum(q,d-q)/.004),r.uniform(-.4,.4)),t,g,.3); t+=d+r.uniform(0,.03)
def c_zam(): s=S(2.,BIG); servo(s,0,.1,2600,3200,.12); bolt(s,.1,1.,51,3400,120,.03,.13,1.,3.,.6); s.add(bp(nz(1.),300,3000)*np.exp(-T(1.)/.2)[:,None],.12,.35,.7); s.done('c_zam',.88) # a long rifle: the crack, then its echo off the towers
def c_dart(): s=S(1.2,ROOM); s.add(bp(nz(.05),500,5000)*np.exp(-T(.05)/.01)[:,None],0,.8,.2); s.add(swish(.2,3000,6500,.6),0,.55,.2); clank(s,.17,(2900,4700),.5,.03); q=T(.8); s.add(bp(nz(.8),3500,10000)*(np.minimum(1,q/.05)*np.exp(-q/.25)*(1+.5*np.sin(2*np.pi*23*q)))[:,None],.2,.4,.3); s.done('c_dart',.8)
def c_asn(): # a droid's shock prod
    s=S(1.3,ROOM); servo(s,0,.18,620,1500,.35); g=np.random.default_rng(61); q=T(.45); gate=np.interp(q,np.linspace(0,.45,50),g.random(50)**1.5)*np.exp(-q/.2); s.add(bp(g.standard_normal((len(q),2)),1800,11000)*(gate*(np.sin(2*np.pi*140*q)>-.2))[:,None],.13,.9,.3); s.add(st2(np.tanh(3*np.sin(2*np.pi*70*q))*gate),.13,.5,.2); chirp(s,.55,3,62,.16); s.done('c_asn',.8)
def c_bugs(): # crawlers: a hatch, then hundreds of small legs
    s=S(2.,ROOM); clank(s,0,(480,1310),.5,.05); servo(s,.02,.14,900,500,.2); g=np.random.default_rng(63)
    for i in range(130):
        t=.12+i*.0105+g.uniform(0,.008); d=g.uniform(.004,.012); q=T(d); s.add(st2(bp(g.standard_normal((len(q),2)),g.uniform(1400,3000),g.uniform(4500,9500))[:,0]*np.exp(-q/(d*.3)),g.uniform(-.9,.9)),t,g.uniform(.25,.9)*np.sin(np.pi*min(1,(i+8)/138)),.2)
    q=T(1.2); s.add(bp(nz(1.2),2400,5200)*(np.sin(np.pi*q/1.2)*(np.sin(2*np.pi*31*q)>.2))[:,None],.2,.2,.3); s.done('c_bugs',.75)
def c_probe(): s=S(1.4,R2); chirp(s,0,3,71,.22,300,1100); bolt(s,.26,1.,72,1500,260,.09,.1,.7,3.4,.35); s.done('c_probe',.84) # it mutters, then fires
def c_scan(): # a sweep that wobbles up and down the card, then a tone when it finds what it wants
    s=S(1.6,ROOM); q=T(1.); f=700+420*np.sin(2*np.pi*1.43*q)+90*np.sin(2*np.pi*27*q); s.add(st2(np.sin(ph(f))+.35*np.sin(ph(f*1.503)))*(np.minimum(1,np.minimum(q,1.-q)/.05))[:,None],0,.45,.35); s.add(bp(nz(1.),1200,3800)*(.5+.5*np.sin(2*np.pi*13*q))[:,None],0,.18,.3)
    for t in(.62,.74): w=T(.08); s.add(st2(np.tanh(1.7*np.sin(2*np.pi*1760*w))*np.minimum(1,np.minimum(w,.08-w)/.004)),t,.4,.25)
    s.done('c_scan',.6)
def c_501(): s=S(1.2,R2); bolt(s,0,1,81,2500,230,.045,.075); bolt(s,.13,.95,82,2600,240,.045,.075); clank(s,.3,(1900,3300),.12,.02); s.done('c_501',.84)
def c_212(): s=S(1.3,R2); bolt(s,0,1,83,1800,150,.06,.1,.9); bolt(s,.13,.95,84,1700,145,.06,.1,.9); clank(s,.32,(1500,2700),.12,.02); s.done('c_212',.86)
def c_line(): # boots down, then the line locks together
    s=S(1.4,R2)
    for t,g in((0,.7),(.16,1.)): q=T(.3); s.add(np.sin(ph(58+110*np.exp(-q/.018)))*np.exp(-q/.07),t,.9*g,.2); s.add(bp(nz(.09),300,3400)*np.exp(-T(.09)/.02)[:,None],t,.6*g,.3); clank(s,t+.01,(720,1640,2550),.35*g,.05)
    q=T(.7); s.add(hum(.7,150,([0,.12,.7],[.6,1.3,1.])),.2,.25,.3); s.add(st2(tones([(740,1),(1110,.5)],.8,.2,.01)),.24,.25,.5); s.done('c_line',.8)
def c_forge(): s=S(2.2,BIG); servo(s,0,.22,180,900,.3); bolt(s,.2,1.,85,1200,70,.09,.2,1.4,3.6,.5); s.add(lp(nz(.9),500)*np.exp(-T(.9)/.14)[:,None],.2,.9,.4); s.add(crackle(.8,40,1500,7000,86),.25,.25,.4); s.done('c_forge',.92) # a heavy rifle charges up and kicks
def c_ranks(): # the Forge stamps out another one
    s=S(2.4,BIG); q=T(.6); s.add(np.sin(ph(38+130*np.exp(-q/.04)))*np.exp(-q/.16),0,1.,.2); clank(s,0,(212,547,981,1730),1.2,.2); clank(s,.2,(260,690,1290),.6,.12); q=T(1.4); s.add(st2(np.tanh(1.6*np.sin(ph(np.interp(q,[0,1.4],[70,196]))))*np.sin(np.pi*q/1.4)),.15,.35,.4); s.add(lp(nz(1.2),900)*(np.sin(np.pi*T(1.2)/1.2))[:,None],.2,.35,.4); s.done('c_ranks',.84)
def c_tank(): # bubbles rising in the tank while the life is drawn off
    s=S(2.2,R2); g=np.random.default_rng(91); q=T(1.7); e=np.sin(np.pi*q/1.7); s.add(lp(nz(1.7),420,3)*e[:,None],0,.7,.3); s.add(st2(sum(np.sin(ph(np.interp(q,[0,1.7],[f*1.35,f]))+1.6*np.sin(2*np.pi*(4+i)*q)) for i,f in enumerate((196.,293.7,440.)))*e),0,.22,.5)
    for _ in range(34): d=g.uniform(.03,.08); w=T(d); f=g.uniform(320,1100); s.add(st2(np.sin(ph(np.interp(w,[0,d],[f,f*1.9])))*np.sin(np.pi*w/d),g.uniform(-.7,.7)),g.uniform(0,1.4),g.uniform(.15,.45),.3)
    s.done('c_tank',.7)
def c_huy(): # an old droid: his joints, two careful taps, and a small bolt
    s=S(1.3,R2); servo(s,0,.12,420,700,.3); servo(s,.13,.1,700,380,.28); clank(s,.05,(1180,2320),.3,.05); bolt(s,.27,.9,93,1400,420,.05,.08,.4,1.6,.4); s.add(st2(tones([(1320,1),(1980,.4)],.6,.12,.002)),.28,.25,.5); s.done('c_huy',.78)
def c_fix(): # a ratchet, then the piece clicks home and rings
    s=S(2.,R2); [clank(s,i*.052,(2100+i*60,3900),.35,.012) for i in range(8)]; clank(s,.46,(880,2210),.8,.07); [s.add(st2(tones([(f,1),(f*2,.25)],1.2,.4,.006),p),.48+i*.07,.32,.7) for i,(f,p) in enumerate(((587.3,-.4),(880,.3),(1174.7,0)))]; s.done('c_fix',.7)
def c_remote(): s=S(1.1,ROOM); servo(s,0,.08,1200,2100,.16); [bolt(s,.05+i*.13,.9,95+i,4200,900,.02,.04,.15,1.5) for i in range(3)]; s.done('c_remote',.74) # three light stings
def c_spray(): s=S(1.8,ROOM); servo(s,0,1.,700,1900,.16); g=np.random.default_rng(98); [bolt(s,.05+i*.082+g.uniform(0,.02),g.uniform(.6,1),100+i,g.uniform(3600,4800),g.uniform(800,1100),.02,.04,.12,1.5) for i in range(11)]; s.done('c_spray',.78)
def c_pike(): # a force pike: the hum of it coming round, metal, and the shock
    s=S(1.7,R2); q=T(.34); e=np.exp(-((q/.34-.6)/.25)**2); s.add(st2(np.tanh(1.6*(np.sin(ph(np.interp(q,[0,.34],[210,430])))+.5*np.sin(ph(np.interp(q,[0,.34],[317,640]))))))*e[:,None],0,.45,.2); s.add(swish(.32,700,3600,.8),0,.45,.2); clank(s,.3,(655,1720,2980),1.,.14); g=np.random.default_rng(110); q=T(.6); gate=g.random(60); gate=np.interp(q,np.linspace(0,.6,60),gate**2)*np.exp(-q/.22); s.add(bp(g.standard_normal((len(q),2)),1500,10000)*(gate*(np.sin(2*np.pi*130*q)>-.2))[:,None],.31,.7,.3); s.done('c_pike',.86)
def c_oath(): # the pike's foot strikes the floor and his shield rises
    s=S(2.4,BIG); q=T(.5); s.add(np.sin(ph(46+110*np.exp(-q/.03)))*np.exp(-q/.13),0,1.,.3); clank(s,0,(392,1050,1880),.9,.22); q=T(1.5); s.add(st2(sum(np.sin(ph(np.interp(q,[0,.4,1.5],[f*.75,f,f]))) for f in(196,293.7,392,587.3))*np.sin(np.pi*np.minimum(1,q/1.5))**1.4),.12,.25,.6); s.done('c_oath',.8)
def c_scal(): # a surgical arm: whirr, a very fine cut
    s=S(1.2,ROOM); servo(s,0,.2,1500,2700,.28); q=T(.22); s.add(st2(np.sin(ph(np.interp(q,[0,.22],[5200,7400])))*np.sin(np.pi*q/.22)),.16,.16,.3); s.add(swish(.14,3800,9500,.5),.18,.7,.25); clank(s,.24,(4100,6200),.4,.04); s.done('c_scal',.74)
def c_heal(): # a medical monitor finds its pulse, and life comes back
    s=S(2.3,R2)
    for i,t in enumerate((0,.2,.4)): q=T(.09); s.add(st2(np.sin(2*np.pi*(988 if i<2 else 1318.5)*q)*np.minimum(1,np.minimum(q,.09-q)/.006)),t,.4,.3)
    [s.add(st2(tones([(f,1),(f*2,.3)],1.5,.5,.03),p),.5+i*.06,.3,.8) for i,(f,p) in enumerate(((659.3,-.4),(830.6,.4),(987.8,-.2),(1318.5,.2)))]; s.add(swish(.7,900,5000,.6),.4,.2,.5); s.done('c_heal',.66)
def c_shock(): # the hammer goes into the ground and the charge runs along it
    s=S(2.8,BIG); q=T(1.6); s.add(np.sin(ph(32+110*np.exp(-q/.05)))*np.exp(-q/.32),0,1.,.2); clank(s,0,(287,742,1310),.8,.12); g=np.random.default_rng(120); q=T(1.5); w=np.minimum(1,q/.03)*np.exp(-q/.5); gate=np.interp(q,np.linspace(0,1.5,110),g.random(110)**1.8)*w; s.add(bp(g.standard_normal((len(q),2)),900,8000)*(gate*(np.sin(2*np.pi*90*q)>-.3))[:,None],.05,.85,.4); s.add(st2(np.tanh(3*np.sin(2*np.pi*45*q))*gate),.05,.5,.25); s.done('c_shock',.9)
for n in (ARGS or [k for k in list(globals()) if k.startswith(('b_','c_')) and callable(globals()[k])]): globals()[n]()
