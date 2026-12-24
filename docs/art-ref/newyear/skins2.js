const A=require('./art.js');const {C,P,R,E,L,burst,willow,skyline,sky,stars,confetti,rocket,uid,lg,rg,svg,PAL}=A;const fs=require('fs');
const B={...JSON.parse(fs.readFileSync(__dirname+'/base.json')),...JSON.parse(fs.readFileSync(__dirname+'/base2.json'))};
const G='#ffcf4a',G2='#c8841e',G3='#fff1b8',G4='#7a4a12';
const uq=(s)=>{const p='k'+uid()+'_';return s.replace(/id="([^"]+)"/g,`id="${p}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${p}$1)`)};
const inner=(id,sub=[])=>{let s=B[id].replace(/^<svg[^>]*>|<\/svg>$/g,'');for(const[a,b]of sub)s=s.split(a).join(b);return uq(s)};
const from=(id,mark,sub=[])=>{let s=B[id].replace(/^<svg[^>]*>|<\/svg>$/g,'');const i=s.indexOf(mark);if(i<0)throw Error(id+mark);s=s.slice(i);for(const[a,b]of sub)s=s.split(a).join(b);return uq(s)};
const bg=(o={})=>{const i=uid();return `${sky(i,100,100)}${stars(16,100,40)}${burst(o.x||17,17,17,o.a||'#4de0d0',3,16)}${burst(85,24,14,o.b||'#ff5d8f',7,14)}${o.w?willow(62,9,17):''}${skyline(100,100,72,o.s||17)}${P('M0 84H100V100H0Z','#160a2c','opacity=".5"')}`};
const bow=(x,y,s,c,d)=>`<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0C-3 -5 -8 -6.500 -10 -5C-10.800 -2 -10.800 2 -10 5C-8 6.500 -3 5 0 0Z',c)}${P('M0 0C3 -5 8 -6.500 10 -5C10.800 -2 10.800 2 10 5C8 6.500 3 5 0 0Z',c)}${L('M-2 0L-8 -2.400M-2 .6L-8 2.800M2 0L8 -2.400M2 .6L8 2.800',d,.7)}${R(-2.2,-2.8,4.4,5.6,d,'rx="1.4"')}${R(-1.6,-2.2,1.4,4.4,'#fff','rx=".7" opacity=".3"')}</g>`;
const cone=(x,y,s,a,b,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M-9 0L0 -26L9 0Q0 4 -9 0Z',a)}${P('M0 -26L9 0Q5 2 2 2Z','#000','opacity=".22"')}${L('M-6.6 -7Q0 -3.4 6.6 -7M-3.8 -15Q0 -12.6 3.8 -15',b,1.8)}${C(0,-26,2.8,G)}${C(-.8,-26.8,.9,'#fff')}</g>`;
const star=(x,y,r,c)=>P(`M${x} ${y-r}L${x+r*.28} ${y-r*.28}L${x+r} ${y}L${x+r*.28} ${y+r*.28}L${x} ${y+r}L${x-r*.28} ${y+r*.28}L${x-r} ${y}L${x-r*.28} ${y-r*.28}Z`,c);
// a closed hand gripping something upright at (0,0); fingers in front
const fist=(x,y,s,sk,dk,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M-6 -7C-9 -4 -9 6 -6 9H6C9 6 9 -3 7 -7Z',sk)}${P('M3 -7H7C9 -3 9 6 6 9H2Z','#000','opacity=".18"')}%%${[-6.4,-2.7,1,4.7].map((yy,i)=>`<path d="M-6.500 ${yy}H${5.4-i*.3}a1.9 1.9 0 0 1 0 3.700H-6.500a1.900 1.900 0 0 1 0 -3.700Z" fill="${sk}" stroke="${dk}" stroke-width=".7"/>`).join('')}${P('M-7 -8C-3 -11 3 -10 4.500 -7.500C3 -5.500 -1 -6 -4 -4.500C-6.500 -4 -8 -6 -7 -8Z',sk,`stroke="${dk}" stroke-width=".7"`)}</g>`;
const F={};let cur='';const D=(o,body,fx='')=>{F[cur]=body;return svg(100,100,bg(o)+body+fx,'art')};
const S=[
['sabine','Firework Painter Sabine',()=>{const i=uid();return D({a:'#b98cff',b:'#ff8a3d',s:19},
 `<defs>${lg(i,[[0,'#4a2c8a'],[1,'#1c1040']],1,1)}${lg(i+'p',[[0,'#ff8ad8'],[1,'#c2308a']])}${lg(i+'t',[[0,'#9af4ea'],[1,'#1f9a90']])}${lg(i+'g',[[0,G3],[.5,G],[1,G2]])}</defs>`
 +P('M4 100C6 83 26 74 50 74C74 74 94 83 96 100Z',`url(#${i})`)+P('M50 74C74 74 94 83 96 100H54Z','#000','opacity=".22"')+L('M76 82C73 88 72 94 72 100','#120a2e',.9)+L('M70 90l-3 2M70.5 94l-3 2','#7a5ac8',.7)
 +P('M33 77L48.5 75.5V95L40 97L32 90Z',`url(#${i}p)`,'stroke="#1c1040" stroke-width="1"')+P('M67 77L51.5 75.5V95L60 97L68 90Z','#d84aa0','stroke="#1c1040" stroke-width="1"')+P('M34.5 78.5L47 77.2V80L35 81.5Z','#fff','opacity=".4"')
 +P('M46.5 88L50 84L53.5 88L52.5 96H47.5Z',`url(#${i}g)`,'stroke="#1c1040" stroke-width=".8"')+L('M36 92L46 82M64 92L54 82',G,.9)+star(39,84,2.3,'#fff')+star(61,84,2.3,'#fff')
 +P('M8 96C8 86 16 79.5 26 78.5L30 86C23 88 19 92 18 99Z',`url(#${i}t)`,'stroke="#1c1040" stroke-width="1"')+P('M92 96C92 86 84 79.5 74 78.5L70 86C77 88 81 92 82 99Z','#2ab8ac','stroke="#1c1040" stroke-width="1"')+L('M88.5 93C87.5 87 82 82.5 75 81.3','#fff',.8,'opacity=".7"')
 +[[80.5,88,5,'#ff5ac8']].map(([x,y,r,c])=>Array.from({length:8},(_,k)=>{const a=k*.785;return L(`M${x+Math.cos(a)*1.4} ${y+Math.sin(a)*1.4}L${x+Math.cos(a)*r} ${y+Math.sin(a)*r}`,k%2?G:c,.9)}).join('')+C(x,y,1,'#fff')).join('')
 +P('M41 71C44 75 56 75 59 71L61 76C56 79.5 44 79.5 39 76Z','#2a1a4e')
 +from('sabine','<path d="M43.5 55')+L('M39.5 75.500C44 79 56 79 60.5 75.5',G,.8)
 +L('M39.5 50l4 1.6M39.8 52.6l3.2 1.2','#ff5ac8',1.5)+C(60,51.5,1,'#4de0d0')
 +P('M4 100C4 92 7 86 11 83L24 84C27 90 28 95 28 100Z',`url(#${i})`,'stroke="#1c1040" stroke-width=".8"')+P('M10.5 84.5L24.5 85.5L25.5 91L8 90Z',`url(#${i}t)`,'stroke="#1c1040" stroke-width=".7"')
 +`<g transform="translate(17.5 68) rotate(-6)">${R(-4.6,-9,9.2,22,'#ff5ac8','rx="1.5"')}${R(-4.6,-9,2.6,22,'#fff','rx="1.3" opacity=".4"')}${R(-4.6,-2,9.2,5,G)}${P('M-4.6 -9Q0 -13.5 4.6 -9Z','#d8dce4')}${R(-1.6,-15,3.2,4,'#fff','rx=".8"')}</g>`+fist(17.5,77,.8,'#e8b896','#9a6a4e',-4).replace('%%','')
 +`<g opacity=".85">${[[15,49,2],[11,45,1.3],[19,44,1.5],[14,39,2.2],[21,38,1.2],[8,39,1.1],[16,33,1.4]].map(([x,y,r])=>C(x,y,r,'#ff5ac8')).join('')}</g>`)}],
['padme','Midnight Padmé',()=>{const i=uid();return D({a:'#b98cff',s:23},
 `<defs>${lg(i+'g',[[0,G3],[.4,G],[1,G2]])}${lg(i+'n',[[0,'#3a34a0'],[.55,'#1d1a5c'],[1,'#0c0a30']])}${rg(i+'h',[[0,'#3a1a78'],[1,'#180a3a']])}</defs>${C(50,32,21.5,`url(#${i}g)`)}${C(50,32,18.800,`url(#${i}h)`)}${Array.from({length:17},(_,k)=>{const t=(-198+k*13.5)*Math.PI/180,o=k%2?25:29;const c=Math.cos(t),s=Math.sin(t);return P(`M${(50+c*20.5-s*1).toFixed(1)} ${(32+s*20.5+c*1).toFixed(1)}L${(50+c*o).toFixed(1)} ${(32+s*o).toFixed(1)}L${(50+c*20.5+s*1).toFixed(1)} ${(32+s*20.5-c*1).toFixed(1)}Z`,G)+C((50+c*o).toFixed(1),(32+s*o).toFixed(1),k%2?.8:1.2,'#fff')}).join('')}`
 // gown, sleeves and sheer cape
 +P('M4 100C6 80 24 72 50 72C76 72 94 80 96 100Z',`url(#${i}n)`)+P('M4 100C6 82 20 75 33 73.500C27 82 24 91 24 100Z','#4a44b8','opacity=".55"')+P('M96 100C94 82 80 75 67 73.500C73 82 76 91 76 100Z','#0c0a30','opacity=".6"')
 +L('M30 76C25 84 23 92 23 100M70 76C75 84 77 92 77 100',`url(#${i}g)`,1)+L('M18 82C14 88 12 94 11.500 100M13 86C10 91 8.500 95 8 100M82 82C86 88 88 94 88.500 100M87 86C90 91 91.500 95 92 100','#6a64d8',.6,'opacity=".8"')
 // bodice panels and stitching
 +P('M33 74C37 86 38 94 38 100H62C62 94 63 86 67 74L50 92Z','#141040')+L('M34.500 77C38 87 39.500 94 39.500 100M65.500 77C62 87 60.500 94 60.500 100',G,.7)+L('M44 91C45.500 95 46 98 46 100M56 91C54.500 95 54 98 54 100M50 93V100','#5a54c8',.5)
 +[[43,96],[57,96],[50,97]].map(([x,y])=>star(x,y,1.3,G3)).join('')
 +from('padme','<path d="M43.5 55')
 // lapel collar: two folded wings, inlaid
 +P('M41 71C34 71 28 73 24 76.500C31 78 39 84 50 95C50 90 48 84 45 79Z',`url(#${i}g)`)+P('M59 71C66 71 72 73 76 76.500C69 78 61 84 50 95C50 90 52 84 55 79Z',G2)+P('M41 72.500C36 72.500 31 74 28 76.300C34 78 41 83 48.500 90.500C47.500 86 46 82 43.500 78.500Z','#2a2478')+P('M59 72.500C64 72.500 69 74 72 76.300C66 78 59 83 51.500 90.500C52.500 86 54 82 56.500 78.500Z','#1c1858')
 +L('M31.500 76C37 77.500 42 81.500 46.500 86M68.500 76C63 77.500 58 81.500 53.500 86',G,.6)+[[36,76],[40,78.700],[43.700,82],[64,76],[60,78.700],[56.300,82]].map(([x,y])=>C(x,y,.8,'#4de0d0')).join('')
 +L('M42.700 68Q50 73.500 57.300 68',`url(#${i}g)`,1.500)+C(50,72.200,1.600,'#4de0d0')+P('M46.800 80.500L50 76.500L53.200 80.500L50 86Z','#ff5d8f',`stroke="${G3}" stroke-width=".7"`)+P('M46.800 80.500L50 76.500V86Z','#fff','opacity=".3"')
 +[[16,92],[20,97],[28,88],[31,95],[84,91],[80,97],[72,88],[69,95],[10,97],[90,97]].map(([x,y],k)=>star(x,y,k%3?1:1.6,G3)).join('')
 +P('M37.500 34C43 27.500 57 27.500 62.500 34L62 36.500C56 31 44 31 38 36.500Z',`url(#${i}g)`)+L('M39 35C44 30.500 56 30.500 61 35',G4,.4)+P('M47.500 30L50 25.500L52.500 30L50 34Z','#4de0d0',`stroke="${G3}" stroke-width=".6"`)+C(43,31.700,.8,'#ff5d8f')+C(57,31.700,.8,'#ff5d8f')
 +[36.800,63.200].map(x=>L(`M${x} 49.500V57`,G,.6)+C(x,52,.9,G)+P(`M${x-1.4} 57L${x} 55L${x+1.4} 57L${x} 60.500Z`,'#4de0d0')).join(''))}],
['din_djarin','Black Tie Mando',()=>{const i=uid();const lap='#0b0b14';return D({a:'#ff8a3d',b:'#4de0d0',s:31},
 `<defs>${lg(i,[[0,'#34344c'],[1,'#15151f']])}${lg(i+'s',[[0,'#5a5a80'],[.35,'#1c1c2c'],[1,'#07070e']],1,1)}</defs>`
 +P('M0 100C2 82 14 71 33 67H67C86 71 98 82 100 100Z',`url(#${i})`)+P('M50 67H67C86 71 98 82 100 100H58Z','#000','opacity=".25"')
 +L('M22 78C19 85 18 93 18 100M78 78C81 85 82 93 82 100','#07070e',.9)
 // shirt, pleats, studs
 +P('M40 66H60L57 100H43Z','#f6f2ea')+P('M50 66H60L57 100H50Z','#000','opacity=".08"')+L('M45.500 78V100M47.500 80V100M52.500 80V100M54.500 78V100','#cfc8ba',.5)+[84,90,96].map(y=>C(50,y,1,G)+C(49.700,y-.3,.35,'#fff')).join('')
 // satin shawl lapels, folded over with a light edge
 +P('M39 66C31 69 28 74 29 80C32 88 39 95 45.500 100H42L50 100C47 91 42 80 41.500 70Z',`url(#${i}s)`)+P('M61 66C69 69 72 74 71 80C68 88 61 95 54.500 100H50C53 91 58 80 58.500 70Z',`url(#${i}s)`)+L('M39 66C31 69 28 74 29 80C32 88 39 95 45.500 100','#7a7aa0',.6)+L('M61 66C69 69 72 74 71 80C68 88 61 95 54.500 100','#4a4a68',.6)+L('M41.500 70C42 80 47 91 50 100M58.500 70C58 80 53 91 50 100',lap,.8)
 // boutonniere, pocket square
 +`<g transform="translate(33.500 80)">${L('M0 2V7','#4a8a5a',.8)}${[0,72,144,216,288].map(a=>`<ellipse rx="1.500" ry="2.300" cy="-1.800" fill="#ff5d8f" transform="rotate(${a})"/>`).join('')}${C(0,0,1,G)}</g>`+P('M71 88L74 83L76.500 86.500L79 83.500L81 88.500Z','#ff5d8f')+L('M70.500 88.500L81.500 89.500','#07070e',1)
 // beskar pauldron kept, polished
 +P('M66 67C78 66 91 73 96 87L79 90.500C75 81 71 75.500 64 72Z','#8a92a6')+P('M66 67C74 66.500 83 70 89 75C82 72 74 71 65.500 71.500Z','#fff','opacity=".5"')+P('M74 73C81 74 88 79 91.500 87.500L79 90.500C77 84 75 78 74 73Z','#000','opacity=".22"')+L('M66.500 69C77 68.500 88 75 93.500 86',G,.9)
 +P('M42 57H58V69Q50 73 42 69Z','#f6f2ea')+P('M50 57H58V69Q54 71.500 50 71.500Z','#000','opacity=".12"')+P('M41.500 64L50 71L45 75.500L39.500 68Z','#fff')+P('M58.500 64L50 71L55 75.500L60.500 68Z','#e4ded2')
 +bow(50,73.500,.82,'#c2255c','#7a1238')
 +from('din_djarin','<path d="M33.5 44',[['#9aa3ad',G2],['#7a838d',G],['#6a727a','#9aa3ad']]).replace(/fill="url\(#[^)]*\)"/,`fill="url(#${i}m)"`)+`<defs>${lg(i+'m',[[0,'#7a82a0'],[.4,'#30344c'],[1,'#0e0f1a']],1,.6)}</defs>`
 +L('M37.200 38H62.800V42.800H53.400V58.500H46.600V42.800H37.200Z',G,.9))}],
['thrawn','Grand Gala Thrawn',()=>{const i=uid();return D({a:'#4de0d0',b:'#ffcf4a',s:41},
 `<defs>${lg(i,[[0,G3],[.5,G],[1,G2]])}${lg(i+'c',[[0,'#fbf8f2'],[1,'#c8c4d0']])}${lg(i+'r',[[0,'#d83a72'],[1,'#7a1238']])}</defs>`+P('M0 100C2 84 12 76 26 73L20 100Z','#5a1048')+P('M100 100C98 84 88 76 74 73L80 100Z','#3a0a30')
 +P('M4 100C6 83 26 74 50 74C74 74 94 83 96 100Z',`url(#${i}c)`)+P('M50 74C74 74 94 83 96 100H52Z','#000','opacity=".1"')+L('M50 82V100','#a8a4b4',.8)+[86,92,98].map(y=>C(46.500,y,1.100,G)+C(53.500,y,1.100,G)).join('')
 +P('M29 76L38 74.500L76 100H62Z',`url(#${i}r)`)+L('M30.500 76L64 100M36.500 74.800L74 100',G,.8)
 +[[23,80.500,-27],[77,80.500,27]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})">${E(0,0,11,4.400,`url(#${i})`)}${E(0,-.6,8,2.400,G2)}${Array.from({length:9},(_,k)=>R(-10+k*2.300,2+Math.abs(4-k)*-.35,1.500,6.500,k%2?G:G2,'rx=".7"')).join('')}</g>`).join('')
 +[[69,87,'#4de0d0'],[74.500,88,'#ff5d8f'],[80,90,'#b98cff']].map(([x,y,c])=>R(x-1.700,y-3,3.400,4,c)+star(x,y+3,2.600,G)).join('')+R(66,81.500,14,2.400,G,'rx=".6" transform="rotate(10 73 82)"')
 +from('thrawn','<path d="M43.5 55')+P('M41 67L50 74L59 67L61 75L50 81L39 75Z',`url(#${i}c)`)+L('M41 67L50 74L59 67',G,1)+C(50,77,1.600,'#ff5d8f',`stroke="${G}" stroke-width=".7"`)
 // a glass of blue milk, held up beside him: upper arm, forearm, cuff and hand in one line
 +P('M1 100C-1 90 0 80 3.500 72H16.500C18 82 18.500 92 19 100Z',`url(#${i}c)`)+P('M10 72H16.500C18 82 18.500 92 19 100H11Z','#000','opacity=".13"')+L('M3 94C7 92 13 92 17 94M2.500 88C6 86.500 12 86.500 16.500 88','#a8a4b4',.6)+R(2.500,68.500,15,4.600,G,'rx="1.200"')+R(2.500,68.500,15,1.500,G3,'rx=".700"')
 +`<g transform="translate(10 54.500)">${P('M-5 -14H5L3.600 2H-3.600Z','#dff4ff','opacity=".45"')}${P('M-4.500 -9H4.500L3.600 2H-3.600Z','#6ac8ff')}${E(0,-9,4.500,1,'#a8e4ff')}${L('M-4.500 -13.500L-3.600 0','#fff',.8,'opacity=".8"')}</g>`+fist(10,60.500,.8,'#4a79b8','#24466f',0).replace('%%',''))}],
['c3po','Master of Ceremonies 3PO',()=>D({s:13,w:1},`<g transform="translate(5.500 15) scale(.88)">${inner('c3po')}
 ${/* hat pulled down onto his head */''}<g transform="translate(50.300 10.500) rotate(-4)">${P('M-11 1L-12 -21Q0 -24.500 12 -21L11 1Z','#2a1e44')}${P('M4 -23Q9 -22.500 12 -21L11 1H5Z','#000','opacity=".35"')}${P('M-9.500 -20Q-7 -21 -5 -21.300L-5 0H-8.600Z','#fff','opacity=".14"')}${P('M-11.300 -5.500Q0 -2.500 11.300 -5.500L11 1Q0 4 -11 1Z','#ff5d8f')}${P('M5 -4.400Q9 -4.700 11.300 -5.500L11 1Q8 2 5 2.400Z','#000','opacity=".2"')}${E(0,1.500,18.500,4,'#1a1230')}${P('M-18.500 1.500C-12 5 12 5 18.500 1.500C14 7.500 -14 7.500 -18.500 1.500Z','#38295a')}${star(-7,-1.500,2.400,G)}</g>
 ${bow(50.500,62,.85,'#c2255c','#7a1238')}
 ${/* monocle, centred on the eye */''}${C(57,28.200,5.900,'#bfeaff','opacity=".22"')}${C(57,28.200,5.900,'none','stroke="#fff6d8" stroke-width="1.300"')}${L('M54 25.400A4.400 4.400 0 0 1 57.500 24','#fff',.9)}${C(62.700,30.400,.9,G)}${L('M62.900 31C67.500 40 66.500 52 60 60','#fff1b8',.6)}</g>`)],
['r2d2','Pop Rocket R2',()=>{const v='#8a2a8a';return D({a:'#ffcf4a',b:'#b98cff',s:9},
 rocket(32.500,33,.82,'#ff5d8f',-24)+rocket(67.500,33,.82,'#4de0d0',24)+rocket(50,20,.92,'#ff8a3d')
 +[[36,37.500,-24],[64,37.500,24],[50,33.500,0]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})">${R(-3.600,-2,7.200,6,'#8a92a4','rx="1"')}${R(-3.600,-2,7.200,1.600,'#dfe4ec','rx=".8"')}</g>`).join('')
 +inner('r2d2',[['#2f5fb0',v],['stroke','stroke']])
 +L('M36.500 50V100M63.500 50V100M50 80V83M33 81H67M33 65H67','#b8c0ce',.5)+L('M44 35.500V50M56 35.500V50','#9aa3b0',.5)+R(43.500,89.500,13,8,'#dfe4ec','rx="1"')+[91.500,93.500,95.500].map(y=>L(`M45 ${y}H55`,'#8a92a4',.7)).join('')+R(38,89.500,3.600,8,v,'rx=".6"')+R(58.400,89.500,3.600,8,v,'rx=".6"')
 +P('M33 50H67V53.200H33Z',G)+P('M55 50H67V53.200H55Z',G2)+[37,43,57,63].map(x=>C(x,51.600,.7,'#fff')).join('')
 +[22,68].map(x=>R(x-.6,58.500,11.200,4,G,'rx="1.400"')+R(x-.6,58.500,3,4,'#fff','rx="1.400" opacity=".4"')+C(x+5,91,2.600,'#c9d0da')+C(x+5,91,1.200,v)+L(`M${x+1} 96H${x+9}`,'#b8c0ce',.7)).join('')
 +P('M34 40A17 17 0 0 1 43 34.600L42 38.500A13 13 0 0 0 36.500 42Z','#fff','opacity=".6"')+bow(50,56.500,.62,'#ff5d8f','#a82058')+C(50,46.500,3.700,'none',`stroke="${G}" stroke-width=".7"`)+C(48.900,45.300,.8,'#fff'),burst(50,6,9,'#fff1b8',4,12)+confetti(18,100,96,6))}],
['k2so','Head Doorman K-2SO',()=>{const i=uid();return D({a:'#ff5d8f',b:'#b98cff',s:27},
 `<defs>${lg(i,[[0,'#d83a72'],[1,'#6a1038']])}</defs>`+inner('k2so')
 // short red doorman's jacket over the droid frame, gold braid
 +P('M4 100C6 80 24 72.500 40 71.500L45 100Z',`url(#${i})`)+P('M96 100C94 80 76 72.500 60 71.500L55 100Z','#7a1240')+P('M40 71.500C35 74 34 78 36 84L45 100L46 86Z','#a82058')+P('M60 71.500C65 74 66 78 64 84L55 100L54 86Z','#5a0c30')+L('M40 71.500C35 74 34 78 36 84L45 100M60 71.500C65 74 66 78 64 84L55 100',G,.9)
 +[79,86,93].map((y,k)=>C(33.500+k*3,y+3,1.300,G)+C(66.500-k*3,y+3,1.300,G)).join('')+[[17,80,-30],[83,80,30]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})">${R(-9,-2.500,18,5,G,'rx="2.500"')}${L('M-6 0H6',G2,1,'stroke-dasharray="2 1.500"')}${[0,1,2,3,4,5,6].map(k=>R(-8+k*2.400,2.300,1.300,4,k%2?G:G2,'rx=".6"')).join('')}</g>`).join('')
 +bow(50,75,.8,'#241a36','#4a3a6a')
 +cone(55,18.500,.72,'#4de0d0','#ff5d8f',14)
 // guest list: arm comes up from his side, palm behind the pad, fingers round its outer edge, thumb in front
 +L('M97 101L90 86','#1c1e24',7)+L('M97 101L90 86','#4a4e58',5)+L('M95.500 98L91.500 89','#7a808c',1.200)+C(89.500,84,4,'#3a3d44','stroke="#1c1e24" stroke-width=".8"')
 +`<g transform="translate(78 71) rotate(8)">${R(-11,-17,22,29,'#d8dce8','rx="2"')}${R(-9,-13,18,23,'#0e2038','rx="1"')}<text x="0" y="-8" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="700" font-size="3.100" fill="#4de0d0">GUEST LIST</text>${[-4,0,4,8].map((y,k)=>L(`M-3.500 ${y}H${[6,4,7,3][k]}`,'#a8c8e8',1)+(k===2?L(`M-7.500 ${y-1.200}l2.400 2.400M-5.100 ${y-1.200}l-2.400 2.400`,'#ff5d8f',.9):L(`M-7.500 ${y}l1 1.200l1.600-2.400`,'#4ad46a',.9))).join('')}
 ${[-2,2,6].map(y=>`<path d="M14 ${y}H8.500a1.600 1.600 0 0 0 0 3.200H14Z" fill="#4a4e58" stroke="#1c1e24" stroke-width=".7"/>`+C(11,y+1.600,.5,'#1c1e24')).join('')}<path d="M13 13.500L6 10.500a1.700 1.700 0 0 1 1.400-3L14 10Z" fill="#5a5e6a" stroke="#1c1e24" stroke-width=".7"/></g>`,
 // brass posts and a velvet rope hung between their hooks
 [6,60].map(x=>R(x-1.700,79,3.400,22,G)+R(x-1.700,79,1.100,22,G3)+C(x,77,3,G)+C(x-.8,76.200,1,'#fff')+R(x-2.600,82,5.200,2.400,G2,'rx=".6"')).join('')+L('M8.500 83.500C18 99 48 99 57.500 83.500','#7a1238',4.600)+L('M8.500 83.200C18 98.300 48 98.300 57.500 83.200','#c2255c',3.400)+L('M9 82.500C19 96.600 47 96.600 57 82.500','#ff8ab0',.8)+[8.600,57.400].map(x=>C(x,83.500,1.900,G2)).join(''))}],
['hondo','Rocket Runner Hondo',()=>{const i=uid();const sk='#b98e66',d1='#8a6240',d2='#5e3d26';return D({a:'#ff8a3d',s:37},
 `<defs>${lg(i,[[0,'#a8343c'],[1,'#541420']])}${rg(i+'f',[[0,'#d0a67c'],[.6,sk],[1,'#94694a']],'cx=".42" cy=".38" r=".75"')}${lg(i+'l',[[0,'#6a4a30'],[1,'#33200f']])}</defs>`
 // coat with turned-out collar
 +P('M2 100C4 84 18 74 38 71H62C82 74 96 84 98 100Z',`url(#${i})`)+P('M50 71H62C82 74 96 84 98 100H54Z','#000','opacity=".25"')+L('M20 80C16 87 15 94 15 100M80 80C84 87 85 94 85 100','#3a0c16',.9)
 +P('M39 70H61L58 100H42Z','#e8d8b4')+L('M50 78V100M45.500 82L54.500 86M45.500 88L54.500 92M45.500 94L54.500 98','#a88a5a',.7)+P('M50 70H61L58 100H50Z','#000','opacity=".12"')
 +P('M39 69C31 70 25 74 24 79L34 84L30 88L44 100L46 100C45 90 42 80 42 71Z','#7a1c2a')+P('M61 69C69 70 75 74 76 79L66 84L70 88L56 100H54C55 90 58 80 58 71Z','#5a121e')+L('M39 69C31 70 25 74 24 79L34 84L30 88L44 100M61 69C69 70 75 74 76 79L66 84L70 88L56 100',G,1)
 +[[34.500,92],[31.500,81.500],[65.500,92],[68.500,81.500]].map(([x,y])=>C(x,y,1.200,G)).join('')
 // bandolier: comes over the shoulder from behind his back and goes round under the other arm
 +`<clipPath id="${i}k"><path d="M2 100C4 84 18 74 38 71H62C82 74 96 84 98 100Z"/></clipPath><g clip-path="url(#${i}k)">${L('M20 66C28 78 46 90 82 103','#1c0f08',9)}${L('M20 66C28 78 46 90 82 103','#6a4a30',6.800)}${L('M19 68.500C27 80 45 92 80 105','#8a6442',.8)}${L('M22 64.500C30 76 47 87.500 83 100.500','#8a6442',.8)}</g>`+L('M27 73.200C28.500 71.600 30.500 71 32.500 70.800','#1c0f08',1.200)+[[37,80,18],[45.500,85.500,20],[54.500,90,22],[63.500,94,22]].map(([x,y,r],k)=>rocket(x,y,.5,['#ff5d8f','#4de0d0',G,'#b98cff'][k],r)+L(`M${x-3} ${y+2.600}l5.600 2.400`,G2,1.600)).join('')
 // his own face, straight from his card
 +from('hondo','<path d="M43.5 55')
 // big rocket in a proper grip
 +`<g transform="translate(84 74) rotate(8)">${rocket(0,-24,1.250,'#ff5d8f')}</g>`+fist(83.500,77,.98,sk,d2,8).replace('%%','')+P('M73.500 86L92 88L98 100H72Z','#7a1c2a')+P('M73.500 85L92.500 87.500L92 91.500L73 89Z',G),burst(81.5,95,0.1,G,4,2))}]];
for(const x of S){const f=x[2];x[2]=()=>{cur=x[0];return f()}}
// just the figure, no sky behind it
const fig=(id)=>{const x=S.find(a=>a[0]===id);x[2]();return uq(F[id])};
module.exports={S,fig};
