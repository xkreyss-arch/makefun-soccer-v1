// Render: the whole frame — HUD (title, scoreboard, clock), stands
// with the crowd, the pitch, the players with stamina bars, the ball,
// and the footer hint. No text under 20px anywhere at 1280 wide.
import { BALL, CANVAS, FOOTER, HUD, PITCH, PLAYER, STAND_BOTTOM, STAND_TOP } from './config.js';
import { drawPitch } from './pitch.js';
import { drawCrowd, drawConfetti, makeConfetti } from './crowd.js';
import { drawScoreboard, drawScoreboardTicks } from './scoreboard.js';
import { drawClock, formatClock } from './clock.js';
import { kitOf } from './teams.js';
import { isExhausted, staminaFraction } from './stamina.js';
import { isPassing } from './passing.js';
import { isShooting } from './shooting.js';
import { ballScreen } from './ball-physics.js';

// Confetti for the full-time frame: one deterministic set, built
// once — the same pieces on every capture.
const CONFETTI = makeConfetti(1);

// Draw one frame of the world onto ctx.
export function drawFrame(ctx, world, crowd) {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  drawHud(ctx, world);
  drawStands(ctx, world, crowd);
  drawPitch(ctx);
  drawPassLine(ctx, world);
  drawPressTrailAndArrow(ctx, world);
  drawPlayers(ctx, world);
  drawBall(ctx, world);
  drawPressLabel(ctx, world);
  if (world.phase === 'fulltime') drawConfetti(ctx, CONFETTI);
  drawFooter(ctx, world);
  if (world.phase === 'fulltime') drawFullTimeBanner(ctx, world);
}

// ---- HUD: title left, scoreboard centre, clock right ----
function drawHud(ctx, world) {
  ctx.fillStyle = '#0d1b33';
  ctx.fillRect(0, 0, CANVAS.width, HUD.height);
  ctx.fillStyle = '#1b3a6b';
  ctx.fillRect(0, HUD.height - 6, CANVAS.width, 6);

  // Title + subtitle (the mechanic, in the game's own words).
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '900 44px Arial, sans-serif';
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#071022';
  ctx.strokeText('PRESSURE', 28, 36);
  ctx.fillStyle = '#ffb03a';
  ctx.fillText('PRESSURE', 28, 36);
  ctx.font = '700 20px Arial, sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeText('press to steal — stamina pays for it', 28, 74);
  ctx.fillStyle = '#dfe9ff';
  ctx.fillText('press to steal — stamina pays for it', 28, 74);

  // Scoreboard centre, clock right.
  ctx.font = '900 52px Arial, sans-serif';
  drawScoreboard(ctx, world.score, 640, 50);
  drawScoreboardTicks(ctx, 640, 50, world.score);
  drawClock(ctx, world.clockSeconds, 1150, 50);
}

// ---- Stands: crowd above and below the pitch ----
function drawStands(ctx, world, crowd) {
  ctx.fillStyle = '#274b7a';
  ctx.fillRect(0, STAND_TOP.y, CANVAS.width, STAND_TOP.height);
  ctx.fillStyle = '#1d3a5f';
  ctx.fillRect(0, STAND_BOTTOM.y, CANVAS.width, STAND_BOTTOM.height);
  const excited = world.goalFlash > 0 || world.phase === 'fulltime';
  drawCrowd(ctx, crowd, excited);
}

