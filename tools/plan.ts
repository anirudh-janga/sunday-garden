// Writes PLAN.md: one entry for every object in the catalogue, from the pictures, the measured movement and the
// species recipes the game itself uses. Fails if an object is missing something. Run after changing any of them:
//   npx esbuild tools/plan.ts --bundle --platform=node --outfile=/tmp/plan.cjs --loader:.webp=dataurl --log-level=error && node /tmp/plan.cjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { Entry } from '../src/catalogue/entry';
import objects from '../assets/objects.json';
import cuts from '../assets/petals/cuts.json';
import movement from '../assets/movement/movement.json';
import pictures from '../references/pictures.json';
import * as M from '../src/core/movement';
import { PICTURE_OF } from '../src/catalogue/photos';
import { SPECIES } from '../src/world/flowerSpecies';

// (A few of the game's modules draw a small texture as they load.)
const context = new Proxy({}, { get: () => () => ({ addColorStop() {}, data: new Uint8ClampedArray(4e6) }) });
(globalThis as Record<string, unknown>).document = { createElement: () => ({ getContext: () => context }) };

type Own = { size: string; match: string; moves: string; code: string };
const OWN = objects.objects as Record<string, Own>;
const PICS = pictures as Record<string, { look: string; shows: string; by: string; licence: string }>;
const species = new Map(SPECIES.map((s) => [s.id, s]));
const cut = new Set(Object.values(cuts.cuts).map((c) => c.from));
const studies = readdirSync('src/world/studies').map((f) => ({ f, text: readFileSync(`src/world/studies/${f}`, 'utf8') }));
const n = (x: number, d = 1) => x.toFixed(d);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const stem = (h: number) => `Bends with the gusts and sways back at ${n(M.stemSway(h))} Hz (stem rule, ${n(h, 2)} m tall)${M.stemSway(h) - M.drawnSway(h) > 0.05 ? `, drawn at ${n(M.drawnSway(h))} Hz` : ''}.`;
const drawn = (f: number) => (M.drawnBeat(f) < f - 0.1 ? `, drawn at ${n(M.drawnBeat(f))} a second` : '');

function moves(id: string, name: string, own?: Own): string {
  const kind = name.toLowerCase();
  if (id.startsWith('butterfly-')) return `Beats its wings ${n(M.butterflyBeat(kind))} times a second${drawn(M.butterflyBeat(kind))}, through ${M.figure('butterfly', 'stroke')}°, and glides a fifth of the time.`;
  if (id.startsWith('bee-')) return `Beats its wings ${M.figure('bee', `beat:${kind}`)} times a second${drawn(M.figure('bee', `beat:${kind}`))}, through ${M.figure('bee', `stroke:${kind}`)}°. Its hum is that same note.`;
  if (id.startsWith('dragonfly-')) return `Beats its wings ${M.figure('dragonfly', `beat:${kind}`)} times a second${drawn(M.figure('dragonfly', `beat:${kind}`))}, through ${M.figure('dragonfly', `stroke:${kind}`)}°, the back pair ${M.figure('dragonfly', 'phase')}° behind the front.`;
  if (id.startsWith('hummingbird-')) return `Beats its wings ${M.figure('hummingbird', 'beat')} times a second${drawn(M.figure('hummingbird', 'beat'))}, through ${M.figure('hummingbird', 'stroke')}°, hovering or darting alike. (Measured on the rufous; used for all four.)`;
  if (id.startsWith('bird-') && !own) return `Beats its wings ${n(M.songbirdBeat(kind))} times a second${drawn(M.songbirdBeat(kind))} (Pennycuick's rule), a few beats and then a bound with the wings shut.`;
  const m = own!.moves;
  if (m.startsWith('stem:')) return stem(+m.slice(5));
  if (m.startsWith('falling:')) return `Falls ${M.figure('falling', m.slice(8))} m/s in still air${m.endsWith('leaf') ? ' (drawn at 0.85 of it)' : ' (drawn at 0.8 of it)'}, swinging from side to side.`;
  if (m === 'firefly') return `One flash of ${M.figure('firefly', 'flash')} s every ${M.span('firefly', 'every').join('–')} s, given while it climbs, so the light draws a J.`;
  if (m === 'overhead') return `Beats its wings ${n(M.songbirdBeat('blackbird'))} times a second${drawn(M.songbirdBeat('blackbird'))}, as a blackbird does, and glides between.`;
  if (m === 'duck') return `Swims no faster than its hull speed, ${n(M.hullSpeed(M.figure('duck', 'waterline')), 2)} m/s; flies at ${n(M.birdBeat(M.figure('duck', 'mass'), M.figure('duck', 'span'), M.figure('duck', 'aspect')))} beats a second (Pennycuick's rule).`;
  if (m === 'chick') return `Paddles ${M.figure('duck', 'paddleChick')} strokes a second, its head nodding in time.`;
  if (m === 'bunny') return 'Leaps as a thrown thing does: t seconds in the air carry it g·t²/8 high.';
  if (m === 'fish') return `Beats its tail once for each ${M.figure('fish', 'stride')} of its length it swims, sweeping ${M.figure('fish', 'sweep')} of its length from side to side.`;
  if (m === 'flag') return `A simulated cloth; its ripple runs at f = ${M.figure('flag', 'strouhal')} · wind / sweep.`;
  if (m === 'chimes') return 'Each tube swings as a pendulum. Its length sets its note, f ∝ 1/L², with the overtones of a free tube.';
  if (!/[.)]$/.test(m)) throw new Error(`${id}: no movement called "${m}"`);
  return m;
}

