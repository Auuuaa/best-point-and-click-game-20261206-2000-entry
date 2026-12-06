// world.js — the story state and the puzzle rules: what Pip carries, what is
// open, what Marlow remembers, and what each hotspot does when clicked.
// The renderer and the DOM read this state; nothing here touches the page.

import { DIALOGUE, OBJECTIVES } from './config.js';

export const PHASE = {
  START: 'start',
  HAS_KEY: 'has_key',
  HAS_OIL: 'has_oil',
  READY: 'ready',
  DOOR_OPEN: 'door_open',
  WON: 'won',
};

// Which story beat the game is on, derived from what Pip has done so far.
export function phaseOf(state) {
  if (state.won) return PHASE.WON;
  if (state.doorOpen) return PHASE.DOOR_OPEN;
  if (state.hasKey && state.hasOil) return PHASE.READY;
  if (state.hasKey) return PHASE.HAS_KEY;
  if (state.hasOil) return PHASE.HAS_OIL;
  return PHASE.START;
}

export function objectiveOf(state) {
  return OBJECTIVES[phaseOf(state)];
}

export function createWorld() {
  return {
    hasKey: false,
    hasOil: false,
    doorOpen: false,
    won: false,
    // The item Pip is holding ready to use (null, 'key' or 'oil').
    selected: null,
    // The dialogue currently on screen, or null when the bar is hidden.
    dialogue: null,
    // How many times Pip has talked to Marlow; he greets a returning
    // visitor differently from a first-time one.
    talks: 0,
  };
}

// Marlow's line depends on what Pip has already done — he remembers.
export function marlowLine(state) {
  const phase = phaseOf(state);
  if (phase === PHASE.WON) return DIALOGUE.marlow_won;
  if (phase === PHASE.DOOR_OPEN) return DIALOGUE.marlow_door_open;
  if (phase === PHASE.READY) return DIALOGUE.marlow_ready;
  if (phase === PHASE.HAS_KEY) return DIALOGUE.marlow_has_key;
  if (phase === PHASE.HAS_OIL) return DIALOGUE.marlow_has_oil;
  return DIALOGUE.marlow_no_items;
}

// What happens when a hotspot is clicked. Returns an object describing the
// outcome so the UI can play the right sound and refresh the right panels:
//   { dialogue, sound, changed, won }
export function activateHotspot(state, hotspotId) {
  const out = { dialogue: null, sound: 'click', changed: false, won: false };

  if (state.won) {
    out.dialogue = DIALOGUE.marlow_won;
    return out;
  }

  switch (hotspotId) {
    case 'marlow': {
      state.talks += 1;
      out.dialogue = state.talks === 1 && !state.hasKey && !state.hasOil
        ? DIALOGUE.intro
        : marlowLine(state);
      out.sound = 'click';
      break;
    }
    case 'toolbox': {
      if (state.hasKey) {
        out.dialogue = DIALOGUE.marlow_has_key;
        out.sound = 'denied';
      } else {
        state.hasKey = true;
        state.selected = 'key';
        out.dialogue = DIALOGUE.take_key;
        out.sound = 'pickup';
        out.changed = true;
      }
      break;
    }
    case 'barrel': {
      if (state.hasOil) {
        out.dialogue = DIALOGUE.marlow_has_oil;
        out.sound = 'denied';
      } else {
        state.hasOil = true;
        state.selected = 'oil';
        out.dialogue = DIALOGUE.take_oil;
        out.sound = 'pickup';
        out.changed = true;
      }
      break;
    }
    case 'door': {
      if (state.doorOpen) {
        out.dialogue = DIALOGUE.marlow_door_open;
        out.sound = 'click';
      } else if (state.selected === 'key' || state.hasKey) {
        // The key opens the door whether or not Pip remembered to select it:
        // a point and click game should never punish a player for not
        // guessing the interface. Selecting the key just feels cleverer.
        state.doorOpen = true;
        out.dialogue = DIALOGUE.door_open;
        out.sound = 'door';
        out.changed = true;
      } else if (state.selected === 'oil') {
        out.dialogue = DIALOGUE.door_locked_wrong_item;
        out.sound = 'denied';
      } else {
        out.dialogue = DIALOGUE.door_locked;
        out.sound = 'denied';
      }
      break;
    }
    case 'lamp': {
      if (!state.doorOpen) {
        out.dialogue = DIALOGUE.door_locked;
        out.sound = 'denied';
      } else if (state.selected === 'oil' || state.hasOil) {
        state.won = true;
        out.dialogue = DIALOGUE.lamp_lit;
        out.sound = 'fanfare';
        out.changed = true;
        out.won = true;
      } else if (state.selected === 'key') {
        out.dialogue = DIALOGUE.lamp_wrong_item;
        out.sound = 'denied';
      } else {
        out.dialogue = DIALOGUE.lamp_dry;
        out.sound = 'denied';
      }
      break;
    }
    default:
      break;
  }
  return out;
}

// Selecting an inventory item readies it for use on a hotspot.
export function selectItem(state, itemId) {
  if (itemId === 'key' && !state.hasKey) return null;
  if (itemId === 'oil' && !state.hasOil) return null;
  state.selected = state.selected === itemId ? null : itemId;
  return state.selected;
}
