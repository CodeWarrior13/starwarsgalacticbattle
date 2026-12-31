const L=require('./lib.js');const [W,H]=process.argv[2].split('x').map(Number);const ph=W<900;const t=ph?'ph':'pc';
(async()=>{const{b,p,e}=await L.open(W,H,{w:1500,mob:ph,d:ph?2:1.5});const go=(q,a)=>p.evaluate(q,a);const sh=async(n,w=1200)=>{await p.waitForTimeout(w);await p.screenshot({path:`cap/${t}_${n}.png`})};
await go(()=>{Player.state.tutorial={done:true};Player.tutorialPending=()=>false});await p.addStyleTag({content:'#adm-exit,[id^=adm],.xq-kyc,.tut,[class^=tut-],[class*=tutorial]{display:none!important}'});const hide=()=>go(()=>{[...document.querySelectorAll('button,div,a')].filter(x=>x.innerText==='EXIT').forEach(x=>x.style.display='none')});
await go(()=>{const S=Player.state.units;Object.keys(S).forEach((id,i)=>{if(i%3==0){S[id].holo=true;S[id].hf=['prism','kyber','gold','silver','galactic'][i%5]}});UI.App.go('holonet',{view:'hub'})});
await p.waitForFunction(()=>{const a=document.querySelector('.app-splash');return (!a||getComputedStyle(a).display==='none')&&window.HN&&HN.fleet28},null,{timeout:50000});await hide();
await go(()=>{const H=HN;const h=H.S();const pl=()=>({s:H.social.seasonNo(),seen:true,done:true,w:5,l:0,applied:true,games:[]});h.place=pl();h.rating=2110;h.best=2110;h.soc.sBest=2110;const x=H.fleet28.fl();x.rating=1640;x.best=1640;x.sBest=1640;x.place=pl();UI.App.go('holonet',{view:'hub'})});await sh('hub',1800);
await go(()=>{const c=document.querySelector('.ct28');c&&c.scrollIntoView({block:'center'})});await sh('calsq',700);
await go(()=>UI.App.go('holonet',{view:'arena',kind:'character'}));await sh('ground',1800);await go(()=>UI.App.go('holonet',{view:'arena',kind:'ship'}));await sh('fleet',1800);
await go(()=>{UI.App.go('holonet',{view:'leagues'});scrollTo(0,0)});await sh('leagues',1600);
await go(()=>UI.App.go('squad',{type:'boss',boss:GameData.BOSS_ENCOUNTERS[4].id}));await sh('sq_ground',2400);
await go(()=>{const q=GameData.BOSS_ENCOUNTERS.find(x=>x.kind==='ship');UI.App.go('squad',{type:'boss',boss:q.id})});await sh('sq_fleet',2200);
console.log(t,e.slice(0,4));await b.close()})().catch(x=>{console.log('FAIL',x.message.slice(0,300));process.exit(1)})
