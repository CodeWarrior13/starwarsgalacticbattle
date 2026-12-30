// The owner's page with every resolution players chose to share: node build.js > index.html (needs js/newyear27-art.js)
global.window = global; require('../../../../js/newyear27-art.js'); const A = NY27ART; const fs = require('fs');
process.stdout.write(fs.readFileSync(__dirname + '/page.html', 'utf8').replace('%%NIGHT%%', () => A.NIGHT.replace(/<animate[\s\S]*?\/>/g, '')).replace('%%R2%%', () => A.R2.replace(/#8a2a8a/g, '#1f55c8')));
