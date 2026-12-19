(()=>{
'use strict';
const nl=document.documentElement.lang.startsWith('nl'), L=(en,n)=>nl?n:en;
const state={sound:true};
/* ---------- sound effects ---------- */
  let ac;
  function audio() {
    if (!state.sound) return null;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  // one note: freq (Hz), start offset (s), duration (s), wave type, volume, optional glide target
  function note(f, at, dur, type = "sine", vol = .22, to) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .03);
  }
  const SFX = {
    start() { [262, 330, 392, 523].forEach((f, i) => note(f, i * .11, .22, "triangle", .2)); note(523, .44, .7, "triangle", .22); note(784, .44, .7, "sine", .1); },
    correct() { [659, 784, 988, 1319].forEach((f, i) => note(f, i * .08, .2, "triangle", .2)); [2093, 2637, 3136].forEach((f, i) => note(f, .34 + i * .06, .18, "sine", .06)); },
    finale() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .13, .26, "triangle", .22)); note(1047, .8, 1.1, "triangle", .24); note(1319, .8, 1.1, "sine", .12); note(1568, .8, 1.1, "sine", .08); },
    wrong() { note(220, 0, .16, "square", .09); note(165, .17, .26, "square", .09); },
    hint() { note(392, 0, .3, "triangle", .2, 370); note(370, .32, .3, "triangle", .2, 349); note(349, .64, .7, "triangle", .2, 262); },
    freeHint() { note(880, 0, .14, "sine", .16); note(1175, .12, .22, "sine", .16); },
    alarm() { [0, .5, 1].forEach(t => { note(988, t, .18, "square", .08); note(784, t + .2, .22, "square", .08); }); },
    tick(last) { note(last ? 1568 : 1046, 0, .07, "square", .07); },
    timeUp() { note(392, 0, .5, "sawtooth", .12, 196); note(196, .5, 1.2, "sawtooth", .12, 98); },
    click() { note(1400, 0, .03, "square", .05); }
  };

  
