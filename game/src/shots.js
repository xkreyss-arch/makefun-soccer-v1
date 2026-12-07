// Shots: the four staged scenes behind ?shot=<name>&seed=1. Each one
// sets a real world state (not a mockup) — the same world the game
// plays — so the frame is what a short game really looks like, and
// the same seed always gives the same frame.
import { PITCH } from './config.js';
import { freshWorld, giveBallTo } from './world.js';

function find(world, team, role) {
  return world.players.find((p) => p.team === team && p.role === role);
}

function place(player, x, y) {
  player.x = x;
  player.y = y;
  player.homeX = x;
  player.homeY = y;
  player.vx = 0;
  player.vy = 0;
  return player;
}

// Stage one of the four shots and return the world to draw.
export function stageShot(name, seed = 1) {
  const world = freshWorld(seed);
  if (name === 'buildup') return stageBuildup(world);
  if (name === 'shot') return stageShotOnGoal(world);
  if (name === 'goal') return stageGoalFullTime(world);
  return stageCover(world);
}

// 1-cover: mid-match hero. Everything in the brief in ONE frame:
// pitch + two goals + two teams + the ball + scoreboard + clock.
function stageCover(world) {
  world.clockSeconds = 67 * 60 + 24;
  world.score = { ember: 2, azure: 1 };
  world.phase = 'buildup';
  world.message = 'Ember build again — the press is coming.';
  // Ember carry the ball through midfield; an Azure presser is
  // already on him, stamina draining, ring flashing.
  const carrier = place(find(world, 'ember', 'mid'), 660, 430);
  carrier.stamina = 78;
  giveBallTo(world, carrier);
  // The ball sits at the carrier's feet, offset so the carrier stays
  // visible beside it (a ball drawn exactly on the player hides him).
  world.ball.x = carrier.x + 30;
  world.ball.y = carrier.y + 12;
  const presser = place(find(world, 'azure', 'mid'), 606, 398);
  presser.pressing = true;
  presser.pressHold = 0.3;
  presser.stamina = 34;
  const presser2 = place(find(world, 'azure', 'def'), 760, 520);
  presser2.stamina = 88;
  place(find(world, 'ember', 'fwd'), 880, 360);
  place(find(world, 'ember', 'def'), 480, 540);
  place(find(world, 'ember', 'def2'), 500, 300);
  place(find(world, 'azure', 'fwd'), 560, 560);
  place(find(world, 'azure', 'def2'), 820, 300);
  place(find(world, 'ember', 'keeper'), 150, 426);
  place(find(world, 'azure', 'keeper'), 1130, 426);
  return world;
}

// 2-buildup: a pass travelling — the pass line is drawn, the ball is
// mid-flight between passer and receiver, stamina bars visible.
function stageBuildup(world) {
  world.clockSeconds = 34 * 60 + 10;
  world.score = { ember: 1, azure: 0 };
  world.phase = 'buildup';
  world.message = 'Pass travels — the move takes shape.';
  const passer = place(find(world, 'ember', 'def'), 430, 500);
  passer.hasBall = false;
  const receiver = place(find(world, 'ember', 'fwd'), 830, 380);
  receiver.stamina = 91;
  // The ball, halfway along the pass, with the dashed line behind it.
  const ball = world.ball;
  ball.inFlight = true;
  ball.flightKind = 'pass';
  ball.fromX = 456;
  ball.fromY = 510;
  ball.toX = 830;
  ball.toY = 380;
  ball.x = 643;
  ball.y = 445;
  ball.z = 0;
  ball.receiver = receiver;
  ball.flightT = 0.3;
  ball.flightDuration = 0.6;
  world.possession = 'ember';
  // A gassed Azure presser, pale and slow, left behind by the pass.
  const gassed = place(find(world, 'azure', 'mid'), 560, 560);
  gassed.stamina = 8;
  gassed.pressing = false;
  place(find(world, 'azure', 'def'), 700, 300);
  place(find(world, 'azure', 'def2'), 900, 540);
  place(find(world, 'azure', 'fwd'), 980, 320);
  place(find(world, 'ember', 'mid'), 600, 320);
  place(find(world, 'ember', 'def2'), 380, 320);
  place(find(world, 'ember', 'keeper'), 150, 426);
  place(find(world, 'azure', 'keeper'), 1130, 426);
  return world;
}

