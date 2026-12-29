// Original ships and creatures for the galaxy map. Names and shapes are our own.
const M = {};
// 1. Meridian: a carrier shaped like a tuning fork. Two long prongs with a hangar glowing between them, a tall stern tower and a ring of engines.
M.meridian = { w: 1100, h: 460, scale: 2.35, cam: [0.55, 0.62, 2.2], def: '#define EXPO .8\n#define SATU 1.25\n#define SPEC 40.\n#define SPK .35\n', glsl: `
float hullD(vec3 p){vec3 q=p;q.z=abs(q.z);float taper=clamp((q.x+.2)/2.1,0.,1.);
 float prong=box(q-vec3(.72,0.,.36-.06*taper),vec3(1.28,.13-.07*taper,.15-.07*taper),.05);
 float core=box(p-vec3(-.95,0.,0),vec3(.78,.2,.5),.09);core=smax(core,(abs(p.z)*.55+p.x*.35-.1),.05);
 float keel=box(p-vec3(-.75,-.24,0),vec3(.62,.07,.2),.03);
 return min(min(prong,core),keel);}
float map(vec3 p){float d=hullD(p);vec3 q=p;q.z=abs(q.z);
 if(d<.2){d-=greeb(p.xz,.052,.012)*step(.0,p.y)+greeb(p.xz+3.,.12,.018)*step(p.x,.1);d-=greeb(p.xy*vec2(1.,1.)+q.z,.045,.008)*step(.25,q.z);}
 float t1=box(p-vec3(-1.2,.32,0),vec3(.2,.14,.17),.03);t1=min(t1,box(p-vec3(-1.17,.52,0),vec3(.12,.09,.24),.03));t1=min(t1,box(p-vec3(-1.3,.62,0),vec3(.03,.16,.03),.01));t1=min(t1,cap(p,vec3(-1.24,.6,.12),vec3(-1.24,.86,.12),.008));
 for(int i=0;i<4;i++){float x=-.62+.42*float(i);vec3 g=q-vec3(x+.35,.14-.02*float(i),.36);t1=min(t1,cyly(g,.05,.03));t1=min(t1,cap(g,vec3(0,.04,0),vec3(.13,.07,.02),.011));}
 for(int i=0;i<3;i++){float x=-.1+.36*float(i);t1=min(t1,box(p-vec3(x,-.0,0),vec3(.025,.03,.36),.01));}
 vec3 e=p-vec3(-1.78,0,0);e.z=abs(e.z);float en=1e3;en=min(en,cylx(e-vec3(0,.02,.13),.115,.12));en=min(en,cylx(e-vec3(.02,.02,.37),.085,.1));en=max(en,-min(cylx(e-vec3(-.1,.02,.13),.09,.09),cylx(e-vec3(-.09,.02,.37),.063,.08)));
 return min(min(d,t1),en)*.85;}
vec4 mat(vec3 p,vec3 n){vec2 u=abs(n.y)>.6?p.xz:abs(n.x)>.6?p.zy:p.xy;float s=seam(u,vec2(.17,.09),.006),s2=seam(u+.03,vec2(.52,.23),.009);float k=.8+.2*ptone(u,vec2(.17,.09));
 vec3 c=vec3(.56,.6,.68)*k*mix(.55,1.,s)*mix(.45,1.,s2);c*=.82+.3*fbm(p*vec3(3.,9.,9.));
 float az=abs(p.z);if(p.x>.2&&p.x<.75&&n.y>.5)c=mix(c,vec3(.1,.42,.5)*k,.85*step(.3,fract(p.x*7.+az*3.)));if(p.x>1.55)c=mix(c,vec3(.72,.4,.12)*k,.8);if(p.y>.42&&p.y<.6&&n.x>.3)return vec4(1.,.82,.5,1.)*vec4(vec3(1.),step(.35,h2(floor(p.zy*vec2(60.,46.)))));
 float w=step(.62,h2(floor(u*vec2(58.,70.))+2.))*step(.4,abs(n.z))*step(abs(fract(u.y*17.)-.5),.2)*step(abs(fract(u.x*58.)-.5),.3);if(w>.5)return vec4(vec3(1.,.86,.58),.9);
 if(az<.2&&p.x>-.25&&p.x<-.1&&n.x>.4)return vec4(.35,.85,1.,.95);if(p.x<-1.74&&n.x<-.5&&length(vec2(p.y-.02,abs(p.z)-.13))<.09)return vec4(.5,.85,1.,1.);if(p.x<-1.74&&n.x<-.5&&length(vec2(p.y-.02,abs(p.z)-.37))<.063)return vec4(.5,.85,1.,1.);return vec4(c*.75,0.);}` };
