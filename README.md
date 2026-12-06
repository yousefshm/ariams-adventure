# Ariam's Little Adventure

A cozy 2D pixel-art platformer, made as a personal gift. Three worlds, a gentle difficulty,
touch controls built for iPad Safari, and a surprise at the end.

- **Engine:** Phaser 3.90 (Arcade physics) + Vite, plain JavaScript (ES modules)
- **No assets to download:** every sprite, tile, backdrop, sound effect and music track is generated in code
  (pixel art drawn with a tiny palette-based toolkit, audio synthesised with the Web Audio API), so the art
  style stays consistent and there is nothing to license except the font (Press Start 2P, SIL OFL).
- **Offline-capable PWA**, saves progress in `localStorage`, no backend, no accounts.

## Play it locally

```powershell
npm install
npm run dev        # http://localhost:5173  (also reachable from your iPad on the same Wi-Fi: use the "Network" URL)
```

Production build and preview:

```powershell
npm run build
npm run preview    # http://localhost:4173
```

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Walk (hold ~1/3 s to run) | Left / Right arrows or A / D | Arrow buttons (bottom-left) - you can slide between them |
| Jump (hold for higher) | Space, Up arrow or W | Green button (bottom-right) |
| Pause | Esc or P | Pause button (top-right) |

Walking and jumping work at the same time on touch. Jump on a grumpy little friend to bop it,
jump on mushrooms/clouds/flowers to bounce, and touch a lantern to set a checkpoint.

## Customising the gift

Everything personal lives in [`src/config/gameConfig.js`](src/config/gameConfig.js):

- `ENDING_MESSAGE` - the final message (use `\n` for new lines; a trailing red-heart emoji is drawn as a pixel heart)
- `HIDDEN_MESSAGE` - the secret love note hidden in Starfall Castle
- `CREDITS`, `TITLE`
- `PHYS` - jump height, speeds, coyote time, jump buffer, hearts, invulnerability time (difficulty tuning)

UI text is in [`src/config/strings.js`](src/config/strings.js). To add Arabic later: add an `ar` table
there (the `t()` helper already falls back to English), call `setLanguage('ar')`, and bundle an Arabic
pixel-style font. Right-to-left layout of menus would still need to be mirrored.

## Project structure

```
index.html, vite.config.js, package.json
public/              manifest.json, service-worker.js, icons/
scripts/make-icons.mjs   regenerates the PWA icons (pure Node)
src/
  main.js            Phaser config, orientation guard, service worker registration
  style.css          page + on-screen control styling
  config/            gameConfig.js (texts + tuning), strings.js (UI text / localisation)
  art/               procedural pixel art: PixelBuffer, characters, items, tiles, backgrounds, decor, anims
  systems/           SaveSystem, AudioManager, TouchControls, Physics helpers, UI helpers
  entities/          Player, Enemy (Walker/Flyer), Collectible, MovingPlatform
  levels/            LevelBuilder DSL + forest.js, clouds.js, castle.js
  scenes/            Boot, Preload, Menu, Story, LevelScene (+Forest/Clouds/Castle), Pause, Ending
  debug.js           developer helpers, only loaded with ?debug in the URL
```

Differences from the suggested structure (all deliberate): the art lives in `src/art/` instead of
`public/assets/` because it is generated in code; levels are authored with a small builder DSL in `src/levels/`;
`Story`/`Pause` scenes were added for intros, transitions and the pause menu; `UI.js` holds shared buttons/panels.

### Editing levels

Levels are written in tiles (16 px) with `LevelBuilder`, e.g. `L.ground(0, 34, 13)`, `L.plat(40, 9, 4)`,
`L.stars(11, 11, 3, 2)`, `L.walker(66, 12)`, `L.mover(33, 12, 3, 4, 0, 30)`, `L.secret(98, 6, 103, 9)`.
See [`src/levels/forest.js`](src/levels/forest.js) for a commented example. Rules of thumb used: the jump
clears 4 tiles up and about 6 tiles across when running; World 1 gaps are 3 tiles or less, later worlds 5 or less.

## Deploying to GitHub Pages

The Vite `base` is `./` so the build works from any sub-path. Two options:

**A. Automatic (recommended).** The repo includes `.github/workflows/deploy.yml`.

1. Create a GitHub repository and push this folder (the folder itself should be the repository root):
   ```powershell
   git init
   git add .
   git commit -m "Ariam's Little Adventure"
   git branch -M main
   git remote add origin https://github.com/<your-user>/<repo>.git
   git push -u origin main
   ```
2. On GitHub: **Settings -> Pages -> Build and deployment -> Source: GitHub Actions**.
3. Wait for the "Deploy to GitHub Pages" action to finish. The game is live at
   `https://<your-user>.github.io/<repo>/` (HTTPS, which the service worker and PWA install need).

**B. Manual.** Run `npm run build`, then publish the contents of `dist/` (for example to a `gh-pages` branch).

### Installing on the iPad

Open the link in **Safari -> Share -> Add to Home Screen**. The game then starts full-screen with its own icon.
Load it once while online and play through a world or open the menu; after that it works offline.
(The service worker caches files as they are fetched, so the first visit must be online.)

## Saving

Progress (unlocked/completed worlds, best star/flower/secret counts, best progress per world, sound settings)
is stored in `localStorage` under `ariams-little-adventure:save:v1`. It survives closing Safari. Note that
Safari may clear site data for sites not visited for ~7 days unless the game is installed to the Home Screen.
"Reset Progress" is in Sound settings and asks for confirmation.

## Developer helpers

Open the game with `?debug` (e.g. `http://localhost:5173/?debug`), then in the console:
`__go('Castle')` jumps to a scene, `__st()` prints player state, `__bot = __runBot()` runs a simple
"hold right and jump at gaps" bot (used to sanity-check that the levels can be traversed), `__bot.stop()`.

See [`TESTING.md`](TESTING.md) for what has and has not been tested, and known limitations.
