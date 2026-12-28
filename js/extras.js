(function (root) {
  'use strict';

const D = root.GameData;
const UI = root.UI;
const H = UI.hooks;
const K = root.Art.kit;
const { P, E, C, R, L, shade, SCENES, shoulders, SHIPS } = K;
const el = (h) => UI.el(h);
const esc = (t) => UI.esc(t);
const motion = () => UI.motionOK();
// While the save is being swapped (reset, sign-in), there's briefly no state: hand back a throwaway.
const Z = () => { const s = Player.state; if (!s) return { kt: [], hf: [] }; s.z = s.z || {}; s.z.kt = s.z.kt || []; return s.z; };

// ---------- styles (injected so the stylesheet stays clean) ----------
const css = `
.xq-stage { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.xq-line { position: absolute; left: 0; right: 0; z-index: 4; text-align: center; padding: 0 16px; margin: 0; opacity: 0; font-family: var(--font-display); letter-spacing: 0.08em; font-size: clamp(16px, 3vw, 24px); color: #e8ecff; animation: jp-sub 0.5s var(--t) forwards; }
.feat-cine.reveal .xq-stage, .feat-cine.reveal .xq-line { display: none; }
.xq-pair { position: absolute; top: 18%; left: 0; right: 0; display: flex; justify-content: center; gap: clamp(16px, 8vw, 80px); }
.xq-who { width: clamp(100px, 24vmin, 160px); aspect-ratio: 3 / 4; border-radius: 12px; overflow: hidden; opacity: 0; }
.xq-who .portrait { width: 100%; height: 100%; }
.xq-who.v { border: 2px solid #ff2a3a; box-shadow: 0 0 30px rgba(255, 42, 58, 0.6); animation: xq-inl 0.8s 0.2s cubic-bezier(.2,.9,.3,1) forwards; }
.xq-who.l { border: 2px solid #46c46a; box-shadow: 0 0 30px rgba(70, 196, 106, 0.6); animation: xq-inr 0.8s 0.2s cubic-bezier(.2,.9,.3,1) forwards, xq-shake 0.08s 3.4s linear 12; }
@keyframes xq-inl { from { opacity: 0; transform: translateX(-60px); } to { opacity: 1; transform: none; } }
@keyframes xq-inr { from { opacity: 0; transform: translateX(60px); } to { opacity: 1; transform: none; } }
@keyframes xq-shake { 50% { transform: translate(3px, -2px); } }
.xq-no { position: absolute; top: 56%; left: 0; right: 0; text-align: center; opacity: 0; font-family: var(--font-display); font-weight: 800; font-size: clamp(34px, 10vw, 80px); letter-spacing: 0.05em; color: #fff; text-shadow: 0 0 24px #46c46a; animation: xq-no 1.6s 3.3s forwards; }
@keyframes xq-no { 0% { opacity: 0; transform: scale(0.6); } 20% { opacity: 1; transform: scale(1.15); } 100% { opacity: 1; transform: scale(1.4); letter-spacing: 0.3em; } }
.feat-cine.xq-dad { background: radial-gradient(circle at 30% 40%, rgba(160, 10, 20, 0.45), transparent 55%), radial-gradient(circle at 70% 40%, rgba(20, 120, 50, 0.4), transparent 55%), #020308; }
.xq-bars::before, .xq-bars::after { content: ''; position: absolute; left: 0; right: 0; height: 0; background: #000; z-index: 7; animation: xq-bar 0.7s forwards; }
.xq-bars::before { top: 0; } .xq-bars::after { bottom: 0; }
@keyframes xq-bar { to { height: 10vh; } }
.feat-cine.reveal .xq-bars { display: none; }
.xq-fog { position: absolute; left: -10%; right: -10%; bottom: 0; height: 40%; background: radial-gradient(ellipse at 30% 100%, rgba(255, 60, 70, 0.22), transparent 60%), radial-gradient(ellipse at 70% 100%, rgba(70, 200, 110, 0.2), transparent 60%); filter: blur(10px); animation: xq-fog 6s ease-in-out infinite alternate; }
@keyframes xq-fog { to { transform: translateX(4%); } }
.xq-clash { position: absolute; top: calc(18% + clamp(100px, 24vmin, 160px) * 0.66); left: 50%; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: #fff; box-shadow: 0 0 30px 14px rgba(255, 255, 255, 0.9), -20px 0 40px 10px rgba(255, 42, 58, 0.8), 20px 0 40px 10px rgba(70, 196, 106, 0.8); opacity: 0; z-index: 4; animation: xq-clash 0.18s 2.4s steps(2) 6 forwards; }
@keyframes xq-clash { 50% { opacity: 1; transform: scale(1.6); } }
.xq-dad.play .xq-pair { animation: xq-quake 0.07s 3.3s linear 14; }
@keyframes xq-quake { 50% { transform: translate(4px, -3px); } }
.xq-flick { position: absolute; inset: 0; z-index: 2; opacity: 0; background: linear-gradient(90deg, rgba(255, 42, 58, 0.35), rgba(70, 196, 106, 0.35)); animation: xq-flick 0.12s 3.3s steps(2) 10; }
@keyframes xq-flick { 50% { opacity: 1; } }
.xq-dad .fc-text .fs-kicker { background: linear-gradient(90deg, #ff4a5a, #fff, #5ae07a); -webkit-background-clip: text; background-clip: text; color: transparent; }
.xq-dad .fc-text b { text-shadow: -4px 0 20px #ff2a3a, 4px 0 20px #46c46a; }

.feat-cine.xq-jj { background: linear-gradient(90deg, #06204a, #0a0a16 40%, #0a0a16 60%, #3a0610); }
.xq-rays { position: absolute; left: 50%; top: 40%; width: 160vmax; height: 160vmax; margin: -80vmax; background: repeating-conic-gradient(rgba(255, 210, 63, 0.18) 0 6deg, transparent 6deg 18deg); opacity: 0; animation: xq-rays-in 0.6s forwards, xq-rays-spin 20s linear infinite; }
@keyframes xq-rays-in { to { opacity: 1; } }
@keyframes xq-rays-spin { to { transform: rotate(360deg); } }
.xq-ban { position: absolute; top: 12%; left: 50%; transform: translateX(-50%); opacity: 0; font-family: var(--font-display); font-weight: 800; letter-spacing: 0.3em; font-size: clamp(24px, 7vw, 56px); color: #ffffff; text-shadow: -10px 0 26px #3a9aff, 10px 0 26px #ff4a5c; white-space: nowrap; animation: xq-ban 3s 0.15s forwards; }
@keyframes xq-ban { 0% { opacity: 0; transform: translateX(-50%) scale(1.6); } 14% { opacity: 1; transform: translateX(-50%) scale(1); } 52% { transform: translateX(-50%); } 58% { transform: translateX(-50%) rotate(-10deg); } 66% { transform: translateX(-56%) translateY(14px) rotate(12deg); } 100% { opacity: 0; transform: translateX(-70%) translateY(70vh) rotate(48deg); } }
.xq-jjcard { position: absolute; top: 24%; left: 50%; width: clamp(130px, 34vmin, 200px); margin-left: calc(clamp(130px, 34vmin, 200px) / -2); opacity: 0; animation: xq-tumble 2.2s 1s cubic-bezier(.3,.7,.4,1) forwards; }
@keyframes xq-tumble { 0% { opacity: 1; transform: translate(-70vw, -30vh) rotate(-540deg) scale(.6); } 55% { transform: translate(0, 4vh) rotate(-20deg) scale(1); } 66% { transform: translate(0, 0) rotate(8deg) scaleY(.86) scaleX(1.08); } 78% { transform: translateY(-3vh) rotate(-3deg) scaleY(1.05) scaleX(.97); } 90% { transform: translateY(0) rotate(1deg); } 100% { opacity: 1; transform: none; } }
.xq-jjcard .xq-tile { border-width: 3px; }
.xq-bubble { position: absolute; top: 31%; left: calc(50% + clamp(60px, 16vmin, 96px)); z-index: 5; padding: 8px 14px; border-radius: 16px 16px 16px 4px; background: #fff; color: #2a1a08; font-family: var(--font-display); font-weight: 800; font-size: clamp(14px, 3.4vw, 20px); white-space: nowrap; opacity: 0; transform-origin: bottom left; animation: xq-pop 0.45s 3.1s cubic-bezier(.2,.9,.3,1.5) forwards, xq-wob 0.5s 3.6s ease-in-out 2; }
@keyframes xq-pop { from { opacity: 0; transform: scale(0.2); } to { opacity: 1; transform: none; } }
@keyframes xq-wob { 50% { transform: rotate(-5deg) scale(1.05); } }
.xq-stats { position: absolute; top: calc(24% + clamp(130px, 34vmin, 200px) * 1.38); left: 50%; transform: translateX(-50%); display: grid; grid-template-columns: repeat(4, auto); gap: 6px; }
.xq-stats span { display: grid; justify-items: center; gap: 1px; width: clamp(64px, 19vw, 82px); padding: 6px 4px; box-sizing: border-box; border-radius: 10px; background: rgba(10, 8, 4, 0.8); border: 1px solid rgba(255, 210, 63, 0.5); opacity: 0; animation: xq-pop 0.4s var(--t) cubic-bezier(.2,.9,.3,1.4) forwards; }
.xq-stats em { font-style: normal; font-size: 10px; letter-spacing: 0.16em; color: #ffd9a0; }
.xq-stats b { font-family: var(--font-display); font-size: clamp(13px, 3.6vw, 18px); color: #fff; white-space: nowrap; }
.xq-tag { position: absolute; top: calc(24% - 30px); left: 50%; transform: translateX(-50%); padding: 3px 12px; border-radius: 999px; background: linear-gradient(90deg, #5ab4ff, #ff4a5a); color: #fff; font-family: var(--font-display); font-size: 11px; letter-spacing: 0.24em; opacity: 0; animation: xq-pop 0.4s 3.3s forwards; }
.xq-jj .xq-rays { filter: grayscale(1) brightness(1.5); opacity: .5; }
.xq-jj .fc-text .fs-kicker { background: linear-gradient(90deg, #ffb347, #fff1c8, #ffb347); -webkit-background-clip: text; background-clip: text; color: transparent; }
.xq-jj .fc-text b { text-shadow: 0 0 22px #ff9a2a; }

.feat-cine.xq-kr { background: radial-gradient(circle at 50% 45%, #0a1a30, #000 70%); }
.xq-warp { position: absolute; left: 50%; top: 45%; width: 0; height: 0; }
.xq-warp i { position: absolute; left: 0; top: 0; width: 50vmax; height: 2px; transform-origin: 0 50%; background: linear-gradient(90deg, transparent, #bfe8ff 60%, #fff); opacity: 0; animation: gr-streak 0.7s var(--d) linear infinite; }
.xq-time { position: absolute; top: 40%; left: 0; right: 0; text-align: center; font-family: var(--font-display); font-weight: 800; font-size: clamp(54px, 16vmin, 130px); color: #fff; text-shadow: 0 0 30px #4aa8ff; opacity: 0; animation: jp-sub 0.5s 0.6s forwards; font-variant-numeric: tabular-nums; }
.xq-kr .fc-text .fs-kicker { background: linear-gradient(90deg, #7cd0ff, #ffd23f, #7cd0ff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.xq-kr .fc-text b { text-shadow: 0 0 22px #4aa8ff; }

.feat-cine.xq-cer { background: radial-gradient(ellipse at 50% 0%, #1a2a50 0%, #0a1024 45%, #03050c 80%); cursor: default; }
.feat-cine.xq-cer.reveal { cursor: pointer; background: radial-gradient(circle at 50% 42%, #2e3050 0%, #0a1024 45%, #03050c 80%); }
.xq-doors { position: absolute; inset: 0; z-index: 8; display: flex; pointer-events: none; }
.xq-doors i { flex: 1; background: linear-gradient(90deg, #14100a, #3a2c14 50%, #14100a); box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.8); }
.xq-doors i::after { content: ''; display: block; margin: 40vh auto 0; width: 24%; aspect-ratio: 1; border-radius: 50%; border: 3px solid rgba(255, 210, 63, 0.7); box-shadow: 0 0 20px rgba(255, 210, 63, 0.4); }
.xq-doors i:first-child { animation: xq-door-l 1.4s 0.5s cubic-bezier(.7,0,.3,1) forwards; }
.xq-doors i:last-child { animation: xq-door-r 1.4s 0.5s cubic-bezier(.7,0,.3,1) forwards; }
@keyframes xq-door-l { to { transform: translateX(-102%); } }
@keyframes xq-door-r { to { transform: translateX(102%); } }
.xq-shafts { position: absolute; inset: 0; overflow: hidden; }
.xq-window { position: absolute; top: 3%; left: 50%; width: min(56vw, 300px); height: 30%; transform: translateX(-50%); border-radius: 999px 999px 0 0; overflow: hidden; border: 2px solid rgba(255, 210, 63, 0.35); box-shadow: 0 0 40px rgba(90, 140, 255, 0.25), inset 0 0 30px rgba(0, 0, 0, 0.6); background: radial-gradient(1.5px 1.5px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 70% 20%, #fff, transparent), radial-gradient(1.5px 1.5px at 45% 60%, #cfe2ff, transparent), radial-gradient(1px 1px at 85% 55%, #fff, transparent), radial-gradient(1px 1px at 30% 80%, #fff, transparent), radial-gradient(1.2px 1.2px at 60% 85%, #fff, transparent), radial-gradient(circle at 70% 35%, rgba(255, 140, 90, 0.5) 0 8%, transparent 9%), linear-gradient(180deg, #0a1638, #1a2a5a); }
.xq-window::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent 32%, rgba(255, 210, 63, 0.25) 32% 33%, transparent 33% 66%, rgba(255, 210, 63, 0.25) 66% 67%, transparent 67%); }
.xq-emblem { position: absolute; top: 14%; left: 50%; width: min(80vw, 420px); aspect-ratio: 1; transform: translateX(-50%); color: #ffd23f; opacity: 0.07; animation: xq-breathe 6s ease-in-out infinite; }
.xq-emblem svg { width: 100%; height: 100%; }
@keyframes xq-breathe { 50% { opacity: 0.13; } }
.xq-banner { position: absolute; top: 0; width: clamp(34px, 9vw, 60px); height: 48%; background: linear-gradient(180deg, #13245a, #0a1638 85%); border: 1px solid rgba(255, 210, 63, 0.45); border-top: 0; clip-path: polygon(0 0, 100% 0, 100% 92%, 50% 100%, 0 92%); box-shadow: inset 0 -20px 30px rgba(0, 0, 0, 0.4); animation: xq-wave 5s ease-in-out infinite alternate; transform-origin: top center; }
.xq-banner::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 6px; background: linear-gradient(90deg, #a86f08, #ffd23f, #a86f08); }
.xq-banner i { position: absolute; left: 50%; top: 34%; width: 70%; aspect-ratio: 1; transform: translateX(-50%); color: #ffd23f; opacity: 0.85; }
.xq-banner i svg { width: 100%; height: 100%; }
@keyframes xq-wave { to { transform: skewX(1.5deg) scaleY(1.01); } }
.xq-pillar { position: absolute; top: 0; bottom: 36%; width: clamp(14px, 4vw, 26px); background: linear-gradient(90deg, #0a1024, #1e2c56 45%, #0a1024); border-left: 1px solid rgba(255, 210, 63, 0.18); border-right: 1px solid rgba(255, 210, 63, 0.18); }
.xq-grid { position: absolute; left: -30%; right: -30%; bottom: 0; height: 36%; background: repeating-linear-gradient(90deg, rgba(255, 210, 63, 0.10) 0 1px, transparent 1px 48px), repeating-linear-gradient(0deg, rgba(255, 210, 63, 0.08) 0 1px, transparent 1px 34px); transform: perspective(380px) rotateX(62deg); transform-origin: top center; -webkit-mask-image: linear-gradient(180deg, #000 10%, transparent 90%); mask-image: linear-gradient(180deg, #000 10%, transparent 90%); }
.xq-shafts i { position: absolute; top: -10%; width: 18%; height: 90%; background: linear-gradient(180deg, rgba(200, 225, 255, 0.2), rgba(200, 225, 255, 0.04) 60%, transparent 85%); filter: blur(10px); transform-origin: top center; animation: xq-sway 7s ease-in-out infinite alternate; }
@keyframes xq-sway { from { transform: rotate(var(--r)) translateX(-4%); } to { transform: rotate(calc(var(--r) * -0.6)) translateX(4%); } }
.xq-dust { position: absolute; inset: 0; overflow: hidden; }
.xq-dust i { position: absolute; bottom: -4%; width: 3px; height: 3px; border-radius: 50%; background: #ffe7a8; box-shadow: 0 0 6px #ffd23f; opacity: 0; animation: xq-rise var(--s) var(--d) linear infinite; }
@keyframes xq-rise { 0% { opacity: 0; transform: translateY(0); } 15% { opacity: 0.9; } 100% { opacity: 0; transform: translate(var(--x), -100vh); } }
.xq-floor2 { position: absolute; left: 0; right: 0; bottom: 0; height: 36%; background: radial-gradient(ellipse at 50% 0%, rgba(120, 160, 255, 0.18), transparent 60%), linear-gradient(180deg, #0c1430, #03050c); border-top: 1px solid rgba(255, 210, 63, 0.35); box-shadow: 0 -1px 24px rgba(255, 210, 63, 0.15); }
.xq-title { position: absolute; top: 7%; left: 12px; right: 12px; z-index: 4; text-align: center; opacity: 0; animation: jp-sub 0.8s 1.7s forwards; }
.xq-title b { display: block; font-family: var(--font-display); font-weight: 800; letter-spacing: 0.22em; text-indent: 0.22em; font-size: clamp(17px, 4.6vw, 34px); white-space: nowrap; background: linear-gradient(180deg, #fff6c8, #ffd23f 55%, #a86f08); -webkit-background-clip: text; background-clip: text; color: transparent; }
.xq-title span { display: block; margin-top: 4px; font-size: clamp(10px, 2.4vw, 14px); letter-spacing: 0.14em; text-indent: 0.14em; text-transform: uppercase; color: #b8c8e8; }
.xq-podium { position: absolute; top: 24%; left: 0; right: 0; z-index: 5; display: flex; justify-content: center; align-items: flex-end; gap: clamp(10px, 3.4vw, 26px); pointer-events: auto; perspective: 900px; }
.xq-hero { position: relative; width: clamp(84px, 22vmin, 136px); display: grid; justify-items: center; gap: 0; opacity: 0; animation: xq-hero-in 0.8s var(--t) cubic-bezier(.2,.9,.3,1.2) forwards; }
.xq-hero.c { width: clamp(98px, 26vmin, 160px); }
@keyframes xq-hero-in { from { opacity: 0; transform: translateY(40px) scale(0.9); } to { opacity: 1; transform: none; } }
.xq-flip { position: relative; width: 100%; aspect-ratio: 3 / 4; cursor: pointer; transform-style: preserve-3d; transition: transform 0.6s cubic-bezier(.2,.9,.3,1); }
.xq-hero.flipped .xq-flip { transform: rotateY(180deg); }
.xq-flip > div { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.xq-flip .xq-back { transform: rotateY(180deg); border-radius: 10px; border: 2px solid #ffd23f; background: radial-gradient(circle at 50% 30%, #1a2a50, #05070d); display: grid; align-content: center; justify-items: center; gap: 4px; padding: 8px; text-align: center; }
.xq-back b { font-family: var(--font-display); font-size: clamp(9px, 2vw, 12px); letter-spacing: 0.06em; text-transform: uppercase; color: #fff; }
.xq-back em { font-style: normal; font-family: var(--font-display); font-size: clamp(16px, 4vw, 24px); color: #ffd23f; }
.xq-back span { font-size: clamp(7.5px, 1.7vw, 10px); line-height: 1.3; color: #b8c8e8; letter-spacing: 0.1em; text-transform: uppercase; }
.xq-tiltwrap { width: 100%; transition: transform 0.15s; transform: rotateX(var(--ry, 0deg)) rotateY(var(--rx, 0deg)); transform-style: preserve-3d; }
.xq-step { width: 112%; margin-top: 10px; padding: 6px 0 calc(var(--h) * 1px); border-radius: 6px 6px 0 0; text-align: center; font-family: var(--font-display); font-weight: 800; letter-spacing: 0.2em; font-size: clamp(11px, 2.6vw, 15px); background: linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02)); border: 1px solid var(--pc); border-bottom: 0; color: var(--pc); box-shadow: 0 -6px 20px color-mix(in srgb, var(--pc) 25%, transparent); }
.xq-hero.c .xq-tile { border-color: #ffd23f; box-shadow: 0 0 34px rgba(255, 210, 63, 0.55); }
.xq-hint { position: absolute; bottom: 15%; padding-left: 18%; left: 0; right: 0; z-index: 6; text-align: center; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: #b8c8e8; opacity: 0; animation: jp-sub 0.6s 3.6s forwards; }
.xq-cer .xq-go.btn { position: absolute; bottom: 7%; left: 50%; z-index: 6; transform: translateX(-50%); opacity: 0; pointer-events: auto; animation: xq-go-in 0.6s 3.9s forwards; }
@keyframes xq-go-in { from { opacity: 0; transform: translate(-50%, 12px); } to { opacity: 1; transform: translate(-50%, 0); } }
.xq-chewie { position: absolute; left: 3%; bottom: 16%; z-index: 5; width: clamp(50px, 12vmin, 76px); opacity: 0; animation: jp-sub 0.6s 4.4s forwards; text-align: center; }
.xq-chewie small { display: block; margin-top: 3px; font-size: 9px; line-height: 1.2; color: #b8c8e8; font-style: italic; }
.xq-roar { position: absolute; left: 2%; bottom: calc(16% + clamp(70px, 17vmin, 104px)); z-index: 5; font-family: var(--font-display); font-weight: 800; color: #fff; font-size: clamp(12px, 2.6vw, 16px); opacity: 0; animation: xq-roar 1.4s 5s forwards; }
@keyframes xq-roar { 0% { opacity: 0; transform: scale(0.6); } 20% { opacity: 1; transform: scale(1.2) rotate(-6deg); } 100% { opacity: 1; transform: scale(1) rotate(-6deg); } }
.feat-cine.reveal .xq-doors, .feat-cine.reveal .xq-go, .feat-cine.reveal .xq-hint, .feat-cine.reveal .xq-podium, .feat-cine.reveal .xq-title, .feat-cine.reveal .xq-chewie, .feat-cine.reveal .xq-roar, .feat-cine.reveal .xq-floor2 { display: none; }
.xq-cer .fc-text .fs-kicker { color: #ffd23f; }
.xq-cer .fc-text b { text-shadow: 0 0 22px rgba(255, 210, 63, 0.7); }
.feat-cine.xq-m4 { background: radial-gradient(circle at 50% 42%, #0e2a5a, #030814 70%); }
.feat-cine.xq-m5 { background: radial-gradient(circle at 50% 42%, #4a0a12, #0a0204 70%); }
.feat-cine.xq-sv { background: radial-gradient(circle at 50% 45%, #2a0a0e, #050103 70%); }
.xq-blade { position: absolute; top: 40%; left: calc(6% + 46px); right: 6%; height: 8px; border-radius: 4px; transform-origin: left center; transform: scaleX(0); animation: xq-ignite 0.9s 0.5s cubic-bezier(.2,.9,.3,1) forwards, xq-hum 0.12s 1.4s steps(2) infinite alternate; }
.xq-m4 .xq-blade { background: #eaf6ff; box-shadow: 0 0 12px #4aa8ff, 0 0 34px #4aa8ff, 0 0 70px #4aa8ff; }
.xq-m5 .xq-blade { background: #fff0f0; box-shadow: 0 0 12px #ff2a3a, 0 0 34px #ff2a3a, 0 0 70px #ff2a3a; }
.xq-hilt { position: absolute; top: calc(40% - 5px); left: 6%; width: 46px; height: 18px; border-radius: 4px; background: linear-gradient(180deg, #d8dde3, #6a717b); }
@keyframes xq-ignite { to { transform: scaleX(1); } }
@keyframes xq-hum { to { opacity: 0.86; } }
.xq-sym { position: absolute; top: 14%; left: 50%; width: clamp(80px, 22vmin, 130px); margin-left: calc(clamp(80px, 22vmin, 130px) / -2); opacity: 0; animation: jp-sub 0.8s 1.2s forwards; }
.xq-sym svg { width: 100%; height: auto; }
.xq-m4 .xq-sym { color: #9fd4ff; filter: drop-shadow(0 0 18px #4aa8ff); }
.xq-m5 .xq-sym { color: #ff8a8a; filter: drop-shadow(0 0 18px #ff2a3a); }
.xq-bolt { position: absolute; inset: 0; opacity: 0; pointer-events: none; animation: xq-bolt 2.2s var(--d) steps(1) infinite; }
.xq-bolt svg { width: 100%; height: 100%; }
@keyframes xq-bolt { 0%, 8%, 100% { opacity: 0; } 2%, 6% { opacity: 1; } }
.xq-ekg { position: absolute; top: 34%; left: 0; right: 0; height: 30%; }
.xq-ekg svg { width: 100%; height: 100%; }
.xq-ekg path { stroke-dasharray: 1600; stroke-dashoffset: 1600; animation: xq-draw 3.2s 0.3s linear forwards; }
@keyframes xq-draw { to { stroke-dashoffset: 0; } }
.xq-pulse { position: absolute; inset: 0; background: radial-gradient(circle, transparent 40%, rgba(255, 30, 50, 0.35)); opacity: 0; animation: xq-pulse 0.9s 3.4s ease-out 3; }
@keyframes xq-pulse { 0% { opacity: 0.9; } 100% { opacity: 0; } }
.xq-m4 .fc-text .fs-kicker { color: #9fd4ff; }
.xq-m4 .fc-text b { text-shadow: 0 0 22px #4aa8ff; }
.xq-m5 .fc-text .fs-kicker { color: #ff8a8a; }
.xq-m5 .fc-text b { text-shadow: 0 0 22px #ff2a3a; }
.xq-sv .fc-text .fs-kicker { color: #ff9aa6; }
.xq-sv .fc-text b { text-shadow: 0 0 22px #ff3a4a; }
.xq-tile { position: relative; aspect-ratio: 3 / 4; border-radius: 10px; overflow: hidden; border: 2px solid #c8a060; background: #0a0806; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6); }
.xq-tile.gold { border-color: #ffd23f; box-shadow: 0 0 30px rgba(255, 210, 63, 0.6); }
.xq-tile .portrait { width: 100%; height: 100%; }
.xq-tile b { position: absolute; left: 0; right: 0; bottom: 0; padding: 4px 4px 5px; font-family: var(--font-display); font-size: clamp(8px, 1.8vw, 11px); letter-spacing: 0.06em; text-transform: uppercase; text-align: center; color: #fff; background: linear-gradient(transparent, rgba(0, 0, 0, 0.85)); }
`;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

// ---------- cards ----------
const dmg = (mult, hits) => ({ type: 'damage', mult, hits: hits || 1 });
const heal = (pct) => ({ type: 'heal', pct });
const buff = (status, turns) => ({ type: 'status', status, turns, chance: 1 });
const debuff = (status, turns, chance) => ({ type: 'status', status, turns, chance: chance == null ? 1 : chance });
const tm = (amount) => ({ type: 'tm', amount });
const ult = (name, target, effects, desc, quote) => ({ name, cd: 0, target, effects, desc, quote, ultimate: true });
const revive = (pct) => ({ type: 'revive', pct });
const cleanse = () => ({ type: 'cleanse' });
const dispel = () => ({ type: 'dispel' });

const CARDS = [
  {
    id: 'jar_jar', name: 'Jar Jar Binks', kind: 'character', faction: 'light', rarity: 'secret', role: 'support', exclusive: true, accent: '#d9925a', spd: 148,
    traits: ['scoundrel'], home: 'endor', sig: { move: 'whirl', impact: 'stamp', color: '#ffb347' }, anim: 'rally',
    bio: 'A clumsy Gungan exile from Naboo whose accidents somehow keep winning battles.',
    abilities: [
      { name: 'Booma Toss', cd: 0, target: 'enemy', effects: [dmg(0.9), debuff('stun', 1, 0.25)], desc: 'Lob an energy ball at one enemy with a 25% chance to Stun.' },
      { name: 'Bombad Luck', cd: 3, target: 'allAllies', effects: [buff('defUp', 2), tm(25)], desc: 'Somehow it works out: all allies gain Defense Up and 25% Turn Meter.' },
    ],
    ultimate: ult('Meesa Sorry!', 'allEnemies', [dmg(1.3), debuff('stun', 1, 0.6), debuff('offDown', 2)], 'A catastrophic trip that somehow flattens every enemy: heavy damage, 60% Stun chance and Offense Down.', 'Exsqueeze me!'),
  },
  {
    id: 'falcon_kessel', name: 'Millennium Falcon · Kessel Run', kind: 'ship', faction: 'light', rarity: 'secret', role: 'attacker', exclusive: true, shape: 'falcon_kessel', spd: 172,
    traits: ['gunship', 'scoundrel', 'rebel'], home: 'tatooine', sig: { move: 'flyby', prop: 'ship', impact: 'shatter', color: '#7cd0ff', roll: true, n: 3 }, anim: 'strafe',
    bio: 'The Falcon as she was on her legendary run through the Maw: stripped down, overcharged and faster than anything in the galaxy.',
    abilities: [
      { name: 'Overcharged Quads', cd: 0, target: 'enemy', effects: [dmg(1.3, 2)], desc: 'Hit one enemy twice.' },
      { name: 'Maw Shortcut', cd: 3, target: 'allAllies', effects: [heal(0.15), buff('offUp', 2), tm(35)], desc: 'All allies heal 15%, gain Offense Up and 35% Turn Meter.' },
      { name: 'Smuggler\'s Gambit', cd: 3, target: 'enemy', effects: [dmg(2.8), debuff('stun', 1, 0.6)], desc: 'Deal massive damage with a 60% chance to Stun.' },
    ],
    ultimate: ult('Twelve Parsecs', 'allEnemies', [dmg(2.2), debuff('stun', 1, 0.5), { ...tm(50), on: 'allies' }], 'Punch through the Maw: heavy damage to every enemy with a 50% Stun chance; all allies gain 50% Turn Meter.', 'It\'s the ship that made the Kessel Run in less than twelve parsecs.'),
  },
  {
    id: 'holo_gatekeeper', name: 'The Gatekeeper', kind: 'character', faction: 'light', rarity: 'secret', role: 'support', exclusive: true, accent: '#7cd0ff', spd: 152,
    traits: ['jedi', 'leader'], home: 'coruscant', sig: { move: 'shockwave', prop: 'force', impact: 'freeze', color: '#7cd0ff' }, anim: 'shield',
    bio: 'The guardian hologram of an ancient Jedi holocron. It opens the archive only to seekers who prove themselves worthy.',
    abilities: [
      { name: 'Archive Beam', cd: 0, target: 'enemy', effects: [dmg(1.0), dispel()], desc: 'Damage one enemy and strip its buffs.' },
      { name: 'Lore of the Ancients', cd: 3, target: 'allAllies', effects: [heal(0.2), cleanse(), buff('defUp', 2)], desc: 'All allies heal 20%, are cleansed and gain Defense Up.' },
    ],
    ultimate: ult('The Archive Opens', 'allAllies', [revive(0.35), cleanse(), buff('offUp', 2), buff('defUp', 2), tm(30)], 'The holocron unfolds: revive a fallen ally at 35% HP; all allies are cleansed, gain Offense Up, Defense Up and 30% Turn Meter.', 'Knowledge is the truest weapon, seeker.'),
  },
];
for (const c of CARDS) {
  if (D.UNIT_MAP[c.id]) continue;
  D.UNITS.push(c);
  D.UNIT_MAP[c.id] = c;
  if (D.BIOS) D.BIOS[c.id] = c.bio;
  if (D.ULT_ANIM) D.ULT_ANIM[c.id] = c.anim;
}

root.Art.addArt('char', 'jar_jar', () => {
  const SK = '#d9925a';
  return SCENES.endor()
    + shoulders('#7a5a3a', { top: 76 }) + P('M38 78 L50 92 L62 78 L58 76 L50 84 L42 76Z', '#c8b48a')
    + P('M37 36 C25 46 23 68 29 84 C33 86 36 80 36 70 C36 57 39 47 43 40Z', '#c07a45') + P('M63 36 C75 46 77 68 71 84 C67 86 64 80 64 70 C64 57 61 47 57 40Z', '#c07a45')
    + R(45, 62, 10, 14, SK)
    + E(50, 42, 13.5, 15, SK) + shade('M50 27 C42 27 36.5 34 36.5 42 C36.5 51 42 57 50 57Z', 0.1)
    + C(43.5, 29, 5.6, SK) + C(56.5, 29, 5.6, SK) + C(43.5, 28.4, 3.8, '#f4eed8') + C(56.5, 28.4, 3.8, '#f4eed8')
    + C(44.2, 28.8, 1.9, '#d8a020') + C(55.8, 28.8, 1.9, '#d8a020') + C(44.2, 28.8, 1, '#120c06') + C(55.8, 28.8, 1, '#120c06')
    + P('M38.2 27 C40 23.4 47 23.4 48.8 27 C46 25.8 41 25.8 38.2 27Z', '#b06a38') + P('M61.8 27 C60 23.4 53 23.4 51.2 27 C54 25.8 59 25.8 61.8 27Z', '#b06a38')
    + P('M40 47 C40 63 45 70 50 70 C55 70 60 63 60 47 C56 50 44 50 40 47Z', '#e8b07a') + shade('M50 49 L50 70 C55 70 60 63 60 47 C56 50 52 49.6 50 49Z', 0.08)
    + C(47.2, 52.5, 0.9, '#7a3a1a') + C(52.8, 52.5, 0.9, '#7a3a1a')
    // open bill and the long tongue flopping out over the chin
    + P('M42 60.5 Q50 69 58 60.5 Q50 64.5 42 60.5Z', '#3a1408')
    + P('M48.4 63.6 C46.5 70 44.5 76 46.5 82 C47.8 85.5 51.8 85 52.3 81.4 C53 76.6 52.6 70.6 52.2 64Z', '#e8607a', 'stroke="#a8304a" stroke-width=".6"')
    + P('M50.3 65.5 C49.6 71 49.2 76 49.9 81', 'none', 'stroke="#b03a52" stroke-width=".7"')
    + E(49.6, 79.6, 1.4, 0.8, '#ff9aaa', 'opacity=".7"');
});
// The Gatekeeper: a hooded hologram elder inside a holocron's frame.
root.Art.addArt('char', 'holo_gatekeeper', () => {
  const H1 = '#7cd0ff';
  const scan = Array.from({ length: 24 }, (_, i) => L(0, i * 4.2 + 1, 100, i * 4.2 + 1, '#9fe0ff', 0.35, 'opacity=".25"')).join('');
  return R(0, 0, 100, 100, '#030812')
    + C(50, 46, 40, '#0a2a4a', 'opacity=".7"') + C(50, 46, 26, '#1a4a7a', 'opacity=".5"')
    // holocron cube frame behind the figure
    + P('M50 8 L84 26 L84 66 L50 84 L16 66 L16 26Z', 'none', `stroke="${H1}" stroke-width="1" opacity=".55"`) + P('M50 8 L50 48 M16 26 L50 48 L84 26', 'none', `stroke="${H1}" stroke-width=".8" opacity=".4"`)
    // robe and hood
    + P('M24 100 C26 78 36 64 50 62 C64 64 74 78 76 100Z', H1, 'opacity=".5"') + P('M50 62 L44 100 M50 62 L56 100', 'none', 'stroke="#d8f2ff" stroke-width=".8" opacity=".6"')
    + P('M34 50 C33 30 41 21 50 21 C59 21 67 30 66 50 C62 60 38 60 34 50Z', '#4aa8ff', 'opacity=".55"')
    + E(50, 45, 10.5, 12.5, '#bfe8ff', 'opacity=".65"') + P('M40 56 C44 66 56 66 60 56 C56 60 44 60 40 56Z', '#e8f8ff', 'opacity=".7"')
    + P('M43 42 L47.5 42.6 M52.5 42.6 L57 42', 'none', 'stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"')
    + P('M46 50 Q50 52 54 50', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".8"')
    + P('M34 50 C33 30 41 21 50 21 C59 21 67 30 66 50', 'none', 'stroke="#e8f8ff" stroke-width="1" opacity=".8"')
    // floating holocron in his hands
    + P('M50 72 L58 76.5 L58 85.5 L50 90 L42 85.5 L42 76.5Z', '#bfe8ff', 'opacity=".85"') + P('M50 72 L50 81 M42 76.5 L50 81 L58 76.5', 'none', 'stroke="#2a6aa8" stroke-width=".8"')
    + C(50, 81, 12, H1, 'opacity=".18"') + scan;
});

root.Art.addArt('ship', 'falcon_kessel', () => [[8, 20, 30], [4, 46, 26], [10, 70, 34], [70, 14, 26], [72, 84, 24], [6, 88, 20]].map(([x, y, w]) => L(x, y, x + w, y, '#9fdcff', 1, 'opacity=".55"')).join('')
  + root.Ships3.falcon({ trim: '#ffd23f', engine: '#ffffff' }));

// ---------- feats ----------
const FEATS = {
  dad: { id: 'xq_dad', secret: true, tier: 5, icon: 'sith', name: 'Bad Father\'s Day', desc: 'Pulled Darth Vader and Luke Skywalker from the same crate', have: 1, need: 1 },
  jj: { id: 'xq_jj', secret: true, tier: 5, icon: 'spark', name: 'Meesa Sorry', desc: 'Something went very, very wrong in a crate', have: 1, need: 1 },
  kr: { id: 'xq_kr', secret: true, tier: 6, icon: 'xwing', name: 'Less Than Twelve Parsecs', desc: 'Cleared 12 tower floors in a row in under 12 minutes', have: 1, need: 1 },
};
H.feats.push((s) => {
  const z = s.z || {};
  const out = [
    { id: 'xq_sv', tier: 3, icon: 'bacta', name: 'Survivor', desc: 'Win a battle with a unit on its last 1% of health', have: z.b ? 1 : 0, need: 1 },
    { id: 'xq_m4', tier: 4, icon: 'jedi', name: 'May the 4th Be With You', desc: 'Claim the May the 4th gift', have: z.m4 ? 1 : 0, need: 1 },
    { id: 'xq_m5', tier: 4, icon: 'sith', name: 'Revenge of the Fifth', desc: 'Win a battle on May the 5th', have: z.m5 ? 1 : 0, need: 1 },
  ];
  if (z.f) out.push(FEATS.dad);
  if (z.j) out.push(jjFeat(false));
  if (z.jh && root.JarJar27 && root.JarJar27.feat) out.push(jjFeat(true));
  if (z.k) out.push(FEATS.kr);
  return out;
});

// ---------- crests ----------
let seq = 0;
const anim = {
  spin: (dur, rev) => (motion() ? `<animateTransform attributeName="transform" type="rotate" from="${rev ? 360 : 0} 0 0" to="${rev ? 0 : 360} 0 0" dur="${dur}s" repeatCount="indefinite"/>` : ''),
  fade: (v, dur, begin = 0) => (motion() ? `<animate attributeName="opacity" values="${v}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` : ''),
  rock: (deg, dur) => (motion() ? `<animateTransform attributeName="transform" type="rotate" values="${-deg};${deg};${-deg}" dur="${dur}s" repeatCount="indefinite"/>` : ''),
  dash: (len, dur, begin) => (motion() ? `<animate attributeName="stroke-dashoffset" from="${len}" to="0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` : ''),
};
const frame = (u, inner, word, opts = {}) => `<svg class="mc" viewBox="-100 -100 200 200" aria-hidden="true">
  <defs>
    <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".7" stop-color="#a86f08"/><stop offset="1" stop-color="#ffe98a"/></linearGradient>
    <radialGradient id="${u}h"><stop offset="0" stop-color="${opts.glow || '#ffd23f'}" stop-opacity=".6"/><stop offset="1" stop-color="${opts.glow || '#ffd23f'}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}c"><stop offset="0" stop-color="${opts.core || '#1a2030'}"/><stop offset="1" stop-color="#05070d"/></radialGradient>
    <filter id="${u}f" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="${u}bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
    <clipPath id="${u}k"><circle r="70"/></clipPath>
  </defs>
  <circle r="99" fill="url(#${u}h)">${anim.fade('1;.5;1', 2.8)}</circle>
  ${opts.back || ''}
  <circle r="76" fill="url(#${u}c)" stroke="url(#${u}g)" stroke-width="6"/>
  <circle r="69" fill="none" stroke="url(#${u}g)" stroke-width="1.2" opacity=".7"/>
  <g clip-path="url(#${u}k)">${inner}</g>
  <path d="M-50,77 H-72 L-63,86 L-72,95 H-50Z M50,77 H72 L63,86 L72,95 H50Z" fill="${opts.tail || '#7a5200'}" stroke="#2a1a00" stroke-width="1"/>
  <rect x="-58" y="72" width="116" height="20" rx="2" fill="url(#${u}g)" stroke="#2a1a00" stroke-width="1.2"/>
  <text y="86.5" text-anchor="middle" font-size="10.5" font-weight="800" letter-spacing="3" fill="#2a1a00" font-family="inherit">${word}</text>
</svg>`;

const crestDad = () => {
  const u = `xd${++seq}`;
  const saber = (x1, x2, color) => `<line x1="${x1}" y1="58" x2="${x2}" y2="-58" stroke="${color}" stroke-width="11" opacity=".75" filter="url(#${u}bl)"/><line x1="${x1}" y1="58" x2="${x2}" y2="-58" stroke="#fff" stroke-width="4.5">${anim.fade('1;.82;1', 0.15)}</line>`;
  const inner = `<rect x="-80" y="-80" width="80" height="160" fill="#3a0a10"/><rect x="0" y="-80" width="80" height="160" fill="#0a2a14"/>
    <g stroke-linecap="round">${saber(-44, 44, '#ff2a3a')}${saber(44, -44, '#46c46a')}</g>
    <g transform="translate(-30,8)"><path d="M-16,-6 C-16,-22 16,-22 16,-6 L18,14 L8,10 L0,18 L-8,10 L-18,14Z" fill="#0a0a0c" stroke="#ff4a5a" stroke-width="1.2"/><path d="M-9,-2 L-3,-2 L-4,3 L-9,3Z M9,-2 L3,-2 L4,3 L9,3Z" fill="#ff4a5a"/></g>
    <g transform="translate(30,8)"><circle r="14" fill="#e8b896"/><path d="M-14,-4 C-14,-18 14,-18 14,-4 C10,-12 -10,-12 -14,-4Z" fill="#c89a4a"/><circle cx="-5" cy="0" r="1.6" fill="#2a3a6a"/><circle cx="5" cy="0" r="1.6" fill="#2a3a6a"/><ellipse cx="0" cy="8" rx="4" ry="5" fill="#3a1010"/></g>`;
  return frame(u, inner, 'NOOOOO!', { glow: '#ff6a6a', tail: '#5a0a10' });
};
const crestJJ = () => {
  const u = `xj${++seq}`;
  const stars = [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a}) translate(0,-46)"><path d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6Z" fill="#ffd23f" filter="url(#${u}f)"/></g>`).join('');
  const head = `<g>${anim.rock(10, 2.2)}
    <path d="M-12,-8 C-26,0 -28,24 -22,38 C-18,40 -16,34 -16,26 C-16,14 -12,4 -8,-2Z" fill="#c07a45"/><path d="M12,-8 C26,0 28,24 22,38 C18,40 16,34 16,26 C16,14 12,4 8,-2Z" fill="#c07a45"/>
    <ellipse cx="0" cy="-2" rx="14" ry="16" fill="#d9925a"/>
    <circle cx="-7" cy="-16" r="6" fill="#d9925a"/><circle cx="7" cy="-16" r="6" fill="#d9925a"/><circle cx="-7" cy="-16.6" r="4" fill="#f4eed8"/><circle cx="7" cy="-16.6" r="4" fill="#f4eed8"/>
    <circle cx="-5.8" cy="-15" r="1.5" fill="#120c06"/><circle cx="8.2" cy="-18" r="1.5" fill="#120c06"/>
    <path d="M-10,4 C-10,20 -5,26 0,26 C5,26 10,20 10,4 C6,7 -6,7 -10,4Z" fill="#e8b07a"/><path d="M-6,18 Q0,23 6,18 Q0,21 -6,18Z" fill="#5a2210"/><path d="M2,20 C3,24 6,24 6,21Z" fill="#e86a7a"/></g>`;
  return frame(u, `<g>${anim.spin(4)}${stars}</g>${head}`, 'MEESA SORRY', { glow: '#ffb347', core: '#2a1a08', tail: '#7a3a00' });
};
const crestKR = () => {
  const u = `xk${++seq}`;
  const streaks = Array.from({ length: 18 }, (_, k) => { const a = (k / 18) * Math.PI * 2; return `<line stroke-dasharray="12 70" x1="${(Math.cos(a) * 16).toFixed(1)}" y1="${(Math.sin(a) * 16).toFixed(1)}" x2="${(Math.cos(a) * 72).toFixed(1)}" y2="${(Math.sin(a) * 72).toFixed(1)}" stroke="#bfe8ff" stroke-width="1.6" stroke-linecap="round" opacity=".8">${anim.dash(82, 0.7, -k * 0.04)}</line>`; }).join('');
  // twelve parsec markers that light up one after another
  const ticks = Array.from({ length: 12 }, (_, k) => { const a = ((k * 30 - 90) * Math.PI) / 180; return `<circle cx="${(Math.cos(a) * 62).toFixed(1)}" cy="${(Math.sin(a) * 62).toFixed(1)}" r="2.6" fill="#ffd23f" filter="url(#${u}f)" opacity=".25">${motion() ? `<animate attributeName="opacity" values=".25;1;1;.25" keyTimes="0;.08;.9;1" dur="3.6s" begin="${(k * 0.25).toFixed(2)}s" repeatCount="indefinite"/>` : ''}</circle>`; }).join('');
  const bank = motion() ? '<animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="3s" repeatCount="indefinite" additive="sum"/>' : '';
  const ship = `<g><g transform="translate(0,2)">${bank}<g transform="scale(.9) translate(-50,-56)">${SHIPS.falcon()}</g></g></g>`;
  const engines = `<path d="M-30,24 A31,31 0 0 0 30,24" stroke="#ffffff" stroke-width="3" fill="none" filter="url(#${u}f)">${anim.fade('1;.45;1', 0.6)}</path>`;
  const back = `<g fill="#7cd0ff" opacity=".28">${anim.spin(30)}${Array.from({ length: 20 }, (_, k) => `<polygon points="0,${k % 2 ? -86 : -100} 4,0 -4,0" transform="rotate(${k * 18})"/>`).join('')}</g>
    <circle r="84" fill="none" stroke="#7cd0ff" stroke-width="1.5" stroke-dasharray="2 8" opacity=".8">${anim.spin(12, true)}</circle>`;
  return frame(u, `${streaks}${ticks}${engines}${ship}`, 'KESSEL RUN', { glow: '#7cd0ff', core: '#0a1a30', tail: '#123a6a', back });
};
const glyph = (name, size, color) => {
  const inner = root.Icons.svg(name).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<g transform="translate(${-size / 2},${-size / 2}) scale(${size / 24})" fill="${color}" color="${color}">${inner}</g>`;
};
const crestSide = (side) => {
  const jedi = side === 'jedi';
  const u = `xs${++seq}`;
  const c = jedi ? '#4aa8ff' : '#ff2a3a';
  const blade = `<line x1="-62" y1="40" x2="62" y2="-40" stroke="${c}" stroke-width="10" opacity=".7" filter="url(#${u}bl)"/><line x1="-62" y1="40" x2="62" y2="-40" stroke="#fff" stroke-width="4">${anim.fade('1;.8;1', 0.14)}</line>`;
  const stars = Array.from({ length: 8 }, (_, k) => `<g transform="rotate(${k * 45}) translate(0,-54)"><circle r="2.2" fill="#fff" filter="url(#${u}f)">${anim.fade('1;.2;1', 1.6, -k * 0.2)}</circle></g>`).join('');
  const bolts = jedi ? '' : [[-60, -30, -20, -10, -36, 10, 4, 30], [60, -36, 22, -14, 40, 6, -2, 34]].map((pts, k) => `<polyline points="${pts.join(',').replace(/(-?\d+),(-?\d+),?/g, '$1,$2 ')}" fill="none" stroke="#ffb0b8" stroke-width="2.2" filter="url(#${u}f)" opacity="0">${anim.fade('0;1;0;0;0', 1.2, -k * 0.5)}</polyline>`).join('');
  const inner = `<g>${anim.spin(jedi ? 18 : 10, !jedi)}${stars}</g>${bolts}${blade}<g filter="url(#${u}f)">${glyph(jedi ? 'jedi' : 'sith', 64, jedi ? '#dff0ff' : '#ffd6da')}</g>`;
  return frame(u, inner, jedi ? 'MAY THE 4TH' : 'REVENGE', { glow: c, core: jedi ? '#0a1a3a' : '#2a0508', tail: jedi ? '#123a6a' : '#5a0a10',
    back: `<g fill="${c}" opacity=".3">${anim.spin(26)}${Array.from({ length: 20 }, (_, k) => `<polygon points="0,${k % 2 ? -86 : -100} 4,0 -4,0" transform="rotate(${k * 18})"/>`).join('')}</g>` });
};
const crestSV = () => {
  const u = `xv${++seq}`;
  const ekg = 'M-70,6 L-38,6 L-30,-4 L-24,6 L-14,6 L-8,-46 L0,40 L8,-14 L14,6 L30,6 L36,-2 L42,6 L70,6';
  const inner = `<path d="${ekg}" fill="none" stroke="#3a0a10" stroke-width="5"/>
    <path d="${ekg}" fill="none" stroke="#ff4a5a" stroke-width="3" stroke-linejoin="round" stroke-dasharray="70 300" filter="url(#${u}f)">${anim.dash(370, 1.8, 0)}</path>
    <g transform="translate(0,-36) scale(.9)">${glyph('bacta', 26, '#ff9aa6')}</g>`;
  return frame(u, inner, 'SURVIVOR', { glow: '#ff3a4a', core: '#1a0508', tail: '#5a0a10' });
};
Object.assign(H.crests, { xq_dad: crestDad, xq_jj: crestJJ, xq_kr: crestKR, xq_sv: crestSV, xq_sv_show: crestSV, xq_m4: () => crestSide('jedi'), xq_m5: () => crestSide('sith') });

// Portrait tile with a name plate (works whether or not the card is owned).
const tile = (def, cls = '') => `<div class="xq-tile ${cls}">${UI.portrait(def, { plate: false })}<b>${esc(def.name)}</b></div>`;

// ---------- scene runner ----------
function scene(x, cls, stage, ms, onDone, sounds, kicker, setup) {
  const node = el(`<div class="feat-cine ${cls}" role="dialog" aria-label="${esc(x.name)}">
    <div class="xq-stage">${stage}</div>
    <i class="fc-flash"></i>
    ${UI.featBadge(x, 'fc-badge')}
    ${Array.from({ length: 70 }, (_, k) => `<i class="fs-spark" style="--a:${(k * 137.5) % 360}deg;--d:${(k % 9) * 0.05}s;--r:${22 + (k % 6) * 7}vmin;--c:${k % 2 ? '#ffd23f' : '#ffffff'}"></i>`).join('')}
    <div class="fs-text fc-text"><span class="fs-kicker">${esc(kicker || 'Secret achievement')}</span><b>${esc(x.name)}</b><span>${esc(x.desc)}</span></div>
    <span class="pc-skip">Tap to skip</span>
  </div>`);
  document.body.appendChild(node);
  const S = root.Sound;
  const timers = [];
  const at = (t, fn) => timers.push(setTimeout(() => node.isConnected && fn(), t));
  if (S && sounds) sounds(S, at);
  node.classList.add('play');
  const manual = ms == null;
  return new Promise((resolve) => {
    let done = false;
    const reveal = (skip) => {
      if (node.classList.contains('reveal')) return;
      node.classList.add('reveal'); if (skip) node.classList.add('skip');
      node.querySelector('.pc-skip').textContent = 'Tap to close';
      if (S) { S.play('burst'); S.play('reveal_mythic'); }
    };
    if (setup) setup(node, () => reveal(false));
    node.addEventListener('click', (e) => {
      if (!node.classList.contains('reveal')) { if (manual) return; return reveal(true); }
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      node.classList.add('out');
      setTimeout(() => { node.remove(); Promise.resolve(onDone && onDone()).then(resolve); }, 450);
    });
    if (!manual) at(ms, () => reveal(false));
  });
}

const sceneDad = (x) => {
  const v = D.UNIT_MAP.vader; const l = D.UNIT_MAP.luke;
  const stage = `<div class="xq-fog"></div><div class="xq-flick"></div><div class="xq-bars"></div>
    <div class="xq-pair"><div class="xq-who v">${UI.portrait(v, { plate: false })}</div><div class="xq-who l">${UI.portrait(l, { plate: false })}</div></div><i class="xq-clash"></i>
    <p class="xq-line" style="top:52%;--t:1.2s;color:#ff8a8a">"Luke… I am your father."</p><div class="xq-no">NOOOOO!</div>`;
  return scene(x, 'xq-dad', stage, 5800, null, (S, at) => { S.play('ignite'); at(900, () => S.play('saber')); at(1200, () => S.play('ult')); at(2400, () => S.play('crit')); at(3300, () => S.play('glitch')); });
};
const sceneJJ = (x) => {
  const def = D.UNIT_MAP.jar_jar;
  const own = Player.unit('jar_jar') || { level: 1, stars: 1 };
  const st = D.unitStats(def, own.level, own.stars);
  const chips = [['HP', st.hp], ['ATK', st.atk], ['DEF', st.def], ['SPD', st.spd || def.spd]].map(([k, v], i) => `<span style="--t:${3.6 + i * 0.25}s"><em>${k}</em><b>${UI.fmt(v)}</b></span>`).join('');
  const stage = `<div class="xq-rays"></div><div class="xq-ban">SECRET CARD</div>
    <span class="xq-tag">1 IN 3,000</span><div class="xq-jjcard">${tile(def)}</div><div class="xq-bubble">Meesa sorry!</div>
    <div class="xq-stats">${chips}</div>`;
  return scene(x, 'xq-jj', stage, 6600, null, (S, at) => { S.play('reveal_legendary'); at(1000, () => S.play('whoosh')); at(1900, () => S.play('crack')); at(2300, () => S.play('hit')); at(3100, () => S.play('ko')); [0, 1, 2, 3].forEach((i) => at(3600 + i * 250, () => S.play('click'))); });
};
const sceneKR = (x, mins) => {
  const stage = `<div class="xq-warp">${Array.from({ length: 50 }, (_, k) => `<i style="--a:${(k * 137.5) % 360}deg;--d:${((k * 13) % 20) * -0.04}s"></i>`).join('')}</div>
    <div class="xq-time">${mins ? mins.toFixed(1) : '11.9'}<small style="font-size:.35em"> min</small></div>
    <p class="xq-line" style="top:66%;--t:1.6s">"It's the ship that made the Kessel Run…"</p><p class="xq-line" style="top:72%;--t:2.8s;color:#ffd23f">"…in less than twelve parsecs."</p>`;
  return scene(x, 'xq-kr', stage, 5200, null, (S, at) => { S.play('whoosh'); at(600, () => S.play('ult')); });
};
const top3 = () => Object.keys(Player.state.units).filter((id) => D.UNIT_MAP[id] && id !== 'chewbacca')
  .map((id) => ({ id, p: D.power(D.UNIT_MAP[id], Player.state.units[id].level, Player.state.units[id].stars) }))
  .sort((a, b) => b.p - a.p).slice(0, 3);
const sceneCer = (x) => {
  const best = top3();
  const PLACE = [['1ST', '#ffd23f', 46], ['2ND', '#dfe6ee', 26], ['3RD', '#d08a4a', 12]];
  const slots = best.length === 3 ? [1, 0, 2] : best.map((_, i) => i);
  const heroes = slots.map((rank, k) => {
    const b = best[rank]; if (!b) return '';
    const def = D.UNIT_MAP[b.id]; const u = Player.state.units[b.id];
    const [label, pc, h] = PLACE[rank];
    return `<div class="xq-hero ${rank === 0 ? 'c' : ''}" style="--t:${2 + k * 0.3}s" data-hero>
      <div class="xq-tiltwrap"><div class="xq-flip"><div>${tile(def)}</div><div class="xq-back"><span>${label} place</span><b>${esc(def.name)}</b><em>${UI.fmt(b.p)}</em><span>Power</span><span>Lv ${u.level} · ${u.stars}★</span></div></div></div>
      <div class="xq-step" style="--pc:${pc};--h:${h}">${label}</div></div>`;
  }).join('');
  const shafts = [[18, 14], [40, -6], [62, 8], [82, -14]].map(([l, r]) => `<i style="left:${l}%;--r:${r}deg"></i>`).join('');
  const dust = Array.from({ length: 40 }, (_, k) => `<i style="left:${(k * 37) % 100}%;--s:${6 + (k % 5)}s;--d:${-(k % 9) * 0.8}s;--x:${(k % 2 ? 1 : -1) * (10 + (k % 4) * 8)}px"></i>`).join('');
  const emblem = root.Icons.svg('starbird');
  const stage = `<div class="xq-window"></div><div class="xq-emblem">${emblem}</div>
    <span class="xq-pillar" style="left:22%"></span><span class="xq-pillar" style="right:22%"></span>
    <span class="xq-banner" style="left:4%"><i>${emblem}</i></span><span class="xq-banner" style="right:4%;animation-delay:-2.5s"><i>${emblem}</i></span>
    <div class="xq-shafts">${shafts}</div><div class="xq-dust">${dust}</div><div class="xq-floor2"><div class="xq-grid"></div></div>
    <div class="xq-title"><b>HEROES OF THE GALAXY</b><span>For valor in the liberation of every world</span></div>
    <div class="xq-podium">${heroes}</div>
    <p class="xq-hint">Tap a hero to see their record</p>
    <button class="btn btn-primary xq-go" type="button" data-xq-go>Continue</button>
    <div class="xq-chewie">${tile(D.UNIT_MAP.chewbacca)}<small>(no medal, as is tradition)</small></div><div class="xq-roar">RRAARGH!</div>
    <div class="xq-doors"><i></i><i></i></div>`;
  const hx = { ...x, name: 'Heroes of the Rebellion', desc: 'Every world liberated. The galaxy salutes you.' };
  const setup = (node, go) => {
    node.querySelector('.xq-stage').style.pointerEvents = 'auto';
    node.querySelectorAll('[data-hero]').forEach((h) => h.addEventListener('click', (e) => { e.stopPropagation(); h.classList.toggle('flipped'); if (root.Sound) root.Sound.play('whoosh'); }));
    node.querySelector('[data-xq-go]').addEventListener('click', (e) => { e.stopPropagation(); go(); });
    // Cards lean toward the pointer or finger.
    node.addEventListener('pointermove', (e) => {
      const rx = ((e.clientX / innerWidth) - 0.5) * 18; const ry = ((e.clientY / innerHeight) - 0.5) * -14;
      node.querySelectorAll('.xq-tiltwrap').forEach((w) => { w.style.setProperty('--rx', `${rx}deg`); w.style.setProperty('--ry', `${ry}deg`); });
    });
  };
  return scene(hx, 'xq-cer', stage, null, null, (S, at) => { S.play('whoosh'); at(500, () => S.play('ignite')); at(1800, () => S.play('victory')); at(2100, () => S.play('coins')); at(5000, () => S.play('crit')); }, 'Hero of the Galaxy', setup);
};
const sceneSide = (x, side) => {
  const jedi = side === 'jedi';
  const bolts = jedi ? '' : [0, 0.7, 1.4].map((d, k) => `<div class="xq-bolt" style="--d:${d}s"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${k % 2 ? '100,10 70,26 78,34 50,48 58,56 30,70' : '0,8 26,24 18,32 46,44 38,52 66,66'}" fill="none" stroke="#ffd6da" stroke-width=".8"/></svg></div>`).join('');
  const stage = `${bolts}<div class="xq-sym">${root.Icons.svg(jedi ? 'jedi' : 'sith')}</div><i class="xq-hilt"></i><i class="xq-blade"></i>
    <p class="xq-line" style="top:52%;--t:1.6s">${jedi ? 'May the 4th be with you…' : 'Revenge of the Fifth.'}</p>
    <p class="xq-line" style="top:59%;--t:2.8s;color:${jedi ? '#9fd4ff' : '#ff8a8a'}">${jedi ? '…always.' : 'The Sith will have their revenge.'}</p>`;
  return scene(x, jedi ? 'xq-m4' : 'xq-m5', stage, 4600, null, (S, at) => { S.play('ignite'); at(500, () => S.play('saber')); if (!jedi) { at(700, () => S.play('lightning')); at(2100, () => S.play('lightning')); } else at(1600, () => S.play('heal')); }, 'Legendary achievement');
};
const sceneSV = (x) => {
  const stage = `<div class="xq-pulse"></div><div class="xq-ekg"><svg viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0,50 L120,50 L130,40 L138,50 L250,50 L262,50 L268,10 L276,92 L284,36 L292,50 L400,50" fill="none" stroke="#ff4a5a" stroke-width="2.4" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px #ff3a4a)"/></svg></div>
    <p class="xq-line" style="top:68%;--t:2.2s;color:#ff9aa6">Flatlined…</p><p class="xq-line" style="top:75%;--t:3.4s">…still standing.</p>`;
  return scene(x, 'xq-sv', stage, 4800, null, (S, at) => { [0, 700].forEach((t) => at(t, () => S.play('click'))); at(1500, () => S.play('hit')); at(3300, () => S.play('heal')); at(3500, () => S.play('crit')); }, 'Achievement');
};

Object.assign(H.scenes, {
  xq_sv: (x) => sceneSV(x),
  xq_sv_show: (x) => sceneSV(x),
  xq_m4: (x) => sceneSide(x, 'jedi'),
  xq_m5: (x) => sceneSide(x, 'sith'),
  xq_dad: (x) => sceneDad(x),
  xq_jj: (x) => sceneJJ(x),
  xq_kr: (x) => sceneKR(x, Z().km),
  hero: (x) => sceneCer(x),
});

// ---------- queue: run moments once the screen is free ----------
const queue = [];
let running = false;
const busy = () => UI.App.battleActive || document.querySelector('.result-modal, .feat-show, .feat-cine, .walkout, .tut-intro, .tut-victory, .tut-welcome, .modal-backdrop');
function pump() {
  if (running || !queue.length) return;
  if (busy()) { setTimeout(pump, 500); return; }
  running = true;
  const job = queue.shift();
  Promise.resolve(job()).catch(() => {}).then(() => { running = false; setTimeout(pump, 400); });
}
const later = (job) => { queue.push(job); setTimeout(pump, 600); };

const allWorlds = () => D.PLANETS.every((p) => Player.planetComplete(p.id));
const ceremonyCheck = () => {
  if (!allWorlds() || Z().c || Player.tutorialPending()) return;
  Z().c = 1; Player.save();
  later(() => sceneCer({ id: 'hero', tier: 4, icon: 'starbird', name: 'Hero of the Galaxy', desc: 'Liberate every world', have: 1, need: 1 }));
};

// ---------- crates: the father moment and the 1-in-3000 trip ----------
let pair = null;
const openPack = Player.openPack.bind(Player);
Player.openPack = function (id, rng, opts) {
  const random = rng || Math.random;
  // 1 in 3,000: Jar Jar takes the place of one of the crate's own cards (never an extra one). The card he
  // replaces goes back to how it was.
  const jjHit = Player.__nx || Math.random() < 1 / 3000;
  // The Dark Trooper can turn up the same way, in one crate in 2,500. (Beating guild raids is still his other way in.)
  const DT = 'hn_dark_trooper'; const dtHit = !jjHit && !!(D.UNIT_MAP[DT] && D.UNIT_MAP[DT].crossover) && (Player.__nxd || Math.random() < 1 / 2500);
  const was = jjHit || dtHit ? JSON.parse(JSON.stringify(Player.state.units)) : null;
  const out = openPack(id, rng, opts);
  if (!out) return out;
  const ids = out.map((r) => r.id);
  pair = ids.includes('vader') && ids.includes('luke') && !Z().f ? { seen: 0 } : null;
  if ((jjHit || dtHit) && out.length) {
    Player.__nx = false; Player.__nxd = false;
    const RK = ['common', 'rare', 'epic', 'legendary', 'mythic', 'secret']; const rk = (r) => RK.indexOf((D.UNIT_MAP[r.id] || {}).rarity) + (r.holo ? 10 : 0);
    const low = Math.min(...out.map(rk)); const spots = out.map((r, i) => i).filter((i) => rk(out[i]) === low); const at = spots[Math.floor(random() * spots.length)]; const gone = out[at];
    const u = Player.state.units[gone.id]; if (u) { u.shards = Math.max(0, u.shards - (gone.shards || 0)); if (gone.isNew && !was[gone.id] && !out.some((r, i) => i !== at && r.id === gone.id)) delete Player.state.units[gone.id]; }
    if (gone.isNew) { const nx = out.find((r, i) => i > at && r.id === gone.id); if (nx) { nx.isNew = true; if (Player.state.units[gone.id]) Player.state.units[gone.id].shards = Math.max(0, Player.state.units[gone.id].shards - nx.shards); nx.shards = 0; } }
    if (gone.holo) Player.state.stats.holos -= 1;
    // He can be the first card you turn over, the last, or any in between; the others keep their order.
    out.splice(at, 1); out.splice(Math.floor(random() * (out.length + 1)), 0, jjHit ? { ...Player.grantCard('jar_jar', root.JJHolo()), jj: true } : { ...Player.grantCard(DT, false) });
    Player.save();
  }
  return out;
};
// Half of the time he turns up as a holo, so a holo Jar Jar is 1 in 6,000 (arrives with his rework).
root.JJHolo = () => { const on = !!(root.JarJar27 && root.JarJar27.pull) && (Player.__nxh != null ? !!Player.__nxh : Math.random() < 0.5); Player.__nxh = null; return on; };
// Two badges: one for pulling him, one for pulling him as a holo. A holo is still Jar Jar, so a first pull that's holo earns both.
const jjFeat = (holo) => (root.JarJar27 && root.JarJar27.feat ? root.JarJar27.feat(!!holo) : FEATS.jj);
const jjPull = (r) => { const show = []; if (r.holo && (!Z().jh || root.__tbBuild)) show.push(jjFeat(true)); if (!Z().j || (root.__tbBuild && !r.holo)) show.push(jjFeat(false)); Z().j = 1; if (r.holo) { Z().jh = 1; UI.markFeatSeen('xq_jjh'); } Player.save(); UI.markFeatSeen('xq_jj'); return root.JarJar27.pull(r, show); };
// From a bounty puck: the same surprise, when his card is turned over.
root.JJPuck = (r) => { if (root.JarJar27 && root.JarJar27.pull) return jjPull(r); Z().j = 1; Player.save(); UI.markFeatSeen('xq_jj'); return sceneJJ(FEATS.jj).then(() => UI.walkout(D.UNIT_MAP.jar_jar, 'secret', false, { exclusive: true, isNew: r.isNew, shards: r.shards, why: 'One pull in 3,000' })); };
H.reveal = (r, def) => {
  if (r.jj) {
    if (root.JarJar27 && root.JarJar27.pull) return jjPull(r);
    Z().j = 1; Player.save(); UI.markFeatSeen('xq_jj');
    return sceneJJ(FEATS.jj);
  }
  if (pair && (r.id === 'vader' || r.id === 'luke')) {
    pair.seen += 1;
    if (pair.seen === 2) {
      pair = null;
      Z().f = 1; Player.save(); UI.markFeatSeen('xq_dad');
      return sceneDad(FEATS.dad);
    }
  }
  return null;
};

// ---------- battles: tower streak, survivor, ceremony ----------
const start = root.BattleUI.start.bind(root.BattleUI);
root.BattleUI.start = function (params) {
  if (params && params.type === 'tower') { Z().ts = Date.now(); }
  return start(params);
};
H.battleEnd.push((battle, params, won) => {
  if (!params || params.type === 'tutorial' || params.type === 'preview') return;
  const z = Z();
  if (params.type === 'tower') {
    if (won) {
      z.kt.push(z.ts || Date.now());
      z.kt = z.kt.slice(-12);
      const span = Date.now() - z.kt[0];
      if (z.kt.length >= 12 && span < 12 * 60000) {
        // Every Kessel Run counts: the first one brings the Falcon itself, each one
        // after that pays shards, the only way to promote it (no Aurodium).
        const first = !z.k || !Player.owns('falcon_kessel');
        z.k = 1; z.km = span / 60000; z.kt = [];
        z.kn = (z.kn || 0) + 1;
        const g = Player.grantCard('falcon_kessel', false);
        if (first) {
          UI.markFeatSeen('xq_kr');
          later(() => sceneKR(FEATS.kr, z.km).then(() => UI.walkout(D.UNIT_MAP.falcon_kessel, 'secret', false, { exclusive: true, isNew: g.isNew, shards: g.shards })));
        } else {
          later(() => UI.toast(`Kessel Run complete in ${z.km.toFixed(1)} minutes! Millennium Falcon · Kessel Run +${g.shards} shards.`));
        }
      }
    } else z.kt = [];
  }
  if (won && !z.b && battle.side('player').some((u) => u.alive && u.hp <= Math.max(1, Math.floor(u.maxHp * 0.01)))) {
    z.b = 1;
    UI.markFeatSeen('xq_sv');
    later(() => sceneSV({ id: 'xq_sv_show', tier: 3, icon: 'bacta', name: 'Survivor', desc: 'Won on the last 1% of health. A free Sith Holocron is yours.', have: 1, need: 1 }).then(() => {
      const results = Player.openPack('strongbox', null, { free: true });
      UI.updateWallet();
      if (results) return UI.packReveal(results, 'strongbox');
      return null;
    }));
  }
  const ev = root.Events && root.Events.active();
  if (won && ev && ev.id === 'may5' && !z.m5) {
    z.m5 = 1;
    UI.markFeatSeen('xq_m5');
    later(() => sceneSide({ id: 'xq_m5', tier: 4, icon: 'sith', name: 'Revenge of the Fifth', desc: 'Won a battle on May the 5th', have: 1, need: 1 }, 'sith'));
  }
  Player.save();
  if (won) setTimeout(ceremonyCheck, 50);
});

// Claiming the May the 4th gift earns its badge.
if (root.Events) {
  const claim = root.Events.claimGift.bind(root.Events);
  root.Events.claimGift = function () {
    const e = this.active();
    const first = e && e.id === 'may4' && !Z().m4;
    claim();
    if (first) {
      Z().m4 = 1; Player.save(); UI.markFeatSeen('xq_m4');
      later(() => sceneSide({ id: 'xq_m4', tier: 4, icon: 'jedi', name: 'May the 4th Be With You', desc: 'Claimed the May the 4th gift', have: 1, need: 1 }, 'jedi'));
    }
  };
}

// Saves that already liberated everything get their ceremony once.
setTimeout(ceremonyCheck, 2500);

// ---------- the holocron puzzle ----------
// Ten fragments hide around the game; each shows one letter and its place.
// The word goes into Settings > Enter a code.
const WORD = 'GATEKEEPER';
const SPOTS = [
  { at: () => document.querySelector('#screen .hub .home-galaxy'), pos: 'left:10px;bottom:56px' },
  { at: () => UI.App.current === 'collection' && document.querySelector('#screen .view-head'), pos: 'right:4px;top:4px' },
  { at: () => document.querySelector('.daily-panel'), pos: 'right:10px;bottom:8px' },
  { at: () => document.querySelector('#screen .squad-layout'), pos: 'left:4px;top:4px' },
  { at: () => document.querySelector('.profile-modal'), pos: 'right:14px;bottom:14px' },
  { at: () => document.querySelector('.settings-modal'), pos: 'left:14px;bottom:14px' },
  { at: () => document.querySelector('.inspect-modal'), pos: 'left:10px;top:10px' },
  { at: () => document.querySelector('.result-modal'), pos: 'right:12px;top:12px' },
  { at: () => document.querySelector('.tower-panel'), pos: 'right:10px;bottom:10px' },
  { at: () => { const n = document.querySelector('.reveal-summary'); return n && !n.hidden && n; }, pos: 'right:0;bottom:-18px' },
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const found = () => { const z = Z(); z.hf = z.hf || []; return z.hf; };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.xq-frag { position: absolute; z-index: 30; width: 16px; height: 16px; padding: 0; border: 0; background: none; cursor: pointer; opacity: .32; animation: xq-frag 3.4s ease-in-out infinite; }
.xq-frag { will-change: opacity; }
.xq-frag svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 0 4px #7cd0ff); }
@keyframes xq-frag { 50% { opacity: .75; } }
.xq-fpop { position: fixed; inset: 0; z-index: 280; display: grid; place-items: center; align-content: center; gap: 8px; background: radial-gradient(circle at 50% 45%, #0a2040, #02040a 70%); text-align: center; animation: fade-in .3s; cursor: pointer; }
.xq-fpop.out { opacity: 0; transition: opacity .3s; }
.xq-fpop .xq-cube { width: 90px; height: 90px; animation: xq-unfold .9s cubic-bezier(.2,.9,.3,1.3) both; filter: drop-shadow(0 0 20px #4aa8ff); }
@keyframes xq-unfold { from { transform: scale(.2) rotate(-90deg); opacity: 0; } to { transform: none; opacity: 1; } }
.xq-fpop b { font-family: var(--font-display); font-size: clamp(60px, 20vmin, 120px); color: #e8f8ff; text-shadow: 0 0 30px #4aa8ff; line-height: 1; animation: jp-sub .6s .5s both; }
.xq-fpop span { letter-spacing: .3em; text-transform: uppercase; font-size: 12px; color: #9fd4ff; animation: jp-sub .6s .8s both; }
.xq-fpop em { font-style: normal; font-size: 12px; color: #6a8ab0; animation: jp-sub .6s 1.1s both; }
.feat-cine.xq-hp { background: radial-gradient(circle at 50% 42%, #0a2448, #02040a 72%); }
.xq-word { position: absolute; top: 18%; left: 0; right: 0; display: flex; justify-content: center; gap: clamp(2px, 1vw, 8px); }
.xq-word i { font-style: normal; font-family: var(--font-display); font-weight: 800; font-size: clamp(20px, 6vw, 40px); color: #e8f8ff; text-shadow: 0 0 18px #4aa8ff; opacity: 0; animation: xq-fly .7s calc(.4s + var(--k) * .14s) cubic-bezier(.2,.9,.3,1.2) forwards; }
@keyframes xq-fly { from { opacity: 0; transform: translate(var(--x), var(--y)) scale(2) rotate(var(--r)); } to { opacity: 1; transform: none; } }
.xq-holo { position: absolute; top: 34%; left: 50%; width: clamp(110px, 30vmin, 170px); margin-left: calc(clamp(110px, 30vmin, 170px) / -2); opacity: 0; animation: xq-holo 1s 2.3s ease forwards; }
@keyframes xq-holo { 0% { opacity: 0; transform: scaleY(.02); filter: brightness(3); } 40% { opacity: 1; transform: scaleY(1.05); } 100% { opacity: 1; transform: none; filter: none; } }
.xq-holo .xq-tile { border-color: #7cd0ff; box-shadow: 0 0 34px rgba(124, 208, 255, .6); }
.xq-beam { position: absolute; top: 34%; left: 50%; width: 46%; height: 50%; margin-left: -23%; background: linear-gradient(0deg, rgba(124, 208, 255, .35), transparent); clip-path: polygon(40% 100%, 60% 100%, 100% 0, 0 0); opacity: 0; animation: jp-sub .6s 2.1s forwards; }
.xq-hp .fc-text .fs-kicker { background: linear-gradient(90deg, #7cd0ff, #fff, #7cd0ff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.xq-hp .fc-text b { text-shadow: 0 0 22px #4aa8ff; }
` }));
const cubeShapes = (glow = '#7cd0ff') => `<path d="M20 3 L35 11.5 L35 28.5 L20 37 L5 28.5 L5 11.5Z" fill="#0a2a4a" stroke="${glow}" stroke-width="1.6"/><path d="M20 3 L20 20 M5 11.5 L20 20 L35 11.5 M20 20 L20 37" stroke="${glow}" stroke-width="1" opacity=".7"/><circle cx="20" cy="20" r="3.4" fill="#e8f8ff"/>`;
const cubeSvg = (glow) => `<svg viewBox="0 0 40 40" aria-hidden="true">${cubeShapes(glow)}</svg>`;

function collectFrag(i, from) {
  const f = found();
  if (f.includes(i)) return;
  f.push(i); Player.save();
  if (cineOn()) return cineHolo(i, from);
  if (root.Sound) { root.Sound.play('glitch'); setTimeout(() => root.Sound.play('reveal_rare'), 300); }
  const pop = el(`<div class="xq-fpop" role="dialog"><div class="xq-cube">${cubeSvg()}</div><b>${WORD[i]}</b><span>Holocron fragment · ${ROMAN[i]}</span><em>${f.length} of ${WORD.length} found</em></div>`);
  document.body.appendChild(pop);
  const close = () => { if (!pop.isConnected || pop.classList.contains('out')) return; pop.classList.add('out'); setTimeout(() => pop.remove(), 300); };
  pop.addEventListener('click', close);
  setTimeout(close, 4500);
}
function placeFrags() {
  const f = found();
  SPOTS.forEach((sp, i) => {
    if (f.includes(i)) return;
    const host = sp.at();
    if (!host || host.querySelector(`.xq-frag[data-f="${i}"]`)) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const b = el(`<button class="xq-frag" type="button" data-f="${i}" aria-label="?" style="${sp.pos}">${cubeSvg()}</button>`);
    b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); const r = b.getBoundingClientRect(); b.remove(); collectFrag(i, r); });
    host.appendChild(b);
  });
}
let fragTick = null;
new MutationObserver(() => { if (fragTick) return; fragTick = setTimeout(() => { fragTick = null; placeFrags(); }, root.Perf && root.Perf.saver && root.Perf.saver() ? 3000 : 250); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

FEATS.hp = { id: 'xq_hp', secret: true, tier: 6, icon: 'holocron', name: 'Holocron Puzzler', desc: 'Found the hidden fragments and opened the Gatekeeper\'s holocron', have: 1, need: 1 };
H.feats.push((s) => ((s.z || {}).hp ? [FEATS.hp] : []));

const crestHP = () => {
  const u = `xh${++seq}`;
  const letters = WORD.split('').map((ch, k) => `<g transform="rotate(${k * 36}) translate(0,-58)"><text text-anchor="middle" y="4" font-size="11" font-weight="800" fill="#e8f8ff" font-family="inherit" filter="url(#${u}f)">${ch}</text></g>`).join('');
  const cube = `<g transform="scale(2.1) translate(-20,-20)" filter="url(#${u}f)">${cubeShapes('#bfe8ff')}</g>`;
  const inner = `<g>${anim.spin(20, true)}${letters}</g><circle r="22" fill="#7cd0ff" opacity=".15">${anim.fade('1;.3;1', 2)}</circle>${cube}
    <g stroke="#9fe0ff" stroke-width="1" opacity=".5">${Array.from({ length: 6 }, (_, k) => `<line x1="0" y1="0" x2="0" y2="-70" transform="rotate(${k * 60})">${anim.fade('.1;.8;.1', 2.4, -k * 0.4)}</line>`).join('')}</g>`;
  return frame(u, inner, 'HOLOCRON', { glow: '#7cd0ff', core: '#0a1a30', tail: '#123a6a',
    back: `<g fill="#7cd0ff" opacity=".3">${anim.spin(30)}${Array.from({ length: 20 }, (_, k) => `<polygon points="0,${k % 2 ? -86 : -100} 4,0 -4,0" transform="rotate(${k * 18})"/>`).join('')}</g>` });
};
H.crests.xq_hp = crestHP;

const sceneHP = (x, onDone) => {
  const word = WORD.split('').map((ch, k) => `<i style="--k:${k};--x:${(k % 2 ? 1 : -1) * (40 + k * 12)}vw;--y:${(k % 3 - 1) * 30}vh;--r:${(k % 2 ? 1 : -1) * 180}deg">${ch}</i>`).join('');
  const stage = `<div class="xq-word">${word}</div><div class="xq-beam"></div><div class="xq-holo">${tile(D.UNIT_MAP.holo_gatekeeper)}</div>
    <p class="xq-line" style="top:72%;--t:3.2s;color:#9fd4ff">"Seeker… you have found every piece."</p><p class="xq-line" style="top:78%;--t:4.4s">"The archive is yours."</p>`;
  return scene(x, 'xq-hp', stage, 6400, onDone, (S, at) => { for (let k = 0; k < 10; k++) at(400 + k * 140, () => S.play('click')); at(2100, () => S.play('ult')); at(2300, () => S.play('heal')); });
};
H.scenes.xq_hp = (x) => sceneHP(x);

H.redeem = (code) => {
  if (code !== WORD) return false;
  const z = Z();
  if (z.hp) { UI.toast('The holocron is already open.'); return true; }
  z.hp = 1;
  const g = Player.grantCard('holo_gatekeeper', false);
  Player.save();
  UI.markFeatSeen('xq_hp');
  later(() => sceneHP(FEATS.hp).then(() => {
    const results = Player.openPack('holocron', null, { free: true });
    UI.updateWallet();
    return results ? UI.packReveal(results, 'holocron') : null;
  }).then(() => new Promise((res) => { const wait = () => (document.querySelector('.reveal-modal, .walkout, .modal-backdrop') ? setTimeout(wait, 400) : res()); setTimeout(wait, 600); }))
    .then(() => UI.walkout(D.UNIT_MAP.holo_gatekeeper, 'secret', false, { exclusive: true, isNew: g.isNew, shards: g.shards })));
  return true;
};

// Testing hook (tester panel only).
root.__xq = { dad: () => sceneDad(FEATS.dad), jj: () => sceneJJ(FEATS.jj), kr: () => sceneKR(FEATS.kr, 11.4), cer: () => sceneCer({ id: 'hero', tier: 4, icon: 'starbird', name: 'Hero of the Galaxy', desc: '', have: 1, need: 1 }), sv: () => sceneSV({ id: 'xq_sv_show', tier: 3, icon: 'bacta', name: 'Survivor', desc: 'Won on the last 1% of health. A free Sith Holocron is yours.', have: 1, need: 1 }), m4: () => sceneSide({ id: 'xq_m4', tier: 4, icon: 'jedi', name: 'May the 4th Be With You', desc: 'Claimed the May the 4th gift', have: 1, need: 1 }, 'jedi'), hp: () => sceneHP(FEATS.hp), frags: () => { Z().hf = []; Player.save(); placeFrags(); }, m5: () => sceneSide({ id: 'xq_m5', tier: 4, icon: 'sith', name: 'Revenge of the Fifth', desc: 'Won a battle on May the 5th', have: 1, need: 1 }, 'sith') };

// ---------- snapshot: screenshot a secret the moment it is unlocked ----------
// Reflect: every hit taken goes back at the attacker instead.
D.STATUS_INFO.reflect = { label: 'Reflect', icon: '⟲', kind: 'buff', desc: 'All damage taken is sent back at the attacker.' };

const SNAP_CARD = {
  id: 'mace_shatter', name: 'Mace Windu · Shatterpoint', kind: 'character', faction: 'light', rarity: 'secret', role: 'tank', exclusive: true, accent: '#b45aff', spd: 146,
  traits: ['jedi', 'republic', 'leader'], home: 'coruscant', xqReflect: true,
  sig: { move: 'shatter', prop: 'saber', impact: 'xslash', color: '#b45aff' }, anim: 'shield',
  bio: 'Mace in the instant he sees every shatterpoint at once. Vaapad Guard: every other turn he reflects all damage he takes back at the attacker until his next turn.',
  abilities: [
    { name: 'Vaapad Strike', cd: 0, target: 'enemy', effects: [dmg(1.2), debuff('defDown', 2, 0.35)], desc: 'Strike one enemy with a 35% chance to inflict Defense Down.' },
    { name: 'Fault Lines', cd: 4, target: 'self', effects: [buff('reflect', 2), buff('taunt', 2)], desc: 'Draw every attack: gain Taunt and Reflect for 2 turns.' },
  ],
  ultimate: ult('Shatterpoint', 'allEnemies', [dmg(2.0), debuff('stun', 1, 0.5), { ...buff('reflect', 2), on: 'self' }], 'Freeze the moment and break it: heavy damage to every enemy with a 50% Stun chance, then gain Reflect for 2 turns.', 'This party\'s over.'),
};
if (!D.UNIT_MAP[SNAP_CARD.id]) {
  D.UNITS.push(SNAP_CARD);
  D.UNIT_MAP[SNAP_CARD.id] = SNAP_CARD;
  if (D.BIOS) D.BIOS[SNAP_CARD.id] = SNAP_CARD.bio;
  if (D.ULT_ANIM) D.ULT_ANIM[SNAP_CARD.id] = SNAP_CARD.anim;
}

// Art: Mace framed in a camera viewfinder, the frame cracked along its fault lines.
root.Art.addArt('char', 'mace_shatter', () => {
  const base = root.Art.unitArt({ id: 'mace_windu', kind: 'character' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const V = '#d9a8ff';
  const corner = (x, y, dx, dy) => P(`M${x} ${y + dy * 9} L${x} ${y} L${x + dx * 9} ${y}`, 'none', `stroke="${V}" stroke-width="1.6" stroke-linecap="round"`);
  return base
    + R(0, 0, 100, 100, '#3a0a6a', 'opacity=".22"')
    + P('M58 0 L54 22 L63 34 L52 52 L60 70 L55 100', 'none', 'stroke="#f2e2ff" stroke-width=".9" opacity=".85"')
    + P('M54 22 L36 18 M63 34 L86 28 M52 52 L30 58 M60 70 L82 78', 'none', 'stroke="#c88aff" stroke-width=".7" opacity=".8"')
    + C(54, 22, 1.6, '#ffffff') + C(63, 34, 1.4, '#ffffff') + C(52, 52, 1.8, '#ffffff') + C(60, 70, 1.3, '#ffffff')
    + corner(6, 6, 1, 1) + corner(94, 6, -1, 1) + corner(6, 94, 1, -1) + corner(94, 94, -1, -1)
    + C(12, 13, 1.8, '#ff3a4a') + P('M17 11.5 L17 14.5', 'none', `stroke="${V}" stroke-width="0"`);
});

// Engine: Vaapad Guard and Reflect, added from here so the core stays generic.
const BP = root.Battle && root.Battle.prototype;
if (BP && !BP.__xqr) {
  BP.__xqr = true;
  const baseBegin = BP.beginTurn;
  BP.beginTurn = function (unit) {
    const out = baseBegin.call(this, unit);
    if (unit.def && unit.def.xqReflect && unit.alive) {
      unit.__xt = (unit.__xt || 0) + 1;
      if (unit.__xt % 2 === 0) {
        unit.statuses.reflect = Math.max(unit.statuses.reflect || 0, 1);
        out.events.push({ type: 'status', uid: unit.uid, status: 'reflect' });
        out.events.push({ type: 'log', text: `${unit.def.name} enters Vaapad Guard: attacks will be reflected.`, side: unit.side === 'player' ? '' : 'enemy' });
      }
    }
    return out;
  };
  const baseEffect = BP.applyEffect;
  BP.applyEffect = function (source, target, eff, events) {
    if (eff.type === 'damage' && source && target && target.alive && target.statuses.reflect && source.side !== target.side) {
      this.__rf = { from: target, to: source };
      try { return baseEffect.call(this, source, target, eff, events); } finally { this.__rf = null; }
    }
    return baseEffect.call(this, source, target, eff, events);
  };
  const baseDamage = BP.applyDamage;
  BP.applyDamage = function (target, amount, crit, events, source) {
    const rf = this.__rf;
    if (rf && target === rf.from && source !== 'reflect' && rf.to.alive) {
      events.push({ type: 'log', text: `${target.def.name} reflects the attack back at ${rf.to.def.name}!`, side: target.side === 'player' ? '' : 'enemy' });
      baseDamage.call(this, rf.to, amount, crit, events, 'reflect');
      const last = events.filter((e) => e.type === 'damage').pop();
      if (last) last.from = target.uid;
      return;
    }
    return baseDamage.call(this, target, amount, crit, events, source);
  };
}

const B = root.BattleUI;
if (B && !B.__xqr) {
  B.__xqr = true;
  const baseHit = B.hit;
  B.hit = function (u, ev) {
    if (ev && ev.source === 'reflect') {
      if (ev.from && this.cards[ev.from]) this.wave(this.center(ev.from), '#b45aff', 2.2);
      this.slash(this.center(u.uid), '#d9a8ff', -30);
      this.float(u, 'Reflected!', 'bad', 22);
    }
    return baseHit.call(this, u, ev);
  };
  // A camera iris (the classic spy-film gun-barrel shutter): eight blades
  // that spiral shut to a point and open again.
  const irisSet = (cls) => Array.from({ length: 8 }, (_, k) => `<div class="iw" style="transform:rotate(${k * 45}deg)"><div class="ib${cls}"></div></div>`).join('');
  const iris = (cls = '') => el(`<div class="xq-iris ${cls}" aria-hidden="true"><div class="ic">${irisSet('')}${irisSet(' sm')}</div></div>`);

  // Jar Jar's "Meesa Sorry!": he trips, cartwheels across the field bouncing off
  // every enemy, and a spray of Gungan booma balls goes off behind him.
  B.mv_whirl = async function (S, actor, from, T, spec, hit) {
    const size = Math.min(S.W, S.H) * 0.22;
    const jj = el(`<div class="xq-whirl" style="width:${size}px;height:${size}px">${root.Art.unitArt(actor.def)}</div>`);
    S.layer.appendChild(jj);
    const pts = [{ x: -size, y: S.H * 0.62 }, ...T.slice().sort((a, b) => a.x - b.x).map((t) => ({ x: t.x, y: t.y, t })), { x: S.W + size, y: S.H * 0.55 }];
    const hop = 520 / S.speed;
    let spin = 0;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const peak = Math.min(p0.y, p1.y) - size * 1.1;
      spin += 360;
      await jj.animate([
        { transform: `translate(${p0.x - size / 2}px, ${p0.y - size / 2}px) rotate(${spin - 360}deg)` },
        { transform: `translate(${(p0.x + p1.x) / 2 - size / 2}px, ${peak - size / 2}px) rotate(${spin - 180}deg)`, offset: 0.5 },
        { transform: `translate(${p1.x - size / 2}px, ${p1.y - size / 2}px) rotate(${spin}deg)` },
      ], { duration: hop, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
      if (p1.t) {
        hit(p1.t);
        for (let k = 0; k < 4; k++) {
          const b = el(`<i class="xq-booma" style="left:${p1.x}px;top:${p1.y}px"></i>`);
          S.layer.appendChild(b);
          const a = Math.random() * Math.PI * 2;
          const d = 40 + Math.random() * 50;
          b.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.3)`, opacity: 0 }], { duration: 650 / S.speed }).onfinish = () => b.remove();
        }
        if (root.Sound) root.Sound.play('explosion');
      }
    }
    jj.remove();
  };

  // The Shatterpoint ultimate: a camera shutter freezes the frame, fault lines
  // race across each enemy, then the frozen moment breaks.
  B.mv_shatter = async function (S, actor, from, T, spec, hit) {
    const Snd = root.Sound;
    const vf = el('<div class="xq-vf"><b></b><b></b><b></b><b></b><span>● REC</span><em>1/8000</em></div>');
    const shut = iris('opening');
    const dot = el('<i class="xq-dot"></i>');
    S.layer.appendChild(vf);
    S.layer.appendChild(shut);
    S.layer.appendChild(dot);
    if (Snd) Snd.play('click');
    await this.wait(380);
    dot.remove();
    if (Snd) Snd.play('glitch');
    await this.wait(520);
    const freeze = el('<div class="xq-freeze"></div>');
    S.layer.insertBefore(freeze, S.layer.firstChild);
    void freeze.offsetWidth;
    freeze.classList.add('on');
    for (const t of T) {
      const pts = [];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + Math.random() * 0.6;
        let p = { x: t.x, y: t.y };
        for (let j = 0; j < 4; j++) {
          const n = { x: p.x + Math.cos(a + (Math.random() - 0.5) * 0.9) * 22, y: p.y + Math.sin(a + (Math.random() - 0.5) * 0.9) * 22 };
          pts.push([p, n]);
          p = n;
        }
      }
      pts.forEach(([a, b], i) => setTimeout(() => S.trail(a, b, spec.color, 0.5), i * 12));
      const g = el(`<i class="xq-glint" style="left:${t.x}px;top:${t.y}px"></i>`);
      S.layer.appendChild(g);
      if (Snd) Snd.play('click');
      await this.wait(170);
    }
    await this.wait(380);
    shut.classList.remove('opening');
    void shut.getBoundingClientRect();
    shut.classList.add('snap');
    if (Snd) Snd.play('click');
    await this.wait(170);
    if (Snd) Snd.play('saber');
    for (const t of T) {
      this.shatterCard(t.uid, S.layer, spec.color, T.length > 2);
      hit(t);
      await this.wait(120);
    }
    freeze.classList.remove('on');
    await this.wait(500);
    vf.classList.add('out');
    setTimeout(() => { vf.remove(); shut.remove(); freeze.remove(); }, 400);
  };
}

const FEAT_SS = { id: 'xq_ss', secret: true, tier: 6, icon: 'cracked', name: 'Picture Perfect', desc: 'Captured a secret the instant it happened', have: 1, need: 1 };
H.feats.push((s) => ((s.z || {}).ss ? [FEAT_SS] : []));

// Crest: a camera aperture with spinning blades around a lens flare.
H.crests.xq_ss = () => {
  const u = `xs${++seq}`;
  const blades = Array.from({ length: 6 }, (_, k) => `<path d="M0 -60 L34 -40 L10 -6 Z" fill="#2a1240" stroke="#d9a8ff" stroke-width="1.4" transform="rotate(${k * 60})"/>`).join('');
  const inner = `<g>${anim.spin(14)}${blades}</g><circle r="14" fill="#b45aff" opacity=".35">${anim.fade('1;.2;1', 1.6)}</circle><circle r="6" fill="#ffffff"/>
    <g stroke="#ffffff" stroke-width="1.2" opacity=".8">${[[-46, -46, -30, -46, -46, -30], [46, -46, 30, -46, 46, -30], [-46, 46, -30, 46, -46, 30], [46, 46, 30, 46, 46, 30]].map(([x, y, x2, y2, x3, y3]) => `<polyline fill="none" points="${x2},${y2} ${x},${y} ${x3},${y3}"/>`).join('')}</g>`;
  return frame(u, inner, 'SNAPSHOT', { glow: '#b45aff', core: '#140820', tail: '#3a1a5a',
    back: `<g fill="#d9a8ff" opacity=".25">${anim.spin(40, true)}${Array.from({ length: 16 }, (_, k) => `<rect x="-2" y="-100" width="4" height="22" transform="rotate(${k * 22.5})"/>`).join('')}</g>` });
};

const polaroid = () => {
  const ph = Z().ssPhoto;
  if (!ph || !ph.name) return `<div class="xq-polaroid">${tile(D.UNIT_MAP.mace_shatter)}<span>the moment it broke</span></div>`;
  const d = new Date(ph.at || Date.now());
  return `<div class="xq-polaroid shot"><div class="xq-shotbg">${UI.featBadge(ph)}</div><span>${esc(ph.name.split(' · ')[0])}<small>${d.toLocaleDateString()}</small></span></div>`;
};
const ssIris = (cls = '') => el(`<div class="xq-iris ${cls}" aria-hidden="true"><div class="ic">${[' ', ' sm'].map((c) => Array.from({ length: 8 }, (_, k) => `<div class="iw" style="transform:rotate(${k * 45}deg)"><div class="ib${c.trim() ? c : ''}"></div></div>`).join('')).join('')}</div></div>`);
const sceneSS = (x, onDone) => {
  const stage = `<div class="xq-vf big"><b></b><b></b><b></b><b></b><span>● REC</span><em>1/8000</em></div><div class="xq-irisslot"></div>
    ${polaroid()}
    <p class="xq-line" style="top:74%;--t:3.4s;color:#d9a8ff">"Most people miss the moment."</p><p class="xq-line" style="top:80%;--t:4.6s">"You captured it."</p>`;
  const p = scene(x, 'xq-ss', stage, 6600, onDone, (S, at) => { at(300, () => S.play('click')); at(900, () => S.play('glitch')); at(1500, () => S.play('saber')); at(2200, () => S.play('reveal_epic')); });
  setTimeout(() => { const slot = document.querySelector('.feat-cine.xq-ss .xq-irisslot'); if (slot) slot.replaceWith(ssIris('big')); }, 0);
  return p;
};
H.scenes.xq_ss = (x) => sceneSS(x);

// Detection. Only a live secret unlock counts (never a replay from the
// Profile), and it is a one-time reward.
const SECRET_LABELS = ['Into the Unknown', 'Master of the Monolith', 'Galactic Grinder', 'Back for More?', FEATS.dad.name, FEATS.jj.name, FEATS.kr.name, FEATS.hp.name];
let liveCine = null;
let snapped = false;
const isSecretLabel = (label) => {
  const name = String(label || '').split(' · ')[0];
  if (SECRET_LABELS.includes(name)) return true;
  try { return UI.achievements().some((a) => a.secret && a.id !== 'xq_ss' && a.name.split(' · ')[0] === name); } catch (e) { return false; }
};
new MutationObserver((muts) => {
  for (const m of muts) {
    for (const n of m.addedNodes) {
      if (n.nodeType !== 1 || !n.classList.contains('feat-cine') || n.classList.contains('xq-ss')) continue;
      if (document.querySelector('.profile-modal')) continue;
      if (isSecretLabel(n.getAttribute('aria-label'))) { liveCine = n; if (!Z().ss) addSnapBtn(n); }
    }
    for (const n of m.removedNodes) if (n === liveCine) { liveCine = null; if (snapped) awardSnap(); }
  }
}).observe(document.body, { childList: true });

const shutterFlash = () => {
  const f = el('<div class="xq-camflash"></div>');
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 700);
  if (root.Sound) root.Sound.play('click');
};
// The photo kept in the game: the badge that was on screen and when.
const photoOf = (node) => {
  const name = String(node.getAttribute('aria-label') || '').split(' · ')[0];
  let f = null;
  try { f = UI.achievements().find((a) => a.name.split(' · ')[0] === name); } catch (e) { f = null; }
  return { id: (f && f.id) || '', name: (f && f.name) || name, tier: (f && f.tier) || 5, icon: (f && f.icon) || 'spark', secret: true, level: f && f.level, at: Date.now() };
};
const caught = () => {
  if (!liveCine || !liveCine.isConnected || snapped || Z().ss) return;
  snapped = true;
  Z().ss = 1;
  Z().ssPhoto = photoOf(liveCine);
  Player.save();
  shutterFlash();
  const b = liveCine.querySelector('.xq-snapbtn');
  if (b) { b.classList.add('took'); setTimeout(() => b.remove(), 600); }
};
// A tiny camera tucked in the corner of a live secret unlock.
function addSnapBtn(node) {
  if (node.querySelector('.xq-snapbtn')) return;
  const b = el('<button type="button" class="xq-snapbtn" aria-label="Snap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>');
  const stop = (e) => { e.stopPropagation(); };
  b.addEventListener('pointerdown', stop);
  b.addEventListener('touchstart', stop, { passive: true });
  b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); caught(); });
  node.appendChild(b);
}
function awardSnap() {
  snapped = false;
  const g = Player.grantCard('mace_shatter', false);
  Player.save();
  UI.markFeatSeen('xq_ss');
  later(() => sceneSS(FEAT_SS).then(() => UI.walkout(D.UNIT_MAP.mace_shatter, 'secret', false, { exclusive: true, isNew: g.isNew, shards: g.shards })));
}
// Screenshot keys: Print Screen, Mac Cmd+Shift(+3/4/5), Windows Win+Shift(+S),
// ChromeOS Ctrl(+Shift)+Show windows. The OS often keeps the last key for
// itself, so holding the modifier pair during the scene is enough.
const held = new Set();
document.addEventListener('keydown', (e) => {
  held.add(e.key);
  if (!liveCine) return;
  const k = e.key;
  if (k === 'PrintScreen' || e.keyCode === 44) return caught();
  if ((k === 'LaunchApplication1' || k === 'ShowAllWindows' || e.keyCode === 182) && (e.ctrlKey || held.has('Control'))) return caught();
  if ((held.has('Meta') || e.metaKey) && (held.has('Shift') || e.shiftKey)) return caught();
  if ((held.has('Control') || e.ctrlKey) && (held.has('Shift') || e.shiftKey) && (held.size <= 3)) return caught();
}, true);
document.addEventListener('keyup', (e) => {
  held.delete(e.key);
  if (liveCine && (e.key === 'PrintScreen' || e.keyCode === 44)) caught();
}, true);
window.addEventListener('blur', () => held.clear());
// Phones and tablets never tell a page about a screenshot, so on a touch
// screen the snap is two fingers on the scene (or the three-finger swipe some
// phones use to take a screenshot).
document.addEventListener('touchstart', (e) => { if (liveCine && e.touches.length >= 2) caught(); }, { capture: true, passive: true });

const cssSS = `
.xq-vf { position: absolute; inset: 7%; z-index: 5; pointer-events: none; animation: fade-in .25s; }
.xq-vf b { position: absolute; width: 34px; height: 34px; border: 3px solid #e8d2ff; filter: drop-shadow(0 0 6px #b45aff); }
.xq-vf b:nth-child(1) { left: 0; top: 0; border-right: 0; border-bottom: 0; } .xq-vf b:nth-child(2) { right: 0; top: 0; border-left: 0; border-bottom: 0; }
.xq-vf b:nth-child(3) { left: 0; bottom: 0; border-right: 0; border-top: 0; } .xq-vf b:nth-child(4) { right: 0; bottom: 0; border-left: 0; border-top: 0; }
.xq-vf span { position: absolute; left: 44px; top: 6px; font: 700 13px/1 var(--font-display); letter-spacing: .14em; color: #ff4a5a; animation: xq-rec 1s steps(2) infinite; }
.xq-vf em { position: absolute; right: 44px; bottom: 6px; font: 700 12px/1 var(--font-display); font-style: normal; letter-spacing: .12em; color: #e8d2ff; }
.xq-vf.out { opacity: 0; transition: opacity .35s; }
.xq-vf.big { inset: 5%; }
@keyframes xq-rec { 50% { opacity: .2; } }
.xq-shut { position: absolute; inset: 0; z-index: 6; pointer-events: none; }
.xq-iris { position: absolute; inset: 0; z-index: 6; pointer-events: none; overflow: hidden; }
.xq-whirl { position: absolute; left: 0; top: 0; z-index: 7; border-radius: 50%; overflow: hidden; border: 3px solid #ffb347; box-shadow: 0 0 18px rgba(255, 179, 71, 0.7); background: #2a1a0e; will-change: transform; }
.xq-whirl svg { width: 100%; height: 100%; display: block; }
.xq-booma { position: absolute; z-index: 7; width: 22px; height: 22px; border-radius: 50%; background: radial-gradient(circle, #e8fbff 0 25%, #5ad8ff 55%, rgba(40, 140, 255, 0) 72%); pointer-events: none; }
.xq-iris .ic { position: absolute; left: 50%; top: 50%; width: 0; height: 0; }
.xq-iris .iw { position: absolute; left: 0; top: 0; width: 0; height: 0; }
.xq-iris .ib { position: absolute; left: 0; top: -110vmax; width: 110vmax; height: 110vmax; transform-origin: 0% 100%;
  background: linear-gradient(0deg, #1a0c26, #0a0510 6%, #030106 60%); border-bottom: 1.5px solid rgba(217,168,255,.6); box-shadow: inset 0 -1px 0 rgba(122,74,168,.9);
  transform: rotate(0deg) translateY(-80vmax); will-change: transform; }
.xq-iris .ib.sm { background: none; box-shadow: none; will-change: auto; }
.xq-iris.opening .ib { animation: xq-iris-open .55s cubic-bezier(.6,0,.2,1) .35s both; }
.xq-iris.snap .ib { animation: xq-iris-snap .42s cubic-bezier(.7,0,.3,1) both; }
.xq-iris.big .ib { animation: xq-iris-snap .5s cubic-bezier(.7,0,.3,1) .8s both; }
@keyframes xq-iris-open { from { transform: rotate(-40deg) translateY(0); } to { transform: rotate(0deg) translateY(-80vmax); } }
@keyframes xq-iris-snap { 0% { transform: rotate(0deg) translateY(-80vmax); } 40%, 58% { transform: rotate(-40deg) translateY(0); } 100% { transform: rotate(0deg) translateY(-80vmax); } }
.xq-dot { position: absolute; z-index: 7; top: 50%; left: -20px; width: 16px; height: 16px; margin-top: -8px; border-radius: 50%; background: #fff; box-shadow: 0 0 14px #e8d2ff; animation: xq-dot .36s linear forwards; }
@keyframes xq-dot { to { transform: translateX(calc(50vw + 12px)); } }
.xq-shut i { position: absolute; left: 0; right: 0; height: 50%; background: #05020a; transform: scaleY(0); }
.xq-shut i:first-child { top: 0; transform-origin: top; } .xq-shut i:last-child { bottom: 0; transform-origin: bottom; }
.xq-shut i { animation: xq-shut .32s ease-in-out; }
.xq-shut.snap i { animation: xq-shut .28s ease-in-out; }
.xq-shut.big i { animation: xq-shut .4s ease-in-out .8s both; }
@keyframes xq-shut { 0%, 100% { transform: scaleY(0); } 45%, 55% { transform: scaleY(1); } }
.xq-glint { position: absolute; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; background: #fff; box-shadow: 0 0 18px 6px #b45aff; z-index: 4; animation: xq-glint .9s ease-out forwards; }
@keyframes xq-glint { 0% { transform: scale(0); } 30% { transform: scale(1.4); } 100% { transform: scale(.4); opacity: 0; } }
.xq-freeze { position: absolute; inset: 0; z-index: 0; pointer-events: none; background: radial-gradient(ellipse at center, rgba(40,30,60,.35), rgba(8,4,14,.6)); opacity: 0; transition: opacity .2s; }
.xq-freeze.on { opacity: 1; }
.xq-camflash { position: fixed; inset: 0; z-index: 9999; background: #fff; pointer-events: none; animation: xq-camflash .6s ease-out forwards; }
@keyframes xq-camflash { from { opacity: .9; } to { opacity: 0; } }
.xq-ss { background: radial-gradient(ellipse at center, #1a0a2a, #05020a 70%); }
.xq-polaroid { position: absolute; left: 50%; top: 40%; width: min(220px, 46vw); padding: 10px 10px 30px; background: #f4f0ea; border-radius: 4px; box-shadow: 0 20px 60px rgba(0,0,0,.6), 0 0 40px rgba(180,90,255,.4); transform: translate(-50%, -50%) rotate(-4deg); opacity: 0; animation: xq-pol 1s cubic-bezier(.2,.9,.3,1.2) 1.4s forwards; }
.xq-polaroid .xq-tile { width: 100%; aspect-ratio: 1; }
.xq-polaroid .monogram, .xq-polaroid .xq-tile b { display: none; }
.xq-snapbtn { position: absolute; z-index: 40; right: calc(12px + env(safe-area-inset-right, 0px)); bottom: calc(48px + env(safe-area-inset-bottom, 0px)); width: 30px; height: 30px; padding: 5px; border-radius: 50%; border: 1px solid rgba(217,168,255,.35); background: rgba(20,8,32,.55); color: #d9a8ff; opacity: .55; cursor: pointer; }
.xq-snapbtn svg { width: 100%; height: 100%; display: block; }
.xq-snapbtn.took { animation: xq-took .6s ease-out forwards; }
@keyframes xq-took { 30% { transform: scale(1.5); opacity: 1; } 100% { transform: scale(.4); opacity: 0; } }
.xq-polaroid.shot { padding-bottom: 42px; }
.xq-shotbg { width: 100%; aspect-ratio: 1; display: grid; place-items: center; background: radial-gradient(circle, #3a1a5a, #0a0612 75%); overflow: hidden; }
.xq-shotbg .fs-badge { position: static; width: 78%; height: 78%; margin: 0; transform: none; animation: none; }
.xq-shotbg .fs-badge svg { width: 100%; height: 100%; }
.xq-polaroid span small { display: block; margin-top: 4px; font: 500 10px/1 system-ui, sans-serif; color: #6a5a7a; font-style: normal; }
.xq-polaroid span { position: absolute; left: 0; right: 0; bottom: 8px; text-align: center; font: italic 600 13px/1 Georgia, serif; color: #3a2a4a; }
@keyframes xq-pol { from { opacity: 0; transform: translate(-50%, -30%) rotate(8deg) scale(.6); } to { opacity: 1; transform: translate(-50%, -50%) rotate(-4deg); } }
`;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: cssSS }));