// 2. Pelican Nine: a fat little cargo hauler. Round nose with one huge window, mismatched containers on racks, a crane arm.
M.pelican = { w: 760, h: 420, scale: 1.55, cam: [0.75, 0.5, 2.2], def: '#define EXPO .68\n#define SATU 1.3\n#define SPEC 30.\n#define SPK .3\n', glsl: `
float map(vec3 p){vec3 q=p;q.z=abs(q.z);float nose=ell(p-vec3(.86,.02,0),vec3(.42,.36,.38));nose=max(nose,-box(p-vec3(1.27,-.36,0),vec3(.3,.16,.5),.04));
 float spine=box(p-vec3(-.1,.03,0),vec3(.98,.12,.15),.04);float d=smin(nose,spine,.08);
 float con=1e3;for(int i=0;i<3;i++){float x=.3-.43*float(i);vec3 c=q-vec3(x,.02+.02*sin(float(i)*4.),.32);float b=box(c,vec3(.185,.2-.02*float(i),.155),.018);b+=.008*smoothstep(.2,.8,abs(fract(p.x*17.)-.5)*2.)*step(.0,1.);con=min(con,b);con=min(con,box(c-vec3(0,.21,0),vec3(.2,.015,.17),.006));}
 float eng=cylx(q-vec3(-1.12,.05,.26),.17,.24);eng=min(eng,tor(q-vec3(-1.02,.05,.26),.17,.025));eng=min(eng,tor(q-vec3(-1.3,.05,.26),.165,.022));eng=max(eng,-cylx(q-vec3(-1.36,.05,.26),.135,.12));
 float det=cap(p,vec3(.2,.2,0),vec3(-.15,.52,.05),.028);det=min(det,cap(p,vec3(-.15,.52,.05),vec3(.32,.62,.1),.022));det=min(det,length(p-vec3(-.15,.52,.05))-.05);det=min(det,cap(p,vec3(.32,.62,.1),vec3(.32,.46,.1),.007));det=min(det,tor((p-vec3(.32,.43,.1)).yxz,.03,.009));
 det=min(det,cyly(p-vec3(-.62,.26,0),.13,.05));det=min(det,ell(p-vec3(-.62,.33,0),vec3(.12,.03,.12)));det=min(det,cap(p,vec3(-.62,.33,0),vec3(-.62,.46,0),.008));det=min(det,cap(p,vec3(.7,.32,.14),vec3(.6,.62,.16),.006));det=min(det,cap(p,vec3(.7,.32,-.1),vec3(.56,.54,-.12),.006));
 det=min(det,tor(p-vec3(.9,.06,0),.375,.02));det=min(det,box(q-vec3(.55,-.28,.16),vec3(.16,.025,.03),.01));det=min(det,box(q-vec3(-.5,-.28,.16),vec3(.16,.025,.03),.01));
 if(spine<.1)d-=greeb(p.xz,.05,.014);return min(min(d,con),min(eng,det))*.85;}
vec4 mat(vec3 p,vec3 n){vec2 u=abs(n.y)>.6?p.xz:abs(n.x)>.6?p.zy:p.xy;float az=abs(p.z);float g=.75+.4*fbm(p*7.);float s=seam(u,vec2(.2,.12),.007);vec3 c;
 vec3 w=p-vec3(.98,.13,0);if(p.x>.92&&p.y>.03&&p.y<.3&&length(w.yz*vec2(1.6,1.))<.26){float fr=step(.02,abs(p.z))*step(.022,abs(abs(p.z)-.15));if(fr>.5)return vec4(mix(vec3(1.,.72,.34),vec3(.5,.9,1.),smoothstep(.05,.28,p.y)),.72);c=vec3(.2);}
 else if(p.x>.44&&az<.4)c=mix(vec3(.88,.8,.66),vec3(.75,.24,.12),step(.5,fract(p.x*3.1+.2))*step(p.y,.02))*mix(.6,1.,s);
 else if(az>.155&&p.x<.5&&p.x>-.78&&abs(p.y-.02)<.24){float id=floor((p.x+.8)/.43);c=id<.5?vec3(.78,.5,.1):id<1.5?vec3(.13,.43,.46):vec3(.66,.2,.16);if(abs(p.x-(.3-.43*(2.-id)))<.07&&abs(p.y)<.05&&n.z*sign(p.z)>.8)c=vec3(.9);}
 else if(p.x<-.85)c=mix(vec3(.42,.44,.5),vec3(.78,.5,.1),step(abs(p.x+1.16),.04));else c=vec3(.4,.42,.46)*mix(.5,1.,s);
 if(p.x<-1.22&&n.x<-.4&&length(vec2(p.y-.05,az-.26))<.135)return vec4(1.,.62,.25,1.);if(p.y>.5&&p.x<-.5)return vec4(1.,.25,.2,.8);c*=g*mix(1.,.55,smoothstep(.5,.75,fbm(p*4.+9.)));return vec4(c*.8,0.);}` };
