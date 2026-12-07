// Starward Survey — keyboard and mouse input. Keys drive the ship, Space
// scans, E explores, F docks or refuels, Enter starts and restarts, and a
// mouse click on the chart lays in a course to that point or world.

export class SurveyInput {
  constructor(canvas, callbacks) {
    this.keys = new Set();
    this.callbacks = callbacks;
    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
      if (event.repeat) return;
      this.keys.add(key);
      if (key === ' ') callbacks.onScan();
      else if (key === 'e') callbacks.onExplore();
      else if (key === 'f') callbacks.onDock();
      else if (key === 'enter') callbacks.onConfirm();
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 1280;
      const y = ((event.clientY - rect.top) / rect.height) * 720;
      callbacks.onCourse(x, y);
    });
  }

  /** Thrust direction from the held keys, each axis in [-1, 1]. */
  drive() {
    const k = this.keys;
    return {
      x: (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0),
      y: (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0),
    };
  }
}