Object.assign(root.__xq, { ss: () => sceneSS(FEAT_SS), ssReset: () => { delete Z().ss; snapped = false; Player.save(); }, ssLive: () => !!liveCine });

// ---------- credit chips ----------
// A one-time code: the chips pay out, then the fence turns up for his cut.
const CHIP = 'CREDITCHIP';
const FEAT_CC = { id: 'xq_cc', secret: true, tier: 5, icon: 'sabacc', name: 'Cost of Doing Business', desc: 'Cashed in a stack of hot credit chips, and paid the fence his cut', have: 1, need: 1 };
H.feats.push((s) => ((s.z || {}).cc ? [FEAT_CC] : []));
const chipShape = (u) => `<rect x="2" y="4" width="56" height="28" rx="7" fill="url(#${u}cg)" stroke="#5a3a04" stroke-width="1.4"/><rect x="7" y="9" width="46" height="18" rx="4" fill="none" stroke="#fff3b8" stroke-width="1" opacity=".55"/>
  <rect x="11" y="13" width="12" height="10" rx="2" fill="#7a5206" opacity=".8"/><path d="M13 16 H21 M13 20 H21 M17 13 V23" stroke="#e8c14a" stroke-width=".8"/>
  <path d="M28 14 H48 M28 18 H42 M28 22 H46" stroke="#7a5206" stroke-width="1.6" stroke-linecap="round" opacity=".75"/><path d="M8 6 L22 6" stroke="#fff" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>`;
