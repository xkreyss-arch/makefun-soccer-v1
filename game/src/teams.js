// Teams: two 5-a-side squads with original names, readable kits and
// home positions. Ember attack left-to-right, Azure right-to-left.
import { PITCH, PLAYER, TEAMS } from './config.js';
import { pickInt } from './rng.js';

// Formation spots (fractions of the pitch) for a 5-a-side team:
// keeper, two defenders, one midfielder, one forward.
const SPOTS = {
  keeper: [0.04, 0.5],
  def: [0.24, 0.28],
  def2: [0.24, 0.72],
  mid: [0.5, 0.5],
  fwd: [0.72, 0.5],
};

export function makeTeams(rng) {
  const players = [];
  for (const teamKey of ['ember', 'azure']) {
    const team = TEAMS[teamKey];
    const flip = teamKey === 'ember' ? 0 : 1; // Azure mirror the pitch
    const roles = [
      ['keeper', 1, true],
      ['def', 2, false],
      ['def2', 3, false],
      ['mid', 7, false],
      ['fwd', 9, false],
    ];
    for (const [role, num, isKeeper] of roles) {
      const [fx, fy] = SPOTS[role];
      const x = PITCH.x + PITCH.width * (flip ? 1 - fx : fx);
      const y = PITCH.y + PITCH.height * fy + (rng ? pickInt(rng, -14, 15) : 0);
      players.push({
        team: teamKey,
        role,
        num,
        name: team.name,
        isKeeper,
        x,
        y,
        homeX: x,
        homeY: y,
        vx: 0,
        vy: 0,
        stamina: 62 + pickInt(rng, 0, 38),
        hasBall: false,
        pressing: false,
        pressHold: 0,
        autoPress: false,
      });
    }
  }
  return players;
}

// The two kits, for the render: shirt colour, shorts, number colour.
export function kitOf(player) {
  const team = TEAMS[player.team];
  return player.isKeeper
    ? { shirt: team.keeper, shorts: '#222222', number: '#111111' }
    : { shirt: team.shirt, shorts: team.shorts, number: '#ffffff' };
}
