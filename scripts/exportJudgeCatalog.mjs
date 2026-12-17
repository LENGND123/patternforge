import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROBLEMS } from '../src/data/patternForgeData.ts';
import { resolveSignature } from '../src/utils/languageTemplates.ts';

const here = dirname(fileURLToPath(import.meta.url));
const hiddenPath = resolve(here, '../server/hiddenCases.json');
const outPath = resolve(here, '../api/judge-catalog.json');

const hiddenByProblem = JSON.parse(readFileSync(hiddenPath, 'utf8'));

const catalog = {};
for (const problem of PROBLEMS) {
  const sig = resolveSignature(problem);
  const visibleCases = problem.testCases.map((tc) => ({
    id: tc.id,
    args: tc.args,
    expected: tc.expected,
    hidden: false,
  }));
  const hiddenCases = (hiddenByProblem[problem.id] ?? []).map((hc) => ({
    id: hc.id,
    args: hc.args,
    expected: hc.expected,
    hidden: true,
  }));

  catalog[problem.id] = {
    patternId: problem.patternId,
    fnName: problem.fnName,
    xpReward: problem.xpReward,
    paramTypes: sig.paramTypes,
    returnType: sig.returnType,
    compareMode: problem.compareMode ?? 'exact',
    testCases: [...visibleCases, ...hiddenCases],
  };
}

writeFileSync(outPath, JSON.stringify(catalog));
console.log(`Exported ${Object.keys(catalog).length} problems (with server-only hidden cases) to ${outPath}`);
