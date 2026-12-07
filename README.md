# PRESSURE — press to steal, stamina pays for it

[![bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/xkreyss-arch/makefun-soccer-v1/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/xkreyss-arch/makefun-soccer-v1/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A 5-a-side soccer game for the make.fun best-soccer-game bounty.
Canvas 1280×800, deterministic seed 1, no external assets, no network.

## The mechanic (one verb, one rule)

**PRESS** — pressing wins the ball, and stamina pays for it. Every
sprint-press drains the presser's stamina; stamina only comes back
while your team has the ball. Press at the wrong time and you open a
hole behind you; press at the right time and it is the only way to win
the ball without chasing it.

## How to play

- Click a teammate to pass to them (the pass travels along a line).
- Click a rival to send the nearest defender pressing.
- SPACE shoots when you are in the attacking third (the ball rises).
- R restarts after full time. The clock runs to 90:00, then FULL TIME.

## Shots

Four staged states, real renders of the game code (`?shot=<name>&seed=1`):

1. `1-cover.png` — mid-match hero: pitch, two goals, two teams, ball,
   scoreboard and clock in one frame; the press duel (lunging presser,
   gassed carrier with empty red bar + GASSED tag).
2. `2-buildup.png` — two pass lanes (thick safe white, thin risky amber),
   stamina bars visible.
3. `3-shot.png` — the ball rising toward goal with motion trail, keeper diving.
4. `4-goal.png` — ball in the net, crowd standing, confetti, FULL TIME.

## Files

`game/src/` — one file per job: `world.js` (state + rules),
`pitch.js`, `teams.js`, `ball-physics.js`, `passing.js`,
`pressing.js`, `shooting.js`, `stamina.js`, `crowd.js`,
`scoreboard.js`, `clock.js`, `render.js`, `input.js`, `shots.js`,
`rng.js`, `config.js`, `main.js` (boot + loop).

## Run

Serve `game/` from any static server and open `index.html`.
`main.ts` hands the game in with `buildDossier` from
`vendor/makefun-game.ts`.

## License

MIT — see LICENSE.
