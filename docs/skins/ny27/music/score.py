# The exact times of every big hit and every tune note in the show's music, for the fireworks to follow. Writes ny/score.json
import json,sys
import cues,eng,lib
R={}
class Rec(eng.Cue):
    def __init__(s,*a,**k):
        super().__init__(*a,**k); s.hits=[]; s.tune=[]; s.inmel=0; Rec.cur=s; s.lp=k.get('loop',False); s.nb=a[1]
    def put(s,*a,**k): pass
    def raw(s,*a,**k): pass
    def hit(s,p,b,g=1.,*a,**k): pass
    def note(s,I,b,d,m,v=.7,g=1.,*a,**k):
        if s.inmel and g*v>.2 and k.get('tr',0)==0: s.tune.append((round(float(s.t(b)),3),round(float(s.t(b+d)-s.t(b)),2),int(m),round(float(v*g),2)))
    def mel(s,*a,**k): s.inmel=1; super().mel(*a,**k); s.inmel=0
    def done(s,name,*a,**k):
        L=s.t(s.nb); T={}
        for t,d,m,v in s.tune: # doubled notes: keep one, the loudest and highest
            q=round(t,2); o=T.get(q)
            if not o or v>o[2]+.12 or (abs(v-o[2])<=.12 and m>o[1]): T[q]=(max(d,o[0]) if o else d,m,max(v,o[2]) if o else v)
        H={}
        for t,w in s.hits: H[round(t,2)]=max(H.get(round(t,2),0),w)
        R[name]=dict(l=round(float(L),3) if s.lp else 0,h=[[t,w] for t,w in sorted(H.items()) if t<L or not s.lp],m=[[t,d,m] for t,(d,m,v) in sorted(T.items())])
eng.Cue=Rec; cues.Cue=Rec
def rec(w,k=1.):
    def f(c,b,*a,**kw):
        v=a[0] if a and isinstance(a[0],float) else .8
        c.hits.append((float(c.t(b)),w))
    return f
nop=lambda *a,**k:None
for n in ['pad','arp','ost','ostc','gliss','troll','snroll','swellc','chimes','tri','riser','timp','bd','taiko','tom','sn']: setattr(cues,n,nop)
def tut(c,b,mel,cs,*a,**k):
    c.mel(None,b,mel,.95)
    for q in cs: c.hits.append((float(c.t(b+q[0])),2))
cues.tutti=tut
for n,w in [('crash',3),('boom',3),('gong',3),('dun',3)]: setattr(cues,n,rec(w))
I0=cues.I; cues.I=lambda k:None
for n in ['midnight','sparklers','comets','crests','kyber','legends','topthree','heartbeat','liftoff','finale','ending']:
    getattr(cues,n)(); r=R[n]; print(n,'loop',r['l'],'hits',len(r['h']),[x[0] for x in r['h']][:14],'tune',len(r['m']),[(x[0],x[2]) for x in r['m']][:8])
json.dump(R,open('../ny/score.json','w'),separators=(',',':'))
