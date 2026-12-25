from lib import *
G=np.random.default_rng(7)
def T(d): return np.arange(int(d*SR))/SR
def nz(d): return G.standard_normal((int(d*SR),2))
def bp(x,l,h,o=2): return sosfilt(butter(o,[l,min(h,20000)],'band',fs=SR,output='sos'),x,axis=0)
def lp(x,h,o=2): return sosfilt(butter(o,h,'low',fs=SR,output='sos'),x,axis=0)
def hp_(x,l,o=2): return sosfilt(butter(o,l,'high',fs=SR,output='sos'),x,axis=0)
def st2(m,p=0.): return np.stack([m*np.cos((p+1)*np.pi/4),m*np.sin((p+1)*np.pi/4)],1)*1.3
def nrm(x): return x/(np.abs(x).max()+1e-9)
class S:
    def __init__(s,d,hall=None,seed=1): s.n=int(d*SR); s.d=np.zeros((s.n,2)); s.w=np.zeros((s.n,2)); s.h=hall or Hall(1.4,.6); s.g=np.random.default_rng(seed)
    def add(s,x,t=0.,g=1.,wet=.25):
        if x.ndim==1: x=st2(x)
        i=int(t*SR); n=min(len(x),s.n-i)
        if n>0: s.d[i:i+n]+=nrm(x)[:n]*g; s.w[i:i+n]+=nrm(x)[:n]*g*wet
    def smp(s,p,t=0.,g=1.,wet=.25,r=1.,pan=0.,cut=None,rev=False,fade=.2):
        a=load(p if p[0]=='/' else V+p).copy()
        if r!=1: a=resamp(a,r,int(len(a)/r))
        if cut: a=a[:int(cut*SR)]; q=min(len(a),int(fade*SR)); a=a.copy(); a[-q:]*=np.linspace(1,0,q)[:,None]
        if rev: a=a[::-1].copy()
        s.add(panw(a,pan,1.),t,g,wet)
    def done(s,name,pk=.8,tail=1.2,fade=.25):
        w=s.h(s.w); x=np.zeros((s.n+int(tail*SR),2)); x[:s.n]+=s.d; m=min(len(w),len(x)); x[:m]+=w[:m]; x=hp_(x,24); a=np.abs(x).max(1); k=.55*a.max(); q=np.where(a>k,(k+(a.max()-k)*.6*np.tanh((a-k)/((a.max()-k)*.6+1e-9)))/np.maximum(a,1e-9),1); x*=q[:,None]
        e=np.abs(x).max(1); z=np.nonzero(e>e.max()*.002)[0][-1]; x=x[:z+500]; f=min(len(x)//3,int(fade*SR)); x[-f:]*=np.linspace(1,0,f)[:,None]**1.5; x*=pk/np.abs(x).max()
        wavfile.write(f'{HERE}/out/sfx_{name}.wav',SR,(x*32767).astype(np.int16)); json.dump(dict(dur=round(len(x)/SR,3)),open(f'{HERE}/out/sfx_{name}.json','w')); print(name,round(len(x)/SR,2),flush=True)
def crackle(d,n,l=1800,h=9000,seed=3,dec=1.4):
    g=np.random.default_rng(seed); x=np.zeros((int(d*SR),2)); 
    for t in np.sort(g.beta(1.1,2.2,n)*d*.93):
        k=int(g.uniform(.0015,.006)*SR); b=g.standard_normal(k)*np.exp(-np.arange(k)/(k*.28)); p=g.uniform(-.9,.9); i=int(t*SR); b=st2(b,p)*g.uniform(.25,1)*np.exp(-dec*t/d); m=min(k,len(x)-i); x[i:i+m]+=b[:m]
    return bp(x,l,h)
def burst(s,t=0.,size=1.,g=1.,far=.35): # crack, chest thump, and the echo off the towers
    d=2.6*size; q=T(d); z=np.random.default_rng(int(t*1000)+int(size*77)).standard_normal((len(q),2))
    crack=bp(z,700,9000*(1-far*.6))*np.exp(-q/.018)[:,None]; body=lp(z,420)*np.exp(-q/(.13*size))[:,None]; rum=lp(z,120,3)*(np.exp(-q/(.55*size))*np.minimum(1,q/.03))[:,None]; f=30+60*np.exp(-q/.05); sub=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q/(.24*size))
    s.add(crack,t,.55*g,.5); s.add(body,t,.8*g,.5); s.add(rum,t+.02,.55*g,.5); s.add(sub,t,.75*g,.15)
    for i,(dt,a) in enumerate(((.19,.2),(.34,.13),(.57,.08))): s.add(lp(z[:int(.5*SR)],1500-300*i)*np.exp(-T(.5)/.07)[:,None],t+dt*size**.5,a*g,.6)
