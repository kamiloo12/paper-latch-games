#!/usr/bin/env node
// Graphics QA – layout check of the HTML a graphic is rendered from.
// Usage: node qa_html.js <format> <file.html> [more.html ...]
//   format = key from ../formats.json (ig-post, reel, pin, etsy-listing ...)
// Viewport = format size / scale, where scale = 2 (our pipeline renders at deviceScaleFactor 2).
// Override with env QA_SCALE=1 if the HTML is authored at full pixel size.
// Exit code 1 if any ERROR found.
//
// Opt-outs (use sparingly, only when intentional):
//   data-qa="bleed"   element may run off canvas / be cropped (full-bleed photo, decorative shape)
//   data-qa="ignore"  skip element and its children
//   class "foot" or data-qa="footer" = footer bar; nothing else may overlap it
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const formats = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'formats.json'), 'utf8'));
const [fmtKey, ...files] = process.argv.slice(2);
const fmt = formats[fmtKey];
if (!fmt || !files.length) { console.error('usage: qa_html.js <' + Object.keys(formats).filter(k => k[0] != '_').join('|') + '> files...'); process.exit(2); }
const SCALE = +(process.env.QA_SCALE || 2);
const W = Math.round(fmt.size[0] / SCALE), H = Math.round(fmt.size[1] / SCALE);

