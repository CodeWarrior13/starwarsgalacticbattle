# The next update's buttons, screens and room tones. Original, all made from noise and sine waves. ORCH=<music folder> python3.13 sfxui.py [name...]
import sys,os,subprocess
sys.path.insert(0,os.environ.get('ORCH') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../skins/ny27/music')); DEST=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../audio/aud28')); os.chdir(sys.path[0])
ARGS=sys.argv[1:]; sys.argv=sys.argv[:1]
from sfx import *
R2=Hall(1.6,.8,seed=15); BIG=Hall(3.2,1.4,seed=19)
def ph(f): return 2*np.pi*np.cumsum(f)/SR
def sw(d,fs,ts=None): q=T(d); return np.sin(ph(np.interp(q,ts or np.linspace(0,d,len(fs)),fs)))
def e_(d,a,dec): q=T(d); return np.minimum(1,q/a)*np.exp(-np.maximum(0,q-a)/dec)
def click(s,t=0,lo=1500,hi=7000,g=.5,dec=.005): s.add(bp(nz(.04),lo,hi)*np.exp(-T(.04)/dec)[:,None],t,g,.2)
def clank(s,t,fs,g,dec=.1): s.add(st2(tones([(f,1/(i+1)) for i,f in enumerate(fs)],.9,dec,.0008)),t,g,.35); click(s,t,900,8000,.4*g,.007)
def thud(s,t,f=46,g=.8,dec=.07): d=.5; q=T(d); s.add(np.sin(ph(f+120*np.exp(-q/.018)))*np.exp(-q/dec),t,g,.15)
def note(s,t,f,g,dec=.25,p=0,a=.004): s.add(st2(tones([(f,1),(f*2,.25),(f*3.01,.08)],dec*4,dec,a),p),t,g,.5)
# ---- small things you touch
def tap(): s=S(.25,ROOM); click(s,0,1800,7000,.5,.003); s.add(sw(.05,[1500,900])*e_(.05,.001,.012),0,.5,.2); s.done('tap',.42,.3)
def tab(): s=S(.3,ROOM); click(s,0,1200,6000,.4,.003); s.add(sw(.08,[620,940])*e_(.08,.002,.025),.01,.6,.25); s.done('tab',.42,.3)
def cardflip(): s=S(.6,ROOM); s.add(swish(.2,700,4200,.6),0,.5,.2); click(s,.17,1200,6500,.8,.006); s.add(sw(.1,[240,150])*e_(.1,.001,.03),.17,.6,.2); note(s,.2,1174.7,.12,.12); s.done('cardflip',.5,.5)
def cardback(): s=S(.5,ROOM); s.add(swish(.18,3800,700,.4),0,.5,.2); click(s,.15,900,4800,.7,.006); s.add(sw(.1,[190,120])*e_(.1,.001,.03),.15,.6,.2); s.done('cardback',.46,.5)
def drawer(): # a metal drawer runs out on its rails and stops
    s=S(.7,R2); q=T(.3); s.add(bp(nz(.3),500,3800)*(np.minimum(1,q/.03)*np.interp(q,[0,.3],[.5,1])*(1+.5*np.sign(np.sin(2*np.pi*46*q))))[:,None],0,.35,.25); s.add(sw(.3,[180,420])*np.minimum(1,(.3-q)/.05),0,.2,.2); clank(s,.28,(520,1390,2450),.5,.06); thud(s,.28,60,.5,.04); s.done('drawer',.5,.6)
