import assert from 'node:assert/strict';
import { Harbor } from '../assets/scripts/Harbor.ts';
import { act, advanceSteps, createRun } from '../assets/scripts/core/simulation.ts';
import { pilot } from '../assets/scripts/core/race.ts';
import { CASES } from '../assets/scripts/core/cases.ts';

// Use the offline settlement path so both test environments reopen the same save format.
export async function campaignSave(clears) {
  const records = new Map();
  const harbor = new Harbor(
    {
      read: (key) => records.get(key),
      write: async (key, value) => records.set(key, structuredClone(value)),
    },
    () => {},
  );
  for (let level = 1; level <= clears; level++) {
    const run = createRun({ mode: 'campaign', level });
    while (run.phase === 'running' && run.ticks < 4500) {
      for (const action of pilot(run)) act(run, action);
      advanceSteps(run, 1);
    }
    assert.equal(run.phase, 'won');
    await harbor.settle(run);
    assert.equal(harbor.unlocked, Math.min(level + 1, CASES.length));
  }
  return records;
}
