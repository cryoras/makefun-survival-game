# Emberfall Vale v2 — handoff, 1 December 2026

Implemented in the existing v1 repository. No make.fun submission, credentials access, paid service, dependency installation, commit or push.

## Changed / added
- `game/src/art.js`: readable moonlit terrain, larger fire/torch illumination, contrasting wolves with amber eyes, wall-hit sparks, larger survivor, birch/fir/autumn trees, flowers, stones, timber-store art. Fixed inherited 68px ground-grass stroke bug. Reuses night-light canvas.
- `game/src/shots.js`: deterministic movement/action autopilot; respects gathering cooldowns, pays recipes, eats, feeds fires and fights. No grants of health, inventory, kills, time or score. Night captures four actual spawned wolves and a real wall strike. End reaches day 3 / 18 wolves driven off / 98 gathered / 10 structures / 4556 score at ~401.43 simulated seconds.
- `game/src/world.js`: actual timber-store construction (6 wood + 2 fiber), four reserve logs automatically fuel nearby fires; wolves circle active fires; timed wall bites independent of frame rate; audio/wildlife/weather integrated. Day/night remains 90/60 seconds.
- NEW `game/src/audio.js`: gesture-gated local WebAudio synthesis for chopping, mining, picking, eating, construction, combat, fire crackle, howl/growl, UI clicks. M mute; no audio files or requests.
- NEW `game/src/wildlife.js`: seeded deer/rabbits forage and flee player or predators; depth-sorted rendering.
- NEW `game/src/weather.js`: seeded wind, drifting leaves, moving cloud shadows; wind also drives tree sway.
- `game/src/main.js`: audio unlock/mute routing, six-recipe mouse/keyboard controls, richer text state. Snapshot URLs render on state/input changes to avoid capture-dependent repeated renders. Normal game retains animation loop; advanceTime and __shotReady preserved.
- `game/src/interface.js`: sixth build recipe, keyboard recipe selection (arrows + Enter), sound hint, full-contrast night HUD; suppresses gather hint over night combat.
- `game/index.html`: visible keyboard focus and updated accessible control label; 834 bytes.
- `scripts/rules-test.mjs`: 17 checks, including store costs/fuel ledger, wildlife flee, weather pause, wall timing and day-3 end-shot requirements.
- `scripts/browser-check.mjs`: audio unlock/running/mute checks, recipe keyboard selection, wildlife/weather state, night wall contact, strong end statistics, repeated screenshot byte comparison and mismatch diagnostics.
- NEW `scripts/audio-test.mjs`: WebAudio graph/envelope/effect routing and mute/ambience tests.
- `screenshots/1-start.jpg` through `4-end.jpg`: regenerated directly by Chromium at 1280×480; no edits.
- NEW `progress.md`: design, implementation and verification notes.

## Verification
- `node scripts/rules-test.mjs`: PASS, 17 checks.
- `node scripts/input-test.mjs`: PASS.
- `node scripts/audio-test.mjs`: PASS (synthesis graph; does not claim subjective listening).
- `node scripts/browser-check.mjs`: PASS, 10 interaction groups, zero console/page errors, zero external requests, all four screenshot pairs byte-identical.
- Installed develop-web-game Playwright action client: PASS (movement, build menu); captured screenshot inspected.
- All four final screenshots visually inspected; daytime and craft-menu views also inspected.
- `MAKEFUN_OUTPUT_DIR=out node main.ts`: PASS; local dossier built, new modules included. This is local packaging only.
- Default sandbox Chromium launch was blocked; local escalated execution succeeded. A transient end-shot byte mismatch was resolved by rendering staged URLs only when state/input changes; final full browser run passed.

| Screenshot | Bytes | Dimensions |
| --- | ---: | --- |
| 1-start.jpg | 92,497 | 1280×480 |
| 2-play.jpg | 88,090 | 1280×480 |
| 3-night.jpg | 77,875 | 1280×480 |
| 4-end.jpg | 69,776 | 1280×480 |

All below 262,144 bytes. Screenshot queries remain in shots.json.

## Scope and remaining work
- Selected wildlife + weather as the two optional systems. Separate crafting.js, bandages and an expanded cooking menu were not added; existing paid crafting and warm-berry eating remain functional.
- Audio context running and synthesis wiring verified; no subjective listening test. Fullscreen shortcut preserved; final browser script does not explicitly test fullscreen.
- No known failing local tests. Work is left uncommitted for coordinator review/commit/push and competition bundle/check/submission. README, LICENSE, main.ts, vendor and ownership files are untouched.
