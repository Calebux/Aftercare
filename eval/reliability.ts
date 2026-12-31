import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

type CaseTrials = { id: string; passed: number; trials: number };

// pass^k (tau-bench, https://arxiv.org/abs/2406.12045): the chance that k trials of the same case all pass.
// C(passed, k) / C(trials, k) is the unbiased estimate for one case; cases are weighted equally.
export function passHatK(cases: CaseTrials[], k: number): number {
  if (!cases.length) throw new Error('No cases to score.');
  if (!Number.isInteger(k) || k < 1 || cases.some(c => c.trials < k)) throw new Error('k must be between 1 and the number of trials per case.');
  const perCase = cases.map(c => Array.from({ length: k }, (_, i) => Math.max(0, c.passed - i) / (c.trials - i)).reduce((a, b) => a * b, 1));
  return perCase.reduce((a, b) => a + b, 0) / cases.length;
}

// Reads the committed first-run results only: no model calls, and nothing is written.
export function reliabilityTable(roots: string[]): string {
  return [
    '| Suite | Trials passed | pass^1 | pass^2 | pass^3 | Cases not passing every trial |', '| --- | --- | --- | --- | --- | --- |',
    ...roots.map(root => {
      const { cases } = JSON.parse(readFileSync(`${root}/results.json`, 'utf8')) as { cases: CaseTrials[] };
      const sum = (key: 'passed' | 'trials') => cases.reduce((n, c) => n + c[key], 0);
      const missed = cases.filter(c => c.passed < c.trials).map(c => `${c.id} (${c.passed}/${c.trials})`);
      return `| ${root.split('/').pop()} | ${sum('passed')}/${sum('trials')} | ${[1, 2, 3].map(k => passHatK(cases, k).toFixed(2)).join(' | ')} | ${missed.join(', ') || 'none'} |`;
    }),
  ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(reliabilityTable(['eval/holdout-v1', 'eval/holdout-v2', 'eval/holdout-v3']));
}
