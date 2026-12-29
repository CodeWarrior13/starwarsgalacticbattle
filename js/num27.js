// 2.7: number boxes that are easy to read and quick to fill in. Commas go in by themselves, and 10k, 2.5m or 1b turn
// into the full number. Phones get K and M buttons, because a number keyboard has no letters.
//
// Num27.box({ max, min, val, ph, at }) draws one ("at" is extra attributes, so the screen can find its own box);
// Num27.val(input) reads it. The box is tidied up before any other code hears about the change.
(function (root) {
  'use strict';
  if (root.Num27) return;
  const fmt = (n) => Math.floor(n).toLocaleString('en-US');
  const MUL = { k: 1e3, m: 1e6, b: 1e9 };
  // "10k", "1.5 M", "12,500" → a whole number. NaN when there's no number in it.
  const parse = (s) => { const t = String(s == null ? '' : s).toLowerCase().replace(/[,\s_$+]/g, ''); const m = /^(\d*\.?\d*)([kmb]?)/.exec(t); if (!m || !/\d/.test(m[1])) return NaN; return Math.min(9e12, Math.floor(Math.round(parseFloat(m[1]) * (MUL[m[2]] || 1) * 1000) / 1000)); };
  const val = (el) => { const n = parse(el && el.value); return n >= 0 ? n : 0; };
  // 10,000 → 10K, for small places.
  const short = (n) => { const f = (d, u) => `${String(Math.floor((n / d) * 10) / 10)}${u}`; return n >= 1e9 ? f(1e9, 'B') : n >= 1e6 ? f(1e6, 'M') : n >= 1e4 ? f(1e3, 'K') : fmt(n); };
  const box = (o) => { const max = o.max || 1e9; const v = o.val > 0 || (o.val === 0 && o.zero) ? fmt(o.val) : ''; const w = Math.max(o.w || 0, String(fmt(max)).length + 1);
    return `<span class="n27 ${o.cls || ''}"><input class="pf-in" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" data-n27 data-min="${o.min || 0}" data-max="${max}" value="${v}" placeholder="${o.ph || ''}" style="--w:${Math.min(14, w)}ch"${o.lb ? ` aria-label="${o.lb}"` : ''} ${o.at || ''}>${max >= 10000 ? '<button type="button" data-n27k="1000" tabindex="-1" aria-label="Times a thousand">K</button>' : ''}${max >= 1e6 ? '<button type="button" data-n27k="1000000" tabindex="-1" aria-label="Times a million">M</button>' : ''}<small class="n27-m" aria-live="polite" hidden></small></span>`; };
  const note = (el, t) => { const s = el.parentNode && el.parentNode.querySelector && el.parentNode.querySelector('.n27-m'); if (!s) return; s.textContent = t || ''; s.hidden = !t; };
  const lim = (el) => +el.dataset.max || 9e12;
  function put(el, n) { const mx = lim(el); note(el, n > mx ? `Most is ${fmt(mx)}` : ''); el.value = fmt(Math.min(mx, n)); }
  // Commas while typing, with the cursor staying next to the same digit.
  function tidy(el) { const raw = el.value; if (!raw) return note(el, ''); const t = raw.replace(/[^\d.kmb]/gi, ''); if (/[kmb]/i.test(t)) { const n = parse(t); if (n >= 0) { put(el, n); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) { /* */ } } else el.value = ''; return; }
    if (t.includes('.')) { const [a, b] = [t.slice(0, t.indexOf('.')), t.slice(t.indexOf('.') + 1).replace(/\D/g, '').slice(0, 3)]; const q = `${a ? fmt(+a) : '0'}.${b}`; if (q !== raw) el.value = q; return; } // "2.5" on the way to "2.5m"
    if (!t) { el.value = ''; return; } const right = raw.slice(el.selectionEnd == null ? raw.length : el.selectionEnd).replace(/\D/g, '').length; put(el, +t);
    if (document.activeElement === el) { let i = el.value.length; let k = right; while (k > 0 && i > 0) { i -= 1; if (/\d/.test(el.value[i])) k -= 1; } try { el.setSelectionRange(i, i); } catch (e) { /* */ } } }
  const isN = (t) => t && t.matches && t.matches('input[data-n27]');
  root.addEventListener('input', (e) => { if (isN(e.target)) tidy(e.target); }, true);
  root.addEventListener('change', (e) => { const t = e.target; if (!isN(t) || !t.value) return; let n = val(t); const mn = +t.dataset.min || 0; if (n < mn) n = mn; put(t, n); }, true);
  root.addEventListener('keydown', (e) => { if (isN(e.target) && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !/[\d.,kmb]/i.test(e.key)) e.preventDefault(); }, true);
  // K and M: 10 then K is 10,000. Pressing it leaves the keyboard open.
  root.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('[data-n27k]')) e.preventDefault(); }, true);
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-n27k]'); if (!b) return; e.preventDefault(); const el = b.parentNode.querySelector('input'); const r = parseFloat(String(el.value).replace(/,/g, '')); put(el, Math.floor((r > 0 ? r : 1) * +b.dataset.n27k)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
  const st = document.createElement('style'); st.textContent = `.n27{display:inline-grid;grid-template-columns:minmax(0,auto);grid-auto-columns:auto;align-items:center;gap:6px;max-width:100%;min-width:0;vertical-align:middle}.n27>input,.n27>button{grid-row:1}.n27 input.pf-in{width:calc(var(--w,8ch) + 26px);min-width:64px;max-width:100%;box-sizing:border-box;min-height:42px;font-variant-numeric:tabular-nums;font-weight:700}.n27 button{all:unset;grid-row:1;box-sizing:border-box;min-width:40px;min-height:42px;display:grid;place-items:center;border-radius:10px;border:1px solid #2f466e;background:#10203a;color:#cfe2ff;font:800 14px var(--font-display,inherit);cursor:pointer}.n27 button:active{background:#1c365e}.n27 button:focus-visible{outline:2px solid #5fd8ff}.n27-m{grid-row:2;grid-column:1/-1;color:#ffd23f;font-size:12px}@media (hover:hover) and (pointer:fine){.n27 button{min-width:34px}}`;
  document.head.appendChild(st);
  root.Num27 = { parse, val, short, fmt, box, put };
})(window);
