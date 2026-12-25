import warnings; warnings.filterwarnings('ignore')
# A small orchestra: performs from the VSCO 2 CE recordings (CC0) plus a few GM voices, in a synthetic concert hall.
import numpy as np, os, re, glob, subprocess, hashlib, sys, json
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt
from scipy.io import wavfile
V='/home/user/sgossner/vsco-2-ce/'; HERE=os.path.dirname(os.path.abspath(__file__)); SR=44100
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s): # C4 = 60
    m=re.match(r'([A-G])([#b]?)(-?\d)$',s); return N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
_wc={}
def load(p,trim=True):
    k=(p,trim)
    if k in _wc: return _wc[k]
    a=None
    try:
        sr,z=wavfile.read(p)
        if sr==SR and z.ndim==2: a=(z.astype(np.float64)/(2**31 if z.dtype==np.int32 else 32768 if z.dtype==np.int16 else 1)).astype(np.float32)
    except Exception: pass
    raw=b'' if a is not None else subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    if a is None: a=np.frombuffer(raw,np.float32).reshape(-1,2).copy()
    if trim and len(a):
        e=np.abs(a).max(1); pk=e.max() or 1; i=int(np.argmax(e>pk*.03)); a=a[max(0,i-220):]; r=min(220,len(a)); a[:r]*=np.linspace(0,1,r)[:,None]
    _wc[k]=a; return a
def f0(a,guess):
    # exact tuning near one of the octaves of the named note
    m=a[int(.35*SR):int(.35*SR)+32768].mean(1)
    if len(m)<8192: m=a[2000:2000+32768].mean(1)
    if len(m)<4096: return None
    w=np.abs(np.fft.rfft(m*np.hanning(len(m)),1<<18)); fr=SR/(1<<18); best=None
    for o in(-24,-12,0,12,24):
        f=440*2**((guess+o-69)/12)
        if f<26 or f>4600: continue
        sc=0; c=0
        for h in range(1,9):
            if f*h>9000: break
            lo,hi=int(f*h*.975/fr),int(f*h*1.026/fr)+1; seg=w[lo:hi]; sc+=np.log(1e-9+seg.max()/w.max())/h**.4
            c+=1
            if h==1: pk=(lo+int(seg.argmax()))*fr
        # odd harmonics must be there, or it's really an octave higher
        od=[w[int(f*h*.985/fr):int(f*h*1.016/fr)+1].max() for h in(1,3) if f*h<9000]; ev=[w[int(f*h*.985/fr):int(f*h*1.016/fr)+1].max() for h in(2,4) if f*h<9000]
        t=np.log(1e-9+max(od)/w.max())*1.0+np.log(1e-9+(sum(od)+sum(ev))/w.max())
        if best is None or t>best[0]: best=(t,o,pk)
    return best and (best[1],best[2])
KW=np.concatenate([butter(1,110,'high',fs=SR,output='sos'),np.array([[1.35,-1.05,0,1,-.62,0]])])
_an={}
def analyse(p,exp,sus):
    """how far this recording is from the note it should be (cents), and how loud it is"""
    k=(p,exp)
    if k in _an: return _an[k]
    a=load(p); m=a.mean(1); f=440*2**((exp-69)/12); y=m[int(.1*SR):int(.1*SR)+(32768 if sus else 16384)]
    if len(y)<6000: y=m[600:600+16384]
    w=np.abs(np.fft.rfft(y*np.hanning(len(y)),1<<18)); fr=SR/(1<<18); pk=[]
    for h in(1,2,3,4,5,6):
        i0,i1=int(f*h*.95/fr),int(f*h*1.053/fr)
        if i1<len(w) and f*h<9000: j=i0+int(w[i0:i1].argmax()); pk.append((float(w[j]),1200*np.log2(j*fr/(f*h))))
    top=max(q for q,_ in pk); pk=[(q,c) for q,c in pk if q>top*.12]; pk.sort(key=lambda z:z[1]); W=np.cumsum([q**.5 for q,_ in pk]); c=pk[int(np.searchsorted(W,W[-1]/2))][1]
    if sum(q**.5 for q,z in pk if abs(z-c)<16)<W[-1]*.55: c=0. # the partials don't agree: leave it alone
    z=sosfilt(KW,a[:int((1.3 if sus else .9)*SR)],axis=0); z=(z**2).mean(1); n=int((.4 if sus else .09)*SR); r=np.convolve(z,np.ones(n)/n,'valid')[::200] if len(z)>n else np.array([z.mean()]); l=10*np.log10(r.max()+1e-12)
    _an[k]=(float(c) if abs(c)<88 else 0.,float(l)); return _an[k]
