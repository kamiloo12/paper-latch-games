/* Paper Latch Games: one catalogue for the whole site.
   Add a game here and it appears on the home page and in "More adventures" on every game page.
   status: "live" (lock page exists) or "soon". buyUrl: Etsy listing, or null until it is listed. */
window.PL_GAMES = [
  {
    id: "north-pole", path: "north-pole/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632503320",
    title: "Operation North Pole",
    tagline: "The Head Elf locked the sleigh key in a five-lock chest. Get the sleigh flying before midnight.",
    ages: "Ages 6+", players: "2–8 players", time: "3 levels · 40–75 min", season: "Christmas",
    art: "north-pole", alt: "Two elves and a reindeer beside a padlocked chest in the snow under the northern lights"
  },
  {
    id: "christmas-quiz", path: "quiz/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4634378221",
    lockLabel: "I have it: open the host screen",
    title: "The Big Christmas Quiz 2026",
    tagline: "70 questions in 7 rounds, an emoji picture round and a big-screen host page for your TV.",
    ages: "Pubs, offices & families", players: "Any number of teams", time: "75–90 min", season: "Christmas quiz night",
    art: "christmas-quiz", alt: "Friends and family with answer sheets in a cosy living room, a TV showing a question mark"
  }
,
  {
    id: "new-year", path: "new-year/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632872135",
    title: "The New Year's Countdown",
    tagline: "The Clockmaker locked the fireworks launch code in a five-lock vault. Crack it before midnight.",
    ages: "Ages 8+", players: "2–10 players", time: "3 levels · 40–75 min", season: "New Year's Eve",
    art: "new-year", alt: "An owl clockmaker beside a clock tower vault as fireworks light up a snowy town"
  },
  {
    id: "holiday-bundle", path: null, status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632903728",
    title: "Holiday Bundle: Christmas & New Year's Eve",
    tagline: "Operation North Pole and The New Year's Countdown in one download. €15.95 instead of €19.90.",
    ages: "2 escape rooms", players: "Ages 6+ and 8+", time: "3 levels each", season: "Best value · holidays",
    art: "holiday-bundle", alt: "The North Pole and New Year covers side by side"
  },
  {
    id: "birthday-vault", path: "birthday-vault/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632875875",
    title: "The Birthday Vault",
    tagline: "The Great Riddlini locked the birthday presents in his vault. Only the party guests can open it.",
    ages: "Ages 6–12", players: "3–12 players", time: "3 levels · 30–60 min", season: "Birthday party · all year",
    art: "birthday-vault", alt: "A raccoon magician in a top hat beside a vault tied with a red bow"
  },
  {
    id: "pirate-treasure", path: "pirate-treasure/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4635966789",
    title: "Captain Tidewell's Treasure",
    tagline: "A pirate captain buried her treasure behind five locks. Find it before the tide comes in.",
    ages: "Ages 6–12", players: "2–10 players", time: "3 levels · 40–75 min", season: "Pirate party · all year",
    art: "pirate-treasure", alt: "A pirate captain on a small island beside a treasure chest with five padlocks"
  },
  /* TODO: buyUrl for the 3 games below points to the shop home until their Etsy listings are live.
     Swap each for its listing URL (also in PL_NL below). */
  {
    id: "grand-hotel", path: "grand-hotel/", status: "live", isNew: true, buyUrl: "https://paperlatchgames.etsy.com" /* TODO listing URL */,
    title: "The Grand Hotel Heist",
    tagline: "New Year's Eve, 1925: the Midnight Sapphire has vanished from the hotel safe. Expose the thief before dawn.",
    ages: "Adults & teens 14+", players: "2–8 players", time: "3 levels · 60–90 min", season: "1920s mystery · for adults",
    art: "grand-hotel", alt: "An Art Deco grand hotel at night with gold fireworks over the tower"
  },
  {
    id: "dino-rescue", path: "dino-rescue/", status: "live", isNew: true, buyUrl: "https://paperlatchgames.etsy.com" /* TODO listing URL */,
    title: "Dino Egg Rescue",
    tagline: "A storm blew Mama Lula's five eggs all over Volcano Valley. Bring them home before the babies hatch.",
    ages: "Ages 5–10", players: "2–10 players", time: "3 levels · 30–60 min", season: "Dino party · all year",
    art: "dino-rescue", alt: "A friendly long-necked dinosaur and three dino kids beside a nest of colourful eggs"
  },
  {
    id: "moonbase", path: "moonbase/", status: "live", isNew: true, buyUrl: "https://paperlatchgames.etsy.com/listing/4640228666",
    title: "Mission Moonbase",
    tagline: "A meteor shower knocked out the power on Moonbase Luna. Restart five systems before the supply rocket lands.",
    ages: "Ages 7–12 + grown-ups", players: "2–10 players", time: "3 levels · 40–60 min", season: "Family game night · all year",
    art: "moonbase", alt: "A fox, a rabbit, a bear, a penguin and a little robot in spacesuits outside a moonbase"
  }
];