// 3. Sparrowhawk: a nimble patrol fighter. One forward-swept wing, a hoop tail and a tear-drop canopy.
M.sparrow = { w: 560, h: 360, scale: 1.3, cam: [0.7, 0.75, 2.1], def: '#define EXPO .7\n#define SATU 1.3\n#define SPEC 60.\n#define SPK .6\n', glsl: `
float map(vec3 p){vec3 q=p;q.z=abs(q.z);float b=cone(p,vec3(1.02,-.02,0),vec3(.1,.02,0),.035,.15);b=smin(b,cone(p,vec3(.1,.02,0),vec3(-.62,.02,0),.15,.1),.06);b=smin(b,ell(p-vec3(.28,.12,0),vec3(.27,.1,.09)),.03);
 vec3 w=q;w.x-=q.z*.42;w.y-=q.z*.08;float th=.035*(1.-q.z*.75);float wing=max(box(w-vec3(-.12,0.,.46),vec3(.27-.16*q.z,th,.5),.012),-1.);b=min(b,wing);
 float pod=cylx(q-vec3(-.3,-.03,.2),.075,.2);pod=min(pod,cone(q,vec3(-.08,-.03,.2),vec3(.06,-.03,.2),.075,.03));pod=max(pod,-cylx(q-vec3(-.5,-.03,.2),.055,.06));
 float hoop=tor(p-vec3(-.72,.04,0),.3,.028);hoop=max(hoop,-1.);hoop=min(hoop,box(p-vec3(-.72,.04,0),vec3(.05,.3,.012),.006));hoop=min(hoop,box(p-vec3(-.72,.04,0),vec3(.05,.012,.3),.006));
 float gun=ell(q-vec3(.2,.075,.95),vec3(.2,.045,.045));gun=min(gun,cap(q,vec3(.3,-.04,.12),vec3(.62,-.06,.12),.016));gun=min(gun,cap(p,vec3(-.1,.15,0),vec3(-.3,.36,0),.007));
 float g=box(w-vec3(-.2,.04,.42),vec3(.06,.012,.28),.004);return min(min(min(b,pod),min(hoop,gun)),g)*.8;}
vec4 mat(vec3 p,vec3 n){float az=abs(p.z);vec2 u=abs(n.y)>.5?p.xz:p.xy;float s=seam(u,vec2(.14,.08),.005);vec3 c=vec3(.28,.6,.56)*mix(.5,1.,s)*(.85+.25*ptone(u,vec2(.14,.08)));
 vec3 k=(p-vec3(.31,.135,0))/vec3(.24,.1,.085);if(length(k)<1.03&&p.y>.12&&p.x>.12){float fr=step(.018,abs(p.x-.26))*step(.012,abs(p.x-.4));return fr>.5?vec4(vec3(.06,.12,.2)+vec3(.3,.55,.8)*pow(max(n.y,0.),4.),.25):vec4(.3,.3,.34,0.);}
 float wx=p.x-az*.42;if(az>.3&&az<.52)c=vec3(.42,.12,.52);if(az>.56&&az<.6)c=vec3(.42,.12,.52);if(p.x>.62)c=vec3(.42,.12,.52)*.9;if(abs(p.x+.72)<.06&&length(p.yz)>.25)c=vec3(.95,.7,.2);if(az>.6&&az<.88&&abs(wx+.1)<.03)c=vec3(.95,.8,.3);
 if(p.x<-.44&&p.x>-.52&&n.x<-.5&&length(vec2(p.y+.03,az-.2))<.056)return vec4(.55,.95,1.,1.);if(az>.96&&p.x<.1)return vec4(p.z>0.?vec3(1.,.2,.2):vec3(.2,1.,.4),.8);c*=.8+.35*fbm(p*8.);c=mix(c,c*.5,smoothstep(-.2,-.7,p.x)*fbm(p*12.));return vec4(c*.82,0.);}` };