const chipSvg = () => { const u = `cc${++seq}`; return `<svg viewBox="0 0 60 36" aria-hidden="true"><defs><linearGradient id="${u}cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".45" stop-color="#e8b830"/><stop offset="1" stop-color="#8a5c08"/></linearGradient></defs>${chipShape(u)}</svg>`; };
const vekkoSvg = () => `<svg viewBox="0 0 200 260" aria-hidden="true"><defs>
    <linearGradient id="vkC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2650"/><stop offset=".45" stop-color="#1c1428"/><stop offset="1" stop-color="#0a0710"/></linearGradient>
    <radialGradient id="vkE"><stop offset="0" stop-color="#fff0e0"/><stop offset=".35" stop-color="#ff5a3a"/><stop offset="1" stop-color="#ff2a1a" stop-opacity="0"/></radialGradient>
    <linearGradient id="vkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3040"/><stop offset="1" stop-color="#14101a"/></linearGradient></defs>
  <path d="M30 260 L44 140 C46 96 70 62 104 60 C138 62 160 96 164 140 L182 260Z" fill="url(#vkC)"/>
  <path d="M104 60 C80 62 62 82 56 112 C66 96 84 88 104 88 C124 88 142 96 152 112 C146 82 128 62 104 60Z" fill="#2a1e3a"/>
  <path d="M70 120 C72 96 86 84 104 84 C122 84 136 96 138 120 C136 140 122 152 104 152 C86 152 72 140 70 120Z" fill="#050308"/>
  <circle cx="90" cy="120" r="12" fill="url(#vkE)"/><circle cx="118" cy="120" r="12" fill="url(#vkE)"/><circle cx="90" cy="120" r="2.4" fill="#fff"/><circle cx="118" cy="120" r="2.4" fill="#fff"/>
  <path d="M60 170 C70 200 76 230 74 260 M146 170 C136 200 130 230 132 260 M104 160 L104 260" stroke="#0a0710" stroke-width="2" fill="none" opacity=".7"/>
  <path d="M44 140 C46 96 70 62 104 60" fill="none" stroke="#ff2e88" stroke-width="2" opacity=".85"/><path d="M164 140 C160 96 138 62 104 60" fill="none" stroke="#2ee6ff" stroke-width="1.6" opacity=".6"/>
  <rect x="62" y="196" width="84" height="10" rx="2" fill="#2a1e14"/><rect x="96" y="194" width="16" height="14" rx="2" fill="#c9a24a"/><path d="M140 200 L152 236 L160 234 L150 200Z" fill="#2a2a30"/>
  <g class="cc-hand"><path d="M54 182 C34 176 18 170 8 166 C4 164 4 158 9 157 L30 160 C42 162 52 166 60 170Z" fill="url(#vkG)"/><path d="M8 157 C4 150 10 146 14 150 L22 158 M14 150 C12 142 18 140 21 145 L26 158" fill="url(#vkG)" stroke="#0a0710" stroke-width=".8"/></g>
</svg>`;
const alleySvg = () => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <linearGradient id="alS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0614"/><stop offset=".7" stop-color="#1e0e2a"/><stop offset="1" stop-color="#2a1030"/></linearGradient>
    <linearGradient id="alW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0e22"/><stop offset="1" stop-color="#05030a"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#alS)"/>
  ${[[20, 40, 60], [90, 20, 44], [150, 60, 70], [230, 10, 50], [290, 50, 66], [350, 30, 60]].map(([x, y, w], k) => `<rect x="${x}" y="${y}" width="${w}" height="${300 - y}" fill="${k % 2 ? '#120a1c' : '#0e0816'}"/>${Array.from({ length: 18 }, (_, i) => `<rect x="${x + 4 + (i % 4) * (w / 4.4)}" y="${y + 10 + Math.floor(i / 4) * 16}" width="4" height="3" fill="${(i * 7 + k) % 5 ? '#ffb84a' : '#2ee6ff'}" opacity="${0.25 + ((i * 3 + k) % 4) * 0.12}"/>`).join('')}`).join('')}
  <path d="M0 300 L0 120 L60 110 L70 300Z" fill="url(#alW)"/><path d="M400 300 L400 110 L332 104 L322 300Z" fill="url(#alW)"/>
  <g class="cc-neon a"><rect x="12" y="132" width="44" height="16" rx="3" fill="none" stroke="#ff2e88" stroke-width="2.4"/><path d="M18 140 H24 M28 136 V144 M32 140 H40 M44 136 L48 144" stroke="#ff2e88" stroke-width="2"/></g>
  <g class="cc-neon b"><rect x="348" y="124" width="14" height="60" rx="3" fill="none" stroke="#2ee6ff" stroke-width="2.4"/><path d="M355 132 V140 M352 148 H358 M355 156 V166 M352 174 H358" stroke="#2ee6ff" stroke-width="2"/></g>
  <rect x="0" y="236" width="400" height="64" fill="#07040c"/>
  <rect x="10" y="244" width="60" height="6" fill="#ff2e88" opacity=".25"/><rect x="330" y="246" width="40" height="5" fill="#2ee6ff" opacity=".22"/>
  ${Array.from({ length: 4 }, (_, k) => `<ellipse class="cc-steam" cx="${90 + k * 70}" cy="240" rx="30" ry="12" fill="#c8b8d8" opacity=".12" style="animation-delay:-${k * 1.3}s"/>`).join('')}
