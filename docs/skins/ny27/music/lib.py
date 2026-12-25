from orch import *
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'sus':(0,5,7),'o':(0,3,6,9),'9':(0,4,7,14),'m9':(0,3,7,14),'6':(0,4,7,9),'5':(0,7),'+':(0,4,8),'l':(0,4,6,7)}
def chords(txt):
    o=[];b=0.
    for w in txt.split():
        if w=='|': continue
        n,d=w.split(':'); d=float(eval(d)); ba=None
        if '/' in n: n,ba=n.split('/')
        m=re.match(r'([A-G][#b]?)(.*)$',n); r=midi(m[1]+'2')%12; o.append((b,d,r,[(r+q)%12 for q in Q[m[2]]],midi(ba+'2')%12 if ba else r)); b+=d
    return o
def near(pc,c): x=c-((c-pc)%12); return x if c-x<=6 else x+12
def lead(cs,c0,n,lo,hi): # n voices, moving as little as possible
    out=[];pv=None
    for (_,_,r,pcs,_) in cs:
        if pv is None:
            v=[];x=c0
            while len(v)<n:
                if x%12 in pcs: v.append(x)
                x+=1
        else:
            best=None; import itertools
            cand=[[q for q in range(p-4,p+5) if q%12 in pcs and lo<=q<=hi] or [near(pcs[0],p)] for p in pv]
            for t in itertools.product(*cand):
                if len(set(t))<n or list(t)!=sorted(t): continue
                s=sum(abs(a-b) for a,b in zip(t,pv))-3*len(set(a%12 for a in t))+abs(sum(t)/n-c0-6)*.25
                if best is None or s<best[0]: best=(s,t)
            v=list(best[1]) if best else [near(q,p) for q,p in zip((pcs*3)[:n],pv)]
        out.append(v); pv=v
    return out
