import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

// I5.5: player-facing diagnostics expose operational counts and cursor state,
// never private/secret relationship payloads.
const paint = read('app/paint.js');
for (const label of [
  'SIMULATION DIAGNOSTICS',
  'Processed ticks',
  'Pending relationship events',
  'Simulation cursor lag',
  'Last relationship cycle'
]) assert.ok(paint.includes(label), `World panel is missing diagnostic: ${label}`);
assert.match(paint, /Array\.isArray\(S\.rgs\?\.pendingEvents\)/, 'pending relationship queue is read safely');
assert.match(paint, /simulationLagMinutes = Math\.max\(0,/, 'displayed lag cannot become negative');
const diagnosticStart = paint.indexOf('SIMULATION DIAGNOSTICS');
const diagnosticEnd = paint.indexOf('WORLD HISTORY & CAUSAL TIMELINE', diagnosticStart);
assert.ok(diagnosticStart >= 0 && diagnosticEnd > diagnosticStart);
const diagnosticBlock = paint.slice(diagnosticStart, diagnosticEnd);
assert.doesNotMatch(diagnosticBlock, /pendingEvents\.map|eventJournal\.map|\.payload|\.description/, 'diagnostics do not render event payloads or private content');
console.log('PASS I5.5 player diagnostics: cursor, queue and cycle summaries are visible without rendering event payloads');

// I5.6: large-world bounded-work profile. The fixture intentionally stresses
// known NPCs, settlement resources and trade routes while catch-up is capped.
const context = {
  console, JSON, Math, Number, String, Array, Object, Set, Map,
  cl: (value, min, max) => Math.max(min, Math.min(max, value)),
  getWorld: S => S.worldConfig || { calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1000 }, progression: { stages: [] } },
  normalizeNpcDossiers: () => {}
};
vm.createContext(context);
vm.runInContext(read('engine/world-sim.js') + `
  globalThis.__api = { simulateWorldElapsed, normalizeWorldSimulation };
`, context, { filename: 'world-sim.js' });

const state = {
  t: 0,
  char: { name: 'Player', loc: 'Performance Region' },
  options: { faction: 'Test Faction' },
  worldConfig: {
    id: 'i5-performance-fixture',
    calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1000 },
    progression: { stages: [] }
  },
  rel: {},
  npcRecords: {},
  worldSim: { lastSimulatedMinute: 0, settlements: {}, factions: {}, tradeRoutes: [] }
};

for (let i = 0; i < 400; i++) {
  const id = `npc_${i}`;
  state.rel[id] = { name: `Known NPC ${i}`, role: 'acquaintance', status: 'Active' };
  state.npcRecords[id] = { id, name: `Known NPC ${i}`, age: 20, ageBase: 20, ageAnchorMinute: 0, status: 'Active' };
}
for (let i = 0; i < 30; i++) {
  const id = `settlement_${i}`;
  state.worldSim.settlements[id] = {
    id, name: `Settlement ${i}`, region: 'Performance Region',
    population: 10000 + i, prosperity: 50, security: 50, updatedMinute: 0,
    economy: {
      treasury: 1000, infrastructure: 20, lastEconomyMinute: 0,
      resources: {
        grain: { stock: 10000, productionPerDay: 24, consumptionPerDay: 12, basePrice: 2, price: 2 },
        timber: { stock: 5000, productionPerDay: 8, consumptionPerDay: 5, basePrice: 4, price: 4 },
        ore: { stock: 2500, productionPerDay: 4, consumptionPerDay: 3, basePrice: 7, price: 7 }
      }
    }
  };
}
for (let i = 0; i < 100; i++) {
  const from = `settlement_${i % 30}`;
  const to = `settlement_${(i * 7 + 3) % 30}`;
  if (from === to) continue;
  state.worldSim.tradeRoutes.push({
    id: `route_${i}`, name: `Route ${i}`, fromId: from, toId: to,
    resourceId: ['grain', 'timber', 'ore'][i % 3],
    quantityPerDay: 2 + (i % 5), active: true, lastTradeMinute: 0
  });
}
const expectedNpcCount = Object.keys(state.rel).length;
const oneYear = 1440 * 365;
const started = Date.now();
const generated = context.__api.simulateWorldElapsed(state, oneYear, {
  backgroundSim: true,
  backgroundSimRate: 6,
  maxCatchupDays: 2,
  relationshipSocialSimulation: false
});
const elapsedMs = Date.now() - started;
assert.equal(state.worldSim.totalTicks, 8, 'two-day cap at six-hour intervals processes exactly eight ticks');
assert.equal(state.worldSim.lastSimulatedMinute, oneYear, 'simulation cursor records the requested world time');
assert.equal(Object.keys(state.rel).length, expectedNpcCount, 'simulation does not invent permanent NPCs');
assert.ok(state.worldSim.events.length <= 120, 'activity feed remains bounded');
assert.ok(state.worldSim.history.length <= 500, 'confirmed chronicle remains bounded');
assert.ok(generated.length <= 8 * 3, 'generated records remain proportional to bounded tick count');
for (const settlement of Object.values(state.worldSim.settlements)) {
  for (const resource of Object.values(settlement.economy.resources)) {
    assert.ok(Number.isFinite(resource.stock) && resource.stock >= 0 && resource.stock <= 1_000_000_000_000);
    assert.ok(Number.isFinite(resource.price) && resource.price > 0);
  }
}
for (const route of state.worldSim.tradeRoutes) assert.equal(route.lastTradeMinute, oneYear - (oneYear % 360));
assert.ok(elapsedMs < 15000, `large-world bounded simulation exceeded generous 15s CI budget (${elapsedMs}ms)`);
console.log(`PASS I5.6 large-world profile: 400 NPCs, 30 settlements, 90 resource stocks, ${state.worldSim.tradeRoutes.length} routes, 8 bounded ticks in ${elapsedMs}ms; ${generated.length} generated records`);

const tenYears = oneYear * 10;
const longStarted = Date.now();
const longGenerated = context.__api.simulateWorldElapsed(state, tenYears, {
  backgroundSim: true,
  backgroundSimRate: 6,
  maxCatchupDays: 90,
  relationshipSocialSimulation: false
});
const longElapsedMs = Date.now() - longStarted;
assert.equal(state.worldSim.totalTicks, 368, 'the additional 90-day catch-up window processes exactly 360 ticks');
assert.equal(state.worldSim.lastSimulatedMinute, tenYears, 'ten-year simulation reaches the requested world time');
assert.equal(state.npcRecords.npc_0.age, 30, 'NPC calendar aging spans the full ten-year interval despite capped background catch-up');
assert.ok(state.worldSim.events.length <= 120 && state.worldSim.history.length <= 500, 'long-running simulation retains bounded activity and chronicle collections');
assert.ok(longGenerated.length <= 360 * 3, 'long-run generated records remain bounded by the capped tick count');
assert.ok(longElapsedMs < 15000, `ten-year large-world catch-up exceeded generous 15s CI budget (${longElapsedMs}ms)`);
console.log(`PASS I5.6 long-run profile: 10 in-world years, 90-day catch-up cap, 360 ticks, ${longElapsedMs}ms; ${longGenerated.length} generated records`);

