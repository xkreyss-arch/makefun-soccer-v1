// Crowd: the stands above and below the pitch. Dots of colour in
// rows; when a goal goes in (or at full time) the crowd stands —
// taller figures, brighter colours, arms up — so the reaction is
// visible in the frame, not just claimed in the rules.
import { makeRng } from './rng.js';

// Build the crowd once, deterministically: rows of fans with a shirt
// colour, a seat, and a standing pose offset.
export function makeCrowd(seed = 1) {
  const rng = makeRng(seed + 77);
  const palette = ['#e8392e', '#1f6fe0', '#f5c518', '#ffffff', '#37e08a', '#ff8fb0', '#7fd4ff', '#ffb03a'];
  const fans = [];
  for (const stand of ['top', 'bottom']) {
    const rows = 3;
    for (let row = 0; row < rows; row += 1) {
      for (let i = 0; i < 96; i += 1) {
        fans.push({
          stand,
          row,
          x: 56 + i * 12 + (row % 2) * 6,
          colour: palette[Math.floor(rng() * palette.length)],
          wave: rng() * Math.PI * 2,
        });
      }
    }
  }
  return fans;
}

// Draw both stands. `excited` (goal flash / full time) makes the
// crowd stand: taller bodies, raised arms, brighter dots.
export function drawCrowd(ctx, fans, excited) {
  for (const fan of fans) {
    const baseY = fan.stand === 'top' ? 104 + fan.row * 15 : 704 + fan.row * 13;
    const standH = excited ? 18 : 10;
    const bob = excited ? Math.sin(fan.wave) * 2 : 0;
    ctx.fillStyle = fan.colour;
    // Body.
    ctx.beginPath();
    ctx.arc(fan.x, baseY + 6 + bob, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(fan.x - 4, baseY + 8 + bob, 8, standH - 6);
    if (excited) {
      // Raised arms — longer and higher at full time, so the
      // celebration reads as standing, not sitting.
      ctx.strokeStyle = fan.colour;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fan.x - 4, baseY + 10 + bob);
      ctx.lineTo(fan.x - 11, baseY - 1 + bob);
      ctx.moveTo(fan.x + 4, baseY + 10 + bob);
      ctx.lineTo(fan.x + 11, baseY - 1 + bob);
      ctx.stroke();
    }
  }
  // Stand backing strips so the crowd sits in a stand, not on grass.
  ctx.fillStyle = 'rgba(10,20,40,0.25)';
  ctx.fillRect(48, 100, 1184, 4);
  ctx.fillRect(48, 740, 1184, 4);
}

// Confetti for a goal at full time: deterministic pieces around the
// goal, in two clear zones — above the goal box and below it — kept
// clear of the ball (1240,426), the FULL TIME banner (y 170-234),
// the scorer (1120,470) and the keeper (1160,520).
export function makeConfetti(seed = 1) {
  const rng = makeRng(seed + 911);
  const palette = ['#ffb03a', '#f5c518', '#ffffff', '#ff8fb0', '#37e08a', '#7fd4ff', '#e8392e'];
  const zones = [
    { x0: 1060, x1: 1265, y0: 250, y1: 330 },
    { x0: 1060, x1: 1265, y0: 570, y1: 660 },
  ];
  // v4: 16 pieces per zone (32 total) — the v3 count of 22/zone pushed
  // shot 4's PNG over the 256 KiB dossier cap once the capsule
  // players added detail; 32 pieces keep the celebration while the
  // file stays under the cap.
  const pieces = [];
  for (const z of zones) {
    for (let i = 0; i < 16; i += 1) {
      pieces.push({
        x: z.x0 + rng() * (z.x1 - z.x0),
        y: z.y0 + rng() * (z.y1 - z.y0),
        w: 5 + rng() * 5,
        h: 4 + rng() * 4,
        colour: palette[Math.floor(rng() * palette.length)],
        rot: rng() * Math.PI,
      });
    }
  }
  return pieces;
}

export function drawConfetti(ctx, pieces) {
  for (const p of pieces) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.colour;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
}
