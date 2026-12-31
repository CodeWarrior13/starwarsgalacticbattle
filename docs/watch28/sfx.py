# Sounds for watching battles: twelve cheers, the crowd and the doors. Original, made from noise and sine waves. ORCH=<orch> python3.13 sfx.py
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__)); ARGS=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,os.path.join(HERE,'../bosses28/music'))
src=open(os.path.join(HERE,'../bosses28/music/sfx28.py')).read(); src=src[:src.index('def b_ignite(')].replace('ARGS=sys.argv[1:]; sys.argv=sys.argv[:1]',''); __file__=os.path.join(HERE,'../bosses28/music/sfx28.py'); exec(src)
G=lambda n:np.random.default_rng(n)
def formant(d,f,bands,seed,rough=.5,noise=.4):
    q=T(d); g=G(seed); p=ph(f)/(2*np.pi); saw=2*(p%1)-1; r=saw*(1+rough*np.sin(ph(f*.5)))+noise*g.standard_normal(len(q)); x=np.zeros(len(q))
    for lo,hi,a in bands: x+=a*nrm(sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),r))
    return np.tanh(1.4*x)
def claps(s,d,rate,g,seed,shape): # many hands
    r=G(seed)
    for i in range(int(d*rate)):
        t=r.uniform(0,d); a=np.interp(t,*shape); q=T(.05); c=r.uniform(900,2100); s.add(st2((bp(r.standard_normal((len(q),2)),c*.7,c*2.4)[:,0])*np.exp(-q/r.uniform(.006,.012)),r.uniform(-.9,.9)),t,g*a*r.uniform(.4,1),.3)
def voices(s,d,g,seed,f0,bands,shape,n=14):
    r=G(seed); q=T(d); e=np.interp(q,*shape)
    for i in range(n): f=np.interp(q,np.linspace(0,d,6),f0*r.uniform(.7,1.5)*np.array([.9,1.1,1.15,1.1,1.,.85])*r.uniform(.95,1.05,6)); s.add(st2(formant(d,f,bands,seed*50+i,.2,.5)*e,r.uniform(-.9,.9)),r.uniform(0,.12),g/n*2.2,.35)
