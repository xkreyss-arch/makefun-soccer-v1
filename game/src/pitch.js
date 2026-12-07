// Pitch: the field itself. Alternating mowing stripes and marked
// areas (boxes, arcs, centre circle) break the green so the frame
// never reads as one flat green slab — the P&C lesson: a flat field
// loses the first impression.
import { GOAL, PITCH } from './config.js';

// Draw the pitch: stripes, border, halfway line, centre circle,
// penalty boxes and arcs, corner arcs, and the two goals with nets.
export function drawPitch(ctx) {
  const { x, y, width, height } = PITCH;

  // Mowing stripes: 12 alternating bands across the pitch.
  const stripes = 12;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#2fa14f' : '#279245';
    ctx.fillRect(x + (width / stripes) * i, y, width / stripes + 1, height);
  }

  // Touchline border.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, width, height);

  // Halfway line + centre circle + spot.
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + width / 2, y);
  ctx.lineTo(x + width / 2, y + height);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height / 2, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height / 2, 6, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes + six-yard boxes + arcs, both ends.
  for (const side of [0, 1]) {
    const gx = side === 0 ? x : x + width;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(side === 0 ? x : x + width - 168, y + height / 2 - 158, 168, 316);
    ctx.strokeRect(side === 0 ? x : x + width - 72, y + height / 2 - 96, 72, 192);
    ctx.beginPath();
    ctx.arc(gx + dir * 168, y + height / 2, 62, side === 0 ? -Math.PI / 3 : Math.PI * 2 / 3, side === 0 ? Math.PI / 3 : Math.PI * 4 / 3);
    ctx.stroke();
    // Penalty spot.
    ctx.beginPath();
    ctx.arc(gx + dir * 118, y + height / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    // Corner arcs.
    for (const cy of [y, y + height]) {
      ctx.beginPath();
      ctx.arc(gx, cy, 22, side === 0 ? 0 : Math.PI / 2, side === 0 ? Math.PI / 2 : Math.PI);
      ctx.stroke();
    }
  }

  drawGoal(ctx, 0);
  drawGoal(ctx, 1);
}

// One goal: white posts, crossbar, and a net drawn as a grid so the
// goal reads as a goal even at 300px.
function drawGoal(ctx, side) {
  const { x, y, width, height } = PITCH;
  const midY = y + height / 2;
  const top = midY - GOAL.mouth / 2;
  const gx = side === 0 ? x - GOAL.depth : x + width;
  const gw = GOAL.depth;

  // Net: light mesh on a dark backing, so the mouth is unmistakable.
  ctx.fillStyle = '#0d2b16';
  ctx.fillRect(gx, top, gw, GOAL.mouth);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(gx, top + (GOAL.mouth / 5) * i);
    ctx.lineTo(gx + gw, top + (GOAL.mouth / 5) * i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + (gw / 4) * i, top);
    ctx.lineTo(gx + (gw / 4) * i, top + GOAL.mouth);
    ctx.stroke();
  }

  // Posts + crossbar: thick white, so the goal reads at any size.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(gx + (side === 0 ? gw : 0), top);
  ctx.lineTo(gx + (side === 0 ? gw : 0), top + GOAL.mouth);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gx, top);
  ctx.lineTo(gx + gw, top);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gx, top + GOAL.mouth);
  ctx.lineTo(gx + gw, top + GOAL.mouth);
  ctx.stroke();
}
