# Paper Latch Games

Static site (GitHub Pages) with the phone locks for Paper Latch printable escape room games.

- `/` home page with all games
- `/<game>/` lock page for one game; it defines `window.GAME` and loads the shared engine `assets/lock.js`
- Answers are stored only as salted SHA-256 hashes. No cookies, no tracking; progress is kept in the player's own browser.

Add a game: copy `north-pole/`, change `window.GAME` (id, salt, locks with hashes), and add a card to `index.html`.
