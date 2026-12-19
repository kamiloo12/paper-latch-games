/* Shared catalogue. Regenerate static cards with node _tools/build-catalogue.cjs. */
(() => {
const games = [
  {
    id: "north-pole", details: "/games/north-pole/", tags: "family winter", ageRange: "6-99", partyRange: "2-8",
    path: "north-pole/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632503320",
    title: "Operation North Pole",
    tagline: "The Head Elf locked the sleigh key in a five-lock chest. Get the sleigh flying before midnight.",
    ages: "Ages 6+", players: "2–8 players", time: "3 levels · 40–75 min", season: "Christmas",
    art: "north-pole", alt: "Two elves and a reindeer beside a padlocked chest in the snow under the northern lights"
  },
  {
    id: "christmas-quiz", details: "/games/christmas-quiz/", tags: "quiz winter adults", ageRange: "0-0", partyRange: "0-0",
    path: "quiz/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4634378221",
    lockLabel: "I have it: open the host screen",
    title: "The Big Christmas Quiz 2026",
    tagline: "70 questions across six rounds and a bonus round. Play with printed sheets or put the host screen on TV.",
    ages: "Pubs, offices & families", players: "Teams of 2–6", time: "75–90 min", season: "Christmas quiz night",
    art: "christmas-quiz", alt: "Friends and family with answer sheets in a cosy living room, a TV showing a question mark"
  }
,
  {
    id: "new-year", details: "/games/new-year/", tags: "family winter", ageRange: "8-99", partyRange: "2-10",
    path: "new-year/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632872135",
    title: "The New Year's Countdown",
    tagline: "The Clockmaker locked the fireworks launch code in a five-lock vault. Crack it before midnight.",
    ages: "Ages 8+", players: "2–10 players", time: "3 levels · 40–75 min", season: "New Year's Eve",
    art: "new-year", alt: "An owl clockmaker beside a clock tower vault as fireworks light up a snowy town"
  },
  {
    id: "holiday-bundle", details: "/games/holiday-bundle/", tags: "winter family", ageRange: "8-99", partyRange: "2-8",
    path: null, status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632903728",
    title: "Holiday Bundle: Christmas & New Year's Eve",
    tagline: "Operation North Pole and The New Year's Countdown in one download.",
    ages: "2 escape rooms", players: "Ages 6+ and 8+", time: "40–75 min each", season: "Holiday set",
    art: "holiday-bundle", alt: "The North Pole and New Year covers side by side"
  },
  {
    id: "birthday-vault", details: "/games/birthday-vault/", tags: "party family", ageRange: "6-12", partyRange: "3-12",
    path: "birthday-vault/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4632875875",
    title: "The Birthday Vault",
    tagline: "The Great Riddlini locked the birthday presents in his vault. Only the party guests can open it.",
    ages: "Ages 6–12", players: "3–12 players", time: "3 levels · 30–60 min", season: "Birthday party · all year",
    art: "birthday-vault", alt: "A raccoon magician in a top hat beside a vault tied with a red bow"
  },
  {
    id: "pirate-treasure", details: "/games/pirate-treasure/", tags: "party family", ageRange: "6-12", partyRange: "2-10",
    path: "pirate-treasure/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4635966789",
    title: "Captain Tidewell's Treasure",
    tagline: "A pirate captain buried her treasure behind five locks. Find it before the tide comes in.",
    ages: "Ages 6–12", players: "2–10 players", time: "3 levels · 40–75 min", season: "Pirate party · all year",
    art: "pirate-treasure", alt: "A pirate captain on a small island beside a treasure chest with five padlocks"
  },
  {
    id: "grand-hotel", details: "/games/grand-hotel/", tags: "adults winter", ageRange: "14-99", partyRange: "2-8",
    path: "grand-hotel/", status: "live", isNew: true, buyUrl: "https://paperlatchgames.etsy.com/listing/4640242739",
    title: "The Grand Hotel Heist",
    tagline: "New Year's Eve, 1925: the Midnight Sapphire has vanished from the hotel safe. Expose the thief before dawn.",
    ages: "Adults & teens 14+", players: "2–8 players", time: "3 levels · 60–90 min", season: "1920s mystery · for adults",
    art: "grand-hotel", alt: "An Art Deco grand hotel at night with gold fireworks over the tower"
  },
  {
    id: "dino-rescue", details: "/games/dino-rescue/", tags: "party family", ageRange: "5-10", partyRange: "2-10",
    path: "dino-rescue/", status: "live", isNew: true, buyUrl: "https://paperlatchgames.etsy.com/listing/4640239401",
    title: "Dino Egg Rescue",
    tagline: "A storm blew Mama Lula's five eggs all over Volcano Valley. Bring them home before the babies hatch.",
    ages: "Ages 5–10", players: "2–10 players", time: "3 levels · 30–60 min", season: "Dino party · all year",
    art: "dino-rescue", alt: "A friendly long-necked dinosaur and three dino kids beside a nest of colourful eggs"
  },
  {
    id: "moonbase", details: "/games/moonbase/", tags: "party family", ageRange: "7-12", partyRange: "2-10",
    path: "moonbase/", status: "live", isNew: true, buyUrl: "https://paperlatchgames.etsy.com/listing/4640228666",
    title: "Mission Moonbase",
    tagline: "A meteor shower knocked out the power on Moonbase Luna. Restart five systems before the supply rocket lands.",
    ages: "Ages 7–12 + grown-ups", players: "2–10 players", time: "3 levels · 40–60 min", season: "Family game night · all year",
    art: "moonbase", alt: "A fox, a rabbit, a bear, a penguin and a little robot in spacesuits outside a moonbase"
  }
];

/* Dutch texts per game. A game with nl.status "live" has a Dutch lock page at nl.path (relative to /nl/). */
const dutch = {
  "pirate-treasure": { details: "/nl/spellen/schat/", status: "live", alt: "Een piratenkapitein op een eilandje naast een schatkist met vijf hangsloten", buyUrl: "https://paperlatchgames.etsy.com/listing/4636092357", path: "schat/", title: "De schat van kapitein Tidewell", tagline: "Een piratenkapitein begroef haar schat achter vijf sloten. Vind hem voordat het vloed wordt.", ages: "6–12 jaar", players: "2–10 spelers", time: "3 niveaus · 40–75 min", season: "Piratenfeest · het hele jaar" },
  "birthday-vault": { details: "/nl/spellen/kluis/", status: "live", alt: "Een wasbeer-goochelaar met hoge hoed naast een kluis met een rode strik", buyUrl: "https://paperlatchgames.etsy.com/listing/4636091498", path: "kluis/", title: "De verjaardagskluis", tagline: "De Grote Riddlini sloot alle cadeaus op in zijn kluis. Alleen de feestgasten kunnen hem openen.", ages: "6–12 jaar", players: "3–12 spelers", time: "3 niveaus · 30–60 min", season: "Kinderfeestje · het hele jaar" },
  "new-year": { details: "/nl/spellen/oud-en-nieuw/", status: "live", alt: "Een uil-klokkenmaker bij een kluis in de klokkentoren terwijl vuurwerk het besneeuwde stadje verlicht", buyUrl: "https://paperlatchgames.etsy.com/listing/4636090279", path: "oud-en-nieuw/", title: "Aftellen naar het nieuwe jaar", tagline: "De Klokkenmaker sloot de vuurwerkcode op in een kluis met vijf sloten. Kraak hem voor middernacht.", ages: "8+ jaar", players: "2–10 spelers", time: "3 niveaus · 40–75 min", season: "Oud en Nieuw" },
  "christmas-quiz": { details: "/nl/spellen/quiz/", status: "live", alt: "Vrienden en familie met antwoordbladen in een gezellige woonkamer, op de tv een vraagteken", path: "quiz/", buyUrl: "https://paperlatchgames.etsy.com/listing/4636112932", lockLabel: "Ik heb hem: open het quizscherm", title: "De Grote Kerstquiz 2026", tagline: "70 vragen in zes rondes en een bonusronde. Speel op papier of toon het quizscherm op tv.", ages: "Kroeg, kantoor en familie", players: "Teams van 2–6", time: "75–90 min", season: "Kerstquiz" },
  "holiday-bundle": { details: "/nl/spellen/kerstpakket/", status: "live", alt: "De omslagen van Noordpool en Oud en Nieuw naast elkaar", path: null, buyUrl: "https://paperlatchgames.etsy.com/listing/4636103726", title: "Kerstpakket: Kerst en Oud en Nieuw", tagline: "Operatie Noordpool en Aftellen naar het Nieuwe Jaar in één download.", ages: "2 escaperooms", players: "6+ en 8+ jaar", time: "40–75 min per spel", season: "Feestdagen" },
  "grand-hotel": { details: "/nl/spellen/grand-hotel/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4640236636", path: "grand-hotel/", title: "De roof in het Grand Hotel", tagline: "Oudejaarsavond 1925: de Middernachtsaffier is uit de hotelkluis verdwenen. Ontmasker de dief voor zonsopgang.", ages: "Volwassenen en tieners 14+", players: "2–8 spelers", time: "3 niveaus · 60–90 min", season: "Jaren 20 · voor volwassenen", alt: "Een art-decohotel bij nacht met gouden vuurwerk boven de toren" },
  "dino-rescue": { details: "/nl/spellen/dino-redding/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4640240951", path: "dino-redding/", title: "Red de dino-eieren", tagline: "Een storm blies de vijf eieren van Mama Lula door de Vulkaanvallei. Breng ze terug voordat de baby's uitkomen.", ages: "5–10 jaar", players: "2–10 spelers", time: "3 niveaus · 30–60 min", season: "Dinofeestje · het hele jaar", alt: "Een vriendelijke langnekdino en drie dinokinderen bij een nest met gekleurde eieren" },
  "moonbase": { details: "/nl/spellen/maanbasis/", status: "live", buyUrl: "https://paperlatchgames.etsy.com/listing/4640237889", path: "maanbasis/", title: "Missie Maanbasis", tagline: "Een meteorietenregen legde de stroom op Maanbasis Luna plat. Start vijf systemen voordat de vrachtraket landt.", ages: "7–12 jaar + volwassenen", players: "2–10 spelers", time: "3 niveaus · 40–60 min", season: "Spelletjesavond · het hele jaar", alt: "Een vos, konijn, beer, pinguïn en robotje in ruimtepakken bij een maanbasis" },
  "north-pole": { details: "/nl/spellen/noordpool/", status: "live", alt: "Twee elfjes en een rendier bij een kist met hangsloten in de sneeuw onder het noorderlicht", buyUrl: "https://paperlatchgames.etsy.com/listing/4636087125", path: "noordpool/", title: "Operatie Noordpool", tagline: "De Hoofdelf sloot de sleutel van de arrenslee op in een kist met vijf sloten. Laat de slee vliegen voor middernacht.", ages: "6+ jaar", players: "2–8 spelers", time: "3 niveaus · 40–75 min", season: "Kerst" }
};

function catalogue(nl) {
  return games.map(game => {
    if (!nl) return game;
    const translation = dutch[game.id];
    if (!translation) throw new Error('Missing Dutch game: ' + game.id);
    return { ...game, ...translation, buyUrl: translation.buyUrl || null };
  });
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = catalogue;
  return;
}
window.PL_GAMES = games;
window.PL_NL = dutch;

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
  const list = catalogue(nl);
  el.innerHTML = list.filter(g => g.id !== opts.exclude && g.id !== "holiday-bundle").map(g => {  /* Recommend standalone games here. */
    const live = g.status === "live";
    const details = live && g.details
      ? `<a class="btn gold" href="${esc(g.details)}">${nl ? "Spel bekijken" : "Game details"}</a>`
      : "";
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
        <div class="card-cta">${details}${buy}${lock}</div>
      </div>
    </article>`;
  }).join("");
};
})();
