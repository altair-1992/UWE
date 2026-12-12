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
  const rgsCalls = [];
  const context = {
    console, JSON, Math, Number, String, Array, Object, Set, Map,
    cl: (value, min, max) => Math.max(min, Math.min(max, value)),
    getWorld: S => S.worldConfig || { calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1000 } },
    normalizeNpcDossiers: () => {},
    rgsRunSocialSimulationCycle: (_state, options) => {
      rgsCalls.push(options);
      return { ok:true, processedEvents:2, reactionsCreated:3, cursor:'rgs-cursor-2', cycles:1 };
    }
  };
  vm.createContext(context);
  vm.runInContext(read('engine/world-sim.js') + `
    globalThis.__api = { simulateWorldElapsed, simulateSettlementEconomyTick, normalizeWorldSimulation };
  `, context, { filename: 'world-sim.js' });
  return { ...context.__api, rgsCalls };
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
{
  const guided = Object.entries(composition.modifiers).find(([id]) => {
    const result = composition.resolveUweWorldComposition({ worldId: 'cultivation', modifiers: [id] });
    return result.issues.some(issue => issue.code === 'guided_compatibility' && issue.severity === 'warning');
  });
  assert.ok(guided, 'modifier registry contains a guided compatibility example');
  const result = composition.resolveUweWorldComposition({ worldId: 'cultivation', modifiers: [guided[0]] });
  assert.equal(result.valid, true, 'guided compatibility remains allowed');
  assert.ok(result.warnings.length > 0, 'guided compatibility is surfaced as a warning');
}

// I5.3 — full foundation/modifier compatibility matrix. Every registered pair
// must produce the compatibility severity declared by the modifier metadata.
{
  let checked = 0;
  for (const [worldId] of Object.entries(composition.foundations)) {
    for (const [modifierId, modifier] of Object.entries(composition.modifiers)) {
      const result = composition.resolveUweWorldComposition({ worldId, modifiers: [modifierId] });
      const compatible = modifier.compatibleWorlds === '*' ||
        (Array.isArray(modifier.compatibleWorlds) && modifier.compatibleWorlds.includes(worldId));
      const issue = result.issues.find(item => item.optionId === modifierId &&
        ['guided_compatibility','blocked_compatibility'].includes(item.code));
      if (compatible) {
        assert.equal(issue, undefined, `compatible pair ${worldId}/${modifierId} has no compatibility warning`);
      } else if (modifier.compatibilityMode === 'blocked') {
        assert.equal(issue?.code, 'blocked_compatibility', `blocked pair ${worldId}/${modifierId} is an error`);
        assert.equal(result.valid, false, `blocked pair ${worldId}/${modifierId} cannot resolve`);
      } else {
        assert.equal(issue?.code, 'guided_compatibility', `guided pair ${worldId}/${modifierId} is a warning`);
        assert.ok(!result.issues.some(item => item.optionId === modifierId && item.code === 'blocked_compatibility'), `guided pair ${worldId}/${modifierId} is not blocked by compatibility`);
      }
      checked += 1;
    }
  }
  assert.ok(checked >= 100, 'compatibility matrix covers a broad set of foundation/modifier pairs');
  console.log(`PASS I5.3 compatibility matrix: ${checked} foundation/modifier pairs checked against declared policy`);
}

// Overrides suppress the overridden option's active mechanics and directives;
// both selected IDs remain visible so the UI can explain the composition.
{
  composition.modifiers.i5_override_base = {
    id: 'i5_override_base', name: 'Base Rule', compatibleWorlds: '*',
    addsMechanics: ['base_rule_active'], ruleDirectives: ['Base rule directive.']
  };
  composition.modifiers.i5_override_replacement = {
    id: 'i5_override_replacement', name: 'Replacement Rule', compatibleWorlds: '*',
    overrides: ['i5_override_base'], addsMechanics: ['replacement_rule_active'],
    ruleDirectives: ['Replacement rule directive.']
  };
  const result = composition.resolveUweWorldComposition({
    worldId: 'custom', modifiers: ['i5_override_base', 'i5_override_replacement']
  });
  assert.equal(result.valid, true, 'an explicit override resolves without a false conflict');
  assert.ok(result.selection.modifiers.includes('i5_override_base'), 'original selection remains inspectable');
  assert.ok(result.overriddenIds.includes('i5_override_base'), 'overridden ID is reported');
  assert.ok(result.mechanics.includes('replacement_rule_active'));
  assert.ok(!result.mechanics.includes('base_rule_active'), 'overridden mechanics are inactive');
  assert.ok(result.rules.includes('Replacement rule directive.'));
  assert.ok(!result.rules.includes('Base rule directive.'), 'overridden directives are inactive');
  delete composition.modifiers.i5_override_base;
  delete composition.modifiers.i5_override_replacement;
  console.log('PASS I5.3 override semantics: overridden options remain inspectable but contribute no active mechanics or directives');
}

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

