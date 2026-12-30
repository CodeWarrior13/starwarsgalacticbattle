# js/ny27-sounds.js: what each file is, where its impact is, and how loud it plays
import json,glob,os,hashlib,sys
H={}
for p in glob.glob('hits_*.json'): H.update(json.load(open(p)))
H.update(staff=.33,slam=.38,lightsout=.02,stomp=.01,flyby=1.5,fw_launch=.01,fw_burst=.01,fw_crackle=.01,fw_legend=.01,ignition=.02,tick=.005,bell=.005,dundundun=.05)
FX='fw_launch fw_burst fw_crackle fw_willow fw_kyber fw_legend lantern_on pour ignition rocket star_in buy gift claim signal tick bell dundundun lightsout growl claw1 claw2 maul charge cannon cannon_s slam flyby blaster1 blaster2 blaster3 staff spice_open spice_hit stomp punch swing thr_rev thr_slam city_land city_dark city_on lift_ding lift_open lift_win lift_low lift_fail pop card clank coin seal'.split()
MU='rooftop stall lantern star sevenstars liftoff midnight log news transmission waiting shaft deep boss victory sparklers comets crests kyber legends topthree heartbeat finale ending'.split()
V=dict(fw_launch=.9,claim=1.15,gift=1.15,buy=1.1,star_in=1.2,lantern_on=1.1,blaster1=.8,blaster2=.8,blaster3=.8,swing=.8,punch=.9,cannon_s=.85,thr_rev=.95,thr_slam=1.1,city_land=.8,city_dark=.9,city_on=.9,lift_ding=1.05,lift_open=.95)
import wave
o=[]
D=lambda n:(lambda w:round(w.getnframes()/w.getframerate(),4))(wave.open(f'out/{n}.wav'))
for n in FX:
    f=f'{sys.argv[1]}/sfx_{n}.mp3'; v=hashlib.sha1(open(f,'rb').read()).hexdigest()[:6]; o.append(f"    {n}: {{ f: 'sfx_{n}', hit: {round(H.get(n,0)+.0,3)}{f', vol: {V[n]}' if n in V else ''}, d: {D('sfx_'+n)}, v: '{v}' }},")
for n in MU:
    f=f'{sys.argv[1]}/{n}.mp3'; v=hashlib.sha1(open(f,'rb').read()).hexdigest()[:6]; j=json.load(open(f'out/{n}.json')); o.append(f"    {n}: {{ f: '{n}', mu: 1, vol: 1.5{', loop: '+str(j['len']) if j.get('loop') else ''}, d: {D(n)}, v: '{v}' }},")
open(sys.argv[2],'w').write("// The Galactic New Year's sounds for js/cue27.js. Built by docs/skins/ny27/music/mktable.py.\n(function (root) {\n  if (!root.Cue27) return;\n  root.Cue27.add({\n"+'\n'.join(o)+"\n  }, 'audio/ny27/');\n})(window);\n"); print(len(FX),len(MU))
