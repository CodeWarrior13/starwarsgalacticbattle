// Update 2.7: release switch. Off for players until a release date is set below.
// Testers switch it on with localStorage 'swcg-v27-test' = '1'.
(function (root) {
  'use strict';
  const RELEASE27 = root.__v27Test != null ? root.__v27Test : null;
  const KEY = 'swcg-v27-test';
  const test = (v) => {
    try {
      if (v === undefined) return localStorage.getItem(KEY) === '1';
      if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY);
    } catch (e) { return false; }
    return !!v;
  };
  const released = () => RELEASE27 != null && Date.now() >= RELEASE27;
  const on = () => released() || test();
  root.Update27 = { on, test, released, at: RELEASE27, name: '2.7' };
})(window);
