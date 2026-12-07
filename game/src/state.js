// Game state: one plain object every module reads and writes. Nothing here
// touches the canvas or the network; it is the single source of truth for
// where Pip is, what the player carries, and what the story remembers.
export const VERBS = ['walk', 'look', 'take', 'use', 'talk'];

export function createGameState() {
  return {
    // Screens: 'title' | 'playing' | 'paused' | 'won' | 'lost'
    screen: 'title',
    // Pip, the player character, walks along the quay at this height.
    pip: { x: 640, y: 586, facing: -1, walking: false, targetX: null, bob: 0 },
    // Which verb the player has picked; 'walk' is the smart default.
    verb: 'walk',
    // Inventory: item ids in the order they were picked up.
    inventory: [],
    selectedItem: null,
    // Puzzle memory: the story's facts, which Maren's dialogue reads.
    flags: {
      oilTaken: false,
      flintTaken: false,
      postOiled: false,
      lanternLit: false,
      metMaren: false,
      keyGiven: false,
      doorOpen: false,
      warnedAboutBoat: false,
    },
    // Dialogue queue: { speaker, text } lines waiting to be shown.
    dialogue: [],
    dialogueOpen: false,
    // Hovered hotspot id, for the glow and the cursor label.
    hovered: null,
    // Mouse position in logical canvas coordinates.
    mouse: { x: -100, y: -100, inside: false },
    // Run statistics, shown on the win screen.
    stats: { clicks: 0, startedAt: 0, endedAt: 0 },
    // Music on/off; the audio module owns the actual sound.
    musicOn: true,
    // One-line objective shown under the title bar.
    objective: 'The Tide Festival lantern is dark. Light it before the boats come in.',
  };
}

// The two objects the bounty asks the inventory strip to hold. A third,
// the brass key, joins them once Maren trusts Pip with it.
export const ITEMS = {
  oilcan: {
    id: 'oilcan',
    name: 'Oil Can',
    blurb: 'A dented brass oil can, still half full. Smells of lamp oil and rain.',
  },
  flint: {
    id: 'flint',
    name: 'Flint Striker',
    blurb: 'A flint striker from the tackle box. One good scrape and it throws sparks.',
  },
  brasskey: {
    id: 'brasskey',
    name: 'Brass Key',
    blurb: 'The lighthouse key, warm from Maren\u2019s pocket. It fits the old door.',
  },
};

// The order the story wants the puzzles solved in, for the win screen's recap.
export function puzzleProgress(state) {
  const done = [];
  if (state.flags.oilTaken) done.push('Found the oil can');
  if (state.flags.flintTaken) done.push('Found the flint striker');
  if (state.flags.postOiled) done.push('Oiled the quay lantern');
  if (state.flags.lanternLit) done.push('Lit the lantern');
  if (state.flags.keyGiven) done.push('Earned Maren\u2019s key');
  return done;
}
