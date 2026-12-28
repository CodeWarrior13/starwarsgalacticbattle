import json
def rep(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
P=json.load(open('bak14/show6.json')); C=P['city']; N=open('city14.js').read()
g=lambda a,b: C[C.index(a):C.index(b,C.index(a))]
N=N.replace('/*PLANETS*/',g("// worlds in the sky","const speeders=").rstrip()).replace('/*SPEEDERS*/',g("const speeders=","const size=()=>").rstrip())
B=C[C.index("const gd=sk.createLinearGradient"):C.index("win.forEach(paint);tops=")]
# still stars, no planet table, neon painted into the picture
import re
B=re.sub(r"stars=\[\.\.\.Array.*?plan8=\[\[.*?\}\)\);","for(let i=0;i<(phone?14:30);i++){const z=.8+rn()*1.6,a=rn()*W,b=rn()*H*.42;sk.fillStyle='#fff';sk.globalAlpha=.75;sk.fillRect(a-z/2,b-z/2,z,z);if(z>1.7){sk.globalAlpha=.5;sk.fillRect(a-z*2.4,b-.4,z*4.8,.8);sk.fillRect(a-.4,b-z*2.4,.8,z*4.8)}}sk.globalAlpha=1;",B,count=1,flags=re.S)
B=rep(B,"win=[];tops=[];pads=[];neon=[];","win=[];tops=[];pads=[];")
B=rep(B,"neon.push([nx,ny,um*2,nh,FW.PAL[rn()*5|0],f,rn()*6]);","{o.fillStyle=FW.PAL[rn()*5|0];o.globalAlpha=.9;o.fillRect(nx,ny,um*2,nh);o.globalAlpha=.2;o.fillRect(nx-um*3,ny-um*2,um*8,nh+um*4);o.globalAlpha=1}")
assert 'plan8' not in B and 'neon.' not in B and 'neon=' not in B, 'left'
N=N.replace('/*BUILD*/',B)
P['city']=N.strip()
S=P['show']
S=rep(S,"act=(t,m,s)=>{city.mode(m);city.scr(s||'')}","act=(t,m,s)=>{city.mode(m,on);city.scr(s||'')}")
S=rep(S,"act('','idle','');g('pbar')","act('','idle','');city.back();city.smoke(0);g('pbar')")
S=rep(S,"plan.push([0,()=>act('Get ready','out','')]);","plan.push([0,()=>{act('Get ready','out','');city.land(cd)}]);if(skip||from>0)city.land(0);")
a=S.index("const cx=g('cCity')"); b=S.index("};show.wake();new ResizeObserver")
S=S[:a]+"""show.S.tick=dt=>{city.tick(dt);let rd=dt;if(on){const t1=(performance.now()-W0)/1000;rd=Math.max(0,t1-T);T=t1;while(plan.length&&plan[0][0]<=T){const q=plan.shift();q[1](T-q[0])}g('pbar').style.transform='scaleX('+Math.min(1,T/len)+')'}
const sk=rkT>=0||smk.n();if(!sk){city.smoke(0);return}const cx=city.smoke(1),H=city.H(),W=city.W();if(rkT>=0){rkT+=rd;const b=H*.9,up=rkT>1.2?Math.pow(rkT-1.2,2.2)*H*.135:0,hh=H*.34,k=H/420;rk.style.opacity=up>H*.7?0:1;rk.style.transform='translate('+(W/2-hh*.24+(R()-.5)*(rkT<1.6?2:0))+'px,'+(b-hh-up)+'px)';if(up<H*.7){for(let i=0;i<2;i++){const s=R()<.5?-1:1;if(up<H*.2)smk.add(W/2,b+4,s*k*(40+R()*130),-k*R()*16,k*8,k*28,2+R(),R()<.5?'#d8cce8':'#ffb27a');smk.add(W/2+(R()-.5)*6,b-up+16*k,(R()-.5)*14,24*k,k*6,k*15,2+R(),'#cfc2de')}}else if(!smk.n())rkT=-1;smk.draw(cx,rd);if(rkT>=0&&up<H*.75)flameAt(cx,W/2,b-up-H*.012,k*1.1,Math.min(1,rkT*1.3),Math.max(18,Math.min(up*.8+16,110))*k)}else smk.draw(cx,rd)"""+S[b:]
S=rep(S,"if(FW.calm)setTimeout(()=>city.draw(0),300);","if(FW.calm)setTimeout(()=>city.tick(0),300);")
P['show']=S; json.dump(P,open('show6.json','w'))
# midnight: the shared confetti
n=open('nye.js').read()
import os
if not os.path.exists('bak14/nye.js'): open('bak14/nye.js','w').write(n)
n=open('bak14/nye.js').read()
a=n.index('const conf=()=>{'); b=n.index('const strike=()=>{')
n=n[:a]+"let stopC=null;const conf=()=>{if(stopC)stopC();stopC=FW.confetti(cv,FW.lite()?70:innerWidth<600?110:200,5)};\n"+n[b:]
n=rep(n,"const cv=g('cConf'),x=cv.getContext('2d');let run=0,P=[],W=0,H=0;","const cv=g('cConf');")
n=rep(n,"return()=>{run=0;T.forEach(clearTimeout)}","return()=>{if(stopC)stopC();T.forEach(clearTimeout)}")
open('nye.js','w').write(n)
n=open('nye.js').read()
# the string of lanterns: a rope that really sags twice, and every lantern hangs from the rope itself
a=n.index("const string=svg("); b=n.index("const hondo=")
n=n[:a]+"""const ROPE=[[0,6,100,46,200,14],[200,14,300,46,400,8]];const ropeY=x=>{const [x0,y0,,cy,,y1]=ROPE[x<200?0:1];const t=(x-x0)/200;return (1-t)*(1-t)*y0+2*t*(1-t)*cy+t*t*y1};
const string=svg(400,60,`<path d="M0 6Q100 46 200 14Q300 46 400 8" fill="none" stroke="#8a6ab8" stroke-width="1.6"/>${[24,72,120,168,216,264,312,360].map((x,i)=>{const y=ropeY(x);return `<path d="M${x} ${y.toFixed(1)}v8" stroke="#8a6ab8" stroke-width="1.2"/>`+lantern(x,+(y+HANG).toFixed(1),.86,PAL[i%5])}).join('')}`,'nls');
"""+n[b:]
n=rep(n,"const face=svg(200","const HANG=17;const face=svg(200")
n=rep(n,"tx.innerHTML=k<L.length?L[k]:LAST;k++;gl();","tx.innerHTML=k<L.length?L[k]:LAST;k++;if(k>L.length)fin();gl();")
n=rep(n,"const tx=g('stx'),","const bt=g('sgn').querySelector('.sbt');bt.style.visibility='hidden';const fin=()=>{if(bt.style.visibility==='')return;bt.style.visibility='';if(!FW.calm)bt.animate([{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:360});o.done&&o.done()};const tx=g('stx'),")
n=rep(n,"tx.innerHTML=L.slice(1).concat(LAST).join('<br>');","tx.innerHTML=L.slice(1).concat(LAST).join('<br>');fin();")
open('nye.js','w').write(n)