def drawerin(): s=S(.6,R2); q=T(.24); s.add(bp(nz(.24),400,3000)*(np.interp(q,[0,.24],[1,.5])*(1+.5*np.sign(np.sin(2*np.pi*46*q))))[:,None],0,.35,.25); s.add(sw(.24,[400,170]),0,.18,.2); clank(s,.22,(390,1020),.45,.04); thud(s,.22,52,.6,.05); s.done('drawerin',.5,.6)
def panel(): s=S(.8,R2); s.add(swish(.28,400,3600,.7),0,.4,.3); [note(s,.06+i*.05,f,.28,.16,p) for i,(f,p) in enumerate(((587.3,-.3),(880,.3)))]; s.done('panel',.42,.6)
def shutp(): s=S(.6,R2); s.add(swish(.22,3200,420,.3),0,.45,.3); note(s,.02,587.3,.2,.1); note(s,.07,440,.2,.12); s.done('shutp',.38,.5)
def vote(): s=S(.8,ROOM); click(s,0,1500,7000,.5); thud(s,0,90,.6,.04); note(s,.03,784,.3,.18); note(s,.09,1174.7,.3,.22); s.done('vote',.5,.6)
def nope(): s=S(.4,ROOM); [s.add(np.tanh(1.5*sw(.09,[190,170]))*e_(.09,.003,.06),t,.5,.15) for t in(0,.11)]; s.done('nope',.42,.3)
def swap(): s=S(.5,ROOM); s.add(swish(.16,900,5200,.5),0,.4,.2); s.add(sw(.14,[480,1180])*e_(.14,.01,.05),.02,.35,.3); click(s,.13,2000,8000,.5); s.done('swap',.46,.5)
def tick(): s=S(.15,ROOM); s.add(sw(.03,[1250,1050])*e_(.03,.001,.008),0,.6,.2); click(s,0,2500,8000,.3,.002); s.done('tick',.34,.2)
def reveal(): s=S(1.9,BIG); s.add(swish(.5,300,5200,.85),0,.4,.4); thud(s,.46,50,.8,.1); [note(s,.47+i*.035,f,.3,.5,p) for i,(f,p) in enumerate(((440,-.4),(659.3,.4),(880,-.2),(1318.5,.3)))]; s.done('reveal',.62,1.)
# ---- donations
def giftopen(): # a small vault door: bolts back, hiss, light
    s=S(1.3,R2); [clank(s,t,(430*(1+t),1170,2310),.5,.03) for t in(0,.09,.18)]; q=T(.5); s.add(bp(nz(.5),1800,9000)*(np.minimum(1,q/.03)*np.exp(-q/.14))[:,None],.24,.35,.3); thud(s,.24,55,.7,.08); [note(s,.34+i*.06,f,.22,.3,p) for i,(f,p) in enumerate(((523.3,-.3),(784,.3),(1046.5,0)))]; s.done('giftopen',.55,.8)
def chip(s,t,f,g=.3,p=0): s.add(st2(tones([(f,1),(f*1.51,.7),(f*2.31,.4)],.3,.045,.0005),p),t,g,.3)
def giftsend(): # credits stream away and a ship takes them up
    s=S(1.9,BIG); g=np.random.default_rng(3); [chip(s,i*.045,g.uniform(3000,5200),.28*(1-i*.05),-0.6+i*.1) for i in range(12)]; s.add(swish(.9,260,6000,.75),.1,.5,.4); s.add(sw(.8,[110,150,520])*e_(.8,.3,.25),.15,.4,.35); note(s,.85,880,.22,.4); note(s,.93,1318.5,.22,.5); s.done('giftsend',.62,1.)
def giftin(): # credits pour in, then settle
    s=S(1.5,R2); g=np.random.default_rng(5); [chip(s,.03+g.beta(1.4,2)*.6,g.uniform(2900,5600),g.uniform(.15,.34),g.uniform(-.6,.6)) for i in range(22)]; thud(s,0,70,.6,.05); [note(s,.08+i*.07,f,.28,.35,p) for i,(f,p) in enumerate(((659.3,-.2),(830.6,.2),(987.8,0)))]; s.done('giftin',.6,.8)
def giftnew(): # someone sent you something: a comm chime
    s=S(1.7,R2); [s.add(st2(np.sin(2*np.pi*f*T(.09))*np.minimum(1,np.minimum(T(.09),.09-T(.09))/.005)),t,.3,.5) for f,t in((1174.7,0),(1568,.1))]; [note(s,.24+i*.08,f,.3,.5,p) for i,(f,p) in enumerate(((784,-.3),(1174.7,.3),(1568,0)))]; g=np.random.default_rng(8); [chip(s,.5+i*.05,g.uniform(3400,5400),.14) for i in range(5)]; s.done('giftnew',.55,.9)
# ---- battles
def key(): s=S(.35,ROOM); click(s,0,700,5200,.6,.005); thud(s,0,110,.5,.022); s.add(sw(.07,[420,560])*e_(.07,.002,.02),.01,.4,.2); s.done('key',.46,.3)
def ultkey(): s=S(.8,R2); click(s,0,700,5200,.6); thud(s,0,70,.8,.06); s.add(np.tanh(1.8*sw(.45,[150,300]))*e_(.45,.02,.16),0,.35,.3); note(s,.04,587.3,.25,.25); s.done('ultkey',.55,.6)
def ultready(): # the shutter splits open and the charge glows behind it
    s=S(1.6,R2); q=T(.34); clank(s,0,(310,860,1610),.5,.05); s.add(bp(nz(.34),260,3000)*((1+.6*np.sign(np.sin(2*np.pi*58*q)))*np.minimum(1,(.34-q)/.06))[:,None],.03,.4,.3); s.add(sw(.34,[90,210]),.03,.35,.2); thud(s,.36,48,.7,.09); [note(s,.34+i*.04,f,.25,.45,p) for i,(f,p) in enumerate(((440,-.4),(659.3,.3),(880,0)))]; s.done('ultready',.6,.9)
