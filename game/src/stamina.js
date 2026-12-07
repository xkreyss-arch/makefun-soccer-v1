// Stamina: the currency of pressing. A press drains it, a sprint
// drains it slower, and it ONLY comes back while your team has the
// ball — pressing at the wrong time leaves a hole behind you.
import { STAMINA } from './config.js';

// Drain stamina for one second of pressing. Returns the new level.
export function drainForPress(player, dt) {
  player.stamina = Math.max(0, player.stamina - STAMINA.pressDrainPerSecond * dt);
  return player.stamina;
}

// Drain stamina for one second of sprinting.
export function drainForSprint(player, dt) {
  player.stamina = Math.max(0, player.stamina - STAMINA.sprintDrainPerSecond * dt);
  return player.stamina;
}

// Recover stamina — only called when the player's team has possession.
// Calling this while the other team has the ball is a rules bug.
export function recover(player, dt, hasPossession) {
  if (!hasPossession) return player.stamina;
  player.stamina = Math.min(STAMINA.max, player.stamina + STAMINA.recoverPerSecond * dt);
  return player.stamina;
}

// A gassed player is slower and paler — visible in the frame, not
// just a number.
export function isExhausted(player) {
  return player.stamina < STAMINA.exhaustedBelow;
}

// Can this player start a press right now?
export function canPress(player) {
  return player.stamina >= STAMINA.pressMinToStart;
}

// Stamina as a 0..1 fraction, for the bar drawn over each player.
export function staminaFraction(player) {
  return Math.max(0, Math.min(1, player.stamina / STAMINA.max));
}
