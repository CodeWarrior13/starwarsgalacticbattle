# Round 2: heavier, lower, and split into parts so the game can land each one on its moment. HIT = where the ear feels it (seconds).
from sfx import *
import sfx
HIT={}
_done=S.done
def done2(s,name,pk=.8,tail=1.2,fade=.25,warm=.34): # a phone speaker can't play the lowest notes: add their overtones so the weight still comes through
    y=s.d/(np.abs(s.d).max()+1e-9); s.d=y+warm*bp(np.tanh(3.2*lp(y,420)),320,2600); return _done(s,name,pk,tail,fade)
S.done=done2
W=VP+'varWood/'; HAND=VP+'drums/other/ethnic/giant/hand/EthnicLargeHand_hit_'; MAL=VP+'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_'; BDR=VP+'drums/bass/bdrum_'
def zap(a,lo,hi,d,echo=.3,tilt=-.35,seed=1): # a struck steel cable: every pitch travels at its own speed, the high ones arrive first
    n=int(d*SR); N_=1<<int(np.ceil(np.log2(n*2))); f=np.fft.rfftfreq(N_,1/SR); f1=np.maximum(f,20)
    mag=(f1/600)**tilt/(1+(lo/f1)**6)/(1+(f1/hi)**6); r=np.random.default_rng(seed); mag=mag*(1+.35*np.interp(f1,np.sort(r.uniform(lo,hi,40)),r.uniform(-1,1,40)))
    x=np.zeros(N_)
    for m,g in((1,1.),(3,echo),(5,echo**2)): x+=g*np.fft.irfft(mag*np.exp(-1j*4*np.pi*a*m*np.sqrt(f1)),N_)
    x=x[:n]*np.exp(-np.arange(n)/SR/(d*.3)); return nrm(x)
def low(m,I_,d,v=.7,cp=1): # one note from the orchestra, dry
    i=I(I_); a,r=i.pick(m,v); a=longer(a,int(d*SR*r)+8) if i.sus else a; x=resamp(a,r,int(d*SR)).astype(np.float32); q=min(len(x),int(.12*SR)); x[-q:]*=np.linspace(1,0,q)[:,None]; return x
def grit(d,rate,l,h,seed=2): # rough tearing texture
    g=np.random.default_rng(seed); x=np.zeros((int(d*SR),2)); t=0.
    while t<d-.02: k=int(g.uniform(.004,.016)*SR); i=int(t*SR); b=g.standard_normal((k,2))*np.hanning(k)[:,None]*g.uniform(.3,1); m=min(k,len(x)-i); x[i:i+m]+=b[:m]; t+=g.exponential(1/rate)
    return bp(x,l,h)
def env(x,pts): t=np.arange(len(x))/SR; return x*np.interp(t,[p[0] for p in pts],[p[1] for p in pts])[:,None]
def blaster(n,a,seed): s=S(1.1,SHAFT); s.add(zap(a,170,7500,.5,.34,-.42,seed),.0,.8,.32); s.add(np.tanh(2.2*zap(a*1.02,170,3200,.5,.2,-.6,seed+3)),0,.5,.2); s.add(lp(nz(.12),900)*np.exp(-T(.12)/.02)[:,None],0,.4,.3); s.smp(HAND+'ff_1.wav',0,.35,.3,r=1.3,cut=.2); HIT[n]=.02; s.done(n,.85,tail=.6)
def blaster1(): blaster('blaster1',1.9,5)
def blaster2(): blaster('blaster2',2.15,9)
def blaster3(): blaster('blaster3',1.7,14)
def charge():
    s=S(1.15,SHAFT); q=T(1.02); e=(q/1.02)**1.7; f=46*2**(1.55*(q/1.02)**1.4); ph=2*np.pi*np.cumsum(f)/SR; pul=.55+.45*np.sin(2*np.pi*np.cumsum(5+24*(q/1.02)**2)/SR)
    s.add(np.tanh(1.8*(np.sin(ph)+.5*np.sin(2.01*ph)+.25*np.sin(3.02*ph)))*e*pul,0,.8,.25); s.add(env(low(38,'vctr',1.02,.6),((0,.05),(.9,1),(1.02,1.1))),0,.5,.3); s.add(swish(1.02,140,2600,.97,2.4),0,.4,.3); s.add(env(grit(1.02,60,500,3500,4),((0,0),(.5,.2),(1.02,1))),0,.22,.3); s.smp(P+'susCymb1-bow-2.wav',0,.12,.4,r=.6,cut=1.02,fade=.05); HIT['charge']=1.02; s.done('charge',.7,tail=.25,fade=.05)
