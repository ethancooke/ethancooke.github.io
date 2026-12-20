# Ethan Cooke · Portfolio

Run `npm start` here, or use `python3 -m http.server 4173 --bind 127.0.0.1`. Open [the local preview](http://127.0.0.1:4173). Press Control-C in the server terminal to stop it. There is no installation or build step. Opening `index.html` directly works for reading and most interaction, but local file restrictions can affect music playback, the artwork mask, and the saved theme.

## Editing

- In `index.html`, edit the introduction, project summaries, career milestones and contact links. Each project heading uses the exact GitHub repository name.
- In `portfolio.js`, keep the project details in the same order as the cards in the HTML. The page loads only the selected theme at first. The map and footer paintings load within 400 pixels of the viewport. Keep the garden workbench preload in the page head in sync with the hero image sources.
- In `style.css`, adjust the palette, typography, and responsive layouts. The door and four workbench buttons move with the landscape. Their SVG outlines use the 960 × 540 painting coordinates. Match each workbench button’s `data-project` to its project card.
- In `garden.js`, the butterfly, birds, shooting star, chimney smoke, windows, and river use the illustration’s 960 × 540 coordinates. Leaves and fireflies use the visible canvas. The canvas pauses offscreen, in hidden tabs, and when visitors request reduced motion.
- In `journey.js`, each map layout uses its SVG coordinates for the river, windows and castle flags. The shimmer travels the final `lastLeg` units of the SVG route, starting at Skydance. The milestones are read-only. The lantern beside the last stretch of road opens a short note linking to Contact. Both the map and lantern respect reduced motion.
- The speaker button in `garden.js` starts the looping soundtrack. No music loads until the visitor opts in. The current track loads first, followed by the other track for a 2.4-second crossfade when the scene changes. Both MP3s in `assets/` use instrument samples from [Versilian Studios Chamber Orchestra Community Edition](https://github.com/sgossner/VSCO-2-CE).
- The fonts and illustrations live in `assets/`. Literata and Hanken Grotesk are bundled with their SIL Open Font Licenses. The day/night preference is the only setting saved locally. There are no tracking scripts or runtime requests to GitHub.

The project viewer in `portfolio.js` loads lossless WebP screenshots on demand. Each comes from the project's README.

- [SonarForge](https://github.com/ethancooke/SonarForge/blob/main/Assets/sonar-wave-hero.png) → `assets/sonar-wave.webp`
- [SonarVoice](https://github.com/ethancooke/SonarVoice/blob/main/Assets/sonarvoice-voicefx.png) → `assets/sonarvoice-voicefx.webp`
- [GradleLens](https://github.com/ethancooke/GradleLens/blob/main/docs/images/trends-dark.png) → `assets/gradlelens-trends.webp`
- [RecoverD](https://github.com/ethancooke/RecoverD/blob/main/screenshot.png) → `assets/recoverd.webp`

## Sharing projects

Direct links use the project card's `href` (`#sonarforge`, `#sonarvoice`, `#gradlelens`, `#recoverd`) or `#workshop` for AppleFactory. Keep these fragments stable when changing display names. The arrows replace the current project in browser history so Back returns to the page that opened the viewer. Copy link uses the current host without query parameters, or the canonical site when opened from a file. All fragments share the homepage social card.

## Link previews and icons

The homepage uses `https://tstr.icu/` for its canonical, Open Graph and profile URLs. If the domain changes, update the absolute URLs in `index.html`, `sitemap.xml` and `robots.txt` along with `CNAME`. Keep the profile metadata in sync with the public social links. The search description and the shorter social description are separate. Keep the Open Graph and X Card descriptions in sync.

- `assets/share.jpg` is the 1200 × 630 daytime share card. Its text is part of the image.
- `apple-touch-icon.png` is a 180 × 180 version of the terminal door mark on a solid background.
- The numbered WebP files in `assets/` are smaller copies for narrow screens. Keep their framing consistent with the originals so the interactive positions still line up.

## GitHub Pages

The site is served from the repository root. Keep `CNAME` set to `tstr.icu` and keep the empty `.nojekyll` file so GitHub Pages serves the static files directly. No Ruby dependencies or generated site directory are needed.
