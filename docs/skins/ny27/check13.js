// The Test checklist: what to press in the test game, what should happen, Yes / Change it / No. A Yes leaves the list.
const fs=require('fs');const A=require('./art.js');const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');const TG='https://claude.ai/artifact/9yQRENsYj2KeHjcPzvyiAQ';
const G=[
['Before you start','',[
 ['load','Open the test game','You\'re loaded in with every card at max, 10 million credits, 5 million Beskar and every planet done. The admin panel opens by itself with START HERE at the top.'],
 ['door','Close the panel and tap Galaxy','A Galactic New Year banner sits near the top and says what\'s waiting for you. Tap it to go in. This one is new: players had no way in before.']]],
['1','New Year\'s Eve, first minute',[
 ['hub','Look around the rooftop','The music starts. Tap the rocket, the clock, Hondo, the lift and the lanterns, and each one opens.'],
 ['stall','Open Hondo\'s Fireworks and buy some','It asks "How many fireworks would you like to buy?" with 1, 10, 50, 100 and Max. The points are added right away.'],
 ['locked','Tap the rocket\'s button','It says Not ready yet, and tells you how many lanterns are left. It used to launch any time.']]],
['2','I missed the whole day',[
 ['gifts','Claim all 25','One big box with everything from the whole day. One tap claims it all.'],
 ['puck','Keep going after you claim','The bounty puck and the Sith Holocron open one after the other.']]],
['3','16 seconds to midnight',[
 ['mid','Watch it count down','Ten ticks land with the clock, then the bell, the music and the fireworks all hit on midnight.']]],
['4','January 1',[
 ['log','Open the Captain\'s Log','Piano, your year, and a bonus on the last page.'],
 ['trans','Finish the log','Hondo\'s transmission comes in. Dun, dun, DUUUN with the picture.']]],
['5','Final day: all 10 fights',[
 ['d1','Play stops 1 to 3','Pykes and the spy droid. The hits, the sounds and the pictures line up.'],
 ['d2','Play stops 4 to 6','The Tunnel Beast and the Cannon. Its big shot charges for a second first.'],
 ['d3','Play stops 7 to 9','The bouncers, the gunship and the Cargo Walker.'],
 ['speed','Tap the speed button in any fight','It only goes 1× and 2×. There is no 3× in the event. Your normal battles still have 3×.'],
 ['auto','Turn on Auto','It plays the whole fight for you. Sounds still line up at 2×.'],
 ['boss','Beat the Heavy Bruiser','Boss music, the full fight, then his win scene. You can tap Win this battle now to skip to the end.']]],
['6','Light all 7 lanterns',[
 ['lan','Light each one','The light pours into the rocket and fills its band. The skin and prizes are yours.'],
 ['rocket','Launch the rocket when all seven are lit','The engines, roar and music hit together, then 2027 in the sky.']]],
['7','The seventh star',[
 ['star','Watch the last star come out','All seven join up into the mythosaur, with the choir.']]],
['8','The show starts in 20 seconds',[
 ['live','Wait for it','Hondo\'s countdown runs out and the show starts by itself, live.'],
 ['mix','Watch the fireworks','All seven kinds are mixed together the whole way through. No more section of just one kind.'],
 ['sync','Listen','The bursts land on the notes and the drums.'],
 ['pics','Look for the Galactic Legends','They come in pairs that belong together, like the X-wing and the TIE, with matching colors around them. More were bought, more go up.'],
 ['top3','Wait for the top three','Each name bursts on its big hit, with their guild under it.'],
 ['end','Stay to the end','The rocket, 2027, the grand finale, then Happy New Year and voices fading out. The full show runs about 10 minutes. The button right under 8 plays a 2-minute one.']]],
['9','You came first',[
 ['prize','Claim your prize','1,000,000 credits, the Crown of Sparks and the Pyromaniac title.'],
 ['board','Look at the top buyers','Everyone\'s picture, frame, banner and guild.']]],
['10','Wear every prize',[
 ['skins','Put on a few skins','Then look at that card in your Collection and in a battle.'],
 ['wear','Try a frame, a banner, a card back and a picture','They show on your HoloNet profile.']]],
['11','Double credits',[
 ['x2','Win any campaign battle','The results screen shows ×2 credits.']]],
['Last things','',[
 ['phone','Try it on your phone','Everything fits, upright and sideways, and nothing feels slow.'],
 ['other','Anything that felt off','A sound, a word, a color. Tap Change it and tell me.']]]];