// 3-shot: the ball in the air, RISING toward the goal, the keeper
// diving across. The shot that rises is a criterion-3 moment.
function stageShotOnGoal(world) {
  world.clockSeconds = 78 * 60 + 41;
  world.score = { ember: 2, azure: 1 };
  world.phase = 'buildup';
  world.message = 'Shot! The ball rises toward goal.';
  const shooter = place(find(world, 'ember', 'fwd'), 880, 440);
  shooter.hasBall = false;
  shooter.stamina = 64;
  const ball = world.ball;
  ball.inFlight = true;
  ball.flightKind = 'shot';
  ball.fromX = 906;
  ball.fromY = 450;
  ball.toX = PITCH.x + PITCH.width;
  ball.toY = 420;
  ball.x = 1064;
  ball.y = 436;
  ball.z = 92;
  ball.vz = 130;
  ball.flightT = 0.5;
  ball.flightDuration = 0.7;
  ball.receiver = null;
  world.possession = 'ember';
  // The keeper dives across toward the rising ball: p.diving makes
  // render draw him stretched toward the ball, gloves first.
  const keeper = place(find(world, 'azure', 'keeper'), 1150, 470);
  keeper.diving = true;
  keeper.stamina = 82;
  place(find(world, 'azure', 'def'), 1020, 320);
  place(find(world, 'azure', 'def2'), 1000, 560);
  place(find(world, 'azure', 'mid'), 760, 500);
  place(find(world, 'ember', 'mid'), 700, 340);
  place(find(world, 'ember', 'def'), 520, 520);
  place(find(world, 'ember', 'def2'), 480, 300);
  place(find(world, 'ember', 'keeper'), 150, 426);
  place(find(world, 'azure', 'fwd'), 600, 580);
  return world;
}

// 4-goal: the ball is IN the net, the crowd is on its feet, and the
// clock has run to 90:00 — the match can end, and here it has.
// The FULL TIME banner sits at the top of the pitch, clear of the
// ball, the goals, and the scoreboard; its text differs from the
// footer line below it.
function stageGoalFullTime(world) {
  world.clockSeconds = 90 * 60;
  world.score = { ember: 3, azure: 1 };
  world.phase = 'fulltime';
  world.goalFlash = 6;
  world.lastGoalTeam = 'ember';
  world.message = 'Ember win it late — the away end is silent.';
  const scorer = place(find(world, 'ember', 'fwd'), 1120, 470);
  scorer.stamina = 41;
  // The ball, inside the right-hand net — centred 8px past the goal
  // line (1232), so with the 25px ball its right edge stops at 1265:
  // 15px clear of the frame edge, still fully read as in the net.
  const ball = world.ball;
  ball.inFlight = false;
  ball.flightKind = null;
  ball.x = PITCH.x + PITCH.width + 8;
  ball.y = 426;
  ball.z = 0;
  world.possession = 'ember';
  const keeper = place(find(world, 'azure', 'keeper'), 1160, 520);
  keeper.stamina = 55;
  place(find(world, 'azure', 'def'), 1020, 320);
  place(find(world, 'azure', 'def2'), 1000, 560);
  place(find(world, 'azure', 'mid'), 780, 500);
  place(find(world, 'ember', 'mid'), 700, 340);
  place(find(world, 'ember', 'def'), 520, 520);
  place(find(world, 'ember', 'def2'), 480, 300);
  place(find(world, 'ember', 'keeper'), 150, 426);
  place(find(world, 'azure', 'fwd'), 600, 580);
  return world;
}
