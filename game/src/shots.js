// shots.js — deterministic states for the screenshots, driven by the page's
// own query string: open game/index.html?shot=cover and the game arrives
// already mid-story, exactly as the screenshot needs it. The states are real
// game states reached through the same functions a player uses, so every
// screenshot is a true render of the game's own code, never staged by hand.
//
//   ?shot=cover   both items in the satchel, Marlow mid-sentence, door shut
//   ?shot=opening the first morning: Marlow's intro line, empty satchel
//   ?shot=door    the tower door swung open, lamp still dark
//   ?shot=win     the lamp lit, the win banner up
//   anything else (or nothing): a fresh game, intro dialogue showing.

import { activateHotspot, createWorld } from './world.js';
import { DIALOGUE } from './config.js';

// Apply a shot state to a fresh world and hand back the dialogue to show.
// `showDialogue` and `showWin` are the UI's own setters, passed in so this
// file never touches the DOM itself.
export function applyShot(shot, world, ui) {
  switch (shot) {
    case 'cover': {
      // Pick up both items, then talk to Marlow: the cover shows the painted
      // scene, both characters, every hotspot, a dialogue line, and a full
      // satchel with the key and the oil can in it.
      activateHotspot(world, 'toolbox');
      activateHotspot(world, 'barrel');
      const out = activateHotspot(world, 'marlow');
      ui.showDialogue(out.dialogue);
      break;
    }
    case 'opening': {
      ui.showDialogue(DIALOGUE.intro);
      break;
    }
    case 'door': {
      activateHotspot(world, 'toolbox');
      activateHotspot(world, 'barrel');
      activateHotspot(world, 'door');
      ui.showDialogue(DIALOGUE.marlow_door_open);
      break;
    }
    case 'win': {
      activateHotspot(world, 'toolbox');
      activateHotspot(world, 'barrel');
      activateHotspot(world, 'door');
      const out = activateHotspot(world, 'lamp');
      ui.showDialogue(out.dialogue);
      ui.showWin();
      break;
    }
    default: {
      ui.showDialogue(DIALOGUE.intro);
      break;
    }
  }
  return world;
}

export function createWorldForShot(shot) {
  void shot;
  return createWorld();
}