</svg>`;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.feat-cine.xq-cc { background: #05030a; }
.cc-alley { position: absolute; inset: 0; opacity: 0; animation: cc-in 1.2s 2.9s ease-out forwards; }
.cc-alley svg { width: 100%; height: 100%; display: block; }
.cc-rain { position: absolute; inset: -10% 0 0; background: repeating-linear-gradient(100deg, rgba(180,170,255,.0) 0 14px, rgba(180,170,255,.16) 14px 15px); opacity: 0; will-change: transform; animation: cc-in 1s 3.2s forwards, cc-rain .5s linear infinite; }
@keyframes cc-rain { to { transform: translate(-8px, 40px); } }
@keyframes cc-in { to { opacity: 1; } }
.cc-neon { animation: cc-flick 3.4s steps(1) infinite; } .cc-neon.b { animation-delay: -1.7s; }
@keyframes cc-flick { 0%, 100% { opacity: 1; } 8% { opacity: .2; } 10% { opacity: 1; } 52% { opacity: .5; } 54% { opacity: 1; } }
.cc-steam { animation: cc-steam 5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; } @keyframes cc-steam { to { transform: translateY(-14px) scale(1.4); opacity: .04; } }
.cc-kick { position: absolute; top: 9%; left: 0; right: 0; text-align: center; font-family: var(--font-display); letter-spacing: .4em; font-size: clamp(11px, 2vw, 14px); color: #ffd23f; opacity: 0; animation: jp-sub .5s .3s forwards; }
.cc-count { position: absolute; top: 14%; left: 0; right: 0; text-align: center; z-index: 3; font-family: var(--font-display); font-weight: 800; font-size: clamp(42px, 11vmin, 88px); color: #ffe27a; text-shadow: 0 0 24px rgba(255,200,60,.6), 0 3px 0 #7a5206; transition: color .3s; }
.cc-count.minus { color: #ff6a5a; text-shadow: 0 0 24px rgba(255,80,60,.6), 0 3px 0 #5a1206; }
.cc-cut { position: absolute; top: 27%; left: 0; right: 0; text-align: center; font-family: var(--font-display); letter-spacing: .14em; font-size: clamp(13px, 2.6vw, 18px); color: #ff8a7a; opacity: 0; }
.cc-cut.on { animation: jp-sub .4s forwards; }
.xq-cc:not(.reveal) .pc-skip { visibility: hidden; }
.cc-stack { position: absolute; left: 50%; top: 37%; width: clamp(110px, 26vmin, 170px); height: 0; transform: translateX(-50%); z-index: 3; }
.cc-chip { position: absolute; left: 0; width: 100%; opacity: 0; filter: drop-shadow(0 4px 6px rgba(0,0,0,.6)); animation: cc-drop .5s cubic-bezier(.3,1.4,.5,1) forwards; animation-delay: var(--t); }
.cc-chip svg { width: 100%; display: block; }
@keyframes cc-drop { from { opacity: 0; transform: translateY(-60vh) rotate(var(--r)); } to { opacity: 1; transform: translateY(var(--y)) rotate(calc(var(--r) / 6)); } }
.cc-chip.take { animation: cc-take .7s cubic-bezier(.5,0,.6,1) forwards; animation-delay: var(--t2); }
@keyframes cc-take { from { opacity: 1; transform: translateY(var(--y)); } to { opacity: 0; transform: translate(34vw, calc(var(--y) + 10vh)) rotate(30deg) scale(.5); } }
.cc-vekko { position: absolute; right: -4%; bottom: 0; width: clamp(200px, 48vmin, 380px); z-index: 2; opacity: 0; transform: translateX(40%); animation: cc-vk 1.4s 3.4s cubic-bezier(.2,.8,.3,1) forwards; }
.cc-vekko svg { width: 100%; display: block; filter: drop-shadow(0 0 30px rgba(255,46,136,.25)); }
@keyframes cc-vk { to { opacity: 1; transform: none; } }
.cc-vekko.leave { animation: cc-vkout 1.2s ease-in forwards; } @keyframes cc-vkout { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateX(30%); } }
.cc-hand { transform-box: fill-box; transform-origin: 100% 50%; animation: cc-reach 1.2s 13.4s ease-in-out both; }
@keyframes cc-reach { 0% { transform: none; } 40% { transform: translateX(-26px) rotate(-6deg); } 100% { transform: none; } }
.cc-bub { position: absolute; left: 6%; right: 38%; z-index: 4; padding: 10px 14px; border-radius: 14px 14px 4px 14px; background: rgba(10,6,18,.88); border: 1px solid rgba(255,46,136,.5); color: #f2e8ff; font-family: var(--font-display); font-size: clamp(14px, 2.8vw, 19px); letter-spacing: .03em; opacity: 0; transform: translateY(6px); animation: cc-bub 3.6s var(--t) forwards; }
@keyframes cc-bub { 0% { opacity: 0; transform: translateY(6px); } 7%, 90% { opacity: 1; transform: none; } 100% { opacity: 0; } }
.cc-bub.last { animation-name: cc-bubl; } @keyframes cc-bubl { 0% { opacity: 0; transform: translateY(6px); } 10%, 100% { opacity: 1; transform: none; } }
.cc-bub small { display: block; margin-bottom: 2px; font-size: .6em; letter-spacing: .3em; color: #ff8ac0; }
` }));
const crestCC = () => {
  const u = `xc${++seq}`;
  const ring = Array.from({ length: 8 }, (_, k) => `<g transform="rotate(${k * 45}) translate(0,-52) scale(.42) translate(-30,-18)"><rect x="2" y="4" width="56" height="28" rx="7" fill="url(#${u}g)" stroke="#5a3a04" stroke-width="1.4"/><path d="M28 14 H48 M28 18 H42 M28 22 H46" stroke="#7a5206" stroke-width="1.6"/></g>`).join('');
  const inner = `<g>${anim.spin(24)}${ring}</g>
    <path d="M-22 26 C-20 0 -12 -16 0 -18 C12 -16 20 0 22 26Z" fill="#1c1428" stroke="#ff2e88" stroke-width="1.2"/>
    <ellipse cx="0" cy="2" rx="11" ry="10" fill="#050308"/><circle cx="-4.6" cy="2" r="2.6" fill="#ff5a3a" filter="url(#${u}f)">${anim.fade('1;.4;1', 2.2)}</circle><circle cx="4.6" cy="2" r="2.6" fill="#ff5a3a" filter="url(#${u}f)">${anim.fade('1;.4;1', 2.2)}</circle>`;
  return frame(u, inner, 'HOT CHIPS', { glow: '#ff2e88', core: '#1a0a24', tail: '#5a1040' });
};
H.crests.xq_cc = crestCC;
// Vekko and his alley, shared with other scenes (Auto-open's out-of-funds moment).
root.__vekkoArt = { vekko: () => vekkoSvg(), alley: () => alleySvg() };
const sceneCC = (x) => {
  const chips = Array.from({ length: 10 }, (_, k) => `<div class="cc-chip" style="--t:${(0.5 + k * 0.17).toFixed(2)}s;--t2:${((9 - k) * 0.09).toFixed(2)}s;--y:${-k * 9}px;--r:${(k % 2 ? 1 : -1) * (20 + k * 6)}deg;z-index:${k}">${chipSvg()}</div>`).join('');
  const stage = `<div class="cc-alley">${alleySvg()}</div><div class="cc-rain"></div>
    <div class="cc-kick">CREDIT CHIPS ACCEPTED</div><div class="cc-count">+0</div><div class="cc-cut">−5,000 · Vekko’s cut</div>
    <div class="cc-stack">${chips}</div>
    <div class="cc-vekko">${vekkoSvg()}</div>
    <p class="cc-bub" style="bottom:31%;--t:4.6s"><small>VEKKO THE FENCE</small>Nice haul, friend. Real nice.</p>
    <p class="cc-bub" style="bottom:31%;--t:8.4s"><small>VEKKO THE FENCE</small>Those are Hutt Cartel chips. Hot as a Mustafar summer.</p>
    <p class="cc-bub" style="bottom:31%;--t:12.2s"><small>VEKKO THE FENCE</small>Five thousand, and I never saw you.</p>
    <p class="cc-bub last" style="bottom:31%;--t:16.2s;border-color:rgba(46,230,255,.5)"><small>VEKKO THE FENCE</small>Pleasure doing business.</p>`;
  const setup = (node, go) => {
    const count = node.querySelector('.cc-count');
    const run = (from, to, ms, delay) => setTimeout(() => {
      const t0 = performance.now();
      const step = (now) => { if (!node.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / ms)); const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); count.textContent = `+${v.toLocaleString('en-US')}`; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, delay);
    run(0, 10000, 1900, 500);
    setTimeout(() => { node.querySelectorAll('.cc-chip').forEach((c, k) => { if (k >= 5) c.classList.add('take'); }); }, 13600);
    setTimeout(() => { count.classList.add('minus'); node.querySelector('.cc-cut').classList.add('on'); run(10000, 5000, 1000, 0); }, 14100);
    setTimeout(() => { const v = node.querySelector('.cc-vekko'); if (v) v.classList.add('leave'); }, 18800);
    // No skipping: the whole hustle plays before the badge.
    setTimeout(go, 20200);
  };
  return scene(x, 'xq-cc', stage, null, null, (S, at) => {
    at(500, () => S.play('coins'));
    for (let k = 0; k < 10; k++) at(700 + k * 170, () => S.play('click'));
    at(2500, () => S.play('jackpot'));
    at(2950, () => S.play('glitch'));
    at(3400, () => S.play('whoosh'));
    at(13600, () => S.play('whoosh'));
    at(14100, () => S.play('defeat'));
    at(14200, () => S.play('coins'));
  }, 'Secret achievement', setup);
};
H.scenes.xq_cc = (x) => sceneCC(x);
const redeemBefore = H.redeem;
H.redeem = (code) => {
  if (code !== CHIP) return redeemBefore ? redeemBefore(code) : false;
  const z = Z();
  if (z.cc) { UI.toast('Those chips are already cashed. Vekko remembers your face.'); return true; }
  z.cc = 1;
  Player.state.credits += 5000;
  Player.save();
  UI.markFeatSeen('xq_cc');
  later(() => sceneCC(FEAT_CC).then(() => UI.updateWallet()));
  return true;
};
root.__xq.cc = () => sceneCC(FEAT_CC);
root.__xq.ccReset = () => { delete Z().cc; Player.save(); };
// One-time reset: anyone who already cashed the chips hands back what's left
// of the 5,000 and loses the badge, so the code (and its moment) can be had again.
const ccReset = () => {
  const z = Z();
  if ((z.ccV || 0) >= 2) return;
  if (z.cc) {
    Player.state.credits -= Math.min(Math.max(0, Player.state.credits), 5000);
    delete z.cc;
    try { localStorage.setItem('swcg-feats-seen', JSON.stringify(JSON.parse(localStorage.getItem('swcg-feats-seen') || '[]').filter((id) => id !== 'xq_cc'))); } catch (e) { /* storage unavailable */ }
  }
  z.ccV = 2;
  Player.save();
};
// Runs right after the save is loaded (and straight away if it already is).
{
  const baseLoad = Player.load;
  Player.load = function () { const r = baseLoad.apply(this, arguments); try { ccReset(); } catch (e) { /* never block loading */ } return r; };
  if (Player.state) ccReset();
}


