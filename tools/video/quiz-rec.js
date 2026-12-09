const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
 await p.goto('file://' + __dirname + '/quiz-clip.html'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(800);
 const fps=30, dur=19;
 for (let f=0; f<fps*dur; f++){ await p.evaluate(t=>render(t), f/fps); await p.screenshot({path: (process.env.FRAMES||__dirname+'/frames')+`/f${String(f).padStart(4,'0')}.jpg`, type:'jpeg', quality:90}); }
 await b.close(); })();
