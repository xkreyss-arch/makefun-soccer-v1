// Clock: the match clock in the HUD — big, bold, with an outline.
// MM:SS, running to 90:00, when the match ends.
import { MATCH_SECONDS } from './config.js';

// Format seconds as MM:SS.
export function formatClock(seconds) {
  const total = Math.floor(Math.min(MATCH_SECONDS, Math.max(0, seconds)));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

// Draw the clock at (cx, y), centred.
export function drawClock(ctx, seconds, cx, y) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 54px Arial, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#0a1428';
  const text = formatClock(seconds);
  ctx.strokeText(text, cx, y);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(text, cx, y);
  ctx.restore();
}
