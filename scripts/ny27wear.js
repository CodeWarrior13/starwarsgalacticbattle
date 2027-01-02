// Takes the New Year items you can wear out of js/newyear27-art.js (1.9 MB, the whole event) into small files,
// so one skin or banner doesn't load the event:  node scripts/ny27wear.js
//   js/ny27-wear.js      skins, frames, card backs and pictures
//   js/lib25/ny_*.js     banners and the win screen (drawn by js/lib25.js)
const fs = require('fs'); const path = require('path'); const crypto = require('crypto'); const root = path.join(__dirname, '..');
global.window = global; require('../js/newyear27-art.js'); const X = global.NY27ART;
fs.writeFileSync(path.join(root, 'js/ny27-wear.js'), `// The New Year items you can wear. Built by scripts/ny27wear.js from js/newyear27-art.js.\nwindow.NY27WEAR=${JSON.stringify({ SK: X.SK, FRI: X.FRI, CB: X.CB, PF: X.PF })};\n`);
const H = {}; const put = (id, svg) => { const s = `window.Lib25&&window.Lib25.put(${JSON.stringify(id)},${JSON.stringify(svg)});\n`; fs.writeFileSync(path.join(root, `js/lib25/${id}.js`), s); H[id] = crypto.createHash('sha1').update(s).digest('hex').slice(0, 8); };
const slice = (s) => s.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
for (const k of Object.keys(X.BN)) put(`ny_${k}`, slice(X.BN[k])); put('ny_sky', slice(X.WI.sky));
const f = path.join(root, 'js/lib25.js'); let s = fs.readFileSync(f, 'utf8');
for (const [id, h] of Object.entries(H)) s = s.replace(new RegExp(`("id":"${id}","h":")[^"]*`), `$1${h}`); fs.writeFileSync(f, s); console.log(H);
