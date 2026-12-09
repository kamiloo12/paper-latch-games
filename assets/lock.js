/* Paper Latch Games: shared phone-lock engine.
   Each game page defines window.GAME = { id, salt, minutes, levels?: [{id, name, minutes, hintPenalty (min), note}], locks: [{title, sub, ph, numeric, hash, hint, reveal}] }
   Answers are stored only as salted SHA-256 hashes. Nothing typed leaves the device; progress is kept in localStorage.
   Sound: synthesized effects (Web Audio) + a spoken game host (Web Speech, runs on the device, nothing is sent). */
(function () {
  const G = window.GAME;
  const KEY = "paperlatch-" + G.id + "-v1";
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} },
    clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  const LEVELS = G.levels || [{ id: "classic", name: "Classic", minutes: G.minutes || 60, hintPenalty: 0 }];
  const DEFAULT_LEVEL = (LEVELS.find(l => l.default) || LEVELS[0]).id;
  const fresh = (s, v) => ({ open: [], startedAt: null, finishedAt: null, hints: [], penalty: 0, level: DEFAULT_LEVEL, sound: s === undefined ? true : s, voice: v === undefined ? true : v });
  let state = Object.assign(fresh(), store.get() || {});
  if (state.voice === undefined) state.voice = true;
  const level = () => LEVELS.find(l => l.id === state.level) || LEVELS[0];
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  async function sha(s) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  const norm = s => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORDS[n] || String(n);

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

  /* ---------- spoken game host ---------- */
  const synth = window.speechSynthesis;
  let enVoice = null;
  function pickVoice() {
    if (!synth) return;
    const vs = synth.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang));
    const pref = [/Google UK English Female/i, /Samantha/i, /Serena|Kate|Martha|Daniel/i, /en-GB/i, /Google US English/i, /en-US/i];
    for (const p of pref) { const v = vs.find(v => p.test(v.name) || p.test(v.lang)); if (v) { enVoice = v; return; } }
    enVoice = vs[0] || null;
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }
  function say(text, delay = 0) {
    if (!state.voice || !state.sound || !synth || !text) return;
    setTimeout(() => {
      try {
        const u = new SpeechSynthesisUtterance(text);
        if (enVoice) u.voice = enVoice; u.lang = enVoice ? enVoice.lang : "en-GB";
        u.rate = 1; u.pitch = 1.05; u.volume = 1;
        synth.speak(u);
      } catch (e) {}
    }, delay);
  }
  /* phones only allow audio + speech after a tap: unlock both on the first tap */
  let unlocked = false;
  const unlock = () => {
    if (unlocked) return; unlocked = true;
    audio();
    try { if (synth && state.sound && state.voice) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } } catch (e) {}
  };
  document.addEventListener("pointerdown", unlock, { capture: true });
  document.addEventListener("keydown", unlock, { capture: true });
  const envelopeOf = i => { const m = G.locks[i] && /envelope\s+([A-Z])/i.exec(G.locks[i].sub || ""); return m ? m[1].toUpperCase() : null; };

  /* keep the phone screen awake while the clock runs */
  let wake = null;
  async function keepAwake() {
    try { if ("wakeLock" in navigator && state.startedAt && !state.finishedAt && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => { wake = null; }); } } catch (e) {}
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { keepAwake(); lastBucket = null; tick(); } });

  const ICON_LOCKED = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const ICON_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>';

  function render() {
    const root = $("locks"); root.innerHTML = "";
    G.locks.forEach((L, i) => {
      const isOpen = state.open.includes(i);
      const available = i === 0 || state.open.includes(i - 1);
      const el = document.createElement("section");
      el.className = "lock"; el.dataset.state = isOpen ? "open" : available ? "active" : "locked";
      el.setAttribute("aria-label", L.title);
      el.innerHTML = `
        <div class="lock-head"><div class="badge">${isOpen ? ICON_OPEN : ICON_LOCKED}</div>
          <div><h2>${i + 1}. ${esc(L.title)}</h2><p class="sub">${esc(L.sub)}</p></div></div>
        ${isOpen ? `<div class="reveal"><p>${esc(L.reveal)}</p></div>` : available ? `
          <form data-i="${i}" autocomplete="off">
            <input id="code-${i}" name="code" inputmode="${L.numeric ? "numeric" : "text"}" placeholder="${esc(L.ph)}" aria-label="Code for ${esc(L.title)}" autocapitalize="characters" spellcheck="false">
            <button class="primary" type="submit">Try it</button>
          </form>
          <p class="msg" id="msg-${i}" aria-live="polite"></p>
          ${state.hints.includes(i) ? `<p class="hint">${esc(L.hint)}</p>` : `<button class="ghost" type="button" data-hint="${i}">${level().hintPenalty ? `Show a hint (−${level().hintPenalty} min)` : "Show a hint"}</button>`}`
        : `<p class="sub">Opens after lock ${i}.</p>`}`;
      root.appendChild(el);
    });
    $("opened").textContent = state.open.length;
    $("total").textContent = G.locks.length;
    $("finale").hidden = state.open.length < G.locks.length;
    if (state.finishedAt && state.startedAt) {
      const s = Math.round((state.finishedAt - state.startedAt + (state.penalty || 0)) / 1000);
      $("finalTime").textContent = `${level().name} level · your time: ${Math.floor(s / 60)} min ${s % 60} s${state.penalty ? " (with hint penalties)" : ""}.`;
    }
    $("startBtn").hidden = !!state.startedAt;
    renderLevels();
  }

  function startClock(announce) {
    state.startedAt = Date.now(); store.set(state); lastBucket = null; timeUpSaid = false;
    keepAwake();
    if (announce) {
      SFX.start();
      say(`The clock is running! You have ${level().minutes} minutes. Good luck, team!`, 900);
    }
  }

  document.addEventListener("submit", async e => {
    const f = e.target.closest("form[data-i]"); if (!f) return;
    e.preventDefault();
    const i = +f.dataset.i, input = f.querySelector("input"), msg = $("msg-" + i);
    const guess = norm(input.value);
    if (!guess) { msg.textContent = "Type a code first."; msg.className = "msg bad"; return; }
    if (!state.startedAt) startClock(false);
    if (await sha(G.salt + guess) === G.locks[i].hash) {
      if (!state.open.includes(i)) state.open.push(i);
      const left = G.locks.length - state.open.length;
      if (synth) synth.cancel();
      if (left === 0) {
        state.finishedAt = Date.now(); SFX.finale();
        say(`Fantastic! You opened all ${word(G.locks.length)} locks. You did it!`, 1500);
        if (wake) { try { wake.release(); } catch (e) {} }
      } else {
        SFX.correct();
        const env = envelopeOf(i + 1);
        say(`Well done! Lock ${word(i + 1)} is open. ${left === 1 ? "Only one lock left!" : word(left)[0].toUpperCase() + word(left).slice(1) + " locks to go."}${env ? ` Open envelope ${env}.` : ""}`, 650);
      }
      store.set(state); render();
      const next = $("code-" + (i + 1)); if (next) next.focus();
    } else {
      msg.textContent = "Not quite. Check your puzzle sheet and try again."; msg.className = "msg bad";
      f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake");
      SFX.wrong(); store.set(state);
    }
  });
  document.addEventListener("click", e => {
    const h = e.target.closest("[data-hint]"); if (!h) return;
    state.hints.push(+h.dataset.hint);
    const pen = state.startedAt ? level().hintPenalty : 0;
    if (pen) {
      state.penalty = (state.penalty || 0) + pen * 60000;
      SFX.hint(); say(`Hint used. You lost ${word(pen)} minutes!`, 1300);
      const c = $("clock"); c.classList.remove("hit"); void c.offsetWidth; c.classList.add("hit");
    } else { SFX.freeHint(); say("Here is a hint.", 350); }
    store.set(state); render(); tick();
  });
  $("startBtn").onclick = () => { startClock(true); render(); const c = $("code-0"); if (c) c.focus(); };

  /* sound + voice toggles (the voice button is added here, so every game page gets it) */
  const soundBtn = $("soundBtn");
  let voiceBtn = $("voiceBtn");
  if (!voiceBtn && soundBtn && synth) {
    voiceBtn = document.createElement("button");
    voiceBtn.className = "ghost"; voiceBtn.id = "voiceBtn"; voiceBtn.type = "button";
    soundBtn.insertAdjacentElement("afterend", voiceBtn);
  }
  const syncSound = () => {
    soundBtn.textContent = "Sound: " + (state.sound ? "on" : "off"); soundBtn.setAttribute("aria-pressed", state.sound);
    if (voiceBtn) { voiceBtn.textContent = "Voice: " + (state.voice ? "on" : "off"); voiceBtn.setAttribute("aria-pressed", state.voice); voiceBtn.disabled = !state.sound; }
  };
  soundBtn.onclick = () => { state.sound = !state.sound; if (!state.sound && synth) synth.cancel(); store.set(state); syncSound(); if (state.sound) SFX.click(); };
  if (voiceBtn) voiceBtn.onclick = () => { state.voice = !state.voice; if (!state.voice && synth) synth.cancel(); store.set(state); syncSound(); if (state.voice) say("Voice on."); };
  $("resetBtn").onclick = () => { $("resetConfirm").hidden = false; };
  $("resetNo").onclick = () => { $("resetConfirm").hidden = true; };
  $("resetYes").onclick = () => { const keep = state.level; state = fresh(state.sound, state.voice); state.level = keep; store.clear(); if (synth) synth.cancel(); $("resetConfirm").hidden = true; render(); tick(); };

  function renderLevels() {
    const box = $("levels"); if (!box) return;
    if (LEVELS.length < 2) { box.hidden = true; return; }
    const locked = !!state.startedAt;
    box.innerHTML = `<p class="levels-label">${locked ? "Level" : "Choose your level"}</p><div class="levels" role="radiogroup" aria-label="Difficulty level">` +
      LEVELS.map(l => `<button type="button" role="radio" class="level${l.id === state.level ? " on" : ""}" data-level="${l.id}" aria-checked="${l.id === state.level}" ${locked && l.id !== state.level ? "disabled" : ""}>
        <b>${esc(l.name)}</b><span>${l.minutes} min${l.hintPenalty ? ` · hints −${l.hintPenalty} min` : ""}</span>${l.note ? `<small>${esc(l.note)}</small>` : ""}</button>`).join("") + `</div>` +
      (locked ? `<p class="sub">To change the level, reset the game.</p>` : "");
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-level]"); if (!b || state.startedAt) return;
    state.level = b.dataset.level; store.set(state); render(); tick();
  });

  /* clock + time announcements: every 5 minutes, the last minute, a 10-second countdown and time up */
  let lastBucket = null, lastSec = null, timeUpSaid = false;
  function announceTime(left) {
    const bucket = Math.ceil(left / 300000); // 5-minute blocks still to go
    if (lastBucket === null) { lastBucket = bucket; return; }
    if (bucket < lastBucket) {
      const mins = bucket * 5;
      lastBucket = bucket;
      if (mins >= 5 && mins < level().minutes) {
        if (mins <= 5) { SFX.alarm(); say("Hurry up! Only five minutes left!", 1500); }
        else { SFX.tick(true); say(`${mins} minutes left.`, 250); }
      }
    }
    const sec = Math.ceil(left / 1000);
    if (lastSec !== null && sec !== lastSec) {
      if (sec === 60) { SFX.alarm(); say("One minute left!", 1500); }
      if (sec <= 10 && sec >= 1) { SFX.tick(sec <= 3); if (sec <= 5) say(word(sec)); }
    }
    lastSec = sec;
    if (left === 0 && !timeUpSaid) {
      timeUpSaid = true; SFX.timeUp();
      say(`Time is up! You opened ${word(state.open.length)} of ${word(G.locks.length)} locks. You can keep playing to finish the adventure.`, 1700);
    }
  }
  function tick() {
    const clock = $("clock"), LIMIT = level().minutes * 60000;
    if (!state.startedAt) { clock.textContent = String(level().minutes).padStart(2, "0") + ":00"; clock.classList.remove("low"); return; }
    const left = Math.max(0, LIMIT - ((state.finishedAt || Date.now()) - state.startedAt) - (state.penalty || 0));
    const m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
    clock.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    clock.classList.toggle("low", left < 5 * 60000);
    if (!state.finishedAt) {
      if (left === 0 && lastSec === null) timeUpSaid = true; // page reopened after time ran out: stay quiet
      announceTime(left);
    }
  }
  setInterval(tick, 250);
  keepAwake();
  syncSound(); render(); tick();
})();
