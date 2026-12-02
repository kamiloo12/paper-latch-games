# Paper Latch Games

Static site (GitHub Pages) with the phone locks for Paper Latch printable escape room games.

- `/` home page with all games
- `/<game>/` lock page for one game; it defines `window.GAME`, loads the shared engine `assets/lock.js` and shows the other games from `assets/games.js`
- `assets/games.js` is the single catalogue of all games (home page cards and "More adventures" on game pages)
- Answers are stored only as salted SHA-256 hashes. No cookies, no tracking; progress is kept in the player's own browser.

Add a game: copy `north-pole/`, change `window.GAME` (id, salt, locks with hashes), and add one entry to `assets/games.js`.
