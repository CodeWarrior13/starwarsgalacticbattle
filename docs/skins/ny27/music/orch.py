from eng import *
import eng
b='Brass/';st='Strings/';w='Woodwinds/'
NT=r'([A-G][#b]?\d)'
D=dict
SPEC=dict(
vn=(st+'Violin Section/susVib',NT+r'_v(\d)',D(gain=1.15,rel=.34,att=.06,early=.07,pan=-.38,wet=.42)),
vntr=(st+'Violin Section/Trem',NT+r'_v(\d)',D(gain=1.0,rel=.3,early=.04,pan=-.38,wet=.42)),
vnsp=(st+'Violin Section/Spic',NT+r'_v(\d)',D(gain=1.0,sus=False,pan=-.38,wet=.36)),
vnpz=(st+'Violin Section/Pizz',NT+r'_v(\d)',D(gain=.95,sus=False,pan=-.38,wet=.38)),
va=(st+'Viola Section/susvib',NT+r'_v(\d)',D(gain=1.0,rel=.32,att=.06,early=.07,pan=.05,wet=.42)),
vasp=(st+'Viola Section/spic',NT+r'_v(\d)',D(gain=.95,sus=False,pan=.05,wet=.36)),
vapz=(st+'Viola Section/pizz',NT+r'_v(\d)',D(gain=.9,sus=False,pan=.05,wet=.38)),
vatr=(st+'Viola Section/trem',NT+r'_v(\d)',D(gain=.95,rel=.3,early=.04,pan=.05,wet=.42)),
vc=(st+'Cello Section/susvib',NT+r'_v(\d)',D(gain=0.9,rel=.32,att=.05,early=.07,pan=.38,wet=.4)),
vcsp=(st+'Cello Section/spic',NT+r'_v(\d)',D(gain=1.0,sus=False,pan=.38,wet=.34)),
vcpz=(st+'Cello Section/pizzT',NT+r'_v(\d)',D(gain=1.0,sus=False,pan=.38,wet=.36)),
vctr=(st+'Cello Section/trem',NT+r'_v(\d)',D(gain=1.0,rel=.3,early=.04,pan=.38,wet=.4)),
cb=(st+'Solo Contrabass/SusVib',NT+r'_v(\d)',D(gain=0.82,rel=.3,att=.04,early=.06,pan=.5,wet=.34)),
cbsp=(st+'Solo Contrabass/Spic',NT+r'_v(\d)',D(gain=0.72,sus=False,pan=.5,wet=.32)),
cbpz=(st+'Solo Contrabass/Pizz',NT+r'_v(\d)',D(gain=0.62,sus=False,pan=.3,wet=.22)),
sv=(st+'Solo Violin/Arco Vib',NT+r'_(p|f)',D(gain=.9,rel=.28,early=.05,pan=-.25,wet=.45)),
hn=(b+'F Horn/sus',NT+r'_v(\d)',D(off=12,gain=1.45,rel=.3,early=.03,pan=-.2,wet=.62)),
hnst=(b+'F Horn/stac',NT+r'_v(\d)',D(gain=1.35,sus=False,pan=-.2,wet=.6)),
tp=(b+'Trumpet/sus',NT+r'_v(\d)',D(gain=1.1,rel=.2,early=.02,pan=.22,wet=.5)),
tpv=(b+'Trumpet/susvib',NT+r'_v(\d)',D(gain=1.15,rel=.22,early=.02,pan=.22,wet=.5)),
tpst=(b+'Trumpet/stac',NT+r'_v(\d)',D(gain=1.15,sus=False,pan=.22,wet=.48)),
tpm=(b+'Trumpet/harmonM-sus',NT+r'_v(\d)',D(gain=.8,rel=.15,early=.02,pan=.2,wet=.3)),
tb=(b+'Tenor Trombone/sus',NT+r'_v(\d)',D(off=12,gain=1.25,rel=.24,early=.03,pan=.35,wet=.5)),
tbst=(b+'Tenor Trombone/stac',NT+r'_v(\d)',D(gain=1.0,sus=False,pan=.35,wet=.48)),
tu=(b+'Tuba/sus',NT+r'_v(\d)',D(gain=0.78,rel=.25,early=.03,pan=.45,wet=.42)),
tust=(b+'Tuba/stac',NT+r'_v(\d)',D(gain=1.05,sus=False,pan=.45,wet=.4)),
fl=(w+'Flute/susvib',NT+r'_v(\d)',D(gain=.8,rel=.2,early=.03,pan=-.12,wet=.45)),
flst=(w+'Flute/stac',NT+r'_v(\d)',D(gain=.8,sus=False,pan=-.12,wet=.42)),
ob=(w+'Oboe/Vib',NT+r'_v(\d)',D(gain=.75,rel=.2,early=.03,pan=.1,wet=.42)),
cl=(w+'Clarinet/susLong',NT+r'_v(\d)',D(gain=.85,rel=.15,early=.02,pan=-.05,wet=.4)),
clst=(w+'Clarinet/stac',NT+r'_v(\d)',D(gain=.9,sus=False,pan=-.05,wet=.36)),
bn=(w+'Bassoon/vib',NT+r'_v(\d)',D(off=12,gain=.85,rel=.18,early=.02,pan=.15,wet=.38)),
bnst=(w+'Bassoon/stac',NT+r'_v(\d)',D(off=12,gain=.95,sus=False,pan=.15,wet=.34)),
hp=(st+'Harp',NT+r'_(mf|f)',D(gain=1.0,sus=False,pan=-.5,wet=.42)),
gl=('Percussion/Glock',NT,D(gain=1.3,sus=False,pan=-.3,wet=.5)),
xy=('Percussion/Xylo',NT,D(gain=0.9,sus=False,pan=.3,wet=.4)),
mb=('Percussion/Marimba',NT,D(gain=.7,sus=False,pan=.25,wet=.4)),
pn=('Keys/Upright Piano',r'dyn(\d)_rr\d_(\d+)',D(gain=1.0,sus=False,pan=-.05,wet=.34,wid=.8)),
)
_I={}
def I(k):
    if k in _I: return _I[k]
    if k in('ch','oo','ce','vb'): _I[k]=sf(k); return _I[k]
    d,rx,o=SPEC[k]
    if k=='pn':
        i=Inst.__new__(Inst); i.name='pn'; i.gain=o['gain'];i.rel=.4;i.att=0;i.early=0;i.sus=False;i.pan=o['pan'];i.wid=o['wid'];i.wet=o['wet'];i.rr={};i.o=0;i.c={}; z={}
        for p in sorted(glob.glob(V+d+'/*.wav')):
            m=re.search(rx,p); z.setdefault(21+2*int(m[2]),{}).setdefault(m[1],[]).append(p)
        i.z={q:[v[l] for l in sorted(v)] for q,v in z.items()}; i.keys=sorted(i.z)
    else: i=Inst(k,d,rx,**o)
    _I[k]=i; return i