class Inst:
    """dir/regex with (note)(layer): samples[midi]=[[quiet takes],[..],[loud takes]]"""
    def __init__(s,name,d,rx,off=None,gain=1,rel=.25,att=.0,early=0.,sus=True,pan=0.,wid=1.,wet=.35,tune=True,note=None):
        s.name=name; s.gain=gain; s.rel=rel; s.att=att; s.early=early; s.sus=sus; s.pan=pan; s.wid=wid; s.wet=wet; s.rr={}
        z={}
        for p in sorted(glob.glob(glob.escape(V+d)+'/*.wav')):
            m=re.search(rx,os.path.basename(p))
            if not m: continue
            k=note(m[1]) if note else midi(m[1]); l=m[2] if m.lastindex>1 else '1'; z.setdefault(k,{}).setdefault(l,[]).append(p)
        order=lambda l:{'p':0,'mf':1,'f':2,'ff':3}.get(l,int(re.sub(r'\D','',l) or 0))
        s.z={k:[v[l] for l in sorted(v,key=order)] for k,v in z.items()}
        c=HERE+'/cache/'+hashlib.md5((d+rx+str(off)).encode()).hexdigest()+'.json'
        if tune:
            if os.path.exists(c): t=json.load(open(c))
            else:
                os_=[]; cents={}
                for k,ls in s.z.items():
                    r=f0(load(ls[-1][0]),k)
                    if r: os_.append(r[0]); cents[k]=r[1]
                o=int(max(set(os_),key=os_.count)) if off is None else off; t={'o':o,'c':{}}
                for k,f in cents.items():
                    for u in(0,12,-12,24,-24):
                        d_=1200*np.log2(f/(440*2**((k+o-69)/12)))-100*u
                        if abs(d_)<(30 if sus else 22): t['c'][str(k)]=round(float(d_),1)
                json.dump(t,open(c,'w'))
            s.o=t['o']; s.c={int(k):v for k,v in t['c'].items()}
        else: s.o=off or 0; s.c={}
        s.keys=sorted(s.z)
    def pick(s,m,vel):
        k=min(s.keys,key=lambda q:(abs(q+s.o-m)+(.4 if q+s.o>m else 0)))
        ls=s.z[k]; l=min(len(ls)-1,int(vel*len(ls)*.999)); t=ls[l]; i=s.rr.get((k,l),-1)+1; s.rr[(k,l)]=i
        p=t[i%len(t)]; c,l=analyse(p,k+s.o,s.sus); c=0. if s.name in('ch','oo','ce','vb') else c; return load(p)*10**(((-23. if s.sus else -17.)-l)/20),2**((m-(k+s.o))/12-c/1200)
def resamp(a,r,n):
    x=np.arange(n)*r; x=x[x<len(a)-3]; i=x.astype(np.int64); f=(x-i)[:,None].astype(np.float32); i0=np.maximum(i-1,0)
    y0,y1,y2,y3=a[i0],a[i],a[i+1],a[i+2]
    return (((.5*(y3-y0)+1.5*(y1-y2))*f+(y0-2.5*y1+2*y2-.5*y3))*f+.5*(y2-y0))*f+y1