function codeOf(id: string, own?: Own): string {
  const planted = species.has(id);
  if (own) return own.code;
  if (!planted && id.startsWith('butterfly-')) return 'src/world/butterflies.ts';
  if (!planted && id.startsWith('bee-')) return 'src/world/bees.ts';
  if (!planted && id.startsWith('dragonfly-')) return 'src/world/dragonflies.ts';
  if (!planted && id.startsWith('hummingbird-')) return 'src/world/hummingbirds.ts';
  if (!planted && id.startsWith('bird-')) return 'src/world/perchingBirds.ts';
  const key = new RegExp(`(^|[\\s{,])['"]?${id}['"]?\\s*[:(]`, 'm');
  const study = studies.find((s) => s.f !== 'index.ts' && key.test(s.text));
  return study ? `src/world/studies/${study.f}` : 'src/world/species/';
}

const sizeOf = (id: string, name: string): string => {
  const kind = name.toLowerCase();
  if (id.startsWith('butterfly-')) return `${M.figure('butterfly', `span:${kind}`)} mm across the wings`;
  if (id.startsWith('hummingbird-')) return '7–9 cm long, 8–11 cm across the wings';
  if (id.startsWith('bird-')) return `${n(M.figure('songbird', `span:${kind}`) * 100, 0)} cm across the wings, ${n(M.figure('songbird', `mass:${kind}`) * 1000, 0)} g`;
  if (id.startsWith('bee-')) return ({ honeybee: '13–16 mm long', bumblebee: '15–22 mm long', 'mason bee': '10–13 mm long' } as Record<string, string>)[kind];
  return ({ 'azure damsel': '35 mm long', 'broad-bodied chaser': '45 mm long', 'common darter': '40 mm long', emperor: '78 mm long' } as Record<string, string>)[kind];
};