def ko(): s=S(1.,R2); s.add(np.tanh(1.5*sw(.5,[330,150,48]))*e_(.5,.005,.2),0,.5,.25); s.add(crackle(.5,40,1500,7000,6),.02,.3,.3); thud(s,.3,42,.9,.1); s.done('ko',.55,.7)
def fight(): # the doors of the Fight button: unlock, split, and the engines catch
    s=S(1.25,BIG); clank(s,0,(240,655,1310),.8,.08); thud(s,0,44,1.,.12); q=T(.3); s.add(bp(nz(.3),220,2600)*((1+.5*np.sign(np.sin(2*np.pi*52*q)))*np.minimum(1,(.3-q)/.05))[:,None],.04,.4,.3); q=T(.9); s.add(st2(np.tanh(1.3*(sw(.9,[70,120,360])+.5*sw(.9,[105,181,541]))))*(np.minimum(1,q/.35)*np.minimum(1,(.9-q)/.15))[:,None],.14,.45,.3); s.done('fight',.72,.9)
def hyper(): # the jump, 1.1 seconds of stars stretching, then the boom as you arrive at 1.10
    s=S(3.,BIG); q=T(1.1); u=(q/1.1); s.add(st2(np.tanh(1.5*(np.sin(ph(60+50*u+420*u**5))+.6*np.sin(ph(91+76*u+640*u**5)))))*(np.minimum(1,q/.1)*(.35+.65*u**2))[:,None],0,.55,.3); s.add(swish(1.1,160,8000,.97),0,.65,.35); s.add(sw(1.1,[300,420,2600],[0,.8,1.1])*u**3,0,.2,.4); burst(s,1.1,.8,.9,.5); q=T(1.3); s.add(lp(nz(1.3),700)*np.exp(-q/.35)[:,None],1.12,.4,.5); s.done('hyper',.85,1.2)
def turn(): s=S(.5,ROOM); note(s,0,880,.2,.1); note(s,.07,1174.7,.25,.16); s.done('turn',.32,.4)
# ---- placement and leagues
def plopen(): s=S(1.5,BIG); thud(s,0,40,1.,.16); clank(s,0,(196,523,1046),.5,.15); s.add(swish(.7,200,4200,.6),.05,.4,.4); [note(s,.25+i*.09,f,.25,.5,p) for i,(f,p) in enumerate(((293.7,-.3),(440,.3),(587.3,0)))]; s.done('plopen',.66,1.)
# ---- rooms (16 second loops, no seam)
LOOP=16
def room(name,x,pk): # x is 19 s long: the last 3 fade into the first 3, then 0.7 s repeat so a player can loop inside it
    n=LOOP*SR; f=3*SR; u=np.linspace(0,1,f)[:,None]; y=x[:n].copy(); y[:f]=y[:f]*np.sqrt(u)+x[n:n+f]*np.sqrt(1-u); y=np.concatenate([y,y[:int(.7*SR)]]); y*=pk/np.abs(y).max(); wavfile.write(f'{HERE}/out/sfx_{name}.wav',SR,(y*32767).astype(np.int16)); print(name,len(y)/SR,flush=True)
def slow(d,k,seed,lo=.3): g=np.random.default_rng(seed); return np.interp(T(d),np.linspace(0,d,k),g.uniform(lo,1,k))
def pad(d,fs,seed): q=T(d); g=np.random.default_rng(seed); return sum(st2(np.sin(2*np.pi*f*q+g.uniform(0,6)+.6*np.sin(2*np.pi*g.uniform(.07,.2)*q))*slow(d,14,seed+i,.15),g.uniform(-.7,.7))*a for i,(f,a) in enumerate(fs))
def a_cal(): # a holo table: projector hum, high air, a data blip now and then
    d=19; s=S(d,BIG); s.add(pad(d,((110,1),(165,.6),(220,.5),(329.6,.35),(440,.25),(659.3,.14)),4),0,.6,.4); s.add(bp(nz(d),2500,7000)*slow(d,20,9)[:,None],0,.1,.3); g=np.random.default_rng(12)
    for t in np.arange(1.5,16,2.3): f=g.choice([1318.5,1568,1760,2093]); note(s,t+g.uniform(0,1),f,.06,.12,g.uniform(-.8,.8))
    room('a_cal',s.d+s.h(s.w)[:s.n],.5)
