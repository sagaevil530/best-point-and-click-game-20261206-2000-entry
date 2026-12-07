// Rendering the interface over the painted scene: the title bar, the verb
// buttons, the dialogue box, and the title / pause / win / lost screens.
// The scene itself lives in scene.js, the characters in characters.js.
import { VERBS } from './state.js';
import { drawInventoryStrip, STRIP } from './inventory.js';
import { ITEMS } from './state.js';

export const VERB_BUTTONS = [
  { verb: 'walk', label: 'Walk', key: '1', x: 0, y: 0, w: 76, h: 34 },
  { verb: 'look', label: 'Look', key: '2', x: 0, y: 0, w: 76, h: 34 },
  { verb: 'take', label: 'Take', key: '3', x: 0, y: 0, w: 76, h: 34 },
  { verb: 'use', label: 'Use', key: '4', x: 0, y: 0, w: 76, h: 34 },
  { verb: 'talk', label: 'Talk', key: '5', x: 0, y: 0, w: 76, h: 34 },
];
const VERB_BAR = { x: 1280 - 16 - 5 * 76 - 4 * 8, y: 648, w: 5 * 76 + 4 * 8, h: 56 };
VERB_BUTTONS.forEach((b, i) => {
  b.x = VERB_BAR.x + i * (76 + 8);
  b.y = VERB_BAR.y + 4;
});

export function verbButtonAt(x, y) {
  for (const b of VERB_BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

export function verbName(verb) {
  if (verb === 'walk') return 'Walk';
  if (verb === 'look') return 'Look';
  if (verb === 'take') return 'Take';
  if (verb === 'use') return 'Use';
  if (verb === 'talk') return 'Talk';
  return verb;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawTitleBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(14, 12, 28, 0.72)';
  ctx.fillRect(0, 0, 1280, 40);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Lanternlight at Mirewick Quay', 16, 21);
  ctx.fillStyle = '#c9b48a';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(state.objective, 330, 21);
  ctx.textAlign = 'right';
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = state.musicOn ? '#ffe9b0' : '#8a7a5e';
  ctx.fillText(state.musicOn ? '♪ music on  (M)' : '♪ music off  (M)', 1264, 21);
  ctx.restore();
}

function drawVerbBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(14, 12, 28, 0.88)';
  ctx.beginPath();
  ctx.roundRect(VERB_BAR.x - 8, VERB_BAR.y, VERB_BAR.w + 16, VERB_BAR.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 130, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  for (const b of VERB_BUTTONS) {
    const active = state.verb === b.verb;
    ctx.fillStyle = active ? '#ffdc82' : 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffdc82' : 'rgba(255, 220, 130, 0.35)';
    ctx.lineWidth = active ? 2 : 1.5;
    ctx.stroke();
    ctx.fillStyle = active ? '#1d1a26' : '#ffe9b0';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 - 4);
    ctx.fillStyle = active ? '#1d1a26' : '#8a7a5e';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(`[${b.key}]`, b.x + b.w / 2, b.y + b.h - 9);
  }
  ctx.restore();
}

function drawDialogueBox(ctx, state) {
  if (!state.dialogueOpen || state.dialogue.length === 0) return;
  const current = state.dialogue[0];
  // The box sits just under the title bar, so the quay, Pip and Maren
  // stay visible behind it while a line is spoken.
  const box = { x: 120, y: 56, w: 880, h: 132 };
  ctx.save();
  ctx.fillStyle = 'rgba(12, 10, 24, 0.94)';
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffdc82';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tag.
  ctx.fillStyle = current.speaker === 'Maren' ? '#c9a2e8' : '#7fd4cf';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(current.speaker, box.x + 24, box.y + 32);
  // Wrapped line.
  ctx.fillStyle = '#f2ead8';
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, current.text, box.w - 48);
  lines.forEach((ln, i) => ctx.fillText(ln, box.x + 24, box.y + 62 + i * 24));
  ctx.fillStyle = '#8a7a5e';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.dialogue.length > 1 ? 'click to continue ▸' : 'click to close ▸', box.x + box.w - 20, box.y + box.h - 14);
  ctx.restore();
}