def swish(d,f0,f1,shape=.35,w=1.6): 
    n=int(d*SR); q=np.arange(n)/n; z=G.standard_normal((n,2)); o=np.zeros((n,2)); K=9
    for k in range(K): c=f0*(f1/f0)**((k+.5)/K); o+=bp(z,c/w**.5,c*w**.5)*np.exp(-((q*K-k-.5)**2)/1.6)[:,None]
    e=np.where(q<shape,(q/shape)**1.6,((1-q)/(1-shape))**1.3); return o*e[:,None]
def tones(fs,d,dec,a=.004,vib=0.): q=T(d); return sum(A*np.sin(2*np.pi*f*q+vib*np.sin(2*np.pi*5*q))*np.exp(-q/(dec*(fs[0][0]/f)**.4)) for f,A in fs)*np.minimum(1,q/a)
CITY=Hall(2.4,1.4,seed=9); ROOM=Hall(1.1,.5,seed=5); SHAFT=Hall(2.0,.9,seed=8,bright=.7)
def fw_launch(): s=S(1.7,CITY); s.add(lp(nz(.4),240)*np.exp(-T(.4)/.05)[:,None],0,.9,.4); s.add(np.sin(2*np.pi*np.cumsum(48+50*np.exp(-T(.35)/.03))/SR)*np.exp(-T(.35)/.09),0,.8,.2); q=T(1.35); f=700+1500*(q/1.35)**.8; s.add(np.sin(2*np.pi*np.cumsum(f*(1+.006*np.sin(2*np.pi*19*q)))/SR)*np.sin(np.pi*np.minimum(1,q/1.35))**1.2,.12,.1,.6); s.add(swish(1.4,900,5200,.5),.08,.34,.5); s.done('fw_launch',.6)
def fw_burst(): s=S(3.2,CITY); burst(s,0,1.); s.add(crackle(1.6,70,2500,9000,5),.12,.22,.4); s.done('fw_burst',.85)
def fw_crackle(): s=S(3.2,CITY); burst(s,0,.7,.7); s.add(crackle(2.6,420,2200,11000,6,1.0),.16,.7,.4); s.done('fw_crackle',.8)
def fw_willow(): s=S(4.4,CITY); burst(s,0,1.1,.8); q=T(3.8); z=bp(nz(3.8),3500,12000)*(np.minimum(1,q/.3)*np.exp(-q/1.3)*(1+.35*np.sin(2*np.pi*9*q)))[:,None]; s.add(z,.15,.26,.7); s.add(crackle(3.4,150,4000,12000,8,1.),.3,.2,.6); s.done('fw_willow',.8)
def fw_kyber(): s=S(4.2,CITY); burst(s,0,1.,.8); [s.add(st2(tones([(f,1),(f*2.76,.4),(f*5.4,.15)],3.2,1.1),p),.1+i*.09,.3,.7) for i,(f,p) in enumerate(((587.3,-.6),(880,.5),(1174.7,-.2),(1480,.7),(1760,0)))]; s.smp(VP+'varMetal/various/windchimes_fastAsc1.wav',.1,.25,.6); s.done('fw_kyber',.8)
def fw_legend(): s=S(6,CITY); burst(s,0,1.9,1.); burst(s,.28,1.3,.7); burst(s,.5,1.5,.75); s.smp(VP+'varMetal/Gong/gong_hit_ff.wav',.0,.22,.5,cut=4,fade=2); s.add(crackle(3.4,520,2000,10000,12,1.1),.6,.5,.4); s.smp(VP+'drums/bass/bdrum_fff_1.wav',0,.9,.5); s.done('fw_legend',.95)
def lantern_on(): s=S(2.4,Hall(2.6)); s.add(swish(.7,300,2600,.4),0,.35,.4); [s.add(st2(tones([(f,1),(f*2,.35),(f*3.01,.18)],2.,.7),p),.32+i*.08,.35,.6) for i,(f,p) in enumerate(((440,-.3),(587.3,.3),(740,-.1),(880,.2)))]; s.add(lp(nz(.6),500)*np.sin(np.pi*T(.6)/.6)[:,None]**2,.1,.18); s.done('lantern_on',.6)
def pour(): 
    s=S(3.6,Hall(2.6)); g=np.random.default_rng(4); sc=[587.3,659.3,740,880,987.8,1174.7,1318.5,1480,1760,2093]
    for i in range(64): x=i/64; f=sc[min(9,int(x*7+g.integers(0,4)))]*(1 if g.random()<.7 else 2); s.add(st2(tones([(f,1),(f*2.01,.3)],.7,.22),g.uniform(-.8,.8)),.05+x*2.7+g.uniform(0,.03),.1+.12*x,.7)
    s.add(swish(3.1,400,3600,.75,2.),0,.2,.5); s.smp(VP+'varMetal/various/windchimes_asc1.wav',1.4,.2,.6); s.done('pour',.6)
