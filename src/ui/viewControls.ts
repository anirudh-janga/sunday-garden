/** Looking down from above: a bird's view of a little plot with a tree. */
const ABOVE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6v5.2M9.6 5.6 12 8l2.4-2.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.2 15.4 12 11l8.8 4.4L12 20z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
/** Back down on your own two feet. */
const ON_FOOT = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="13" cy="4.4" r="2" fill="currentColor"/><path d="M12.6 8.2 11 13.6l3 2.8.8 4.8M11 13.6l-1.2 3.6-2.6 3.6M12.6 8.2l-3.4 1.6-1.2 3M12.6 8.2l2.2 3 2.8.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const PAD = 34; // how far (pixels) the thumb slides for a full walking pace

/**
 * Being in the garden: a button that goes up to the view from above and back, and a small pad for
 * a thumb to walk with, whatever tool is in hand. On a keyboard, the arrows or WASD walk too.
 */
export function mountViewControls(onView: (walking: boolean) => void, stroll: (x: number, y: number) => void, walking = true) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sound-toggle view-toggle';
  const pad = document.createElement('div');
  pad.className = 'walk-pad';
  pad.setAttribute('role', 'application');
  pad.setAttribute('aria-label', 'Walk: slide your thumb the way you want to go');
  pad.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6 14 6h-4zM12 20.4 10 18h4zM3.6 12 6 10v4zM20.4 12 18 14v-4z" fill="currentColor"/></svg><span></span>`;
  const knob = pad.querySelector('span')!;

  const show = () => {
    button.innerHTML = walking ? ABOVE : ON_FOOT;
    button.setAttribute('aria-label', walking ? 'See the garden from above' : 'Walk in the garden');
    document.body.classList.toggle('walking', walking);
  };
  show();
  button.addEventListener('pointerdown', (e) => e.stopPropagation());
  button.addEventListener('click', (e) => {
    e.stopPropagation();
    walking = !walking;
    lift();
    held.clear();
    show();
    onView(walking);
  });

  // --- The pad ---
  let finger: number | null = null;
  const slide = (e: PointerEvent) => {
    const r = pad.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / PAD;
    let y = (e.clientY - r.top - r.height / 2) / PAD;
    const d = Math.hypot(x, y);
    if (d > 1) {
      x /= d;
      y /= d;
    }
    knob.style.transform = `translate(${x * PAD * 0.62}px, ${y * PAD * 0.62}px)`;
    // (A small dead spot in the middle, so a resting thumb stands still.)
    const k = d < 0.16 ? 0 : 1;
    stroll(x * k, -y * k);
  };
  const lift = () => {
    if (finger === null) return;
    finger = null;
    knob.style.transform = '';
    pad.classList.remove('held');
    stroll(0, 0);
  };
  pad.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (finger !== null) return;
    finger = e.pointerId;
    try {
      pad.setPointerCapture(e.pointerId);
    } catch {
      // (not a real pointer)
    }
    pad.classList.add('held');
    slide(e);
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId === finger) slide(e);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    pad.addEventListener(type, (e) => {
      if (e.pointerId === finger) lift();
    });
  }

  // --- The keyboard ---
  const KEYS: Record<string, [number, number]> = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const held = new Set<string>();
  const keys = () => {
    let x = 0;
    let y = 0;
    for (const k of held) {
      x += KEYS[k][0];
      y += KEYS[k][1];
    }
    stroll(x, y);
  };
  window.addEventListener('keydown', (e) => {
    if (!walking || !(e.code in KEYS) || e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof Element && e.target.closest('input, textarea'))) return;
    held.add(e.code);
    keys();
  });
  window.addEventListener('keyup', (e) => {
    if (held.delete(e.code)) keys();
  });
  window.addEventListener('blur', () => {
    if (held.size) {
      held.clear();
      keys();
    }
    lift();
  });
  document.body.append(button, pad);
}
