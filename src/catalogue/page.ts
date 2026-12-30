import { createRng } from '../core/random';
import type { Season } from '../world/season';
import { SEASONS } from '../world/season';
import { ENTRIES, GROUPS } from './entries';
import type { Entry } from './entry';
import { DIALS, LIGHTS, type Dial } from './lights';
import { photoOf } from './photos';
import { Stage } from './stage';
import { petalSheet } from '../render/petalSheet';
import { prepareSurfaces } from '../render/surface';

// The catalogue: a list to choose from, and the buttons and sliders that turn and light whatever is
// chosen. The address keeps the choice: #foxglove/2/spring/dusk
const $ = <T extends HTMLElement>(id: string): T => document.querySelector<T>(`#${id}`)!;
const BLOOMS: [string, number][] = [['Bud', 0.12], ['Opening', 0.5], ['Open', 1]];
const BACKDROPS: [string, string | null][] = [['As lit', null], ['White', '#ffffff'], ['Grey', '#8f8f8c'], ['Black', '#0b0b0b']];
const SHOWN: Record<Dial, () => number> = { time: () => 0.55, turn: () => 0, height: () => 38, sun: () => 1, sky: () => 1, warmth: () => 6500 };

const query = new URLSearchParams(location.search);
const seed = Number(query.get('captureSeed'));
const capture = query.has('still') && query.has('captureSeed') && Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff;
// The flag and hummingbirds also draw from Math.random when they are built.
if (capture) Math.random = createRng(seed);
const stage = new Stage($<HTMLCanvasElement>('view'), capture ? seed : undefined);
const now = { entry: ENTRIES[0] as Entry, look: 0, plant: 0, bloom: 1, season: 'summer' as Season, far: false, chosenLight: null as string | null };
const rows = new Map<string, { row: HTMLButtonElement; box: HTMLDetailsElement; words: string }>();

function button(text: string, press: () => void, title = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.title = title;
  b.addEventListener('click', press);
  return b;
}
const press = (id: string, k: number) => [...$(id).children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));

// ---- the list
function shelve(group: (typeof GROUPS)[number]) {
  const box = document.createElement('details');
  const head = document.createElement('summary');
  head.textContent = `${group.name} (${group.entries.length})`;
  box.append(head);
  let shelf: string | undefined;
  for (const e of group.entries) {
    if (e.shelf !== shelf) {
      shelf = e.shelf;
      box.append(Object.assign(document.createElement('h3'), { textContent: shelf ?? '' }));
    }
    const row = button(e.name, () => choose(e.id));
    rows.set(e.id, { row, box, words: `${e.name} ${e.shelf ?? ''} ${group.name} ${e.about ?? ''}`.toLowerCase() });
    box.append(row);
  }
  return box;
}
function search() {
  const words = $<HTMLInputElement>('search').value.trim().toLowerCase();
  const shown = new Set<Element>();
  for (const { row, box, words: about } of rows.values()) {
    row.hidden = !about.includes(words);
    if (!row.hidden) shown.add(box);
  }
  for (const box of rows.size ? new Set([...rows.values()].map((r) => r.box)) : []) {
    box.hidden = !shown.has(box);
    box.open = words ? shown.has(box) : box === rows.get(now.entry.id)!.box;
    box.querySelectorAll('h3').forEach((h) => (h.hidden = !!words));
  }
}

