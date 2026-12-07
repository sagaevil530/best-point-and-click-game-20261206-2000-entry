// The painted scene: Mirewick Quay at dusk, drawn fresh every frame from
// canvas shapes and gradients. No image files, no network. The geometry
// lives here as LAYOUT so the hotspots module can hit-test the same spots
// the painter draws.
import { makeSeededRandom, seededRange } from './rng.js';

export const LAYOUT = {
  groundY: 586,
  horizonY: 380,
  // Hotspot rectangles, in logical canvas coordinates.
  crate: { x: 86, y: 478, w: 118, h: 108 },
  tackleBox: { x: 252, y: 540, w: 104, h: 62 },
  lanternPost: { x: 596, y: 296, w: 76, h: 290 },
  maren: { x: 948, y: 392, w: 84, h: 194 },
  lighthouseDoor: { x: 1072, y: 428, w: 86, h: 158 },
  rowboat: { x: 428, y: 404, w: 136, h: 52 },
  // Where Pip stands and walks.
  walkMinX: 60,
  walkMaxX: 1000,
  pipStartX: 640,
};

// Seeded decorations, fixed for the whole session.
const rand = makeSeededRandom(20261206);
const STARS = [];
for (let i = 0; i < 90; i++) {
  STARS.push({
    x: seededRange(rand, 0, 1280),
    y: seededRange(rand, 0, 300),
    r: seededRange(rand, 0.6, 1.9),
    twinkle: seededRange(rand, 0, Math.PI * 2),
  });
}
const FIREFLIES = [];
for (let i = 0; i < 14; i++) {
  FIREFLIES.push({
    x: seededRange(rand, 30, 320),
    y: seededRange(rand, 480, 560),
    phase: seededRange(rand, 0, Math.PI * 2),
    speed: seededRange(rand, 0.4, 1.1),
  });
}
const CLOUDS = [];
for (let i = 0; i < 5; i++) {
  CLOUDS.push({
    x: seededRange(rand, 0, 1280),
    y: seededRange(rand, 40, 180),
    w: seededRange(rand, 140, 260),
    speed: seededRange(rand, 3, 8),
  });
}
const SPARKLES = [];
for (let i = 0; i < 40; i++) {
  SPARKLES.push({
    x: seededRange(rand, 0, 1280),
    y: seededRange(rand, 386, 466),
    phase: seededRange(rand, 0, Math.PI * 2),
  });
}

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.horizonY);
  g.addColorStop(0, '#141b38');
  g.addColorStop(0.55, '#3a2b4d');
  g.addColorStop(0.85, '#8a4a3a');
  g.addColorStop(1, '#c97a44');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, LAYOUT.horizonY);
  // Stars, twinkling slowly.
  for (const s of STARS) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(t / 1600 + s.twinkle));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with a soft halo.
  const halo = ctx.createRadialGradient(1058, 108, 20, 1058, 108, 130);
  halo.addColorStop(0, 'rgba(255, 236, 190, 0.55)');
  halo.addColorStop(1, 'rgba(255, 236, 190, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(920, 0, 280, 240);
  ctx.fillStyle = '#ffedbe';
  ctx.beginPath();
  ctx.arc(1058, 108, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 182, 140, 0.7)';
  ctx.beginPath();
  ctx.arc(1046, 98, 7, 0, Math.PI * 2);
  ctx.arc(1070, 120, 5, 0, Math.PI * 2);
  ctx.arc(1052, 124, 4, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = 'rgba(58, 43, 77, 0.85)';
  for (const c of CLOUDS) {
    const cx = ((c.x + (t / 1000) * c.speed) % 1500) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, c.w / 2, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + c.w * 0.25, c.y + 8, c.w / 3, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sea(ctx, t) {
  const g = ctx.createLinearGradient(0, LAYOUT.horizonY, 0, 480);
  g.addColorStop(0, '#274b5e');
  g.addColorStop(1, '#12283a');
  ctx.fillStyle = g;
  ctx.fillRect(0, LAYOUT.horizonY, 1280, 100);
  // Moonlight path on the water.
  ctx.fillStyle = 'rgba(255, 220, 150, 0.20)';
  for (let i = 0; i < 12; i++) {
    const y = LAYOUT.horizonY + 8 + i * 7;
    const w = 26 + i * 9 + Math.sin(t / 700 + i) * 8;
    ctx.fillRect(1058 - w / 2, y, w, 3);
  }
  // Sparkles drifting on the swell.
  for (const s of SPARKLES) {
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t / 900 + s.phase));
    ctx.fillStyle = '#ffe9b0';
    ctx.fillRect(s.x, s.y + Math.sin(t / 1200 + s.phase) * 2, 3, 2);
  }
  ctx.globalAlpha = 1;
  // Distant headland, a dark silhouette on the left horizon.
  ctx.fillStyle = '#1c2a44';
  ctx.beginPath();
  ctx.moveTo(0, LAYOUT.horizonY);
  ctx.lineTo(0, 330);
  ctx.quadraticCurveTo(120, 300, 260, 352);
  ctx.quadraticCurveTo(330, 372, 380, LAYOUT.horizonY);
  ctx.closePath();
  ctx.fill();
  // A far fishing boat with one small lamp.
  ctx.fillStyle = '#0e1a2c';
  ctx.beginPath();
  ctx.moveTo(300, 372);
  ctx.lineTo(340, 372);
  ctx.lineTo(330, 380);
  ctx.lineTo(310, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffcf7a';
  ctx.beginPath();
  ctx.arc(320, 366, 3, 0, Math.PI * 2);
  ctx.fill();
}

function lighthouse(ctx, state, t) {
  // Stone tower, right of frame; the lamp room glows once the light returns.
  const g = ctx.createLinearGradient(1050, 0, 1200, 0);
  g.addColorStop(0, '#5d5a6e');
  g.addColorStop(0.5, '#7d7a90');
  g.addColorStop(1, '#4a4760');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(1062, 580);
  ctx.lineTo(1078, 190);
  ctx.lineTo(1178, 190);
  ctx.lineTo(1194, 580);
  ctx.closePath();
  ctx.fill();
  // Stone courses.
  ctx.strokeStyle = 'rgba(20, 18, 36, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 230; y < 560; y += 46) {
    ctx.beginPath();
    ctx.moveTo(1068, y);
    ctx.lineTo(1188, y);
    ctx.stroke();
  }
  // Red band near the top, the keeper's mark.
  ctx.fillStyle = '#a83c34';
  ctx.fillRect(1074, 250, 108, 26);
  // Gallery rail and lamp room.
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(1066, 176, 124, 16);
  ctx.fillStyle = state.flags.lanternLit ? '#ffd98a' : '#20263a';
  ctx.fillRect(1082, 128, 92, 50);
  ctx.strokeStyle = '#171226';
  ctx.lineWidth = 4;
  ctx.strokeRect(1082, 128, 92, 50);
  ctx.beginPath();
  ctx.moveTo(1082, 128);
  ctx.lineTo(1128, 108);
  ctx.lineTo(1174, 128);
  ctx.closePath();
  ctx.fillStyle = '#332c48';
  ctx.fill();
  if (state.flags.lanternLit) {
    // Warm lamp glow.
    const glow = ctx.createRadialGradient(1128, 152, 8, 1128, 152, 120);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.75)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1000, 30, 260, 250);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1128, 152, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door, arched, with a brass ring handle.
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath();
  ctx.moveTo(1072, 586);
  ctx.lineTo(1072, 452);
  ctx.quadraticCurveTo(1115, 424, 1158, 452);
  ctx.lineTo(1158, 586);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1146, 512, 7, 0, Math.PI * 2);
  ctx.stroke();
  // A small plaque above the door.
  ctx.fillStyle = '#c9a24a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIREWICK LIGHT', 1115, 418);
}

