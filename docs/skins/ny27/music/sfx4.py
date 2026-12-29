# Round 4: the lift. It rolls down past the floors, settles, dings, and two heavy brass doors part.
from sfx3 import *
import sfx3
def bell_(f,d=2.6,g=1.): q=T(d); return sum(a*np.sin(2*np.pi*f*r*q)*np.exp(-q/(d*.24*k)) for r,a,k in((1,1,1.),(2.005,.5,.7),(2.76,.32,.45),(4.07,.16,.28),(5.42,.09,.2)))*np.minimum(1,q/.0015)*g
def motor(d,f0,f1): q=T(d); f=np.interp(q,[0,d*.55,d],[f0,(f0+f1)/2,f1]); ph=2*np.pi*np.cumsum(f)/SR; return np.tanh(1.3*(np.sin(ph)+.5*np.sin(2*ph)+.28*np.sin(3.01*ph)))
def lift_ding(): # 0.9 s of travel easing off, the car settles, then ding ding. The first ding is the moment
    s=S(3.6,SHAFT); e=((0,0),(.12,1),(.62,.75),(.86,0)); s.add(env(st2(motor(.88,92,44)),e),0,.4,.3); s.add(env(lp(nz(.88),260,3),e),0,.45,.3)
    for t in(.1,.27,.47,.71): s.smp(W+'wood_click_mp.wav',t,.3,.4,r=.55); s.add(st2(tones([(310,1),(705,.5)],.12,.02)),t,.1,.4)
    s.smp(BDR+'ff_1.wav',.86,.42,.4,r=.8); s.add(bp(nz(.35),400,3200)*np.exp(-T(.35)/.09)[:,None],.88,.16,.4)
    s.add(st2(bell_(1174.7),-.12),.95,.62,.45); s.add(st2(bell_(880.),.12),1.2,.56,.45); HIT['lift_ding']=.95; s.done('lift_ding',.7,tail=1.)
def lift_open(): # latch, rollers running in their track with the light opening up, both leaves hit the stops
    s=S(2.4,SHAFT); s.smp(P+'Anvil_Hit1_v1_Sum.wav',0,.26,.3,r=.72,cut=.35,fade=.25); s.smp(W+'wood_click_mp.wav',.0,.6,.3,r=.4); q=T(.66); v=np.sin(np.pi*np.minimum(1,q/.66))**.7
    s.add(bp(nz(.66),240,2100)*v[:,None],.05,.55,.35); s.add(st2(motor(.66,70,118)*v),.05,.34,.3); g=np.random.default_rng(3)
    for i in range(13): t=.07+.6*(i/13)**.92; s.add(st2(tones([(g.uniform(900,1500),1),(g.uniform(2100,3300),.5)],.09,.014),(-1)**i*.6),t,.13,.4)
    s.smp(P+'Anvil_Hit1_v1_Sum.wav',.69,.34,.4,r=.5,cut=.7,fade=.5); s.smp(BDR+'ff_1.wav',.69,.7,.4,r=.9); s.add(lp(nz(.3),500)*np.exp(-T(.3)/.05)[:,None],.69,.5,.4); s.add(env(bp(nz(1.4),300,1800),((0,0),(.2,.5),(1.4,0))),.55,.12,.6); HIT['lift_open']=.0; s.done('lift_open',.72,tail=.9)
def lift_win(): # a warm little brass and chime turn when the prize lands
    s=S(2.6,Hall(2.4)); [s.add(st2(bell_(f,2.2),(i-1.5)*.25),i*.1,.42,.5) for i,f in enumerate((587.3,740.,880.,1174.7))]; [s.add(env(low(m,'hn',1.5,.6),((0,0),(.05,1),(.8,.7),(1.5,0))),.3,.3,.6) for m in(50,57,62,66)]; s.smp(VP+'varMetal/various/bell_tree_scrape1.wav',.34,.1,.5,cut=1.3); HIT['lift_win']=.02; s.done('lift_win',.62)
def lift_low(): # the losing ride: the motor sags and catches twice, the car drops hard, and one dull cracked bell. No happy ding ding
    s=S(3.4,SHAFT); q=T(.92); sag=np.interp(q,[0,.3,.36,.42,.62,.68,.74,.92],[88,70,48,66,56,34,44,24]); ph=2*np.pi*np.cumsum(sag)/SR; m=np.tanh(1.5*(np.sin(ph)+.55*np.sin(2*ph)+.3*np.sin(3.02*ph)))
    s.add(env(st2(m),((0,0),(.1,1),(.33,.9),(.37,.25),(.44,.85),(.64,.8),(.69,.2),(.76,.7),(.92,0))),0,.42,.35); s.add(env(lp(nz(.92),220,3),((0,0),(.12,1),(.7,.8),(.92,0))),0,.45,.35)
    for t in(.13,.35,.68): s.smp(P+'Anvil_Hit1_v1_Sum.wav',t,.1,.4,r=.5,cut=.22,fade=.18)
    s.smp(BDR+'ff_1.wav',.88,.75,.45,r=.62); s.add(lp(nz(.4),380)*np.exp(-T(.4)/.07)[:,None],.88,.5,.4)
    q=T(1.5); f=np.interp(q,[0,1.5],[1,.965]); ph=2*np.pi*np.cumsum(f)/SR; b=sum(a*np.sin(r*ph)*np.exp(-q/k) for r,a,k in((233.1,1,.34),(247.6,.5,.26),(391,.42,.2),(622,.22,.11),(905,.12,.06)))*np.minimum(1,q/.002)
    s.add(lp(st2(b),1300),.95,.5,.5); HIT['lift_low']=.95; s.done('lift_low',.68,tail=1.)
def lift_fail(): # each jerk of the doors has its own grind, they hit the stops, and the music sinks
    s=S(4.,SHAFT); step=.79/6
    for i in range(6):
        t=(i+1)*step-.045; s.add(bp(nz(.1),180+12*i,1300)*np.interp(T(.1),[0,.02,.07,.1],[0,1,.5,0])[:,None],t,.62,.35); s.add(env(st2(motor(.1,58-3*i,40-2*i)),((0,0),(.02,1),(.1,0))),t,.34,.3); s.smp(P+'Anvil_Hit1_v1_Sum.wav',t+.045,.17,.4,r=.42+.03*(i%2),cut=.3,fade=.24)
    s.smp(BDR+'ff_1.wav',.79,.72,.5,r=.6); s.add(lp(nz(.5),260)*np.exp(-T(.5)/.1)[:,None],.79,.5,.5)
    for t,ms,d in((.52,(50,57),.75),(1.16,(48,55),.75),(1.8,(45,52),1.9)):
        for m in ms: s.add(env(low(m,'hn',d,.5),((0,0),(.09,1),(d*.6,.75),(d,0))),t,.3,.6)
    s.add(env(lp(nz(2.),150,3),((0,1),(2.,0))),.8,.26,.5); HIT['lift_fail']=.0; s.done('lift_fail',.66,tail=1.3)
if __name__=='__main__':
    for n in(sys.argv[1:] or 'lift_ding lift_open lift_win lift_low lift_fail'.split()): globals()[n]()
    json.dump({k:v for k,v in HIT.items() if k.startswith('lift')},open(HERE+'/hits_r4.json','w'))
