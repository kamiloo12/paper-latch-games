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
  const fresh = (s, v) => ({ attempts: {}, open: [], startedAt: null, finishedAt: null, hints: [], penalty: 0, level: DEFAULT_LEVEL, sound: s === undefined ? true : s, voice: v === undefined ? true : v });
  let state = Object.assign(fresh(), store.get() || {});
  if (state.voice === undefined) state.voice = true;
  const level = () => LEVELS.find(l => l.id === state.level) || LEVELS[0];
  const $ = id => document.getElementById(id);
  const LANG = (G.lang || document.documentElement.lang || "en").slice(0, 2) === "nl" ? "nl" : "en";
  const T = {
    en: { tryIt: "Try it", hint: "Show a hint", opensAfter: i => `Opens after lock ${i}.`, codeFor: t => `Code for ${t}`,
      time: (lv, m, s, pen) => `${lv ? lv + " level · y" : "Y"}our time: ${m} min ${s} s${pen ? " (with hint penalties)" : ""}.`,
      typeFirst: "Type a code first.", notQuite: "Not quite. Check your puzzle sheet and try again.",
      level: "Level", choose: "Choose your level", hints: "hints", changeLevel: "To change the level, reset the game.",
      sound: "Sound", voice: "Voice", on: "on", off: "off",
      clubT: "Want another adventure, free?", clubP: "Join the Paper Latch Club: a free pirate escape room today and a new free family game every month.", clubB: "Get the free game",
      clubT2: "Liked it? There's more, free.", clubP2: "Join the Paper Latch Club: a new free family game every month, plus ideas for parties and rainy days.", clubB2: "Join the free club" },
    nl: { tryIt: "Probeer", hint: "Toon een hint", opensAfter: i => `Gaat open na slot ${i}.`, codeFor: t => `Code voor ${t}`,
      time: (lv, m, s, pen) => `${lv ? "Niveau " + lv + " · j" : "J"}ullie tijd: ${m} min ${s} s${pen ? " (met strafminuten voor hints)" : ""}.`,
      typeFirst: "Typ eerst een code.", notQuite: "Bijna! Kijk nog eens goed naar je puzzelblad en probeer het opnieuw.",
      level: "Niveau", choose: "Kies je niveau", hints: "hints", changeLevel: "Ander niveau? Begin het spel dan opnieuw.",
      sound: "Geluid", voice: "Stem", on: "aan", off: "uit",
      clubT: "Nog een avontuur, gratis?", clubP: "Word lid van de Paper Latch Club: vandaag een gratis piraten-escaperoom en elke maand een nieuw gratis spel voor het hele gezin.", clubB: "Haal het gratis spel",
      clubT2: "Leuk gevonden? Er is meer, gratis.", clubP2: "Word lid van de Paper Latch Club: elke maand een nieuw gratis spel, plus ideeën voor feestjes en regenachtige dagen.", clubB2: "Word gratis lid" }
  }[LANG];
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

  /* ---------- spoken game host ----------
     Warm recorded voice clips (assets/voice/<id>.mp3, listed in manifest.json) when available,
     otherwise the device's own voice reads the same lines. */
  const W2 = n => ["zero","one","two","three","four","five","six","seven","eight","nine","ten"][n] || String(n);
  const NUM = { 5: "Five", 10: "Ten", 15: "Fifteen", 20: "Twenty", 25: "Twenty-five", 30: "Thirty", 35: "Thirty-five", 40: "Forty", 45: "Forty-five", 50: "Fifty", 55: "Fifty-five", 60: "Sixty", 65: "Sixty-five", 70: "Seventy", 75: "Seventy-five" };
  const LINES = { hurry5: "Five minutes left! Quick, quick, you can do it!", min1: "One minute left! Hurry, hurry!",
    hint_pen: "Oops! That hint cost you three minutes. Never mind, keep going!", hint_free: "Here's a little hint for you.",
    finale: "You did it! All the locks are open. Amazing teamwork, well done everyone!",
    timeup: "Time's up! But don't worry, you can keep playing and finish the adventure.", voice_on: "Hello! I'll be your game helper." };
  for (const m of [10, 30, 40, 45, 60, 75]) LINES["start_" + m] = `Here we go! The clock is running. You have ${NUM[m].toLowerCase()} minutes. Good luck, team!`;
  for (let m = 10; m <= 70; m += 5) LINES["left_" + m] = `${NUM[m]} minutes left. ${m >= 30 ? "You're doing great!" : m >= 20 ? "Keep going!" : "Nearly there!"}`;
  for (let n = 1; n <= 5; n++) { LINES["count_" + n] = NUM[n] ? NUM[n] + "!" : W2(n)[0].toUpperCase() + W2(n).slice(1) + "!"; LINES["well_" + n] = `Hooray! Lock ${W2(n)} is open!`; }
  ["one","two","three","four"].forEach((w, k) => { LINES["count_" + (k + 1)] = w[0].toUpperCase() + w.slice(1) + "!"; LINES["togo_" + (k + 1)] = k === 0 ? "Just one more lock to go!" : `${w[0].toUpperCase() + w.slice(1)} more locks to go.`; });
  "ABCDE".split("").forEach(L => { LINES["env_" + L] = `Now open envelope ${L}.`; });
  if (LANG === "nl") {
    const NNL = { 1: "één", 2: "twee", 3: "drie", 4: "vier", 5: "vijf", 10: "tien", 15: "vijftien", 20: "twintig", 25: "vijfentwintig", 30: "dertig", 35: "vijfendertig", 40: "veertig", 45: "vijfenveertig", 50: "vijftig", 55: "vijfenvijftig", 60: "zestig", 65: "vijfenzestig", 70: "zeventig", 75: "vijfenzeventig" };
    const cap = w => w[0].toUpperCase() + w.slice(1);
    for (const k of Object.keys(LINES)) delete LINES[k];
    Object.assign(LINES, { hurry5: "Nog vijf minuten! Snel, snel, jullie kunnen het!", min1: "Nog één minuut! Opschieten!",
      hint_pen: "Oei! Die hint kost drie minuten. Geeft niks, ga lekker door!", hint_free: "Hier is een kleine hint voor jullie.",
      finale: "Het is gelukt! Alle sloten zijn open. Geweldig teamwerk, goed gedaan allemaal!",
      timeup: "De tijd is om! Maar geen zorgen, jullie mogen gewoon doorspelen en het avontuur afmaken.", voice_on: "Hallo! Ik ben jullie spelhulp." });
    for (const m of [10, 30, 40, 45, 60, 75]) LINES["start_" + m] = `Daar gaan we! De klok loopt. Jullie hebben ${NNL[m]} minuten. Veel succes, team!`;
    for (let m = 10; m <= 70; m += 5) LINES["left_" + m] = `Nog ${NNL[m]} minuten. ${m >= 30 ? "Jullie doen het super!" : m >= 20 ? "Ga zo door!" : "Bijna klaar!"}`;
    for (let n = 1; n <= 5; n++) { LINES["count_" + n] = cap(NNL[n]) + "!"; LINES["well_" + n] = `Hoera! Slot ${NNL[n]} is open!`; }
    for (let n = 1; n <= 4; n++) LINES["togo_" + n] = n === 1 ? "Nog maar één slot te gaan!" : `Nog ${NNL[n]} sloten te gaan.`;
    "ABCDE".split("").forEach(L => { LINES["env_" + L] = `Open nu envelop ${L}.`; });
  }

  const synth = window.speechSynthesis;
  let enVoice = null;
  function pickVoice() {
    if (!synth) return;
    const vs = synth.getVoices().filter(v => new RegExp("^" + LANG + "(-|_|$)", "i").test(v.lang));
    const pref = LANG === "nl" ? [/natural|neural|premium|enhanced/i, /Fenna|Colette|Ellen|Claire|Xander|Maarten|Dena/i, /Google Nederlands/i, /female/i, /nl-NL/i, /nl-BE/i] : [/natural|neural|premium|enhanced/i, /Ava|Serena|Libby|Sonia|Jenny|Aria|Samantha|Karen|Moira|Tessa/i, /Google UK English Female/i, /Google US English/i, /female/i, /en-GB/i, /en-US/i];
    for (const p of pref) { const v = vs.find(v => p.test(v.name)); if (v) { enVoice = v; return; } }
    enVoice = vs[0] || null;
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }

  const VOICE_BASE = (document.currentScript && document.currentScript.src || "").replace(/lock\.js.*$/, LANG === "nl" ? "voice/nl/" : "voice/");
  let clips = null, clipsLoading = null; const buffers = {};
  function loadClips() {
    if (clipsLoading) return clipsLoading;
    clipsLoading = fetch(VOICE_BASE + "manifest.json").then(r => r.ok ? r.json() : null).then(m => { clips = m && m.clips ? new Set(m.clips) : null; }).catch(() => { clips = null; });
    return clipsLoading;
  }
  async function buffer(id) {
    if (buffers[id]) return buffers[id];
    const a = audio(); if (!a) return null;
    const data = await (await fetch(VOICE_BASE + id + ".mp3")).arrayBuffer();
    buffers[id] = await new Promise((ok, no) => a.decodeAudioData(data, ok, no));
    return buffers[id];
  }
  let speakChain = Promise.resolve(), voiceEndsAt = 0;
  // say(["well_2", "togo_3", "env_C"], delayMs): plays the lines one after another
  function say(ids, delay = 0) {
    if (!state.voice || !state.sound) return;
    ids = (Array.isArray(ids) ? ids : [ids]).filter(id => LINES[id]);
    if (!ids.length) return;
    setTimeout(() => {
      speakChain = speakChain.then(async () => {
        await loadClips();
        if (clips && ids.every(id => clips.has(id))) {
          for (const id of ids) {
            try {
              const buf = await buffer(id), a = audio(); if (!buf || !a) return;
              const src = a.createBufferSource(), g = a.createGain(); g.gain.value = 1;
              src.buffer = buf; src.connect(g).connect(a.destination);
              const t = Math.max(a.currentTime + .02, voiceEndsAt); src.start(t); voiceEndsAt = t + buf.duration + .12;
            } catch (e) {}
          }
        } else if (synth) {
          try {
            const u = new SpeechSynthesisUtterance(ids.map(id => LINES[id]).join(" "));
            if (enVoice) u.voice = enVoice; u.lang = enVoice ? enVoice.lang : (LANG === "nl" ? "nl-NL" : "en-GB");
            u.rate = .95; u.pitch = 1.12; u.volume = 1;
            synth.speak(u);
          } catch (e) {}
        }
      });
    }, delay);
  }
  const hush = () => { if (synth) synth.cancel(); };
  window.PL_LINES = LINES; /* used by the voice-clip build script */
  /* phones only allow audio + speech after a tap: unlock both on the first tap */
  let unlocked = false;
  const unlock = () => {
    if (unlocked) return; unlocked = true;
    audio();
    try { if (synth && state.sound && state.voice) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } } catch (e) {}
  };
  document.addEventListener("pointerdown", unlock, { capture: true });
  document.addEventListener("keydown", unlock, { capture: true });
  const envelopeOf = i => { const m = G.locks[i] && /envelop(?:e)?\s+([A-Z])/i.exec(G.locks[i].sub || ""); return m ? m[1].toUpperCase() : null; };

  /* keep the phone screen awake while the clock runs */
  let wake = null;
  async function keepAwake() {
    try { if ("wakeLock" in navigator && state.startedAt && !state.finishedAt && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => { wake = null; }); } } catch (e) {}
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { keepAwake(); lastBucket = null; tick(); } });

  const ICON_LOCKED = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const ICON_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>';

  // Expert guests must match the suspect to the room in the printed alibi grid.
  const alibi = i => i === 2 && /^grand-hotel(-nl)?$/.test(G.id) && level().id === "expert";
  const alibiHash = "8712736fe6f822906ca02a7ae88598ac8bfc96a7253a5fd7191c67d0910053d3";
  const roomLabel = LANG === "nl" ? "Ook nodig: het kamernummer van de dief (3 cijfers)." : "Also enter the thief’s room number (3 digits).";
  const remaining = i => Math.max(0, Math.ceil(((state.attempts[i]?.until || 0) - Date.now()) / 1000));
  function syncWait() {
    const f = document.querySelector("#locks form[data-i]");
    if (!f) return;
    const i = +f.dataset.i, seconds = remaining(i);
    const button = f.querySelector("button");
    const msg = $("msg-" + i);
    if (seconds) {
      button.disabled = true;
      const label = (LANG === "nl" ? "Wacht " : "Wait ") + seconds + " s";
      if (button.textContent !== label) button.textContent = label;
      const suggest = state.attempts[i].count >= 5 && !state.hints.includes(i);
      const note = LANG === "nl"
        ? "Nog niet goed. Bekijk de aanwijzingen opnieuw." + (suggest ? " Wil je een hint? Gebruik de knop hieronder." : "")
        : "Not quite. Check the clues again. " + (suggest ? "Need a hint? Use the button below." : "");
      if (msg.textContent !== note) msg.textContent = note;
      msg.className = "msg bad";
    } else if (button.disabled) {
      button.disabled = false;
      button.textContent = T.tryIt;
      msg.textContent = LANG === "nl" ? "Probeer het opnieuw." : "Try again.";
      msg.className = "msg";
    }
  }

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
            <input id="code-${i}" name="code" inputmode="${L.numeric ? "numeric" : "text"}" placeholder="${esc(L.ph)}" aria-label="${esc(T.codeFor(L.title))}" autocapitalize="characters" spellcheck="false">
            ${alibi(i) ? `<label for="room-${i}" style="flex-basis:100%">${roomLabel}</label><input id="room-${i}" name="room" inputmode="numeric" placeholder="000" autocomplete="off">` : ""}
            <button class="primary" type="submit">${T.tryIt}</button>
          </form>
          <p class="msg" id="msg-${i}" aria-live="polite"></p>
          ${state.hints.includes(i) ? `<p class="hint">${esc(L.hint)}</p>` : `<button class="ghost" type="button" data-hint="${i}">${level().hintPenalty ? `${T.hint} (−${level().hintPenalty} min)` : T.hint}</button>`}`
        : `<p class="sub">${T.opensAfter(i)}</p>`}`;
      root.appendChild(el);
    });
    $("opened").textContent = state.open.length;
    $("total").textContent = G.locks.length;
    $("finale").hidden = state.open.length < G.locks.length;
    if (state.finishedAt && state.startedAt) {
      const s = Math.round((state.finishedAt - state.startedAt + (state.penalty || 0)) / 1000);
      $("finalTime").textContent = T.time(G.levels ? level().name : "", Math.floor(s / 60), s % 60, state.penalty);
    }
    $("startBtn").hidden = !!state.startedAt;
    renderLevels();
    syncWait();
  }

  function startClock(announce) {
    state.startedAt = Date.now(); store.set(state); lastBucket = null; timeUpSaid = false;
    keepAwake();
    if (announce) {
      SFX.start();
      say("start_" + level().minutes, 900); loadClips().then(() => { if (clips) [...clips].forEach(id => buffer(id).catch(() => {})); });
    }
  }

  document.addEventListener("submit", async e => {
    const f = e.target.closest("form[data-i]"); if (!f) return;
    e.preventDefault();
    const i = +f.dataset.i, input = f.querySelector("input"), msg = $("msg-" + i);
    if (!f.isConnected || f.dataset.busy || remaining(i) || state.open.includes(i)) return;
    const guess = norm(input.value);
    if (!guess) { msg.textContent = T.typeFirst; msg.className = "msg bad"; return; }
    const room = alibi(i) ? f.elements.room.value.trim() : "";
    if (alibi(i) && !/^\d{3}$/.test(room)) {
      msg.textContent = roomLabel; msg.className = "msg bad"; return;
    }
    if (!state.startedAt) startClock(false);
    f.dataset.busy = "1";
    let digest;
    try { digest = await sha(G.salt + guess + room); }
    finally { delete f.dataset.busy; }
    if (!f.isConnected) return;
    if (digest === (alibi(i) ? alibiHash : G.locks[i].hash)) {
      delete state.attempts[i];
      if (!state.open.includes(i)) state.open.push(i);
      const left = G.locks.length - state.open.length;
      hush();
      if (left === 0) {
        state.finishedAt = Date.now(); SFX.finale();
        say("finale", 1500);
        if (wake) { try { wake.release(); } catch (e) {} }
      } else {
        SFX.correct();
        const env = envelopeOf(i + 1);
        say(["well_" + (i + 1), "togo_" + left].concat(env ? ["env_" + env] : []), 650);
      }
      store.set(state); render();
      const next = $("code-" + (i + 1)); if (next) next.focus();
    } else {
      msg.textContent = T.notQuite; msg.className = "msg bad";
      f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake");
      const count = (state.attempts[i]?.count || 0) + 1;
      const delay = count >= 5 ? 60000 : count === 3 ? 30000 : 0;
      state.attempts[i] = { count, until: Date.now() + delay };
      SFX.wrong(); store.set(state); syncWait();
    }
  });
  document.addEventListener("click", e => {
    const h = e.target.closest("[data-hint]"); if (!h) return;
    state.hints.push(+h.dataset.hint);
    const pen = state.startedAt ? level().hintPenalty : 0;
    if (pen) {
      state.penalty = (state.penalty || 0) + pen * 60000;
      SFX.hint(); say("hint_pen", 1300);
      const c = $("clock"); c.classList.remove("hit"); void c.offsetWidth; c.classList.add("hit");
    } else { SFX.freeHint(); say("hint_free", 350); }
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
    soundBtn.textContent = T.sound + ": " + (state.sound ? T.on : T.off); soundBtn.setAttribute("aria-pressed", state.sound);
    if (voiceBtn) { voiceBtn.textContent = T.voice + ": " + (state.voice ? T.on : T.off); voiceBtn.setAttribute("aria-pressed", state.voice); voiceBtn.disabled = !state.sound; }
  };
  soundBtn.onclick = () => { state.sound = !state.sound; if (!state.sound && synth) synth.cancel(); store.set(state); syncSound(); if (state.sound) SFX.click(); };
  if (voiceBtn) voiceBtn.onclick = () => { state.voice = !state.voice; if (!state.voice && synth) synth.cancel(); store.set(state); syncSound(); if (state.voice) say("voice_on"); };
  $("resetBtn").onclick = () => { $("resetConfirm").hidden = false; };
  $("resetNo").onclick = () => { $("resetConfirm").hidden = true; };
  $("resetYes").onclick = () => { const keep = state.level; state = fresh(state.sound, state.voice); state.level = keep; store.clear(); if (synth) synth.cancel(); $("resetConfirm").hidden = true; render(); tick(); };

  function renderLevels() {
    const box = $("levels"); if (!box) return;
    if (LEVELS.length < 2) { box.hidden = true; return; }
    const locked = !!state.startedAt;
    box.innerHTML = `<p class="levels-label">${locked ? T.level : T.choose}</p><div class="levels" role="radiogroup" aria-label="Difficulty level">` +
      LEVELS.map(l => `<button type="button" role="radio" class="level${l.id === state.level ? " on" : ""}" data-level="${l.id}" aria-checked="${l.id === state.level}" ${locked && l.id !== state.level ? "disabled" : ""}>
        <b>${esc(l.name)}</b><span>${l.minutes} min${l.hintPenalty ? ` · ${T.hints} −${l.hintPenalty} min` : ""}</span>${l.note ? `<small>${esc(l.note)}</small>` : ""}</button>`).join("") + `</div>` +
      (locked ? `<p class="sub">${T.changeLevel}</p>` : "");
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
        if (mins <= 5) { SFX.alarm(); say("hurry5", 1500); }
        else { SFX.tick(true); say("left_" + mins, 250); }
      }
    }
    const sec = Math.ceil(left / 1000);
    if (lastSec !== null && sec !== lastSec) {
      if (sec === 60) { SFX.alarm(); say("min1", 1500); }
      if (sec <= 10 && sec >= 1) { SFX.tick(sec <= 3); if (sec <= 5) say("count_" + sec); }
    }
    lastSec = sec;
    if (left === 0 && !timeUpSaid) {
      timeUpSaid = true; SFX.timeUp();
      say("timeup", 1700);
    }
  }
  function tick() {
    syncWait();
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
  /* invite players to the free club when they finish */
  (function () {
    const fin = $("finale"); if (!fin || fin.querySelector(".club-cta")) return;
    const base = (document.currentScript && document.currentScript.src || "").replace(/assets\/lock\.js.*$/, "") || "../";
    const d = document.createElement("div"); d.className = "club-cta";
    const fp = /^free-pirate/.test(G.id);
    d.innerHTML = `<b>${fp ? T.clubT2 : T.clubT}</b><p>${fp ? T.clubP2 : T.clubP}</p><a class="btn gold" href="${base}${LANG === "nl" ? "nl/club/" : "club/"}">${fp ? T.clubB2 : T.clubB}</a>`;
    fin.appendChild(d);
  })();
  setInterval(tick, 250);
  keepAwake();
  syncSound(); render(); tick();
})();
