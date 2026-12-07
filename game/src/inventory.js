// Inventory: what Pip carries, drawn as a strip along the bottom of the
// screen. Each item is drawn by its own little icon painter, so the strip
// shows the objects themselves rather than words alone.
import { ITEMS } from './state.js';

export const STRIP = { x: 16, y: 648, w: 560, h: 56, slot: 56, gap: 8 };

// Slot rectangles, in logical coordinates, for click handling.
export function inventorySlots(state) {
  const slots = [];
  for (let i = 0; i < Math.max(2, state.inventory.length); i++) {
    slots.push({
      x: STRIP.x + 92 + i * (STRIP.slot + STRIP.gap),
      y: STRIP.y + 4,
      w: STRIP.slot,
      h: STRIP.slot - 8,
      itemId: state.inventory[i] || null,
    });
  }
  return slots;
}

export function slotAt(state, x, y) {
  for (const s of inventorySlots(state)) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

function drawOilCanIcon(ctx, x, y, s) {
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.roundRect(x + s * 0.22, y + s * 0.42, s * 0.5, s * 0.4, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.68, y + s * 0.45);
  ctx.lineTo(x + s * 0.9, y + s * 0.3);
  ctx.lineTo(x + s * 0.9, y + s * 0.42);
  ctx.lineTo(x + s * 0.72, y + s * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(x + s * 0.36, y + s * 0.28, s * 0.22, s * 0.16);
  ctx.strokeStyle = '#6e5518';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + s * 0.3, y + s * 0.42, s * 0.1, 0, Math.PI * 2);
  ctx.stroke();
}

function drawFlintIcon(ctx, x, y, s) {
  ctx.fillStyle = '#d8d8e2';
  ctx.beginPath();
  ctx.moveTo(x + s * 0.2, y + s * 0.62);
  ctx.lineTo(x + s * 0.55, y + s * 0.28);
  ctx.lineTo(x + s * 0.72, y + s * 0.42);
  ctx.lineTo(x + s * 0.42, y + s * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a8a96';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x + s * 0.74, y + s * 0.34, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9b9c4';
  ctx.fillRect(x + s * 0.62, y + s * 0.66, s * 0.2, s * 0.08);
}

function drawBrassKeyIcon(ctx, x, y, s) {
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x + s * 0.32, y + s * 0.36, s * 0.16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.44, y + s * 0.48);
  ctx.lineTo(x + s * 0.8, y + s * 0.72);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.66, y + s * 0.6);
  ctx.lineTo(x + s * 0.74, y + s * 0.68);
  ctx.moveTo(x + s * 0.76, y + s * 0.66);
  ctx.lineTo(x + s * 0.84, y + s * 0.74);
  ctx.stroke();
}

export function drawItemIcon(ctx, itemId, x, y, s) {
  if (itemId === 'oilcan') drawOilCanIcon(ctx, x, y, s);
  else if (itemId === 'flint') drawFlintIcon(ctx, x, y, s);
  else if (itemId === 'brasskey') drawBrassKeyIcon(ctx, x, y, s);
}

export function drawInventoryStrip(ctx, state) {
  ctx.save();
  // Panel.
  ctx.fillStyle = 'rgba(14, 12, 28, 0.88)';
  ctx.beginPath();
  ctx.roundRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 130, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#c9b48a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', STRIP.x + 12, STRIP.y + 16);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#8a7a5e';
  ctx.fillText(state.inventory.length === 0 ? 'empty hands' : `${state.inventory.length} carried`, STRIP.x + 12, STRIP.y + 38);
  // Slots.
  for (const slot of inventorySlots(state)) {
    const selected = state.selectedItem === slot.itemId && slot.itemId;
    ctx.fillStyle = selected ? 'rgba(255, 220, 130, 0.28)' : 'rgba(255, 255, 255, 0.07)';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffdc82' : 'rgba(255, 220, 130, 0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (slot.itemId) {
      drawItemIcon(ctx, slot.itemId, slot.x + 4, slot.y + 2, slot.w - 8);
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.font = '20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('·', slot.x + slot.w / 2, slot.y + slot.h / 2 + 1);
    }
  }
  // Name of the selected item, or a hint — set after the last slot, so the
  // words never run over the object icons.
  const slots = inventorySlots(state);
  const textX = STRIP.x + 92 + slots.length * (STRIP.slot + STRIP.gap) + 4;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  const label = state.selectedItem
    ? `${ITEMS[state.selectedItem].name} — click a hotspot to use it`
    : state.inventory.length > 0
      ? 'Click an object to pick it up in hand'
      : state.flags.lanternLit
        ? 'The lantern burns — go and tell Maren'
        : 'Find the oil can and the flint striker';
  ctx.fillText(label, textX, STRIP.y + STRIP.h / 2);
  ctx.restore();
}
