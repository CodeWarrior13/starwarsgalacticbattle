const { chromium } = require('playwright');
module.exports = async (W, H, tag) => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W<800, ...(process.env.VID ? { recordVideo: { dir: 'vid_' + tag, size: { width: W, height: H } } } : {}) }); if (process.env.VID || process.env.DAY) await ctx.addInitScript(() => { try { localStorage.setItem('swcg-sd-test', '28'); } catch (e) {} }); if (!process.env.ALL) await ctx.addInitScript(() => { try { localStorage.setItem('tb-all13', '1');localStorage.setItem('swcg-acct-asked','1'); } catch (e) {} }); const pg = await ctx.newPage();
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  const adm = async (id, wait = 0) => { await pg.evaluate(() => document.getElementById('adm-panel').classList.add('open')); await pg.evaluate((i) => document.querySelector(`[data-adm="${i}"]`).click(), id); if (wait) await pg.waitForTimeout(wait); };
  const boot = async () => { await pg.waitForSelector('#adm-panel', { timeout: 90000, state: 'attached' }); await pg.waitForTimeout(3000); };
  const shut = () => pg.evaluate(() => document.getElementById('adm-panel').classList.remove('open'));
  const clean = () => pg.evaluate(() => { document.querySelectorAll('.modal-backdrop').forEach(m=>m.remove()); });
  const shot = (n, full) => pg.screenshot({ path: `r_${tag}_${n}.png`, fullPage: !!full });
  const go = async (v) => { for (let i = 0; i < 5; i++) { await pg.evaluate((v) => { try { v ? HN.ui.go(v) : HN.ui.go(); } catch (e) {} }, v); await pg.waitForTimeout(1300); await clean(); if (!(await pg.evaluate(() => HN.offline && HN.offline()))) { await pg.evaluate(()=>scrollTo(0,0)); return true; } await pg.waitForTimeout(1500); } return false; };
  const clickTxt = (sel, re) => pg.evaluate(([s, r]) => { const x=[...document.querySelectorAll(s)].filter(e=>new RegExp(r,'i').test(e.textContent)).pop(); if (x) x.click(); return !!x; }, [sel, re]);
  await pg.goto('http://localhost:8731/index.html'); await boot(); await adm('quick'); await pg.waitForTimeout(1500); await boot(); await adm('hnOpen', 8000); await shut(); await clean();
  const gtab = async (t) => { for (let i = 0; i < 6; i++) { await pg.evaluate((t) => { try { HN.social.setGtab(t); HN.ui.go('guild'); } catch (e) {} }, t); await pg.waitForTimeout(1300); await clean(); if (await pg.$('.h27-page')) { await pg.evaluate(()=>scrollTo(0,0)); return true; } } return false; };
  const found = async () => { for (let i = 0; i < 5 && !(await pg.evaluate(() => HN.S().guild)); i++) { await adm('found', 3000); await pg.evaluate(() => { const f = document.querySelector('.g-found'); const x = f && [...f.querySelectorAll('button')].find((y) => /found/i.test(y.textContent)); if (x) x.click(); }); await pg.waitForTimeout(800); await clickTxt('.modal-backdrop button','^Found guild'); await pg.waitForTimeout(2500); } await adm('hnOpen', 5000); await shut(); await clean(); };
  return { gtab, found, b, pg, errs, adm, shut, clean, shot, go, clickTxt, tag, W, H };
};
