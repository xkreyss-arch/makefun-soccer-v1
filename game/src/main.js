// Boot + loop. ?shot=<name>&seed=1 stages one of the four screenshot
// scenes and draws it once, frozen — the same seed always gives the
// same frame. Without ?shot= the game plays live: click to pass or
// press, SPACE to shoot, R to restart.
import { CANVAS } from './config.js';
import { freshWorld, playAgain, stepWorld } from './world.js';
import { drawFrame } from './render.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';
import { makeCrowd } from './crowd.js';
import { nearestDefender } from './pressing.js';
import { carrierOf } from './world.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

const canvas = document.getElementById('game');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;
const ctx = canvas.getContext('2d');
const crowd = makeCrowd(seed);

if (shotName) {
  // Screenshot mode: stage the scene and draw it once. No loop, no
  // clock ticking — the capture is byte-identical every time.
  const world = stageShot(shotName, seed);
  drawFrame(ctx, world, crowd);
} else {
  // Live mode: the match plays.
  const world = freshWorld(seed);
  drawFrame(ctx, world, crowd);
  let last = performance.now();

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (CANVAS.width / rect.width);
    const y = (event.clientY - rect.top) * (CANVAS.height / rect.height);
    const result = handleClick(world, x, y);
    if (result === 'fulltime-restart') playAgain(world);
    drawFrame(ctx, world, crowd);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') event.preventDefault();
    const result = handleKey(world, event.key);
    if (result === 'restart') playAgain(world);
    drawFrame(ctx, world, crowd);
  });

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // The nearest defender auto-presses when he is close to the
    // carrier — the game presses back even before the player clicks.
    const carrier = carrierOf(world);
    if (carrier && !world.ball.inFlight) {
      const foes = world.players.filter((p) => p.team !== world.possession && !p.isKeeper);
      const { defender, distance } = nearestDefender(foes, carrier);
      if (defender) defender.autoPress = distance < 190;
    }
    stepWorld(world, dt, {});
    drawFrame(ctx, world, crowd);
    if (world.phase !== 'fulltime') requestAnimationFrame(tick);
    else drawFrame(ctx, world, crowd);
  }
  requestAnimationFrame(tick);
}
