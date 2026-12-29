// Shared ray marcher. Every model supplies: float map(vec3 p) and vec4 mat(vec3 p, vec3 n) (rgb + glow), distances in ship units, nose toward +x, up +y.
module.exports = `precision highp float;uniform vec2 R;uniform vec2 off;uniform float scale;uniform vec3 cam;uniform float seed;
#define rot(a) mat2(cos(a),-sin(a),sin(a),cos(a))
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cylx(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.yz),p.x))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cyly(vec3 p,float r,float h){return cylx(p.yxz,r,h);}float cylz(vec3 p,float r,float h){return cylx(p.zyx,r,h);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return (length(pa-ba*h)-mix(r1,r2,h))*.9;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float tor(vec3 p,float a,float b){vec2 q=vec2(length(p.yz)-a,p.x);return length(q)-b;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
// small machinery on a flat face: random blocks on a grid, height h
float greeb(vec2 u,float s,float h){vec2 c=floor(u/s);float r=h2(c+seed);return r>.45?h*(.3+.7*h2(c+9.3)):0.;}
// panel lines: 0 on a seam
float seam(vec2 u,vec2 s,float w){float row=floor(u.y/s.y);u.x+=h1(row)*s.x;vec2 g=abs(fract(u/s)-.5)*s;return smoothstep(0.,w,min(s.x*.5-g.x,s.y*.5-g.y));}
float ptone(vec2 u,vec2 s){float row=floor(u.y/s.y);u.x+=h1(row)*s.x;return h2(floor(u/s)+3.7);}
%MODEL%
vec3 nrm(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float sh(vec3 p,vec3 l){float t=.02,r=1.;for(int i=0;i<36;i++){float d=map(p+l*t);r=min(r,12.*d/t);t+=clamp(d,.015,.2);if(r<.01||t>4.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<6;i++){float d=.035*float(i);s+=w*(d-map(p+n*d));w*=.72;}return clamp(1.-3.2*s,0.,1.);}
void main(){vec4 acc=vec4(0);
 vec3 f=normalize(-cam),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 for(int s=0;s<4;s++){vec2 j=vec2(s==1||s==3?.25:-.25,s>1?.25:-.25);vec2 q=(gl_FragCoord.xy+j-.5*R)/R.x*2.*scale+off;
  vec3 ro=normalize(cam)*8.+r*q.x+u*q.y;float t=0.,d=0.;bool hit=false;float gl=0.;
  for(int i=0;i<170;i++){d=map(ro+f*t);if(d<.0009){hit=true;break;}t+=d*.82;if(t>16.)break;}
  if(hit){vec3 p=ro+f*t,n=nrm(p);vec4 m=mat(p,n);vec3 L=normalize(vec3(.45,.85,.55)),L2=normalize(vec3(-.7,-.25,.35));
   float df=max(dot(n,L),0.)*sh(p+n*.006,L),bk=max(dot(n,L2),0.),rim=pow(1.-max(dot(n,-f),0.),3.);float o=ao(p,n);vec3 hv=normalize(L-f);float sp=pow(max(dot(n,hv),0.),SPEC)*df;
   vec3 c=m.rgb*(vec3(1.18,1.1,1.)*df*1.35+vec3(.2,.26,.42)*(.55+.45*n.y)*o+vec3(.42,.22,.6)*bk*.55*o)+vec3(1.,.95,.85)*sp*SPK+vec3(.45,.62,1.)*rim*.34*o;
   c=mix(c,m.rgb*1.6,clamp(m.a,0.,1.));c*=EXPO;c=c/(1.+c*.3);c=pow(clamp(c,0.,1.),vec3(.4545));float lm=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(lm),c,SATU),0.,1.);c=mix(c,c*c*(3.-2.*c),.35);acc+=vec4(c,1.);}
 }
 acc*=.25;gl_FragColor=acc;}`;
