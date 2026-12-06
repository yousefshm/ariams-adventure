# Testing report

Honest summary of what was verified, how, and what still needs a human with a real device.

## What was actually tested

All of this ran in the Claude desktop app's built-in browser (a Chromium-based browser on Windows 11),
against both the Vite dev server and the production build (`npm run build` + `npm run preview`).
The sandbox renders in software, so frame rate was low (5-25 fps) and **no performance conclusions can be drawn**.

| Area | How it was checked | Result |
| --- | --- | --- |
| Production build | `npm run build` | Builds cleanly (~110 KB game code + 1.2 MB Phaser, ~365 KB gzipped total) |
| Boot, menu, worlds, sound settings, credits | Clicked through in the browser, screenshots | Works |
| New Game prologue / world intro cards | Screenshots, keyboard + click advance | Works |
| World 1 (Forest) playability | A simple bot ("hold right, jump at gaps/walls/enemies", see `src/debug.js`) played the whole level to the goal | Completed, lost 1 heart |
| World 2 (Cloud Islands) | Same bot, including both moving-platform sections | Completed |
| World 3 (Starfall Castle) | Bot ran the first ~75 % to the final climb; the four climbing hops and the final terrace were then checked with scripted key presses; the terrace to the goal was run by the bot | Completed (not as one uninterrupted run) |
| Finale | Goal triggers the Ending scene; screenshots of colour restore, sky of stars, fireworks, friends, victory pose, message, buttons; Thank-you screen reachable | Works |
| Collision / one-way platforms | Standing on, jumping up through, and landing on platforms; spring bounce; stomping an enemy; spikes; falling into a pit | Works |
| Damage, invulnerability, game over, respawn | Forced via the console | Works (hearts 5 again after game over, respawn at the last checkpoint) |
| Checkpoints, secret nooks, hidden love note | Teleported next to them | Lit / revealed / counted correctly |
| Save system | Progress from bot runs was still shown in the Worlds menu after a full page reload | Works (localStorage) |
| Pause menu | Esc, resume, volume, mute | Works |
| Touch controls | Synthetic Pointer Events on the on-screen buttons at iPad-sized (1180x820) and iPhone-landscape (844x390) viewports: walk + jump simultaneously, `pointercancel` releases the button, no stuck `active` class | Works |
| Rotate message | 390x844 (portrait phone) viewport | Friendly overlay shown; game paused |
| Audio | Unlock on first click, every SFX and every music track started with no exceptions, scheduler advances (11 steps in 2.5 s at 120 bpm) | No errors. **Nobody has listened to it yet** |
| PWA / offline | Service worker registered, core files + hashed assets cached after one reload; **preview server stopped, page reloaded: the menu still loaded** | Works on localhost |
| Console | No game errors during normal play (the only error seen was an `AudioContext ... audio device` warning from the sandbox, which has no sound device) | OK |

## Not tested - please check on the real devices

I did **not** have an iPad, iPhone, Windows Edge, or a physical keyboard/touch screen available, and nothing below has been verified:

1. **iPad Safari (primary target)** - touch feel, button sizes under real thumbs, safe-area insets, multi-touch,
   no accidental scrolling/zoom/long-press menus, Add-to-Home-Screen full-screen start, 60 fps.
2. **iPhone Safari** - landscape layout with notch, portrait "turn your device" overlay when held upright and when rotating.
3. **Audio on iOS** - sound only starts after the first tap (by design). iOS mutes Web Audio when the
   hardware silent switch is on; a silent `<audio>` element is played to work around this but that trick is unverified.
   Also check that music loops smoothly and that the mute/volume controls behave.
4. **Windows Chrome and Edge** with a real keyboard.
5. **Offline mode on a real HTTPS URL** (only tested on localhost).
6. **Difficulty / fun** - levels were only traversed by a bot. Human play-testing will probably want a few
   platforms nudged or heart/checkpoint positions changed (all in `src/levels/*.js`).

### 5-minute manual checklist (iPad)

1. Open the HTTPS link in Safari, rotate to landscape, tap the screen: you should hear the menu music.
2. New Game: read the 3 story pages, then World 1 intro, tap to start.
3. Hold the left/right buttons; slide your thumb from one to the other without lifting; hold right and tap jump.
4. Let go of a button while another finger is down; lock the screen and unlock it: nothing should be stuck.
5. Collect a star, flower, heart; get hit by a bramble (heart lost, brief blink); touch a lantern; fall in a gap (respawn).
6. Pause (top-right), change volume, resume. Close Safari completely, reopen: Continue should be enabled.
7. Share -> Add to Home Screen, launch from the icon, enable airplane mode, launch again.

## Known limitations

- **Language:** English only. `strings.js` is structured for another language, but Arabic still needs a table, a
  suitable pixel font and mirrored (right-to-left) layouts.
- **Art:** Ariam is an original fantasy character (no real likeness). Art is procedural and charming but not hand-painted;
  there are no unique animations for the enemies beyond a 2-frame cycle.
- **Music:** short procedurally-played loops (a different one per world plus menu and ending), not a composed soundtrack.
- **Orientation:** portrait on a *phone* shows a rotate message. iPad portrait is playable (smaller picture).
- **Offline:** the first visit must be online. The service worker caches files as they are fetched; after shipping a new
  version, players get fresh files on their next online visit. If you change the caching strategy, bump `CACHE` in `public/service-worker.js`.
- **Storage:** Safari can erase site data after ~7 days without a visit unless the game is on the Home Screen.
- **One save slot**, no cloud sync. Reset is in Sound settings.
- **No gamepad support**, no in-game fullscreen button (use Add to Home Screen on iOS, F11 on desktop).
- **Stars are optional:** reaching the Wish Star ends a world regardless of how many stars were collected.
- The `?debug` helpers ship in the production bundle (tiny, inert unless the URL contains `debug`).
