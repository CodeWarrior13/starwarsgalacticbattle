from eng import *
o={}
for p in sorted(glob.glob('out/*.json')):
    n=os.path.basename(p)[:-5]; m=json.load(open(p)); a=wavfile.read(f'out/{n}.wav')[1]/32768.; 
    if m.get('loop'): a=a[int(.5*SR):int(.5*SR)+int(m['len']*SR)]
    k=40 if n.startswith('sfx_') else 150; q=np.sqrt(np.array([(b**2).mean() for b in np.array_split(a.mean(1) if 0 else a[:,0],k)])); q=(q/q.max())**.8
    o[n]=dict(d=round(len(a)/SR,2),l=m['len'] if m.get('loop') else 0,p=''.join('0123456789abcdefghijklmnopqrstuvwxyz'[min(35,int(x*35.9))] for x in q))
json.dump(o,open('peaks.json','w')); print(len(o))