function quay(ctx, state, t) {
  // Wooden quay planks, the stage Pip walks on.
  const g = ctx.createLinearGradient(0, 470, 0, 720);
  g.addColorStop(0, '#6b4a2e');
  g.addColorStop(0.5, '#7d5a38');
  g.addColorStop(1, '#4a3018');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, 1280, 250);
  // Plank seams and grain.
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.55)';
  ctx.lineWidth = 2;
  for (let y = 496; y < 720; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.3)';
  ctx.lineWidth = 1;
  for (let x = 40; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x + 14, 720);
    ctx.stroke();
  }
  // Quay edge, facing the sea.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, 470, 1280, 10);
  ctx.fillStyle = 'rgba(255, 220, 150, 0.12)';
  ctx.fillRect(0, 480, 1280, 3);

  // Crate with the oil can, left side.
  const c = LAYOUT.crate;
  ctx.fillStyle = '#8a6234';
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.strokeStyle = '#5e3f1c';
  ctx.lineWidth = 4;
  ctx.strokeRect(c.x, c.y, c.w, c.h);
  ctx.beginPath();
  ctx.moveTo(c.x, c.y);
  ctx.lineTo(c.x + c.w, c.y + c.h);
  ctx.moveTo(c.x + c.w, c.y);
  ctx.lineTo(c.x, c.y + c.h);
  ctx.stroke();
  if (!state.flags.oilTaken) {
    // The oil can's brass spout pokes out of the open crate.
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    ctx.moveTo(c.x + 52, c.y - 6);
    ctx.lineTo(c.x + 78, c.y - 6);
    ctx.lineTo(c.x + 86, c.y + 12);
    ctx.lineTo(c.x + 52, c.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6d2f';
    ctx.fillRect(c.x + 44, c.y - 14, 40, 12);
  }

  // Tackle box, foreground left.
  const tb = LAYOUT.tackleBox;
  ctx.fillStyle = '#4e6b4a';
  ctx.beginPath();
  ctx.roundRect(tb.x, tb.y, tb.w, tb.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#2e4a2e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#3a5240';
  ctx.fillRect(tb.x + 8, tb.y + 8, tb.w - 16, 14);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(tb.x + tb.w / 2 - 10, tb.y + 22, 20, 8);
  if (!state.flags.flintTaken) {
    // The flint striker glints on the open lid.
    const glint = 0.5 + 0.5 * Math.sin(t / 500);
    ctx.fillStyle = `rgba(230, 230, 240, ${0.5 + glint * 0.5})`;
    ctx.beginPath();
    ctx.moveTo(tb.x + 22, tb.y - 2);
    ctx.lineTo(tb.x + 40, tb.y - 12);
    ctx.lineTo(tb.x + 48, tb.y + 2);
    ctx.closePath();
    ctx.fill();
  }

  // Rope coil and a bucket near the tackle box.
  ctx.strokeStyle = '#b99a62';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(420, 620, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(420, 620, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#5a5a68';
  ctx.beginPath();
  ctx.moveTo(392, 648);
  ctx.lineTo(448, 648);
  ctx.lineTo(440, 686);
  ctx.lineTo(400, 686);
  ctx.closePath();
  ctx.fill();

  // The quay lantern post, centre stage.
  const lp = LAYOUT.lanternPost;
  ctx.strokeStyle = '#1d1a26';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(lp.x + 38, lp.y + 290);
  ctx.lineTo(lp.x + 38, lp.y + 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lp.x + 38, lp.y + 34);
  ctx.quadraticCurveTo(lp.x + 66, lp.y + 30, lp.x + 62, lp.y + 58);
  ctx.stroke();
  // Lantern glass.
  ctx.fillStyle = state.flags.lanternLit ? '#ffd98a' : '#2c3348';
  ctx.beginPath();
  ctx.moveTo(lp.x + 48, lp.y + 58);
  ctx.lineTo(lp.x + 76, lp.y + 58);
  ctx.lineTo(lp.x + 72, lp.y + 96);
  ctx.lineTo(lp.x + 52, lp.y + 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1d1a26';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#1d1a26';
  ctx.fillRect(lp.x + 44, lp.y + 52, 36, 8);
  ctx.fillRect(lp.x + 48, lp.y + 96, 28, 6);
  if (state.flags.lanternLit) {
    // Warm pool of light on the planks, and a glow around the glass.
    const glow = ctx.createRadialGradient(lp.x + 62, lp.y + 78, 6, lp.x + 62, lp.y + 78, 190);
    glow.addColorStop(0, 'rgba(255, 206, 110, 0.55)');
    glow.addColorStop(1, 'rgba(255, 206, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lp.x - 130, lp.y - 110, 380, 380);
    ctx.fillStyle = 'rgba(255, 206, 110, 0.20)';
    ctx.beginPath();
    ctx.ellipse(lp.x + 62, lp.y + 292, 120, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // A tiny flame, flickering.
    ctx.fillStyle = '#ffedb0';
    const flick = Math.sin(t / 90) * 2;
    ctx.beginPath();
    ctx.ellipse(lp.x + 62, lp.y + 78 + flick, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rowboat, bobbing on the water at the quay steps.
  const rb = LAYOUT.rowboat;
  const bob = Math.sin(t / 900) * 3;
  ctx.fillStyle = '#7a3a2a';
  ctx.beginPath();
  ctx.moveTo(rb.x, rb.y + 18 + bob);
  ctx.quadraticCurveTo(rb.x + rb.w / 2, rb.y + 52 + bob, rb.x + rb.w, rb.y + 18 + bob);
  ctx.lineTo(rb.x + rb.w - 12, rb.y + 8 + bob);
  ctx.lineTo(rb.x + 12, rb.y + 8 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a2012';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rb.x + 18, rb.y + 14 + bob);
  ctx.lineTo(rb.x + rb.w - 18, rb.y + 14 + bob);
  ctx.stroke();
  // Mooring rope from the boat to the quay.
  ctx.strokeStyle = '#b99a62';
  ctx.beginPath();
  ctx.moveTo(rb.x + rb.w / 2, rb.y + 10 + bob);
  ctx.quadraticCurveTo(rb.x + rb.w / 2 + 40, rb.y + 40, 640, 478);
  ctx.stroke();

  // Fireflies over the grass tufts at the quay's left edge.
  for (const f of FIREFLIES) {
    const fx = f.x + Math.sin(t / 1000 * f.speed + f.phase) * 18;
    const fy = f.y + Math.cos(t / 1300 * f.speed + f.phase) * 10;
    ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t / 600 + f.phase));
    ctx.fillStyle = '#d8f7a0';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Grass tufts.
  ctx.strokeStyle = '#3f5a34';
  ctx.lineWidth = 2;
  for (let x = 24; x < 330; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 586);
    ctx.quadraticCurveTo(x + 6, 566, x + 2, 552);
    ctx.moveTo(x + 12, 586);
    ctx.quadraticCurveTo(x + 16, 570, x + 22, 556);
    ctx.stroke();
  }
}

// The lighthouse beam, sweeping only after the light returns (the win).
export function drawBeam(ctx, state, t) {
  if (state.screen !== 'won' && !state.flags.doorOpen) return;
  const angle = (t / 2400) % (Math.PI * 2);
  const ox = 1128;
  const oy = 152;
  const len = 700;
  const spread = 0.16;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(angle) * len, oy + Math.sin(angle) * len);
  g.addColorStop(0, 'rgba(255, 232, 160, 0.5)');
  g.addColorStop(1, 'rgba(255, 232, 160, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.arc(ox, oy, len, angle - spread, angle + spread);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBackdrop(ctx, state, t) {
  sky(ctx, t);
  sea(ctx, t);
  lighthouse(ctx, state, t);
  quay(ctx, state, t);
}
