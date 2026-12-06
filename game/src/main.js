// main.js — boots the game: builds the hotspot buttons from config, runs the
// paint loop, and wires the world, the sound, the dialogue bar and the
// satchel together. The stage scales to fit the window; the canvas always
// paints at its own 1280 x 720, so a screenshot is the same picture anywhere.

import { HOTSPOTS, ITEMS, STAGE_W, STAGE_H, DIALOGUE } from './config.js';
import { SoundFX } from './audio.js';
import { createWorld, activateHotspot, selectItem, objectiveOf, phaseOf } from './world.js';
import { drawScene } from './render.js';
import { installInput, focusFirstHotspot } from './input.js';
import { applyShot } from './shots.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const dialogueBox = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const hintEl = document.getElementById('hint');
const objectiveEl = document.getElementById('objective');
const winEl = document.getElementById('win');
const statusEl = document.getElementById('status');

const sfx = new SoundFX();
let world = createWorld();

// Scale the fixed 1280 x 720 stage to whatever window the game opens in.
function fitStage() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// One glowing button per hotspot, placed from config coordinates.
function buildHotspots() {
  const layer = document.getElementById('hotspots');
  for (const spot of HOTSPOTS) {
    const button = document.createElement('button');
    button.className = 'hotspot';
    button.dataset.hotspot = spot.id;
    button.style.left = `${(spot.x / STAGE_W) * 100}%`;
    button.style.top = `${(spot.y / STAGE_H) * 100}%`;
    button.setAttribute('aria-label', spot.label);
    button.title = `${spot.label} — ${spot.hint}`;
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = spot.label;
    button.appendChild(tag);
    layer.appendChild(button);
  }
}

// The dialogue bar: speaker, line, and a hint naming the current goal.
function showDialogue(entry) {
  if (!entry) { dialogueBox.classList.add('hidden'); return; }
  world.dialogue = entry;
  speakerEl.textContent = entry.speaker;
  lineEl.textContent = entry.line;
  hintEl.textContent = `Goal: ${objectiveOf(world)} — Tab cycles hotspots, Enter uses one, 1/2 pick a satchel item.`;
  dialogueBox.classList.remove('hidden');
  statusEl.textContent = `${entry.speaker}: ${entry.line}`;
}

function hideDialogue() {
  world.dialogue = null;
  dialogueBox.classList.add('hidden');
}

// The satchel: two slots, filled with the item's own icon once Pip has it,
// outlined when the item is the one ready to use.
function refreshInventory() {
  for (const [id, item] of Object.entries(ITEMS)) {
    const slot = document.getElementById(`slot-${id}`);
    const hasIt = id === 'key' ? world.hasKey : world.hasOil;
    slot.classList.toggle('filled', hasIt);
    slot.classList.toggle('selected', world.selected === id);
    slot.innerHTML = hasIt
      ? `${item.icon}<span class="name">${item.name}</span>`
      : '<span class="empty">?</span>';
    slot.setAttribute('aria-label', hasIt ? `${item.name} — click to ready it` : `${item.name} slot, empty`);
  }
  objectiveEl.innerHTML = `<b>Goal:</b> ${objectiveOf(world)}`;
}

function refreshHotspots() {
  for (const spot of HOTSPOTS) {
    const button = document.querySelector(`[data-hotspot="${spot.id}"]`);
    if (!button) continue;
    const used = (spot.id === 'toolbox' && world.hasKey)
      || (spot.id === 'barrel' && world.hasOil)
      || (spot.id === 'door' && world.doorOpen);
    button.classList.toggle('used', used);
  }
}

function refreshAll() {
  refreshInventory();
  refreshHotspots();
}

function showWin() {
  winEl.classList.add('show');
  statusEl.textContent = 'The light is lit! The ships are safe tonight.';
}

// A hotspot click: unlock the sound, run the puzzle rule, then refresh.
function onHotspot(id) {
  sfx.unlock();
  const out = activateHotspot(world, id);
  sfx[out.sound]();
  if (out.dialogue) showDialogue(out.dialogue);
  refreshAll();
  if (out.won) showWin();
}

// An inventory click: ready the item (or put it away), with a click.
function onSlot(itemId) {
  sfx.unlock();
  const selected = selectItem(world, itemId);
  if (selected !== null) {
    sfx.click();
    statusEl.textContent = selected
      ? `${ITEMS[selected].name} readied — click a hotspot to use it.`
      : 'Satchel item put away.';
  }
  refreshAll();
}

function onRestart() {
  sfx.unlock();
  world = createWorld();
  winEl.classList.remove('show');
  showDialogue(DIALOGUE.intro);
  refreshAll();
  focusFirstHotspot();
}

buildHotspots();
installInput({
  onHotspot,
  onSlot,
  onDialogueAdvance: () => { sfx.unlock(); hideDialogue(); },
  onRestart,
});

// The screenshot states (?shot=...) or a fresh game with the intro line.
const shot = new URLSearchParams(window.location.search).get('shot');
const ui = { showDialogue, showWin };
applyShot(shot, world, ui);
refreshAll();
focusFirstHotspot();

// The paint loop: the scene is redrawn every frame, so the lamp's beam,
// the twinkling stars and Pip's scarf all move.
function frame(now) {
  drawScene(ctx, world, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Let automated tests (and the screenshot run) read the state straight off
// the window, so a play-test can click and then check what really happened.
window.__pip = {
  world: () => world,
  phase: () => phaseOf(world),
  click: (id) => onHotspot(id),
  slot: (id) => onSlot(id),
};
