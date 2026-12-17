# Paper Latch Games

Static site (GitHub Pages) with the phone locks for Paper Latch printable escape room games.

- `/` home page with all games
- `/<game>/` lock page for one game; it defines `window.GAME`, loads the shared engine `assets/lock.js` and shows the other games from `assets/games.js`
- `assets/games.js` powers "More adventures" on lock pages
- Answers are stored only as salted SHA-256 hashes. No cookies, no tracking; progress is kept in the player's own browser.

Add a game: copy `north-pole/`, change `window.GAME` (id, salt, locks with hashes), and add one entry to `assets/games.js` (plus `PL_NL` for Dutch). Card art lives in `assets/art/<art>.jpg` (800×450 JPG, cropped from the game's own illustrations, never from PDF pages); the lock page hero is `<game>/img/hero.jpg` (1200×675), and Dutch pages reference the English copy (`../../<game>/img/...`).

## Storefront

Home pages and product guides are static HTML for search and no-script access. For catalogue changes update both index.html and nl/index.html, the matching games/ and nl/spellen/ pages, and assets/games.js. Keep printed QR paths separate. Update sitemap.xml for new pages. The finder uses space-separated data-tags and inclusive data-ages and data-players ranges. Quiz night ignores age and party size. Never add solutions to storefront content.
