import sys,json,glob; from eng import *
F=[261.63*2**(i/12) for i in range(12)]
for p in sorted(glob.glob('out/*.wav')):
    n=os.path.basename(p)[:-4]; 
    if len(sys.argv)>1 and n not in sys.argv[1:]: continue
    a=wavfile.read(p)[1]/32768.; m=json.load(open(p[:-4]+'.json')); d=np.abs(np.diff(a,2,axis=0)).max(1); 
    # clicks: a single-sample kink far above its surroundings
    from scipy.ndimage import maximum_filter1d,median_filter
    b=d[:len(d)//64*64].reshape(-1,64); pk=b.max(1); md=np.median(b,1)+1e-6; ck=[round((i*64)/SR,2) for i in np.nonzero((pk/md>40)&(pk>.12))[0]]
    seam=''
    if m.get('loop'): L=int(m['len']*SR); s0=int(.5*SR); seam='seam %.5f'%np.abs(a[s0+L-200:s0+L+200]-a[s0-200:s0+200]).max()
    S=np.abs(np.fft.rfft(a[:len(a)//2*2].mean(1)))**2; f=np.fft.rfftfreq(len(a)//2*2,1/SR); e=lambda l,h:10*np.log10(S[(f>=l)&(f<h)].sum()/S.sum()+1e-12)
    env=np.sqrt((a[:len(a)//22050*22050].reshape(-1,22050,2)**2).mean((1,2))); db=20*np.log10(env+1e-6)
    c=np.corrcoef(a[:,0],a[:,1])[0,1]
    print(n.ljust(13),m['dur'],m['lufs'],'over',m['over'],seam,'clicks',ck[:6],'low/mid/pres/air',*[round(e(*q)) for q in((20,120),(120,500),(500,2500),(2500,6000),(6000,16000))],'corr',round(c,2),'range',round(np.percentile(db,95)-np.percentile(db,10)))
