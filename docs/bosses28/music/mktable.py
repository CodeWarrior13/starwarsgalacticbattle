# Writes the sound list inside js/boss28-fx.js from the finished files. python3 mktable.py <out folder with the wavs and jsons>
import glob,hashlib,json,os,re,sys,wave
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'); O=sys.argv[1]; H={'b_raise':1.05,'b_missile':.62,'b_force':.3,'b_whip':.27,'b_slice':.03,'c_zam':.1,'c_probe':.26,'c_forge':.2,'c_huy':.27,'c_pike':.3,'c_scal':.2,'c_asn':.13}; o=[]
d=lambda f:(lambda w:round(w.getnframes()/w.getframerate(),4))(wave.open(f))
for f in sorted(glob.glob(R+'/audio/boss28/*.mp3')):
    n=os.path.basename(f)[:-4]; v=hashlib.sha1(open(f,'rb').read()).hexdigest()[:6]
    if n.startswith(('b_','c_')): o.append(f"    {n}: {{ f: '{n}', hit: {H.get(n,.01)}, vol: 1.5, d: {d(f'{O}/sfx_{n}.wav')}, v: '{v}' }},")
    else: j=json.load(open(f'{O}/{n}.json')); o.append(f"    rb_{n}: {{ f: '{n}', mu: 1, vol: {1.35 if n.startswith('in_') else .85}{', loop: '+str(j['len']) if j.get('loop') else ''}, d: {d(f'{O}/{n}.wav')}, v: '{v}' }},")
p=R+'/js/boss28-fx.js'; s=open(p).read(); a,b='    // sounds: start\n','    // sounds: end\n'; i=s.index(a)+len(a); s=s[:i]+'\n'.join(o)+'\n'+s[s.index(b):]; open(p,'w').write(s); print(len(o),'sounds')
