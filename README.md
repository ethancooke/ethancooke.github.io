# Ethan Cooke · Portfolio

Run `npm start` here, or use `python3 -m http.server 4173 --bind 127.0.0.1`. Open [the local preview](http://127.0.0.1:4173). Press Control-C in the server terminal to stop it. There is no installation or build step. Opening `index.html` directly works for reading and most interaction, but local file restrictions can affect the artwork mask and saved theme.

## Editing

- In `index.html`, edit the introduction, project summaries, work history, contact links, and printable résumé. Each project heading uses the exact GitHub repository name.
- In `portfolio.js`, keep the project details in the same order as the cards in the HTML. This file handles navigation, dialogs, and switching between the two illustrations.
- In `style.css`, adjust the palette, typography, responsive layouts, and print styles. The transparent button over the door moves with the landscape.
- In `garden.js`, adjust the leaves and fireflies. Animation stops when the scene is out of view or the visitor requests reduced motion. Sound is synthesized locally on demand and starts muted.
- The fonts and illustrations live in `assets/`. EB Garamond and DM Sans are bundled with their SIL Open Font Licenses. The day/night preference is the only setting saved locally. There are no tracking scripts or runtime requests to GitHub.

## GitHub Pages

The site is served from the repository root. Keep `CNAME` set to `tstr.icu` and keep the empty `.nojekyll` file so GitHub Pages serves the static files directly. No Ruby dependencies or generated site directory are needed.