def a_hangar(): # a ship bay: engines idling far off, a loader, steam
    d=19; s=S(d,BIG); s.add(lp(nz(d),150,3)*slow(d,16,3,.55)[:,None],0,.7,.3); s.add(pad(d,((55,1),(82.4,.6),(110.6,.5),(146.8,.2)),7),0,.5,.3); s.add(bp(nz(d),500,1800)*slow(d,24,5,.1)[:,None],0,.08,.5); g=np.random.default_rng(6)
    for t,f in((2.1,310),(5.4,420),(5.75,390),(10.2,260),(13.6,350)): clank(s,t,(f,f*2.6,f*4.1),.07,.16)
    for t in(3.6,11.7): q=T(.9); s.add(bp(nz(.9),2500,8000)*(np.minimum(1,q/.1)*np.exp(-q/.25))[:,None],t,.06,.6)
    room('a_hangar',s.d+s.h(s.w)[:s.n],.5)
def a_place(): # the war room before your five battles: a slow pulse and a radar sweep
    d=19; s=S(d,BIG); s.add(pad(d,((73.4,1),(110,.7),(146.8,.45),(220,.2),(349.2,.1)),11),0,.55,.4); [(thud(s,t,44,.34,.13),thud(s,t+.28,42,.2,.1)) for t in np.arange(0,18.5,2)]
    for t in np.arange(1,18,4): note(s,t,1046.5,.07,.5,-.5+t/18); note(s,t+.5,1046.5,.025,.5,.5-t/18)
    room('a_place',s.d+s.h(s.w)[:s.n],.5)
def a_vault(): # the vault: a deep hum and the odd credit settling
    d=19; s=S(d,BIG); s.add(pad(d,((65.4,1),(98,.6),(130.8,.5),(196,.35),(392,.14),(523.3,.1)),15),0,.6,.4); g=np.random.default_rng(16)
    for t in(1.2,1.27,4.9,7.7,7.78,7.9,11.4,14.2,14.3): chip(s,t,g.uniform(3000,5200),.035,g.uniform(-.8,.8))
    room('a_vault',s.d+s.h(s.w)[:s.n],.45)
def a_crowd(): # an arena full of people between the big moments
    d=19; s=S(d,BIG); g=np.random.default_rng(21); q=T(d); x=np.zeros((len(q),2))
    for i in range(46): # many voices, each its own pitch, mouth and rhythm
        f0=g.uniform(95,250); rate=g.uniform(2.2,4.6); k=int(d*rate); p=ph(f0*np.interp(q,np.linspace(0,d,k),g.uniform(.86,1.2,k)))/(2*np.pi); v=2*(p%1)-1; a=np.interp(q,np.linspace(0,d,k*2),np.clip(g.uniform(-.5,1,k*2),0,1)); c=g.uniform(420,1500); x+=st2(bp(v,c*.8,c*1.5)*a,g.uniform(-.95,.95))*g.uniform(.4,1)
    s.add(lp(x,2400),0,.7,.6); s.add(bp(nz(d),350,2200)*slow(d,26,4,.4)[:,None],0,.3,.5)
    for t in np.sort(g.uniform(0,18.5,120)): s.add(bp(nz(.03),900,4200)*np.exp(-T(.03)/.006)[:,None],t,g.uniform(.01,.04),.8)
    room('a_crowd',s.d+s.h(s.w)[:s.n],.55)
SK=('SR','S','T')
ALL=['tap','tab','cardflip','cardback','drawer','drawerin','panel','shutp','vote','nope','swap','tick','reveal','giftopen','giftsend','giftin','giftnew','key','ultkey','ultready','ko','fight','hyper','turn','plopen','a_cal','a_hangar','a_place','a_vault','a_crowd']
for n in (ARGS or ALL):
    globals()[n](); m=n.startswith('a_'); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{HERE}/out/sfx_{n}.wav','-ac','2','-ar','44100','-b:a','72k' if m else '96k',f'{DEST}/{n}.mp3'],check=True)
