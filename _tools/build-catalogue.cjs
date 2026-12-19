// Run from the repository root with Node.js. --check never writes files.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const catalogue = require('../assets/games.js');
const root = 'https://playpaperlatch.com';
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const sitemap = fs.readFileSync('sitemap.xml','utf8');
const writes = [];
for (const nl of [false,true]) {
  const page = nl ? 'nl/index.html' : 'index.html';
  const source = fs.readFileSync(page,'utf8');
  const games = catalogue(nl).filter(g => g.status === 'live');
  const local = (en, dutch) => nl ? dutch : en;
  const items = [];
  const cards = games.map((g, i) => {
    const url = root + g.details;
    const product = fs.readFileSync(g.details.slice(1)+'index.html','utf8');
    assert(sitemap.includes('<loc>'+url+'</loc>'), url);
    assert(product.includes('rel="canonical" href="'+url+'"'), url);
    assert(product.includes('href="'+g.buyUrl+'"'), g.id);
    items.push({'@type':'ListItem',position:i+1,name:g.title,url});
    const bundle = g.id === 'holiday-bundle';
    const art = bundle ? 'home-hero' : g.art;
    const label = g.id === 'christmas-quiz' ? local('Open host screen','Open quizscherm') : local('Open phone lock','Open het slot');
    const lock = g.path ? '<a class="btn line" href="'+local('/','/nl/')+esc(g.path)+'">'+label+'</a>' : '';
    return [
      '<article class="card" data-game="'+esc(g.id)+'" data-tags="'+esc(g.tags)+'" data-ages="'+esc(g.ageRange)+'" data-players="'+esc(g.partyRange)+'">',
      '<a class="card-art" href="'+esc(g.details)+'" aria-label="'+esc(g.title)+'"><img src="/assets/art/'+esc(art)+'.jpg" width="800" height="450" alt="'+esc(bundle ? '' : g.alt)+'" loading="lazy"></a>',
      '<div class="card-body"><span class="kicker">'+esc(g.season)+'</span><h3><a href="'+esc(g.details)+'">'+esc(g.title)+'</a></h3><p>'+esc(g.tagline)+'</p><ul class="facts">'+[g.ages,g.players,g.time].map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>',
      '<div class="card-cta"><a class="btn gold" href="'+esc(g.details)+'">'+local('Game details','Spel bekijken')+'</a><a class="btn gold" href="'+esc(g.buyUrl)+'">'+local('View on Etsy','Bekijk op Etsy')+'</a></div>',
      lock+'</div></article>'
    ].join('\n');
  });
  assert(items.length && new Set(items.map(v=>v.url)).size === items.length);
  const marker = '<div class="grid" id="catalogue">';
  const start = source.indexOf(marker);
  const end = source.indexOf('\n</div>\n  </section>',start);
  assert(start >= 0 && end > start && source.slice(start,end).endsWith('</article>'), page);
  const html = source.slice(0,start+marker.length)+cards.join('\n')+source.slice(end);
  let found = false;
  const result = html.replace(/<script type="application\/ld\+json">([^<]+)<\/script>/g,(block,json)=>{
    const schema = JSON.parse(json);
    if (schema['@type'] !== 'CollectionPage') return block;
    found = true;
    schema.mainEntity = {'@type':'ItemList',numberOfItems:items.length,itemListElement:items};
    return '<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>';
  });
  assert(found,page);
  if (result !== source) writes.push([page,result]);
}
if (process.argv.includes('--check')) assert(!writes.length,'Regenerate the EN/NL cards with node _tools/build-catalogue.cjs');
else for (const [page,result] of writes) fs.writeFileSync(page,result);
