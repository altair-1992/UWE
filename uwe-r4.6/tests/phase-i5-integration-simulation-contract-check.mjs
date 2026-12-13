import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const composition = read('engine/world-composition.js');
const simulation = read('engine/world-sim.js');
const storage = read('core/storage.js');
const saveIO = read('app/save-io.js');

// I5.1 — authoritative system boundaries and integration entry points.
assert.match(composition, /const UWE_WORLD_FOUNDATIONS\s*=/, 'canonical foundation registry exists');
assert.match(composition, /const UWE_WORLD_MODIFIERS\s*=/, 'canonical modifier registry exists');
assert.match(composition, /function resolveUweWorldComposition\(/, 'composition has one explicit resolver');
assert.match(composition, /conflictsWith\s*:/, 'modifier conflict metadata remains represented');
assert.match(composition, /requires\s*:/, 'modifier prerequisite metadata remains represented');
assert.match(composition, /warnings\s*:\s*issues\.filter\(x\s*=>\s*x\.severity\s*===\s*'warning'\)/, 'soft warnings remain distinguishable from blocking issues');
assert.match(saveIO, /async importJSON\(file\)/, 'campaign import has an explicit entry point');
assert.match(saveIO, /prepareCampaignRecords\(/, 'campaign records are prepared before replacement');
assert.match(saveIO, /normalizeState\(data\.state\)/, 'imported campaign state is normalized before replacement');
assert.match(storage, /function replaceCampaignData\(/, 'IndexedDB campaign replacement has a dedicated transaction boundary');
assert.match(storage, /db\.transaction\(stores, 'readwrite'\)/, 'campaign records and revision use a read-write transaction');
assert.match(storage, /UWE_SAVE_CONFLICT/, 'stale campaign writes are surfaced as explicit conflicts');
console.log('PASS I5.1 integration contracts: composition, modifier metadata, import preflight and transactional campaign persistence');

// I5.2 — elapsed simulation boundaries. These are structural assertions;
// deterministic state-level behavior is scheduled for the next test batch.
assert.match(simulation, /function updateNpcAges\(/, 'calendar aging has a dedicated update function');
assert.match(simulation, /function simulateSettlementEconomyTick\(/, 'settlement economy has a dedicated tick');
assert.match(simulation, /function simulateWorldElapsed\(S, targetMinute, cfg = \{\}\)/, 'world simulation exposes a single elapsed-time entry point');
assert.match(simulation, /const requestedTarget = Math\.max\(0, Number\(targetMinute\) \|\| 0\)/, 'requested elapsed target is normalized and cannot be negative');
assert.match(simulation, /const target = Math\.max\(requestedTarget, sim\.lastSimulatedMinute\)/, 'effective elapsed target cannot rewind the simulation cursor');
assert.match(simulation, /const from = sim\.lastSimulatedMinute/, 'tick selection begins at the monotonic simulation cursor');
assert.match(simulation, /updateNpcAges\(S, target\)/, 'calendar aging occurs before optional background simulation');
assert.match(simulation, /cfg\.backgroundSim === false/, 'background simulation can be disabled independently');
assert.match(simulation, /maxCatchupDays/, 'elapsed catch-up work is bounded');
assert.match(simulation, /lastEconomyMinute/, 'settlement economy tracks the last processed minute');
assert.match(simulation, /1000000000000/, 'settlement stock has an explicit upper bound');
console.log('PASS I5.2 simulation boundary contracts: target normalization, aging, background toggle, catch-up cap and bounded economy');

// I5.3 — keep the authoritative mechanics boundary explicit.
assert.match(composition, /ruleDirectives/, 'composition exposes authored rule directives');
assert.match(composition, /addsMechanics/, 'composition records mechanic declarations');
assert.match(composition, /compatibilityNotes/, 'composition exposes compatibility explanations');
assert.match(composition, /warnings:/, 'composition exposes non-blocking warnings');
assert.match(saveIO, /Never import API credentials or provider routing\/model settings/, 'campaign import does not take ownership of provider credentials');
console.log('PASS I5.3 composition boundary contracts: typed declarations and compatibility feedback remain explicit');

const campaignCreation = read('engine/campaign-creation.js');
assert.match(campaignCreation, /mechanics:\[\.\.\.worldComposition\.mechanics\]/, 'resolved mechanic declarations are snapshotted into campaign composition');
assert.match(campaignCreation, /rules:\[\.\.\.worldComposition\.rules\]/, 'composition rules are snapshotted into campaign composition');
assert.match(campaignCreation, /rgsNormalizeState\(freshState\)/, 'new campaign candidate is normalized through the relationship graph system');
assert.match(campaignCreation, /compatibilityNotes:\[\.\.\.\(worldComposition\.compatibilityNotes \|\| \[\]\)\]/, 'compatibility guidance survives campaign construction');
assert.match(campaignCreation, /not proof that a matching executable system is active/, 'AI prompt distinguishes authored guidance from executable runtime effects');
assert.match(campaignCreation, /Do not claim a mechanic has changed campaign state unless a supported engine system performs and validates that transition/, 'AI prompt prohibits unsupported claims of state mutation');
// I5.4 — gameplay skill practice is explicit, transactional and attached to successful turns.
const mechanics = read('engine/mechanics.js');
const turns = read('app/turns.js');
const prompt = read('app/prompt-and-patch.js');
const commands = read('engine/campaign-command-handlers.js');
assert.ok(mechanics.includes('function recordUweGameplaySkillPractice('), 'mechanics exposes a gameplay-to-skill-practice adapter');
assert.ok(mechanics.includes("text.includes('[skill:' + id + ']') || low.includes(name.toLowerCase())"), 'skill practice requires an explicit skill ID or exact skill name');
assert.ok(mechanics.includes('if (!focused && !applied) return [];'), 'non-productive turns cannot award skill practice');
assert.ok(mechanics.includes("ownerId: owner.id, amount: focused ? 5 : 2, source: 'player_gameplay_action:' + actionType"), 'explicitly named skills receive bounded practice with a deterministic action category');
for (const category of ['combat','crafting','social','healing','exploration','investigation','stealth','survival','travel']) assert.ok(mechanics.includes("['" + category + "',"), 'skill practice recognizes the ' + category + ' action category');
assert.ok(mechanics.includes("S?.party?.companions"), 'party companion skill profiles are included in the practice adapter');
assert.ok(turns.includes('processCampaignEvent(this.state, progressionEventId)'), 'completed player turns dispatch progression through the canonical campaign event engine');
assert.ok(commands.includes("registerCampaignEventHandler('gameplay.post_turn.progression'"), 'post-turn progression is registered as a typed campaign event');
assert.ok(commands.includes('recordUweGameplaySkillPractice(S,String(payload.input||\'\'),log)'), 'the typed post-turn handler invokes the gameplay skill-practice adapter');
assert.ok(mechanics.includes('result?.advancementEvent'), 'skill adapter returns mastery advancement events to the turn layer');
assert.ok(mechanics.includes("'skill_mastery:' + String(skill.id) + ':' + String(result.track.level)"), 'mastery thresholds award deterministic skill-specific achievement IDs');
assert.ok(mechanics.includes("'primary_stage:' + frameworkId + ':' + String(c.stage)"), 'authoritative primary breakthroughs award stable stage-specific achievements');
assert.ok(mechanics.includes("source: 'primary_stage_breakthrough'"), 'primary breakthrough achievements retain deterministic provenance');
assert.ok(mechanics.includes('awardUweProgressionAchievement(S, achievementId'), 'gameplay mastery events invoke the explicit achievement adapter');
assert.ok(mechanics.includes("const practiceMilestones = [1, 10, 25, 50]"), 'repeat practice awards bounded deterministic milestones');
assert.ok(mechanics.includes("'skill_practice:' + String(skill.id) + ':sessions_' + threshold"), 'practice milestones use stable skill-specific achievement IDs');
assert.ok(mechanics.includes("event?.type === 'practice' && event.ownerId === owner.id"), 'practice milestones count persisted events for the correct owner');
assert.ok(turns.includes("item?.type === 'stage_advanced'"), 'completed turns detect mastery advancement events');
assert.ok(turns.includes("notify(event.description || (event.metadata?.abilityId ? 'A new ability has been unlocked.' : 'A skill mastery stage advanced.'), 'success')"), 'mastery advancement and ability unlocks produce in-game success notifications');
assert.ok(turns.includes("item?.metadata?.abilityId"), 'newly unlocked abilities are surfaced through gameplay notifications');
assert.ok(prompt.includes('canUweCharacterUseAbility(c.characterProfile, a.id)'), 'narration receives authoritative ability availability');
assert.ok(prompt.includes('Only use abilities marked AVAILABLE'), 'locked abilities are explicitly prohibited in narration');
const paint = read('app/paint.js');
assert.ok(paint.includes("id: 'PROGRESSION', label: 'PROGRESSION'"), 'Status includes a dedicated progression view');
assert.ok(paint.includes("getUweProgressionHistory(S, { ownerId: selectedOwner, limit: 30 })"), 'progression view filters history by selected character');
assert.ok(paint.includes("id: 'gp-skill-mastery'"), 'progression view renders per-skill mastery progress');
assert.ok(paint.includes("id: 'gp-ability-unlocks'"), 'progression view renders ability availability and requirements');
assert.ok(paint.includes("id: 'gp-progression-history'"), 'progression view renders advancement history');
console.log('PASS I5.4 gameplay progression: explicit skill attribution and completed-turn integration');
console.log('NOTE: these source contracts do not prove all modifier combinations, deterministic runtime outcomes, live providers, or physical-device behavior.');
