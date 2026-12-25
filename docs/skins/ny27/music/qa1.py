from orch import *
bad=[]
for k in sys.argv[1:]:
    i=I(k); lo,hi=i.keys[0]+i.o,i.keys[-1]+i.o; dv=[]; lev=[]
    for m in range(max(lo-1,28),hi+1,1):
        a,r=i.pick(m,.7); x=resamp(a,r,int(1.2*SR)).mean(1); f=440*2**((m-69)/12)
        y=x[int(.12*SR):int(.12*SR)+(24000 if i.sus else 12000)]
        if len(y)<4000: continue
        w=np.abs(np.fft.rfft(y*np.hanning(len(y)),1<<18)); fr=SR/(1<<18); best=[]
        for h in(1,2,3): 
            a0,b0=int(f*h*.955/fr),int(f*h*1.047/fr)
            if b0<len(w): j=a0+int(w[a0:b0].argmax()); best.append((w[j],1200*np.log2(j*fr/(f*h))))
        t=max(best); dv.append((round(t[1]),m)); 
        # is there energy an octave below that would mean the wrong octave?
        s1=w[int(f*.98/fr):int(f*1.02/fr)].max(); sb=w[int(f*.49/fr):int(f*.51/fr)].max(); 
        if sb>s1*2 and sb>w.max()*.3: bad.append((k,m,'octave low?'))
        e=(np.diff(x[:int(.6*SR)],prepend=0)*6+x[:int(.6*SR)]*.35); lev.append((10*np.log10((e**2).mean()+1e-12),m))
    b=[d for d in dv if abs(d[0])>18]; L=[l for l,_ in lev]; md=np.median(L); print(k,'med',round(md,1),'cents>18:',b,'level outliers:',[(m,round(l-md)) for l,m in lev if abs(l-md)>7],flush=True)
print(bad)
