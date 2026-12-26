from eng import *
H={}; [H.update(json.load(open(p))) for p in glob.glob('hits_*.json')]
old={}
for n in sys.argv[1:]:
    a=wavfile.read(f'out/sfx_{n}.wav')[1]/32768.; m=a.mean(1); w=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/SR); c=np.cumsum(w)/w.sum(); k=441; e=np.array([np.sqrt((m[i:i+k]**2).mean()) for i in range(0,len(m)-k,k)]); pk=e.argmax()*.01; on=np.nonzero(e>e.max()*.25)[0][0]*.01; print(n.ljust(11),'median pitch',int(f[np.searchsorted(c,.5)]),'90% below',int(f[np.searchsorted(c,.9)]),'peak at',round(pk,2),'starts',round(on,2),'hit',H.get(n),'clip',int((np.abs(a)>.995).sum()))
