// Ball physics: the ball on the ground, rolling with friction, kept
// inside the pitch; in the air (a shot) it also has height z.
import { BALL, GOAL, PITCH } from './config.js';

// Roll the ball one step while it is free (not in flight, not at a
// player's feet). Friction slows it; the pitch walls stop it.
export function stepBall(ball, dt) {
  if (ball.inFlight) return;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= Math.pow(0.35, dt);
  ball.vy *= Math.pow(0.35, dt);
  if (Math.hypot(ball.vx, ball.vy) < 4) {
    ball.vx = 0;
    ball.vy = 0;
  }
  const left = PITCH.x + BALL.radius;
  const right = PITCH.x + PITCH.width - BALL.radius;
  const top = PITCH.y + BALL.radius;
  const bottom = PITCH.y + PITCH.height - BALL.radius;
  if (ball.x < left) { ball.x = left; ball.vx = Math.abs(ball.vx) * 0.4; }
  if (ball.x > right) { ball.x = right; ball.vx = -Math.abs(ball.vx) * 0.4; }
  if (ball.y < top) { ball.y = top; ball.vy = Math.abs(ball.vy) * 0.4; }
  if (ball.y > bottom) { ball.y = bottom; ball.vy = -Math.abs(ball.vy) * 0.4; }
}

// Has the ball crossed a goal line inside the mouth? Returns the team
// that CONCEDED ('ember' when the ball enters Ember's goal, etc.),
// or null.
export function crossedGoalLine(ball) {
  const midY = PITCH.y + PITCH.height / 2;
  const goalTop = midY - GOAL.mouth / 2;
  const goalBottom = midY + GOAL.mouth / 2;
  if (ball.y < goalTop || ball.y > goalBottom) return null;
  if (ball.x <= PITCH.x) return 'ember';
  if (ball.x >= PITCH.x + PITCH.width) return 'azure';
  return null;
}

// Where the ball sits on the ground, for its shadow: when the ball is
// high (z > 0) the shadow stays on the pitch and the ball draws above it.
export function ballScreen(ball) {
  return { x: ball.x, y: ball.y - ball.z, shadowX: ball.x, shadowY: ball.y, z: ball.z };
}