def low(pc,base): x=base+((pc-base)%12); return x
def pad(c,cs,b,v=.4,parts=('va','vn'),center=62,n=3,g=.6,lo=52,hi=84,swell=None,leg=1.02,bass='cb',cello=True,bg=.7,**k):
    L=lead(cs,center,n,lo,hi)
    for (t,d,r,pcs,ba),vs in zip(cs,L):
        for i,m in enumerate(vs):
            p=parts[min(len(parts)-1,i*len(parts)//n)]; c.note(I(p),b+t,d,m,v,g=g,swell=swell,leg=leg,**k)
        if cello: c.note(I('vc'),b+t,d,low(ba,38 if ba>=2 else 36),v,g=bg,swell=swell,leg=leg)
        if bass: c.note(I(bass),b+t,d,low(ba,28 if bass=='cb' else 34),v,g=bg*.9,swell=swell,leg=leg)
    return L
def arp(c,cs,b,I_,pat=(0,1,2,3,2,1),step=.5,base=50,v=.45,g=.5,span=4,**k):
    for (t,d,r,pcs,ba) in cs:
        ns=[];x=base
        while len(ns)<span:
            if x%12 in pcs: ns.append(x)
            x+=1
        for i in range(int(round(d/step))): c.note(I(I_),b+t+i*step,step,ns[pat[i%len(pat)]%span]+12*(pat[i%len(pat)]//span),min(1,max(.05,v*(1.12 if i%len(pat)==0 else .92))),g=g,**k)
def ost(c,I_,b,beats,pat,step,v=.6,g=.7,acc=(1,),root=0,**k):
    """pat: semitones above root midi, None rests"""
    for i in range(int(round(beats/step))):
        p=pat[i%len(pat)]
        if p is not None: c.note(I(I_),b+i*step,step,root+p,min(1,v*acc[i%len(acc)]),g=g,**k)
def ostc(c,I_,cs,b,pat,step,base,v=.6,g=.7,acc=(1,),**k): # an ostinato that follows the harmony
    for (t,d,r,pcs,ba) in cs:
        rt=low(ba,base); th=3 if (r+3)%12 in pcs else 4
        for i in range(int(round(d/step))):
            p=pat[i%len(pat)]
            if p is not None: c.note(I(I_),b+t+i*step,step,rt+(th if p==3 else p),min(1,v*acc[i%len(acc)]),g=g,**k)
def gliss(c,b,d,frm,to,scale,v=.5,g=.55,ins='hp',up=1):
    ns=[m for m in range(frm,to+1) if (m%12) in scale]; ns=ns if up else ns[::-1]
    for i,m in enumerate(ns): x=(i/len(ns)); c.note(I(ins),b+d*x**.9,.3,m,min(1,v*(.6+.6*x)),g=g,hum=.004)
P='Percussion/';VP='VSCO 1 Percussion/'
TM=[(41,1),(45,2),(48,3),(53,4),(56,5)]
import functools
@functools.lru_cache(None)
def tmp_tune(): # what note each timpano is
    o=[]
    for i in range(1,6):
        a=load(V+P+f'Timpani/Timpani{i}_Hit_v3_rr1_Sum.wav'); m=a[6000:6000+65536].mean(1); w=np.abs(np.fft.rfft(m*np.hanning(len(m)),1<<19)); fr=SR/(1<<19); lo,hi=int(60/fr),int(200/fr); f=(lo+int(w[lo:hi].argmax()))*fr; o.append((69+12*np.log2(f/440),i))
    return o
def timp(c,b,m,v=.8,g=.9,wet=.5):
    k,i=min(tmp_tune(),key=lambda q:abs(q[0]-m)); l='v1' if v<.45 else 'v3' if v<.85 or i==1 else 'v4'
    rr=1+int(c.g.integers(2)); p=P+f'Timpani/Timpani{i}_Hit_{l}_rr{rr}_Sum.wav'
    if not os.path.exists(V+p): p=P+f'Timpani/Timpani{i}_Hit_v3_rr{rr}_Sum.wav'
    c.hit(p,b,g*(.2+.8*v**1.4),wet,.3,r=2**((m-k)/12))
def troll(c,b,d,m,v0=.2,v1=1.,g=.8):
    k,i=min(tmp_tune(),key=lambda q:abs(q[0]-m)); a=load(V+P+f'Timpani/Rolls/Timpani{i}_Roll_v{4 if i==5 else 5}_rr1_Sum.wav'); r=2**((m-k)/12); D=c.t(b+d)-c.t(b); n=int((D+.3)*SR); x=resamp(longer(a,int(n*r)+8),r,n).astype(np.float32); x/=np.abs(x).max(); e=np.interp(np.arange(len(x))/SR,[0,D,D+.3],[v0,v1,0]); c.put(panw(x*e[:,None]**1.5,.3,1),c.t(b),g,.45)
def bd(c,b,v=.8,g=1.,wet=.45): c.hit(P+f'BDrumNewhit_v{1+min(5,int(v*6))}_rr{1+int(c.g.integers(2))}_Sum.wav',b,g*(.15+.85*v**1.3),wet)
def boom(c,b,g=1.,wet=.5): # the biggest drum in the room
    c.hit(VP+'drums/bass/bdrum_fff_1.wav',b,g*.8,wet); c.hit(VP+f'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_{1+int(c.g.integers(2))}.wav',b,g*.75,wet,.1); 
    t=np.arange(int(1.6*SR))/SR; s=np.sin(2*np.pi*(34*t+26*.07*(1-np.exp(-t/.07))))*np.exp(-t/.42)*np.minimum(1,t/.004); c.put(np.stack([s,s],1).astype(np.float32),c.t(b),g*.5,.12)
def taiko(c,b,v=.7,g=.8,pan=0.):
    l='pp_1' if v<.25 else 'mf_1' if v<.55 else 'f_1' if v<.8 else f'ff_{1+int(c.g.integers(2))}'; c.hit(VP+f'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_{l}.wav',b,g*(.2+.8*v),.42,pan,r=1+c.g.normal(0,.008))
def tom(c,b,v=.6,g=.6,pan=.2):
    l='pp' if v<.3 else 'mf' if v<.6 else 'ff' if v<.85 else 'fff'; c.hit(VP+f'drums/tenor/tenor_lower/tenor_{l}_{1+int(c.g.integers(3))}.wav',b,g*(.2+.8*v),.4,pan)
def sn(c,b,v=.6,g=.42,pan=-.05):
    l='ppp' if v<.2 else 'pp' if v<.35 else 'mp' if v<.5 else 'f' if v<.72 else 'ff' if v<.9 else 'fff'; n={'ppp':3,'pp':1,'mp':2,'f':3,'ff':2,'fff':2}[l]; c.hit(VP+f'drums/snare/drum1/snare1_{l}_{1+int(c.g.integers(n))}.wav',b,g*(.12+.88*v**1.3),.36,pan)
def snroll(c,b,d,v0=.1,v1=.9,g=.42,rate=22):
    T0,T1=c.t(b),c.t(b+d); n=int((T1-T0)*rate)
    for i in range(n):
        x=i/n; v=v0+(v1-v0)*x**1.6; l='ppp' if v<.25 else 'pp' if v<.45 else 'mp' if v<.65 else 'f'; k={'ppp':3,'pp':1,'mp':2,'f':3}[l]
        c.hit(VP+f'drums/snare/drum1/snare1_{l}_{1+int(c.g.integers(k))}.wav',0,g*(.1+.6*v**1.4)*(1 if i%2 else .82),.36,-.05,sec=T0+(T1-T0)*x+c.g.normal(0,.0025),r=1+c.g.normal(0,.01))
def crash(c,b,g=.6,wet=.45,k='crash_hit_fff_loose'): c.hit(VP+f'varMetal/Cymbals/clash/{k}.wav',b,g,wet,.1)
def swellc(c,b,g=.4,cut=3.): # suspended cymbal growing into beat b
    a=load(V+VP+'varMetal/Cymbals/susp/susp_hit_hardmall_fff.wav')[:int(cut*SR)][::-1].copy(); a/=np.abs(a).max(); q=int(.02*SR); a[-q:]*=np.linspace(1,0,q)[:,None]; c.put(panw(a,.15,1),c.t(b)-len(a)/SR,g,.35)
def gong(c,b,g=.6,l='ff',wet=.4,r=1.): c.hit(VP+f'varMetal/Gong/gong_hit_{l}.wav',b,g,wet,-.2,r=r)
def chimes(c,b,g=.2,k='windchimes_slowAsc1',pan=-.3): c.hit(VP+f'varMetal/various/{k}.wav',b,g,.6,pan)
def tri(c,b,g=.12): c.hit(P+f'Triangle3-HitM_v2_rr{1+int(c.g.integers(2))}_Sum.wav',b,g,.5,-.4)
def riser(c,b0,b1,f0=60,f1=420,g=.2): # air rushing up
    T0,T1=c.t(b0),c.t(b1); n=int((T1-T0)*SR); t=np.arange(n)/n; z=c.g.standard_normal((n,2)); out=np.zeros((n,2)); 
    for k in range(5):
        f=f0*(f1/f0)**((k+.5)/5)*2; b_=sosfilt(butter(2,[f*.7,min(f*1.5,18000)],'band',fs=SR,output='sos'),z,axis=0); out+=b_*np.exp(-((t*5-k-.5)**2)/1.2)[:,None]
    c.put((out/np.abs(out).max()*(t**2)[:,None]).astype(np.float32),T0,g,.4)
D_=[2,4,6,7,9,11,1]
THA='A4:1 D5:1.5 E5:.5 F#5:1 | E5:1.5 D5:.5 B4:2 | G4:1 B4:1 D5:1 G5:1 | F#5:1 E5:3 | A4:1 D5:1.5 E5:.5 F#5:1 | A5:1.5 G5:.5 F#5:1 D5:1 | F5:1 Bb5:1 G5:1 C6:1 | A5:4'
CHA='D:4 Bm:4 G:4 A:4 D/F#:4 G:4 Bb:2 C:2 D:4'
THB='G5:3 F#5:.5 E5:.5 | E5:1 A5:3 | A5:2 C#6:2 | B5:3 A5:1 | G5:1.5 A5:.5 B5:2 | A5:2 F#5:2 | E5:1 F#5:1 G5:1 B5:1 | A5:4'
CHB='Em7:4 A:4 F#m:4 Bm:4 G:4 D/F#:4 Em7:4 A:4'
def tutti(c,b,mel,cs,v=.85,hornv=.85,perc=True,n=3): # full orchestra statement
    c.mel(I('vn'),b,mel,v,g=.95); c.mel(I('vn'),b,mel,v,tr=-12,g=.5,pan=-.2); c.mel(I('tpv'),b,mel,v*.85,tr=0,g=.55,cp=2,sp=.1) if max(midi(w.split(':')[0]) for w in mel.split() if w!='|' and w[0]!='r')<=84 else None
    c.mel(I('hn'),b,mel,hornv,tr=-12,g=.62,cp=3,sp=.12)
    pad(c,cs,b,v*.8,parts=('tb','tb','hn'),center=52,n=3,g=.42,lo=45,hi=66,cello=False,bass='tu',bg=.62,cp=1); pad(c,cs,b,v*.85,parts=('va','va','vn'),center=60,n=3,g=.42,lo=52,hi=80,bg=.62)
