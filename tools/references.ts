// Writes references/README.md from references/pictures.json, and checks that every flower has a picture and
// every picture a file. Run after changing the list:
//   npx esbuild tools/references.ts --bundle --platform=node --outfile=/tmp/references.cjs --log-level=error && node /tmp/references.cjs
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import pictures from '../references/pictures.json';
import { SPECIES } from '../src/world/flowerSpecies';
import { REGIONS } from '../src/world/regions';

type Picture = (typeof pictures)['aster'];
const list = Object.entries(pictures as Record<string, Picture>);
const flowers = new Map(SPECIES.map((s) => [s.id, s]));
const OTHERS: [string, RegExp][] = [
  ['Climbers', /^vine-/], ['Trees', /^tree-/], ['Small things on the ground and in the water', /^(clover|mushrooms|reeds)$/],
  ['Butterflies', /^butterfly-/], ['Bees, dragonflies and glow-worms', /^(bee|dragonfly|fireflies)/], ['Birds', /^(bird|hummingbird|duck)/], ['Rabbit and koi', /^(bunny|fish)/],
];
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/([_*[\]<>])/g, '\\$1');
const table = (title: string, rows: [string, Picture][]) =>
  `## ${title}\n\n| Picture | What to look at | By | Licence | Source |\n|---|---|---|---|---|\n${rows
    .map(([id, p]) => `| [${flowers.get(id)?.name ?? id}](pictures/${id}.jpg) (*${p.shows}*) | ${cell(p.look)} | ${cell(p.by)} | ${p.licence} | [page](https://www.inaturalist.org/observations/${p.page}) |`)
    .join('\n')}\n`;

const wrong = [
  ...SPECIES.filter((s) => !(s.id in pictures)).map((s) => `no picture for ${s.id}`),
  ...list.filter(([id]) => !existsSync(`references/pictures/${id}.jpg`)).map(([id]) => `no file for ${id}`),
  ...readdirSync('references/pictures').filter((f) => !(f.replace('.jpg', '') in pictures)).map((f) => `${f} is not in the list`),
];
const parts = [
  ...REGIONS.map((r) => table(`Flowers: ${r.name}`, list.filter(([id]) => flowers.get(id)?.region === r.key))),
  ...OTHERS.map(([title, is]) => table(title, list.filter(([id]) => !flowers.has(id) && is.test(id)))),
];
writeFileSync('references/README.md', `# Reference pictures

Photographs of the real things, kept so that what we draw is right. **They are for looking at only.**
A few are cut from: the petals of some flowers are taken straight from their photograph (\`assets/petals/\`,
by \`tools/petals.py\`), and \`photo-credits.txt\` on the site credits their makers. The built site does not include this folder. Study the shapes, then draw
your own. The [catalogue](../catalogue.html) shows each photograph beside the object drawn from it.

## Rules for adding one

- This repository is public, so a picture goes in only if its licence lets anybody share it: public domain, CC0, CC BY or CC BY-SA. If it says "all rights reserved", or says nothing, leave it out.
- Choose one that shows the shape plainly, with no people in it.
- Make it 640 pixels on the long side and leave out the camera data, which can hold a location.
- Add it to \`pictures.json\` (what it shows, who made it, the licence, the page it came from, and what to look at), then run \`tools/references.ts\`, which writes this page.

These pictures were made smaller; nothing else was changed. All came from iNaturalist, and each licence was
read there on 28 December 2026. Licence texts: [CC0](https://creativecommons.org/publicdomain/zero/1.0/),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The names of living things are the ones iNaturalist uses, so a few differ from the older names in the game.
Where a garden variety has no good free photograph, the picture is of its nearest wild relative.
Things people make (the cottage, fences, bench, bridge and so on) have no pictures here yet.

${parts.join('\n')}`);
console.log(wrong.join('\n') || `OK: ${list.length} pictures`);
process.exit(wrong.length ? 1 : 0);