def cannon(): s=S(2.8,SHAFT); s.add(np.tanh(2.6*zap(6.2,55,2600,.8,.22,-.7,21)),0,.6,.4); s.add(zap(3.6,160,5200,.7,.3,-.6,22),0,.4,.4); burst(s,.005,1.35,.85,.6); s.smp(BDR+'fff_1.wav',0,1.,.5,r=.9); s.smp(MAL+'ff_1.wav',0,.6,.5,r=.8); HIT['cannon']=.03; s.done('cannon',.97)
def cannon_s(): s=S(1.4,SHAFT); s.add(np.tanh(2.2*zap(3.4,80,3400,.5,.22,-.6,31)),0,.75,.35); s.add(lp(nz(.3),500)*np.exp(-T(.3)/.05)[:,None],0,.6,.4); s.smp(HAND+'ff_2.wav',0,.6,.4,r=.85,cut=.5); HIT['cannon_s']=.02; s.done('cannon_s',.9,tail=.7)
def growl():
    s=S(2.6,SHAFT); g=np.random.default_rng(3); n=int(2.2*SR); q=np.arange(n)/SR; E=np.interp(q,[0,.18,.7,1.4,2.2],[0,.8,1,.7,0])
    for p,r,gn in((st+'Solo Contrabass/SusNV',.46,1.),(st+'Solo Contrabass/Trem',.52,.8)):
        fs=sorted(os.listdir(V+p)); a=load(V+p+'/'+[f for f in fs if 'E1' in f or 'A#0' in f][-1]); w=r*(1+.1*np.sin(np.pi*np.minimum(1,q/1.5))+.035*np.sin(2*np.pi*4.3*q)+.02*np.sin(2*np.pi*11*q)); x=np.cumsum(w); a=longer(a,int(x[-1])+10); y=a[x.astype(int)]; z=np.tanh(3.2*y/np.abs(y).max()); s.add(z*E[:,None],0,.8*gn,.45)
    f=sorted(glob.glob(glob.escape(V+'Brass/OldTrombone/Fall')+'/*.wav')); a=load(f[len(f)//3]); y=resamp(a,.36,n); s.add(np.tanh(2*nrm(y))*np.interp(np.arange(len(y))/SR,[0,.1,1.2,2.2],[0,1,.6,0])[:,None],.05,.6,.5)
    fo=np.zeros((n,2)); z=np.tanh(2*lp(G.standard_normal((n,2)),700)); am=.5+.5*np.sin(2*np.pi*np.cumsum(23+9*np.sin(2*np.pi*.9*q))/SR); fo=bp(z,120,420)+.6*bp(z,420,900); s.add(fo*(E*am)[:,None],0,.42,.5); s.smp(VP+'varMetal/Gong/gong_scrape_2.wav',.1,.18,.5,r=.45,cut=1.8,fade=.8); s.add(lp(nz(2.2),70,3)*E[:,None],0,.5,.2); HIT['growl']=.2; s.done('growl',.92,tail=1.4)
def claw(n,r,seed): s=S(.9,SHAFT); s.add(env(grit(.26,260,220,2600,seed),((0,0),(.03,1),(.12,.7),(.26,0))),0,.9,.35); s.add(env(grit(.2,120,90,500,seed+1),((0,0),(.03,1),(.2,0))),0,.7,.3); s.smp(HAND+'f_2.wav',.02,.75,.35,r=r); s.smp(VP+'varMetal/Cymbals/susp/susp_FX_scrape_rapid.wav',.0,.1,.4,r=.5,cut=.25,fade=.1); HIT[n]=.035; s.done(n,.85,tail=.6)
def claw1(): claw('claw1',.95,41)
def claw2(): claw('claw2',.82,47)
def maul(): s=S(2.2,SHAFT); s.add(env(grit(.55,300,160,2400,51),((0,0),(.04,1),(.2,.8),(.55,0))),0,.8,.4); s.smp(BDR+'fff_2.wav',.02,1.,.5,r=.9); s.smp(HAND+'ff_1.wav',.02,.8,.4,r=.7); s.add(lp(nz(.6),400)*np.exp(-T(.6)/.11)[:,None],.02,.7,.4); s.smp(W+'slapstick1.wav',.02,.18,.4,r=.5); HIT['maul']=.04; s.done('maul',.95)
def punch(): s=S(1.,SHAFT); s.smp(HAND+'ff_1.wav',0,1.,.3,r=.95); s.add(lp(nz(.2),900)*np.exp(-T(.2)/.028)[:,None],0,.6,.3); s.add(np.sin(2*np.pi*np.cumsum(55+70*np.exp(-T(.3)/.02))/SR)*np.exp(-T(.3)/.07),0,.7,.1); HIT['punch']=.012; s.done('punch',.85,tail=.5)
def swing(): s=S(.8,SHAFT); s.add(swish(.42,120,1500,.62,2.6),0,1.,.25); HIT['swing']=.26; s.done('swing',.55,tail=.4)
def spice_open(): s=S(1.6,SHAFT); s.smp(W+'wood_click_mp.wav',0,.5,.3,r=.55); s.smp(P+'BrakeDrum1_Hammer_v1_rr1_Sum.wav' if os.path.exists(V+P+'BrakeDrum1_Hammer_v1_rr1_Sum.wav') else VP+'varMetal/various/brake_mp.wav',.04,.3,.3,r=.6,cut=.3); s.add(env(bp(nz(.55),900,6500),((0,0),(.01,1),(.1,.55),(.55,0))),.06,.5,.3); s.add(lp(nz(.25),350)*np.exp(-T(.25)/.05)[:,None],.06,.6,.3); q=T(.75); b=bp(nz(.75),350,1100)+.6*bp(nz(.75),1300,2600); s.add(b*(np.sin(np.pi*(q/.75)**.8)**1.6)[:,None],.45,.38,.35); HIT['spice_open']=.07; s.done('spice_open',.7,tail=.5)
def spice_hit(): s=S(2.4,SHAFT); s.smp(MAL+'ff_1.wav',0,.9,.4,r=.75); s.smp(MAL+'mf_1.wav',.24,.5,.4,r=.75); s.add(env(low(38,'tb',1.3,.95),((0,0),(.02,1),(.3,.55),(1.3,0))),0,.55,.5); s.add(env(low(50,'ch',1.7,.9),((0,.2),(.1,1),(1.7,0))),0,.6,.6); s.add(env(low(45,'ch',1.7,.9),((0,.2),(.1,1),(1.7,0))),0,.5,.6); s.add(env(low(38,'vctr',1.4,.8),((0,.5),(.1,1),(1.4,0))),0,.4,.4); HIT['spice_hit']=.02; s.done('spice_hit',.85)
def gift(): s=S(1.9,Hall(1.8)); s.add(env(grit(.16,55,700,3200,61),((0,0),(.05,1),(.16,0))),0,.13,.2); s.smp(W+'log_drum/'+sorted(f for f in os.listdir(V+W+'log_drum') if f.endswith('.wav'))[2],.2,.55,.3,r=.7); s.add(np.sin(2*np.pi*np.cumsum(70+190*np.exp(-T(.25)/.018))/SR)*np.exp(-T(.25)/.05),.2,.8,.2); [s.add(low(m,'mb',1.5,.7),.24+i*.045,g_,.5) for i,(m,g_) in enumerate(((50,.5),(57,.42),(62,.42),(66,.4)))]; s.add(env(low(50,'hn',.9,.45),((0,0),(.1,1),(.9,0))),.22,.3,.6); HIT['gift']=.21; s.done('gift',.7)
def claim(): s=S(2.1,Hall(2.)); s.smp(MAL+'mf_1.wav',0,.8,.4,r=.95); s.smp(W+'wood_click_f.wav',0,.35,.3,r=.5); [s.add(low(m,'mb',1.6,.85),.015+i*.02,.45,.45) for i,m in enumerate((38,50,57,62))]; [s.add(env(low(m,'hn',1.2,.6),((0,0),(.05,1),(.35,.7),(1.2,0))),.03,.4,.6) for m in(50,57,62)]; [s.add(env(low(m,'va',1.3,.5),((0,0),(.12,1),(1.3,0))),.03,.3,.6) for m in(62,66)]; HIT['claim']=.02; s.done('claim',.75)
def buy(): s=S(1.2,ROOM); s.smp(W+'wood_click_mp.wav',0,.4,.2,r=.7); s.smp(HAND+'mp_1.wav',.075,.9,.25,r=1.25); s.smp(VP+'drums/snare/drum1/snare1_click2.wav',.075,.35,.25,r=.6); s.add(np.sin(2*np.pi*np.cumsum(62+120*np.exp(-T(.25)/.015))/SR)*np.exp(-T(.25)/.055),.075,.8,.1); s.add(tones([(740,1),(1108,.6),(1865,.25)],.5,.07,.001),.085,.16,.35); s.add(tones([(988,1),(1480,.6),(2490,.2)],.6,.09,.001),.15,.2,.4); HIT['buy']=.08; s.done('buy',.75,tail=.6)
def lantern_on(): s=S(2.2,Hall(2.)); s.add(env(grit(.12,420,1200,5200,71),((0,0),(.015,1),(.12,0))),0,.2,.25); q=T(.9); s.add(env(lp(nz(.9),520),((0,0),(.09,1),(.25,.5),(.9,0))),.07,.85,.35); s.add(np.sin(2*np.pi*np.cumsum(58+60*np.exp(-q/.06))/SR)*np.interp(q,[0,.05,.9],[0,1,0])**1.4,.07,.6,.2); [s.add(env(low(m,k,1.6,.4),((0,0),(.35,1),(1.6,0))),.12,g_,.6) for m,k,g_ in((50,'vc',.4),(57,'va',.35),(62,'cl',.22))]; HIT['lantern_on']=.16; s.done('lantern_on',.72)
def pour(): 
    s=S(3.7,Hall(2.6)); e=((0,0),(.8,.45),(2.3,1),(2.7,0)); s.add(env(low(62,'vntr',2.8,.35),e),0,.4,.6); s.add(env(low(50,'vctr',2.8,.35),e),0,.4,.5); s.add(env(low(57,'vatr',2.8,.35),e),0,.4,.6); s.add(swish(2.6,140,1700,.9,2.4),0,.3,.4); g=np.random.default_rng(5); q=T(2.5); b=np.zeros((len(q),2))
    for i in range(46): t=.05+2.3*(i/46)**.9+g.uniform(0,.04); d=.07; f=g.uniform(180,420)*(1+.8*i/46); x=T(d); s.add(st2(np.sin(2*np.pi*np.cumsum(f*(1+1.1*x/d))/SR)*np.hanning(len(x)),g.uniform(-.6,.6)),t,.05+.05*i/46,.4)
    s.smp(VP+'varMetal/various/windchimes_asc1.wav',1.4,.2,.6); s.smp(MAL+'mf_1.wav',2.6,.4,.5); [s.add(low(m,'mb',1.1,.6),2.6,.3,.6) for m in(50,57,62,66)]; HIT['pour']=2.62; s.done('pour',.66)
def rocket():
    s=S(6.2,CITY); q=T(5.8); z=nz(5.8); rise=np.minimum(1,(q/.55)**1.3); far=np.exp(-np.maximum(0,q-1.9)/1.35); slow=1+.12*np.interp(q,np.linspace(0,5.8,30),G.uniform(-1,1,30)); s.add(lp(z,210,3)*(rise*far*slow)[:,None],0,1.,.35); s.add(bp(z,300,1500)*(rise*np.exp(-np.maximum(0,q-1.7)/1.0)*slow)[:,None],0,.6,.4); s.add(bp(z,1500,6500)*(rise*np.exp(-np.maximum(0,q-1.2)/.6))[:,None],0,.24,.4); s.add(crackle(5.,900,260,2600,22,1.3),.3,.55,.4); burst(s,0,1.5,.6); f=34+16*np.minimum(1,q/2); s.add(np.sin(2*np.pi*np.cumsum(f)/SR)*rise*far,0,.5,.1); HIT['rocket']=.03; s.done('rocket',.95)
def star_in(): s=S(3.,Hall(3.2)); e=((0,0),(.55,1),(.9,.8),(2.4,0)); [s.add(env(low(m,k,2.4,.35),e),0,g_,.7) for m,k,g_ in((50,'vc',.5),(57,'va',.45),(62,'vn',.3))]; s.add(low(62,'vb',2.,.5),.5,.5,.6); s.add(low(50,'mb',1.4,.5),.5,.4,.6); s.add(env(lp(nz(1.1),380),((0,0),(.5,1),(1.1,0))),0,.25,.4); HIT['star_in']=.5; s.done('star_in',.62)
def signal():
    s=S(2.4,ROOM); g=np.random.default_rng(8); s.smp(W+'wood_click_mp.wav',0,.5,.2,r=.45); q=T(1.9); hum=np.sin(2*np.pi*50*q)+.5*np.sin(2*np.pi*100*q)+.3*np.sin(2*np.pi*150*q); s.add(np.tanh(1.5*hum)*np.interp(q,[0,.05,1.4,1.9],[0,1,.7,0]),.02,.32,.1); st_=bp(nz(1.9),300,3000); gate=np.interp(q,np.linspace(0,1.9,46),np.clip(g.normal(.45,.45,46),.05,1)); s.add(st_*(gate*np.interp(q,[0,.08,.5,1.9],[0,1,.5,0]))[:,None],.02,.6,.1)
    v=np.zeros((int(1.1*SR),2)); t=0.
    while t<.95: d=g.uniform(.07,.16); k=int(d*SR); c=g.uniform(280,620); b=np.tanh(3*np.sin(2*np.pi*np.cumsum(g.uniform(85,125)*(1+.1*np.sin(np.arange(k)/k*3)))/SR)); y=bp(np.stack([b,b],1),c*.8,c*1.3)+.5*bp(np.stack([b,b],1),c*2.4,c*3.2); i=int(t*SR); m=min(k,len(v)-i); v[i:i+m]+=(nrm(y)*np.hanning(k)[:,None])[:m]; t+=d+g.uniform(.0,.05)
    s.add(bp(np.tanh(2*v),350,2600),.55,.42,.15); s.smp(HAND+'pp_1.wav',.0,.5,.3); HIT['signal']=.03; s.done('signal',.6,tail=.4)
def fw_willow(): s=S(5.,CITY); burst(s,0,1.5,.95); s.smp(BDR+'ff_1.wav',0,.6,.5); q=T(4.4)
def fw_willow():
    s=S(5.2,CITY); burst(s,0,1.5,.95); s.smp(BDR+'ff_1.wav',0,.6,.5); s.add(crackle(4.6,900,700,5200,8,2.0),.22,.5,.55)
    for i,(a,b) in enumerate(((2600,1500),(1500,800),(800,420))): s.add(env(bp(nz(3.6),b,a),((0,0),(.12,1),(1.2,.5),(3.6,0))),.15+i*.35,.2,.6)
    HIT['fw_willow']=.02; s.done('fw_willow',.85)
def fw_kyber(): s=S(4.6,CITY); burst(s,0,1.6,1.); s.smp(P+'susCymb1-bow-4.wav',.05,.34,.6,r=.42,cut=3.6,fade=2.4); s.smp(P+'susCymb1-bow-1.wav',.2,.24,.6,r=.3,cut=3.4,fade=2.4); s.smp(VP+'varMetal/Gong/gong_hit_mf.wav',.02,.4,.5,r=.62,cut=3.6,fade=2.4); s.add(crackle(2.2,160,900,5000,19,1.2),.25,.3,.5); q=T(1.8); s.add(np.sin(2*np.pi*np.cumsum(38+46*np.exp(-q/.5))/SR)*np.exp(-q/.7),.03,.5,.2); HIT['fw_kyber']=.02; s.done('fw_kyber',.9)
R2='blaster1 blaster2 blaster3 charge cannon cannon_s growl claw1 claw2 maul punch swing spice_open spice_hit gift claim buy lantern_on pour rocket star_in signal fw_willow fw_kyber'.split()
if __name__=='__main__':
    for n in(sys.argv[1:] or R2): globals()[n](); 
    p=HERE+f'/hits_{os.getpid()}.json'; json.dump(HIT,open(p,'w'))