def ignition(): 
    s=S(3.4,CITY); q=T(3.2); z=nz(3.2); e=np.minimum(1,(q/.5)**2)*np.where(q>2.4,np.maximum(0,(3.2-q)/.8),1); s.add(lp(z,260,3)*(e*(1+.35*np.sin(2*np.pi*23*q+3*np.sin(2*np.pi*3*q))))[:,None],.25,.9,.3); s.add(bp(z,500,4200)*(e*(.7+.3*np.abs(np.sin(2*np.pi*11*q))))[:,None],.25,.35,.3); s.add(bp(nz(.3),900,7000)*np.exp(-T(.3)/.05)[:,None],.0,.45,.4); s.add(bp(nz(.3),900,7000)*np.exp(-T(.3)/.04)[:,None],.14,.4,.4); s.add(crackle(2.8,130,600,5000,21,.3),.4,.3); s.done('ignition',.85)
def rocket():
    s=S(6,CITY); q=T(5.6); z=nz(5.6); rise=np.minimum(1,(q/.9)**1.5); far=np.exp(-np.maximum(0,q-1.9)/1.25); s.add(lp(z,190,3)*(rise*far*(1+.3*np.sin(2*np.pi*17*q)))[:,None],0,1.,.35); m=bp(z,400,3800); s.add(m*(rise*np.exp(-np.maximum(0,q-1.6)/.8)*(.75+.25*np.sin(2*np.pi*31*q)))[:,None],0,.5,.4); s.add(crackle(4.4,340,500,4200,22,1.6),.5,.4,.4); f=38+20*q; s.add(np.sin(2*np.pi*np.cumsum(f)/SR)*rise*far,0,.45,.1); s.done('rocket',.95)
def star_in(): s=S(2.6,Hall(3.2)); s.add(swish(.9,6500,1800,.8),0,.16,.6); [s.add(st2(tones([(f,1),(f*2.76,.25),(f*2,.3)],2.,.8),p),.72+d,a,.8) for f,p,d,a in((1174.7,0,0,.5),(1760,-.5,.03,.35),(2349.3,.5,.06,.28),(3520,0,.12,.14))]; s.done('star_in',.6)
def buy(): 
    s=S(1.3,ROOM); g=np.random.default_rng(2)
    for i in range(6): f=g.uniform(3400,6200); s.add(st2(tones([(f,1),(f*1.51,.7),(f*2.3,.4)],.35,.05,.0005),g.uniform(-.5,.5)),i*.05+g.uniform(0,.02),.4,.3)
    s.smp(P+'Triangle6-HitM_v2_rr1_Sum.wav',.3,.35,.4,cut=1.); s.add(bp(nz(.08),500,3000)*np.exp(-T(.08)/.015)[:,None],0,.35); s.done('buy',.6)