// 4. Longwing: a solar yacht with two enormous ribbed sails.
M.longwing = { w: 760, h: 620, scale: 1.65, cam: [0.55, 0.45, 2.2], def: '#define EXPO .72\n#define SATU 1.35\n#define SPEC 50.\n#define SPK .5\n', glsl: `
float sail(vec3 p,float s){p.y*=s;p-=vec3(-.1,.1,0);float a=p.y/1.15;float c=p.x+.12-.5*a*a;float z=p.z-.3*sin(clamp(a,0.,1.)*2.4)*(1.-c*c*.9)*.5;float wd=.62*(1.-a*.55);float d=max(abs(z)-.007,max(abs(c)-wd,abs(p.y-.62)-.6));float ribs=1e3;for(int i=0;i<5;i++){float k=-1.+.5*float(i);ribs=min(ribs,max(length(vec2(c-wd*k,z))-.013,abs(p.y-.62)-.62));}return min(d*.6,ribs*.7);}
float map(vec3 p){float b=cone(p,vec3(1.3,0.,0),vec3(.4,0.,0),.02,.1);b=smin(b,cone(p,vec3(.4,0.,0),vec3(-.9,.0,0),.1,.07),.05);b=min(b,ell(p-vec3(.42,.08,0),vec3(.24,.08,.07)));b=min(b,tor(p-vec3(-.3,0,0),.15,.02));b=min(b,tor(p-vec3(-.62,0,0),.17,.02));b=min(b,cylx(p-vec3(-.95,0,0),.1,.1));b=max(b,-cylx(p-vec3(-1.05,0,0),.075,.06));
 b=min(b,cap(p,vec3(-.2,.08,0),vec3(.12,1.28,0),.018));b=min(b,cap(p,vec3(-.2,-.08,0),vec3(.12,-1.28,0),.018));b=min(b,cap(p,vec3(1.1,.0,0),vec3(.12,1.28,0),.005));b=min(b,cap(p,vec3(1.1,.0,0),vec3(.12,-1.28,0),.005));return min(b,min(sail(p,1.),sail(p,-1.)))*.75;}
vec4 mat(vec3 p,vec3 n){if(abs(p.y)>.13&&abs(p.x)<1.){float a=(abs(p.y)-.1)/1.15;float c=p.x+.22-.5*a*a;float rb=abs(fract(c*7.)-.5);vec3 k=mix(vec3(.95,.62,.2),vec3(.12,.55,.62),smoothstep(.1,1.,a));k=mix(k,vec3(.95,.9,.8),step(.46,rb)*.6);k*=mix(.6,1.,seam(vec2(c,p.y),vec2(.14,.1),.007));k+=.25*smoothstep(.7,1.,sin(p.y*22.)*.5+.5)*vec3(1.,.8,.4)*.3;return vec4(k*.8,.12);}
 if(p.x<-1.&&n.x<-.4)return vec4(.7,.95,1.,1.);if(p.y>.085&&p.x>.24&&p.x<.62)return vec4(1.,.8,.5,.6);vec3 c=vec3(.5,.28,.16)*(.8+.4*fbm(p*vec3(3.,20.,20.)));if(abs(length(p.yz)-.16)<.05&&p.x<0.)c=vec3(.95,.7,.28);return vec4(c,0.);}` };