const games=[
['moonbase','643',L('The airlock','De luchtsluis'),L('Find the value of each symbol. Enter them in this order:','Wat is elk symbool waard? Gebruik deze volgorde:'),'<b>★ ● ▲</b><div>★ + ★ = 12<br>★ + ● = 10<br>● + ▲ = 7</div>',L('Two stars make 12. Start by halving 12.','Twee sterren zijn samen 12. Halveer eerst 12.'),'★ = 6 · ● = 10 − 6 = 4 · ▲ = 7 − 4 = 3'],
['pirate-treasure','592',L('The captain’s map','De kaart van de kapitein'),L('Start at the flag. Move one square per arrow. Write down each number you land on.','Begin bij de vlag. Ga per pijl één vakje verder. Noteer elk cijfer waarop je landt.'),'<div class="map">'+[7,2,8,4,9,5,6,3,'⚑'].map(x=>'<span>'+x+'</span>').join('')+'</div><b>↑ ← ↑</b>',L('The first move takes you straight up to 5.','De eerste stap is recht omhoog naar 5.'),'↑ 5 · ← 9 · ↑ 2'],
['grand-hotel','817',L('The hotel safe','De hotelkluis'),L('Three keys were returned. Read their numbers from the earliest return to the latest.','Drie sleutels zijn teruggebracht. Lees de nummers van de vroegste tot de laatste tijd.'),'<div class="tags"><span>7<small>21:05</small></span><span>8<small>19:50</small></span><span>1<small>20:15</small></span></div>',L('Start with the only key returned before 20:00.','Begin met de enige sleutel die vóór 20:00 terugkwam.'),'19:50 → 8 · 20:15 → 1 · 21:05 → 7'],
['dino-rescue','354',L('The missing eggs','De verdwenen eieren'),L('Each nest started with 8 eggs. These are the eggs left. How many hatched in each nest, from left to right?','Elk nest had 8 eieren. Dit zijn de eieren die over zijn. Hoeveel eieren kwamen per nest uit? Lees van links naar rechts.'),'<div class="nests">'+[5,3,4].map(n=>'<span aria-label="'+n+'">'+'<i></i>'.repeat(n)+'</span>').join('')+'</div>',L('Subtract the eggs left in each nest from 8.','Trek per nest het aantal overgebleven eieren af van 8.'),'8 − 5 = 3 · 8 − 3 = 5 · 8 − 4 = 4'],
['birthday-vault','468',L('The magic ribbon','Het toverlint'),L('The magician adds 2 each time. Enter the three missing digits from left to right.','De goochelaar telt er telkens 2 bij op. Vul de drie ontbrekende cijfers van links naar rechts in.'),'<b>2 · ? · ? · ? · 10</b>',L('The first missing digit is 2 + 2.','Het eerste ontbrekende cijfer is 2 + 2.'),'2 → 4 → 6 → 8 → 10']
];
const trigger=document.querySelector('#try60'),d=document.createElement('dialog');
d.id='mini60';d.setAttribute('aria-labelledby','miniTitle');
d.innerHTML=`
<header><button class="btn line" id="noise"></button><span id="clock" role="timer"></span><button class="btn line" id="leave" aria-label="${L('Close','Sluiten')}">×</button></header>
<div id="bar"></div>
<div class="scene"><img alt=""><svg viewBox="0 0 80 94" aria-hidden="true"><path class="shackle" d="M20 46V30a20 20 0 0 1 40 0v16" fill="none" stroke="#f8e6bb" stroke-width="10" stroke-linecap="round"/><rect x="7" y="39" width="66" height="49" rx="10" fill="#edb65f" stroke="#fff1cd" stroke-width="3"/><path d="M37 66a7 7 0 1 1 6 0l2 9H35Z" fill="#492d19"/></svg></div>
<div class="play"><h2 id="miniTitle"></h2><p id="task"></p><div id="clue"></div>
<form autocomplete="off"><input type="text" inputmode="numeric" maxlength="3" placeholder="•••" aria-label="${L('Three-digit code','Driecijferige code')}"><button class="btn gold">${L('Unlock','Open slot')}</button></form>
<p id="message" role="status"></p><p id="tip" hidden></p>
<div class="choices"><button id="hint" class="btn line">${L('Hint','Tip')}</button><button id="retry" class="btn line">${L('Try again','Opnieuw')}</button>
<a class="btn gold" id="shop">${L('Full game on Etsy','Hele spel op Etsy')}</a><button class="btn line" id="next">${L('Another puzzle','Volgende puzzel')}</button></div></div>`;
document.body.append(d);
const $=q=>d.querySelector(q),field=$('input'),msg=$('#message'),hint=$('#hint'),tip=$('#tip'),clock=$('#clock'),bar=$('#bar'),form=$('form'),shop=$('#shop'),retry=$('#retry'),next=$('#next');
let bag=[],game,end,timer,last,playing=false;
function draw(){
 if(!bag.length){bag=games.slice();for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 const lastIndex=bag.length-1;
  if(bag[lastIndex]===game)[bag[0],bag[lastIndex]]=[bag[lastIndex],bag[0]]}
 game=bag.pop();start()
}
function soundLabel(){$('#noise').textContent=L('Sound ','Geluid ')+(state.sound?L('on','aan'):L('off','uit'));$('#noise').setAttribute('aria-pressed',String(state.sound))}
soundLabel();
$('#noise').onclick=()=>{state.sound=!state.sound;soundLabel();if(!state.sound&&ac)ac.suspend().catch(()=>{});else SFX.click()};
function stop(){clearInterval(timer);playing=false}
function round(action){document.dispatchEvent(new CustomEvent('plg-round',{detail:{action,game:game[0]}}))}
function finish(won){
 round(won?'win':'timeout');
 stop();form.hidden=hint.hidden=tip.hidden=true;retry.hidden=won;shop.hidden=!won||!shop.hasAttribute('href');next.hidden=false;
 d.classList.toggle('won',won);$('#miniTitle').textContent=won?L('Unlocked!','Slot open!'):L('Time’s up!','De tijd is om!');
 msg.textContent=won?L('Code ','Code ')+game[1]+'  ·  '+(60-last)+' s':L('Try the same lock again or pick another puzzle.','Probeer dit slot opnieuw of kies een andere puzzel.');
 if(won){$('#task').textContent=game[6];$('#clue').hidden=true;SFX.finale()}else SFX.timeUp();
 next.focus({preventScroll:true})
}
function tick(){
 if(!playing)return;
 const left=Math.max(0,Math.ceil((end-Date.now())/1000));
 if(left===last)return;last=left;
 clock.textContent=left===60?'01:00':'00:'+String(left).padStart(2,'0');bar.style.transform='scaleX('+left/60+')';
 clock.classList.toggle('urgent',left<=10);
 if(!left)finish(false);else if(left<=10)SFX.tick(left<=3)
}
function start(){
 stop();d.classList.remove('won');const [id,,title,task,clue,help]=game;
 $('.scene img').src='/assets/art/'+id+'.jpg';
 // Resolve the localized store link independently of button order.
 const link=document.querySelector('#catalogue [data-game="'+id+'"] a[href^="https://paperlatchgames.etsy.com/listing/"]');
 if(link)shop.href=link.href;
 else shop.removeAttribute('href');
 $('#miniTitle').textContent=title;$('#task').textContent=task;$('#clue').innerHTML=clue;tip.textContent=help;hint.textContent=L('Hint','Tip');
 field.value=msg.textContent='';form.hidden=hint.hidden=$('#clue').hidden=false;tip.hidden=next.hidden=retry.hidden=shop.hidden=true;
 if(!d.open)d.showModal();d.scrollTop=0;$('#noise').focus({preventScroll:true});
 playing=true;last=-1;end=Date.now()+60000;tick();timer=setInterval(tick,150);round('start');SFX.start()
}
field.oninput=()=>{field.value=field.value.replace(/[^0-9]/g,'');msg.textContent='';SFX.click()};
form.onsubmit=e=>{e.preventDefault();tick();if(!playing)return;
 if(field.value===game[1])return finish(true);
 SFX.wrong();msg.textContent=field.value.length<3?L('Enter three digits.','Vul drie cijfers in.'):L('Still locked. Try again!','Nog op slot. Probeer opnieuw!');
 field.focus();field.select()};
hint.onclick=()=>{if(!playing)return;tip.hidden=!tip.hidden;hint.textContent=tip.hidden?L('Hint','Tip'):L('Hide hint','Verberg tip');if(!tip.hidden){round('hint');SFX.freeHint()}};
retry.onclick=start;next.onclick=draw;$('#leave').onclick=()=>d.close();
d.onclose=()=>{stop();if(ac){ac.close().catch(()=>{});ac=null}};
trigger.onclick=()=>{document.querySelector('.demo video')?.pause();draw()};trigger.hidden=false;
})();