def gift(): s=S(1.8,ROOM); s.add(bp(nz(.35),1500,9000)*(np.exp(-T(.35)/.09)*(1+.8*np.sign(np.sin(2*np.pi*38*T(.35)))))[:,None],0,.35); s.add(np.sin(2*np.pi*np.cumsum(180+500*np.exp(-T(.12)/.02))/SR)*np.exp(-T(.12)/.035),.3,.7); [s.add(st2(tones([(f,1),(f*2,.3)],1.2,.4),(i-1.5)*.3),.32+i*.07,.35,.5) for i,f in enumerate((880,1108.7,1318.5,1760))]; s.smp(VP+'varMetal/various/sleighbell1_hit_1.wav',.3,.2,.3); s.done('gift',.65)
def signal():
    s=S(2.6,ROOM); q=T(2.4); st=bp(nz(2.4),1200,5200)*(np.exp(-q/.5)*(.4+.6*(np.sin(2*np.pi*7*q+4*np.sin(2*np.pi*1.7*q))>0)))[:,None]; s.add(st,0,.28,.1)
    for i,(f,t) in enumerate(((880,.35),(1174.7,.48),(880,.61),(1318.5,.74),(1760,1.05),(1318.5,1.2),(1760,1.35))): x=T(.1); s.add((np.sin(2*np.pi*f*x)+.3*np.sin(6*np.pi*f*x))*np.minimum(1,np.minimum(x/.003,(.1-x)/.02)),t,.32,.3)
    s.done('signal',.55)
def tick(): s=S(.7,ROOM); s.smp(VP+'varWood/wood_click_f.wav',0,.8,.4); s.add(tones([(2093,1),(3136,.5)],.25,.05),0,.2,.4); s.done('tick',.6)
def bell(): s=S(6,CITY); [s.add(st2(tones([(146.8*k,a) for k,a in((.5,.5),(1,1),(1.19,.6),(1.56,.5),(2,.9),(2.51,.35),(2.66,.3),(3.01,.3),(4.1,.18),(5.4,.1))],5.6,2.3,.002),0),0,.8,.5)]; s.add(bp(nz(.1),900,6000)*np.exp(-T(.1)/.015)[:,None],0,.25,.4); s.done('bell',.8,fade=1.5)
def dundundun():
    from cues import dun
    c=Cue(60,5,tail=4,seed=3,hall=Hall(2.8)); dun(c,.05,38,.9,.95,cr=.55); dun(c,.75,36,.95,1.,cr=.55); dun(c,1.45,32,1.,1.15,cr=2.2); crash(c,1.45,.5); gong(c,1.45,.4); c.note(I('vntr'),1.45,2.4,80,.7,g=.5); c.note(I('vntr'),1.45,2.4,75,.7,g=.5); c.done('sfx_dundundun',-14)