function drawCursor(ctx, state) {
  if (!state.mouse.inside || state.screen !== 'playing') return;
  const { x, y } = state.mouse;
  ctx.save();
  // Ring.
  ctx.strokeStyle = state.hovered ? '#ffdc82' : 'rgba(255, 233, 176, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, state.hovered ? 11 : 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = state.hovered ? '#ffdc82' : '#ffe9b0';
  ctx.beginPath();
  ctx.arc(x, y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Verb word beside the cursor.
  ctx.font = 'bold 14px Georgia, serif';
  const word = verbName(state.verb);
  const w = ctx.measureText(word).width;
  ctx.fillStyle = 'rgba(14, 12, 28, 0.85)';
  ctx.beginPath();
  ctx.roundRect(x + 14, y - 22, w + 14, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(word, x + 21, y - 11);
  ctx.restore();
}

export function drawHud(ctx, state) {
  drawTitleBar(ctx, state);
  drawInventoryStrip(ctx, state);
  drawVerbBar(ctx, state);
  drawDialogueBox(ctx, state);
  drawCursor(ctx, state);
}

// Full-screen overlays. Each one paints over the scene and names the keys
// that move on, so a player never wonders what to press.
function dimScreen(ctx) {
  ctx.fillStyle = 'rgba(10, 8, 22, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
}

function centredTitle(ctx, text, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, 640, y);
}

function centredLine(ctx, text, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, y);
}

export function drawTitleScreen(ctx, state, t) {
  dimScreen(ctx);
  // A painted lantern sigil above the title.
  const glow = ctx.createRadialGradient(640, 190, 10, 640, 190, 150);
  glow.addColorStop(0, 'rgba(255, 206, 110, 0.5)');
  glow.addColorStop(1, 'rgba(255, 206, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(480, 40, 320, 300);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(622, 150);
  ctx.lineTo(658, 150);
  ctx.lineTo(652, 210);
  ctx.lineTo(628, 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1a26';
  ctx.fillRect(616, 142, 48, 8);
  ctx.fillRect(624, 210, 32, 6);
  centredTitle(ctx, 'LANTERNLIGHT', 320, 64, '#ffe9b0');
  centredTitle(ctx, 'at Mirewick Quay', 372, 30, '#c9b48a');
  centredLine(ctx, 'A point-and-click tale of one dark lantern, one stubborn keeper,', 440, 19, '#f2ead8');
  centredLine(ctx, 'and the night the Tide Festival nearly went without its light.', 468, 19, '#f2ead8');
  centredLine(ctx, 'Click to walk — Pip walks there and does what the story asks.', 530, 18, '#ffe9b0');
  centredLine(ctx, 'Verbs 1–5: Walk · Look · Take · Use · Talk      M: music      Esc: pause', 560, 16, '#c9b48a');
  centredLine(ctx, 'Click an object in your pack, then click the world, to use it.', 586, 16, '#c9b48a');
  const pulse = 0.6 + 0.4 * Math.sin(t / 500);
  ctx.globalAlpha = pulse;
  centredLine(ctx, '— click anywhere to begin —', 640, 22, '#ffd98a');
  ctx.globalAlpha = 1;
}

export function drawPauseScreen(ctx) {
  dimScreen(ctx);
  centredTitle(ctx, 'Paused', 320, 52, '#ffe9b0');
  centredLine(ctx, 'The quay waits, the lantern waits, the tide waits.', 380, 19, '#f2ead8');
  centredLine(ctx, 'Esc or P to carry on · R to start over · M to hush the music', 420, 16, '#c9b48a');
}

export function drawWinScreen(ctx, state) {
  dimScreen(ctx);
  centredTitle(ctx, 'THE LIGHT RETURNS', 240, 54, '#ffe9b0');
  centredLine(ctx, 'Pip climbs the winding stair, and the great lamp of Mirewick', 310, 20, '#f2ead8');
  centredLine(ctx, 'wakes with a warm gold sweep. Out past the point, the festival', 340, 20, '#f2ead8');
  centredLine(ctx, 'boats turn for home, and Keeper Maren smiles up at her light.', 370, 20, '#f2ead8');
  const minutes = Math.max(1, Math.round((state.stats.endedAt - state.stats.startedAt) / 60000));
  centredLine(ctx, `Lit in ${minutes} minute${minutes === 1 ? '' : 's'} · ${state.stats.clicks} clicks`, 430, 17, '#c9b48a');
  centredLine(ctx, 'Thank you for playing — R to light the lantern again', 500, 18, '#ffd98a');
}

export function drawLostScreen(ctx) {
  dimScreen(ctx);
  centredTitle(ctx, 'LOST IN THE FOG', 280, 54, '#c9b48a');
  centredLine(ctx, 'Pip rows out past the point, and the fog closes like a door.', 350, 20, '#f2ead8');
  centredLine(ctx, 'No lantern burns on the quay to guide him home.', 380, 20, '#f2ead8');
  centredLine(ctx, 'Maren warned him. The light comes first — always.', 430, 18, '#ffe9b0');
  centredLine(ctx, 'R to try again, and light the lantern before the boats', 500, 18, '#ffd98a');
}

export { ITEMS };