def sf(k): # GM voices for what the library lacks: choir, celesta, vibraphone
    prog,opt,rng={'ch':(52,D(gain=.9,rel=.5,att=.12,early=.12,wet=.75,wid=1.4),range(40,85,3)),'oo':(53,D(gain=.9,rel=.5,att=.15,early=.12,wet=.75,wid=1.4),range(40,85,3)),'ce':(8,D(gain=1.05,sus=False,pan=-.25,wet=.5),range(55,109,3)),'vb':(11,D(gain=1.0,sus=False,pan=.2,wet=.4),range(48,90,3))}[k]
    i=Inst.__new__(Inst); i.name=k; i.rr={};i.o=0;i.c={};i.gain=1;i.rel=.4;i.att=0;i.early=0;i.sus=True;i.pan=0;i.wid=1;i.wet=.4
    for a,q in opt.items(): setattr(i,a,q)
    i.z={}
    miss=[(m,v) for m in rng for v in(60,110) if not os.path.exists(f'{HERE}/cache/{k}_{m}_{v}.wav')]
    if miss:
        gm(prog,miss,7.,f'{HERE}/cache/_{k}.wav'); a=load(f'{HERE}/cache/_{k}.wav',False)
        for j,(m,v) in enumerate(miss): wavfile.write(f'{HERE}/cache/{k}_{m}_{v}.wav',SR,(np.clip(a[int(j*8*SR):int((j*8+7.9)*SR)],-1,1)*32767).astype(np.int16))
    for m in rng: i.z[m]=[[f'{HERE}/cache/{k}_{m}_{v}.wav'] for v in(60,110)]
    i.keys=sorted(i.z); return i
def gm(prog,notes,sec,out,ch=0):
    import struct
    vl=lambda n:bytes(([0x80|(n>>14&127)] if n>>14 else [])+([0x80|(n>>7&127)] if n>>7 else [])+[n&127])
    t=b'\x00\xff\x51\x03\x07\xa1\x20'+b'\x00'+bytes([0xC0|ch,prog]); d=0
    for m,v in notes: t+=vl(d)+bytes([0x90|ch,m,v])+vl(int(sec*960))+bytes([0x80|ch,m,0]); d=960
    t+=vl(960)+b'\xff\x2f\x00'
    f=out[:-4]+'.mid'; open(f,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(t))+t)
    subprocess.run(['fluidsynth','-ni','-q','-g','.8','-R','0','-C','0','-r','44100','-F',out,'/usr/share/sounds/sf3/MuseScore_General_Full.sf3',f],check=True,capture_output=True); os.remove(f)
if __name__=='__main__':
    for k in (sys.argv[1:] or list(SPEC)+['ch','oo','ce','vb']):
        i=I(k); print(k,'range',i.keys[0]+i.o,i.keys[-1]+i.o,'off',i.o,'layers',len(i.z[i.keys[0]]),'cents',sorted(set(int(c) for c in i.c.values()))[:3],'..',sorted(set(int(c) for c in i.c.values()))[-3:])
