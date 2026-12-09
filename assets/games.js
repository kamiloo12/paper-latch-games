/* Paper Latch Games: one catalogue for the whole site.
   Add a game here and it appears on the home page and in "More adventures" on every game page.
   status: "live" (lock page exists) or "soon". buyUrl: Etsy listing, or null until it is listed. */
window.PL_GAMES = [
  {
    id: "north-pole", path: "north-pole/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632503320",
    title: "Operation North Pole",
    tagline: "The Head Elf locked the sleigh key in a five-lock chest. Get the sleigh flying before midnight.",
    ages: "Ages 6+", players: "2–8 players", time: "3 levels · 40–75 min", season: "Christmas",
    art: "northpole"
  },
  {
    id: "christmas-quiz", path: "quiz/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4634378221",
    lockLabel: "I have it: open the host screen",
    title: "The Big Christmas Quiz 2026",
    tagline: "70 questions in 7 rounds, an emoji picture round and a big-screen host page for your TV.",
    ages: "Pubs, offices & families", players: "Any number of teams", time: "75–90 min", season: "Christmas quiz night",
    art: "quiz"
  }
,
  {
    id: "new-year", path: "new-year/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632872135",
    title: "The New Year's Countdown",
    tagline: "The Clockmaker locked the fireworks launch code in a five-lock vault. Crack it before midnight.",
    ages: "Ages 8+", players: "2–10 players", time: "3 levels · 40–75 min", season: "New Year's Eve",
    art: "newyear"
  },
  {
    id: "holiday-bundle", path: null, status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632903728",
    title: "Holiday Bundle: Christmas & New Year's Eve",
    tagline: "Operation North Pole and The New Year's Countdown in one download. €15.95 instead of €19.90.",
    ages: "2 escape rooms", players: "Ages 6+ and 8+", time: "3 levels each", season: "Best value · holidays",
    art: "bundle"
  },
  {
    id: "birthday-vault", path: "birthday-vault/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632875875",
    title: "The Birthday Vault",
    tagline: "The Great Riddlini locked the birthday presents in his vault. Only the party guests can open it.",
    ages: "Ages 6–12", players: "3–12 players", time: "3 levels · 30–60 min", season: "Birthday party · all year",
    art: "birthday"
  },
  {
    id: "pirate-treasure", path: "pirate-treasure/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4635966789",
    title: "Captain Tidewell's Treasure",
    tagline: "A pirate captain buried her treasure behind five locks. Find it before the tide comes in.",
    ages: "Ages 6–12", players: "2–10 players", time: "3 levels · 40–75 min", season: "Pirate party · all year",
    art: "pirate"
  }
];

