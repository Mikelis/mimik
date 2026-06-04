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

export function drawClickIndicator(ctx: OffscreenCanvasRenderingContext2D, cx: number, cy: number, baseRadius = 56) {
  const r = Math.min(baseRadius, 60);
  ctx.save();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.8, 0, Math.PI * 2);
  const outerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.8);
  outerGrad.addColorStop(0, 'rgba(168, 202, 1, 0.28)');
  outerGrad.addColorStop(0.6, 'rgba(168, 202, 1, 0.12)');
  outerGrad.addColorStop(1, 'rgba(168, 202, 1, 0)');
  ctx.fillStyle = outerGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const midGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  midGrad.addColorStop(0, 'rgba(0, 121, 67, 0.55)');
  midGrad.addColorStop(1, 'rgba(0, 121, 67, 0.2)');
  ctx.fillStyle = midGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 121, 67, 0.9)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(168, 202, 1, 0.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

export function drawClickIndicatorOnCanvas2D(ctx: CanvasRenderingContext2D, cx: number, cy: number, baseRadius = 56) {
  const r = Math.min(baseRadius, 60);
  ctx.save();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.8, 0, Math.PI * 2);
  const outerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.8);
  outerGrad.addColorStop(0, 'rgba(168, 202, 1, 0.28)');
  outerGrad.addColorStop(0.6, 'rgba(168, 202, 1, 0.12)');
  outerGrad.addColorStop(1, 'rgba(168, 202, 1, 0)');
  ctx.fillStyle = outerGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const midGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  midGrad.addColorStop(0, 'rgba(0, 121, 67, 0.55)');
  midGrad.addColorStop(1, 'rgba(0, 121, 67, 0.2)');
  ctx.fillStyle = midGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 121, 67, 0.9)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(168, 202, 1, 0.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

export function clickIndicatorSVG(cx: number, cy: number, baseRadius = 40): string {
  const r = Math.min(baseRadius, 60);
  const or = r * 1.8;
  return `<circle cx="${cx}" cy="${cy}" r="${or}" fill="url(#clickOuter)" />
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#clickMid)" stroke="rgba(168,202,1,0.8)" stroke-width="2" />
<circle cx="${cx}" cy="${cy}" r="${r * 0.35}" fill="rgba(0,121,67,0.9)" />`;
}

export const CLICK_SVG_DEFS = `<defs>
  <radialGradient id="clickOuter">
    <stop offset="0%" stop-color="rgba(168,202,1,0.28)" />
    <stop offset="60%" stop-color="rgba(168,202,1,0.12)" />
    <stop offset="100%" stop-color="rgba(168,202,1,0)" />
  </radialGradient>
  <radialGradient id="clickMid">
    <stop offset="0%" stop-color="rgba(0,121,67,0.55)" />
    <stop offset="100%" stop-color="rgba(0,121,67,0.2)" />
  </radialGradient>
</defs>`;
