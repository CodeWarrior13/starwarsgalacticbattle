# Round 3: Full Throttle's own two sounds, and the city getting ready for the show.
from sfx2 import *
import sfx2
def engine(d,f0,f1,shape=1.6,seed=4,pops=.5): # a big two-stroke: each firing is a thud with a bark on top, the rate climbs
    g=np.random.default_rng(seed); n=int(d*SR); x=np.zeros((n,2)); t=0.
    while t<d-.02:
        k=t/d; f=f0*(f1/f0)**(k**shape); L=int(min(.09,1.7/f)*SR); q=np.arange(L)/SR; a=(.45+.55*k)*g.uniform(.8,1.1)
        th=np.sin(2*np.pi*(58+40*k)*q*(1+.5*np.exp(-q/.006)))*np.exp(-q/(.022))
        bk=bp(g.standard_normal((L,2)),180+240*k,1300+2600*k)*np.exp(-q/.012)[:,None]; bk=nrm(bk); y=st2(th,g.uniform(-.15,.15))*.9+bk*pops
        i=int(t*SR); m=min(L,n-i); x[i:i+m]+=y[:m]*a; t+=1/f*g.uniform(.94,1.06)
    return np.tanh(1.7*nrm(x))
def thr_rev(): # 1.81 s: three pulls on the throttle, each higher, then the scream as he comes down
    s=S(2.05,ROOM); s.add(engine(.42,13,34,1.,1),0,.5,.12); s.add(engine(.5,17,52,1.,2),.36,.65,.12); s.add(engine(1.02,24,150,1.25,3,.7),.79,.95,.14)
    q=T(1.0); f=95*(4.4)**(q**1.3); w=np.tanh(2.6*(np.sin(2*np.pi*np.cumsum(f)/SR)+.5*np.sin(2*np.pi*np.cumsum(f*1.503)/SR))); s.add(bp(np.stack([w,w],1),140,2600)*(np.minimum(1,q/.5)**1.5)[:,None],.8,.42,.2)
    s.add(swish(.62,240,1900,.86,2.2),1.2,.6,.2); s.add(env(lp(nz(1.8),130,3),((0,.2),(1.7,1),(1.8,0))),0,.4,.1); HIT['thr_rev']=1.81; s.done('thr_rev',.8,tail=.15,fade=.05)
def thr_slam(): # iron into stone: the block rings, the floor splits, everything that flew up comes down
    s=S(3.6,SHAFT); q=T(1.1); s.add(np.sin(2*np.pi*np.cumsum(31+78*np.exp(-q/.045))/SR)*np.exp(-q/.34),0,1.1,.1); s.smp(BDR+'ff_1.wav',0,.9,.45,r=.7); s.smp(VP+'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav',0,.9,.4,r=.6)
    s.add(lp(nz(.9),520)*np.exp(-T(.9)/.11)[:,None],0,1.,.45); s.add(bp(nz(.09),900,8500)*np.exp(-T(.09)/.011)[:,None],0,.8,.3); s.smp(P+'Anvil_Hit1_v1_Sum.wav',.004,.42,.35,r=.42,cut=1.4,fade=1.); s.smp(P+'Anvil_Hit1_v1_Sum.wav',.012,.2,.35,r=.63,cut=.8,fade=.6)
    g=np.random.default_rng(12) # the crack running through the floor
    for i in range(16): t=.05+.42*(i/16)**1.25; L=.035+.05*g.random(); s.add(st2(bp(nz(L),260+900*g.random(),2600+2500*g.random())[:,0]*np.exp(-T(L)/.009),g.uniform(-.9,.9)),t,.5*(1-i/22),.4)
    s.add(env(lp(nz(1.9),190,3),((0,1),(.4,.75),(1.9,0))),.03,.7,.4)
    for i in range(26): t=.55+g.beta(1.3,2.4)*1.9; L=.05+.05*g.random(); f=g.uniform(130,620); s.add(st2((np.sin(2*np.pi*f*T(L))+.8*bp(nz(L),f*2,f*7)[:,0])*np.exp(-T(L)/(.008+.012*g.random())),g.uniform(-.9,.9)),t,g.uniform(.06,.26)*np.exp(-(t-.55)/1.4),.4)
    s.add(engine(.5,30,12,1.,9,.4),.9,.16,.4); HIT['thr_slam']=.008; s.done('thr_slam',.92,tail=1.)