// ---------- the credit chip puzzle ----------
// Ten hot credit chips hide around the game, each stamped with one letter but
// not its place. The Seeker's Codex (Settings, once you've found any
// fragment) keeps every letter you've collected: rearrange the chips there to
// spell the code, then enter it in Settings > Enter a code. Players who
// already cashed the chips don't see them.
const CHIP_SPOTS = [
  { at: () => document.querySelector('#screen .market-hero'), pos: 'right:12px;bottom:10px' },
  { at: () => document.querySelector('#screen .luck-row'), pos: 'right:2px;top:-6px' },
  { at: () => document.querySelector('#screen .cups'), pos: 'left:6px;bottom:4px' },
  { at: () => document.querySelector('#screen .boss-thumb'), pos: 'left:4px;top:4px' },
  { at: () => document.querySelector('.result-modal .spin-box'), pos: 'left:8px;bottom:6px' },
  { at: () => document.querySelector('.feat-list'), pos: 'right:6px;top:2px' },
  { at: () => document.querySelector('.result-modal .xp-box'), pos: 'right:4px;bottom:2px' },
  { at: () => document.querySelector('.reveal-modal'), pos: 'left:12px;bottom:12px' },
  { at: () => document.querySelector('.daily-streak'), pos: 'right:-4px;top:-4px' },
  { at: () => document.querySelector('#screen .stage-info'), pos: 'right:-22px;top:0' },
];
const chipFound = () => { const z = Z(); z.cf = z.cf || []; return z.cf; };
// Your arrangement in the journal: ten places, each a chip (its index) or -1.
const chipOrder = () => {
  const z = Z();
  if (!Array.isArray(z.ca) || z.ca.length !== CHIP.length) z.ca = Array(CHIP.length).fill(-1);
  for (const i of chipFound()) if (!z.ca.includes(i)) { const k = z.ca.indexOf(-1); if (k >= 0) z.ca[k] = i; }
  return z.ca;
};
const miniChip = () => '<svg viewBox="0 0 60 36" aria-hidden="true"><rect x="2" y="4" width="56" height="28" rx="7" fill="#e8b23a" stroke="#5a3a04" stroke-width="1.6"/><rect x="11" y="13" width="12" height="10" rx="2" fill="#7a5206"/><path d="M28 14 H48 M28 18 H42 M28 22 H46" stroke="#7a5206" stroke-width="2" stroke-linecap="round"/></svg>';
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.xq-chip { position: absolute; z-index: 30; width: 18px; height: 12px; padding: 0; border: 0; background: none; cursor: pointer; opacity: .34; animation: xq-frag 3.8s ease-in-out infinite; will-change: opacity; }
.xq-chip svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 0 4px #ffcf4a); }
.xq-cpop { position: fixed; inset: 0; z-index: 280; display: grid; place-items: center; align-content: center; gap: 8px; background: radial-gradient(circle at 50% 45%, #2a1a04, #050302 70%); text-align: center; animation: fade-in .3s; cursor: pointer; }
.xq-cpop.out { opacity: 0; transition: opacity .3s; }
.xq-cpop .xq-bigchip { width: 120px; animation: xq-unfold .9s cubic-bezier(.2,.9,.3,1.3) both; filter: drop-shadow(0 0 20px #ffb938); }
.xq-cpop b { font-family: var(--font-display); font-size: clamp(60px, 20vmin, 120px); color: #fff3c4; text-shadow: 0 0 30px #ffb938; line-height: 1; animation: jp-sub .6s .5s both; }
.xq-cpop span { letter-spacing: .3em; text-transform: uppercase; font-size: 12px; color: #ffd98a; animation: jp-sub .6s .8s both; }
.xq-cpop em { font-style: normal; font-size: 12px; color: #a08a60; animation: jp-sub .6s 1.1s both; }
.xq-journal { display: grid; gap: 12px; max-height: calc(100dvh - 120px); overflow: auto; overscroll-behavior: contain; }
.modal.xq-journal-modal { width: min(460px, calc(100vw - 24px)); max-width: none; }
.xq-journal h2 { margin: 0; }
.xq-jsec { display: grid; gap: 8px; padding: clamp(8px, 2.6vw, 12px); border-radius: 14px; border: 1px solid var(--line); background: rgba(255,255,255,.03); }
.xq-jsec h3 { margin: 0; font-family: var(--font-display); font-size: 14px; letter-spacing: .14em; text-transform: uppercase; }
.xq-jsec.holo h3 { color: #7cd0ff; } .xq-jsec.cchip h3 { color: #ffcf4a; }
.xq-jsec p { margin: 0; font-size: 13px; color: var(--muted); }
.xq-row { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 4px; }
.xq-l { width: 100%; height: clamp(34px, 11vw, 46px); min-width: 0; border-radius: 9px; display: grid; place-items: center; align-content: center; font: 800 clamp(14px, 4.6vw, 20px) var(--font-display); line-height: 1; padding: 0; }
.xq-l small { font: 600 9px var(--font-body, inherit); letter-spacing: .08em; opacity: .7; margin-top: 2px; }
.xq-jsec.holo .xq-l { border: 1px solid #2a5a8a; background: #0a1a30; color: #e8f8ff; }
.xq-jsec.holo .xq-l.no { color: #2a4a6a; }
.xq-jsec.cchip .xq-l { border: 1px solid #6a4a10; background: linear-gradient(180deg, #3a2806, #1c1404); color: #fff3c4; cursor: pointer; transition: transform .15s; }
.xq-jsec.cchip .xq-l.no { color: #5a4420; cursor: pointer; }
.xq-jsec.cchip .xq-l.sel { transform: translateY(-5px); border-color: #ffcf4a; box-shadow: 0 0 14px rgba(255, 207, 74, .5); }
.xq-jsec.cchip.solved .xq-l { border-color: #ffcf4a; box-shadow: 0 0 12px rgba(255, 207, 74, .45); background: linear-gradient(180deg, #8a5a08, #3a2806); }
.xq-done { color: #4ade80 !important; font-weight: 700; }
.xq-test h3 { color: #ff8ad8; }
.xq-tbtns { display: flex; gap: 6px; flex-wrap: wrap; }
.xq-tbtns .btn { flex: 1 1 auto; font-size: 12px; padding: 8px 10px; }
.xq-go { justify-self: center; font-weight: 800; letter-spacing: .08em; }
.xq-go-holo { border-color: #7cd0ff; color: #bfe8ff; box-shadow: 0 0 16px rgba(124, 208, 255, .35); }
.xq-go-chip { border-color: #ffcf4a; color: #ffe08a; box-shadow: 0 0 16px rgba(255, 207, 74, .35); }
` }));

function collectChip(i, from) {
  const f = chipFound();
  if (f.includes(i)) return;
  f.push(i);
  chipOrder();
  Player.save();
  if (cineOn()) return cineChip(i, from);
  if (root.Sound) { root.Sound.play('coins'); setTimeout(() => root.Sound.play('reveal_rare'), 300); }
  const pop = el(`<div class="xq-cpop" role="dialog"><div class="xq-bigchip">${miniChip()}</div><b>${CHIP[i]}</b><span>Vekko's hot chip</span><em>${f.length} of ${CHIP.length} found · logged in your Seeker's Codex</em></div>`);
  document.body.appendChild(pop);
  const close = () => { if (!pop.isConnected || pop.classList.contains('out')) return; pop.classList.add('out'); setTimeout(() => pop.remove(), 300); };
  pop.addEventListener('click', close);
  setTimeout(close, 4500);
}
function placeChips() {
  const z = Z();
  // Testers see the chips even after cashing them, so the find scene can be tried.
  if ((z.cc && !(xqTester() && !xqLive())) || !Player.state || (Player.tutorialPending && Player.tutorialPending())) return;
  const f = chipFound();
  CHIP_SPOTS.forEach((sp, i) => {
    if (f.includes(i)) return;
    const host = sp.at();
    if (!host || host.querySelector(`.xq-chip[data-c="${i}"]`)) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const b = el(`<button class="xq-chip" type="button" data-c="${i}" aria-label="?" style="${sp.pos}">${miniChip()}</button>`);
    b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); const r = b.getBoundingClientRect(); b.remove(); collectChip(i, r); });
    host.appendChild(b);
  });
}

// The Seeker's Codex: what you've found for both puzzles.
function journal() {
  const z = Z();
  const hf = found();
  let sel = -1;
  let ksel = -1;
  const m = UI.openModal('<div class="xq-journal no-fx" data-j></div>', { small: true, cls: 'xq-journal-modal' });
  const paint = () => {
    const order = chipOrder();
    const solved = !z.cc && order.every((i, k) => i >= 0 && CHIP[i] === CHIP[k]);
    m.root.querySelector('[data-j]').innerHTML = `<div><p class="eyebrow">Seeker's Codex</p><h2>${kyOn() && (kyFound().length || z.kc) ? 'Shards, Chips &amp; Crystals' : 'Shards &amp; Chips'}</h2></div>
      <div class="xq-jsec holo"><h3>The Gatekeeper's Shards</h3>
        ${z.hp ? '<p class="xq-done">Opened. The archive is yours.</p>' : `<p>${hf.length} of ${WORD.length} found. Each one shows its place.</p>`}
        <div class="xq-row">${WORD.split('').map((ch, k) => `<span class="xq-l ${z.hp || hf.includes(k) ? '' : 'no'}">${z.hp || hf.includes(k) ? ch : '?'}<small>${ROMAN[k]}</small></span>`).join('')}</div>
        ${cineOn() && !z.hp && hf.length >= WORD.length ? '<button class="btn xq-go xq-go-holo" type="button" data-xq-go="holo">Open the holocron</button>' : ''}</div>
      <div class="xq-jsec cchip ${solved || z.cc ? 'solved' : ''}"><h3>Vekko's Hot Chips</h3>
        ${z.cc ? '<p class="xq-done">Cashed. Vekko remembers your face.</p>' : `<p>${chipFound().length} of ${CHIP.length} found. Tap two chips to swap them. A chip glows gold when it sits in its place.</p>`}
        <div class="xq-row">${(z.cc ? CHIP.split('').map((_, k) => k) : order).map((i, k) => `<button type="button" class="xq-l ${i < 0 ? 'no' : ''} ${!z.cc && i >= 0 && CHIP[i] === CHIP[k] ? 'ok' : ''} ${sel === k ? 'sel' : ''}" data-slot="${k}" ${z.cc ? 'disabled' : ''}>${i < 0 ? '?' : CHIP[i]}</button>`).join('')}</div>
        ${solved ? `<p class="xq-done">The chips click into place.${cineOn() ? '' : ' Try it as a code.'}</p>` : ''}
        ${cineOn() && solved ? '<button class="btn xq-go xq-go-chip" type="button" data-xq-go="chip">Cash the chips</button>' : ''}</div>
      ${kyHtml(ksel)}
      ${xqTester() && !xqLive() ? `<div class="xq-jsec xq-test"><h3>Tester tools</h3><p>Only on tester devices. Reset puts every piece back in hiding (your unlocked codes and rewards stay).</p>
        <div class="xq-tbtns"><button class="btn" type="button" data-xq-t="chip">Play chip find</button><button class="btn" type="button" data-xq-t="holo">Play holocron find</button><button class="btn" type="button" data-xq-t="reset">Reset pieces</button></div></div>` : ''}
      <div class="modal-actions">${UI.codeEntry ? '<button class="btn" type="button" data-jcode>Enter a code</button>' : ''}<button class="btn btn-primary" type="button" data-jx>Close</button></div>`;
  };
  paint();
  m.root.addEventListener('click', (e) => {
    if (e.target.closest('[data-jx]')) return m.close();
    if (e.target.closest('[data-jcode]')) { m.close(); const st = document.querySelector('.settings-modal [data-close]'); if (st) st.click(); return UI.codeEntry(); }
    const t = e.target.closest('[data-xq-t]');
    if (t && xqTester()) {
      const k = t.dataset.xqT;
      if (k === 'reset') { delete z.cf; delete z.ca; z.hf = []; Player.save(); sel = -1; paint(); UI.toast('Pieces reset: they\'re hiding around the game again.'); return; }
      m.close();
      const st = document.querySelector('.settings-modal [data-close]');
      if (st) st.click();
      // Plays the scene for a piece you don't have yet (or a random one).
      if (k === 'chip') { const left = CHIP.split('').map((_, i) => i).filter((i) => !chipFound().includes(i)); const i = left.length ? left[0] : 0; setTimeout(() => cineChip(i, null), 250); }
      else { const left = WORD.split('').map((_, i) => i).filter((i) => !found().includes(i)); const i = left.length ? left[0] : 0; setTimeout(() => cineHolo(i, null), 250); }
      return;
    }
    // A finished puzzle enters its own code: same result and scene as typing it.
    const go = e.target.closest('[data-xq-go]');
    if (go) {
      m.close();
      const st = document.querySelector('.settings-modal [data-close]');
      if (st) st.click();
      if (H.redeem) H.redeem(go.dataset.xqGo === 'holo' ? WORD : go.dataset.xqGo === 'ky' ? KY : CHIP);
      return;
    }
    const kb = e.target.closest('[data-kslot]');
    if (kb && !z.kc) {
      const k = Number(kb.dataset.kslot);
      if (ksel < 0) ksel = k;
      else { const o = kyOrder(); const a = ksel; [o[a], o[k]] = [o[k], o[a]]; ksel = -1; Player.save(); if (root.Sound) root.Sound.play(o[k] === k || o[a] === a ? 'heal' : 'click'); }
      paint();
      return;
    }
    const b = e.target.closest('[data-slot]');
    if (!b || z.cc) return;
    const k = Number(b.dataset.slot);
    if (sel < 0) sel = k;
    else {
      const o = chipOrder();
      [o[sel], o[k]] = [o[k], o[sel]];
      sel = -1;
      Player.save();
      if (root.Sound) root.Sound.play('click');
    }
    paint();
  });
}
// The journal button sits under Enter a code once you've found any fragment.
function placeJournal() {
  const host = document.querySelector('.settings-modal [data-code-entry]');
  if (!host || host.parentElement.querySelector('[data-xq-journal]')) return;
  const z = Z();
  if (!found().length && !chipFound().length && !z.hp && !(kyOn() && (kyFound().length || z.kc)) && !(xqTester() && !xqLive())) return;
  const b = el('<button class="btn" type="button" data-xq-journal>Seeker\'s Codex</button>');
  b.addEventListener('click', (e) => { e.stopPropagation(); journal(); });
  host.insertAdjacentElement('afterend', b);
}
let chipTick = null;
// Throttled, not debounced: screens with constant small changes still get a pass.
new MutationObserver(() => { if (chipTick) return; chipTick = setTimeout(() => { chipTick = null; placeChips(); placeKy(); placeJournal(); }, root.Perf && root.Perf.saver && root.Perf.saver() ? 3000 : 260); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
root.__xq.chips = () => { delete Z().cf; delete Z().ca; Player.save(); placeChips(); };
root.__xq.journal = () => journal();
// The profile shows a Codex button once there's anything in it (same rule as Settings).
root.__xq.foundCount = () => found().length + chipFound().length + (kyOn() ? kyFound().length : 0);
root.__xq.hasCodex = () => { const z = Z(); return !!(found().length || chipFound().length || z.hp || (kyOn() && (kyFound().length || z.kc)) || (xqTester() && !xqLive())); };


// ---------- find moments (preview: testers only until approved) ----------
// Each puzzle gets its own short scene when you pick up a piece. The piece
// flies from where you found it to the middle of the screen, does its thing,
// then the puzzle's row slides up and the new letter drops into its place,
// so you see everything you have so far. Tap to skip. Only transforms and
// opacity move, so it stays smooth on phones.
// Approved and live for everyone (Nov 1, 2026); the tester codes are retired.
const xqLive = () => true;
const xqTester = () => { try { return localStorage.getItem('swcg-xq-test') === '1'; } catch (e) { return false; } };
const cineOn = () => xqLive() || xqTester();
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.xc { position: fixed; inset: 0; z-index: 420; overflow: hidden; display: grid; place-items: center; cursor: pointer; animation: fade-in .25s; contain: strict; }
.xc.out { opacity: 0; transition: opacity .35s; }
.xc-hint { display: block; margin-bottom: 6px; font-style: italic; color: #ffe8a0; }
.xc-bg { position: absolute; inset: 0; }
.xc.k-chip .xc-bg { background: radial-gradient(circle at 50% 42%, #3a2406 0, #120a02 45%, #040201 80%); }
.xc.k-holo .xc-bg { background: radial-gradient(circle at 50% 42%, #0c2c52 0, #06142a 45%, #010309 80%); }
.xc-stage { position: absolute; left: 50%; top: 40%; width: 0; height: 0; }
.xc-hero { position: absolute; left: 0; top: 0; will-change: transform; }
.xc-row { position: absolute; left: 50%; bottom: max(14%, 90px); transform: translate(-50%, 40px); opacity: 0; display: grid; grid-template-columns: repeat(10, clamp(26px, 8vw, 44px)); gap: clamp(3px, 1vw, 6px); }
.xc-row.on { transition: transform .45s cubic-bezier(.2,.9,.3,1.1), opacity .35s; transform: translate(-50%, 0); opacity: 1; }
.xc-t { height: clamp(34px, 10vw, 52px); border-radius: 9px; display: grid; place-items: center; align-content: center; font: 800 clamp(15px, 4.6vw, 22px) var(--font-display); line-height: 1; }
.xc-t small { font-size: 8px; letter-spacing: .06em; opacity: .7; margin-top: 2px; font-weight: 600; }
.k-chip .xc-t { border: 1px solid #6a4a10; background: linear-gradient(180deg, #3a2806, #1c1404); color: #fff3c4; }
.k-holo .xc-t { border: 1px solid #2a5a8a; background: #0a1a30; color: #e8f8ff; }
.xc-t.no { color: transparent; }
.k-chip .xc-t.no { border-style: dashed; }
.k-holo .xc-t.no { border-style: dashed; }
.xc-t.land { animation: xc-land .5s cubic-bezier(.2,1.6,.4,1); }
.k-chip .xc-t.land { box-shadow: 0 0 22px #ffcf4a; border-color: #ffcf4a; }
.k-holo .xc-t.land { box-shadow: 0 0 22px #7cd0ff; border-color: #bfe8ff; }
@keyframes xc-land { 0% { transform: scale(1.5); } 100% { transform: none; } }
.xc-cap { position: absolute; left: 0; right: 0; bottom: max(7%, 46px); margin: 0; text-align: center; font-size: 12px; letter-spacing: .26em; text-transform: uppercase; opacity: 0; transition: opacity .4s; }
.xc-cap.on { opacity: 1; }
.k-chip .xc-cap { color: #ffd98a; } .k-holo .xc-cap { color: #9fd4ff; }
.xc-cap b { display: block; font-size: 11px; letter-spacing: .12em; color: #8a8070; margin-top: 4px; font-weight: 600; }
.k-holo .xc-cap b { color: #6a8ab0; }
.xc-done { display: block; margin-top: 8px; letter-spacing: .1em; color: #4ade80 !important; }
/* Credit chip: spins in like a flipped coin, bounces twice (da, da), then dings. */
.xc-chip { position: absolute; width: clamp(150px, 42vw, 220px); aspect-ratio: 60 / 36; margin: calc(clamp(150px, 42vw, 220px) * -.3) 0 0 calc(clamp(150px, 42vw, 220px) * -.5); animation: xc-chip-bounce 1.15s .55s both; }
.xc-chip svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 8px 24px rgba(0,0,0,.6)) drop-shadow(0 0 18px rgba(255, 185, 56, .5)); }
.xc-chip .xc-spin { width: 100%; height: 100%; animation: xc-flip .65s cubic-bezier(.3,.6,.3,1) both; }
@keyframes xc-flip { from { transform: rotateY(1080deg) scale(.4); } to { transform: none; } }
@keyframes xc-chip-bounce { 0% { transform: none; } 14% { transform: translateY(-18px) rotate(-4deg); } 28% { transform: none; } 42% { transform: translateY(-10px) rotate(3deg); } 56% { transform: none; } 100% { transform: none; } }
.xc-chip b { position: absolute; left: 69.5%; top: 47%; transform: translate(-50%, -50%) scale(2.4); opacity: 0; font: 800 clamp(30px, 9vw, 48px)/1 var(--font-display); color: #fff3c4; text-shadow: 0 2px 0 #3a2402, 0 0 10px rgba(255, 220, 120, .6); animation: xc-stamp .3s 1.3s cubic-bezier(.2,1.5,.4,1) forwards; }
@keyframes xc-stamp { to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
.xc-ring { position: absolute; left: 0; top: 0; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 50%; border: 3px solid #ffcf4a; opacity: 0; animation: xc-ring .7s 1.35s ease-out forwards; }
.xc-ring.r2 { animation-delay: 1.48s; border-color: #fff3c4; }
@keyframes xc-ring { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(18); } }
.xc-spark { position: absolute; left: 0; top: 0; width: 6px; height: 6px; margin: -3px; border-radius: 50%; background: #ffe08a; opacity: 0; animation: xc-spark .8s calc(1.35s + var(--d)) ease-out forwards; }
@keyframes xc-spark { 0% { opacity: 1; transform: none; } 100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(-1 * var(--r))); } }
/* Holocron: settles in, rune rings wake, the faces open and the letter rises out. */
.xc-holo { position: absolute; width: clamp(130px, 36vw, 190px); aspect-ratio: 1; margin: calc(clamp(130px, 36vw, 190px) * -.5) 0 0 calc(clamp(130px, 36vw, 190px) * -.5); }
.xc-holo svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 0 12px rgba(74, 168, 255, .55)); }
.xc-holo .xh-body { animation: xc-hover 2.4s .6s ease-in-out infinite; transform-origin: 50% 50%; }
@keyframes xc-hover { 50% { transform: translateY(-6px); } }
.xc-holo .xh-lid { transform-origin: var(--ox) var(--oy); animation: xc-open .7s 1.25s cubic-bezier(.3,.8,.3,1.2) forwards; }
@keyframes xc-open { to { transform: rotate(var(--rot)) translate(var(--tx), var(--ty)); opacity: .85; } }
.xc-holo .xh-core { opacity: .3; animation: xc-core .6s 1.3s forwards; transform-origin: 50px 50px; }
@keyframes xc-core { to { opacity: 1; transform: scale(1.6); } }
.xc-runes { position: absolute; left: 0; top: 0; width: clamp(260px, 80vw, 420px); aspect-ratio: 1; margin: calc(clamp(260px, 80vw, 420px) * -.5) 0 0 calc(clamp(260px, 80vw, 420px) * -.5); opacity: 0; animation: xc-show .8s .5s forwards; pointer-events: none; }
@keyframes xc-show { to { opacity: 1; } }
.xc-runes svg { width: 100%; height: 100%; display: block; }
.xc-runes .rr1 { animation: xc-rot 14s linear infinite; transform-origin: 50% 50%; }
.xc-runes .rr2 { animation: xc-rot 22s linear infinite reverse; transform-origin: 50% 50%; }
@keyframes xc-rot { to { transform: rotate(360deg); } }
.xc-beam { position: absolute; left: 0; top: 0; width: clamp(60px, 18vw, 100px); height: 46vh; margin-left: calc(clamp(60px, 18vw, 100px) * -.5); transform-origin: 50% 100%; transform: translateY(-100%) scaleY(0); background: linear-gradient(0deg, rgba(160, 220, 255, .55), transparent); clip-path: polygon(35% 100%, 65% 100%, 100% 0, 0 0); animation: xc-beam .6s 1.4s ease-out forwards; }
@keyframes xc-beam { to { transform: translateY(-100%) scaleY(1); } }
.xc-glyph { position: absolute; left: 0; top: 0; opacity: 0; transform: translate(-50%, -50%) scale(.4); text-align: center; animation: xc-rise .7s 1.55s cubic-bezier(.2,1.2,.4,1) forwards; }
.xc-glyph b { display: block; font: 800 clamp(56px, 18vmin, 104px)/1 var(--font-display); color: #e8f8ff; text-shadow: 0 0 26px #4aa8ff, 0 0 60px #4aa8ff; }
.xc-glyph small { display: block; font: 700 13px var(--font-display); letter-spacing: .3em; color: #9fd4ff; margin-top: 2px; }
@keyframes xc-rise { to { opacity: 1; transform: translate(-50%, calc(-50% - clamp(80px, 22vmin, 130px))) scale(1); } }
.xc-mote { position: absolute; left: 0; top: 0; width: 4px; height: 4px; margin: -2px; border-radius: 50%; background: #bfe8ff; opacity: 0; animation: xc-mote 1.6s calc(.4s + var(--d)) ease-in forwards; }
@keyframes xc-mote { 0% { opacity: 0; transform: rotate(var(--a)) translateY(calc(-1 * var(--r))); } 30% { opacity: 1; } 100% { opacity: 0; transform: none; } }
@media (prefers-reduced-motion: reduce) { .xc *, .xc { animation-duration: .01s !important; animation-delay: 0s !important; transition: none !important; } }
` }));

const bigChip = () => `<svg viewBox="0 0 60 36" aria-hidden="true"><defs>
  <linearGradient id="xcg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".35" stop-color="#f2be3e"/><stop offset=".7" stop-color="#c88a14"/><stop offset="1" stop-color="#8a5a06"/></linearGradient>
  <linearGradient id="xcg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a06"/><stop offset="1" stop-color="#c88a14"/></linearGradient></defs>
  <rect x="1.5" y="2.5" width="57" height="31" rx="7" fill="#5a3a04"/>
  <rect x="1" y="1.5" width="57" height="31" rx="7" fill="url(#xcg1)" stroke="#6a4206" stroke-width="1"/>
  <rect x="4" y="4.5" width="51" height="25" rx="4.5" fill="none" stroke="#fff6c8" stroke-width=".6" opacity=".6"/>
  <rect x="7.5" y="10" width="14" height="13" rx="2.4" fill="#d9a22a" stroke="#6a4206" stroke-width=".8"/>
  <path d="M7.5 14.5 H12 M7.5 18.5 H12 M17 14.5 H21.5 M17 18.5 H21.5 M12 10 V23 M17 10 V23" stroke="#6a4206" stroke-width=".7"/>
  <rect x="31" y="7.5" width="21" height="19" rx="3" fill="url(#xcg2)" stroke="#5a3a04" stroke-width=".8"/>
  <rect x="31.6" y="8.1" width="19.8" height="17.8" rx="2.6" fill="none" stroke="#fff3b8" stroke-width=".4" opacity=".5"/>
  <path d="M7 27.5 H24" stroke="#6a4206" stroke-width=".9" stroke-linecap="round" opacity=".6"/>
  <text x="7.5" y="7.6" font-size="2.6" font-weight="800" fill="#6a4206" font-family="Oxanium, sans-serif" letter-spacing=".3">HUTT CARTEL · 1,000</text>
  <path d="M5 3.5 L26 3.5" stroke="#fff" stroke-width="1.2" opacity=".55" stroke-linecap="round"/></svg>`;
const holoSvg = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="xh-body">
  <circle cx="50" cy="50" r="40" fill="#4aa8ff" opacity=".12"/>
  <circle class="xh-core" cx="50" cy="50" r="10" fill="#e8f8ff"/>
  <g stroke="#9fe0ff" stroke-width="1.6" stroke-linejoin="round">
    <path class="xh-lid" style="--ox:50px;--oy:8px;--rot:-28deg;--tx:-8px;--ty:-14px" d="M50 8 L86 29 L50 50 L14 29Z" fill="#12406e"/>
    <path class="xh-lid" style="--ox:14px;--oy:71px;--rot:24deg;--tx:-16px;--ty:6px" d="M14 29 L50 50 L50 92 L14 71Z" fill="#0c2c50"/>
    <path class="xh-lid" style="--ox:86px;--oy:71px;--rot:-24deg;--tx:16px;--ty:6px" d="M86 29 L50 50 L50 92 L86 71Z" fill="#0a2442"/>
  </g>
  <g fill="none" stroke="#bfe8ff" stroke-width=".7" opacity=".75">
    <path d="M50 16 L72 29 L50 42 L28 29Z"/><path d="M50 22 L62 29 L50 36 L38 29Z" opacity=".7"/>
    <path d="M20 37 L44 51 L44 80 L20 66Z"/><path d="M26 47 L38 54 M26 54 L38 61 M32 44 V74" opacity=".7"/>
    <path d="M80 37 L56 51 L56 80 L80 66Z"/><circle cx="68" cy="58.5" r="5" opacity=".8"/><circle cx="68" cy="58.5" r="2" fill="#bfe8ff"/></g>
  <g fill="#e8f8ff"><circle cx="50" cy="8" r="1.8"/><circle cx="86" cy="29" r="1.8"/><circle cx="14" cy="29" r="1.8"/><circle cx="14" cy="71" r="1.8"/><circle cx="86" cy="71" r="1.8"/><circle cx="50" cy="92" r="1.8"/></g>
</g></svg>`;
const runesSvg = () => {
  const ticks = (r, n, len) => Array.from({ length: n }, (_, k) => `<line x1="100" y1="${100 - r}" x2="100" y2="${100 - r + len}" transform="rotate(${(k * 360) / n} 100 100)"/>`).join('');
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#7cd0ff">
    <g class="rr1" opacity=".55"><circle cx="100" cy="100" r="92" stroke-width=".8" stroke-dasharray="2 5"/><g stroke-width="1.2">${ticks(92, 24, 6)}</g></g>
    <g class="rr2" opacity=".4"><circle cx="100" cy="100" r="74" stroke-width="1.4" stroke-dasharray="18 6 2 6"/><g stroke-width="1">${ticks(74, 10, -8)}</g></g>
    <circle cx="100" cy="100" r="58" stroke-width=".6" opacity=".35"/></g></svg>`;
};

// A one-off line shown above the next find scene's caption (the guided finds).
const HINT = { v: null };
function cine(kind, opts) {
  const hint = HINT.v; HINT.v = null;
  const row = opts.row.map((t, k) => `<span class="xc-t ${t.ch ? '' : 'no'}" data-k="${k}">${t.ch || '?'}${t.sub ? `<small>${t.sub}</small>` : ''}</span>`).join('');
  const node = el(`<div class="xc k-${kind}" role="dialog" aria-label="${esc(opts.label)}"><div class="xc-bg"></div>
    <div class="xc-stage"><div class="xc-hero">${opts.hero}</div>${opts.fx || ''}</div>
    <div class="xc-row">${row}</div><p class="xc-cap">${hint ? `<span class="xc-hint">${hint}</span>` : ''}${opts.cap}</p></div>`);
  document.body.appendChild(node);
  const hero = node.querySelector('.xc-hero');
  const stage = node.querySelector('.xc-stage');
  // Fly in from the spot where the piece was found.
  if (opts.from && motion()) {
    const c = stage.getBoundingClientRect();
    const dx = opts.from.left + opts.from.width / 2 - c.left;
    const dy = opts.from.top + opts.from.height / 2 - c.top;
    hero.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.12)`, opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(() => { if (node.isConnected) fn(); }, motion() ? ms : Math.min(ms, 200)));
  (opts.sounds || []).forEach(([ms, name]) => at(ms, () => root.Sound && root.Sound.play(name)));
  // The row comes up, then the letter drops into its place.
  at(opts.rowAt, () => node.querySelector('.xc-row').classList.add('on'));
  at(opts.rowAt + 450, () => {
    const slot = node.querySelector(`.xc-t[data-k="${opts.slot}"]`);
    const src = node.querySelector(opts.flyFrom);
    if (!slot) return;
    const land = () => { slot.classList.remove('no'); slot.classList.add('land'); slot.firstChild.textContent = opts.letter; if (root.Sound) root.Sound.play(opts.landSound || 'click'); node.querySelector('.xc-cap').classList.add('on'); };
    if (!src || !motion()) return land();
    const a = src.getBoundingClientRect();
    const b = slot.getBoundingClientRect();
    const ghost = el(`<span class="xc-t" style="position:fixed;left:${a.left + a.width / 2 - b.width / 2}px;top:${a.top + a.height / 2 - b.height / 2}px;width:${b.width}px;height:${b.height}px;z-index:2">${opts.letter}</span>`);
    node.appendChild(ghost);
    const hide = src.closest('.xc-glyph') || src;
    hide.style.visibility = 'hidden'; // its rise animation holds opacity, so hide it this way
    ghost.animate([{ transform: 'scale(1.6)' }, { transform: `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(1)` }], { duration: 520, easing: 'cubic-bezier(.4,.1,.3,1)' }).onfinish = () => { ghost.remove(); land(); };
  });
  const close = () => { if (node.classList.contains('out')) return; timers.forEach(clearTimeout); node.classList.add('out'); setTimeout(() => { node.remove(); if (opts.onClose) opts.onClose(); }, 350); };
  node.addEventListener('click', close);
  at(opts.rowAt + 3600, close);
}

function cineChip(i, from, onClose) {
  const order = chipOrder();
  const f = chipFound();
  // (A tester replay can show a chip you haven't found: it borrows the first open spot.)
  const slot = order.indexOf(i) >= 0 ? order.indexOf(i) : Math.max(0, order.indexOf(-1));
  const row = order.map((k) => ({ ch: k >= 0 && k !== i ? CHIP[k] : '' }));
  const sparks = Array.from({ length: 14 }, (_, k) => `<i class="xc-spark" style="--a:${k * (360 / 14)}deg;--r:${90 + (k % 3) * 30}px;--d:${(k % 4) * 0.03}s"></i>`).join('');
  const done = f.length >= CHIP.length;
  cine('chip', {
    label: "Vekko's hot chip", letter: CHIP[i], slot, row, from, onClose, rowAt: 2000, flyFrom: '.xc-chip b',
    hero: `<div class="xc-chip"><div class="xc-spin">${bigChip()}</div><b>${CHIP[i]}</b></div>`,
    fx: `<i class="xc-ring"></i><i class="xc-ring r2"></i>${sparks}`,
    // da… da… ding!
    sounds: [[620, 'click'], [790, 'click'], [1320, 'coins'], [1360, 'reveal_rare']], landSound: 'coins',
    cap: `Vekko's hot chip · ${f.length} of ${CHIP.length}<b>Tap two chips in your Seeker's Codex to swap them</b>${done ? '<span class="xc-done">Every chip found. Put them in order.</span>' : ''}`,
  });
}

function cineHolo(i, from, onClose) {
  const f = found();
  const row = WORD.split('').map((ch, k) => ({ ch: f.includes(k) && k !== i ? ch : '', sub: ROMAN[k] }));
  const motes = Array.from({ length: 18 }, (_, k) => `<i class="xc-mote" style="--a:${k * 20}deg;--r:${120 + (k % 4) * 30}px;--d:${(k % 6) * 0.08}s"></i>`).join('');
  const done = f.length >= WORD.length;
  cine('holo', {
    label: 'Holocron fragment', letter: WORD[i], slot: i, row, from, onClose, rowAt: 2500, flyFrom: '.xc-glyph b',
    hero: `<div class="xc-holo">${holoSvg()}</div>`,
    fx: `<div class="xc-runes">${runesSvg()}</div>${motes}<div class="xc-beam"></div><div class="xc-glyph"><b>${WORD[i]}</b><small>${ROMAN[i]}</small></div>`,
    sounds: [[300, 'glitch'], [1250, 'heal'], [1550, 'reveal_rare']], landSound: 'click',
    cap: `The Gatekeeper's Shards · ${f.length} of ${WORD.length}<b>Each shard knows its place</b>${done ? '<span class="xc-done">Every shard found. The holocron is ready.</span>' : ''}`,
  });
}
root.__xq.cineChip = (i = 3) => cineChip(i, null);
root.__xq.cineHolo = (i = 4) => cineHolo(i, null);


// Tester code: plays the chip find, then the holocron find. Records nothing.
const sceneCode = () => String.fromCharCode(80, 76, 65, 89, 83, 67, 69, 78, 69, 83);
const redeemScenes = H.redeem;
H.redeem = (code) => {
  // SEEKERSEYE: switches on the find scenes and the Codex tester tools on this
  // device, then plays both scenes. PLAYSCENES just plays them.
  const all = code === String.fromCharCode(83, 69, 69, 75, 69, 82, 83, 69, 89, 69);
  // Both codes retire when 2.3 is out.
  if ((code !== sceneCode() && !all) || xqLive()) return redeemScenes ? redeemScenes(code) : false;
  if (all) { try { localStorage.setItem('swcg-xq-test', '1'); } catch (e) { /* storage blocked */ } UI.toast('Seeker tools on: find scenes, Codex tester tools and auto-enter.'); }
  const nextOf = (len, have) => { for (let i = 0; i < len; i++) if (!have.includes(i)) return i; return 0; };
  setTimeout(() => cineChip(nextOf(CHIP.length, chipFound()), null, () => setTimeout(() => cineHolo(nextOf(WORD.length, found()), null), 300)), 300);
  return true;
};


// ---------- the singing crystals (2.4) ----------
// Ten Kyber crystals hide around the game, each holding one letter. Like the
// chips, they don't say where they go, but a crystal hums (glows) when it sits
// in its right place in the Seeker's Codex. The finished word is a one-time
// code worth 300 Kyber: about two weeks of daily rewards, or two common Elites.
// Ships with 2.4 (testers: the 2.4 switch).
const kyOn = () => !!(root.Update24 && root.Update24.on());
const KY = String.fromCharCode(73, 76, 85, 77, 67, 65, 86, 69, 82, 78);
const KY_REWARD = 300;
const KY_COLORS = ['#4aa8ff', '#4ade80', '#b77bff', '#ffd23f', '#e8f8ff', '#ff9a3c', '#5ae0ff', '#7dff9a', '#d58bff', '#fff3a0'];
const KY_SPOTS = [
  { at: () => document.querySelector('#screen .versus .vs'), pos: 'right:-14px;top:-6px' },
  { at: () => document.querySelector('#screen .tower-panel'), pos: 'right:10px;bottom:10px' },
  { at: () => document.querySelector('#screen .roster-head'), pos: 'right:-2px;top:-12px' },
  { at: () => document.querySelector('.inspect .power-big'), pos: 'right:-16px;top:2px' },
  { at: () => document.querySelector('.pf-head'), pos: 'right:8px;bottom:4px' },
  { at: () => document.querySelector('.result-modal .result-title'), pos: 'left:6px;top:4px' },
  { at: () => document.querySelector('.ul-head'), pos: 'right:4px;top:4px' },
  { at: () => document.querySelector('.settings-modal .set-head'), pos: 'right:46px;top:6px' },
  { at: () => document.querySelector('.elite-box'), pos: 'right:6px;top:6px' },
  { at: () => document.querySelector('.tm-track .tmt-lbl'), pos: 'left:-4px;top:-14px' },
];
const kyFound = () => { const z = Z(); z.kf = z.kf || []; return z.kf; };
const kyOrder = () => {
  const z = Z();
  if (!Array.isArray(z.ka) || z.ka.length !== KY.length) z.ka = Array(KY.length).fill(-1);
  for (const i of kyFound()) if (!z.ka.includes(i)) { const k = z.ka.indexOf(-1); if (k >= 0) z.ka[k] = i; }
  return z.ka;
};
// A Kyber crystal: a long six-sided prism with lit facets.
const kyCrystal = (c, big) => { const u = `ky${++seq}`; return `<svg viewBox="0 0 20 32" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="#0a1a30"/></linearGradient></defs>
  <path d="M10 0 L18 8 L18 24 L10 32 L2 24 L2 8Z" fill="url(#${u})" stroke="#fff" stroke-opacity=".7" stroke-width="${big ? 0.4 : 0.7}"/>
  <path d="M10 0 L10 32 M2 8 L10 12 L18 8 M2 24 L10 20 L18 24 M10 12 L10 20" stroke="#fff" stroke-opacity=".55" stroke-width=".4" fill="none"/>
  <path d="M4 9 L8 11 L8 22 L4 23Z" fill="#fff" opacity=".35"/></svg>`; };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.xq-kyc { position: absolute; z-index: 30; width: 11px; height: 18px; padding: 0; border: 0; background: none; cursor: pointer; opacity: .36; animation: xq-frag 4.2s ease-in-out infinite; will-change: opacity; }
.xq-kyc svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 0 4px var(--kc)); }
.xq-jsec.ky h3 { color: #9fe8ff; }
.xq-jsec.ky .xq-l { border: 1px solid #1e4a6a; background: linear-gradient(180deg, #0c2236, #050d18); color: #e8f8ff; cursor: pointer; transition: transform .15s, box-shadow .3s; }
.xq-jsec.ky .xq-l.no { color: #24405a; }
.xq-jsec.ky .xq-l.sel { transform: translateY(-5px); border-color: #9fe8ff; }
.xq-jsec.cchip .xq-l.ok { border-color: #ffd23f; color: #fff3c0; box-shadow: 0 0 12px rgba(255, 210, 63, .65), inset 0 0 10px rgba(255, 210, 63, .25); animation: chip-ok 2.4s ease-in-out infinite; }
@keyframes chip-ok { 50% { box-shadow: 0 0 18px rgba(255, 210, 63, .9), inset 0 0 14px rgba(255, 210, 63, .35); } }
.xq-jsec.ky .xq-l.hum { border-color: #7fe0ff; box-shadow: 0 0 12px rgba(127, 224, 255, .65), inset 0 0 10px rgba(127, 224, 255, .25); animation: ky-hum 2.4s ease-in-out infinite; }
@keyframes ky-hum { 50% { box-shadow: 0 0 18px rgba(127, 224, 255, .9), inset 0 0 14px rgba(127, 224, 255, .35); } }
.xq-jsec.ky.solved .xq-l { border-color: #bff2ff; background: linear-gradient(180deg, #1a5a8a, #0c2236); }
.xq-go-ky { border-color: #7fe0ff; color: #cff4ff; box-shadow: 0 0 16px rgba(127, 224, 255, .4); }
.xq-ky-clue { font-style: italic; color: #8fb6d6 !important; }
/* Find scene: the crystal rises out of the dark, turns, splits light, and hums. */
.xc.k-ky .xc-bg { background: radial-gradient(circle at 50% 42%, #0a2a40 0, #04121e 45%, #010407 80%); }
.k-ky .xc-t { border: 1px solid #1e4a6a; background: linear-gradient(180deg, #0c2236, #050d18); color: #e8f8ff; }
.k-ky .xc-t.no { border-style: dashed; }
.k-ky .xc-t.land { box-shadow: 0 0 22px #7fe0ff; border-color: #bff2ff; }
.k-ky .xc-cap { color: #9fe8ff; } .k-ky .xc-cap b { color: #5f86a6; }
.xc-kc { position: absolute; width: clamp(70px, 20vw, 110px); aspect-ratio: 20 / 32; margin: calc(clamp(70px, 20vw, 110px) * -.8) 0 0 calc(clamp(70px, 20vw, 110px) * -.5); animation: xc-krise 1s cubic-bezier(.2,.9,.3,1.1) both; }
.xc-kc .xc-kspin { width: 100%; height: 100%; animation: xc-kturn 1.6s .2s cubic-bezier(.3,.7,.3,1) both, xc-hover 2.6s 1.8s ease-in-out infinite; }
.xc-kc svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 0 16px var(--kc)) drop-shadow(0 0 40px var(--kc)); }
@keyframes xc-krise { from { opacity: 0; transform: translateY(40vh) scale(.6); } to { opacity: 1; transform: none; } }
@keyframes xc-kturn { from { transform: rotateY(720deg); } to { transform: none; } }
.xc-prism { position: absolute; left: 0; top: 0; width: 0; height: 0; }
.xc-prism i { position: absolute; left: -6px; top: 0; width: 12px; height: 46vmax; transform-origin: 50% 0; transform: rotate(var(--a)) scaleY(0); background: linear-gradient(180deg, var(--c), transparent 80%); opacity: .55; filter: blur(2px); animation: xc-beamk .7s calc(1.2s + var(--d)) cubic-bezier(.2,.8,.3,1) forwards; }
@keyframes xc-beamk { to { transform: rotate(var(--a)) scaleY(1); } }
.xc-hum { position: absolute; left: 0; top: 0; width: 30px; height: 30px; margin: -15px; border-radius: 50%; border: 2px solid var(--kc); opacity: 0; animation: xc-hum 1.6s calc(1.3s + var(--d)) ease-out infinite; }
@keyframes xc-hum { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(9); } }
.xc-kglyph { position: absolute; left: 0; top: 0; opacity: 0; transform: translate(-50%, -50%) scale(.3); animation: xc-rise .7s 1.7s cubic-bezier(.2,1.2,.4,1) forwards; }
.xc-kglyph b { display: block; font: 800 clamp(56px, 18vmin, 104px)/1 var(--font-display); color: #f0fbff; text-shadow: 0 0 26px var(--kc), 0 0 60px var(--kc); }
/* Cashing in: the crystals circle, fuse, and a blade ignites. */
.feat-cine.xq-ky { background: #02060c; }
.ky-cave { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, #12324a 0, #061624 45%, #010409 85%); }
.ky-cave svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.ky-orbit { position: absolute; left: 50%; top: 42%; width: 0; height: 0; animation: ky-spin 3.2s cubic-bezier(.5,0,.7,1) forwards; }
@keyframes ky-spin { to { transform: rotate(900deg); } }
.ky-orbit span { position: absolute; width: clamp(16px, 4.4vmin, 26px); aspect-ratio: 20 / 32; margin: -16px 0 0 -10px; transform: rotate(var(--a)) translateY(calc(-1 * clamp(80px, 26vmin, 150px))); animation: ky-in 3.2s cubic-bezier(.6,0,.8,.6) forwards; }
.ky-orbit span svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 0 8px var(--kc)); }
@keyframes ky-in { 0% { opacity: 0; } 15% { opacity: 1; } 90% { opacity: 1; transform: rotate(var(--a)) translateY(0) scale(.6); } 100% { opacity: 0; transform: rotate(var(--a)) translateY(0) scale(.2); } }
.ky-flash { position: absolute; inset: 0; background: radial-gradient(circle at 50% 42%, #fff, #7fe0ff 20%, transparent 60%); opacity: 0; animation: ky-flash .9s 3.1s ease-out forwards; }
@keyframes ky-flash { 0% { opacity: 0; } 25% { opacity: 1; } 100% { opacity: 0; } }
.ky-saber { position: absolute; left: 50%; top: 42%; width: clamp(16px, 3.6vmin, 22px); transform: translate(-50%, 0) rotate(-8deg); transform-origin: 50% 0; opacity: 0; animation: cc-in .3s 3.3s forwards; }
.ky-hilt { height: clamp(60px, 15vmin, 90px); border-radius: 4px; background: linear-gradient(90deg, #4a4f5a, #d9dde4 40%, #6a707c 70%, #2a2e36); box-shadow: inset 0 6px 0 #1a1c22, inset 0 -10px 0 #1a1c22; }
.ky-blade { position: absolute; left: 50%; bottom: 100%; width: 70%; height: clamp(160px, 40vmin, 300px); transform: translateX(-50%) scaleY(0); transform-origin: 50% 100%; border-radius: 99px 99px 4px 4px; background: linear-gradient(90deg, #7fe0ff, #fff 45%, #fff 55%, #7fe0ff); box-shadow: 0 0 14px #7fe0ff, 0 0 40px #4aa8ff, 0 0 90px #4aa8ff; animation: ky-ignite .5s 3.6s cubic-bezier(.2,.9,.3,1) forwards; }
@keyframes ky-ignite { to { transform: translateX(-50%) scaleY(1); } }
.ky-count { position: absolute; top: 12%; left: 0; right: 0; text-align: center; z-index: 3; font: 800 clamp(42px, 11vmin, 88px) var(--font-display); color: #bff2ff; text-shadow: 0 0 24px rgba(127, 224, 255, .7), 0 3px 0 #0a3050; opacity: 0; animation: cc-in .4s 3.7s forwards; }
.ky-kick { position: absolute; top: 7%; left: 0; right: 0; text-align: center; font-family: var(--font-display); letter-spacing: .4em; font-size: clamp(11px, 2vw, 14px); color: #9fe8ff; opacity: 0; animation: jp-sub .5s .3s forwards; }
@media (prefers-reduced-motion: reduce) { .ky-orbit, .ky-orbit span { animation-duration: .01s !important; } }
` }));

function kyHtml(sel) {
  const z = Z();
  if (!kyOn() || (!kyFound().length && !z.kc)) return '';
  const order = kyOrder();
  const solved = !z.kc && order.every((i, k) => i === k);
  return `<div class="xq-jsec ky ${solved || z.kc ? 'solved' : ''}"><h3>The Singing Crystals</h3>
    ${z.kc ? '<p class="xq-done">Attuned. The crystals sing for you.</p>' : `<p>${kyFound().length} of ${KY.length} found. Tap two crystals to swap them. A crystal hums when it sits in its place.</p><p class="xq-ky-clue">Every Jedi's first crystal came from the same frozen world, deep underground.</p>`}
    <div class="xq-row">${(z.kc ? KY.split('').map((_, k) => k) : order).map((i, k) => `<button type="button" class="xq-l ${i < 0 ? 'no' : ''} ${!z.kc && i === k ? 'hum' : ''} ${sel === k ? 'sel' : ''}" data-kslot="${k}" ${z.kc ? 'disabled' : ''}>${i < 0 ? '?' : KY[i]}</button>`).join('')}</div>
    ${solved ? '<p class="xq-done">Every crystal hums as one.</p><button class="btn xq-go xq-go-ky" type="button" data-xq-go="ky">Attune the crystals</button>' : ''}</div>`;
}

function cineKy(i, from, onClose, letterOverride) {
  const order = kyOrder();
  const f = kyFound();
  const c = KY_COLORS[i % KY_COLORS.length];
  const letter = letterOverride || KY[i];
  const slot = order.indexOf(i) >= 0 ? order.indexOf(i) : Math.max(0, order.indexOf(-1));
  const row = order.map((k) => ({ ch: !letterOverride && k >= 0 && k !== i ? KY[k] : '' }));
  const beams = KY_COLORS.slice(0, 7).map((bc, k) => `<i style="--a:${-60 + k * 20}deg;--c:${bc};--d:${k * 0.04}s"></i>`).join('');
  const hums = [0, 0.5, 1].map((d) => `<i class="xc-hum" style="--d:${d}s"></i>`).join('');
  const done = f.length >= KY.length;
  cine('ky', {
    label: 'Kyber crystal', letter, slot, row, from, onClose, rowAt: 2500, flyFrom: '.xc-kglyph b',
    hero: `<div class="xc-kc" style="--kc:${c}"><div class="xc-kspin">${kyCrystal(c, true)}</div></div>`,
    fx: `<div class="xc-prism">${beams}</div><div style="--kc:${c}">${hums}</div><div class="xc-kglyph" style="--kc:${c}"><b>${letter}</b></div>`,
    sounds: [[150, 'whoosh'], [900, 'heal'], [1250, 'ignite'], [1700, 'reveal_rare']], landSound: 'click',
    cap: `The Singing Crystals · ${f.length} of ${KY.length}<b>It remembers the cold</b>${done ? '<span class="xc-done">Every crystal found. Help them sing together.</span>' : ''}`,
  });
}

function collectKy(i, from) {
  const f = kyFound();
  if (f.includes(i)) return;
  f.push(i);
  kyOrder();
  Player.save();
  cineKy(i, from);
}

function placeKy() {
  const z = Z();
  if (!kyOn() || z.kc || !Player.state || (Player.tutorialPending && Player.tutorialPending())) return;
  const f = kyFound();
  KY_SPOTS.forEach((sp, i) => {
    if (f.includes(i)) return;
    const host = sp.at();
    if (!host || host.querySelector(`.xq-kyc[data-k="${i}"]`)) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const b = el(`<button class="xq-kyc" type="button" data-k="${i}" aria-label="?" style="${sp.pos};--kc:${KY_COLORS[i]}">${kyCrystal(KY_COLORS[i])}</button>`);
    b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); const r = b.getBoundingClientRect(); b.remove(); collectKy(i, r); });
    host.appendChild(b);
  });
}

const FEAT_KY = { id: 'xq_ky', secret: true, tier: 5, icon: 'spark', name: 'Attuned', desc: 'Found ten singing Kyber crystals and taught them one song', have: 1, need: 1 };
H.feats.push((st) => ((st.z || {}).kc ? [FEAT_KY] : []));
H.crests.xq_ky = () => {
  const u = `xk${++seq}`;
  const ring = KY_COLORS.slice(0, 8).map((c, k) => `<g transform="rotate(${k * 45}) translate(0,-50) scale(.9) translate(-10,-16)"><path d="M10 0 L18 8 L18 24 L10 32 L2 24 L2 8Z" fill="${c}" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/></g>`).join('');
  return frame(u, `<g>${anim.spin(30)}${ring}</g><rect x="-5" y="-6" width="10" height="34" rx="2" fill="#c9ced8"/><rect x="-3.5" y="-56" width="7" height="50" rx="3.5" fill="#bff2ff" filter="url(#${u}f)">${anim.fade('1;.7;1', 1.6)}</rect>`, 'ATTUNED', { glow: '#7fe0ff', core: '#06223a', tail: '#0a3a5a' });
};
const sceneKY = (x) => {
  const orbit = KY_COLORS.map((c, k) => `<span style="--a:${k * 36}deg;--kc:${c}">${kyCrystal(c)}</span>`).join('');
  const ice = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#0e2a40" opacity=".9">${Array.from({ length: 16 }, (_, k) => `<path d="M${k * 26} 0 L${k * 26 + 13} ${30 + (k * 37) % 50} L${k * 26 + 26} 0Z"/>`).join('')}</g><g fill="#0a2236">${Array.from({ length: 12 }, (_, k) => `<path d="M${k * 36} 300 L${k * 36 + 18} ${240 - (k * 29) % 50} L${k * 36 + 36} 300Z"/>`).join('')}</g></svg>`;
  const stage = `<div class="ky-cave">${ice}</div><div class="ky-kick">THE CRYSTALS SING</div><div class="ky-orbit">${orbit}</div><div class="ky-flash"></div>
    <div class="ky-saber"><div class="ky-blade"></div><div class="ky-hilt"></div></div><div class="ky-count">+0 Kyber</div>`;
  const setup = (node, go) => {
    const count = node.querySelector('.ky-count');
    setTimeout(() => {
      const t0 = performance.now();
      const step = (now) => { if (!node.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / 1400)); count.textContent = `+${Math.round(KY_REWARD * (1 - Math.pow(1 - k, 3)))} Kyber`; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, 3700);
    setTimeout(go, 6200);
  };
  return scene(x, 'xq-ky', stage, null, null, (S, at) => {
    at(200, () => S.play('whoosh')); at(900, () => S.play('heal')); at(2000, () => S.play('heal'));
    at(3100, () => S.play('burst')); at(3600, () => S.play('ignite')); at(3900, () => S.play('saber')); at(4200, () => S.play('jackpot'));
  }, 'Secret achievement', setup);
};
H.scenes.xq_ky = (x) => sceneKY(x);
const redeemKy = H.redeem;
H.redeem = (code) => {
  if (code !== KY || !kyOn()) return redeemKy ? redeemKy(code) : false;
  const z = Z();
  if (z.kc) { UI.toast('These crystals already sing for you.'); return true; }
  z.kc = 1;
  Player.state.crystals += KY_REWARD;
  Player.save();
  UI.markFeatSeen('xq_ky');
  later(() => sceneKY(FEAT_KY).then(() => UI.updateWallet()));
  return true;
};
root.__xq.ky = () => sceneKY(FEAT_KY);
root.__xq.cineKy = (i = 2, letter) => cineKy(i, null, null, letter);
root.__xq.kyReset = () => { const z = Z(); delete z.kf; delete z.ka; delete z.kc; Player.save(); };


// ---------- a right guess before every piece is found ----------
// Enter the right word early and the missing pieces come to you instead, one
// at a time, each with its own find scene and a line about where it hid.
// Then the reward plays as usual.
{
  const SHARD_LINES = [
    'I sense some knowledge… it was orbiting the Galaxy map.',
    'This one hid in your Collection. Knowledge loves good company.',
    'Found by the daily reward. It showed up every single day.',
    'By your squad screen. It wanted to join the team.',
    'On your profile. It knew you better than you thought.',
    'Tucked in Settings. Some knowledge likes to be configured.',
    'In a card\'s details, reading the fine print.',
    'On the battle results. Knowledge comes after the fight.',
    'Up the Endless Tower. Higher learning, literally.',
    'In a crate summary. An open-and-shut case.',
  ];
  const CHIP_LINES = [
    'Hear that jingle? Credits… over by the Black Market.',
    'Next to the Lucky Charms. Luck had nothing to do with it.',
    'Under the Sabacc cups. Vekko\'s oldest trick.',
    'Stuck to a boss portrait. Bold place to stash cash.',
    'In the luck spin. Round and round it went.',
    'Pinned to your achievements. Credit where credit\'s due.',
    'Riding your XP bar. Experience pays.',
    'Rattling around a crate reveal. Cha-ching.',
    'On the daily streak, saving up one day at a time.',
    'Behind a stage\'s info, hidden in plain sight.',
  ];
  const KY_LINES = [
    'A crystal hums… right by the VS. Tuned for a fight.',
    'Humming at the Endless Tower. It likes the high notes.',
    'Singing over your roster. A real crowd-pleaser.',
    'By a card\'s power number. A power ballad.',
    'On your profile header. Crystal clear who it belongs to.',
    'On the battle results. Victory has a ring to it.',
    'In the update log, always in tune with the latest.',
    'In Settings. Every crystal needs fine-tuning.',
    'By the Elite promotion, hitting the high notes.',
    'On the Turn Meter. Perfect timing.',
  ];
  let guiding = false;
  const guide = (missing, play, onDone) => {
    guiding = true;
    const step = (k) => {
      if (k >= missing.length) { guiding = false; return onDone(); }
      play(missing[k], () => setTimeout(() => step(k + 1), 350));
    };
    step(0);
  };
  const busy = () => (UI.App && UI.App.battleActive) || document.querySelector('.xc, .feat-cine, .walkout');
  const redeemGuided = H.redeem;
  H.redeem = (code) => {
    const z = Z();
    if (guiding) return true;
    let kind = null;
    if (code === WORD && !z.hp) kind = 'holo';
    else if (code === CHIP && !z.cc) kind = 'chip';
    else if (code === KY && kyOn() && !z.kc) kind = 'ky';
    if (!kind || busy()) return redeemGuided ? redeemGuided(code) : false;
    const len = 10;
    const have = kind === 'holo' ? found() : kind === 'chip' ? chipFound() : kyFound();
    const missing = Array.from({ length: len }, (_, i) => i).filter((i) => !have.includes(i));
    if (!missing.length) return redeemGuided ? redeemGuided(code) : false;
    const play = (i, next) => {
      if (kind === 'holo') { have.push(i); Player.save(); HINT.v = SHARD_LINES[i]; cineHolo(i, null, next); }
      else if (kind === 'chip') { have.push(i); chipOrder(); Player.save(); HINT.v = CHIP_LINES[i]; cineChip(i, null, next); }
      else { have.push(i); kyOrder(); Player.save(); HINT.v = KY_LINES[i]; cineKy(i, null, next); }
    };
    UI.toast(kind === 'holo' ? 'You know the word… the missing shards answer the call.' : kind === 'chip' ? 'Right code! The missing chips come jingling in.' : 'Right word! The missing crystals start to hum.');
    setTimeout(() => guide(missing, play, () => { if (redeemGuided) redeemGuided(code); }), 600);
    return true;
  };
}
})(window);
