# BUILD V1 — PRESSURE (Soccer)

Bounty: best-soccer-game-20261207-1600 ($100, 50 paid places).
Repo (local, not yet pushed): `makefun-soccer-v1`. Built from zero in
this session, which started 23:13 WIB 7 Des 2026 — AFTER the bounty
opened 23:00 WIB (thinking_in_window).

## Anchor (thinking_fresh — from a tool result, before the first write)

First tool call of this session printed, in one result:

- `node --version` → **v24.22.1**
- Date → **2026-12-07T16:13:12Z** (23:13 WIB)
- drand beacon latest → **round 6707632**,
  randomness `cb9c61f1bd06a332048910a3621149c21e5a01fa3c2236d532bf6b40b838f63f`
  (fetched live from https://api.drand.sh/public/latest)

CATATAN JUJUR: anchor di atas diperoleh lewat fetch drand langsung
(curl) sesuai perintah brief builder ini, BUKAN lewat `makefun init`
kit. `makefun init` tidak dijalankan — menjalankannya setelah kode
tertulis tidak akan memenuhi thinking_fresh (anchor harus ada di hasil
tool SEBELUM write pertama), dan brief ini secara eksplisit memerintahkan
metode curl. Koordinator memutuskan apakah ini cukup untuk bundle;
bila kit menuntut anchor `makefun init`, sesi build ulang pasca-open
dengan init dulu adalah jalurnya (bukan edit rekaman).

## What was built

A 5-a-side soccer game, canvas 1280×800, deterministic seed 1, no
external assets, no network, all code written from scratch in this
session (1.510 lines across main.ts + index.html + 17 game modules;
vendor/makefun-game.ts is the only verbatim copy, sha256-verified
against kit.json).

**Mechanic (locked, one verb + one rule): PRESS** — pressing wins the
ball, stamina pays for it. Every sprint-press drains the presser's
stamina (34/s); stamina only recovers while your team has the ball
(14/s). Press at the wrong time and you open a hole behind you; press
at the right time and it is the only way to win the ball without
chasing it. Title: **PRESSURE**. In-game subtitle: "press to steal —
stamina pays for it."

**The game:** striped marked pitch (12 mowing bands, boxes, arcs,
centre circle, corner arcs — never a flat green slab), two goals with
nets, two original teams (EMBER red vs AZURE blue, keepers in
yellow/green), a big readable ball, a big scoreboard
("EMBER 2 — 1 AZURE", 52px bold + outline) and a big clock (54px),
stamina bars over every player (green/amber/red, gassed players turn
pale and slow), a crowd in stands top and bottom that stands (raised
arms) on a goal and at full time. Real state machine: kickoff →
build-up (passes travel along a dashed line) → shot (the ball rises,
z > 0, with a shadow on the grass and a height arc) → goal → kickoff,
until 90:00 → FULL TIME → Play again resets. Clicks without a valid
target give a hint, never a dead click. No text under 20px anywhere.

**Four screenshots = four different states** (real renders,
`?shot=<name>&seed=1`, frozen for byte-identical captures):

1. `1-cover.png` — mid-match hero: pitch + 2 goals + 2 teams + ball +
   scoreboard + clock in ONE frame; Azure 7 pressing (dashed amber
   ring, draining stamina bar) on Ember's carrier 7.
2. `2-buildup.png` — a pass travelling along its dashed line, ball
   mid-flight; a gassed Azure 7 (stamina 8, pale, near-empty red bar)
   left behind by the pass.
3. `3-shot.png` — the ball in the air, RISING toward goal, keeper
   diving across, shadow on the grass below it.
4. `4-goal.png` — ball IN the net, score 3–1, clock 90:00, crowd
   standing, FULL TIME banner as a slim strip at the TOP of the pitch
   (clear of ball, goals, scoreboard); banner text ("FULL TIME — 3 : 1")
   differs from the footer line ("Ember win it late — the away end is
   silent.").

## Files

- `game/index.html`, `game/src/main.js` (boot+loop), `config.js`,
  `world.js` (state + press/stamina/goal/clock rules), `pitch.js`,
  `teams.js`, `ball-physics.js`, `passing.js`, `pressing.js`,
  `shooting.js`, `stamina.js`, `crowd.js`, `scoreboard.js`, `clock.js`,
  `render.js`, `input.js`, `shots.js` (staging the 4 shots), `rng.js`
  (seeded).
- `main.ts` — written from scratch in this session (58 lines): copies
  game/ + screenshots/ to `$MAKEFUN_OUTPUT_DIR` (default `/output`,
  no-arg = grader default, never exit 1 for empty argv), writes
  `dossier.json` via `buildDossier` (imported + called); all paths
  from `import.meta.url`; never rmSync/rmdirSync/chmodSync the output
  dir (no such call anywhere in the file).
- `vendor/makefun-game.ts` — copied verbatim from the kit
  (sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`,
  matches kit.json); the only verbatim copy.
- `shots.json` (4 shots), `README.md`, `LICENSE` (MIT, from kit).

## Dossier + screenshots

- dossier.json: **790.977 bytes**, sha256
  `d246118e78ebb180f13eba4c01b6b7eadf3b892525f19064f243e0ab3b504071`
  (identical across local run, second run, grader-gate run, and the
  no-arg `/output` run).
- Screenshots (all 1280×800 PNG, all ≤ 256 KiB):
  - `1-cover.png` 108.413 bytes, sha256 `770a4b85…`
  - `2-buildup.png` 107.762 bytes, sha256 `b389c969…`
  - `3-shot.png` 107.707 bytes, sha256 `981313ac…`
  - `4-goal.png` 227.378 bytes, sha256 `2ac6618e…`

## Local gates — all PASS

1. `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0, dossier.json
   written (790.977 bytes).
2. Two runs to different dirs (`out`, `out2`) → `diff -r` identical;
   dossier sha256 `d246118e…` in both.
3. **Grader gate:** fresh extract of the source bundle to
   `/tmp/soccer-extract` (world-readable `a+rX`), run as uid 65534 via
   `setpriv` from CWD `/`, NO arguments,
   `MAKEFUN_OUTPUT_DIR=/tmp/grader-out` → exit 0, output byte-identical
   to the local run (`diff -r out /tmp/grader-out` identical, same
   dossier sha). Also verified the no-arg default: `node main.ts`
   with no env writes `/output/dossier.json`, exit 0, same sha.
4. **Grep-gate:** `rmSync|rmdirSync|chmodSync` touching outDir = 0 in
   main.ts; `buildDossier` imported + called = yes (line 17 import,
   line 46 call); paths from `import.meta.url` = yes.
5. **World-logic test** (`/tmp/test-world-soccer.mjs`, 13 assertions)
   → **13 passed, 0 failed**: press drains stamina; stamina recovers
   only with possession; gassed player cannot press; held press steals;
   exhausted threshold; goal adds score; clock runs to 90:00 FULL TIME;
   Play again resets; pass travels (receiver ends with it); can shoot
   from attacking third; shot rises (z > 20); clock formats MM:SS;
   four staged shots are four distinct states (goal shot is fulltime,
   shot ball z > 0, buildup ball in flight).
6. **Screenshots:** all 1280×800, all ≤ 256 KiB; re-captured a second
   time — all four byte-identical (deterministic). Each inspected
   visually at full size: cover has every checklist element in one
   frame; ball/goal read clearly; no text under 20px; no duplicated
   text in any frame; banner does not cover ball/goals/scoreboard.
   A 300px downscale of the cover was also checked: title, score and
   clock stay readable; pitch, goals, players and ball read as a
   composition (subtitle + footer hint garble at 300px, as expected
   for 20px text — they are secondary, not key HUD).
7. **Kit check** (`node <kit>/cli/makefun.mjs check --repo …`):
   **5 passed** (competition_open, snapshot, license_osi, entrypoint,
   dossier_size — dossier 790.977 bytes within the 1.572.864 cap),
   **1 failed: transcripts_present** (no transcripts uploaded — that
   is the coordinator's bundle job, not the builder's), 15 skipped,
   5 "at submission" items (repo_public, repo_owner,
   repo_created_after_open, commit_in_repo, duplicate_snapshot) are
   the coordinator's submit-time job. No other failure.

## Deviations / bugs fixed during the build

- **Cover bug (found on visual inspection):** the ball was drawn
  exactly on top of the carrier, hiding the red 7. Fixed in
  `shots.js`: the staged ball is offset (+30, +12) from the carrier's
  feet, and the cover was re-captured (new sha `770a4b85…`).
- **Dead code removed (revision round):** a no-op
  `drainForSprint(p, 0)` call in `world.js` plus its now-unused import
  — removed; `world.js` and `shots.js` were both revised after their
  first write (thinking_revised: ≥1 file in ≥2 write/edit rounds).
- No security notice was encountered during this build. Blanket
  auto-pass (koordinator) is noted: had one appeared, work would have
  continued and been recorded here.

## Lessons applied (from the required reading)

- P&C MARA R1 #6.549/8.041, 40,0161% (frozen R1→R3): Viper PASS ≠
  competitive; v1 must be final-quality; flat palettes lose the first
  impression; 4 shots must be 4 different states; no ring marking an
  object that is gone; no duplicated banner/dialog text; no
  clickable-looking non-hotspot. All applied (see the shot list above).
- Space: cover = full gameplay, never a title screen; mechanic first.
- Jason pre-open eval §5–§6 (binding): mechanic PRESS locked before
  any code; 4 shots per T2; visual traces per T3; descriptive file
  names per T4; grader gate per T7. Title-sensus note: the coordinator
  logged (BUILD-LOG §1) that no title census was possible pre-R1
  (blind board, no feed route) — build proceeded with locked mechanic.

## Status

**BUILD SELESAI — BELUM submit, menunggu Viper + 4 otak + koordinator.**
No submit, no bundle, no GitHub repo was created by this builder
(local git only: commit `7dd3099` + this report to follow). Local git
log: `7dd3099 PRESSURE v1: soccer game built from scratch (seed 1, 4
staged shots)`.
