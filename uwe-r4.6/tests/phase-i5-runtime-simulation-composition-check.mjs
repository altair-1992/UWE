import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function loadComposition() {
  const context = { console, JSON, Math, Number, String, Array, Object, Set, Map };
  vm.createContext(context);
  vm.runInContext(read('engine/world-composition.js') + `
    globalThis.__api = {
      resolveUweWorldComposition,
      foundations: UWE_WORLD_FOUNDATIONS,
      modifiers: UWE_WORLD_MODIFIERS
    };
  `, context, { filename: 'world-composition.js' });
  return context.__api;
}

function loadSimulation() {
  const context = {
    console, JSON, Math, Number, String, Array, Object, Set, Map,
    cl: (value, min, max) => Math.max(min, Math.min(max, value)),
    getWorld: S => S.worldConfig || { calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1000 } },
    npcAgeAt: (_S, _id, minute) => 20 + Math.floor(Math.max(0, minute) / (1440 * 365)),
    normalizeNpcDossiers: () => {}
  };
  vm.createContext(context);
  vm.runInContext(read('engine/world-sim.js') + `
    globalThis.__api = { simulateWorldElapsed, simulateSettlementEconomyTick, normalizeWorldSimulation };
  `, context, { filename: 'world-sim.js' });
  return context.__api;
}

const composition = loadComposition();
assert.ok(Object.keys(composition.foundations).length >= 1, 'foundation registry is populated');
assert.ok(Object.keys(composition.modifiers).length >= 1, 'modifier registry is populated');

const validBase = composition.resolveUweWorldComposition({ worldId: 'cultivation', modifiers: [] });
assert.equal(validBase.valid, true, 'known foundation with no modifiers resolves');

const unknownModifier = composition.resolveUweWorldComposition({ worldId: 'cultivation', modifiers: ['i5_missing_modifier'] });
assert.equal(unknownModifier.valid, false, 'unknown modifier is rejected');
assert.ok(unknownModifier.issues.some(issue => issue.code === 'unknown_modifier'));

const requiredModifier = Object.entries(composition.modifiers).find(([, option]) =>
  Array.isArray(option.requires) && option.requires.length
);
assert.ok(requiredModifier, 'at least one modifier declares a prerequisite');
{
  const [id, option] = requiredModifier;
  const missingRequirement = option.requires.find(required => ![id].includes(required));
  assert.ok(missingRequirement, 'fixture has a prerequisite not selected by itself');
  const result = composition.resolveUweWorldComposition({ worldId: 'custom', modifiers: [id] });
  assert.equal(result.valid, false, 'modifier with unmet prerequisite is rejected');
  assert.ok(result.issues.some(issue => issue.code === 'missing_requirement' && issue.requiredId === missingRequirement));
}

const conflictPair = Object.entries(composition.modifiers).find(([id, option]) =>
  (option.conflictsWith || []).some(other => composition.modifiers[other] && other !== id)
);
if (conflictPair) {
  const [id, option] = conflictPair;
  const conflictId = option.conflictsWith.find(other => composition.modifiers[other]);
  const result = composition.resolveUweWorldComposition({ worldId: 'custom', modifiers: [id, conflictId] });
  assert.equal(result.valid, false, 'mutually conflicting modifiers are rejected');
  assert.ok(result.issues.some(issue => issue.code === 'option_conflict'));
} else {
  console.log('NOTE no reciprocal in-registry conflict pair found; conflict fixture skipped');
}
console.log('PASS I5.3 runtime composition: valid baseline, unknown option, prerequisite and conflict resolution');

const simApi = loadSimulation();
const makeState = () => ({
  t: 0,
  char: { loc: 'Test region' },
  rel: {},
  npcRecords: {},
  options: {},
  worldConfig: { id: 'i5-deterministic-world', calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1000 } },
  worldSim: {
    lastSimulatedMinute: 0,
    totalTicks: 0,
    totalEvents: 0,
    events: [],
    history: [],
    factions: {},
    diplomacy: {},
    settlements: {
      town: {
        id: 'town', name: 'Test Town', region: 'Test region',
        population: 1000, prosperity: 50, security: 50, updatedMinute: 0,
        economy: {
          treasury: 0, infrastructure: 0, lastEconomyMinute: 0,
          resources: {
            grain: { stock: 100, productionPerDay: 24, consumptionPerDay: 12, basePrice: 2, price: 2 }
          }
        }
      }
    },
    tradeRoutes: []
  }
});

