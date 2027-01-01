// Moving guild banners in the lists (docs/banners28/README.md). Off until root.__ban28 or ON.
// The six picture banners used to be a full drawing copied into every row, frozen. Now each scene is drawn once into one small
// picture that every row shares, and two layers slide across it. Only the position changes, so the graphics chip does the work and the
// game's own thread does none. Off screen, in Performance mode, on slow phones and with reduced motion it holds still.
(function (root) {
  'use strict';
  const ON = false; const on = () => ON || !!root.__ban28;
  // What drifts over each scene: a small tile of dots, and which way it goes.
  const dot = (l) => l.map(([x, y, r, c]) => `radial-gradient(${r}px ${r}px at ${x}px ${y}px,${c} 55%,transparent)`).join(',');
  const FX = {
    b27_hoth: [dot([[14, 12, 1.6, '#fff'], [52, 40, 2.2, '#fff'], [88, 20, 1.4, '#e4f2ff'], [120, 66, 1.8, '#fff'], [36, 82, 1.5, '#fff'], [148, 92, 2, '#fff']]), '160px 100px', 'dn', 7],
    b27_coruscant: [dot([[20, 24, 2, '#ffe9b0'], [28, 24, 1.4, '#ffb060'], [120, 40, 2, '#ff6a5a'], [128, 40, 1.4, '#ffb0a0'], [190, 58, 2, '#bfe6ff']]), '240px 100px', 'lf', 9],
    b27_lava: [dot([[18, 80, 1.6, '#ffb04a'], [70, 30, 1.3, '#ffd27a'], [110, 64, 1.9, '#ff7a2a'], [150, 14, 1.4, '#ffc060']]), '160px 100px', 'up', 8],
    b27_kyber: [dot([[24, 60, 1.6, '#fff'], [84, 28, 1.4, '#a8f0ff'], [130, 76, 1.8, '#d8b8ff'], [60, 90, 1.3, '#b8ffd0']]), '160px 100px', 'up', 12],
    b27_trench: ['linear-gradient(90deg,transparent 0 30px,#5aff8a 30px 58px,transparent 58px)', '320px 100px', 'lf', 2.6, 'bolt'],
    b27_endor: [dot([[22, 50, 1.8, '#ffe89a'], [76, 74, 1.5, '#fff0b0'], [118, 30, 1.7, '#ffe89a'], [150, 60, 1.3, '#fff']]), '160px 100px', 'up', 14],
  };
  const pic = {}; const busy = {}; const still = () => { const c = document.body.classList; return c.contains('perf-on') || c.contains('perf-lite'); };
  // One small picture per scene, made the first time it is needed and then shared.
  const make = (id) => { if (pic[id] || busy[id]) return; const f = root.Ban27 && root.Ban27[id]; if (!f) return; busy[id] = 1; const im = new Image(); const done = (u) => { pic[id] = u; document.querySelectorAll(`.gb28[data-b="${id}"] img`).forEach((x) => { x.src = u; }); };
    im.onload = () => { try { const c = document.createElement('canvas'); c.width = 800; c.height = 200; c.getContext('2d').drawImage(im, 0, 0, 800, 200); c.toBlob((b) => done(b ? URL.createObjectURL(b) : im.src), 'image/webp', 0.86); } catch (e) { done(im.src); } }; im.onerror = () => { busy[id] = 0; };
    const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 400 100" width="800" height="200" preserveAspectRatio="xMidYMid slice">${f()}</svg>`; im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(t.content.firstChild))}`; };
  const html = (id, where, hold) => { if (!on() || !FX[id] || where === 'hero' || where === 'card' || !(root.Ban27 && root.Ban27[id])) return ''; const [bg, size, way, sec, cls] = FX[id]; if (!pic[id]) make(id); css();
    return `<span class="gb gb28 gb-${where}${hold || still() ? ' still' : ''} gb-off" data-b="${id}" aria-hidden="true"><img src="${pic[id] || 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}" alt="" decoding="async"><b class="${way} ${cls || ''}" style="background-image:${bg.replace(/"/g, "'")};background-size:${size};--t:${sec}s"></b></span>`; };
  let did = false; const css = () => { if (did) return; did = true; const s = document.createElement('style'); s.textContent = `.gb28 img{position:absolute;left:0;top:0;width:116%;max-width:none;height:100%;object-fit:cover;animation:g28p 16s ease-in-out infinite alternate}.gb28 b{position:absolute;inset:-100px -320px;animation:var(--k) var(--t) linear infinite}.gb28 b.dn{--k:g28d}.gb28 b.up{--k:g28u}.gb28 b.lf{--k:g28l}.gb28 b.bolt{inset:auto -320px auto;top:38%;height:3px;border-radius:2px}
.gb28.gb-off *{animation-play-state:paused}.gb28.still img,.gb28.still b,body.perf-on .gb28 *,body.perf-lite .gb28 *{animation:none}body.perf-on .gb28 b,body.perf-lite .gb28 b{display:none}
@keyframes g28p{to{transform:translateX(-13%)}}@keyframes g28d{to{transform:translate(-160px,100px)}}@keyframes g28u{to{transform:translate(0,-100px)}}@keyframes g28l{to{transform:translate(-240px,0)}}.gb28 b.bolt{--k:g28b}@keyframes g28b{to{transform:translate(-320px,0)}}
@media (prefers-reduced-motion:reduce){.gb28 *{animation:none!important}}`; document.head.append(s); };
  // Leaderboard rows: every pilot's picture and rank badge used to be a full copy of the drawing (about 240 pieces a row). A still drawing
  // becomes one shared picture inside the same frame, so it looks the same and everything styled around it still fits. Writing on a
  // badge stays real writing. Anything that moves or needs the page's own styles stays as it is.
  const FL = new Map(); const NO = /<(?:text|animate|style|foreignObject|use)\b|var\(|currentColor|<[a-z][^>]*\sclass=(?!\"art-saber\")/;
  const flat1 = (raw) => { const e = raw.indexOf('>') + 1; const head = raw.slice(0, e); let body = raw.slice(e, -6); let words = ''; body = body.replace(/<text\b[^>]*>[^<]*<\/text>/g, (x, i) => { const up = []; for (const g of body.slice(0, i).matchAll(/<(\/?)g\b[^>]*>/g)) { if (g[1]) up.pop(); else up.push(g[0]); } const w = up.join('') + x; if (/url\(|class=/.test(w)) return x; words += w + '</g>'.repeat(up.length); return ''; }); if (body.length < 700 || NO.test(body)) return raw; const vb = /viewBox="([-\d.]+)[ ,]+([-\d.]+)[ ,]+([-\d.]+)[ ,]+([-\d.]+)"/.exec(head); if (!vb) return raw;
    const ids = {}; let n = 0; body.replace(/\sid="([^"]+)"/g, (x, k) => { if (!ids[k]) ids[k] = `q${n++}`; return x; }); let ok = true; const t = body.replace(/\sid="([^"]+)"/g, (x, k) => ` id="${ids[k]}"`).replace(/#([\w-]+)(?=["')])/g, (x, k) => (ids[k] ? `#${ids[k]}` : (/^[0-9a-f]{3,8}$/i.test(k) || (ok = false), x))); if (!ok) return raw;
    const key = `${vb[0]}${t}`; let u = FL.get(key); if (!u) { if (FL.size >= 900) return raw; const d = document.createElement('template'); d.innerHTML = `<svg viewBox="${vb.slice(1).join(' ')}" width="${Math.round(vb[3] * 2)}" height="${Math.round(vb[4] * 2)}">${t}</svg>`; u = `data:image/svg+xml,${new XMLSerializer().serializeToString(d.content.firstChild).replace(/[%#"<>&\n]/g, (c) => encodeURIComponent(c))}`; FL.set(key, u); }
    return `${head}<image href="${u}" x="${vb[1]}" y="${vb[2]}" width="${vb[3]}" height="${vb[4]}"/>${words}</svg>`; };
  const flat = (h) => { if (!on() || typeof h !== 'string') return h; let out = ''; let at = 0; let d = 0; let st = 0; let m; const re = /<(\/?)svg\b[^>]*>/g; while ((m = re.exec(h))) { if (m[1]) { d -= 1; if (!d) { let x = h.slice(st, re.lastIndex); try { x = flat1(x); } catch (e) { /* stays a drawing */ } out += h.slice(at, st) + x; at = re.lastIndex; } } else { if (!d) st = m.index; d += 1; } } return out + h.slice(at); };
  const boot = () => { if (root.HN && !root.HN.ban28) { root.HN.ban28 = html; root.HN.flat28 = flat; } };
  let n = 0; const t = setInterval(() => { boot(); if (++n > 240) clearInterval(t); }, 250); boot();
})(typeof window !== 'undefined' ? window : globalThis);