// 5. Rootwhale: a giant space creature with a mossy back, glowing spots and long trailing fins.
M.rootwhale = { w: 900, h: 460, scale: 2.0, cam: [0.45, 0.35, 2.2], def: '#define EXPO .72\n#define SATU 1.3\n#define SPEC 14.\n#define SPK .16\n', glsl: `
float map(vec3 p){vec3 o=p;p.y-=.06*sin(p.x*1.7+.6);vec3 q=p;q.z=abs(q.z);float b=ell(p-vec3(.55,0,0),vec3(.95,.42,.46));b=smin(b,cone(p,vec3(.1,.02,0),vec3(-1.3,.12,0),.36,.06),.25);b=smax(b,-(p.y+.36-.12*p.x),.08);
 float mouth=abs(p.y+.12-.1*(p.x-1.)*(p.x-1.))-.008;b=smax(b,-max(mouth,.55-p.x),.02);
 vec3 f=q-vec3(.35,-.18,.4);f.xy*=rot(.5);f.yz*=rot(-.45);float fin=max(ell(f-vec3(-.3,0,.32),vec3(.5,.035,.24)),-1.);b=smin(b,fin,.07);
 vec3 t=q-vec3(-1.35,.13,0);t.xz*=rot(.75);float fl=ell(t-vec3(-.3,0,.08),vec3(.42,.03,.15));b=smin(b,fl,.08);
 for(int i=0;i<3;i++){float x=.2-.35*float(i);b=smin(b,cap(q,vec3(x,-.28,.14),vec3(x-.5,-.62-.05*float(i),.2),.014),.05);b=smin(b,length(q-vec3(x-.5,-.62-.05*float(i),.2))-.03,.03);}
 float moss=fbm(p*7.);if(p.y>.12)b-=.06*moss*smoothstep(.12,.34,p.y);b-=.012*fbm(p*14.);
 for(int i=0;i<4;i++){float x=.75-.3*float(i);vec3 a=p-vec3(x,.4-.03*float(i*i),.06*sin(float(i)*5.));b=min(b,cap(a,vec3(0),vec3(-.05,.13,0),.012));b=min(b,ell(a-vec3(-.05,.17,0),vec3(.075,.05,.075)));}return b*.7;}
vec4 mat(vec3 p,vec3 n){vec3 o=p;p.y-=.06*sin(p.x*1.7+.6);float az=abs(p.z);vec3 e=vec3(p.x-1.05,p.y-.06,az-.36);if(length(e)<.052)return length(e.xy-vec2(.012,.016))<.014?vec4(1.,1.,1.,1.):vec4(.02,.02,.05,0.);if(length(e)<.075)return vec4(.75,.85,.8,0.);
 vec3 c=mix(vec3(.08,.2,.4),vec3(.55,.68,.7),smoothstep(-.02,-.26,p.y));c*=.8+.4*fbm(p*6.);float rib=abs(fract(p.x*13.)-.5);if(p.y<-.12&&p.x>.1)c*=.75+.5*smoothstep(.05,.2,rib);
 float m=smoothstep(.16,.3,p.y+.1*fbm(p*9.));c=mix(c,mix(vec3(.12,.36,.16),vec3(.42,.56,.2),fbm(p*20.)),m);if(p.y>.5&&p.x<.95&&p.x>-.4)return vec4(mix(vec3(1.,.5,.35),vec3(1.,.85,.5),fbm(p*30.)),.35);
 vec2 g=vec2(p.x*7.,p.y*9.);vec2 id=floor(g);float r=h2(id);vec2 cc=fract(g)-.5;if(r>.62&&abs(p.y-.02)<.16&&p.x<.95&&length(cc-(vec2(h2(id+3.),h2(id+7.))-.5)*.4)<.09+.08*h2(id+1.))return vec4(.45,1.,.85,.95);if(length(vec2(0.,p.y+.66))<.12&&az>.1&&p.x<0.)return vec4(.5,1.,.9,.8);return vec4(c*.8,0.);}` };
