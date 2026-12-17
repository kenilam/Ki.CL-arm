import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import * as physics from 'arm/physics';
import { finish, PARTS } from 'arm/training/cases';
import { sample } from 'arm/training/cases/sample';

const CASES = path.resolve(import.meta.dirname, '../../training/arm/cases');
const CANDIDATES = path.resolve(
  import.meta.dirname,
  '../../training/.candidates'
);

/** The two steps `make cases` runs this for, with Python measuring each part's tolerance between them (D287). */
const STEPS = {
  candidates: async () => {
    await physics.load();

    const samples = sample();

    mkdirSync(CANDIDATES, { recursive: true });
    Object.entries(PARTS).forEach(([name, part]) => {
      const candidates = part.candidates(samples);

      writeFileSync(
        path.join(CANDIDATES, `${name}.json`),
        JSON.stringify(candidates)
      );
      console.log(`${name}: ${candidates.length} candidates`);
    });
  },
  finish: async () => {
    const tolerances = JSON.parse(
      readFileSync(path.join(CASES, 'tolerances.json'), 'utf8')
    );

    Object.entries(PARTS).forEach(([name, part]) => {
      const cases = finish({
        part,
        candidates: JSON.parse(
          readFileSync(path.join(CANDIDATES, `${name}.json`), 'utf8')
        ),
        tolerance: tolerances[name],
      });

      writeFileSync(
        path.join(CASES, `${name}.json`),
        `${JSON.stringify(cases, null, 2)}\n`
      );
      console.log(`${name}: ${cases.length} cases`);
    });
  },
};

const step = STEPS[process.argv[2] as keyof typeof STEPS];

if (!step) {
  throw new Error('Run cases with candidates or finish');
}

await step();
