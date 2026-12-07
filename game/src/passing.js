// Passing: a pass travels. The ball flies along a visible line from
// passer to receiver — it never teleports — so the crowd (and the
// judge) can follow the move being shaped.
import { BALL, PASS, SPEED } from './config.js';

// Start a pass from the carrier to a teammate. The ball leaves the
// passer's feet and flies to where the receiver will be.
export function startPass(ball, passer, receiver) {
  const targetX = receiver.x + receiver.vx * PASS.leadSeconds;
  const targetY = receiver.y + receiver.vy * PASS.leadSeconds;
  const dx = targetX - ball.x;
  const dy = targetY - ball.y;
  const dist = Math.hypot(dx, dy);
  ball.inFlight = true;
  ball.flightKind = 'pass';
  ball.fromX = ball.x;
  ball.fromY = ball.y;
  ball.toX = targetX;
  ball.toY = targetY;
  ball.vx = (dx / dist) * SPEED.ballPass;
  ball.vy = (dy / dist) * SPEED.ballPass;
  ball.receiver = receiver;
  ball.flightT = 0;
  ball.flightDuration = dist / SPEED.ballPass;
  passer.hasBall = false;
  return ball.flightDuration;
}

// One step of a pass in flight. Returns true while still travelling.
export function stepPass(ball, dt) {
  if (!ball.inFlight || ball.flightKind !== 'pass') return false;
  ball.flightT += dt;
  const t = Math.min(1, ball.flightT / ball.flightDuration);
  ball.x = ball.fromX + (ball.toX - ball.fromX) * t;
  ball.y = ball.fromY + (ball.toY - ball.fromY) * t;
  if (t >= 1) {
    ball.inFlight = false;
    ball.receiver.hasBall = true;
    ball.receiver.x = ball.toX;
    ball.receiver.y = ball.toY;
    ball.receiver = null;
    return false;
  }
  return true;
}

// Pick the best receiver: the teammate furthest upfield who is not
// marked tight. Simple, deterministic, and visible in the frame.
export function bestReceiver(carrier, teammates, opponents) {
  let best = null;
  let bestScore = -Infinity;
  for (const mate of teammates) {
    if (mate === carrier || mate.isKeeper) continue;
    let nearestOpponent = Infinity;
    for (const opp of opponents) {
      nearestOpponent = Math.min(nearestOpponent, Math.hypot(opp.x - mate.x, opp.y - mate.y));
    }
    const upfield = carrier.team === 'ember' ? mate.x - carrier.x : carrier.x - mate.x;
    const score = upfield * 0.6 + nearestOpponent * 0.8;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

// Is the ball currently travelling on a pass? (The render draws the
// pass line only while this is true.)
export function isPassing(ball) {
  return ball.inFlight && ball.flightKind === 'pass';
}
