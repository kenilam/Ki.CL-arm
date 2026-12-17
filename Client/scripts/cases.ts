import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import * as physics from 'arm/physics';
import { finish, type Part, PARTS } from 'arm/training/cases';
import { sample } from 'arm/training/cases/sample';

const CASES = path.resolve(import.meta.dirname, '../../training/arm/cases');
const CANDIDATES = path.resolve(
  import.meta.dirname,
  '../../training/.candidates'
);

const parts: [string, Part<unknown, unknown>][] = Object.entries(PARTS);

/** The two steps `make cases` runs this for, with Python measuring each part's tolerance between them (D287). Cases are written once (D285): only a part with no file in `training/arm/cases` gets candidates, so deleting a part's file writes it again. */
const STEPS = {
  candidates: async () => {
    const missing = parts.filter(([name]) => {
      return !existsSync(path.join(CASES, `${name}.json`));
    });

    if (!missing.length) {
      throw new Error(
        "Every part has its cases; delete a part's file in training/arm/cases to write it again"
      );
    }

    await physics.load();

    const samples = sample();

    rmSync(CANDIDATES, { recursive: true, force: true });
    mkdirSync(CANDIDATES, { recursive: true });
    missing.forEach(([name, part]) => {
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

    parts
      .filter(([name]) => {
        return existsSync(path.join(CANDIDATES, `${name}.json`));
      })
      .forEach(([name, part]) => {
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
