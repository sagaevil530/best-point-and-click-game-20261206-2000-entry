// Puzzles: the story's chain of causes, in one place. Every hotspot action
// and every item use comes through here, so the chain is solved from the
// story (oil, then spark, then Maren's trust) and not by combining
// everything with everything.
import { ITEMS } from './state.js';
import { line, marenDialogue, useRefusal, SUCCESS_LINES } from './dialogue.js';
import { sfx } from './audio.js';

function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

// Queue dialogue lines for the renderer to show one at a time.
export function say(state, lines) {
  state.dialogue = state.dialogue.concat(lines);
  state.dialogueOpen = true;
}

// Talk to Maren: she remembers, and the key changes hands here.
export function talkToMaren(state) {
  const lines = marenDialogue(state);
  const f = state.flags;
  if (f.lanternLit && !f.keyGiven) {
    f.keyGiven = true;
    giveItem(state, 'brasskey');
    sfx.pickup();
  }
  f.metMaren = true;
  say(state, lines);
}

// Pick up the oil can from the crate.
export function takeOilCan(state) {
  if (state.flags.oilTaken) {
    say(state, [line('Pip', 'The crate is empty now, just old nets and the smell of fish.')]);
    return;
  }
  state.flags.oilTaken = true;
  giveItem(state, 'oilcan');
  sfx.pickup();
  say(state, [line('Pip', 'The oil can — dented, but half full. Maren will want this for the lantern.')]);
}

// Pick up the flint striker from the tackle box.
export function takeFlint(state) {
  if (state.flags.flintTaken) {
    say(state, [line('Pip', 'Nothing left in the tackle box but hooks and old line.')]);
    return;
  }
  state.flags.flintTaken = true;
  giveItem(state, 'flint');
  sfx.pickup();
  say(state, [line('Pip', 'The flint striker — cold, sharp, and ready to throw a spark.')]);
}

// Use an inventory item on a hotspot. Returns true when the use did something.
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  if (itemId === 'oilcan' && hotspotId === 'lanternPost') {
    if (f.lanternLit) {
      say(state, [line('Pip', 'The lantern already burns. No more oil needed.')]);
      return true;
    }
    if (f.postOiled) {
      say(state, [line('Pip', 'The wick is oiled already. It wants a spark now.')]);
      return true;
    }
    f.postOiled = true;
    takeItem(state, 'oilcan');
    sfx.pickup();
    say(state, SUCCESS_LINES.oilOnPost);
    return true;
  }
  if (itemId === 'flint' && hotspotId === 'lanternPost') {
    if (f.lanternLit) {
      say(state, [line('Pip', 'It burns bright already.')]);
      return true;
    }
    if (!f.postOiled) {
      say(state, [line('Pip', 'Sparks on a dry wick — nothing catches. The wick needs oil first.')]);
      sfx.strike();
      return true;
    }
    f.lanternLit = true;
    takeItem(state, 'flint');
    sfx.lanternLit();
    state.objective = 'The lantern burns! Tell Maren — she holds the lighthouse key.';
    say(state, SUCCESS_LINES.flintOnPost);
    return true;
  }
  if (itemId === 'brasskey' && hotspotId === 'lighthouseDoor') {
    return openDoor(state);
  }
  say(state, [useRefusal(itemId, hotspotId)]);
  return true;
}

// The lighthouse door: locked until Maren's key, then the win.
export function openDoor(state) {
  const f = state.flags;
  if (f.doorOpen) {
    enterLighthouse(state);
    return true;
  }
  if (!f.keyGiven) {
    say(state, [
      line('Pip', 'Locked. The brass plaque reads MIREWICK LIGHT, and the keyhole is old and wide.'),
      line('Pip', 'Maren holds the only key — and she won\u2019t hand it over until the quay lantern burns again.'),
    ]);
    return true;
  }
  f.doorOpen = true;
  sfx.doorCreak();
  say(state, SUCCESS_LINES.keyOnDoor);
  return true;
}

// Stepping through the open door ends the game in victory.
export function enterLighthouse(state) {
  state.flags.doorOpen = true;
  state.screen = 'won';
  state.stats.endedAt = Date.now();
  state.objective = 'The light returns to Mirewick.';
  state.dialogue = [];
  state.dialogueOpen = false;
  sfx.win();
}

// The rowboat: rowing out before the lantern is lit loses Pip to the fog.
export function tryRowboat(state) {
  const f = state.flags;
  if (f.lanternLit) {
    say(state, [line('Pip', 'No need to row anywhere now — the light is home, and the boats can find us.')]);
    return;
  }
  if (!f.warnedAboutBoat) {
    f.warnedAboutBoat = true;
    say(state, [
      line('Pip', 'The fog past the point is thick as wool. Maren warned me — boats don\u2019t come back from that.'),
      line('Pip', '…But the festival boats need the light, and the light needs me. Maybe one quick row?'),
    ]);
    return;
  }
  state.screen = 'lost';
  state.stats.endedAt = Date.now();
  state.objective = 'Lost in the fog — the light comes first.';
  state.dialogue = [];
  state.dialogueOpen = false;
  sfx.foghorn();
}

// What a plain click (the smart "walk" verb) does at each hotspot once Pip
// arrives: talk, take, or open, as the story asks.
export function defaultAction(state, hotspotId) {
  switch (hotspotId) {
    case 'crate':
      takeOilCan(state);
      break;
    case 'tackleBox':
      takeFlint(state);
      break;
    case 'maren':
      talkToMaren(state);
      break;
    case 'lighthouseDoor':
      if (state.flags.doorOpen) enterLighthouse(state);
      else openDoor(state);
      break;
    case 'rowboat':
      tryRowboat(state);
      break;
    case 'lanternPost':
      if (state.flags.lanternLit) {
        say(state, [line('Pip', 'The lantern burns warm and steady. Maren will want to hear about this.')]);
      } else if (state.flags.postOiled) {
        say(state, [line('Pip', 'The wick is oiled and waiting. A spark from the flint striker will wake it.')]);
      } else {
        say(state, [line('Pip', 'The quay lantern — dark, dry wick, sooty glass. It needs oil first, then a spark.')]);
      }
      break;
    default:
      break;
  }
}

export { ITEMS };
