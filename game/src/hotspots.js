// Hotspots: the clickable things in the scene. Each one names itself, says
// which verbs it answers, and draws its own glow so the player can see at a
// glance what is usable. The rectangles come from the scene's LAYOUT, so a
// hotspot always sits exactly on the thing it names.
import { LAYOUT } from './scene.js';

export const HOTSPOTS = [
  {
    id: 'crate',
    label: 'Crate',
    rect: LAYOUT.crate,
    verbs: ['look', 'take'],
    // Pip stops just right of the crate.
    standX: 250,
  },
  {
    id: 'tackleBox',
    label: 'Tackle box',
    rect: LAYOUT.tackleBox,
    verbs: ['look', 'take'],
    standX: 400,
  },
  {
    id: 'lanternPost',
    label: 'Quay lantern',
    rect: LAYOUT.lanternPost,
    verbs: ['look', 'use'],
    standX: 560,
  },
  {
    id: 'maren',
    label: 'Keeper Maren',
    rect: LAYOUT.maren,
    verbs: ['look', 'talk'],
    standX: 900,
  },
  {
    id: 'lighthouseDoor',
    label: 'Lighthouse door',
    rect: LAYOUT.lighthouseDoor,
    verbs: ['look', 'use'],
    standX: 1010,
  },
  {
    id: 'rowboat',
    label: 'Rowboat',
    rect: LAYOUT.rowboat,
    verbs: ['look', 'use'],
    standX: 520,
  },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
      return h;
    }
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

// The verb the cursor promises over a hotspot: the selected verb when it
// fits, else the hotspot's most natural action.
export function verbForHotspot(state, hotspot) {
  const v = state.verb;
  if (v === 'walk') {
    if (hotspot.id === 'maren') return 'talk';
    if (hotspot.id === 'crate' || hotspot.id === 'tackleBox') return 'take';
    return 'use';
  }
  if (hotspot.verbs.includes(v)) return v;
  if (v === 'use' && state.selectedItem) return 'use';
  return v;
}

// Pulsing dotted outline + label above each hotspot, so the scene reads as
// clickable even before the mouse moves.
export function drawHotspotGlows(ctx, state, t) {
  for (const h of HOTSPOTS) {
    const hovered = state.hovered === h.id;
    const pulse = 0.35 + 0.25 * Math.sin(t / 450);
    ctx.save();
    ctx.strokeStyle = hovered ? 'rgba(255, 220, 130, 0.95)' : `rgba(255, 220, 130, ${pulse})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.roundRect(h.rect.x - 6, h.rect.y - 6, h.rect.w + 12, h.rect.h + 12, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    if (hovered) {
      ctx.font = 'bold 15px Georgia, serif';
      const label = `${verbLabel(state, h)} ${h.label}`;
      const w = ctx.measureText(label).width + 18;
      const lx = Math.max(8, Math.min(1280 - w - 8, h.rect.x + h.rect.w / 2 - w / 2));
      const ly = h.rect.y - 34;
      ctx.fillStyle = 'rgba(16, 14, 30, 0.88)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + w / 2, ly + 13);
    }
    ctx.restore();
  }
}

export function verbLabel(state, hotspot) {
  const v = verbForHotspot(state, hotspot);
  if (v === 'look') return 'Look at';
  if (v === 'take') return 'Take';
  if (v === 'talk') return 'Talk to';
  if (v === 'use') return state.selectedItem ? `Use ${itemName(state.selectedItem)} on` : 'Use';
  return 'Go to';
}

function itemName(itemId) {
  if (itemId === 'oilcan') return 'Oil Can';
  if (itemId === 'flint') return 'Flint Striker';
  if (itemId === 'brasskey') return 'Brass Key';
  return itemId;
}
