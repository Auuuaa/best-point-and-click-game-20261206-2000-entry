// config.js — every fixed fact about Pip's world: where things sit, what they say,
// and what the puzzle needs. No logic lives here, only data, so tuning the game
// never means touching the engine.

// The painted scene is drawn on a 1280 x 720 canvas; hotspot positions are in
// those same coordinates and laid out in the DOM as percentages of the stage.
export const STAGE_W = 1280;
export const STAGE_H = 720;

export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    // A chunky old key, drawn as inline SVG so the inventory needs no image file.
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="#ffd97a" stroke-width="4" stroke-linecap="round"><circle cx="15" cy="15" r="8"/><path d="M21 21 L40 40"/><path d="M34 34 L40 28"/><path d="M38 38 L44 32"/></g></svg>',
  },
  oil: {
    id: 'oil',
    name: 'Oil Can',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#c96f2e" stroke="#7a3c10" stroke-width="2"><path d="M12 20 h18 v20 a3 3 0 0 1 -3 3 h-12 a3 3 0 0 1 -3 -3 z"/><path d="M30 24 L42 16 L42 26 L32 32 z" fill="#8a4a16"/><rect x="17" y="12" width="8" height="8" rx="2"/></g><circle cx="20" cy="30" r="4" fill="#ffd97a"/></svg>',
  },
};

// Hotspots, in the order Tab cycles them. `needs` names the inventory item a
// hotspot wants (or null); `gives` names the item it hands over (or null).
export const HOTSPOTS = [
  {
    id: 'marlow', label: 'Talk to Marlow', x: 905, y: 375,
    needs: null, gives: null,
    hint: 'The old keeper knows this lighthouse better than anyone.',
  },
  {
    id: 'toolbox', label: 'Old Toolbox', x: 205, y: 425,
    needs: null, gives: 'key',
    hint: 'Something brass glints inside the toolbox.',
  },
  {
    id: 'barrel', label: 'Oil Barrel', x: 430, y: 425,
    needs: null, gives: 'oil',
    hint: 'The barrel sloshes. Lamp oil, by the smell of it.',
  },
  {
    id: 'door', label: 'Lighthouse Door', x: 700, y: 415,
    needs: 'key', gives: null,
    hint: 'Locked tight. The keyhole is shaped like a brass key.',
  },
  {
    id: 'lamp', label: 'Lantern Room', x: 700, y: 110,
    needs: 'oil', gives: null,
    hint: 'The great lamp sits dark and dry at the top of the tower.',
  },
];

// What Marlow says. He remembers what Pip has already done, so the same
// hotspot answers differently as the story moves on.
export const DIALOGUE = {
  intro: {
    speaker: 'Marlow',
    line: 'The lamp’s gone dark, Pip — and night’s coming. The ships need our light before the fog rolls in.',
  },
  marlow_no_items: {
    speaker: 'Marlow',
    line: 'Check the old toolbox by the path, and the oil barrel by the fence. A keeper’s satchel is never empty for long.',
  },
  marlow_has_key: {
    speaker: 'Marlow',
    line: 'Aye, the brass key! That opens the tower door. The oil barrel still sloshes, mind — the lamp drinks oil, not wishes.',
  },
  marlow_has_oil: {
    speaker: 'Marlow',
    line: 'Oil can in hand — good. But the tower door is locked, and only the brass key in my old toolbox fits it.',
  },
  marlow_ready: {
    speaker: 'Marlow',
    line: 'Key and oil both! Up the tower, Pip — the door’s yours to open, and the lamp’s yours to light. Mind the stairs, they creak.',
  },
  marlow_door_open: {
    speaker: 'Marlow',
    line: 'The door’s open! Now climb to the lantern room and give that lamp its oil. I’ll watch the sea from here.',
  },
  marlow_won: {
    speaker: 'Marlow',
    line: 'Look at her shine, Pip! Every ship for ten miles can see us now. You’re a proper keeper tonight.',
  },
  take_key: {
    speaker: 'Pip',
    line: 'The brass key! It’s warm from the toolbox, and heavy with promise. The tower door won’t stand a chance.',
  },
  take_oil: {
    speaker: 'Pip',
    line: 'Oil can, full to the brim. One good pour and the great lamp will burn bright as a second moon.',
  },
  door_locked: {
    speaker: 'Pip',
    line: 'Locked. The keyhole is shaped like a brass key — the one Marlow keeps in his old toolbox, I’d bet my boots.',
  },
  door_locked_wrong_item: {
    speaker: 'Pip',
    line: 'An oil can won’t open a locked door, clever as I am. I need the brass key from the toolbox.',
  },
  door_open: {
    speaker: 'Pip',
    line: 'Click — the lock gives way! The tower door swings open, and the stairway up to the lantern room waits in the dark.',
  },
  lamp_dry: {
    speaker: 'Pip',
    line: 'The lamp is bone dry. No oil, no light — I’ll fetch the oil can from the barrel by the fence.',
  },
  lamp_wrong_item: {
    speaker: 'Pip',
    line: 'A key won’t light a lamp. The lantern needs oil, and the oil is in the barrel by the fence.',
  },
  lamp_lit: {
    speaker: 'Marlow',
    line: 'There she burns! Pip — you did it. The light is lit, and the ships are safe tonight.',
  },
};

// The goal line shown beside the satchel, one per story beat.
export const OBJECTIVES = {
  start: 'Light the lighthouse lamp before night falls.',
  has_key: 'Key found! Now fetch oil from the barrel.',
  has_oil: 'Oil found! Now find the brass key in the toolbox.',
  ready: 'Key and oil both — unlock the tower door.',
  door_open: 'The door is open — climb up and light the lamp!',
  won: 'The light is lit. The ships are safe!',
};