const N=G.reduce((a,g)=>a+g[2].length,0);
const vote=(k,n)=>`<div class="vote" data-k="${k}" data-n="${esc(n)}"><button type="button" data-v="yes">Yes</button><button type="button" data-v="change">Change it</button><button type="button" data-v="no">No</button><label hidden>What should change?<textarea id="n-${k}" rows="2" maxlength="600"></textarea></label></div>`;
const save=fs.readFileSync('save.txt','utf8').replace(",'q_nameanim'];","];").replace(/window\.saveA=[^\n]*\n/,'').replace("const first=!ready;ready=true;paint();if(first&&S.q_nameanim&&S.q_nameanim.a)pickA(S.q_nameanim.a)","ready=true;paint();window.__fold&&__fold(1)").replace(/\\\\'/g,"\\'").replace("const say=","window.__S=S;const say=").replace("paint();save(k)}","paint();window.__fold&&__fold(0,k);save(k)}").replace(/n\+' of '\+all\.length\+' marked'/,"(n===all.length?'Everything is marked':(all.length-n)+' left to check')");
const html=`<title>New Year test checklist</title>
<meta name="claude:search" content="A checklist for testing a Star Wars card game's New Year event before it opens. Each row says which button to press in the test game and what should happen, with Yes, Change it and No. Rows marked Yes turn green and leave the list; a bar shows how many are done.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Limelight&family=Outfit:wght@400;600;700&display=swap">
<style>:root{color-scheme:dark;--bg:#190d36;--up:#2a1650;--line:#4a2f7a;--ink:#fff6e6;--soft:#cfbdf0;--gold:#ffcf4a;--teal:#4de0d0;--ok:#1c7a4c}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}body{background:var(--bg);color:var(--ink);font:16.5px/1.5 Outfit,system-ui,sans-serif;overflow-x:clip}
.wrap{max-width:1120px;margin:auto;padding-block:0 28px;padding-left:max(4vw,16px,env(safe-area-inset-left,0px));padding-right:max(4vw,16px,env(safe-area-inset-right,0px))}
.top{position:relative;overflow:hidden;isolation:isolate;background:#160a30;padding-block:30px 34px;padding-left:max(4vw,16px,env(safe-area-inset-left,0px));padding-right:max(4vw,16px,env(safe-area-inset-right,0px));margin-bottom:22px}.top .art{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.top>div{max-width:1120px;margin:auto}h1{font:400 clamp(34px,6vw,54px)/1.05 Limelight,Georgia,serif;margin:0 0 8px;color:var(--gold);text-shadow:0 2px 10px #0a0420}.top p{margin:0 0 16px;max-width:56ch;text-shadow:0 1px 6px #0a0420}
.go{display:inline-flex;align-items:center;min-height:46px;background:var(--gold);color:#2a1200;font-weight:700;border-radius:12px;padding:8px 20px;text-decoration:none;border:0;font:700 16.5px Outfit,sans-serif;cursor:pointer}
.meter{height:12px;border-radius:9px;background:#0d0620;overflow:hidden;margin:0 0 6px}.meter i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff5d8f,#ffcf4a,#4de0d0);transform-origin:0 50%;transform:scaleX(0);transition:transform .5s}#cnt{font-weight:700;margin:0 0 18px}
.sheet{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:#1f1142}.hd,.row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) 290px;gap:18px;padding:12px 18px;align-items:start}.hd{background:#120828;color:var(--teal);font-weight:600;position:sticky;top:env(safe-area-inset-top,0px);z-index:2}
.grp{display:flex;align-items:center;gap:12px;background:#3a2068;padding:10px 18px;margin:0;font-size:19px;font-weight:700}.grp i{font-style:normal;flex:none;min-width:34px;height:34px;border-radius:50%;background:var(--gold);color:#2a1200;display:grid;place-items:center;font-size:17px}
.row{border-top:1px solid var(--line);transition:background .3s}.row b{font-weight:600}.row p{margin:0;color:var(--soft)}.row.ok{background:var(--ok)}.gone{display:none!important}
button{font:inherit}.vote{display:flex;flex-wrap:wrap;gap:8px}.vote button{flex:1 1 auto;min-height:44px;border-radius:11px;border:1.5px solid #ffffff40;background:#0000002e;color:var(--ink);padding:6px 12px;cursor:pointer}.vote button:hover{border-color:#fff}.vote [data-v=yes]:hover{border-color:#5ff0a0}.on{background:var(--gold)!important;color:#2a1200!important;border-color:var(--gold)!important;font-weight:700}label{flex-basis:100%;font-size:15px;color:var(--soft)}textarea{display:block;width:100%;margin-top:4px;border-radius:10px;border:1.5px solid var(--line);background:#120828;color:var(--ink);font:16px/1.4 Outfit,sans-serif;padding:10px;resize:vertical}:focus-visible{outline:3px solid var(--teal);outline-offset:2px}
.okl{margin-top:26px;background:#123f2c;border-radius:16px;padding:18px}.okl h2,.ide h2{font:400 28px/1.1 Limelight,Georgia,serif;margin:0 0 12px}.okl h2{color:#c8ffdf}.okl ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:8px}.okl li{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#1a5a3e;border-radius:11px;padding:6px 8px 6px 14px}.okl button{border:0;background:#0e3222;color:#c8ffdf;border-radius:9px;min-height:44px;padding:4px 12px;cursor:pointer}.okl p{margin:0;color:#c8ffdf}.ide{margin-top:26px}.ide .go{margin-top:10px}#ideas{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:8px}#ideas li{background:var(--up);border-radius:11px;padding:10px 14px;overflow-wrap:anywhere;white-space:pre-wrap}
.all{padding:26px 18px;font-size:20px;font-weight:700;color:#8ff0b8;margin:0;text-align:center}.bar{position:sticky;bottom:0;background:#120828;border-top:1px solid var(--line);padding:10px max(4vw,16px,env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) max(4vw,16px,env(safe-area-inset-left,0px));font-size:15px;z-index:3}
@media(max-width:820px){.top .art{opacity:.4}.hd{display:none}.row{grid-template-columns:minmax(0,1fr);gap:6px;padding:14px 16px}.row .vote{margin-top:6px}}@media(prefers-reduced-motion:reduce){*{transition:none!important}}</style>
<div class="top">${A.svg(1200,220,`${A.sky('ck',1200,220)}${A.stars(80,1200,120)}${A.burst(1000,70,52,'#ffcf4a',3,24)}${A.burst(1110,50,30,'#ff5d8f',5,20)}${A.burst(880,46,28,'#4de0d0',7,18)}${A.skyline(1200,220,62,37)}`,'art').replace('<svg','<svg preserveAspectRatio="xMaxYMax slice"')}<div><h1>New Year test checklist</h1><p>Open the test game, tap ADMIN on the right, and press the buttons under START HERE. The numbers match the ones below. Tap Yes and the row turns green and leaves.</p><a class="go" href="${TG}" target="_blank" rel="noopener">Open the test game</a></div></div>
<div class="wrap"><div class="meter" role="img" aria-label="How much is done"><i id="mt"></i></div><p id="cnt">${N} things to check</p>
<div class="sheet" id="sheet"><div class="hd"><span>Do this</span><span>This should happen</span><span>Is it right?</span></div>${G.map(([n,t,r])=>`<section><h2 class="grp">${/^\d+$/.test(n)?`<i>${n}</i>${t}`:n}</h2>${r.map(([k,a,b])=>`<div class="row"><b>${a}</b><p>${b}</p>${vote('c13_'+k,a)}</div>`).join('')}</section>`).join('')}<p class="all" hidden id="all">Everything is checked. Tell me in the chat and it goes into the game.</p></div>
<div class="okl"><h2>Done</h2><p id="none">Nothing yet. Your yeses land here.</p><ul id="okn"></ul></div>
<div class="ide"><h2>Anything else</h2><label for="idea">Write it here</label><textarea id="idea" rows="3" maxlength="1000"></textarea><button type="button" class="go" id="add">Add it</button><ul id="ideas"></ul></div></div>
<div class="bar" id="bar" role="status">Loading your marks…</div>
<script>
{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const meter=()=>{const a=$$('.vote'),y=a.filter(v=>(window.__S[v.dataset.k]||{}).v==='yes').length;$('#mt').style.transform='scaleX('+y/a.length+')';$('#cnt').textContent=y===a.length?'All '+y+' checked':y+' of '+a.length+' checked';$('#all').hidden=y<a.length;$('.hd').hidden=y===a.length;$('#none').hidden=y>0;$$('.sheet section').forEach(s=>s.classList.toggle('gone',$$('.row',s).every(r=>r.classList.contains('gone'))))};
window.__fold=(quick,only)=>{const L=$('#okn');$$('.vote').forEach(v=>{const k=v.dataset.k,el=v.closest('.row'),yes=(window.__S[k]||{}).v==='yes',li=L.querySelector('[data-o="'+k+'"]');if(!yes){el.classList.remove('gone','ok');li&&li.remove();return}if(li)return;const row=()=>{if((window.__S[k]||{}).v!=='yes')return;el.classList.add('gone');el.classList.remove('ok');if(L.querySelector('[data-o="'+k+'"]'))return;const q=document.createElement('li');q.dataset.o=k;const t=document.createElement('span');t.textContent='✓ '+v.dataset.n;const b=document.createElement('button');b.type='button';b.textContent='Undo';b.onclick=()=>$('[data-v=yes]',v).click();q.append(t,b);L.append(q);meter()};if(quick||k!==only)row();else{el.classList.add('ok');setTimeout(row,650)}});meter()};
${save}
</script>`;
fs.writeFileSync('chk/index.html',html);console.log(N,'rows',(html.length/1024|0)+'KB');
