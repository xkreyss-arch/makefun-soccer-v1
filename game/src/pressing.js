// Pressing: the verb of the game. A defender sprints at the ball
// carrier; holding the press drains stamina, and if the press holds
// long enough inside the steal radius, the ball comes loose.
import { PRESS } from './config.js';
import { canPress, drainForPress, isExhausted } from './stamina.js';

// Start a press. Refused (returns false) when the player is too gassed
// to press — pressing is a decision, not a free action.
export function startPress(presser) {
  if (!canPress(presser)) return false;
  presser.pressing = true;
  presser.pressHold = 0;
  return true;
}

// Stop pressing (player released the key, or the ball changed hands).
export function stopPress(presser) {
  presser.pressing = false;
  presser.pressHold = 0;
}

// One step of a press: drain stamina, close on the carrier, and test
// the steal. Returns 'stolen' when the ball is won, 'gassed' when the
// presser runs out of stamina mid-press, otherwise 'pressing'.
export function stepPress(presser, carrier, dt) {
  if (!presser.pressing) return 'idle';
  drainForPress(presser, dt);
  if (isExhausted(presser) && presser.stamina <= 0) {
    stopPress(presser);
    return 'gassed';
  }
  const dx = carrier.x - presser.x;
  const dy = carrier.y - presser.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= PRESS.stealRadius) {
    presser.pressHold += dt;
    if (presser.pressHold >= PRESS.holdSeconds) {
      stopPress(presser);
      return 'stolen';
    }
  } else {
    presser.pressHold = 0;
  }
  return 'pressing';
}

// Distance from a defender to the ball carrier — the press decision.
export function distanceToCarrier(defender, carrier) {
  return Math.hypot(carrier.x - defender.x, carrier.y - defender.y);
}

// The nearest defender to the carrier: the natural presser.
export function nearestDefender(defenders, carrier) {
  let best = null;
  let bestDist = Infinity;
  for (const d of defenders) {
    const dist = distanceToCarrier(d, carrier);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return { defender: best, distance: bestDist };
}