def laser(s,t,f0=2600,f1=240,d=.32,g=.8,p=0.,wet=.45): q=T(d); f=f1+(f0-f1)*np.exp(-q/(d*.2)); ph=2*np.pi*np.cumsum(f)/SR; x=(np.sin(ph)+.45*np.sin(2.01*ph)+.3*np.sin(.5*ph)); x=np.tanh(1.8*x)*np.exp(-q/(d*.36))*np.minimum(1,q/.0015); s.add(st2(x,p),t,g,wet); s.add(bp(nz(.09),1200,9000)*np.exp(-T(.09)/.014)[:,None],t,.45*g,.4); s.add(np.sin(2*np.pi*np.cumsum(50+140*np.exp(-T(.25)/.02))/SR)*np.exp(-T(.25)/.06),t,.55*g,.2)
def heavyshot(): s=S(2.4,SHAFT); s.add(swish(.55,180,2600,.95),0,.35); q=T(.55); s.add(np.sin(2*np.pi*np.cumsum(90+500*(q/.55)**2)/SR)*(q/.55)**2,0,.25); laser(s,.55,1800,110,.55,1.); burst(s,.86,.8,.75,.5); s.done('heavyshot',.9)
def salvo(): s=S(2.4,SHAFT); [laser(s,i*.13,2700-120*(i%3),260,.26,.7,(-.6,.6,-.2,.3,0)[i%5]) for i in range(8)]; [burst(s,.2+i*.26,.5,.42,.5) for i in range(4)]; s.done('salvo',.9)
def growl():
    s=S(2.6,SHAFT); q=T(1.9); f=52+30*np.sin(np.pi*q/1.9)+6*np.sin(2*np.pi*6.3*q); ph=np.cumsum(f)/SR; saw=2*(ph%1)-1; am=.6+.4*np.sin(2*np.pi*(27+6*np.sin(2*np.pi*1.3*q))*q); z=G.standard_normal(len(q)); x=np.tanh(2.6*(saw*am+.35*z*am)); F=np.zeros_like(x)
    for c,w,a in((240,90,1.),(620,180,.8),(1250,320,.45),(2500,900,.2)): F+=sosfilt(butter(2,[c-w,c+w],'band',fs=SR,output='sos'),x)*a
    s.add(F*np.sin(np.pi*np.minimum(1,q/1.9))**.6,0,.9,.45); s.add(lp(nz(1.9),110,3)*(np.sin(np.pi*q/1.9)**.7)[:,None],0,.45); s.done('growl',.85)
def bite(): s=S(2.0,SHAFT); [s.add(swish(.16,2400,900,.3),i*.11,.5,.4) for i in range(3)]; [s.add(bp(nz(.09),900,7000)*np.exp(-T(.09)/.02)[:,None],.06+i*.11,.5,.4) for i in range(3)]; s.smp(VP+'drums/other/ethnic/giant/hand/EthnicLargeHand_hit_ff_1.wav',.4,1.,.4); s.add(lp(nz(.3),700)*np.exp(-T(.3)/.05)[:,None],.4,.7,.4); s.done('bite',.85)
def slam(): s=S(3.,SHAFT); s.add(swish(.4,200,700,.9),0,.35); s.smp(P+'BrakeDrum1_Hammer_v3_rr1_Sum.wav' if os.path.exists(V+P+'BrakeDrum1_Hammer_v3_rr1_Sum.wav') else VP+'varMetal/various/brake_fff.wav',.38,.5,.5,r=.5); s.smp(P+'Anvil_Hit1_v3_Sum.wav',.385,.4,.5,r=.42,cut=1.6); s.smp(VP+'drums/bass/bdrum_fff_1.wav',.38,1.,.5); s.add(lp(nz(.5),900)*np.exp(-T(.5)/.09)[:,None],.38,.8,.5); s.add(crackle(.9,46,400,3000,31,1.),.48,.4,.4); s.done('slam',.95)
def flyby():
    s=S(3.4,CITY); q=T(3.2); x=(q-1.5)/.42; dop=1-.16*np.tanh(x); amp=1/(1+x*x*.9); f=92*dop; ph=2*np.pi*np.cumsum(f)/SR; e=np.tanh(1.5*(np.sin(ph)+.6*np.sin(2.02*ph)+.4*np.sin(3.01*ph)+.3*np.sin(5.03*ph))); z=lp(nz(3.2),900)*.8; p=np.clip(np.tanh(x*.8),-1,1); L=np.cos((p+1)*np.pi/4);R_=np.sin((p+1)*np.pi/4); m=(e*.5+z[:,0]*1.2)*amp; s.add(np.stack([m*L,m*R_],1),0,.9,.3); w=np.sin(2*np.pi*np.cumsum(880*dop)/SR)*amp**1.5; s.add(np.stack([w*L,w*R_],1),0,.1,.4); s.done('flyby',.8)