/* Dutch texts per game. A game with nl.status "live" has a Dutch lock page at nl.path (relative to /nl/). */
window.PL_NL = {
  "pirate-treasure": { status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4636092357", path: "schat/", title: "De schat van kapitein Tidewell", tagline: "Een piratenkapitein begroef haar schat achter vijf sloten. Vind hem voordat het vloed wordt.", ages: "6–12 jaar", players: "2–10 spelers", time: "3 niveaus · 40–75 min", season: "Piratenfeest · het hele jaar" },
  "birthday-vault": { status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4636091498", path: "kluis/", title: "De verjaardagskluis", tagline: "De Grote Riddlini sloot alle cadeaus op in zijn kluis. Alleen de feestgasten kunnen hem openen.", ages: "6–12 jaar", players: "3–12 spelers", time: "3 niveaus · 30–60 min", season: "Kinderfeestje · het hele jaar" },
  "new-year": { status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4636090279", path: "oud-en-nieuw/", title: "Aftellen naar het nieuwe jaar", tagline: "De Klokkenmaker sloot de vuurwerkcode op in een kluis met vijf sloten. Kraak hem voor middernacht.", ages: "8+ jaar", players: "2–10 spelers", time: "3 niveaus · 40–75 min", season: "Oud en Nieuw" },
  "christmas-quiz": { status: "live", path: "quiz/", buyUrl: "https://paperlatchgames.etsy.com/listing/4636112932", lockLabel: "Ik heb hem: open het quizscherm", title: "De Grote Kerstquiz 2026", tagline: "70 vragen in 7 rondes, een emoji-plaatjesronde en een quizscherm voor je tv. Met Tour de France en Top 2000.", ages: "Kroeg, kantoor en familie", players: "Zoveel teams als je wilt", time: "75–90 min", season: "Kerstquiz" },
  "holiday-bundle": { status: "live", path: null, buyUrl: "https://paperlatchgames.etsy.com/listing/4636103726", title: "Kerstpakket: Kerst en Oud en Nieuw", tagline: "Operatie Noordpool en Aftellen naar het Nieuwe Jaar in één download. € 15,95 in plaats van € 19,90.", ages: "2 escaperooms", players: "6+ en 8+ jaar", time: "elk 3 niveaus", season: "Voordeligst · feestdagen" },
  "north-pole": { status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4636087125", path: "noordpool/", title: "Operatie Noordpool", tagline: "De Hoofdelf sloot de sleutel van de arrenslee op in een kist met vijf sloten. Laat de slee vliegen voor middernacht.", ages: "6+ jaar", players: "2–8 spelers", time: "3 niveaus · 40–75 min", season: "Kerst" }
};

/* Inline SVG art, drawn in code so it scales and stays crisp. */
window.PL_ART = {
  bundle: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="160" height="180" fill="#D7E8F1"/><rect x="160" width="160" height="180" fill="#E7EFE2"/>
    <g fill="#fff"><circle cx="30" cy="30" r="2"/><circle cx="120" cy="22" r="1.6"/><circle cx="60" cy="60" r="1.8"/></g>
    <path d="M0 146 Q80 128 160 144 V180 H0Z" fill="#fff"/>
    <g transform="translate(52 44)"><path d="M28 0 L56 46 H40 L62 84 H-6 L16 46 H0Z" fill="#7FA478"/><rect x="23" y="84" width="10" height="14" fill="#8A5530"/><circle cx="28" cy="-4" r="6" fill="#E2A64B"/></g>
    <g stroke="#E2A64B" stroke-width="3" stroke-linecap="round"><path d="M272 44 l0 -14 M272 44 l10 -10 M272 44 l14 0 M272 44 l10 10 M272 44 l0 14 M272 44 l-10 10 M272 44 l-14 0 M272 44 l-10 -10"/></g>
    <circle cx="232" cy="104" r="42" fill="#FFFBF4" stroke="#8A5530" stroke-width="6"/>
    <g stroke="#3A2A1F" stroke-width="5" stroke-linecap="round"><path d="M232 104 V76"/><path d="M232 104 L246 114"/></g><circle cx="232" cy="104" r="5" fill="#B5502F"/>
    <rect x="132" y="70" width="56" height="40" rx="9" fill="#B57A47" stroke="#8A5530" stroke-width="3"/><path d="M146 72 V62 a14 14 0 0 1 28 0 V72" fill="none" stroke="#8A5530" stroke-width="6" stroke-linecap="round"/><circle cx="160" cy="88" r="5" fill="#FFF7EC"/>
  </svg>`,
  quiz: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="#F3E6D2"/>
    <rect y="132" width="320" height="48" fill="#E2CDB0"/>
    <g fill="#C99A6B" opacity=".5"><circle cx="30" cy="28" r="3"/><circle cx="290" cy="40" r="2.5"/><circle cx="52" cy="120" r="2"/></g>
    <rect x="80" y="30" width="160" height="96" rx="12" fill="#FFFBF4" stroke="#8A5530" stroke-width="5"/>
    <path d="M140 136 h40 l6 12 h-52z" fill="#8A5530"/>
    <text x="160" y="96" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="54" fill="#5F8A57">?</text>
    <g transform="translate(34 82)"><path d="M16 0 L32 40 H0Z" fill="#7FA478"/><rect x="13" y="40" width="6" height="9" fill="#8A5530"/><circle cx="16" cy="-2" r="3.5" fill="#E2A64B"/></g>
    <g transform="translate(254 82)"><path d="M16 0 L32 40 H0Z" fill="#7FA478"/><rect x="13" y="40" width="6" height="9" fill="#8A5530"/><circle cx="16" cy="-2" r="3.5" fill="#E2A64B"/></g>
  </svg>`,
  northpole: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <defs><linearGradient id="np-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFDCEC"/><stop offset="1" stop-color="#E9F3F8"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#np-sky)"/>
    <circle cx="262" cy="40" r="18" fill="#FFF4DC"/>
    <g fill="#fff"><circle cx="30" cy="30" r="2.2"/><circle cx="80" cy="18" r="1.6"/><circle cx="130" cy="44" r="2"/><circle cx="196" cy="24" r="1.6"/><circle cx="215" cy="64" r="2"/><circle cx="300" cy="92" r="1.6"/><circle cx="60" cy="74" r="1.8"/></g>
    <g transform="translate(36 96)"><path d="M14 0 L28 38 H0Z" fill="#7FA478"/><rect x="11" y="38" width="6" height="8" fill="#8A5530"/></g>
    <g transform="translate(262 100)"><path d="M12 0 L24 32 H0Z" fill="#6E946A"/><rect x="9" y="32" width="6" height="7" fill="#8A5530"/></g>
    <path d="M0 140 Q60 120 120 136 T240 130 T320 138 V180 H0Z" fill="#F4F8FB"/>
    <path d="M0 152 Q80 140 160 150 T320 148 V180 H0Z" fill="#fff"/>
    <g transform="translate(130 64)"><path d="M14 30 V20 a16 16 0 0 1 32 0 V30" fill="none" stroke="#8A5530" stroke-width="7" stroke-linecap="round"/>
    <rect x="0" y="28" width="60" height="46" rx="9" fill="#B57A47"/><circle cx="30" cy="47" r="6" fill="#FFF7EC"/><rect x="27" y="49" width="6" height="14" rx="2" fill="#FFF7EC"/>
    <path d="M2 30 q8 -6 16 0 q8 -6 16 0 q8 -6 16 0 q6 -5 10 0" fill="#fff"/></g>
  </svg>`,
  newyear: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="#E7EFE2"/>
    <g stroke="#E2A64B" stroke-width="3" stroke-linecap="round">
      <path d="M70 60 l0 -18 M70 60 l14 -12 M70 60 l18 0 M70 60 l14 12 M70 60 l0 18 M70 60 l-14 12 M70 60 l-18 0 M70 60 l-14 -12"/>
    </g>
    <g stroke="#7FB3D3" stroke-width="3" stroke-linecap="round">
      <path d="M250 50 l0 -14 M250 50 l10 -10 M250 50 l14 0 M250 50 l10 10 M250 50 l0 14 M250 50 l-10 10 M250 50 l-14 0 M250 50 l-10 -10"/>
    </g>
    <circle cx="160" cy="100" r="50" fill="#FFFBF4" stroke="#8A5530" stroke-width="6"/>
    <g stroke="#3A2A1F" stroke-width="5" stroke-linecap="round"><path d="M160 100 V66"/><path d="M160 100 L176 112"/></g>
    <circle cx="160" cy="100" r="5" fill="#B5502F"/>
    <rect x="150" y="38" width="20" height="10" rx="3" fill="#8A5530"/>
  </svg>`,
  pirate: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="#DCEBF4"/>
    <g fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"><path d="M20 150 q10 -8 20 0 t20 0 t20 0"/><path d="M220 160 q10 -8 20 0 t20 0 t20 0"/><path d="M200 40 q10 -8 20 0 t20 0"/></g>
    <ellipse cx="140" cy="128" rx="95" ry="26" fill="#EED9B0" stroke="#8A5530" stroke-width="3"/>
    <path d="M92 124 q6 -40 -2 -70" stroke="#8A5530" stroke-width="8" fill="none" stroke-linecap="round"/>
    <g fill="#6F9466"><path d="M90 54 q-30 -6 -44 14 q24 -6 44 -14z"/><path d="M90 54 q30 -12 46 6 q-26 -4 -46 -6z"/><path d="M90 54 q-8 -26 -32 -30 q16 14 32 30z"/><path d="M90 54 q16 -24 40 -22 q-22 8 -40 22z"/></g>
    <rect x="128" y="96" width="62" height="34" rx="3" fill="#8A5530" stroke="#3A2A1F" stroke-width="2.5"/>
    <path d="M128 98 q31 -26 62 0z" fill="#B57A47" stroke="#3A2A1F" stroke-width="2.5"/>
    <rect x="153" y="100" width="12" height="14" rx="2" fill="#E2A64B" stroke="#3A2A1F" stroke-width="2"/>
    <g fill="#E2A64B" stroke="#8A5530" stroke-width="1.5"><circle cx="200" cy="128" r="6"/><circle cx="212" cy="124" r="6"/><circle cx="120" cy="130" r="5"/></g>
    <path d="M250 110 h46 l-8 14 h-30z" fill="#8A5530"/><path d="M272 110 v-46" stroke="#3A2A1F" stroke-width="3"/><path d="M274 66 q22 18 0 40z" fill="#FFFBF4" stroke="#3A2A1F" stroke-width="2"/><path d="M272 64 l-12 5 l12 5z" fill="#D9785A"/>
  </svg>`,
  birthday: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="#F7E7DA"/>
    <g><circle cx="50" cy="40" r="5" fill="#D9785A"/><circle cx="280" cy="34" r="5" fill="#7FA478"/><circle cx="90" cy="140" r="4" fill="#E2A64B"/><circle cx="250" cy="146" r="4" fill="#7FB3D3"/><rect x="230" y="80" width="8" height="8" fill="#E2A64B" transform="rotate(30 233 83)"/><rect x="70" y="86" width="8" height="8" fill="#7FB3D3" transform="rotate(20 73 89)"/></g>
    <rect x="105" y="45" width="110" height="100" rx="12" fill="#B57A47" stroke="#8A5530" stroke-width="4"/>
    <circle cx="160" cy="95" r="26" fill="#FFF7EC" stroke="#8A5530" stroke-width="5"/>
    <g stroke="#FFF7EC" stroke-width="4" stroke-linecap="round"><path d="M160 64 v-8 M160 126 v8 M129 95 h-8 M191 95 h8"/></g>
    <circle cx="160" cy="95" r="6" fill="#5F8A57"/>
  </svg>`
};

/* Render game cards into a container. opts.exclude = id to skip, opts.base = path prefix ("" on home, "../" on game pages) */
window.PL_renderGames = function (el, opts) {
  opts = opts || {};
  const base = opts.base || "";
  const nl = opts.lang === "nl";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const L = nl ? { buy: "Koop de printversie", etsySoon: "Binnenkort op Etsy", soon: "Binnenkort", open: "Ik heb het: open het slot", ribbon: "Binnenkort in het Nederlands" }
               : { buy: "Get the printable", etsySoon: "On Etsy soon", soon: "Coming soon", open: "I have it: open the lock", ribbon: "Coming soon" };
  const list = nl ? window.PL_GAMES.filter(g => window.PL_NL[g.id]).map(g => Object.assign({ art: g.art, id: g.id }, window.PL_NL[g.id], { buyUrl: window.PL_NL[g.id].buyUrl || null }))
                  : window.PL_GAMES;
  el.innerHTML = list.filter(g => g.id !== opts.exclude && g.id !== "holiday-bundle").map(g => {  /* bundles are Etsy-only sets, not separate games */
    const live = g.status === "live";
    const buy = g.buyUrl
      ? `<a class="btn gold" href="${esc(g.buyUrl)}" rel="noopener">${L.buy}</a>`
      : `<span class="btn muted" aria-disabled="true">${live ? L.etsySoon : L.soon}</span>`;
    const lock = live && g.path ? `<a class="btn line" href="${base}${g.path}">${esc(g.lockLabel || L.open)}</a>` : "";
    return `<article class="card${live ? "" : " is-soon"}">
      <div class="card-art">${window.PL_ART[g.art] || ""}${live ? "" : `<span class="ribbon">${L.ribbon}</span>`}</div>
      <div class="card-body">
        <span class="kicker">${esc(g.season)}</span>
        <h3>${esc(g.title)}</h3>
        <p>${esc(g.tagline)}</p>
        <ul class="facts"><li>${esc(g.ages)}</li><li>${esc(g.players)}</li><li>${esc(g.time)}</li></ul>
        <div class="card-cta">${buy}${lock}</div>
      </div>
    </article>`;
  }).join("");
};
