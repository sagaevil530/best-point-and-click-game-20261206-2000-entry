// Input: mouse and keyboard, in one place. A click never does its thing
// from where the player stands: Pip walks to the hotspot first and the
// action runs on arrival, so walking and using answer at once. Verbs come
// from the buttons or keys 1-5; an inventory item in hand turns a click
// into a use of that item. The live state is read through `getState`, so a
// restart swaps the state without re-attaching these listeners.
import { hotspotAt, hotspotById, verbForHotspot } from './hotspots.js';
import { slotAt } from './inventory.js';
import { verbButtonAt } from './render.js';
import { defaultAction, useItemOn, talkToMaren, takeOilCan, takeFlint, say } from './puzzles.js';
import { line, LOOK_LINES } from './dialogue.js';
import { LAYOUT } from './scene.js';
import { ensureAudio, setSoundEnabled, sfx, startMusic } from './audio.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * 1280,
    y: ((clientY - rect.top) / rect.height) * 720,
  };
}

// Send Pip walking toward x, then run `action` when he arrives.
function walkThen(state, x, action) {
  const clamped = Math.max(LAYOUT.walkMinX, Math.min(LAYOUT.walkMaxX, x));
  state.pip.targetX = clamped;
  state.pendingAction = action;
}

// What a click on a hotspot means, given the chosen verb and the item in hand.
function hotspotAction(state, hotspot) {
  const verb = verbForHotspot(state, hotspot);
  const itemId = state.selectedItem;
  if (verb === 'look') {
    return () => lookAt(state, hotspot.id);
  }
  if (verb === 'talk' && hotspot.id === 'maren') {
    return () => talkToMaren(state);
  }
  if (verb === 'talk') {
    return () => say(state, [line('Pip', 'It doesn\u2019t answer. Only Maren talks back on this quay.')]);
  }
  if (verb === 'take') {
    if (hotspot.id === 'crate') return () => takeOilCan(state);
    if (hotspot.id === 'tackleBox') return () => takeFlint(state);
    return () => say(state, [line('Pip', 'That isn\u2019t something I can carry.')]);
  }
  if (verb === 'use' && itemId) {
    return () => useItemOn(state, itemId, hotspot.id);
  }
  return () => defaultAction(state, hotspot.id);
}

function lookAt(state, hotspotId) {
  say(state, [line('Pip', lookText(state, hotspotId))]);
}

function lookText(state, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'lanternPost') {
    if (f.lanternLit) return LOOK_LINES.lanternPostLit;
    if (f.postOiled) return LOOK_LINES.lanternPostOiled;
    return LOOK_LINES.lanternPost;
  }
  return LOOK_LINES[hotspotId] || 'Nothing much.';
}

export function attachInput(canvas, getState, api) {
  canvas.addEventListener('pointermove', (event) => {
    const state = getState();
    const pos = toLogical(canvas, event.clientX, event.clientY);
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    state.mouse.inside = true;
    if (state.screen === 'playing' && !state.dialogueOpen) {
      const hit = hotspotAt(pos.x, pos.y);
      state.hovered = hit ? hit.id : null;
    } else {
      state.hovered = null;
    }
  });

  canvas.addEventListener('pointerleave', () => {
    const state = getState();
    state.mouse.inside = false;
    state.hovered = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    ensureAudio();
    const state = getState();
    const pos = toLogical(canvas, event.clientX, event.clientY);
    state.stats.clicks++;
    if (state.screen === 'title') {
      api.startGame();
      return;
    }
    if (state.screen === 'won' || state.screen === 'lost') {
      api.restart();
      return;
    }
    if (state.screen === 'paused') return;
    if (state.screen !== 'playing') return;

    // Dialogue eats the click: advance a line, or close the box.
    if (state.dialogueOpen) {
      state.dialogue.shift();
      if (state.dialogue.length === 0) state.dialogueOpen = false;
      sfx.click();
      return;
    }

    // Verb buttons.
    const button = verbButtonAt(pos.x, pos.y);
    if (button) {
      state.verb = button.verb;
      if (button.verb !== 'use') state.selectedItem = null;
      sfx.click();
      return;
    }

    // Inventory slots: pick an item up in hand, or put it back down.
    const slot = slotAt(state, pos.x, pos.y);
    if (slot) {
      if (slot.itemId) {
        state.selectedItem = state.selectedItem === slot.itemId ? null : slot.itemId;
        state.verb = state.selectedItem ? 'use' : 'walk';
        sfx.click();
      }
      return;
    }

    // Hotspots: walk over, then do the verb's job.
    const hit = hotspotAt(pos.x, pos.y);
    if (hit) {
      const action = hotspotAction(state, hit);
      walkThen(state, hit.standX, action);
      sfx.click();
      return;
    }

    // Open quay: just walk.
    if (pos.y > 470) {
      state.verb = 'walk';
      walkThen(state, pos.x, null);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const state = getState();
    const key = event.key;
    if (key === 'Escape' || key === 'p' || key === 'P') {
      if (state.screen === 'playing' || state.screen === 'paused') api.togglePause();
      return;
    }
    if (key === 'm' || key === 'M') {
      api.toggleMusic();
      return;
    }
    if (key === 'r' || key === 'R') {
      if (state.screen !== 'title') api.restart();
      return;
    }
    if (state.screen !== 'playing') {
      if ((key === 'Enter' || key === ' ') && state.screen === 'title') api.startGame();
      return;
    }
    if (key === ' ' || key === 'Enter') {
      if (state.dialogueOpen) {
        state.dialogue.shift();
        if (state.dialogue.length === 0) state.dialogueOpen = false;
        sfx.click();
      }
      return;
    }
    const verbKeys = { 1: 'walk', 2: 'look', 3: 'take', 4: 'use', 5: 'talk' };
    if (verbKeys[key]) {
      state.verb = verbKeys[key];
      if (key !== '4') state.selectedItem = null;
      sfx.click();
      return;
    }
    if (key === 'Tab') {
      event.preventDefault();
      cycleHotspot(state);
    }
  });
}

// Tab walks the focus through the hotspots in scene order, left to right.
function cycleHotspot(state) {
  const ordered = ['crate', 'tackleBox', 'rowboat', 'lanternPost', 'maren', 'lighthouseDoor'];
  const current = ordered.indexOf(state.hovered || '');
  const next = ordered[(current + 1) % ordered.length];
  state.hovered = next;
  const spot = hotspotById(next);
  if (spot) {
    state.mouse.x = spot.rect.x + spot.rect.w / 2;
    state.mouse.y = spot.rect.y + spot.rect.h / 2;
    state.mouse.inside = true;
  }
}

export { setSoundEnabled, startMusic };
