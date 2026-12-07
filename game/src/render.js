// Render: the whole frame — HUD (title, scoreboard, clock), stands
// with the crowd, the pitch, the players with stamina bars, the ball,
// and the footer hint. No text under 20px anywhere at 1280 wide.
import { BALL, CANVAS, FOOTER, HUD, PITCH, PLAYER, STAND_BOTTOM, STAND_TOP } from './config.js';
import { drawPitch } from './pitch.js';
import { drawCrowd } from './crowd.js';
import { drawScoreboard, drawScoreboardTicks } from './scoreboard.js';
import { drawClock, formatClock } from './clock.js';
import { kitOf } from './teams.js';
import { isExhausted, staminaFraction } from './stamina.js';
import { isPassing } from './passing.js';
import { isShooting } from './shooting.js';
import { ballScreen } from './ball-physics.js';

// Draw one frame of the world onto ctx.
export function drawFrame(ctx, world, crowd) {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  drawHud(ctx, world);
  drawStands(ctx, world, crowd);
  drawPitch(ctx);
  drawPassLine(ctx, world);
  drawPlayers(ctx, world);
  drawBall(ctx, world);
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
function drawPassLine(ctx, world) {
  const ball = world.ball;
  if (!isPassing(ball) || ball.receiver == null) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(ball.fromX, ball.fromY);
  ctx.lineTo(ball.toX, ball.toY);
  ctx.stroke();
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
    const w = 72;
    const h = 12;
    const bx = p.x - w / 2;
    const by = p.y - PLAYER.radius - 20;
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
  // Shadow stays on the ground.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(pos.shadowX, pos.shadowY + 12, BALL.radius + 6, 10, 0, 0, Math.PI * 2);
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
  if (isShooting(ball) && ball.z > 8) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(pos.shadowX, pos.shadowY);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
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
