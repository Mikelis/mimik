import type { ScreenshotBounds } from '@/core/guides/types';

export interface ClickPoint {
  x: number;
  y: number;
}

export function getClickCenter(bounds: ScreenshotBounds, pixelRatio: number): ClickPoint {
  return {
    x: (bounds.x + bounds.width / 2) * pixelRatio,
    y: (bounds.y + bounds.height / 2) * pixelRatio,
  };
}

export function drawClickIndicator(ctx: OffscreenCanvasRenderingContext2D, cx: number, cy: number, baseRadius = 28) {
  ctx.save();

  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius * 1.8, 0, Math.PI * 2);
  const outerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius * 1.8);
  outerGrad.addColorStop(0, 'rgba(239, 68, 68, 0.18)');
  outerGrad.addColorStop(0.6, 'rgba(239, 68, 68, 0.08)');
  outerGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = outerGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
  const midGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius);
  midGrad.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
  midGrad.addColorStop(1, 'rgba(239, 68, 68, 0.12)');
  ctx.fillStyle = midGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

export function drawClickIndicatorOnCanvas2D(ctx: CanvasRenderingContext2D, cx: number, cy: number, baseRadius = 28) {
  ctx.save();

  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius * 1.8, 0, Math.PI * 2);
  const outerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius * 1.8);
  outerGrad.addColorStop(0, 'rgba(239, 68, 68, 0.18)');
  outerGrad.addColorStop(0.6, 'rgba(239, 68, 68, 0.08)');
  outerGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = outerGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
  const midGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius);
  midGrad.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
  midGrad.addColorStop(1, 'rgba(239, 68, 68, 0.12)');
  ctx.fillStyle = midGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

export function clickIndicatorSVG(cx: number, cy: number, baseRadius = 20): string {
  const or = baseRadius * 1.8;
  return `<circle cx="${cx}" cy="${cy}" r="${or}" fill="url(#clickOuter)" />
<circle cx="${cx}" cy="${cy}" r="${baseRadius}" fill="url(#clickMid)" stroke="rgba(239,68,68,0.4)" stroke-width="1.5" />
<circle cx="${cx}" cy="${cy}" r="${baseRadius * 0.35}" fill="rgba(239,68,68,0.7)" />`;
}

export const CLICK_SVG_DEFS = `<defs>
  <radialGradient id="clickOuter">
    <stop offset="0%" stop-color="rgba(239,68,68,0.18)" />
    <stop offset="60%" stop-color="rgba(239,68,68,0.08)" />
    <stop offset="100%" stop-color="rgba(239,68,68,0)" />
  </radialGradient>
  <radialGradient id="clickMid">
    <stop offset="0%" stop-color="rgba(239,68,68,0.35)" />
    <stop offset="100%" stop-color="rgba(239,68,68,0.12)" />
  </radialGradient>
</defs>`;
