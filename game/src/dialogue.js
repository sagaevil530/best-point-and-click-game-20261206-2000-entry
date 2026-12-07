// Dialogue: every line the game speaks, and Maren's memory. Maren is the
// NPC who remembers: her greeting changes with what Pip has already done,
// and she only hands over the brass key once the lantern burns again.

export function line(speaker, text) {
  return { speaker, text };
}

// What Maren says when Pip talks to her. Each call reads the flags, so the
// same click gives a different conversation after the story has moved on.
// The first meeting always tells the quest; after that she remembers
// exactly how far Pip has got.
export function marenDialogue(state) {
  const f = state.flags;
  if (!f.metMaren) {
    return [
      line('Maren', 'Pip! Thank the tide you\u2019re here. The quay lantern is dark and the Tide Festival boats come in at moonrise.'),
      line('Maren', 'I\u2019m too old to climb the post and my hands shake with the flint. But you — you\u2019ve got steady hands.'),
      line('Pip', 'I\u2019ll light it, Maren. Where do I start?'),
      line('Maren', 'Oil first, then spark. The oil can is in the crate, the flint striker in the tackle box. Mind the rowboat — the fog eats boats tonight.'),
    ];
  }
  if (f.lanternLit && !f.keyGiven) {
    return [
      line('Maren', 'You lit it! Look at it burn — the whole quay can see by it again.'),
      line('Maren', 'I watched you work, Pip. Oil, then flint, no fuss, no shortcuts. A keeper\u2019s patience.'),
      line('Maren', 'Take the brass key. The lighthouse door is yours — go and wake the great lamp.'),
      line('Pip', 'I won\u2019t let the light go out again, Maren.'),
    ];
  }
  if (f.lanternLit && f.keyGiven) {
    return [
      line('Maren', 'The door is open, Pip. Climb up and light the great lamp — the boats are coming in.'),
    ];
  }
  if (f.postOiled) {
    return [
      line('Maren', 'You oiled the wick? Good hands. Now it only wants a spark — the flint in the tackle box will do it.'),
    ];
  }
  if (f.oilTaken) {
    return [
      line('Maren', 'You found my oil can. Pour it slow into the quay lantern, then strike the flint. The festival waits on that light.'),
    ];
  }
  // Met, but nothing done yet: the reminder of where to start.
  return [
    line('Maren', 'The oil can is in the crate by the steps, and the flint striker sleeps in the old tackle box. Light the lantern, Pip — that\u2019s the whole of it.'),
  ];
}

// What Pip says when looking at each hotspot.
export const LOOK_LINES = {
  crate: 'An old fish crate, stencilled MIREWICK. Something brass glints inside it.',
  tackleBox: 'Maren\u2019s tackle box, green paint flaking. The lid hangs open on one hinge.',
  lanternPost: 'The quay lantern, black iron, cold as the sea. Its wick is dry and the glass is sooty.',
  lanternPostOiled: 'The quay lantern, its wick dark with oil now. It only wants a spark.',
  lanternPostLit: 'The quay lantern burns warm and steady, throwing gold across the planks.',
  maren: 'Keeper Maren, in her grey shawl, watching the dark water like it owes her an apology.',
  lighthouseDoor: 'The lighthouse door, arched oak, locked tight. A brass plaque reads MIREWICK LIGHT.',
  rowboat: 'A little rowboat, tied to the quay. The fog out past the point is thick enough to lose a boat in.',
};

// Refusals and reactions when an item is used somewhere it does not belong.
export function useRefusal(itemId, hotspotId) {
  if (itemId === 'oilcan' && hotspotId === 'maren') {
    return line('Pip', 'Maren doesn\u2019t need oiling. She\u2019d laugh me off the quay.');
  }
  if (itemId === 'flint' && hotspotId === 'maren') {
    return line('Pip', 'Striking sparks at Maren would earn me a clip round the ear.');
  }
  if (itemId === 'oilcan' && hotspotId === 'lighthouseDoor') {
    return line('Pip', 'Oil won\u2019t open a locked door. The key will — and Maren holds it.');
  }
  if (itemId === 'flint' && hotspotId === 'lighthouseDoor') {
    return line('Pip', 'No spark is going to pick that lock.');
  }
  if (itemId === 'brasskey' && hotspotId === 'lanternPost') {
    return line('Pip', 'The lantern needs flame, not a key.');
  }
  if (itemId === 'oilcan' && hotspotId === 'tackleBox') {
    return line('Pip', 'The tackle box is oiled enough already — it squeaks, but it opens.');
  }
  if (itemId === 'flint' && hotspotId === 'crate') {
    return line('Pip', 'Sparks near a crate of old nets? Maren would have my hide.');
  }
  if (itemId === 'oilcan' && hotspotId === 'rowboat') {
    return line('Pip', 'The rowboat doesn\u2019t need oil. It needs me to stay out of the fog.');
  }
  if (itemId === 'flint' && hotspotId === 'rowboat') {
    return line('Pip', 'A spark won\u2019t row me anywhere.');
  }
  return line('Pip', 'That doesn\u2019t work here.');
}

// Success lines for the puzzle steps, spoken as the world changes.
export const SUCCESS_LINES = {
  oilOnPost: [
    line('Pip', 'Slow and steady — the wick drinks the oil right down to the bottom.'),
    line('Pip', 'Now it only wants a spark.'),
  ],
  flintOnPost: [
    line('Pip', 'One scrape — sparks! The wick catches, and the lantern blooms gold.'),
  ],
  keyOnDoor: [
    line('Pip', 'The brass key turns like it was made for this door. The lighthouse is open.'),
  ],
};
