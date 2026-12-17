import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROBLEMS } from '../src/data/patternForgeData.ts';
import { resolveSignature } from '../src/utils/languageTemplates.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, '../api/judge-catalog.json');

const catalog = {};
for (const problem of PROBLEMS) {
  const sig = resolveSignature(problem);
  catalog[problem.id] = {
    fnName: problem.fnName,
    paramTypes: sig.paramTypes,
    returnType: sig.returnType,
    compareMode: problem.compareMode ?? 'exact',
    testCases: problem.testCases.map((tc) => ({
      id: tc.id,
      args: tc.args,
      expected: tc.expected,
      hidden: Boolean(tc.hidden),
    })),
  };
}

writeFileSync(outPath, JSON.stringify(catalog));
console.log(`Exported ${Object.keys(catalog).length} problems to ${outPath}`);
