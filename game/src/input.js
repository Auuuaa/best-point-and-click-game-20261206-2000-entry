// input.js — mouse and keyboard for the whole game. Clicking a hotspot or an
// inventory slot is the same action the keyboard takes: Tab cycles the
// hotspots, Enter or Space activates the focused one, 1 and 2 pick an item
// from the satchel, Escape closes the dialogue, R restarts after the win.

export function installInput(handlers) {
  const { onHotspot, onSlot, onDialogueAdvance, onRestart } = handlers;

  // Mouse: hotspots and slots are real buttons, so a click is a click.
  document.querySelectorAll('.hotspot').forEach((button) => {
    button.addEventListener('click', () => onHotspot(button.dataset.hotspot));
  });
  document.querySelectorAll('.slot').forEach((button) => {
    button.addEventListener('click', () => onSlot(button.dataset.item));
  });
  document.getElementById('dialogue').addEventListener('click', onDialogueAdvance);
  document.getElementById('again').addEventListener('click', onRestart);

  // Keyboard: Tab moves between hotspots in their DOM order (the same order
  // as HOTSPOTS in config.js); number keys reach straight for the satchel.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      onDialogueAdvance();
      return;
    }
    if (event.key === '1') { onSlot('key'); return; }
    if (event.key === '2') { onSlot('oil'); return; }
    if (event.key.toLowerCase() === 'r') { onRestart(); return; }
    if (event.key === 'Enter' || event.key === ' ') {
      const active = document.activeElement;
      if (active && active.classList.contains('hotspot')) {
        event.preventDefault();
        onHotspot(active.dataset.hotspot);
      }
    }
  });
}

// Focus the first hotspot so keyboard players start in the scene, not lost.
export function focusFirstHotspot() {
  const first = document.querySelector('.hotspot');
  if (first) first.focus();
}
