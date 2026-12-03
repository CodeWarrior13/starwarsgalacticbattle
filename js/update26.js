// Update 2.6 "Squadron Commander": release switch. Off for players until the date below.
// Testers switch it on with localStorage 'swcg-v26-test' = '1'.
(function (root) {
  'use strict';
  // Release: Friday, Dec 4, 2026 at 6:50 AM Central (12:50 UTC).
  const RELEASE26 = root.__v26Test != null ? root.__v26Test : Date.UTC(2026, 11, 4, 12, 50);
  const KEY = 'swcg-v26-test';
  const test = (v) => {
    try {
      if (v === undefined) return localStorage.getItem(KEY) === '1';
      if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY);
    } catch (e) { return false; }
    return !!v;
  };
  const released = () => RELEASE26 != null && Date.now() >= RELEASE26;
  const on = () => released() || test();
  root.Update26 = { on, test, released, at: RELEASE26, name: 'Squadron Commander' };
})(window);
