// Exercise production scripts with an offline DOM and a recording Umami stub.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const catalogue = require('../assets/games.js');
const [marketing, locks] = JSON.parse(fs.readFileSync(0,'utf8'));
const stats = new vm.Script(fs.readFileSync('assets/stats.js','utf8'));
const challenge = new vm.Script(fs.readFileSync('assets/challenge.js','utf8'));
function run(path, navigator = {}, choice) {
  const log = [], scripts = [], buttons = [{},{}], events = {};
  const location = new URL('https://playpaperlatch.com'+path+'?private=secret#secret');
  let panel, settings;
  const document = {
    documentElement: {lang:path.startsWith('/nl/')?'nl':'en'},
    createElement:()=>({
      dataset:{}, setAttribute(){}, querySelector:()=>({}), querySelectorAll:()=>buttons,
      open:false, showModal(){this.open=true}, close(){this.open=false}
    }),
    head:{append(s){if(s.src) scripts.push(s)}},
    body:{append(el){panel=el}},
    querySelector:q=>q==='footer'?{append(el){settings=el}}:q.startsWith('link')?{href:location.origin+path}:null,
    addEventListener:(name,fn)=>events[name]=fn
  };
  const window = {addEventListener(){},umami:{track(name,data){
    const value = window.plgFilter('event',{name,data,url:'secret',referrer:'secret'});
    if(value) log.push(value);
  }}};
  const localStorage = {getItem:()=>JSON.stringify(choice),setItem:(_,s)=>choice=JSON.parse(s)};
  stats.runInNewContext({window,document,URL,URLSearchParams,location,navigator,localStorage});
  function click(href) {
    events.click({target:{closest:()=>({href:new URL(href,location).href,closest:()=>null})}});
  }
  return {log,scripts,buttons,events,click,panel,settings};
}
const consent = {choice:'yes',until:Date.now()+60000};
assert(!run('/',{},consent).panel.open);
assert(!run('/nl/',{},{...consent,choice:'no'}).panel.open);
assert(run('/',{},{...consent,choice:'invalid'}).panel.open);
assert(run('/',{},{...consent,until:1}).panel.open);
for (const path of [...locks,'/starter/']) {
  assert.equal(run(path,{},consent).scripts.length,0,path);
}
for (const nav of [{globalPrivacyControl:true},{doNotTrack:'1'}]) {
  assert.equal(run('/',nav,consent).scripts.length,0);
}
assert.equal(run('/',{},{choice:'yes',until:1}).scripts.length,0);
for (const path of [...marketing,'/tips/new-guide/','/nl/tips/nieuw-artikel/']) {
  const r = run(path);
  assert.equal(r.scripts.length,0,path);
  assert.equal(typeof r.buttons[0].onclick,'function',path);
  assert.equal(r.panel.open,!path.endsWith('/privacy/'),path);
  r.settings.onclick();
  assert(r.panel.open);
  r.buttons[0].onclick();
  assert(!r.panel.open);
  assert.equal(r.scripts.length,0,path);
  r.settings.onclick();
  assert(r.panel.open);
  r.buttons[1].onclick();
  assert.equal(r.scripts.length,1,path);
  assert(!r.panel.open);
  assert.equal(r.scripts[0].dataset.autoPageview,'false');
  assert.equal(r.scripts[0].dataset.beforeSend,'plgFilter');
  r.scripts[0].onload();
  assert.equal(r.log[0].url,path);
  for (const free of ['/nl/papegaai/','/free-pirate/','/free/','/nl/winterpuzzel/','/starter/']) {
    r.click(free);
    assert.equal(r.log.at(-1).name,'free_lock_click',free);
  }
  r.click('/downloads/PapegaaiPickles-GRATIS-A4-NL.pdf');
  assert.equal(r.log.at(-1).name,'free_download');
  r.events['plg-club']();
  assert.equal(r.log.at(-1).data.step,'form_response');
  const count = r.log.length;
  r.buttons[0].onclick();
  r.click('/starter/');
  assert.equal(r.log.length,count,path);
  assert(!JSON.stringify(r.log).includes('secret'));
}

for (const nl of [false,true]) {
  const r = run(nl?'/nl/':'/',{},consent);
  r.scripts[0].onload();
  const games = catalogue(nl);
  for (const game of games.filter(g=>g.status==='live')) {
    r.click(game.buyUrl);
    assert.equal(r.log.at(-1).data.game,game.id,game.buyUrl);
  }
  const nodes = {};
  function node(key) {
    return nodes[key] ??= {style:{},classList:{toggle(){},remove(){}},focus(){},select(){},pause(){},
      querySelector:node,setAttribute(){},removeAttribute(k){delete this[k]},
      hasAttribute(k){return k in this},showModal(){this.open=true}};
  }
  let missing = false;
  const document = {
    documentElement:{lang:nl?'nl':'en'},createElement:node,body:{append(){}},
    dispatchEvent:e=>r.events[e.type](e),
    querySelector(q) {
      if(!q.startsWith('#catalogue')) return node(q);
      const game = games.find(g=>q.includes('[data-game="'+g.id+'"]'));
      assert(game && q.includes('a[href^="https://paperlatchgames.etsy.com/listing/"]'),q);
      return missing?null:{href:game.buyUrl};
    }
  };
  class CustomEvent { constructor(type,{detail}){Object.assign(this,{type,detail})} }
  challenge.runInNewContext({document,window:{},CustomEvent,setInterval(){},clearInterval(){}});
  const answers = {'moonbase':'643','pirate-treasure':'592','grand-hotel':'817',
                   'dino-rescue':'354','birthday-vault':'468'};
  node('#try60').onclick();
  const seen = new Set();
  for(let i=0;i<Object.keys(answers).length;i++) {
    if(i) node('#next').onclick();
    const start = r.log.at(-1);
    assert.equal(start.name,'puzzle_start');
    const id = start.data.game;
    seen.add(id);
    assert.equal(node('#shop').href,games.find(g=>g.id===id).buyUrl);
    node('#hint').onclick();
    assert.equal(r.log.at(-1).name,'puzzle_hint');
    node('input').value = answers[id];
    node('form').onsubmit({preventDefault(){}});
    assert.equal(r.log.at(-1).name,'puzzle_win',id);
    assert.equal(node('#shop').hidden,false);
    assert.deepEqual(Object.keys(r.log.at(-1).data).sort(),['game','lang']);
  }
  assert.equal(seen.size,Object.keys(answers).length);
  missing=true;
  node('#next').onclick();
  assert(!node('#shop').href,'Missing card retained previous shop link');
}
console.log('PASS: consent, exclusions, listing IDs, EN/NL puzzle rounds and missing-link fallback');
