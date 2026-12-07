// Scoreboard: the big readable board in the HUD — team names and
// score in the centre, bold with a dark outline, nothing under 20px.
import { TEAMS } from './config.js';

// "EMBER 2 — 1 AZURE", drawn big in the centre of the HUD band.
export function drawScoreboard(ctx, score, cx, y) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 52px Arial, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#0a1428';
  const text = `${TEAMS.ember.name} ${score.ember} — ${score.azure} ${TEAMS.azure.name}`;
  ctx.strokeText(text, cx, y);
  // Team colours on the names: draw the score in white, the names in
  // their kit colours, by drawing the text three times is overkill —
  // instead colour the whole line white with coloured side ticks.
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, cx, y);
  ctx.restore();
}

// Small coloured ticks flanking the scoreboard, so the two teams read
// by colour as well as by name.
export function drawScoreboardTicks(ctx, cx, y, score) {
  const textWidth = ctx.measureText(`${TEAMS.ember.name} ${score.ember} — ${score.azure} ${TEAMS.azure.name}`).width;
  ctx.fillStyle = TEAMS.ember.shirt;
  ctx.fillRect(cx - textWidth / 2 - 34, y - 14, 22, 28);
  ctx.fillStyle = TEAMS.azure.shirt;
  ctx.fillRect(cx + textWidth / 2 + 12, y - 14, 22, 28);
}