import('../src/catalogue/entries').then(({ ENTRIES }: { ENTRIES: Entry[] }) => {
  const wrong: string[] = [];
  let photographed = 0;
  let noPicture = 0;
  const write = (e: Entry) => {
    const sp = species.get(e.id);
    const own = OWN[e.id];
    const pic = PICTURE_OF(e.id);
    const size = sp ? `${sp.height[0]}–${sp.height[1]} m tall` : own?.size ?? sizeOf(e.id, e.name);
    const match = PICS[pic]?.look ?? own?.match;
    const how = sp ? (sp.form.kind === 'aquatic' ? 'Rises, falls and rocks on the ripples, more in a gust.' : stem(sp.height[1])) : moves(e.id, e.name, own);
    const code = codeOf(e.id, own);
    if (!size || !match || !how) wrong.push(`${e.id}: no ${!size ? 'size' : !match ? 'look' : 'movement'}`);
    if (!existsSync(code)) wrong.push(`${e.id}: ${code} does not exist`);
    const real = cut.has(e.id);
    if (real) photographed++;
    if (!PICS[pic]) noPicture++;
    const picture = PICS[pic] ? `[${pic}](references/pictures/${pic}.jpg)${pic === e.id ? '' : ' (shared)'}` : '**none yet**';
    return `- **${e.name}** (\`${e.id}\`)${sp ? ` *${sp.latin}*` : ''}: ${size}\n  - Look: ${match}. Picture: ${picture}.${real ? ' Petals cut from the photograph.' : ''}\n  - Movement: ${how}\n  - Code: [${code}](${code})`;
  };
  const shelves = [...new Set(ENTRIES.map((e) => `${e.group}: ${e.shelf}`))];
  const body = shelves.map((s) => `## ${s}\n\n${ENTRIES.filter((e) => `${e.group}: ${e.shelf}` === s).map(write).join('\n')}`).join('\n\n');
  const src = movement.sources as Record<string, { title: string; url: string }>;
  type V = { value: number | number[]; unit: string; how: string; from: string[] };
  const maths = Object.entries(movement.kinds as unknown as Record<string, { maths: string[]; values: Record<string, V> }>).map(([k, v]) =>
    `### ${cap(k)}\n\n${v.maths.map((m) => `- ${m}`).join('\n')}\n\n| Figure | Value | How we know | From |\n|---|---|---|---|\n${Object.entries(v.values).map(([a, x]) => `| ${a} | ${[x.value].flat().join(' – ')} ${x.unit} | ${x.how} | ${x.from.map((f) => { if (!src[f]) wrong.push(`${k} ${a}: no source ${f}`); return src[f]?.url ? `[${src[f].title}](${src[f].url})` : src[f]?.title; }).join('; ')} |`).join('\n')}`).join('\n\n');
  writeFileSync('PLAN.md', `# The plan, object by object

*Written by \`tools/plan.ts\`. Change the files it reads, not this page.*

Everything in the garden, ${ENTRIES.length} objects: how big the real thing is, the picture it is checked against, how it
moves and by what maths, and the code that draws it. The game reads the same files as this page:

| What | Where it is kept | What reads it |
|---|---|---|
| Pictures, with makers and licences | \`references/\` | The catalogue, beside each object |
| Petals and leaves cut from photographs | \`assets/petals/\` | \`src/render/petalSheet.ts\` |
| Stone, wood, bark, fur and feathers cut from photographs | \`assets/surfaces/\` | \`src/render/surface.ts\` |
| Figures and maths of movement | \`assets/movement/movement.json\` | \`src/core/movement.ts\`, then each creature and plant |
| Size, form and colour of each flower | \`src/world/species/\` | \`src/world/flowers.ts\` |

## Where it stands

- ${ENTRIES.length} objects have a size, a look and a movement written here.
- ${ENTRIES.length - noPicture} are checked against a photograph; ${noPicture} still without one (free photo libraries were turning requests away).
- ${photographed} flowers have petals cut from their photograph. The rest are shaped by hand from theirs, and most of those wear the veins of a photographed petal (hibiscus for broad petals, sunflower for slim ones).
- Most flowering plants wear leaf veins cut from one of three photographs (broad, smooth, or straight-veined), in their own outline and green.
- Stones, walls, timber, tree trunks, bunnies, ducks and songbirds wear the grain of a photograph (granite, boards, oak bark, fur, feathers) over their own shapes and colours. Butterflies, bees, dragonflies, hummingbirds and fish are still drawn by hand.
- **Next:** the petals of more flowers, and a picture for what has none.

Wings that beat faster than a screen can show are drawn slower, or they would seem to stand still:
above 8 beats a second, the drawn beat is 8 · (f / 8)^0.2. Creatures are drawn a few times life size so that
they can be seen, and flowers a little larger than life. Sizes that are not in the tables at the end are general
knowledge, not looked up.

${body}

# The maths of movement

"Measured" is a published figure, "derived" is worked out from published figures, and "estimated" is judged by eye or scaled from a relative because no figure was found.

${maths}
`);
  console.log(wrong.join('\n') || `OK: ${ENTRIES.length} objects, ${noPicture} without a picture, ${photographed} with photographed petals`);
  process.exit(wrong.length ? 1 : 0);
});
