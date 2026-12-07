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
  drawPressTrail(ctx, world);
  drawPlayers(ctx, world);
  drawBall(ctx, world);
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

  // Title only, centred in the HUD band (v5: the instructional
  // subtitle "press to steal — stamina pays for it" is REMOVED from
  // every shot — the mechanic must read from the action, not text).
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '900 44px Arial, sans-serif';
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#071022';
  ctx.strokeText('PRESSURE', 28, 50);
  ctx.fillStyle = '#ffb03a';
  ctx.fillText('PRESSURE', 28, 50);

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
// v4: the two lanes differ DRASTICALLY with no legend — the safe
// lane is thick solid white with a big arrowhead, the risky lane
// the ball is on is thin dashed amber.
function drawPassLine(ctx, world) {
  const ball = world.ball;
  if (world.passLanes) {
    for (const lane of world.passLanes) {
      ctx.save();
      ctx.strokeStyle = lane.color || 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lane.fromX, lane.fromY);
      ctx.quadraticCurveTo(lane.ctrlX, lane.ctrlY, lane.toX, lane.toY);
      ctx.stroke();
      // Big arrowhead at t=0.85 along the curve — it stops short of
      // the receiver, so the player's capsule never covers it.
      const t = 0.85;
      const mt = 1 - t;
      const ax = mt * mt * lane.fromX + 2 * mt * t * lane.ctrlX + t * t * lane.toX;
      const ay = mt * mt * lane.fromY + 2 * mt * t * lane.ctrlY + t * t * lane.toY;
      let tx = 2 * mt * (lane.ctrlX - lane.fromX) + 2 * t * (lane.toX - lane.ctrlX);
      let ty = 2 * mt * (lane.ctrlY - lane.fromY) + 2 * t * (lane.toY - lane.ctrlY);
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      const px = -ty;
      const py = tx;
      ctx.fillStyle = '#071022';
      ctx.beginPath();
      ctx.moveTo(ax + tx * 6, ay + ty * 6);
      ctx.lineTo(ax - tx * 24 - px * 17, ay - ty * 24 - py * 17);
      ctx.lineTo(ax - tx * 24 + px * 17, ay - ty * 24 + py * 17);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - tx * 22 - px * 13, ay - ty * 22 - py * 13);
      ctx.lineTo(ax - tx * 22 + px * 13, ay - ty * 22 + py * 13);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  if (!isPassing(ball) || ball.receiver == null) return;
  ctx.save();
  if (ball.laneCtrl) {
    // The RISKY lane: thin amber dashes, no arrowhead — the opposite
    // of the safe lane in width, contour, and colour alike.
    ctx.strokeStyle = '#ffb03a';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 10]);
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
  }
  ctx.beginPath();
  ctx.moveTo(ball.fromX, ball.fromY);
  if (ball.laneCtrl) ctx.quadraticCurveTo(ball.laneCtrl.x, ball.laneCtrl.y, ball.toX, ball.toY);
  else ctx.lineTo(ball.toX, ball.toY);
  ctx.stroke();
  ctx.restore();
}

