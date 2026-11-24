# OBS overlays

Static pages for OBS browser sources, hosted on GitHub Pages. No build step and
no server: every setting lives in the page URL.

## Bouncing text

`bounce/` is the editor: set the text, font and effects, watch the preview, then
copy the URL. `bounce/show.html?...` is the overlay itself. Add it as a Browser
source with the width and height of your canvas; the background is transparent.

Options:

- Text, any of 28 fonts (Google Fonts plus a few local ones), size, weight,
  colour, outline, glow, drop shadow and an optional background box.
- Text effects: rainbow, chrome, neon flicker, glow pulse, letter wave, jelly,
  shake, glitch, hue drift, outline only, 3D retro.
- On every bounce: next or random colour from a palette (text, box or both),
  switch font, switch effect, squash, sparks.
- On a perfect corner: confetti, fireworks, screen flash, shockwave, pop-up
  message, spin, a five-second rainbow party, screen shake, freeze frame, a
  short fanfare, and a corner counter.
- Corner magnet: bends near misses into exact corners, for when you don't want
  to wait an hour for one.

`bounce/engine.js` lists every URL parameter with its default.