def strafe(): s=S(3.2,SHAFT); [laser(s,.35+i*.1,2300,300,.2,.55,-.8+1.6*i/13) for i in range(14)]; [s.smp(VP+'drums/tenor/tenor_lower/tenor_ff_1.wav',.42+i*.2,.35,.4,pan=-.7+.2*i) for i in range(7)]; q=T(2.6); x=(q-1.1)/.5; s.add(lp(nz(2.6),500)*(1/(1+x*x))[:,None],0,.6,.3); s.done('strafe',.88)
def lightsout(): s=S(2.6,SHAFT); s.add(bp(nz(.06),400,6000)*np.exp(-T(.06)/.008)[:,None],0,.8,.5); q=T(1.3); f=60*np.exp(-q*1.6)+22; s.add(np.tanh(3*np.sin(2*np.pi*np.cumsum(f*2)/SR))*np.exp(-q/.5),.02,.5,.4); s.add(lp(nz(1.6),160,3)*np.exp(-T(1.6)/.5)[:,None],.02,.5); s.smp(P+'susCymb1-bow-3.wav',.7,.16,.6,cut=1.6); s.done('lightsout',.75)
def staff(): 
    s=S(1.7,SHAFT); s.add(swish(.34,350,2300,.75,2.2),0,.75,.25); s.smp(VP+'drums/other/ethnic/giant/hand/EthnicLargeHand_hit_ff_2.wav',.33,.9,.35); s.smp(P+'Anvil_Hit1_v1_Sum.wav',.33,.14,.4,r=.8,cut=.6); s.add(bp(nz(.05),700,5000)*np.exp(-T(.05)/.008)[:,None],.33,.6); g=np.random.default_rng(6)
    for i in range(12): f=g.uniform(3000,6500); s.add(st2(tones([(f,1),(f*1.51,.7),(f*2.3,.4)],.3,.045,.0005),g.uniform(-.7,.7)),.48+i*.055+g.uniform(0,.02),.26,.3)
    s.done('staff',.85)
def spice(): s=S(2.2,SHAFT); s.add(swish(.9,300,4200,.7),0,.4,.4); s.smp(VP+'varWood/maraca_shake.wav',.0,.3,.3,cut=.8); [s.add(st2(tones([(f,1),(f*1.5,.4)],1.2,.35),(-1)**i*.4),.5+i*.09,.3,.5) for i,f in enumerate((293.7,440,587.3,880,1174.7))]; s.add(np.sin(2*np.pi*np.cumsum(60+160*T(.7))/SR)*np.sin(np.pi*T(.7)/.7),.2,.35); s.done('spice',.7)
def stomp(): s=S(2.8,SHAFT); s.smp(VP+'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav',0,1.,.5,r=.72); s.smp(VP+'drums/bass/bdrum_fff_2.wav',0,1.,.5,r=.85); s.add(lp(nz(.7),300,3)*np.exp(-T(.7)/.14)[:,None],0,.8,.4); s.add(crackle(1.,70,300,2400,41,1.),.06,.4,.4); s.done('stomp',.98)
def claim(): s=S(1.9,Hall(2.2)); [s.add(st2(tones([(f,1),(f*2,.35),(f*3,.12)],1.6,.55),(i-2)*.2),i*.075,.4,.5) for i,f in enumerate((587.3,740,880,1174.7,1480))]; s.smp(VP+'varMetal/various/bell_tree_scrape1.wav',.1,.14,.5,cut=1.4); s.done('claim',.6)
ALL='fw_launch fw_burst fw_crackle fw_willow fw_kyber fw_legend lantern_on pour ignition rocket star_in buy gift signal tick bell dundundun heavyshot salvo growl bite slam flyby strafe lightsout staff spice stomp claim'.split()
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL): globals()[n]()
