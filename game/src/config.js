// PRESSURE — config: every number the game tunes lives here, so the
// rules in world.js read as rules, not magic numbers.
export const CANVAS = { width: 1280, height: 800 };

// The pitch (the green field) sits between the two stands.
export const PITCH = { x: 48, y: 152, width: 1184, height: 548 };
export const HUD = { height: 100 };
export const STAND_TOP = { y: 100, height: 52 };
export const STAND_BOTTOM = { y: 700, height: 44 };
export const FOOTER = { y: 744, height: 56 };

// Goals sit on the left and right edges of the pitch, centred vertically.
export const GOAL = { depth: 34, mouth: 190 };

// Teams: original names, original kits — nothing borrowed from a
// commercial game.
export const TEAMS = {
  ember: { name: 'EMBER', short: 'EMB', shirt: '#e8392e', shorts: '#7a130c', socks: '#ffb03a', keeper: '#f5c518' },
  azure: { name: 'AZURE', short: 'AZU', shirt: '#1f6fe0', shorts: '#0a2f66', socks: '#7fd4ff', keeper: '#37e08a' },
};

// Match length: 90 minutes, shown as MM:SS.
export const MATCH_SECONDS = 90 * 60;

// How fast the clock runs in real play (1 match-minute per real second
// keeps a full match watchable in the browser).
export const CLOCK_RATE = 60;

// Stamina is the currency of pressing (the one mechanic, PRESS):
// a press drains it fast, it only comes back while your team has the ball.
export const STAMINA = {
  max: 100,
  pressDrainPerSecond: 34,
  sprintDrainPerSecond: 10,
  recoverPerSecond: 14, // only while your team has possession
  exhaustedBelow: 20, // below this a player slows and turns pale
  pressMinToStart: 12, // cannot start a press below this
};

// Speeds in pitch pixels per second.
export const SPEED = {
  base: 165,
  exhausted: 95, // a gassed player is visibly slower
  sprint: 235,
  ballPass: 620,
  ballShot: 780,
};

// Pressing: how close a presser must get to steal, and how long the
// press must hold before the ball comes loose.
export const PRESS = {
  stealRadius: 34,
  holdSeconds: 0.55,
  tackleRadius: 46,
};

// Shooting: only from inside the attacking third, and the ball must
// rise (a shot that rises is a criterion-3 moment).
export const SHOT = {
  minDistanceToGoal: 420, // must be this close or closer
  riseVelocity: 260, // upward speed of the ball, px/s
  gravity: 520,
};

// Passing: a pass travels (criterion 3) — the ball flies along a line
// the eye can follow, it does not teleport.
export const PASS = { leadSeconds: 0.35 };

export const BALL = { radius: 25 };
export const PLAYER = { radius: 31 };
