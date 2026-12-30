const fs=require('fs');const only=process.argv.slice(2);
require('./base')(async p=>{p.on('console',m=>m.type()=='error'&&!/Failed to load/.test(m.text())&&console.log(m.text().slice(0,200)));
await p.evaluate(()=>document.querySelector('.app-splash')?.remove());await p.addScriptTag({path:'units.js'});await p.addScriptTag({url:'js/league27-art.js'});
await p.evaluate(b=>window.BK=b,'data:image/webp;base64,'+fs.readFileSync('back1.webp').toString('base64'));
await p.addScriptTag({path:'scr.js'});const ks=await p.evaluate(()=>{const s=document.createElement('style');s.textContent=SCSS;document.head.append(s);return Object.keys(SCR)});
console.log(await p.evaluate(()=>['mace_windu','grievous','jabba','kylo_ren','bossk','death_trooper','luke_skywalker','ahsoka_tano','boba_fett','darth_vader','x_wing','falcon','y_wing','razor_crest','tie_advanced','a_wing','clone_trooper','stormtrooper'].filter(i=>!GameData.UNIT_MAP[i]).join()));
for(const k of ks){if(only.length&&!only.includes(k))continue;await p.evaluate(k=>{document.querySelector('#ov')?.remove();const o=document.createElement('div');o.id='ov';o.style.cssText='position:absolute;left:0;top:0;width:420px;min-height:1000px;background:#080b16;z-index:99999';o.innerHTML='<div class="sx">'+SCR[k]+'</div>';document.body.append(o)},k);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);await p.locator('.sx').screenshot({path:`s_${k}.png`,animations:'disabled'})}
},{w:420,h:900,s:2})
