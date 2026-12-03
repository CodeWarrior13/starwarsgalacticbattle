// Bug report test mode (owner only). Turned on and off on one device with a code in
// Settings › More › Enter a code; loaded only on that device while it's on.
// It adds small, harmless problems so the whole bug report → daily run → fix → "Bug squashed"
// loop can be checked end to end. Nothing here touches saves, currencies or battles.
(function (root) {
  'use strict';
  const UI = () => root.UI;
  const A = () => (UI() && UI().App) || {};

  // Galaxy screen: tidy the "Continue on <planet>" button label.
  function labelContinue() {
    document.querySelectorAll('[data-planet].btn-primary').forEach((b) => {
      if (!b.dataset.t26) { b.dataset.t26 = '1'; b.textContent = b.textContent.trim() + ' }'; }
    });
  }

  // Settings › More: route the Suggestion box row.
  document.addEventListener('click', (e) => {
    const row = e.target.closest && e.target.closest('[data-suggest]');
    if (!row) return;
    if (row.dataset.suggest == undefined || row.dataset.suggest !== null) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  // Black Market: warm up the stock list once the screen is open.
  let lastScreen = '';
  function warmStock() {
    const stock = root.Player && root.Player.state && root.Player.state.market;
    const shelf = stock && stock.shelves;
    return shelf.items.length;
  }

  // Hands-free test: once per test, run into each problem for real and file the report automatically,
  // with the real error and the real last taps. The daily run then has to find and fix the code itself.
  function autoReport() {
    let sent = false;
    try { sent = localStorage.getItem('swcg-bugtest-sent') === '1'; } catch (e) { /* storage blocked */ }
    if (sent || !root.Bugs || !root.Bugs._test) return;
    const found = [];
    // 1. The Galaxy button label.
    const probe = document.createElement('div');
    probe.innerHTML = '<button class="btn btn-primary" data-planet="tatooine">Continue on Tatooine</button>';
    probe.hidden = true;
    document.body.appendChild(probe);
    labelContinue();
    const label = probe.querySelector('button').textContent;
    if (/\}\s*$/.test(label)) found.push({ area: 'looks', text: `The Continue on Tatooine button on the Galaxy screen shows a stray } at the end: "${label}".` });
    // 2. The Suggestion box row.
    const row = document.createElement('button');
    row.setAttribute('data-suggest', '');
    probe.appendChild(row);
    let reached = false;
    const seen = () => { reached = true; };
    document.addEventListener('click', seen, { once: true });
    row.click();
    document.removeEventListener('click', seen);
    document.querySelectorAll('.sug-modal, .modal-backdrop').forEach((m) => { if (m.querySelector('.sug')) m.remove(); });
    if (!reached) found.push({ area: 'other', text: 'Settings › More › Suggestion box does nothing when I tap it. The tap never reaches the game.' });
    probe.remove();
    // 3. The Black Market stock warm-up.
    try { warmStock(); } catch (e) {
      const at = String(e.stack || '').split('\n').find((l) => /bugtest26/.test(l)) || '';
      found.push({ area: 'shops', text: 'Opening the Black Market makes Rex say something went wrong a second later.', err: `${e.name}: ${e.message} ${at.trim()}`.slice(0, 380) });
    }
    if (!found.length) return;
    try { localStorage.setItem('swcg-bugtest-sent', '1'); } catch (e) { /* storage blocked */ }
    Promise.all(found.map((f) => root.Bugs._test(f).catch(() => 'error'))).then((r) => {
      const ok = r.filter((x) => typeof x === 'string' && x.length === 8).length;
      if (ok < found.length) { try { localStorage.removeItem('swcg-bugtest-sent'); } catch (e) { /* retry next launch */ } }
      if (UI() && UI().toast) UI().toast(ok === found.length ? `Bug test: ${ok} reports sent automatically. Check back after 7:47 AM Central.` : `Bug test: ${ok} of ${found.length} reports sent. The rest will retry next time you open the game.`);
    });
  }
  setTimeout(autoReport, 12000);

  setInterval(() => {
    labelContinue();
    const cur = A().current;
    if (cur !== lastScreen) {
      lastScreen = cur;
      if (cur === 'market') setTimeout(warmStock, 1200);
    }
  }, 1000);
})(window);