(async () => {
  const b = await chromium.launch(); let errors = 0;
  for (const f of files) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.goto('file://' + path.resolve(f)); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
    const issues = await p.evaluate(({ W, H, safe, SCALE }) => {
      const out = [], add = (lvl, msg, el) => out.push({ lvl, msg, el: desc(el) });
      const desc = el => { if (!el) return ''; const t = (el.innerText || el.alt || el.getAttribute('src') || '').replace(/\s+/g, ' ').trim().slice(0, 50); return `<${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''}> "${t}"`; };
      const skip = el => el.closest('[data-qa="ignore"]');
      const bleed = el => el.closest('[data-qa="bleed"]');
      const vis = el => { const s = getComputedStyle(el); return s.display != 'none' && s.visibility != 'hidden' && +s.opacity > 0.05; };
      const area = r => Math.max(0, r.width) * Math.max(0, r.height);
      const inter = (a, c) => ({ left: Math.max(a.left, c.left), top: Math.max(a.top, c.top), right: Math.min(a.right, c.right), bottom: Math.min(a.bottom, c.bottom), get width() { return this.right - this.left }, get height() { return this.bottom - this.top } });
      // leaf content: elements with own text, images, svgs
      const all = [...document.body.querySelectorAll('*')].filter(el => !skip(el) && vis(el));
      const ownText = el => [...el.childNodes].some(n => n.nodeType == 3 && n.textContent.trim());
      const content = all.filter(el => el.tagName == 'IMG' || el.tagName == 'svg' || ownText(el));
      const texts = content.filter(ownText);
      const tbox = el => { let L=1e9,T=1e9,R=-1e9,B=-1e9; for (const n of el.childNodes) if (n.nodeType==3 && n.textContent.trim()) { const rg=document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) { L=Math.min(L,q.left);T=Math.min(T,q.top);R=Math.max(R,q.right);B=Math.max(B,q.bottom);} } return L<R ? {left:L,top:T,right:R,bottom:B,width:R-L,height:B-T} : el.getBoundingClientRect(); };
      const footer = document.querySelector('.foot,[data-qa="footer"]');
      const fr = footer && footer.getBoundingClientRect();
      const canvas = { left: 0, top: 0, right: W, bottom: H };
      for (const el of content) {
        if (footer && footer.contains(el)) continue;
        const r = ownText(el) ? tbox(el) : el.getBoundingClientRect(); if (area(r) < 4) continue;
        const isB = bleed(el);
        // 1. off canvas
        const onCanvas = area(inter(r, canvas)) / area(r);
        if (!isB && onCanvas < 0.995) add('ERROR', `wychodzi poza kadr (${Math.round((1 - onCanvas) * 100)}% poza)`, el);
        // 2. clipped by an overflow:hidden ancestor (the "zoom crop" bug)
        let vr = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        for (let a = el.parentElement; a && a != document.body; a = a.parentElement) {
          const s = getComputedStyle(a);
          if (s.overflow != 'visible' || s.overflowX != 'visible' || s.overflowY != 'visible') vr = inter(vr, a.getBoundingClientRect());
        }
        const shown = area(vr) / area(r);
        if (!isB && shown < 0.97) add('ERROR', `przycięte przez kontener (widać ${Math.round(shown * 100)}%)`, el);
        // 3. overlaps footer
        if (fr && area(inter(r, fr)) > 6 && !isB) add('ERROR', 'nachodzi na stopkę', el);
        if (!ownText(el) && !isB && safe.bottom && r.bottom > H * (1 - safe.bottom) + 4) add('WARN', 'obrazek schodzi w dolną strefę UI (pole odpowiedzi / podpis)', el);
        // 4. safe zones (text only – UI overlays)
        if (ownText(el)) {
          if (safe.top && r.top < H * safe.top) add('ERROR', `tekst w górnej strefie UI (<${Math.round(safe.top * 100)}% wysokości)`, el);
          if (safe.bottom && r.bottom > H * (1 - safe.bottom) && !(fr && footer.contains(el))) add('ERROR', `tekst w dolnej strefie UI (>${Math.round((1 - safe.bottom) * 100)}%)`, el);
          if (safe.right && r.right > W * (1 - safe.right)) add('WARN', 'tekst pod przyciskami po prawej (rolka)', el);
          const side = (safe.side || 0) * W;
          if (side && (r.left < side - 1 || r.right > W - side + 1)) add('WARN', `tekst bliżej krawędzi niż ${Math.round(safe.side * 100)}%`, el);
          // 5. text overflow inside its own box
          if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX != 'visible') add('ERROR', 'tekst nie mieści się w polu (ucięty)', el);
          // 6. too small to read on a phone (final px)
          const fs = parseFloat(getComputedStyle(el).fontSize) * SCALE * (1080 / (W * SCALE));
          if (fs < 20) add('WARN', `bardzo mały tekst (${Math.round(fs)}px przy szer. 1080)`, el);
        }
        // 7. images upscaled beyond source resolution
        if (el.tagName == 'IMG' && el.naturalWidth && r.width * SCALE > el.naturalWidth * 1.15) add('WARN', `obraz rozciągnięty ${Math.round(r.width * SCALE / el.naturalWidth * 100)}% (rozmyty)`, el);
        if (el.tagName == 'IMG' && !el.naturalWidth) add('ERROR', 'obraz się nie wczytał', el);
      }
      // 8. text-on-text collisions
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i], c = texts[j]; if (a.contains(c) || c.contains(a)) continue;
        const ov = area(inter(tbox(a), tbox(c)));
        if (ov > 0.15 * Math.min(area(tbox(a)), area(tbox(c)))) add('ERROR', 'tekst nachodzi na inny tekst: ' + desc(c), a);
      }
      // 8b. image/phone/page covering text (e.g. phone over the logo). Opt-out: data-qa="overlay" on the text.
      const imgs = content.filter(el => el.tagName == 'IMG' || el.tagName == 'svg');
      for (const t of texts) {
        if (t.closest('[data-qa="overlay"]')) continue;
        const tr = tbox(t), ta = area(tr); if (ta < 4) continue;
        for (const im of imgs) {
          if (im.contains(t) || t.contains(im)) continue;
          const box = (im.closest('.phone,.page') || im);
          if (box.contains(t)) continue;
          const ov = area(inter(tr, box.getBoundingClientRect()));
          const br = box.getBoundingClientRect(), gap = Math.max(br.left - tr.right, tr.left - br.right, br.top - tr.bottom, tr.top - br.bottom);
          if (ov <= 0.10 * ta && gap < 8) { add('WARN', `obrazek tylko ${Math.max(0, gap).toFixed(0)}px od tekstu (zlewa się): ` + desc(im), t); continue; }
          if (ov > 0.10 * ta) {
            // which one is painted on top?
            const cx = (Math.max(tr.left, box.getBoundingClientRect().left) + Math.min(tr.right, box.getBoundingClientRect().right)) / 2;
            const cy = (Math.max(tr.top, box.getBoundingClientRect().top) + Math.min(tr.bottom, box.getBoundingClientRect().bottom)) / 2;
            const topEl = document.elementFromPoint(cx, cy);
            const textOnTop = topEl && (t.contains(topEl) || topEl.contains(t));
            add(textOnTop ? 'WARN' : 'ERROR', (textOnTop ? 'tekst leży na obrazku: ' : 'obrazek zasłania tekst: ') + desc(im), t);
            break;
          }
        }
      }
      // 9. empty canvas edges vs content (page scroll)
      if (document.documentElement.scrollHeight > H + 2 || document.documentElement.scrollWidth > W + 2) add('ERROR', `treść większa niż kadr (${document.documentElement.scrollWidth}×${document.documentElement.scrollHeight} > ${W}×${H})`, document.body);
      return out;
    }, { W, H, safe: fmt.safe, SCALE });
    const uniq = [...new Map(issues.map(i => [i.lvl + i.msg + i.el, i])).values()];
    const e = uniq.filter(i => i.lvl == 'ERROR').length; errors += e;
    console.log(`${e ? '✗' : '✓'} ${path.relative(process.cwd(), f)} [${fmtKey} ${W}×${H}@${SCALE}x] ${e} błędów, ${uniq.length - e} ostrzeżeń`);
    for (const i of uniq) console.log(`   ${i.lvl}: ${i.msg} — ${i.el}`);
    await p.close();
  }
  await b.close(); process.exit(errors ? 1 : 0);
})();