// A 24-hour interval processes exactly one settlement economy day.
{
  const state = makeState();
  simApi.simulateWorldElapsed(state, 1440, { backgroundSimRate: 24, maxCatchupDays: 14 });
  assert.equal(state.worldSim.totalTicks, 1);
  assert.equal(state.worldSim.settlements.town.economy.resources.grain.stock, 112);
  assert.equal(state.worldSim.settlements.town.economy.lastEconomyMinute, 1440);
  const stockAfterFirstRun = state.worldSim.settlements.town.economy.resources.grain.stock;
  simApi.simulateWorldElapsed(state, 1440, { backgroundSimRate: 24, maxCatchupDays: 14 });
  assert.equal(state.worldSim.totalTicks, 1, 'repeating the same target does not process another tick');
  assert.equal(state.worldSim.settlements.town.economy.resources.grain.stock, stockAfterFirstRun, 'repeating target does not duplicate production');
  console.log('PASS I5.2 runtime idempotency: repeated elapsed target does not duplicate economy production or ticks');
}

// Background simulation off still advances calendar aging and cursor, but does not process economy.
{
  const state = makeState();
  state.npcRecords.npc1 = { id: 'npc1', name: 'Test NPC', age: 20, ageBase: 20, ageAnchorMinute: 0 };
  simApi.simulateWorldElapsed(state, 1440 * 365, { backgroundSim: false });
  assert.equal(state.npcRecords.npc1.age, 21, 'NPC age advances on the world calendar');
  assert.equal(state.worldSim.lastSimulatedMinute, 1440 * 365);
  assert.equal(state.worldSim.totalTicks, 0, 'background ticks remain disabled');
  assert.equal(state.worldSim.settlements.town.economy.resources.grain.stock, 100, 'economy remains untouched while background simulation is disabled');
  console.log('PASS I5.2 runtime background toggle: aging continues while economy/background ticks remain disabled');
}

// A stale/backward time request must not rewind the simulation cursor or NPC age.
{
  const state = makeState();
  state.npcRecords.npc1 = { id: 'npc1', name: 'Test NPC', age: 20, ageBase: 20, ageAnchorMinute: 0 };
  simApi.simulateWorldElapsed(state, 1440 * 365, { backgroundSimRate: 24, maxCatchupDays: 1 });
  const cursor = state.worldSim.lastSimulatedMinute;
  const ticks = state.worldSim.totalTicks;
  const stock = state.worldSim.settlements.town.economy.resources.grain.stock;
  assert.equal(state.npcRecords.npc1.age, 21);
  simApi.simulateWorldElapsed(state, 0, { backgroundSimRate: 24, maxCatchupDays: 1 });
  assert.equal(state.worldSim.lastSimulatedMinute, cursor, 'backward request cannot rewind simulation cursor');
  assert.equal(state.worldSim.totalTicks, ticks, 'backward request cannot make processed ticks eligible again');
  assert.equal(state.worldSim.settlements.town.economy.resources.grain.stock, stock, 'backward request cannot reverse or duplicate economy');
  assert.equal(state.npcRecords.npc1.age, 21, 'backward request cannot reduce NPC age');
  console.log('PASS I5.2 runtime monotonicity: stale target cannot rewind cursor, NPC age or settlement economy');
}

// Catch-up cap bounds work even when the requested elapsed interval is much larger.
{
  const state = makeState();
  simApi.simulateWorldElapsed(state, 1440 * 10, { backgroundSimRate: 24, maxCatchupDays: 1 });
  assert.equal(state.worldSim.totalTicks, 1, 'one-day catch-up cap processes no more than one 24-hour tick');
  assert.equal(state.worldSim.settlements.town.economy.lastEconomyMinute, 1440 * 10, 'the most recent allowed catch-up tick is selected');
  console.log('PASS I5.2 runtime catch-up bound: ten elapsed days with a one-day cap processes one final tick');
}

// Independent identical states produce identical deterministic outputs.
{
  const first = makeState(), second = makeState();
  const a = simApi.simulateWorldElapsed(first, 1440 * 3, { backgroundSimRate: 24, maxCatchupDays: 14 });
  const b = simApi.simulateWorldElapsed(second, 1440 * 3, { backgroundSimRate: 24, maxCatchupDays: 14 });
  assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  assert.deepEqual(JSON.parse(JSON.stringify(first.worldSim)), JSON.parse(JSON.stringify(second.worldSim)));
  console.log('PASS I5.2 runtime determinism: identical seeded worlds produce identical simulation records and state');
}

console.log('I5 runtime simulation and composition checks complete.');