// ---- what is on the stage
const HEX = /^#[0-9a-f]{3,8}(\|#[0-9a-f]{3,8})?$/i;
/** A colour is shown as a dab of it (petal and edge), anything else by name. */
function lookButton(look: string, k: number) {
  const [, before = '', hex] = /^(.*?)(#\S+)?$/.exec(look)!;
  if (!hex || !HEX.test(hex)) return button(look, () => wear(k));
  const b = button(before.trim(), () => wear(k), look);
  const [petal, edge] = hex.split('|');
  const dab = document.createElement('i');
  dab.style.background = edge ? `linear-gradient(90deg, ${petal} 50%, ${edge} 50%)` : petal;
  b.setAttribute('aria-label', `${before}${hex}`);
  b.append(dab);
  return b;
}

function choose(id: string, look = 0) {
  const entry = ENTRIES.find((e) => e.id === id) ?? ENTRIES[0];
  rows.get(now.entry.id)?.row.removeAttribute('aria-current');
  now.entry = entry;
  const { row, box } = rows.get(entry.id)!;
  row.setAttribute('aria-current', 'true');
  box.open = true;
  row.scrollIntoView({ block: 'nearest' });
  $('name').textContent = entry.name;
  $('more').textContent = entry.about ?? '';
  const looks = entry.looks ?? [];
  $('looks').replaceChildren(...(looks.length > 1 ? looks.map(lookButton) : []));
  $('plants').hidden = $('blooms').hidden = !entry.blooms;
  $('detail').hidden = !entry.far;
  $('seasons').hidden = !entry.seasonal;
  document.body.classList.remove('listing');
  $('menu').setAttribute('aria-expanded', 'false');
  photograph();
  if (!now.chosenLight) light(entry.time !== undefined ? 'night' : 'afternoon', false);
  wear(looks[look] ? look : 0, false);
}
/** The photograph it was drawn from, fetched from its source only while the panel is open. */
function photograph() {
  const p = photoOf(now.entry.id);
  $('snap').hidden = !p;
  $('photo').hidden = !p;
  if (!p || !document.body.classList.contains('photographed')) return;
  const img = $<HTMLImageElement>('photo-img');
  if (img.src !== p.src) {
    img.removeAttribute('src');
    img.src = p.src;
  }
  img.alt = `Photograph: ${p.shows}`;
  $<HTMLAnchorElement>('photo-link').href = p.page;
  $('photo-look').textContent = p.look;
  $('photo-by').textContent = `${p.shows}, by ${p.by}, ${p.licence}`;
}
function wear(look: number, keep = true) {
  now.look = look;
  press('looks', look);
  show(keep);
}
function show(keep = true) {
  const high = (id: string) => $(id).offsetHeight && $(id).offsetHeight + 20;
  stage.cover = { top: high('title'), bottom: high('controls') };
  stage.show(now.entry, now, keep);
  const f = (v: number) => (v < 1 ? `${Math.round(v * 100)} cm` : `${v.toFixed(1)} m`);
  const { min, max } = stage.box;
  $('about').textContent = [now.entry.shelf ?? now.entry.group, `${f(Math.max(max.x - min.x, max.z - min.z))} wide, ${f(max.y - min.y)} high`].join(' · ');
  remember();
}
function light(id: string, chosen = true) {
  const k = LIGHTS.findIndex((l) => l.id === id);
  if (k < 0) return;
  stage.light = LIGHTS[k];
  if (chosen) now.chosenLight = id;
  for (const d of Object.keys(stage.dials) as Dial[]) delete stage.dials[d];
  press('lights', k);
  $('light-about').textContent = LIGHTS[k].about;
  readDials();
  stage.shine();
  remember();
}
function readDials() {
  for (const d of Object.keys(DIALS) as Dial[]) {
    const v = stage.dials[d] ?? stage.light.set[d] ?? SHOWN[d]();
    const input = $<HTMLInputElement>(`dial-${d}`);
    input.value = String(v);
    $(`read-${d}`).textContent = stage.dials[d] === undefined && stage.light.set[d] === undefined && d !== 'sun' && d !== 'sky' ? 'as lit' : DIALS[d].show(v);
  }
}
function turnTo(season: Season) {
  now.season = season;
  press('seasons', SEASONS.indexOf(season));
  show();
}
function bloom(k: number) {
  now.bloom = BLOOMS[k][1];
  press('blooms', k);
  show();
}
function plant(k: number) {
  now.plant = k;
  press('plants', k);
  show();
}
function detail(k: number) {
  now.far = k === 1;
  press('detail', k);
  show();
}
function backdrop(k: number) {
  stage.backdrop = BACKDROPS[k][1];
  press('backdrops', k);
  stage.shine();
}

function remember() {
  history.replaceState(null, '', `#${[now.entry.id, now.look, now.season, now.chosenLight].filter((p) => p !== null).join('/')}`);
}
function recall() {
  const [id, look, ...more] = decodeURIComponent(location.hash.slice(1)).split('/');
  now.season = SEASONS.find((s) => more.includes(s)) ?? now.season;
  press('seasons', SEASONS.indexOf(now.season));
  const lit = LIGHTS.find((l) => more.includes(l.id));
  if (lit) light(lit.id);
  choose(id, Number(look) || 0);
}
function beside(step: number) {
  const i = ENTRIES.indexOf(now.entry);
  choose(ENTRIES[(i + step + ENTRIES.length) % ENTRIES.length].id);
}
function play(on = !stage.playing) {
  stage.playing = on;
  $('play').textContent = on ? 'Pause' : 'Play';
}
const fold = (id: string, what: string) => $(id).setAttribute('aria-expanded', String(document.body.classList.toggle(what)));

// ---- hands: one finger turns it, two move and pinch; right-drag or Shift moves it too
const view = $<HTMLCanvasElement>('view');
const fingers = new Map<number, PointerEvent>();
view.addEventListener('pointerdown', (e) => {
  view.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, e);
});
view.addEventListener('pointermove', (e) => {
  const was = fingers.get(e.pointerId);
  if (!was) return;
  const dx = e.clientX - was.clientX;
  const dy = e.clientY - was.clientY;
  if (fingers.size > 1) {
    const other = [...fingers.values()].find((f) => f.pointerId !== e.pointerId)!;
    const gap = (f: PointerEvent) => Math.hypot(f.clientX - other.clientX, f.clientY - other.clientY);
    stage.zoom(gap(was) / Math.max(1, gap(e)));
    stage.pan(dx / 2, dy / 2);
  } else if (e.shiftKey || e.buttons === 2) stage.pan(dx, dy);
  else stage.orbit(dx, dy);
  fingers.set(e.pointerId, e);
});
for (const up of ['pointerup', 'pointercancel'] as const) view.addEventListener(up, (e) => fingers.delete(e.pointerId));
view.addEventListener('contextmenu', (e) => e.preventDefault());
view.addEventListener('wheel', (e) => {
  e.preventDefault();
  stage.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004));
}, { passive: false });