def city_land(): # 4.6 s: speeders come down past you and set down on the roofs, one after another
    s=S(4.8,CITY); g=np.random.default_rng(31)
    for i,(t,p) in enumerate(((0,-.7),(.55,.6),(1.15,-.25),(1.8,.8),(2.45,.1))):
        d=1.75; q=T(d); f=(210+30*i)*np.interp(q,[0,1.1,1.5,1.75],[1.25,.72,.6,.3]); h=np.sin(2*np.pi*np.cumsum(f)/SR)+.5*np.sin(2*np.pi*np.cumsum(f*2.01)/SR)+.35*np.sin(2*np.pi*np.cumsum(f*3.02)/SR); e=np.interp(q,[0,.5,1.35,1.75],[0,1,.55,0]); a=.34*(1-.1*i)
        s.add(st2(np.tanh(1.2*h)*e*(1+.18*np.sin(2*np.pi*23*q)),p),t,a*.55,.55); s.add(st2((bp(nz(d),220,1500)[:,0])*e,p),t,a,.5); s.add(st2((bp(nz(.34),900,5200)[:,0])*np.interp(T(.34),[0,.05,.34],[0,1,0]),p),t+1.42,a*.42,.4); q2=T(.3); s.add(st2(np.sin(2*np.pi*(72-6*i)*q2)*np.exp(-q2/.05),p*.6),t+1.4,a*1.2,.4)
    s.done('city_land',.5,tail=1.2,fade=.6)
FL=[.06,.12,.2,.27,.36]
def city_dark(): # the grid lets go: a breaker, the lights stutter (same moments as on screen), a long wind-down
    s=S(3.1,CITY); g=np.random.default_rng(5)
    for i,k in enumerate(FL): 
        t=k*2.6; dn=i%2==0; L=.075 if dn else .13; h=np.sign(np.sin(2*np.pi*(98 if dn else 120)*T(L)))*.6+bp(nz(L),1800,7000)[:,0]*.6; s.add(st2(bp(np.stack([h,h],1),90,5200)[:,0]*np.interp(T(L),[0,.004,L*.7,L],[0,1,.8,0]),(-1)**i*.45),t,.26,.35); s.smp(W+'wood_click_mp.wav',t,.34 if dn else .16,.4,r=.42)
    q=T(2.); f=190*np.exp(-q/.85)+26; s.add((np.tanh(1.8*np.sin(2*np.pi*np.cumsum(f)/SR))+.4*np.sin(2*np.pi*np.cumsum(f*2.5)/SR))*np.interp(q,[0,.03,.4,2.],[0,1,.6,0]),FL[4]*2.6,.6,.45); s.smp(BDR+'ff_1.wav',FL[4]*2.6,.4,.6,r=.62); s.done('city_dark',.6,tail=1.2,fade=.6)
def city_on(): # every window at once
    s=S(2.4,CITY); q=T(1.2); f=44+150*(q/1.2)**.5; s.add(np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR))*np.interp(q,[0,.02,.5,1.2],[0,1,.45,0]),0,.6,.4); s.smp(BDR+'ff_1.wav',0,.8,.5,r=.8); s.smp(W+'wood_click_mp.wav',0,.5,.4,r=.4)
    [s.add(st2(tones([(f_,1),(f_*2,.3)],1.1,.3),(-1)**i*.4),.02+i*.045,.2,.6) for i,f_ in enumerate((293.7,440,587.3,740,880))]; HIT['city_on']=.01; s.done('city_on',.7)
if __name__=='__main__':
    for n in(sys.argv[1:] or 'thr_rev thr_slam city_land city_dark city_on'.split()): globals()[n]()
    json.dump(HIT,open(HERE+'/hits_r3.json','w'))
