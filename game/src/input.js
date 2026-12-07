// Input: mouse + keyboard. Click a teammate to pass to them, click a
// rival near the ball to press, SPACE shoots, R restarts. A click with
// no valid target gives a hint, never a dead click.
import { PITCH } from './config.js';
import { carrierOf } from './world.js';
import { bestReceiver, startPass } from './passing.js';
import { canShoot, startShot } from './shooting.js';
import { startPress } from './pressing.js';

// Handle a click at canvas coordinates (x, y). Returns the message to
// show in the footer.
export function handleClick(world, x, y) {
  // The Play again button lives in the footer when the match is over.
  if (world.phase === 'fulltime') {
    return 'fulltime-restart';
  }
  const carrier = carrierOf(world);
  if (!carrier || world.ball.inFlight) {
    world.message = 'Wait for the ball to settle, then pick a move.';
    return world.message;
  }
  // Clicked a teammate: pass to them.
  const mate = nearestPlayer(world.players.filter((p) => p.team === carrier.team && p !== carrier), x, y, 34);
  if (mate) {
    startPass(world.ball, carrier, mate);
    world.message = 'Pass travels — the move takes shape.';
    return world.message;
  }
  // Clicked a rival: press with the nearest defender to the ball.
  const rival = nearestPlayer(world.players.filter((p) => p.team !== carrier.team), x, y, 34);
  if (rival) {
    const presser = world.players
      .filter((p) => p.team !== carrier.team && !p.isKeeper)
      .sort((a, b) => Math.hypot(a.x - carrier.x, a.y - carrier.y) - Math.hypot(b.x - carrier.x, b.y - carrier.y))[0];
    if (presser && startPress(presser)) {
      presser.autoPress = true;
      world.message = 'Pressing! Stamina drains — time it right.';
    } else {
      world.message = 'Too gassed to press — wait for the ball back.';
    }
    return world.message;
  }
  // Clicked empty grass: hint, not a dead click.
  world.message = 'Click a teammate to pass, a rival to press — SPACE shoots.';
  return world.message;
}

// Handle a key: SPACE shoots when in range, R restarts at full time,
// P passes to the best receiver.
export function handleKey(world, key) {
  const carrier = carrierOf(world);
  if (key === 'r' || key === 'R') return 'restart';
  if (!carrier || world.ball.inFlight) return null;
  if (key === ' ') {
    if (canShoot(carrier)) {
      startShot(world.ball, carrier);
      world.message = 'Shot! The ball rises toward goal.';
      return world.message;
    }
    world.message = 'Too far to shoot — pass your way closer.';
    return world.message;
  }
  if (key === 'p' || key === 'P') {
    const mates = world.players.filter((p) => p.team === carrier.team);
    const foes = world.players.filter((p) => p.team !== carrier.team);
    const receiver = bestReceiver(carrier, mates, foes);
    if (receiver) {
      startPass(world.ball, carrier, receiver);
      world.message = 'Pass travels — the move takes shape.';
      return world.message;
    }
  }
  return null;
}

// Nearest player to (x, y) within radius, or null.
function nearestPlayer(players, x, y, radius) {
  let best = null;
  let bestDist = Infinity;
  for (const p of players) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < radius && d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

// Is (x, y) inside the pitch?
export function insidePitch(x, y) {
  return x >= PITCH.x && x <= PITCH.x + PITCH.width && y >= PITCH.y && y <= PITCH.y + PITCH.height;
}