AH=((600,1100,1.),(1100,1700,.5),(2300,3000,.2)); OH=((350,650,1.),(700,1000,.5)); 
def w_crowd(): s=S(4.,BIG); sh=([0,.35,2.2,3.6],[0,1,.7,0]); claps(s,3.6,150,.5,3,sh); voices(s,3.5,.6,4,210,AH,sh,18); s.done('w_crowd',.7)
def w_ooh(): s=S(1.9,BIG); voices(s,1.5,.8,7,190,OH,([0,.12,.7,1.5],[0,1,.7,0]),16); s.done('w_ooh',.55)
def w_shut(): s=S(1.3,R2); q=T(.4); s.add(bp(nz(.4),300,2600)*(np.minimum(1,q/.3))[:,None],0,.4,.2); s.add(np.sin(ph(48+110*np.exp(-T(.5)/.03)))*np.exp(-T(.5)/.12),.4,1.,.2); s.add(st2(tones([(310,1),(517,.6),(1204,.3)],.5,.07,.0008)),.4,.5,.3); s.done('w_shut',.75)
def w_open(): s=S(1.3,R2); s.add(bp(nz(.12),1400,9000)*np.exp(-T(.12)/.03)[:,None],0,.5,.3); q=T(.7); s.add(bp(nz(.7),250,2200)*(np.minimum(1,q/.05)*np.exp(-q/.2))[:,None],.05,.6,.2); s.add(hum(.6,150,([0,.6],[.7,1.6]),4)*np.exp(-T(.6)/.2)[:,None],.05,.2,.3); s.done('w_open',.62)
def ch_roar(): s=S(1.3,R2); q=T(1.15); f=np.interp(q,[0,.2,.55,.8,1.15],[150,235,190,260,150])*(1+.12*np.sin(2*np.pi*24*q)); s.add(st2(formant(1.15,f,((400,800,1.),(900,1500,.8),(1900,2600,.3)),5,.9,.35)*np.minimum(1,q/.06)*np.minimum(1,(1.15-q)/.3)),0,.8,.25); s.done('ch_roar',.7)
def chirp(s,t,a,b,d,g=.4,sq=1.6): q=T(d); s.add(st2(np.tanh(sq*np.sin(ph(np.interp(q,[0,d],[a,b])+30*np.sin(2*np.pi*31*q))))*np.minimum(1,np.minimum(q,d-q)/.006)),t,g,.2)
def ch_beep(): s=S(1.1,ROOM); [chirp(s,*x) for x in((0,900,1900,.1),(.13,2100,1500,.08),(.24,1300,1300,.07),(.34,1800,2700,.16),(.54,2400,1100,.2))]; s.done('ch_beep',.5)
def ch_shot(): s=S(1.,R2); q=T(.3); s.add(st2(np.tanh(2.2*np.sin(ph(1900*np.exp(-q/.06)+210)))*np.exp(-q/.07)),0,.6,.25); s.add(st2(tones([(1865,1),(2794,.6),(3729,.4)],.6,.16,.002)),.2,.5,.4); s.done('ch_shot',.6)
def ch_yoda(): s=S(1.7,BIG); [s.add(st2(tones([(f,1),(f*2.76,.35),(f*5.4,.12)],1.2,.3,.002),p),t,.5,.5) for t,f,p in((0,523,-.3),(.16,659,.2),(.32,784,0))]; s.done('ch_yoda',.55)
def ch_vader(): s=S(1.6,BIG); q=T(1.3); s.add(hum(1.3,55,([0,.1,1.3],[.6,1.05,1.]),6)*(np.minimum(1,q/.08)*np.exp(-np.maximum(0,q-.5)/.25))[:,None],0,.8,.4); [s.add(np.sin(ph(38+60*np.exp(-T(.4)/.02)))*np.exp(-T(.4)/.1),t,.9,.2) for t in(0,.3)]; s.done('ch_vader',.7)
def ch_grogu(): s=S(1.,ROOM); q=T(.7); f=np.interp(q,[0,.18,.4,.7],[420,620,560,700])*(1+.02*np.sin(2*np.pi*9*q)); s.add(st2(formant(.7,f,((500,900,1.),(1300,2000,.6)),9,.1,.12)*np.minimum(1,q/.05)*np.minimum(1,(.7-q)/.2)),0,.7,.25); s.done('ch_grogu',.5)
def ch_leia(): s=S(1.5,BIG); [s.add(st2(np.tanh(1.3*sum(np.sin(ph(np.full(len(T(d)),f*k)))/k for k in(1,2,3,4,5)))*np.minimum(1,T(d)/.03)*np.minimum(1,(d-T(d))/.08)),t,.35,.4) for t,f,d in((0,392,.16),(.17,392,.12),(.3,587,.6))]; s.done('ch_leia',.55)
def ch_obi(): s=S(1.4,R2); q=T(1.2); s.add(hum(1.2,112,([0,.05,.22,1.2],[.35,1.8,1.02,1.]),3)*(np.minimum(1,q/.12)*np.exp(-np.maximum(0,q-.4)/.3))[:,None],0,.7,.25); s.add(bp(nz(.4),1200,9000)*env(T(.4),.05,.1)[:,None],0,.45,.3); s.done('ch_obi',.6)
def ch_palp(): s=S(1.5,BIG); r=G(12); q=T(1.); g=np.repeat(r.random(int(len(q)/900)+1)>.45,900)[:len(q)]; s.add(bp(r.standard_normal((len(q),2)),1500,11000)*(g*np.exp(-q/.4))[:,None],0,.7,.4); s.add(np.sin(ph(np.full(len(q),50.)))*np.exp(-q/.3),0,.5,.2); s.done('ch_palp',.6)
def ch_way(): s=S(1.6,BIG); [s.add(st2(tones([(f,1),(f*2.41,.6),(f*4.2,.4),(f*6.7,.2)],1.2,.28,.0008),p),t,.6,.45) for t,f,p in((0,440,-.2),(.22,440,.2),(.44,587,0))]; s.done('ch_way',.62)
def ch_trap(): s=S(1.3,ROOM); [chirp(s,t,720,480,.26,.5,2.4) for t in(0,.32,.64)]; s.done('ch_trap',.55)
def ch_gold(): s=S(1.1,ROOM); [chirp(s,i*.075,f,f*1.04,.05,.35,1.2) for i,f in enumerate((1400,1700,1500,1900,1600,2100))]; q=T(.3); s.add(bp(nz(.3),2000,6000)*np.exp(-q/.05)[:,None],.5,.25,.3); s.done('ch_gold',.5)
for n in ARGS or [k for k in list(globals()) if k.startswith(('ch_','w_'))]: globals()[n]()
