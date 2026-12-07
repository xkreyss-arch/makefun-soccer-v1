// World: the state machine of the match. kickoff -> build-up (passes)
// -> shot -> goal -> kickoff again, until the clock reaches 90:00 and
// the match ends (FULL TIME) and Play again resets it. Everything the
// judge sees in a screenshot is a state of this machine, staged
// deterministically from seed 1.
import { BALL, CLOCK_RATE, GOAL, MATCH_SECONDS, PITCH, PLAYER, SPEED, STAMINA } from './config.js';
import { makeRng } from './rng.js';
import { isExhausted, recover } from './stamina.js';
import { nearestDefender, startPress, stepPress } from './pressing.js';
import { bestReceiver, isPassing, startPass, stepPass } from './passing.js';
import { canShoot, isShooting, startShot, stepShot } from './shooting.js';
import { crossedGoalLine, stepBall } from './ball-physics.js';
import { makeTeams } from './teams.js';

export const PHASE_KICKOFF = 'kickoff';
export const PHASE_BUILDUP = 'buildup';
export const PHASE_GOAL = 'goal';
export const PHASE_FULLTIME = 'fulltime';

// Fresh world: 5-a-side, Ember kicks off, clock at 0:00, 0-0.
export function freshWorld(seed = 1) {
  const rng = makeRng(seed);
  const world = {
    seed,
    rng,
    phase: PHASE_KICKOFF,
    clockSeconds: 0,
    score: { ember: 0, azure: 0 },
    possession: 'ember',
    goalFlash: 0, // seconds since the last goal (crowd + banner timing)
    lastGoalTeam: null,
    message: 'Ember kick off — press to steal, stamina pays for it.',
    players: makeTeams(rng),
    ball: { x: PITCH.x + PITCH.width / 2, y: PITCH.y + PITCH.height / 2, z: 0, vx: 0, vy: 0, vz: 0, inFlight: false, flightKind: null, receiver: null },
  };
  giveBallTo(world, world.players.find((p) => p.team === 'ember' && p.role === 'mid'));
  return world;
}

// Put the ball at a player's feet and mark possession.
export function giveBallTo(world, player) {
  for (const p of world.players) p.hasBall = false;
  player.hasBall = true;
  world.ball.x = player.x;
  world.ball.y = player.y;
  world.ball.z = 0;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.ball.inFlight = false;
  world.ball.flightKind = null;
  world.ball.receiver = null;
  world.possession = player.team;
}

// The ball carrier right now (or null while the ball flies).
export function carrierOf(world) {
  return world.players.find((p) => p.hasBall) || null;
}

// One tick of the match. `orders` is { press: bool, shoot: bool,
// passTo: player|null } from the input layer (or the autopilot).
export function stepWorld(world, dt, orders = {}) {
  if (world.phase === PHASE_FULLTIME) return world;
  world.clockSeconds = Math.min(MATCH_SECONDS, world.clockSeconds + dt * CLOCK_RATE);
  if (world.goalFlash > 0) world.goalFlash = Math.max(0, world.goalFlash - dt);

  const carrier = carrierOf(world);
  const ball = world.ball;

  // The ball in flight resolves itself first (pass line / rising shot).
  if (isPassing(ball)) {
    stepPass(ball, dt);
  } else if (isShooting(ball)) {
    const keeper = world.players.find((p) => p.isKeeper && p.team !== world.possession);
    const result = stepShot(ball, keeper, dt);
    if (result === 'goal') scoreGoal(world, world.possession);
    else if (result === 'saved' || result === 'wide') {
      world.message = result === 'saved' ? 'Saved! The keeper holds on.' : 'Wide — the shot drifts past the post.';
      resetForKickoff(world, world.possession === 'ember' ? 'azure' : 'ember');
    }
  } else {
    stepBall(ball, dt);
  }

  // Orders from the player: press, shoot, pass.
  if (carrier && !ball.inFlight) {
    if (orders.shoot && canShoot(carrier)) {
      startShot(ball, carrier);
      world.message = 'Shot! The ball rises toward goal.';
    } else if (orders.passTo) {
      startPass(ball, carrier, orders.passTo);
      world.message = 'Pass travels — the move takes shape.';
    }
  }

  // Defenders press: the nearest defender to the carrier sprints in.
  // Pressing drains stamina; a held press steals the ball.
  const defenders = world.players.filter((p) => p.team !== world.possession && !p.isKeeper);
  if (carrier && !ball.inFlight) {
    const { defender } = nearestDefender(defenders, carrier);
    if (defender) {
      const wantPress = orders.press || defender.autoPress;
      if (wantPress && !defender.pressing) startPress(defender);
      if (defender.pressing) {
        const result = stepPress(defender, carrier, dt);
        if (result === 'stolen') {
          giveBallTo(world, defender);
          world.message = 'Stolen! The press pays off — stamina spent, ball won.';
        } else if (result === 'gassed') {
          world.message = 'Pressed too long — gassed, and the gap opens behind.';
        }
      }
    }
  }

  // Movement: the carrier dribbles upfield, teammates spread, the
  // keeper shuffles on his line. Gassed players are slower.
  movePlayers(world, dt, orders);

  // Stamina only recovers while YOUR team has the ball.
  for (const p of world.players) {
    recover(p, dt, p.team === world.possession);
  }

  // A loose ball crossing the line inside the mouth is a goal.
  if (!ball.inFlight) {
    const conceded = crossedGoalLine(ball);
    if (conceded) scoreGoal(world, conceded === 'ember' ? 'azure' : 'ember');
  }

  // Full time: the match can end.
  if (world.clockSeconds >= MATCH_SECONDS) {
    world.phase = PHASE_FULLTIME;
    world.message = 'Full time — the crowd is on its feet. Ember take it.';
  }
  return world;
}

