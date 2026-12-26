// The January 7 show, composed from the music itself: every burst lands on a drum hit or a note of the tune. What people bought decides how many of
// each firework go up, and all seven kinds are mixed through the whole show. Same seed for everybody, so everyone watches the same show.
const SCO=__SCORE__;
const CTR={starbird:'#ff8a3d',empire:'#dfe8f8'};
// Pictures that belong together, and the colours that go around them.
const DUO=[['xwing','tie','#ff5d8f','#4de0d0'],['falcon','dstar','#4aa8ff','#ffffff'],['r2','threepio','#4aa8ff','#ffcf4a'],['vader','sabers','#ff4a5a','#ffffff'],['ahsoka','rex','#4aa8ff','#ff8a3d'],['mando','boba','#4de0d0','#5ad46a'],['bb8','porg','#ff8a3d','#ffcf4a'],['destroyer','atat','#b98cff','#dfe8f8'],['trooper','empire','#ffffff','#4aa8ff'],['jarjar','holocron','#ff8a3d','#4de0d0']];
const PAIRS=[['#ffcf4a','#ff5d8f'],['#4de0d0','#ffcf4a'],['#b98cff','#4de0d0'],['#ff8a3d','#ffffff'],['#ff5d8f','#b98cff'],['#4aa8ff','#ffcf4a'],['#5ad46a','#ffcf4a']];
const compose=(A,cd,len,RP,full,heft,push)=>{let sd=20270107;const r=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};const N=MIX.reduce((a,b)=>a+b,0)||1;
const W=MIX.map(n=>n>0?.05+Math.sqrt(n/N):0);if(!W.some((w,i)=>w&&i<6))W[1]=1;const cr=W.map(()=>r()*.3);
// the kind that has waited longest for its share goes next
const next=ids=>{let b=-1;for(const i of ids)if(W[i]&&(b<0||cr[i]>cr[b]))b=i;if(b<0)b=W.findIndex((w,i)=>w&&i<6);let s=0;for(const i of ids)s+=W[i];for(const i of ids)cr[i]+=W[i]/(s||1);cr[b]-=1;return b};
const up=(t,ft,o,x2)=>push([t-ft,late=>{if(late>.5||(x2&&FW.ms()>30))return;show.shell({...o,t:ft,l:late})}]);
const RK=['peony','ring','saturn','swirl'];let rk=0;
// one bought firework, bursting at exactly t
const fire=(t,k,x,y,c,c2,x2)=>{x=Math.max(.07,Math.min(.93,x));if(k===0){for(let i=0;i<3;i++)up(t+i*.11,.42,{x:x+(i-1)*.045,y:Math.max(y,.44)+(i%2)*.05,z:.5,kind:'crackle',c:'#ffcf4a'},x2||i===2)}else if(k===1)up(t,.8,{x,y,z:.95,kind:RK[rk++%4],c},x2);else if(k===2)up(t,.95,{x,y:Math.min(y,.3),z:1.3,kind:'comet'},x2);else if(k===3)[[0,0,'peony',c],[-.09,.1,'ring',c2],[.09,.09,'peony',c]].forEach(([a,b,kd,q],i)=>up(t+i*.17,.8,{x:x+a,y:y+b,z:1.1,kind:kd,c:q},x2||i===2));else if(k===4){up(t,.95,{x,y,z:2.5,kind:'peony',c});up(t+.02,.95,{x,y,z:2.8,kind:'ring',c:'#ffffff'},1);up(t+.3,.95,{x,y,z:2.1,kind:'comet'},1);[[-.3,-.04],[.3,-.04],[-.2,.18],[.2,.18]].forEach(([a,b],i)=>up(t+1.1+i*.13,.4,{x:x+a,y:y+b,z:1.05,kind:['willow','crackle','palm','ring'][i],c:i%2?c:c2,from:y+b+.12},i>1))}else if(k===5)up(t,.9,{x,y,z:1.7,kind:'kyber'},x2)};
const pic=(t,k,x,y,z,c)=>up(t,.85,{x,y,z,kind:k,c:CTR[k]||c});
const pics=[];let ph=0,last='',last2='',duo=0;const order=DUO.map((d,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
// how many pictures: more were bought, more go up
const share6=MIX[6]/N,want=W[6]?Math.min(1,.4+share6*10):0;let owe=.6;
const FIG={
sing(n,b,L,c,c2,I){const a=next([1,3,2]);n.forEach(([t,,,y],i)=>{const x=.5+.37*Math.sin(i*1.3+ph);fire(t,i%4===3?next([0,1,5]):i%2?1*!!W[1]||a:a,x,y,i%2?c:c2,c)})},
sweep(n,b,L,c,c2){const d=ph%2?1:-1,a=next([0,1,2]);n.forEach(([t,,,y],i)=>{const q=n.length>1?i/(n.length-1):.5;fire(t,i===n.length-1?next([3,4,5]):a,i===n.length-1?.5:.5+d*(q-.5)*.82,a===2?.2:y,i%2?c:c2,c2)})},
mirror(n,b,L,c,c2){const a=next([1,2,3]),e=next([0,1]);n.forEach(([t,,,y],i)=>{const q=.12+.29*(n.length>1?i/(n.length-1):0),k=i%2?e:a;fire(t,k,.5-q,y,c,c2);fire(t,k,.5+q,y,c,c2)})},
crown(n,b,L,c,c2){const h=next([4,5,3]);n.forEach(([t],i)=>{if(!i)return fire(t,h,.5,.3,c,c2);const a=Math.PI*(1-(i-.5)/(n.length-1||1));fire(t,i%2?1:next([0,1,2]),.5+.4*Math.cos(a),.4-.24*Math.sin(a),i%2?c2:c,c,i%3===2)})},
curtain(n,b,L,c,c2,I){const a=next([2,1]);const m=I>.6?5:3;for(let i=0;i<m;i++)fire(n[0][0]+Math.abs(i-(m-1)/2)*.07,a,.5+(i-(m-1)/2)*(.8/m),.17+Math.abs(i-(m-1)/2)*.04,i%2?c:c2,c,i%2===1&&m>3);n.slice(1).forEach(([t],i)=>fire(t,i%3===2?next([1,3,5]):W[0]?0:1,.14+((i*.29+r()*.1)%.74),i%3===2?.28:.5,c2,c))},
cross(n,b,L,c,c2){const a=next([1,3,5]),e=next([2,1,0]);n.forEach(([t,,,y],i)=>{if(i===n.length-1){fire(t,a,.24,y,c,c2);fire(t,a,.76,y,c,c2)}else fire(t,i%2?e:a,i%2?.78-r()*.1:.22+r()*.1,y,i%2?c:c2,c)})},
// a picture gets the middle of the sky to itself; everything else stays low or at the sides until it has been seen
pic(n,b,L,c,c2,I){const D=DUO[order[duo++%order.length]],t=n[0][0],two=want>.62&&duo%2===0&&L>4;if(two){const t2=(n.find(q=>q[0]>t+.45)||[t+.6])[0];pic(t,D[0],.28,.32,1.35,D[2]);pic(t2,D[1],.72,.32,1.35,D[3])}else pic(t,D[duo>order.length?1:0],.5,.33,1.8,D[2]);
n.slice(1).forEach(([q],i)=>{if(q<t+.5)return;const s=i%2?-1:1;if(q<t+2.6){if(W[0])fire(q,0,.5+s*(.2+r()*.2),.56,D[2],D[3],i%2)}else fire(q,i%3?1:next([1,5,2]),.5+s*.4,.24,i%2?D[2]:D[3],D[2])})},
calm(n,b,L,c,c2){const l=n.slice().sort((a,b)=>b[1]-a[1]).slice(0,Math.max(2,Math.round(L/1.9))).sort((a,b)=>a[0]-b[0]);l.forEach(([t,,,y],i)=>fire(t,next([2,5,1,2]),i===0?.5:.5+(i%2?-1:1)*(.18+r()*.2),Math.min(y,.32),c,c2))}};
const near=(t,l)=>l.some(q=>Math.abs(q-t)<.09);
// s0: when this piece's first second is heard. t0..t1: the part of the show it fills. bar: seconds. I(t): how big, 0 to 1
return (nm,s0,t0,t1,bar,nb,I,calm)=>{const Sx=SCO[nm],L=bar*nb;const base=s0+Math.ceil((t0-s0)/L-.02)*L;for(let b=base;b<t1-.8;b+=L){const e=Math.min(b+L,t1-.35),i0=I((b-t0)/(t1-t0)),notes=[],hits=[];const k0=Sx.l?Math.floor((b-s0)/Sx.l):0,k1=Sx.l?Math.floor((e-s0)/Sx.l):0;for(let k=k0;k<=k1;k++){const o=s0+k*(Sx.l||0);for(const m of Sx.m)if(o+m[0]>=b-.02&&o+m[0]<e-.02)notes.push([o+m[0],m[1],m[2]]);for(const h of Sx.h)if(o+h[0]>=b-.02&&o+h[0]<e)hits.push([o+h[0],h[1]])}
let lo=99,hi=0;for(const n of notes){lo=Math.min(lo,n[2]);hi=Math.max(hi,n[2])}for(const n of notes)n[3]=.4-.24*(hi>lo?(n[2]-lo)/(hi-lo):.5);
// too many notes for the moment: the long ones and the first one stay
const cap=Math.max(2,Math.round((e-b)*(.55+1.5*i0)*(.62+.38*heft)));let n=notes;if(n.length>cap){const f=n[0];n=[f,...n.slice(1).sort((a,z)=>z[1]-a[1]).slice(0,cap-1)].sort((a,z)=>a[0]-z[0])}
// a bar with no tune: ride the beat
if(n.length<3&&!calm&&i0>.3){const st=bar/(i0>.7?4:2);for(let t=b;t<e-.1&&n.length<cap;t+=st)if(!near(t,n.map(q=>q[0])))n.push([t,st,60,.18+r()*.2]);n.sort((a,z)=>a[0]-z[0])}if(!n.length){ph++;continue}
const [c,c2]=PAIRS[(ph*3+(ph/7|0))%PAIRS.length];let f;owe+=want*(L/(full?8.5:8.8));if(owe>=1&&L>3&&(full||nm!=='finale')&&nm!=='heartbeat'){owe-=1;f='pic';pics.push(n[0][0])}else if(calm)f='calm';else{const l=['sing','sweep','mirror','crown','curtain','cross'].filter(q=>q!==last&&q!==last2);f=l[r()*l.length|0]}last2=last;last=f;FIG[f](n,b,e-b,c,c2,i0);
// the biggest drums light the rooftops, and in the loudest moments send up a full salute
for(const [t,w] of hits)if(w>2||i0>.8){if(i0>.4)push([t,late=>{if(late<.5)fountain(i0>.8?12:6)}]);if(i0>.85&&w>2)fire(t,next([4,3,4]),.5+(r()-.5)*.3,.27,c,c2)}else if(w===2&&i0>.55&&r()<.5)push([t,late=>{if(late<.5)fountain(5)}]);ph++}
return pics}};
const playShow=(full,skip,from)=>{stop();on=1;T=0;CFG.onplay&&CFG.onplay(1);const cd=full?10:5;len=cd+(full?mins()*60:115);const RP=full?.88:.8;const D=len-cd,A=p=>cd+D*p;const heft=Math.min(1,pts()/CFG.full);
plan.push([0,()=>act('Get ready','out','')]);for(let i=cd;i>0;i--)plan.push([cd-i,late=>{if(late<.9){big(i);city.scr(String(i))}}]);
plan.push([cd-.9,late=>{if(late>.5)return;for(let i=0;i<9;i++)show.shell({x:.06+i*.11,y:.14+Math.abs(4-i)*.03,kind:'comet',z:1.15,t:.9+Math.abs(4-i)*.07,l:late})}]);plan.push([cd,()=>{cdn.textContent='';act('Happy New Year','wave','2027')}]);
const top=A(.66),lift=A(RP),clear=[top-2.6,top+14.6];const say=(t,m,s)=>plan.push([t,()=>act('',m,s)]);
const c=compose(A,cd,len,RP,full,heft,q=>plan.push(q));const S1=A(.05),S2=A(.2),S3=A(.34),S4=A(.46),S5=A(.58);const wav=(a,b,n)=>k=>a+(b-a)*k+(full?.12*Math.sin(k*n):0);let nmT=[];
if(S1-cd>4)c('midnight',cd-10,cd+1.2,Math.min(S1-1,cd+27),2.1429,2,()=>.5);
say(S1,'idle','HAPPY');c('sparklers',S1,S1,S2,2.2222,2,wav(.3,.5,9));say(S2,'wave','NEW YEAR');c('comets',S2,S2,S3,2.0339,2,wav(.5,.7,9));say(S3,'party','');c('crests',S3,S3,S4,2.1429,full?4:3,()=>.2,1);say(S4,'eq','GALACTIC');c('kyber',S4,S4,S5,3.6364,1,wav(.3,.5,7));say(S5,'party','2027');nmT=c('legends',S5,S5,clear[0],2.5,2,wav(.65,.85,8));
const hb=lift-32>top+17;if(hb){say(top+16.5,'wave','NEW YEAR');c('comets',top+16.5,top+16.5,lift-32,2.0339,2,wav(.5,.75,6));say(lift-32,'eq','');c('heartbeat',lift-32,lift-32,lift-1,2,2,k=>.25+.75*k)}else for(let i=0,t=clear[1]+.6;t<lift-.8;t+=.5-.05*Math.min(6,i++))plan.push([t-.8,late=>{if(late<.5)for(const s of[-1,1])show.shell({x:.5+s*(.1+i%5*.08),y:.3,kind:'ring',z:.8,t:.8,l:late,c:FW.PAL[i%5]})}]);
// 4th to 25th place: each name once, spread across the show, never over a picture
{const l=N25().slice(3),sp=[];for(let t=S1+.4;t<clear[0]-3;t+=.35)if(!nmT.some(p=>t>p-3.3&&t<p+2.9))sp.push(t);l.forEach((n,i)=>{const t=sp.length>=l.length?sp[i*sp.length/l.length|0]:S1+(clear[0]-3-S1)*i/l.length;plan.push([t,late=>{if(late<1)nameUp(n,FW.PAL[i%5])}])})}
// the top three, in fireworks, right across the sky
[[N25()[2],'#ff8a3d',2],[N25()[1],'#dfe8f8',1],[N25()[0],'#ffcf4a',0]].map(q=>[String(q[0]).toUpperCase(),q[1],q[2]]).forEach(([n,c,pl],i)=>plan.push([top+i*5,late=>{if(late>3)return;const G=CFG.guilds&&CFG.guilds[pl];act('Top buyers','wave',G?'['+G.tag+']':'2027');at(1.15,()=>guildUp(G));show.shell({x:.5,y:.34,kind:n,c,z:[1.9,2.05,2.25][i],t:.75,l:late});for(const x of[.07,.93])at(.5,()=>show.shell({x,y:.22,kind:i===2?'comet':'ring',c,z:.9}));if(i===2)at(1.2,()=>fountain(16))}]));
// the quest rocket, 2027, and everything at once
plan.push([lift,late=>{act('The quest rocket','out','');rkT=late}]);plan.push([lift+3.8,()=>{act('2027','party','2027');show.boom(.5,.3,'peony','#ffcf4a',3);at(.15,()=>show.boom(.5,.3,'ring','#fff',3.1));at(1.5,()=>show.shell({x:.5,y:.32,kind:'2027',z:2.4,c:'#ffcf4a',t:.5}))}]);
const fin=lift+11.75;c('liftoff',lift,lift+7.4,fin,2,2,()=>.8);say(lift+7.4,'party','');c('finale',fin,fin,len-3.5,1.9048,full?2:1,k=>.88+.12*k);
// the last climb and the last chord
for(const [t,x] of [[0,.2],[.61,.35],[1.24,.65],[1.9,.8],[2.58,.3],[3.28,.7]])plan.push([len-3.5+t-.6,late=>{if(late<.4){show.shell({x,y:.24,kind:'peony',z:1.7,t:.6,l:late,c:FW.PAL[t*3%5|0]});fountain(5)}}]);
plan.push([len+.02,()=>{act('Happy New Year','wave','2027');show.shell({x:.5,y:.3,kind:'HAPPY',z:1.9,c:'#ff5d8f',t:.5});at(3.4,()=>show.shell({x:.5,y:.34,kind:'NEW YEAR',z:2.1,c:'#ffcf4a',t:.5}))}]);
// the score: every piece starts so that its big moment falls on the picture
if(CFG.mus){const M=[[0,'midnight',{cut:1,from:10-cd}],[S1,'sparklers'],[S2,'comets'],[S3,'crests'],[S4,'kyber'],[S5,'legends'],[top-.25,'topthree',{cut:1}]];if(hb)M.push([top+16.5,'comets'],[lift-32,'heartbeat',{fade:1.2}]);M.push([lift,'liftoff',{fade:.05}],[fin,'finale',{fade:.3}],[len-3.5,'ending',{fade:.5}]);
const at0=skip?lift-3:from>0?from:0;const past=M.filter(m=>m[0]<at0&&m[0]>=0).pop();if(past)CFG.mus(past[1],{...(past[2]||{}),from:at0-past[0]+((past[2]||{}).from||0)});for(const m of M)if(m[0]>=at0)plan.push([m[0],late=>{const o=m[2]||{fade:1.6},f=(o.from||0)+(late>.2?late:0);CFG.mus(m[1],f?{...o,from:f}:o)}])}
plan.push([len+8.5,stop]);plan.sort((a,b)=>a[0]-b[0]);if(skip){T=lift-3;plan=plan.filter(q=>q[0]>=T);act('','eq','')}
if(from>0){T=from;plan=plan.filter(q=>q[0]>=T);const z=[[S1,'idle','HAPPY'],[S2,'wave','NEW YEAR'],[S3,'party',''],[S4,'eq','GALACTIC'],[S5,'party','2027'],[lift+7.4,'party','']].filter(q=>q[0]<=T).pop();if(z)act('',z[1],z[2])}W0=performance.now()-T*1000};