// 6. Lumo: a small round star-otter with big ears of fluff, riding a chipped moon-rock with a lantern. gold=1 is the rare one.
const lumo = (gold) => ({ w: 520, h: 520, scale: 1.18, cam: [0.75, 0.38, 2.2], def: `#define EXPO ${gold ? '.62' : '.74'}\n#define SATU ${gold ? '1.5' : '1.3'}\n#define GOLD ${gold}\n#define SPEC ${gold ? '34.' : '18.'}\n#define SPK ${gold ? '1.05' : '.22'}\n`, glsl: `
float body(vec3 p){vec3 q=p;q.z=abs(q.z);float b=ell(p-vec3(-.02,-.13,0),vec3(.33,.36,.31));b=smin(b,ell(p-vec3(.08,.34,0),vec3(.33,.28,.32)),.07);b=smin(b,ell(p-vec3(.34,.25,0),vec3(.13,.1,.14)),.06);
 b=smin(b,ell(q-vec3(-.02,.6,.2),vec3(.045,.1,.085)),.045);b=smin(b,ell(q-vec3(.22,-.42,.17),vec3(.17,.075,.095)),.05);
 b=smin(b,cap(q,vec3(.14,.02,.24),vec3(.33,-.09,.17),.07),.05);vec3 t=p-vec3(-.3,-.34,-.02);b=smin(b,cone(t,vec3(0,0,0),vec3(-.34,.12,.12),.12,.16),.07);b=smin(b,ell(t-vec3(-.44,.3,.14),vec3(.15,.2,.14)),.1);return b;}
float map(vec3 p){float b=body(p);b-=(GOLD>0?.004:.011)*fbm(p*(GOLD>0?16.:34.));
 float r=ell(p-vec3(-.03,-.68,0),vec3(.62,.24,.42));r-=.1*fbm(p*3.6)-.05;r=smax(r,-(length(p-vec3(.38,-.52,.32))-.12),.03);r=smax(r,-(length(p-vec3(-.38,-.62,.38))-.1),.03);
 float s=1e3;s=min(s,cap(p,vec3(.36,-.09,.12),vec3(.62,.24,.12),.014));s=min(s,cap(p,vec3(.62,.24,.12),vec3(.68,.2,.12),.012));vec3 l=p-vec3(.68,.07,.12);s=min(s,cyly(l,.066,.075));s=min(s,cyly(l-vec3(0,.09,0),.078,.014));s=min(s,cyly(l+vec3(0,.09,0),.078,.014));s=min(s,tor((l-vec3(0,.12,0)).zxy,.02,.006));
 s=min(s,max(tor((p-vec3(.04,.09,0)).yxz,.255,.052),-1.));vec3 q=p;q.z=abs(q.z);s=min(s,length(q-vec3(.32,.4,.155))-.075);s=min(s,ell(p-vec3(.47,.29,0),vec3(.035,.026,.04)));return min(min(b,r),s)*.7;}
vec4 mat(vec3 p,vec3 n){vec3 q=p;q.z=abs(q.z);vec3 e=q-vec3(.32,.4,.155);if(length(e)<.08){vec3 k=normalize(e);if(distance(k,normalize(vec3(.75,.55,.35)))<.36||distance(k,normalize(vec3(.95,-.1,.1)))<.2)return vec4(1.,1.,1.,1.);return vec4(GOLD>0?vec3(.2,.07,.0):vec3(.05,.03,.08),0.);}
 if(length(p-vec3(.47,.29,0))<.05)return vec4(GOLD>0?vec3(.45,.18,.02):vec3(.12,.07,.09),0.);vec3 l=p-vec3(.68,.07,.12);if(length(l.xz)<.072&&abs(l.y)<.07)return vec4(1.,.86,.45,1.);if(length(l.xz)<.09&&abs(l.y)<.14)return vec4(vec3(.5,.32,.12),0.);
 if(body(p)<.012){if(abs(length(p.xz-vec2(.04,0))-.25)<.075&&abs(p.y-.09)<.055&&length(p.xz-vec2(.04,0))>.24)return vec4(GOLD>0?vec3(.7,.1,.08):vec3(.85,.28,.12),0.);
  if(GOLD>0){float f=fbm(p*16.);vec3 c=mix(vec3(1.,.6,.1),vec3(1.,.82,.34),f);if(p.x>.13&&p.y<.02&&q.z<.2||length(p-vec3(.36,.24,0))<.16)c=vec3(1.,.9,.6);float fr=max(dot(n,normalize(vec3(.2,.9,.5))),0.);c*=.42+.95*pow(fr,1.4)+.35*smoothstep(.6,.66,sin(n.y*7.+n.x*4.)*.5+.5);return vec4(c,.18);}
  vec3 c=mix(vec3(.2,.36,.44),vec3(.36,.56,.62),fbm(p*9.));c*=.82+.36*vn(p*vec3(60.,26.,60.));if(p.x>.13&&p.y<.02&&q.z<.2||length(p-vec3(.36,.24,0))<.16)c=vec3(.93,.86,.74);if(p.y>.62)c*=.7;if(p.x<-.62)c=vec3(.93,.86,.74);return vec4(c*.85,0.);}
 if(p.y<-.4){float f=fbm(p*6.);vec3 c=mix(vec3(.3,.28,.36),vec3(.62,.58,.62),f);if(vn(p*17.)>.83)return vec4(GOLD>0?vec3(1.,.75,.25):vec3(.5,.9,1.),.6);if(GOLD>0)c=mix(c,vec3(.8,.5,.15),.35);return vec4(c*.75,0.);}
 if(abs(p.y-.09)<.07)return vec4(GOLD>0?vec3(.7,.1,.08):vec3(.85,.28,.12),0.);return vec4(vec3(.42,.27,.14),0.);}` });