// ---- Pass line: the dashed line the ball travels along ----
// The ball's own lane curves when a laneCtrl is staged (the
// through-ball in shot 2) and turns amber — the risky choice the
// ball is actually on. world.passLanes holds the passer's OTHER
// options, curved and coloured, so the decision reads in one frame.
// Without a staged lane the line stays the v2 white straight one.
function drawPassLine(ctx, world) {
  const ball = world.ball;
  if (world.passLanes) {
    for (const lane of world.passLanes) {
      ctx.save();
      ctx.strokeStyle = lane.color || 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(lane.fromX, lane.fromY);
      ctx.quadraticCurveTo(lane.ctrlX, lane.ctrlY, lane.toX, lane.toY);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (!isPassing(ball) || ball.receiver == null) return;
  ctx.save();
  ctx.strokeStyle = ball.laneCtrl ? '#ffb03a' : 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(ball.fromX, ball.fromY);
  if (ball.laneCtrl) ctx.quadraticCurveTo(ball.laneCtrl.x, ball.laneCtrl.y, ball.toX, ball.toY);
  else ctx.lineTo(ball.toX, ball.toY);
  ctx.stroke();
  ctx.restore();
}

// ---- Press duel (cover only): motion trail + arrow, under the
// players so the discs cover the ends, and the PRESS! shout on top.
// The duel is staged as world.pressDuel {fromX, fromY, toX, toY}:
// presser -> gassed carrier. Nothing is drawn without it.
function drawPressTrailAndArrow(ctx, world) {
  const duel = world.pressDuel;
  if (!duel) return;
  const dx = duel.toX - duel.fromX;
  const dy = duel.toY - duel.fromY;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  ctx.save();
  // Motion trail: three fading red streaks behind the presser,
  // along the press direction — he is sprinting, not standing.
  ctx.lineCap = 'round';
  const trail = [[35, 16, 0.55], [65, 12, 0.35], [95, 8, 0.18]];
  for (const [off, w, a] of trail) {
    const cx = duel.fromX - ux * off;
    const cy = duel.fromY - uy * off;
    ctx.strokeStyle = `rgba(255,90,60,${a})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(cx - ux * 13, cy - uy * 13);
    ctx.lineTo(cx + ux * 13, cy + uy * 13);
    ctx.stroke();
  }
  // Thick arrow, presser -> carrier: dark outline, amber core, head
  // stopping just outside the carrier's disc. The shaft runs from
  // the presser's edge to the head's base.
  const tipX = duel.toX - ux * 34;
  const tipY = duel.toY - uy * 34;
  const baseX = duel.toX - ux * 58;
  const baseY = duel.toY - uy * 58;
  const startX = duel.fromX + ux * 36;
  const startY = duel.fromY + uy * 36;
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#071022';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(baseX, baseY);
  ctx.stroke();
  ctx.strokeStyle = '#ffb03a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(baseX, baseY);
  ctx.stroke();
  ctx.fillStyle = '#071022';
  ctx.beginPath();
  ctx.moveTo(tipX + ux * 5, tipY + uy * 5);
  ctx.lineTo(baseX - px * 17, baseY - py * 17);
  ctx.lineTo(baseX + px * 17, baseY + py * 17);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb03a';
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(baseX - px * 13, baseY - py * 13);
  ctx.lineTo(baseX + px * 13, baseY + py * 13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPressLabel(ctx, world) {
  if (!world.pressDuel) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 44px Arial, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#071022';
  ctx.strokeText('PRESS!', 720, 308);
  ctx.fillStyle = '#ffb03a';
  ctx.fillText('PRESS!', 720, 308);
  ctx.restore();
}

// ---- Players: kit circle, number, stamina bar, press marker ----
function drawPlayers(ctx, world) {
  for (const p of world.players) {
    const kit = kitOf(p);
    const exhausted = isExhausted(p);

    // Press marker: a dashed amber ring + arrow toward the ball, so
    // the press reads as an action, not a pose.
    if (p.pressing) {
      ctx.save();
      ctx.strokeStyle = '#ffb03a';
      ctx.lineWidth = 6;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, PLAYER.radius + 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Body: shirt circle, shorts band, number. A diving keeper is
    // drawn as a body stretched toward the ball instead — a disc
    // cannot read as a dive, an elongated shape can.
    if (p.diving) {
      const ballPos = ballScreen(world.ball);
      const ang = Math.atan2(ballPos.y - p.y, ballPos.x - p.x);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      ctx.fillStyle = exhausted ? '#8a8f98' : kit.shirt;
      ctx.beginPath();
      ctx.ellipse(0, 0, PLAYER.radius * 1.65, PLAYER.radius * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0a1428';
      ctx.stroke();
      // Gloves at the leading tip, reaching for the ball.
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(PLAYER.radius * 1.65, -10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(PLAYER.radius * 1.65, 10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = kit.number;
      ctx.font = '900 30px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.num), p.x, p.y - 2);
    } else {
      ctx.fillStyle = exhausted ? '#8a8f98' : kit.shirt;
      ctx.beginPath();
      ctx.arc(p.x, p.y, PLAYER.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0a1428';
      ctx.stroke();
      ctx.fillStyle = kit.shorts;
      ctx.fillRect(p.x - PLAYER.radius + 6, p.y + 12, PLAYER.radius * 2 - 12, 13);
      ctx.fillStyle = kit.number;
      ctx.font = '900 30px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.num), p.x, p.y - 2);
    }

    // Stamina bar above the player: green when fresh, amber when low,
    // red when gassed — readable by shape and colour, not by a label.
    // v3: lifted a little further off the disc (radius + 28) so the
    // bar never sits on the player's number.
    const w = 72;
    const h = 12;
    const bx = p.x - w / 2;
    const by = p.y - PLAYER.radius - 28;
    const frac = staminaFraction(p);
    ctx.fillStyle = '#0a1428';
    ctx.fillRect(bx - 2, by - 2, w + 4, h + 4);
    ctx.fillStyle = '#333333';
    ctx.fillRect(bx, by, w, h);
    ctx.fillStyle = frac > 0.5 ? '#37e08a' : frac > 0.2 ? '#ffb03a' : '#e8392e';
    ctx.fillRect(bx, by, Math.max(0, w * frac), h);
  }
}

// ---- Ball: big, white, with a shadow on the grass; when it rises
// on a shot it draws above its shadow, with a height arc ----
function drawBall(ctx, world) {
  const ball = world.ball;
  const pos = ballScreen(ball);
  const rising = isShooting(ball) && ball.z > 8;
  // Shadow stays on the ground — bigger and lower on a rising shot,
  // so the height reads even before the ball does.
  const shRx = BALL.radius + 6 + (rising ? Math.min(14, ball.z * 0.15) : 0);
  const shRy = 10 + (rising ? Math.min(4, ball.z * 0.04) : 0);
  const shDy = rising ? 20 : 12;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(pos.shadowX, pos.shadowY + shDy, shRx, shRy, 0, 0, Math.PI * 2);
  ctx.fill();
  // The ball itself, drawn at its height.
  const scale = 1 + Math.min(0.35, ball.z / 500);
  const r = BALL.radius * scale;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#111111';
  ctx.stroke();
  // Patches so the ball reads as a ball at speed, not a white dot.
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  for (const [dx, dy] of [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.55], [0.62, 0.55]]) {
    ctx.beginPath();
    ctx.arc(pos.x + dx * r, pos.y + dy * r, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  // Height arc on a rising shot: a thin white trail from ground to ball.
  if (rising) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(pos.shadowX, pos.shadowY);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.restore();
    // Motion streaks behind the ball, back along the flight path, so
    // the static frame reads as "rocketing up", not "ball parked
    // in front of the keeper".
    const dx = pos.x - ball.fromX;
    const dy = pos.y - ball.fromY;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    ctx.save();
    ctx.lineCap = 'round';
    const streaks = [[42, 11, 0.6], [78, 8, 0.4], [114, 5, 0.22]];
    for (const [off, w, a] of streaks) {
      const cx = pos.x - ux * off;
      const cy = pos.y - uy * off;
      ctx.strokeStyle = `rgba(255,255,255,${a})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(cx - ux * 15, cy - uy * 15);
      ctx.lineTo(cx + ux * 15, cy + uy * 15);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ---- Footer: the message line + controls, all >= 20px ----
function drawFooter(ctx, world) {
  ctx.fillStyle = '#0d1b33';
  ctx.fillRect(0, FOOTER.y, CANVAS.width, FOOTER.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(world.message, CANVAS.width / 2, FOOTER.y + 16);
  ctx.font = '700 20px Arial, sans-serif';
  ctx.fillStyle = '#9db6dd';
  ctx.fillText('Click a teammate to pass  •  Click a rival to press  •  SPACE shoots  •  R restarts', CANVAS.width / 2, FOOTER.y + 42);
}

// ---- Full-time banner: a slim strip at the TOP of the pitch, so it
// never covers the ball, the goals, or the scoreboard ----
function drawFullTimeBanner(ctx, world) {
  const bx = PITCH.x + 120;
  const by = PITCH.y + 18;
  const bw = PITCH.width - 240;
  const bh = 64;
  ctx.fillStyle = 'rgba(7,16,34,0.92)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#ffb03a';
  ctx.lineWidth = 4;
  ctx.strokeRect(bx, by, bw, bh);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 40px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`FULL TIME — ${world.score.ember} : ${world.score.azure}`, bx + bw / 2, by + bh / 2);
}
