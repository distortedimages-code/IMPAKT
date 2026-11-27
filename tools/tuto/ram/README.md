# Tuto RAM : la fabrication

- `cap.js <scene> <clip>` filme une scène dans la vraie page (dist/local) à 2560 x 1440, curseur visible, son de l'instrument, repères (`mark`).
- `scenes/*.js` : une scène par fichier (`setup` hors caméra, `run` filmé) ; `ram_common.js` les gestes partagés ; `measure.js` les positions des contrôles (layout.json).
- `comp/` : le montage image par image (zooms, cartouches, animations SVG) ; `timeline.js` décrit les 11 scènes.
- `render.js out.mp4 [de] [à] [--fast] [--audio]` : rendu 1080p 30 i/s et le son de chaque scène ; `stills.js` des images fixes pour vérifier.
- `comp/fonts.css` (non versionné) : les @font-face extraits de dist/local/index.html.
