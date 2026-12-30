# Round 5: the update log and the leagues. A soft pop, a card turning up, scrap iron, a coin, and a big stone seal opening.
from sfx3 import *
import sfx3
from sfx4 import bell_
def pop(): # small, round, never tiring
    s=S(.5,ROOM); q=T(.11); f=260+520*np.minimum(1,q/.05); s.add(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q/.03)*np.minimum(1,q/.002),0,.8,.2); s.smp(W+'wood_click_mp.wav',0,.25,.3,r=1.5); HIT['pop']=.01; s.done('pop',.5,tail=.3)
def card(): # a card is slid out and turned face up
    s=S(1.1,ROOM); s.add(bp(nz(.16),1600,7800)*np.interp(T(.16),[0,.1,.16],[0,1,0])[:,None],0,.35,.25); s.smp(W+'wood_click_mp.wav',.15,.55,.35,r=.8); s.add(st2(tones([(587.3,1),(880,.6),(1174.7,.35)],.8,.16)),.15,.34,.6); HIT['card']=.15; s.done('card',.55,tail=.7)
def clank(): # a plate of scrap drops into place and rings
    s=S(1.3,SHAFT); s.smp(P+'Anvil_Hit1_v1_Sum.wav',0,.6,.35,r=.52,cut=.9,fade=.6); s.smp(P+'Anvil_Hit1_v1_Sum.wav',.035,.25,.35,r=.77,cut=.4,fade=.3); s.smp(BDR+'ff_1.wav',0,.55,.4,r=.9); s.add(bp(nz(.05),700,6000)*np.exp(-T(.05)/.01)[:,None],0,.4,.3); HIT['clank']=.01; s.done('clank',.72,tail=.7)
def coin(): # flicked, spinning, caught by the table
    s=S(2.2,ROOM); s.add(st2(bell_(2349.3,1.2)),0,.5,.35)
    for i in range(11): s.add(st2(bell_(1975.5+i*22,.25),(-1)**i*.3),.12+i*.075,.12+.012*i,.3)
    s.add(st2(bell_(1567.98,1.4)),1.0,.6,.4); s.add(st2(bell_(2093,1.2),.2),1.06,.3,.4); s.smp(W+'wood_click_mp.wav',1.,.5,.3,r=.7); HIT['coin']=1.0; s.done('coin',.55,tail=.7)
def seal(): # two great stone halves grind apart and light pours through
    s=S(3.2,Hall(2.6)); q=T(1.1); s.add(bp(nz(1.1),70,620)*np.interp(q,[0,.12,.8,1.1],[0,1,.7,0])[:,None],0,.6,.4); s.smp(BDR+'ff_1.wav',0,.8,.5,r=.7); s.smp(P+'Anvil_Hit1_v1_Sum.wav',0,.2,.4,r=.45,cut=.6,fade=.4)
    [s.add(env(low(m,'hn',2.2,.55),((0,0),(.35,1),(1.3,.8),(2.2,0))),.35,.28,.7) for m in(50,57,62,66,69)]; [s.add(st2(tones([(f_,1),(f_*2,.3)],1.4,.4),(-1)**i*.4),.5+i*.07,.13,.6) for i,f_ in enumerate((587.3,740,880,1174.7,1480))]; HIT['seal']=.02; s.done('seal',.7,tail=1.4)
if __name__=='__main__':
    for n in(sys.argv[1:] or 'pop card clank coin seal'.split()): globals()[n]()
    json.dump({k:v for k,v in HIT.items() if k in 'pop card clank coin seal'.split()},open(HERE+'/hits_r5.json','w'))
