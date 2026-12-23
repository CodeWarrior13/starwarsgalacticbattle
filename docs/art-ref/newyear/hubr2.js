// R2 with a drinks tray, standing where the tauntaun stood
const A=require('./art.js');const B=JSON.parse(require('fs').readFileSync(__dirname+'/base.json'));const {E,P,R,C,L}=A;
module.exports=(h)=>h.replace('%%R2%%',()=>`${E(248,250,34,5,'#000','opacity=".4"')}<svg x="208" y="168" width="80" height="80" viewBox="0 0 100 100">${B.r2d2.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>${E(248,194,27,4,'#c8841e')}${E(248,193,26,3.4,'#ffe9a0')}${[232,242,254,264].map((x,i)=>P(`M${x-3} 181H${x+3}L${x+1} 188V192H${x-1}V188Z`,A.PAL[i+1])+R(x-3,181,6,1.4,'#fff','opacity=".7"')).join('')}`);
