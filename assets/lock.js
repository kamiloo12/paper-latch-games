/* Paper Latch Games: shared phone-lock engine.
   Each game page defines window.GAME = { id, salt, minutes, finaleTitle, finaleNote, locks: [{title, sub, ph, numeric, hash, hint, reveal}] }
   Answers are stored only as salted SHA-256 hashes. Nothing typed leaves the device; progress is kept in localStorage. */
(function () {
  const G = window.GAME;
  const KEY = "paperlatch-" + G.id + "-v1";
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} },
    clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  const fresh = s => ({ open: [], startedAt: null, finishedAt: null, hints: [], sound: s === undefined ? true : s });
  let state = store.get() || fresh();
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  async function sha(s) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  const norm = s => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

  let ac;
  function tone(freqs, dur = .12, type = "sine") {
    if (!state.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = f;
        const t = ac.currentTime + i * dur;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
      });
    } catch (e) {}
  }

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
          ${state.hints.includes(i) ? `<p class="hint">${esc(L.hint)}</p>` : `<button class="ghost" type="button" data-hint="${i}">Show a hint</button>`}`
        : `<p class="sub">Opens after lock ${i}.</p>`}`;
      root.appendChild(el);
    });
    $("opened").textContent = state.open.length;
    $("total").textContent = G.locks.length;
    $("finale").hidden = state.open.length < G.locks.length;
    if (state.finishedAt && state.startedAt) {
      const s = Math.round((state.finishedAt - state.startedAt) / 1000);
      $("finalTime").textContent = `Your time: ${Math.floor(s / 60)} min ${s % 60} s.`;
    }
    $("startBtn").hidden = !!state.startedAt;
  }

  document.addEventListener("submit", async e => {
    const f = e.target.closest("form[data-i]"); if (!f) return;
    e.preventDefault();
    const i = +f.dataset.i, input = f.querySelector("input"), msg = $("msg-" + i);
    const guess = norm(input.value);
    if (!guess) { msg.textContent = "Type a code first."; msg.className = "msg bad"; return; }
    if (!state.startedAt) state.startedAt = Date.now();
    if (await sha(G.salt + guess) === G.locks[i].hash) {
      if (!state.open.includes(i)) state.open.push(i);
      if (state.open.length === G.locks.length) { state.finishedAt = Date.now(); tone([523, 659, 784, 1047], .16, "triangle"); }
      else tone([659, 988], .14, "triangle");
      store.set(state); render();
      const next = $("code-" + (i + 1)); if (next) next.focus();
    } else {
      msg.textContent = "Not quite. Check your puzzle sheet and try again."; msg.className = "msg bad";
      f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake");
      tone([180], .18, "square"); store.set(state);
    }
  });
  document.addEventListener("click", e => {
    const h = e.target.closest("[data-hint]"); if (!h) return;
    state.hints.push(+h.dataset.hint); store.set(state); render();
  });
  $("startBtn").onclick = () => { state.startedAt = Date.now(); store.set(state); tone([440, 660]); render(); const c = $("code-0"); if (c) c.focus(); };
  const syncSound = () => { $("soundBtn").textContent = "Sound: " + (state.sound ? "on" : "off"); $("soundBtn").setAttribute("aria-pressed", state.sound); };
  $("soundBtn").onclick = () => { state.sound = !state.sound; store.set(state); syncSound(); };
  $("resetBtn").onclick = () => { $("resetConfirm").hidden = false; };
  $("resetNo").onclick = () => { $("resetConfirm").hidden = true; };
  $("resetYes").onclick = () => { state = fresh(state.sound); store.clear(); $("resetConfirm").hidden = true; render(); tick(); };

  const LIMIT = (G.minutes || 60) * 60000;
  function tick() {
    const clock = $("clock");
    if (!state.startedAt) { clock.textContent = String(G.minutes || 60).padStart(2, "0") + ":00"; clock.classList.remove("low"); return; }
    const left = Math.max(0, LIMIT - ((state.finishedAt || Date.now()) - state.startedAt));
    const m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
    clock.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    clock.classList.toggle("low", left < 5 * 60000);
  }
  setInterval(tick, 500);
  syncSound(); render(); tick();
})();