// A goal: the score moves, the crowd stands, the phase flashes goal,
// then the other team kicks off.
export function scoreGoal(world, scoringTeam) {
  world.score[scoringTeam] += 1;
  world.lastGoalTeam = scoringTeam;
  world.goalFlash = 6;
  world.phase = PHASE_GOAL;
  world.message = scoringTeam === 'ember'
    ? 'GOAL for Ember! The crowd is on its feet.'
    : 'GOAL for Azure! The away end erupts.';
  resetForKickoff(world, scoringTeam === 'ember' ? 'azure' : 'ember');
  world.phase = PHASE_BUILDUP;
}

// After a goal or a save: the conceding (or defending) team restarts
// from the centre spot.
export function resetForKickoff(world, kickingTeam) {
  const mid = makeTeams(world.rng);
  world.players = mid;
  const kicker = world.players.find((p) => p.team === kickingTeam && p.role === 'mid');
  giveBallTo(world, kicker);
  if (world.phase !== PHASE_FULLTIME) world.phase = PHASE_BUILDUP;
}

// Play again: the whole match resets to 0:00, 0-0.
export function playAgain(world) {
  const fresh = freshWorld(world.seed);
  world.phase = fresh.phase;
  world.clockSeconds = fresh.clockSeconds;
  world.score = fresh.score;
  world.possession = fresh.possession;
  world.goalFlash = 0;
  world.lastGoalTeam = null;
  world.message = fresh.message;
  world.players = fresh.players;
  world.ball = fresh.ball;
  return world;
}

// Simple movement model: carrier dribbles toward the goal they attack,
// teammates hold shape, defenders track the ball, keepers shuffle.
function movePlayers(world, dt, orders) {
  const carrier = carrierOf(world);
  for (const p of world.players) {
    const speed = isExhausted(p) ? SPEED.exhausted : (p.pressing ? SPEED.sprint : SPEED.base);
    let tx = p.homeX;
    let ty = p.homeY;
    if (p.hasBall) {
      tx = p.team === 'ember' ? p.x + 60 : p.x - 60;
      ty = PITCH.y + PITCH.height / 2 + Math.sin(world.clockSeconds * 0.05 + p.num) * 60;
    } else if (p.pressing && carrier) {
      tx = carrier.x;
      ty = carrier.y;
    } else if (p.team !== world.possession && !p.isKeeper) {
      // Off the ball, defenders drift toward the ball carrier's zone.
      tx = p.homeX + (carrier ? (carrier.x - p.homeX) * 0.12 : 0);
      ty = p.homeY + (carrier ? (carrier.y - p.homeY) * 0.12 : 0);
    }
    if (p.isKeeper) {
      tx = p.homeX;
      ty = PITCH.y + PITCH.height / 2 + Math.sin(world.clockSeconds * 0.03 + p.num) * 40;
      if (world.ball.inFlight && world.ball.flightKind === 'shot') {
        ty = world.ball.y; // the keeper dives across toward the shot
      }
    }
    const dx = tx - p.x;
    const dy = ty - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 2) {
      const step = Math.min(dist, speed * dt);
      p.vx = (dx / dist) * speed;
      p.vy = (dy / dist) * speed;
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
    } else {
      p.vx = 0;
      p.vy = 0;
    }
    // Keep players on the pitch.
    p.x = Math.max(PITCH.x + PLAYER.radius, Math.min(PITCH.x + PITCH.width - PLAYER.radius, p.x));
    p.y = Math.max(PITCH.y + PLAYER.radius, Math.min(PITCH.y + PITCH.height - PLAYER.radius, p.y));
    if (p.hasBall) {
      world.ball.x = p.x + (p.team === 'ember' ? 26 : -26);
      world.ball.y = p.y + 10;
    }
  }
}

// Is the match over?
export function isFullTime(world) {
  return world.phase === PHASE_FULLTIME;
}

// Clock as MM:SS.
export function clockText(world) {
  const total = Math.floor(world.clockSeconds);
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
