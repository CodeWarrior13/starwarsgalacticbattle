from lib import *; import cues,sys
J=lambda n:json.load(open(f'out/{n}.json'))
for n in('comets','shaft','sparklers','deep','log'):
    a=wavfile.read(f'out/{n}.wav')[1]/32768.; L=int(round(J(n)['len']*SR)); s=int(.5*SR); print(n,'seam',round(float(np.abs(a[s+L-200:s+L+200]-a[s-200:s+200]).max()),5))
NM='C C# D Eb E F F# G Ab A Bb B'.split()
def ck(n,bpm,cs,off=.5,t0=0):
    a=wavfile.read(f'out/{n}.wav')[1].mean(1)/32768.; bad=0
    for (t,d,r,pcs,ba) in cs:
        i0=int((off+t0+(t+.15)*60/bpm)*SR); i1=int((off+t0+(t+d-.05)*60/bpm)*SR); x=a[i0:i1]; w=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<18)); f=np.fft.rfftfreq(1<<18,1/SR); c=np.zeros(12)
        for m in range(40,84): fr=440*2**((m-69)/12); q=w[(f>fr*.985)&(f<fr*1.015)]; c[m%12]+=q.max()**1.0
        c/=c.max(); top=[k for k in np.argsort(-c)[:4]]; odd=[NM[k] for k in range(12) if c[k]>.62 and k not in pcs and k!=ba]; 
        if odd: bad+=1; print('  ',n,'beat',t,'chord',NM[r],[NM[k] for k in top],'extra strong',odd)
    print(n,'chords',len(cs),'with strong outside notes',bad)
ck('finale',126,chords(CHA)+[(t+32,d,r,p,b) for t,d,r,p,b in chords(CHB)]+[(t+64,d,r,p,b) for t,d,r,p,b in chords('G:4 A:4 F#m:4 Bm:4 G:4 A:4 Bb:4 C:4')])
ck('rooftop',80,chords(CHA)+[(t+32,d,r,p,b) for t,d,r,p,b in chords(CHB)])
ck('legends',96,chords('Dm:4 Bb:4 C:4 Dm:4 Gm:4 Dm/F:4 Eb:4 A:4 Bb:4 C:4 Am:4 Dm:4 Gm:4 C:4 Bb:2 C:2 D:4'))
ck('stall',138,chords(' '.join(['Dm:4 A7:4 A7:4 Dm:4','Gm:4 Eo:4 A7:4 Dm:4']*2+['F:4 C7:4 F:4 A7:4','Gm:4 Eo:4 A7:4 Dm:4'])))
ck('crests',84,chords('Bm:3 G:3 D/F#:3 A:3 Bm:3 G:3 Em:3 F#:3 G:3 A:3 F#m:3 Bm:3 Em:3 Gm:3 D/F#:3 A:3 Bm:3 G:3 D/F#:3 A:3 G:3 Em:3 F#sus:3 F#:3'))
ck('midnight',112,chords('D:4 Bm:4 G:4 A:4 D/F#:4 G:4 Bb:2 C:2 D:8'),0,10)
ck('log',66,chords('D:4 F#m:4 Bm:4 G:4 D/F#:4 G:4 Em7:2 A:2 D:4 G:4 D/F#:4 Em7:4 Bm:4 G:4 Gm:4 D:2 Asus:2 A:4 D:4 A:4'))