// Trade-route transfer is bounded by available stock and is idempotent per processed minute.
{
  const state = makeState();
  state.worldSim.settlements.other = {
    id: 'other', name: 'Other Town', region: 'Test region', population: 500,
    prosperity: 50, security: 50, updatedMinute: 0,
    economy: { treasury: 0, infrastructure: 0, lastEconomyMinute: 0, resources: {
      grain: { stock: 0, productionPerDay: 0, consumptionPerDay: 0, basePrice: 2, price: 2 }
    } }
  };
  state.worldSim.settlements.town.economy.resources.grain.productionPerDay = 0;
  state.worldSim.settlements.town.economy.resources.grain.consumptionPerDay = 0;
  state.worldSim.tradeRoutes = [{
    id: 'grain-route', fromId: 'town', toId: 'other', resourceId: 'grain',
    quantityPerDay: 20, active: true, lastTradeMinute: 0
  }];
  simApi.simulateWorldElapsed(state, 1440, { backgroundSimRate: 24 });
  assert.equal(state.worldSim.settlements.town.economy.resources.grain.stock, 80);
  assert.equal(state.worldSim.settlements.other.economy.resources.grain.stock, 20);
  simApi.simulateWorldElapsed(state, 1440, { backgroundSimRate: 24 });
  assert.equal(state.worldSim.settlements.town.economy.resources.grain.stock, 80);
  assert.equal(state.worldSim.settlements.other.economy.resources.grain.stock, 20);
  console.log('PASS I5.2 runtime trade route: transfers only available stock and does not repeat for an already processed minute');
}

// Resource depletion emits a confirmed shortage record and never makes stock negative.
{
  const state = makeState();
  const grain = state.worldSim.settlements.town.economy.resources.grain;
  grain.stock = 5;
  grain.productionPerDay = 0;
  grain.consumptionPerDay = 12;
  const generated = simApi.simulateWorldElapsed(state, 1440, { backgroundSimRate: 24 });
  assert.equal(grain.stock, 0);
  assert.ok(generated.some(event => event.kind === 'economic_shortage' && event.canonStatus === 'confirmed'));
  console.log('PASS I5.2 runtime resource depletion: shortage is recorded and stock is clamped at zero');
}

// Opted-in NPC development advances only along the configured progression order.
{
  const state = makeState();
  state.worldConfig.progression = { stages: [
    { id: 'novice', name: 'Novice' },
    { id: 'adept', name: 'Adept' },
    { id: 'master', name: 'Master' }
  ] };
  state.npcRecords.npc1 = {
    id: 'npc1', name: 'Training NPC', status: 'Active', ageBase: 20, ageAnchorMinute: 0,
    development: {
      enabled: true, stageId: 'novice', trainingHoursPerDay: 16,
      requiredHoursPerStage: 15, aptitude: 100, discipline: 100,
      progress: 0, lastTickMinute: 0
    }
  };
  const generated = simApi.simulateWorldElapsed(state, 1440, { backgroundSimRate: 24 });
  assert.equal(state.npcRecords.npc1.development.stageId, 'adept');
  assert.equal(state.npcRecords.npc1.progression, 'Adept');
  assert.ok(generated.some(event => event.kind === 'npc_breakthrough' && event.actorId === 'npc1'));
  console.log('PASS I5.2 runtime NPC development: enabled training advances to the next configured stage and records provenance');
}

// World elapsed-time integration advances the campaign-owned RGS social cycle once.
{
  const state = makeState();
  state.rgs = { socialSimulation: {} };
  const callsBefore = simApi.rgsCalls.length;
  simApi.simulateWorldElapsed(state, 1440, {
    backgroundSimRate: 24,
    rgsMaxEventsPerCycle: 7,
    rgsMaxReactionsPerCycle: 9,
    rgsMaxCascadeObservers: 11
  });
  assert.equal(simApi.rgsCalls.length, callsBefore + 1, 'RGS social cycle is invoked once for the elapsed-time operation');
  const options = simApi.rgsCalls.at(-1);
  assert.equal(options.maxEvents, 7);
  assert.equal(options.maxReactions, 9);
  assert.equal(options.maxCascadeObservers, 11);
  assert.equal(options.timestamp, '1440');
  assert.equal(state.rgs.socialSimulation.lastWorldMinute, 1440);
  assert.deepEqual(JSON.parse(JSON.stringify(state.rgs.socialSimulation.lastWorldCycleSummary)), {
    processedEvents: 2, reactionsCreated: 3, cursor: 'rgs-cursor-2', cycles: 1
  });
  const callsAfterEnabled = simApi.rgsCalls.length;
  simApi.simulateWorldElapsed(state, 2880, {
    backgroundSimRate: 24,
    relationshipSocialSimulation: false
  });
  assert.equal(simApi.rgsCalls.length, callsAfterEnabled, 'RGS cycle can be explicitly disabled');
  console.log('PASS I5.4 runtime RGS bridge: bounded cycle options, timestamp and summary persist; explicit disable is respected');
}

console.log('I5 runtime simulation and composition checks complete.');
