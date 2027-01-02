// Card skins: a different look for a card, never different stats. The default art is always kept.
//  - Change it on the card's own page in your Collection: Skins, then Equip (owned) or Try on (any).
//  - Shows on your own cards: collection, squads, battles. Other players' cards keep their own look.
//  - Settings > Display > "Show skins" turns every skin off at once.
//  - A small brush marks a skinned card; with a holo foil it sits just under the HOLO tag.
// The first skins come from Snow Day at Echo Base (js/snowday.js). Their art (js/sd26-skins.js) loads only for
// players who own a skin or open a card's skins.
(function (root) {
  'use strict';
  const UI = root.UI; const Player = root.Player; const D = root.GameData;
  if (!UI || !Player || !D) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Each skin, the card it dresses and where it comes from.
  const SKINS = {
    r2d2: ['Festive R2-D2', 'Snow Day advent calendar · Nov 30'], stormtrooper: ['Christmas Trooper', 'Snow Day advent calendar · Dec 2'],
    yoda: ['Santa Yoda', 'Snow Day advent calendar · Dec 3'], c3po: ['Sweater C-3PO', 'Snow Day advent calendar · Dec 7'],
    vader: ['Gingerbread Vader', 'Snow Day advent calendar · Dec 10'], commander_cody: ['Festive Cody', 'Snow Day advent calendar · Dec 12'],
    din_djarin: ['Santa Mando', 'Snow Day advent calendar · Dec 16'], tie_advanced: ['Gingerbread TIE', 'Snow Day advent calendar · Dec 18'],
    x_wing: ['Gift-wing', 'Snow Day advent calendar · Dec 18'], darth_maul: ['Festive Maul', 'Snow Day advent calendar · Dec 19'],
    falcon: ['Holiday Falcon', "Luthen's Snow Day stall"],
  };
  const S = () => { const s = Player.state || {}; if (!s.skins26 || typeof s.skins26 !== 'object') s.skins26 = { eq: {}, show: true }; const k = s.skins26; if (!k.eq || typeof k.eq !== 'object') k.eq = {}; return k; };
  const save = () => { try { Player.save(); } catch (e) { /* storage blocked */ } };
  const owned = (id) => !!(((Player.state.sd26 || {}).own) || {})['skin:' + id];
  // Skins from other events (the New Year): each brings its own name, art and on/off switch. A card can have several; one is worn at a time.
  const MORE = {}; const add = (id, x) => { MORE[id] = x; }; const more = (id) => (MORE[id] && MORE[id].own() ? MORE[id] : null);
  const anyOwned = () => Object.keys(SKINS).some(owned) || Object.keys(MORE).some((id) => !!more(id));
  const shown = () => S().show !== false;
  // Skins show up once Snow Day opens (or once you own one).
  const live = () => { try { return !!(root.SnowDay && root.SnowDay.on && root.SnowDay.on()); } catch (e) { return false; } };
  const on = (id) => shown() && !!S().eq[id] && owned(id) && !!SKINS[id];
  let loading = false;
  const load = () => {
    if (root.SD26SKINS || loading) return; loading = true;
    const sc = document.createElement('script'); sc.src = root.__ver ? root.__ver('js/sd26-skins.js') : 'js/sd26-skins.js';
    sc.onerror = () => { loading = false; }; document.head.appendChild(sc);
  };
  const redraw = () => { try { if (UI.App && UI.App.refresh && !UI.App.battleActive) UI.App.refresh(); } catch (e) { /* drawn next time */ } };
  // The card's art with its skin on (or null for the default art).
  function art(def) {
    if (!def || !on(def.id)) return null;
    if (!root.SD26SKINS) { load(); return null; }
    return root.SD26SKINS[def.id] || null;
  }
  // Someone else's card: they shared that it wears its skin (one flag per card, like holo). Your own "Show skins" decides.
  function artT(def, c) {
    if (!def || !c || !shown() || !SKINS[def.id]) return null;
    if (!root.SD26SKINS) { load(); return null; }
    return root.SD26SKINS[def.id] || null;
  }
  // What your card shares with other players: 1 while its skin is on.
  const code = (id) => (!!S().eq[id] && owned(id) && !!SKINS[id] ? 1 : 0);
  const brush = '<span class="sk26-brush" title="Skin on" aria-label="Skin on"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3.5 L20.5 9.5 L12 18 L6 12Z" fill="#ffd23f"/><path d="M6 12 L12 18 L9.5 20.5 C7.5 22.5 3.5 22.5 2.5 21.5 C3.6 20 3 18 4.5 16.5Z" fill="#c8102e"/><path d="M14.5 3.5 L16.5 1.5 L22.5 7.5 L20.5 9.5Z" fill="#8a94a4"/></svg></span>';

  // ---------- The card page: Skins ----------
  function panel(id) {
    const own = owned(id); const sk = SKINS[id] && (own || live()) ? SKINS[id] : null; const ny = more(id);
    if (!sk && !ny) return '';
    const nyOn = !!ny && ny.on(); const eq = !nyOn && !!S().eq[id]; const plain = !nyOn && (!eq || !own);
    if (sk && !root.SD26SKINS) load();
    if (ny && !ny.art()) ny.load().then(() => redrawPanel(id, true)).catch(() => {});
    const def = D.UNIT_MAP[id];
    const thumb = (skin) => `<span class="sk26-th">${skin ? (root.SD26SKINS && root.SD26SKINS[id] ? root.SD26SKINS[id] : '<span class="sk26-wait"></span>') : (root.Art ? root.Art.unitArt(def) : '')}</span>`;
    return `<section class="sk26-panel" data-sk26-panel="${esc(id)}"><p class="eyebrow">Skins</p>
      <div class="sk26-row">
        <div class="sk26-it ${plain ? 'on' : ''}">${thumb(false)}<b>Default</b><button type="button" class="btn btn-small" data-sk26-eq="" data-id="${esc(id)}" ${plain ? 'disabled' : ''}>${plain ? 'Equipped' : 'Equip'}</button></div>
        ${ny ? `<div class="sk26-it ${nyOn ? 'on' : ''}"><span class="sk26-th">${ny.art() || '<span class="sk26-wait"></span>'}</span><b>${esc(ny.n)}</b><small>Owned</small>
          <div class="sk26-b"><button type="button" class="btn btn-small ${nyOn ? '' : 'btn-primary'}" data-sk26-eq="ny" data-id="${esc(id)}" ${nyOn ? 'disabled' : ''}>${nyOn ? 'Equipped' : 'Equip'}</button><button type="button" class="btn btn-small" data-sk26-try="${esc(id)}" data-ny="1">Try on</button></div></div>` : ''}
        ${!sk ? '' : `<div class="sk26-it ${eq && own ? 'on' : ''} ${own ? '' : 'locked'}">${thumb(true)}<b>${esc(sk[0])}</b><small>${own ? 'Owned' : esc(sk[1])}</small>
          <div class="sk26-b">${own ? `<button type="button" class="btn btn-small ${eq ? '' : 'btn-primary'}" data-sk26-eq="1" data-id="${esc(id)}" ${eq ? 'disabled' : ''}>${eq ? 'Equipped' : 'Equip'}</button>` : ''}<button type="button" class="btn btn-small" data-sk26-try="${esc(id)}">Try on</button></div></div>`}
      </div>${shown() ? '' : '<p class="muted small">Skins are switched off in Settings › Display, so every card shows its default art.</p>'}<p class="muted small">A skin only changes how the card looks, never its stats.</p></section>`;
  }
  function tryOn(id, n) {
    const ny = n ? more(id) : null; const sk = ny ? [ny.n, ''] : SKINS[id]; const def = D.UNIT_MAP[id]; if (!sk || !def) return;
    const go = () => {
      const a = ny ? ny.art() : root.SD26SKINS && root.SD26SKINS[id];
      const m = UI.openModal(`<div class="sk26-try"><p class="eyebrow">Trying on</p><h2>${esc(sk[0])}</h2>
        <div class="sk26-pair"><figure><div class="sk26-card">${root.Art.unitArt(def)}</div><figcaption>Default</figcaption></figure><figure><div class="sk26-card sk">${a || ''}${brush}</div><figcaption>${esc(sk[0])}</figcaption></figure></div>
        <p class="muted small">${ny || owned(id) ? 'You own this skin. Equip it on the card\'s page.' : 'Comes from: ' + esc(sk[1]) + '.'}</p>
        <div class="modal-actions"><button type="button" class="btn btn-primary" data-x>Close</button></div></div>`, { small: true, cls: 'sk26-modal' });
      const x = m && m.root && m.root.querySelector('[data-x]'); if (x) x.onclick = () => m.close();
    };
    if (ny) { ny.load().then(go).catch(() => {}); return; }
    if (root.SD26SKINS) go(); else { load(); let n = 0; const t = setInterval(() => { if (root.SD26SKINS || ++n > 40) { clearInterval(t); if (root.SD26SKINS) go(); } }, 150); }
  }
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-sk26-eq]');
    if (q) { const id = q.dataset.id; if (!SKINS[id] && !MORE[id]) return; const k = S(); const w = q.dataset.sk26Eq; if (MORE[id]) MORE[id].set(w === 'ny' && !!more(id)); if (w === '1' && owned(id)) k.eq[id] = 1; else delete k.eq[id]; save(); flushArt(); redrawPanel(id); return; }
    const t = e.target.closest('[data-sk26-try]'); if (t) { tryOn(t.dataset.sk26Try, t.dataset.ny); }
  });
  document.addEventListener('change', (e) => { if (e.target && e.target.matches && e.target.matches('[data-sk26-show]')) { S().show = !!e.target.checked; save(); flushArt(); } });
  const redrawPanel = (id, only) => {
    const p = document.querySelector(`[data-sk26-panel="${id}"]`); if (only && p) { p.outerHTML = panel(id); return; }
    if (p) {
      // the big card on the same page changes look straight away
      const wrap = p.closest('.bigcard-wrap'); const front = wrap && wrap.querySelector('.bigface.front .portrait');
      if (front && UI.portrait && D.UNIT_MAP[id]) { const t = document.createElement('div'); t.innerHTML = UI.portrait(D.UNIT_MAP[id], { skin: true }); if (t.firstElementChild) front.replaceWith(t.firstElementChild); }
      p.outerHTML = panel(id);
    }
    redraw();
  };
  const flushArt = () => { try { if (root.Art && root.Art.addArt) root.Art.addArt('char', '__sk26', () => ''); } catch (e) { /* */ } };
  function settingsHtml() {
    if (!anyOwned() && !live()) return '';
    return `<section class="set-sec"><h3>Card skins</h3><div class="snd-row"><label class="switch"><input type="checkbox" data-sk26-show ${shown() ? 'checked' : ''}><i></i> Show skins</label></div><p class="muted small">Off shows every card in its default art. Your skins stay yours.</p></section>`;
  }
  function ready() { loading = false; document.querySelectorAll('[data-sk26-panel]').forEach((p) => { p.outerHTML = panel(p.dataset.sk26Panel); }); redraw(); }
  // Players who own a skin get its art early, so their cards never flash the default look first.
  setTimeout(() => { if (anyOwned() && Object.keys(S().eq).length) load(); }, 3000);
  const st = document.createElement('style');
  st.textContent = `.sk26-brush{position:absolute;top:9px;left:9px;z-index:3;width:22px;height:22px;padding:3px;border-radius:7px;background:rgba(6,10,20,.78);box-shadow:0 1px 4px rgba(0,0,0,.5);pointer-events:none}.sk26-brush svg{width:100%;height:100%;display:block}
.portrait{position:relative}.ucard.foil-on .sk26-brush,.bigcard.foil-on .sk26-brush{top:32px}
body.in-battle .sk26-brush{display:none!important}.mini .sk26-brush,.tmt-chip .sk26-brush,.to-chip .sk26-brush,.actor-chip .sk26-brush,.cs-portrait .sk26-brush{display:none}
.sk26-panel{margin:14px auto 0;max-width:520px;padding:12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}
.sk26-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:6px}.sk26-it{display:grid;gap:4px;justify-items:center;text-align:center;padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,.12)}
.sk26-row:has(.sk26-it:nth-child(3)){grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:430px){.sk26-row:has(.sk26-it:nth-child(3)){grid-template-columns:repeat(2,minmax(0,1fr))}}.sk26-it.on{border-color:#ffd23f;box-shadow:0 0 0 1px #ffd23f inset}.sk26-it.locked .sk26-th{opacity:.75}.sk26-it b{font-size:13px}.sk26-it small{font-size:11px;opacity:.8}
.sk26-th{display:block;width:100%;max-width:120px;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#0b1020}.sk26-th svg{width:100%;height:100%;display:block}
.sk26-wait{display:block;width:100%;height:100%;background:linear-gradient(90deg,#0b1020,#16203a,#0b1020);background-size:200% 100%;animation:sk26w 1.2s linear infinite}@keyframes sk26w{to{background-position:-200% 0}}
.sk26-b{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.sk26-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:10px 0}.sk26-pair figure{margin:0;display:grid;gap:6px;text-align:center}
.sk26-card{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#0b1020}.sk26-card svg.art{width:100%;height:100%;display:block}
body.perf-lite .sk26-art *{animation:none!important}`;
  document.head.appendChild(st);
  // Equip Sets (js/cosm25.js): the skins that are on, and putting a saved list back (returns how many are no longer owned).
  const eqList = () => Object.keys(S().eq).filter((id) => owned(id) && SKINS[id]).sort();
  const setEq = (list) => { const k = S(); let miss = 0; k.eq = {}; for (const id of list || []) { if (owned(id) && SKINS[id]) k.eq[id] = 1; else miss++; } save(); flushArt(); return miss; };
  root.Skins26 = { add, more, shown, SKINS, art, artT, code, eqList, setEq, has: anyOwned, brush, panel, owned, on, load, ready, settingsHtml, tryOn };
})(window);