/* Dutch texts per game. A game with nl.status "live" has a Dutch lock page at nl.path (relative to /nl/). */
window.PL_NL = {
  "pirate-treasure": { status: "live", alt: "Een piratenkapitein op een eilandje naast een schatkist met vijf hangsloten", buyUrl: "https://paperlatchgames.etsy.com/listing/4636092357", path: "schat/", title: "De schat van kapitein Tidewell", tagline: "Een piratenkapitein begroef haar schat achter vijf sloten. Vind hem voordat het vloed wordt.", ages: "6–12 jaar", players: "2–10 spelers", time: "3 niveaus · 40–75 min", season: "Piratenfeest · het hele jaar" },
  "birthday-vault": { status: "live", alt: "Een wasbeer-goochelaar met hoge hoed naast een kluis met een rode strik", buyUrl: "https://paperlatchgames.etsy.com/listing/4636091498", path: "kluis/", title: "De verjaardagskluis", tagline: "De Grote Riddlini sloot alle cadeaus op in zijn kluis. Alleen de feestgasten kunnen hem openen.", ages: "6–12 jaar", players: "3–12 spelers", time: "3 niveaus · 30–60 min", season: "Kinderfeestje · het hele jaar" },
  "new-year": { status: "live", alt: "Een uil-klokkenmaker bij een kluis in de klokkentoren terwijl vuurwerk het besneeuwde stadje verlicht", buyUrl: "https://paperlatchgames.etsy.com/listing/4636090279", path: "oud-en-nieuw/", title: "Aftellen naar het nieuwe jaar", tagline: "De Klokkenmaker sloot de vuurwerkcode op in een kluis met vijf sloten. Kraak hem voor middernacht.", ages: "8+ jaar", players: "2–10 spelers", time: "3 niveaus · 40–75 min", season: "Oud en Nieuw" },
  "christmas-quiz": { status: "live", alt: "Vrienden en familie met antwoordbladen in een gezellige woonkamer, op de tv een vraagteken", path: "quiz/", buyUrl: "https://paperlatchgames.etsy.com/listing/4636112932", lockLabel: "Ik heb hem: open het quizscherm", title: "De Grote Kerstquiz 2026", tagline: "70 vragen in 7 rondes, een emoji-plaatjesronde en een quizscherm voor je tv. Met Tour de France en Top 2000.", ages: "Kroeg, kantoor en familie", players: "Zoveel teams als je wilt", time: "75–90 min", season: "Kerstquiz" },
  "holiday-bundle": { status: "live", alt: "De omslagen van Noordpool en Oud en Nieuw naast elkaar", path: null, buyUrl: "https://paperlatchgames.etsy.com/listing/4636103726", title: "Kerstpakket: Kerst en Oud en Nieuw", tagline: "Operatie Noordpool en Aftellen naar het Nieuwe Jaar in één download. € 15,95 in plaats van € 19,90.", ages: "2 escaperooms", players: "6+ en 8+ jaar", time: "elk 3 niveaus", season: "Voordeligst · feestdagen" },
  /* TODO: Etsy listing URLs for these three once live */
  "grand-hotel": { status: "live", buyUrl: "https://paperlatchgames.etsy.com", path: "grand-hotel/", title: "De roof in het Grand Hotel", tagline: "Oudejaarsavond 1925: de Middernachtsaffier is uit de hotelkluis verdwenen. Ontmasker de dief voor zonsopgang.", ages: "Volwassenen en tieners 14+", players: "2–8 spelers", time: "3 niveaus · 60–90 min", season: "Jaren 20 · voor volwassenen", alt: "Een art-decohotel bij nacht met gouden vuurwerk boven de toren" },
  "dino-rescue": { status: "live", buyUrl: "https://paperlatchgames.etsy.com", path: "dino-redding/", title: "Red de dino-eieren", tagline: "Een storm blies de vijf eieren van Mama Lula door de Vulkaanvallei. Breng ze terug voordat de baby's uitkomen.", ages: "5–10 jaar", players: "2–10 spelers", time: "3 niveaus · 30–60 min", season: "Dinofeestje · het hele jaar", alt: "Een vriendelijke langnekdino en drie dinokinderen bij een nest met gekleurde eieren" },
  "moonbase": { status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4640237889", path: "maanbasis/", title: "Missie Maanbasis", tagline: "Een meteorietenregen legde de stroom op Maanbasis Luna plat. Start vijf systemen voordat de vrachtraket landt.", ages: "7–12 jaar + volwassenen", players: "2–10 spelers", time: "3 niveaus · 40–60 min", season: "Spelletjesavond · het hele jaar", alt: "Een vos, konijn, beer, pinguïn en robotje in ruimtepakken bij een maanbasis" },
  "north-pole": { status: "live", alt: "Twee elfjes en een rendier bij een kist met hangsloten in de sneeuw onder het noorderlicht", buyUrl: "https://paperlatchgames.etsy.com/listing/4636087125", path: "noordpool/", title: "Operatie Noordpool", tagline: "De Hoofdelf sloot de sleutel van de arrenslee op in een kist met vijf sloten. Laat de slee vliegen voor middernacht.", ages: "6+ jaar", players: "2–8 spelers", time: "3 niveaus · 40–75 min", season: "Kerst" }
};

/* Card art: one optimised cover illustration per game in assets/art/<art>.jpg (800×450, from the game's own art, never PDF pages).
   Paths are resolved from this script's own URL, so the cards work from any page depth. */
window.PL_ASSETS = (document.currentScript && document.currentScript.src || "").replace(/games\.js(\?.*)?$/, "");

/* Render game cards into a container. opts.exclude = id to skip, opts.base = path prefix ("" on home, "../" on game pages) */
window.PL_renderGames = function (el, opts) {
  opts = opts || {};
  const base = opts.base || "";
  const nl = opts.lang === "nl";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const L = nl ? { buy: "Koop de printversie", etsySoon: "Binnenkort op Etsy", soon: "Binnenkort", open: "Ik heb het: open het slot", ribbon: "Binnenkort in het Nederlands", isNew: "Nieuw" }
               : { buy: "Get the printable", etsySoon: "On Etsy soon", soon: "Coming soon", open: "I have it: open the lock", ribbon: "Coming soon", isNew: "New" };
  const list = nl ? window.PL_GAMES.filter(g => window.PL_NL[g.id]).map(g => Object.assign({ art: g.art, id: g.id, alt: g.alt, isNew: g.isNew }, window.PL_NL[g.id], { buyUrl: window.PL_NL[g.id].buyUrl || null }))
                  : window.PL_GAMES;
  el.innerHTML = list.filter(g => g.id !== opts.exclude && g.id !== "holiday-bundle").map(g => {  /* bundles are Etsy-only sets, not separate games */
    const live = g.status === "live";
    const buy = g.buyUrl
      ? `<a class="btn gold" href="${esc(g.buyUrl)}" rel="noopener">${L.buy}</a>`
      : `<span class="btn muted" aria-disabled="true">${live ? L.etsySoon : L.soon}</span>`;
    const lock = live && g.path ? `<a class="btn line" href="${base}${g.path}">${esc(g.lockLabel || L.open)}</a>` : "";
    return `<article class="card${live ? "" : " is-soon"}">
      <div class="card-art"><img src="${window.PL_ASSETS}art/${esc(g.art)}.jpg" width="800" height="450" alt="${esc(g.alt || "")}" loading="lazy" decoding="async">${live ? (g.isNew ? `<span class="ribbon new">${L.isNew}</span>` : "") : `<span class="ribbon">${L.ribbon}</span>`}</div>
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
