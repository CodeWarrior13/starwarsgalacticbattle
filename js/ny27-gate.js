// Opens the Galactic New Year on December 31, 2026 at 12:01 AM Central, by itself. Until then nothing of it is loaded, and after it closes
// only players who own something from it (a skin, a frame, a prize to collect) still load it. A game left open over midnight gets it too.
(function (root) {
  'use strict';
  const OPEN = Date.UTC(2026, 11, 31, 6, 1); const CLOSE = Date.UTC(2027, 0, 11, 6); const FILES = ['js/drop27.js', 'js/dropfx27.js', 'js/newyear27.js'];
  let going = false;
  const mine = () => { const s = root.Player && root.Player.state && root.Player.state.ny27; return !!s && (Object.keys(s.own || {}).length > 0 || s.owePk || s.oweHc || s.pts > 0); };
  const want = () => { const t = Date.now(); return t >= OPEN && (t < CLOSE || mine()); };
  const load = (f) => new Promise((ok, no) => { const x = document.createElement('script'); x.src = root.__ver ? root.__ver(f) : f; x.onload = ok; x.onerror = () => { x.remove(); no(new Error(f)); }; document.head.appendChild(x); });
  async function go() {
    if (going || root.__tbBuild || root.NY27 || !root.Player || !root.Player.state || !want()) return; going = true; root.__ny27Live = true;
    try { for (const f of FILES) await load(f); } catch (e) { going = false; return; } // no connection: the next look tries again
    if (root.Changelog && root.Changelog.refresh) root.Changelog.refresh();
  }
  // Straight after the game starts it looks often, so the event is there with the first screen; after that, now and then.
  let n = 0; const look = () => { go(); n += 1; if (!root.NY27) setTimeout(look, n < 25 ? 800 : 15000); }; setTimeout(look, 900);
})(window);
