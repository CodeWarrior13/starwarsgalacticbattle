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

  setInterval(() => {
    labelContinue();
    const cur = A().current;
    if (cur !== lastScreen) {
      lastScreen = cur;
      if (cur === 'market') setTimeout(warmStock, 1200);
    }
  }, 1000);
})(window);
