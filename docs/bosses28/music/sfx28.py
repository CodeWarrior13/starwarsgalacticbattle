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
for n in (ARGS or [k for k in list(globals()) if k.startswith('b_') and callable(globals()[k])]): globals()[n]()
