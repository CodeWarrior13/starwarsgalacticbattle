// Emblems, frames and banners for js/rankup27.js and the leagues: node docs/skins/ladder27/mkart.js > js/league27-art.js
const L = require('./ladder2.js'); const E = require('./extra32.js'); const slim = (s) => s.replace(/\n\s*/g, ' ').replace(/(\d+\.\d)\d+/g, '$1');
const pre = (s, k) => s.replace(/ id="([^"]+)"/g, ` id="${k}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${k}$1)`);
const out = { EM: Object.fromEntries(L.map((x) => [x.k, { n: x.n, m: x.m, c: x.c, s: slim(x.s) }])), FR: Object.fromEntries(Object.entries(E.FR).map(([k, [n, h, s]]) => [k, { n, h, s: slim(pre(s, 'lf_')) }])), BN: Object.fromEntries(Object.entries(E.BN).map(([k, [n, h, s]]) => [k, { n, h, s: slim(pre(s, 'lb_')) }])), CSS: E.CSS };
process.stdout.write(`// Built by docs/skins/ladder27/mkart.js. League emblems, frames and banners.\nwindow.League27Art=${JSON.stringify(out)};\n`);
