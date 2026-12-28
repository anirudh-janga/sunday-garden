// A fingerprint of every plant shape in every season, to prove a change left them alone. Run:
//   npx esbuild tools/perf/seasonfp.ts --bundle --platform=node --outfile=/tmp/sfp.cjs --log-level=error && node /tmp/sfp.cjs > /tmp/seasons.txt
import { buildShape, setPlantSeason } from '../../src/world/flowers';
import { SPECIES } from '../../src/world/flowerSpecies';

for (const season of ['spring', 'summer', 'autumn'] as const) {
  setPlantSeason(season);
  for (const sp of SPECIES) {
    for (let v = 0; v < 3; v++) {
      const sums = buildShape({ kind: 'flower', species: sp.id, variant: v }, SPECIES).map((g) => {
        let h = 0;
        for (const name of Object.keys(g.attributes).sort()) {
          const bits = new Uint32Array((g.attributes[name].array as Float32Array).slice().buffer);
          for (let i = 0; i < bits.length; i++) h = (Math.imul(h, 31) + bits[i]) | 0;
        }
        return (h >>> 0).toString(36);
      });
      console.log(season, sp.id, v, ...sums);
    }
  }
}
