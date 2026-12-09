const { chromium } = require('playwright');
const G = {
 'north-pole': { title:'Operation North Pole', code:'472', hook:['Christmas Eve','plan?','A printable escape room for the whole family'],
   scenes:[[5,50,42,'Crack the <span class="g">picture code</span>'],[6,50,28,'Solve the <span class="g">reindeer logic</span>'],[9,50,40,'Decode the <span class="g">frost message</span>'],[10,55,35,'Count the <span class="g">carol gifts</span>'],[11,50,55,'Plan the <span class="g">secret route</span>']] },
 'new-year': { title:"The New Year's Countdown", code:'836', hook:["New Year's Eve",'plan?','A printable escape room before midnight'],
   scenes:[[5,50,40,'Find the <span class="g">rocket patterns</span>'],[6,50,45,'Who brought the <span class="g">sparklers?</span>'],[8,50,30,'Spin the <span class="g">code wheel</span>'],[9,45,45,'Fix the <span class="g">resolutions</span>'],[10,45,45,'The final <span class="g">countdown</span>']] },
 'birthday-vault': { title:'The Birthday Vault', code:'347', hook:['Birthday party','game?','A printable escape room for kids 6–12'],
   scenes:[[5,50,40,'Count the <span class="g">party table</span>'],[6,50,35,'Candles hide <span class="g">a word</span>'],[7,50,42,'Read the <span class="g">mirror message</span>'],[8,50,50,'Escape the <span class="g">maze</span>'],[9,50,35,'Solve the <span class="g">last riddle</span>']] },
 'pirate-treasure': { title:"Captain Tidewell's Treasure", code:'479', hook:['Pirate party','game?','A printable escape room for kids 6–12'],
   scenes:[[5,50,40,'Balance the <span class="g">ship’s scales</span>'],[6,50,30,'Read the <span class="g">signal flags</span>'],[7,50,35,'Fix the <span class="g">torn note</span>'],[8,50,50,'Search the <span class="g">treasure map</span>'],[9,50,40,'Follow the <span class="g">compass</span>']] },
};
const [,, game, outdir] = process.argv; const g = G[game];
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, recordVideo: { dir: outdir, size: { width: 1080, height: 1920 } } });
  const t0 = Date.now(); const p = await ctx.newPage(); const ev = []; const mark = k => ev.push([k, (Date.now() - t0) / 1000]);
  await p.goto((process.env.PLG_URL || 'http://localhost:8779/scene.html')); await p.waitForLoadState('networkidle');
  await p.evaluate(gm => { localStorage.setItem('paperlatch-' + gm + '-v1', JSON.stringify({ open: [], startedAt: Date.now() - 95000, finishedAt: null, hints: [], penalty: 0, level: 'classic', sound: false })); document.getElementById('f').src = '/' + gm + '/'; }, game);
  const f = p.frameLocator('#f'); await f.locator('#code-0').waitFor();
  await f.locator('#code-0').evaluate(el => el.closest('.lock').scrollIntoView({ block: 'center' }));
  for (const sc of g.scenes) await p.evaluate(n => new Promise(r => { const i = new Image(); i.onload = r; i.src = n; }), `/hq/${game}/p-${String(sc[0]).padStart(2,'0')}.png`);
  await p.evaluate(gm => new Promise(r => { const i = new Image(); i.onload = r; i.src = '/hq/' + gm + '/p-01.png'; }), game);
  await W(500); mark('start');
  await p.evaluate(([gm, h]) => { caption('', h[0] + '<br><span class="g">' + h[1] + '</span>', h[2]); page('/hq/' + gm + '/p-01.png', 50, 20, 1900, 1, 1.1); }, [game, g.hook]); mark('whoosh');
  await W(1800);
  for (let i = 0; i < g.scenes.length; i++) {
    const [n, ox, oy, txt] = g.scenes[i];
    await p.evaluate(([gm, n, ox, oy, txt, i]) => { caption('Lock ' + (i + 1) + ' of 5', txt, ''); page('/hq/' + gm + '/p-' + String(n).padStart(2, '0') + '.png', ox, oy, 1700, i % 2 ? -1 : 1); }, [game, n, ox, oy, txt, i]); mark('whoosh');
    await W(1450);
  }
  await p.evaluate(() => { caption('Then on your phone', 'Type the <span class="g">code…</span>', 'Every answer goes into a real lock'); phoneOn(); }); mark('whoosh');
  await W(700);
  await f.locator('#code-0').click();
  for (const ch of g.code) { await f.locator('#code-0').press(ch); mark('tick'); await W(330); }
  await W(250); await f.locator('form[data-i="0"] button').click(); mark('chime');
  await W(200); await p.evaluate(() => caption('Correct!', '<span class="g">Click!</span> It opens.', 'and sends you to the next envelope'));
  await W(2000);
  await p.evaluate(t => endcard(t, '5 locks · 3 levels<br><span class="g">Print it tonight</span>', 'Instant download on Etsy · link in bio'), g.title); mark('ding');
  await W(2600); mark('end');
  console.log(JSON.stringify(ev));
  await ctx.close(); await b.close();
})();