def longer(a,n): # hold a note past the recording: crossfade back into its steady middle
    if len(a)>=n: return a
    x0=int(min(len(a)*.35,1.6*SR)); x1=int(len(a)-min(len(a)*.25,1.0*SR)); xf=min(int(.45*SR),(x1-x0)//3)
    if x1-x0<SR//2: return a
    out=a[:x1].copy(); seg=a[x0:x1]; w=np.linspace(0,1,xf,dtype=np.float32)[:,None]
    while len(out)<n:
        out=np.concatenate([out[:-xf],out[-xf:]*np.sqrt(1-w)+seg[:xf]*np.sqrt(w),seg[xf:]])
    return out
def panw(a,p,wid):
    m=a.mean(1); d=(a[:,0]-a[:,1])/2*wid; t=(p+1)*np.pi/4
    return np.stack([(m+d)*np.cos(t)*1.414,(m-d)*np.sin(t)*1.414],1)
class Hall:
    def __init__(s,t60=2.3,size=1.,seed=3,bright=1.):
        g=np.random.default_rng(seed); n=int((t60*1.25)*SR); t=np.arange(n)/SR; ir=np.zeros((n,2),np.float32)
        for lo,hi,k,a in((60,350,1.12,.8),(350,2200,1.0,1.),(2200,6000,.68,.8*bright),(6000,12000,.36,.55*bright)):
            sos=butter(2,[lo,hi],'band',fs=SR,output='sos'); z=sosfilt(sos,g.standard_normal((n,2)),axis=0); z/=z.std(); ir+=(z*(a*10**(-3*t/(t60*k)))[:,None]).astype(np.float32)
        b=int(.045*SR*size); ir[:b]*=np.linspace(.0,1,b)[:,None]**1.5; ir=np.concatenate([np.zeros((int(.018*SR*size),2),np.float32),ir])
        for i in range(14):
            q=int((.011+.0055*i*size+g.random()*.004)*SR); ir[q,g.integers(2)]+=(.9**i)*9*g.choice([-1,1]); ir[q+int(g.random()*90),g.integers(2)]+=(.9**i)*6
        s.ir=ir/np.sqrt((ir**2).sum()/2)
    def __call__(s,x): return np.stack([fftconvolve(x[:,c],s.ir[:,c]) for c in(0,1)],1)
class Cue:
    def __init__(s,bpm,beats,loop=False,tail=4.,seed=1,tmap=None,hall=None):
        s.g=np.random.default_rng(seed); s.tm=tmap or [(0,bpm)]; s.beats=beats; s.loop=loop
        s.L=s.t(beats); s.n=int(s.L*SR); s.N=s.n+int((tail+1)*SR); s.dry=np.zeros((s.N,2),np.float32); s.send=np.zeros((s.N,2),np.float32); s.hall=hall or Hall(); s.E={}; s._n=0; s.pc=np.zeros((s.N,2),np.float32)
    def t(s,b): # seconds at beat b, with tempo glides
        T=0; m=s.tm
        for i,(b0,v0) in enumerate(m):
            b1,v1=(m[i+1] if i+1<len(m) else (1e9,v0)); e=min(b,b1)
            if e<=b0: break
            x=e-b0
            if b1>=1e9 or v0==v1: T+=x*60/v0
            else:
                k=(v1-v0)/(b1-b0); T+=60/k*np.log((v0+k*x)/v0)
        return T
    def put(s,a,sec,g,wet,dry=1.):
        i=int(sec*SR); 
        if i<0: a=a[-i:]; i=0
        n=min(len(a),s.N-i)
        if n<=0: return
        if s._n: s._n=0
        else: s.pc[i:i+n]+=a[:n]*(g*dry)
        s.dry[i:i+n]+=a[:n]*(g*dry); s.send[i:i+n]+=a[:n]*(g*wet)
    def note(s,I,b,d,m,v=.7,g=1.,swell=None,hum=.008,cp=1,sp=.0,pan=None,leg=1.):
        """d beats long; swell=(start,mid,end) loudness shape; cp players in the section"""
        t0=s.t(b); t1=s.t(b+d*leg); D=t1-t0
        for c in range(cp):
            vv=float(np.clip(v+s.g.normal(0,.025),.03,1)); a,r=I.pick(m,vv); r*=2**((s.g.normal(0,3)+(c*(-1)**c*4 if cp>1 else 0))/1200)
            n=int((D+I.rel+I.early+.02)*SR) if I.sus else int(max(D+I.rel,3.5)*SR)
            if I.sus: a=longer(a,int(n*r)+8)
            x=resamp(a,r,n).astype(np.float32); n=len(x); e=np.ones(n,np.float32)
            if I.sus:
                k=int((D+I.early)*SR); R=int(I.rel*SR)
                if k<n: q=min(R,n-k); e[k:k+q]*=np.cos(np.linspace(0,np.pi/2,q))**2; e[k+q:]=0
                if I.att: q=min(n,int(I.att*SR)); e[:q]*=np.linspace(0,1,q)**.8
                if swell: e*=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(swell)),swell).astype(np.float32)
            else:
                q=min(n,2000); e[-q:]*=np.linspace(1,0,q)
            x*=e[:,None]; amp=I.gain*g*(.12+.88*vv**1.5)/cp**.62
            s.E.setdefault(I.name,[]).append(amp*amp*cp**.2); s._n=1
            s.put(panw(x,np.clip((I.pan if pan is None else pan)+(s.g.uniform(-.12,.12) if cp>1 else 0)+sp*(c-(cp-1)/2),-1,1),I.wid),t0-I.early+s.g.normal(0,hum)+(s.g.uniform(0,.014) if cp>1 else 0),amp,I.wet)
    def mel(s,I,b,txt,v=.7,tr=0,**k):
        """'A4:1 D5:1.5 r:1 F#5:.5>' ; a trailing ! accents, ' ~' ties by legato"""
        for w in txt.split():
            if w=='|': continue
            n,d=w.split(':'); ac=d.endswith('!'); d=float(eval(d.rstrip('!')))
            if n!='r':
                for q in n.split('+'): s.note(I,b,d,midi(q)+tr,min(1,v+(.15 if ac else 0)),**k)
            b+=d
        return b
    def hit(s,p,b,g=1.,wet=.4,pan=0.,r=1.,sec=None,cut=None,fade=.3,rev=False,wid=1.):
        a=load(p if p.startswith('/') else V+p)
        if r!=1: a=resamp(a,r,int(len(a)/r)).astype(np.float32)
        if rev: a=a[::-1].copy()
        if cut: a=a[:int(cut*SR)].copy(); q=min(len(a),int(fade*SR)); a[-q:]*=np.linspace(1,0,q)[:,None]
        t=(s.t(b) if sec is None else sec)
        if rev: t-=len(a)/SR
        pk=np.abs(a).max() or 1; s.put(panw(a/pk,pan,wid),t,g,wet)
    def raw(s,a,sec,g=1.,wet=.3): s.put(a.astype(np.float32),sec,g,wet)
    def done(s,name,lufs=-16.,wet=1.,low=1.,ceil=.89):
        s.bal={k:round(10*np.log10(np.mean(v)+1e-12),1) for k,v in s.E.items()}; print('  ',name,sorted(s.bal.items(),key=lambda q:-q[1]),flush=True)
        o=s.dry-s.pc; print('   perc',round(loud(s.pc),1),'orch',round(loud(o),1),'perc peak',round(20*np.log10(np.abs(s.pc).max()+1e-9),1),'orch peak',round(20*np.log10(np.abs(o).max()+1e-9),1),flush=True)
        a=np.abs(s.pc).max(1); k=.42; q=np.where(a>k,(k+(1-k)*.62*np.tanh((a-k)/((1-k)*.62)))/np.maximum(a,1e-9),1.); s.dry+=(s.pc*(q-1)[:,None]).astype(np.float32) # the drums' own soft ceiling
        w=s.hall(s.send); x=np.zeros((max(len(w),s.N),2),np.float32); x[:s.N]+=s.dry; x[:len(w)]+=w.astype(np.float32)*wet
        x=sosfilt(butter(2,28,'high',fs=SR,output='sos'),x,axis=0)
        if s.loop:
            y=x[:s.n].copy(); r=x[s.n:]; 
            while len(r): q=min(len(r),s.n); y[:q]+=r[:q]; r=r[q:]
            y=tone(y); pre=int(.5*SR); x=np.concatenate([y[-pre:],y,y[:pre]])
        else:
            x=tone(np.concatenate([np.zeros((400,2)),x]))[400:]; e=np.abs(x).max(1); z=np.nonzero(e>e.max()*.0012)[0][-1]; x=x[:min(len(x),z+2000)]; q=min(len(x)//3,int(.5*SR)); x[-q:]*=(np.linspace(1,0,q)**1.5)[:,None]
        return master(x,name,lufs,ceil,dict(loop=s.loop,len=round(s.n/SR,6)))
def loud(x): # integrated loudness, simplified BS.1770
    y=sosfilt(butter(1,1500,'high',fs=SR,output='sos'),x,axis=0)*.58+x; y=sosfilt(butter(2,60,'high',fs=SR,output='sos'),y,axis=0)
    n=int(.4*SR); k=max(1,len(y)//(n//2)-1); p=np.array([(y[i*n//2:i*n//2+n]**2).mean(0).sum() for i in range(k)]); l=-.691+10*np.log10(p+1e-12); p=p[l>-60]
    if not len(p): return -60
    th=-.691+10*np.log10(p.mean())-10; q=p[(-.691+10*np.log10(p))>th]; return -.691+10*np.log10(q.mean())
def limit(x,ceil):
    from scipy.ndimage import maximum_filter1d,uniform_filter1d
    e=np.abs(x).max(1); g=np.minimum(1,ceil/np.maximum(e,1e-9)); w=int(.006*SR); g=1-maximum_filter1d(1-g,w*2+1); g=uniform_filter1d(g,w); 
    # let it recover slowly so nothing pumps
    r=np.exp(-1/(.12*SR)); m=1-g; d=8; md=m[:len(m)//d*d].reshape(-1,d).max(1); o=np.empty_like(md); c=0.; rd=r**d
    for i,v in enumerate(md): c=v if v>c else c*rd+v*(1-rd); o[i]=c
    o=np.interp(np.arange(len(x)),np.arange(len(o))*d,o); return x*np.minimum(g,1-uniform_filter1d(o,64))[:,None]
def tone(x,cur=((20,-3),(60,-1.8),(120,-.6),(300,-1),(800,0),(2000,2),(4000,5.5),(8000,8),(12000,7),(16000,4),(22050,0)),side=.82):
    n=len(x); f=np.fft.rfftfreq(n,1/SR); g=10**(np.interp(np.log(np.maximum(f,20)),np.log([c[0] for c in cur]),[c[1] for c in cur])/20)
    y=np.stack([np.fft.irfft(np.fft.rfft(x[:,c])*g,n) for c in(0,1)],1); m=y.mean(1,keepdims=True); return m+(y-m)*side
def master(x,name,lufs,ceil=.89,meta=None):
    for _ in range(2): x=x*10**((lufs-loud(x))/20); pk=np.abs(x).max(); x=limit(x,ceil)
    wavfile.write(f'{HERE}/out/{name}.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16))
    m={**(meta or {}),'dur':round(len(x)/SR,3),'lufs':round(float(loud(x)),1),'over':round(float(20*np.log10(pk/ceil)),1)}; json.dump(m,open(f'{HERE}/out/{name}.json','w')); print(name,m,flush=True); return x