// ---- Press duel (cover only): motion trail behind the presser,
// under the players so the capsules cover the ends. v4: longer,
// thicker, higher-contrast than v3 (the v3 trail died at 300px),
// and NO arrow, NO label — the lunge itself is the drama, not
// text. The duel is staged as world.pressDuel {fromX, fromY,
// toX, toY}: presser -> gassed carrier. Nothing is drawn without it.
function drawPressTrail(ctx, world) {
  const duel = world.pressDuel;
  if (!duel) return;
  const dx = duel.toX - duel.fromX;
  const dy = duel.toY - duel.fromY;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  ctx.save();
  // Motion trail: three fading red streaks behind the presser,
  // along the press direction — he is sprinting, not standing.
  ctx.lineCap = 'round';
  const trail = [[40, 22, 0.7], [80, 16, 0.45], [120, 10, 0.25]];
  for (const [off, w, a] of trail) {
    const cx = duel.fromX - ux * off;
    const cy = duel.fromY - uy * off;
    ctx.strokeStyle = `rgba(255,90,60,${a})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(cx - ux * 18, cy - uy * 18);
    ctx.lineTo(cx + ux * 18, cy + uy * 18);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- Players: directional capsule silhouettes, not flat discs ----
// Top-down capsule: the kit body stretched along the facing
// direction (toward the ball — the thing every player watches),
// a head circle poking past the leading tip, two short trailing
// legs, and the number upright in the middle so it stays legible
// at any rotation. A pressing player LUNGES (longer capsule); a
// gassed player SLUMPS (shorter, darker, smaller head). The diving
// keeper keeps his stretched dive from v2.
function headingOf(p, world) {
  const pos = ballScreen(world.ball);
  const dx = pos.x - p.x;
  const dy = pos.y - p.y;
  if (Math.hypot(dx, dy) > 4) return Math.atan2(dy, dx);
  return p.team === 'ember' ? 0 : Math.PI;
}

function drawPlayers(ctx, world) {
  for (const p of world.players) {
    const kit = kitOf(p);
    const exhausted = isExhausted(p);

    // Press marker: a dashed amber ring, wide enough to enclose the
    // lunging capsule, so the ring reads as a ring, not a cut.
    // v5: lineWidth 6 -> 9 so the duel still reads at 300px.
    if (p.pressing) {
      ctx.save();
      ctx.strokeStyle = '#ffb03a';
      ctx.lineWidth = 9;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, PLAYER.radius + 31, 0, Math.PI * 2);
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
      const ang = headingOf(p, world);
      const rx = exhausted
        ? PLAYER.radius * 1.15
        : p.pressing ? PLAYER.radius * 1.75 : PLAYER.radius * 1.5;
      const ry = exhausted ? PLAYER.radius * 0.7 : PLAYER.radius * 0.78;
      // v5: heads bigger + higher-contrast (12 -> 15, gassed 9 -> 12,
      // outline 3 -> 4) so players and the duel read at 300px.
      const headR = exhausted ? 12 : 15;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      // Capsule body: shirt colour, dark outline.
      ctx.fillStyle = exhausted ? '#6f737a' : kit.shirt;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0a1428';
      ctx.stroke();
      // Shorts band across the rear third, clipped to the body.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = exhausted ? '#4a4d52' : kit.shorts;
      ctx.fillRect(-rx * 0.62, -ry, rx * 0.3, ry * 2);
      ctx.restore();
      // Trailing legs: two short dark strokes at the rear.
      ctx.strokeStyle = '#0a1428';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-rx * 0.68, -ry * 0.55);
      ctx.lineTo(-rx * 1.04, -ry * 0.8);
      ctx.moveTo(-rx * 0.68, ry * 0.55);
      ctx.lineTo(-rx * 1.04, ry * 0.8);
      ctx.stroke();
      // Head at the leading tip, poking past the body.
      ctx.fillStyle = exhausted ? '#a08b74' : '#eec39a';
      ctx.beginPath();
      ctx.arc(rx * 0.92, 0, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0a1428';
      ctx.stroke();
      ctx.restore();
      // Number upright at the centre — never rotated, so it stays
      // legible even when the body points anywhere.
      ctx.fillStyle = kit.number;
      ctx.font = '900 30px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.num), p.x, p.y - 2);
    }

    // Stamina bar: above the player, UNLESS another player's body
    // would sit under it — then below instead (v3 regression: the
    // shot-4 keeper's bar cut across scorer 9's capsule). Green
    // when fresh, amber when low, red when gassed — readable by
    // shape and colour, not by a label. v3: lifted a little further
    // off the disc (radius + 28) so the bar never sits on the
    // player's number.
    const w = 72;
    const h = 12;
    const bx = p.x - w / 2;
    const byAbove = p.y - PLAYER.radius - 28;
    let by = byAbove;
    for (const q of world.players) {
      if (q === p) continue;
      if (q.x > bx - PLAYER.radius && q.x < bx + w + PLAYER.radius
        && q.y > byAbove - PLAYER.radius && q.y < byAbove + h + PLAYER.radius) {
        by = p.y + PLAYER.radius + 16;
        break;
      }
    }
    const frac = staminaFraction(p);
    if (exhausted) {
      // A gassed player reads by shape AND colour: an EMPTY red bar
      // — dark track, thick red border, only a sliver of red fill —
      // against the presser's full green bar.
      ctx.fillStyle = '#e8392e';
      ctx.fillRect(bx - 4, by - 4, w + 8, h + 8);
      ctx.fillStyle = '#1a0505';
      ctx.fillRect(bx, by, w, h);
      ctx.fillStyle = '#e8392e';
      ctx.fillRect(bx, by, Math.max(2, w * frac), h);
    } else {
      ctx.fillStyle = '#0a1428';
      ctx.fillRect(bx - 2, by - 2, w + 4, h + 4);
      ctx.fillStyle = '#333333';
      ctx.fillRect(bx, by, w, h);
      ctx.fillStyle = frac > 0.5 ? '#37e08a' : frac > 0.2 ? '#ffb03a' : '#e8392e';
      ctx.fillRect(bx, by, Math.max(0, w * frac), h);
    }

    // v5: the ONE minimal integrated text anchor. Any gassed player
    // (stamina < 20) gets a small "GASSED" tag tucked directly under
    // his stamina bar, in the gap between bar and capsule — one word,
    // 20px bold with a dark outline, like a status effect, never a
    // poster label. On the cover it sits on the slumped carrier with
    // the empty red bar, so "slumped" reads as "out of stamina",
    // not injured or bugged. No other tag exists.
    if (exhausted) {
      ctx.save();
      ctx.font = '900 20px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#071022';
      ctx.strokeText('GASSED', p.x, by + h + 13);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('GASSED', p.x, by + h + 13);
      ctx.restore();
    }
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