const TURN: Record<string, readonly [number, number]> = { ArrowLeft: [24, 0], ArrowRight: [-24, 0], ArrowUp: [0, 20], ArrowDown: [0, -20] };
const KEYS: Record<string, () => void> = { '+': () => stage.zoom(0.85), '=': () => stage.zoom(0.85), '-': () => stage.zoom(1.18), r: () => stage.home(), p: () => play(), '[': () => beside(-1), ']': () => beside(1) };
window.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return;
  const turn = TURN[e.key];
  if (turn && e.shiftKey) stage.pan(...turn);
  else if (turn) stage.orbit(...turn);
  else if (KEYS[e.key]) KEYS[e.key]();
  else return;
  e.preventDefault();
});

// ---- set out the page
$('list').append(...GROUPS.map(shelve));
$('total').textContent = `${ENTRIES.length} things`;
$('search').addEventListener('input', search);
$('lights').append(...LIGHTS.map((l) => button(l.name, () => light(l.id), l.about)));
$('seasons').append(...SEASONS.map((s) => button(s[0].toUpperCase() + s.slice(1), () => turnTo(s))));
$('blooms').append(...BLOOMS.map(([name], k) => button(name, () => bloom(k))));
$('plants').append(...[1, 2, 3].map((n) => button(`Plant ${n}`, () => plant(n - 1))));
$('detail').append(button('Near', () => detail(0), 'The shape drawn close by'), button('Far', () => detail(1), 'The simpler shape drawn far off'));
$('backdrops').append(...BACKDROPS.map(([name], k) => button(name, () => backdrop(k))));
for (const d of Object.keys(DIALS) as Dial[]) {
  const { name, min, max, step } = DIALS[d];
  const label = document.createElement('label');
  const input = Object.assign(document.createElement('input'), { type: 'range', id: `dial-${d}`, min: String(min), max: String(max), step: String(step) });
  input.addEventListener('input', () => {
    stage.dials[d] = Number(input.value);
    readDials();
    stage.shine();
  });
  label.append(name, Object.assign(document.createElement('output'), { id: `read-${d}` }), input);
  $('dials').append(label);
}
const clicks: Record<string, () => void> = {
  snap: () => (fold('snap', 'photographed'), photograph()), menu: () => fold('menu', 'listing'), lamp: () => fold('lamp', 'lighting'), play: () => play(), reset: () => stage.home(),
  nearer: () => stage.zoom(0.75), further: () => stage.zoom(1.33), before: () => beside(-1), after: () => beside(1),
};
for (const [id, what] of Object.entries(clicks)) $(id).addEventListener('click', what);
addEventListener('hashchange', recall);
stage.resize();
new ResizeObserver(() => stage.resize()).observe(view.parentElement!);
press('blooms', 2);
press('plants', 0);
press('detail', 0);
press('backdrops', 0);
if (matchMedia('(min-width: 1000px)').matches) {
  fold('lamp', 'lighting');
  fold('snap', 'photographed');
}
recall();

let last = performance.now();
const hold = query.has('still');
const frame = (t: number) => {
  stage.step(Math.min(0.05, Math.max(0, (t - last) / 1000)));
  last = t;
  if (!document.hidden) stage.draw();
  if (!hold) requestAnimationFrame(frame);
};
Object.assign(globalThis, { catalogue: { stage, ENTRIES, LIGHTS, now, choose, wear, light, turnTo, bloom, plant, detail, backdrop } });
if (capture) {
  if (query.has('gust')) {
    Object.assign(globalThis, {
      prepareDaisyLandmarks: async (detach: boolean) => (await import('./gust')).daisyLandmarks(stage, detach),
    });
  }
  // Materials load their atlas asynchronously on the first draw. Wait for the real textures.
  Object.assign(globalThis, { prepareCatalogueCapture: () => Promise.all([petalSheet().ready, prepareSurfaces()]) });
} else requestAnimationFrame(frame);
