// Challenge clips (3 games) and the free-puzzle clip, recorded on tools/video/scene.html.
const { chromium } = require('playwright');
const C = {
 'challenge-north-pole': { page: '/hq/north-pole/p-05.png', ox: 50, oy: 45, sub: 'Every picture hides a number. Can your family crack the gift tag code?' },
 'challenge-new-year': { page: '/hq/new-year/p-05.png', ox: 50, oy: 45, sub: 'Every rocket line follows a pattern. Can you find the missing numbers?' },
 'challenge-birthday-vault': { page: '/hq/birthday-vault/p-05.png', ox: 50, oy: 45, sub: 'Count carefully! Can your party crew crack the candle code?' },
 'challenge-pirate-treasure': { page: '/hq/pirate-treasure/p-05.png', ox: 50, oy: 45, sub: 'Every scale is balanced. How heavy are the barrel, the anchor and the chest?' },
 'free': { free: true },
};
const [,, name, outdir] = process.argv; const g = C[name];
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, recordVideo: { dir: outdir, size: { width: 1080, height: 1920 } } });
  const t0 = Date.now(); const p = await ctx.newPage(); const ev = []; const mark = k => ev.push([k, (Date.now() - t0) / 1000]);
  await p.goto((process.env.PLG_URL || 'http://localhost:8779/scene.html')); await p.waitForLoadState('networkidle');
  await p.addStyleTag({ content: `
    .count{position:absolute;left:170px;right:170px;top:1330px;display:grid;grid-template-columns:auto 1fr;gap:24px;align-items:center;z-index:20;background:rgba(255,251,244,.97);padding:14px 30px;border-radius:24px;box-shadow:0 14px 40px rgba(90,60,35,.22)} .pg{width:500px!important;margin-left:-250px!important}
    .count b{font:400 68px Bungee;min-width:150px;text-align:center;color:#9A6336;line-height:1}
    .count .bar{width:100%;height:16px;border-radius:9px;background:#EADCC6;overflow:hidden}
    .count .bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#8FB088,#5F8A57);border-radius:9px}` });
  if (g.free) {
    await p.evaluate(() => { localStorage.clear(); document.getElementById('f').src = '/free/'; });
    const f = p.frameLocator('#f'); await f.locator('#code-0').waitFor(); await W(400);
    mark('start');
    await p.evaluate(() => { caption('Free puzzle', 'Can you crack the<br><span class="g">winter code?</span>', 'Same picture, same number.'); phoneOn(); }); mark('whoosh');
    await W(4200);
    await f.locator('#code-0').evaluate(el => el.closest('.lock').scrollIntoView({ block: 'center' }));
    await p.evaluate(() => caption('Got it? Type it in', 'Type the <span class="g">code…</span>', '')); mark('whoosh');
    await W(600); await f.locator('#code-0').click();
    for (const ch of '953') { await f.locator('#code-0').press(ch); mark('tick'); await W(330); }
    await W(250); await f.locator('form[data-i="0"] button').click(); mark('chime');
    await W(200); await p.evaluate(() => caption('Correct!', '<span class="g">Click!</span> It opens.', ''));
    await W(2000);
    await p.evaluate(() => endcard('Free mini puzzle', 'Try it yourself:<br><span class="g">playpaperlatch.com/free</span>', 'No app, no sign-up. Share it with your family!')); mark('ding');
    await W(2600); mark('end');
  } else {
    await p.evaluate(src => new Promise(r => { const i = new Image(); i.onload = r; i.src = src; }), g.page); await W(400);
    mark('start');
    await p.evaluate(([src, ox, oy, sub]) => { caption('Puzzle challenge', 'Can you <span class="g">solve this?</span>', sub); page(src, ox, oy, 1600, 1, 1.12); }, [g.page, g.ox, g.oy, g.sub]); mark('whoosh');
    await W(1700);
    await p.evaluate(() => { const d = document.createElement('div'); d.className = 'count'; d.innerHTML = '<b id="cn">10</b><div class="bar"><i id="cb"></i></div>'; document.body.appendChild(d);
      document.getElementById('cb').animate([{ width: '100%' }, { width: '0%' }], { duration: 10000, fill: 'forwards', easing: 'linear' }); });
    for (let n = 10; n >= 1; n--) { await p.evaluate(n => { const e = document.getElementById('cn'); e.textContent = n; e.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 250 }); }, n); mark('tick'); await W(1000); }
    await p.evaluate(() => { document.getElementById('cn').textContent = 'TIME!'; }); mark('chime');
    await W(900);
    await p.evaluate(() => document.querySelector('.count').animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'})); await p.evaluate(() => endcard('Puzzle challenge', 'Comment your<br><span class="g">answer</span> 👇', 'Want the whole game? 5 locks · link in bio')); mark('ding');
    await W(2600); mark('end');
  }
  console.log(JSON.stringify(ev));
  await ctx.close(); await b.close();
})();