M.lumo = lumo(0); M.lumogold = lumo(1);
module.exports = M;
const glow = (n, back, front) => { M[n].back = back; M[n].front = front; };
glow('meridian', [[0.06, 0.40, 0.05, '110,190,255', 1.3], [0.045, 0.45, 0.06, '110,190,255', 1.3]], [[0.468, 0.42, 0.045, '90,220,255'], [0.468, 0.55, 0.03, '90,220,255']]);
glow('pelican', [[0.055, 0.5, 0.055, '255,150,60', 1.1], [0.1, 0.36, 0.05, '255,150,60', 1.2]], [[0.86, 0.42, 0.06, '255,200,120']]);
glow('sparrow', [[0.27, 0.53, 0.09, '120,240,255', 1.7], [0.33, 0.46, 0.06, '120,240,255', 1.7]], []);
glow('longwing', [[0.18, 0.5, 0.07, '150,240,255', 1.8]], []);
glow('lumo', [[0.53, 0.5, 0.36, '70,150,190'], [0.79, 0.46, 0.16, '255,210,110']], [[0.79, 0.46, 0.11, '255,210,110']]);
glow('lumogold', [[0.53, 0.5, 0.46, '255,180,40'], [0.79, 0.46, 0.18, '255,230,150']], [[0.79, 0.46, 0.13, '255,220,130']]);
