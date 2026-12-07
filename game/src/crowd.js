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
    const standH = excited ? 15 : 10;
    const bob = excited ? Math.sin(fan.wave) * 2 : 0;
    ctx.fillStyle = fan.colour;
    // Body.
    ctx.beginPath();
    ctx.arc(fan.x, baseY + 6 + bob, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(fan.x - 4, baseY + 8 + bob, 8, standH - 6);
    if (excited) {
      // Raised arms.
      ctx.strokeStyle = fan.colour;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fan.x - 4, baseY + 10 + bob);
      ctx.lineTo(fan.x - 9, baseY + 1 + bob);
      ctx.moveTo(fan.x + 4, baseY + 10 + bob);
      ctx.lineTo(fan.x + 9, baseY + 1 + bob);
      ctx.stroke();
    }
  }
  // Stand backing strips so the crowd sits in a stand, not on grass.
  ctx.fillStyle = 'rgba(10,20,40,0.25)';
  ctx.fillRect(48, 100, 1184, 4);
  ctx.fillRect(48, 740, 1184, 4);
}
