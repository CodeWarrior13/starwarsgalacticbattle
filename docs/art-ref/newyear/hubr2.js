// The people and creatures on the rooftop, dropped into the hub drawing.
const A=require('./art.js');const {E,P,R,C,L,svg}=A;const K=require('./skins2.js');const {ogre}=require('./ogre.js');const fs=require('fs');const B=JSON.parse(fs.readFileSync(__dirname+'/base.json'));
const body=(id,bgless)=>{let s=K.fig(id);return s};
module.exports=(h)=>h.replace('%%R2%%',()=>`${E(248,254,34,5,'#000','opacity=".4"')}<svg x="206" y="166" width="84" height="84" viewBox="0 0 100 100">${K.fig('r2d2')}</svg>`)
.replace('%%REX%%',()=>`<svg x="-2" y="118" width="58" height="58" viewBox="0 0 100 100">${B.captain_rex.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>${P('M0 176L6 162H52L58 176L56 190H2Z','#4a2c6e','stroke="#ffcf4a" stroke-width="1"')}${[12,22,32,42].map((x,i)=>C(x,170,2.400,A.PAL[i])).join('')}${R(10,177,36,8,'#0e2038','rx="1.500"')}${L('M14 181h10M28 181h6M37 181h5','#4de0d0',1.400)}`)
.replace('%%HONDO%%',()=>`<svg x="326" y="118" width="74" height="72" viewBox="0 3 100 97" preserveAspectRatio="xMidYMax meet">${K.fig('hondo')}</svg>`)
.replace('%%PEEK%%',()=>`<svg x="431" y="96" width="47" height="76" viewBox="431 96 47 76" overflow="hidden">${ogre(456,186,.74)}</svg>${R(431,96,47,76,'#0a0608','opacity=".42"')}${E(446.300,130,2.400,1.900,'#f0e4b8')}${C(446.600,130.200,.9,'#8a1c10')}${C(469.500,130.500,2.200,'#ff3a2a')}${C(469.500,130.500,5,'#ff3a2a','opacity=".35"')}`);
