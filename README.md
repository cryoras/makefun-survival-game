# makefun-survival-game

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/cryoras/makefun-survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/cryoras/makefun-survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**EMBERFALL VALE** — an original, offline canvas survival game. Harvest an autumn wilderness, craft your tools, build a camp, and fight the wolves that arrive with the long night. Every wall, torch, and ember costs the resources you gather.

## Run it

```sh
node serve.ts
# Open http://localhost:8080
```


## Play

WASD or arrow keys move. Aim with the mouse; click to gather or strike. E gathers nearby resources or feeds a campfire; select slot 3 + E or press Q to eat. B opens the build/craft menu; choose a structure and click clear ground nearby to place it. Keys 1–5 select wood, stone, berries, fiber, and torch. Esc pauses; R restarts; F toggles fullscreen.

Daylight lasts 90 seconds; night lasts 60. Fire starts with 90 seconds of fuel. Spend one wood to add 30 seconds. Warm berries restore more hunger near a fire. Fire heals you slowly when fed, and shelter improves healing. Wolves damage walls while blocked; a stone axe doubles harvest and strike power. Survive as many dawns as possible.

## Verify and package

```sh
node scripts/rules-test.mjs
# With the local server running, using an existing Playwright installation:
node scripts/browser-check.mjs
# Optionally set PLAYWRIGHT_MODULE=/absolute/path/to/playwright
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The browser script exercises controls, gathering, crafting, construction, day/night, death, and restart. It captures four unedited 1280×480 JPEGs and checks each against a second fresh-browser capture byte for byte, monitors console errors and external requests, and writes a report to test-results/.

Snapshot URLs: `?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=night&seed=1`, `?shot=end&seed=1`. They expose `window.__shotReady`. Gameplay exposes `window.render_game_to_text()` and deterministic `window.advanceTime(ms)`.

All artwork is original procedural canvas drawing. No engine, downloaded art, external fonts, runtime dependencies, or network requests. Packaging uses the unchanged competition vendor library. MIT licensed.
