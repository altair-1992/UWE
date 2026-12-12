import fs from 'node:fs';
import assert from 'node:assert/strict';
const source=fs.readFileSync(new URL('../main.js',import.meta.url),'utf8');
const block=source.slice(source.indexOf('const topics = ['),source.indexOf('const stageNames ='));
const ids=[...block.matchAll(/id:'([^']+)'/g)].map(x=>x[1]);
assert.deepEqual(ids,['foundation','modifiers','premise','archetype','identity','progression','starting_situation','advantages','narrative','review']);
assert.match(source,/foundation:\s*\(\)\s*=>\s*\{[\s\S]*?renderWorldFoundationPicker\(draft\)[\s\S]*?renderUniversalSettingsCard/);
assert.match(source,/modifiers:\s*\(\)\s*=>\s*\{[\s\S]*?renderWorldModifierPicker\(draft\)/);
assert.match(source,/premise:\s*\(\)\s*=>\s*\{[\s\S]*?renderStoryPremisePicker\(draft\)[\s\S]*?renderCampaignObjectivePicker/);
assert.match(source,/stageRenderers\.starting_situation\s*=\s*\(\)\s*=>\s*\{\s*stageRenderers\.location\(\);\s*stageRenderers\.origin\(\);\s*stageRenderers\.bonds\(\);[\s\S]*?wrapCreationSection\('starting-affiliations'[\s\S]*?wrapCreationSection\('starting-resources'[\s\S]*?wrapCreationSection\('starting-companions'[\s\S]*?wrapCreationSection\('starting-relationships'[\s\S]*?stageRenderers\.opening\(\);/);
assert.match(source,/stageRenderers\.advantages\s*=\s*\(\)\s*=>\s*appendNonNull\(panel,[\s\S]*?renderAdaptiveCreationFields\(draft,preset\),[\s\S]*?renderCheatCard\(draft,preset\)/);
assert.match(source,/stageRenderers\.narrative\s*=\s*\(\)\s*=>\s*\{[\s\S]*?UWE_NARRATIVE_PROFILES[\s\S]*?wrapCreationSection\('narrative-style'/,'Narrative Configuration has an independent renderer for narrative profiles and controls');
console.log('Phase I3 semantic stage migration checks passed: ten canonical stages registered; foundation, modifiers and premise are independently rendered; legacy controls remain reachable through semantic mappings.');

assert.match(source,/stageRenderers\.advantages\s*=\s*\(\)\s*=>\s*appendNonNull\(panel,[\s\S]*?renderAdaptiveCreationFields\(draft,preset\),[\s\S]*?renderCheatCard\(draft,preset\)/,'Special Advantages owns adaptive character details, unique advantages and secret inheritance');
assert.match(source,/stageRenderers\.starting_situation\s*=\s*\(\)\s*=>\s*\{\s*stageRenderers\.location\(\);\s*stageRenderers\.origin\(\);\s*stageRenderers\.bonds\(\);[\s\S]*?stageRenderers\.opening\(\);/,'Starting Situation owns starting location, origin, bonds, holdings and opening circumstances');
const identityRenderer=source.slice(source.indexOf('identity: () => {'),source.indexOf('origin: () => {'));
assert.doesNotMatch(identityRenderer,/renderAdaptiveCreationFields\(draft,preset\)|renderCheatCard\(draft,preset\)/,'Identity no longer renders special advantage controls');
console.log('Phase I3 increment 3 checks passed: Special Advantages and Starting Situation have independent semantic ownership.');

const progressionRenderer=source.slice(source.indexOf('progression: () => {'),source.indexOf('location: () => {'));
assert.doesNotMatch(progressionRenderer,/profCombo|itemCombo|L\.profession|L\.gear/,'Progression & Abilities no longer owns profession or starting equipment controls');
assert.match(source,/const startingGear = makeDropdownWithTextInput\(schema\.gear,[\s\S]*?h\('label',\{\},L\.gear\),startingGear\.element/,'Starting Situation owns the starting equipment selector');
assert.match(source,/progression: \(\) => \{[\s\S]*?Progression Frameworks[\s\S]*?Starting Attributes & Traits/,'Progression & Abilities owns its own advancement and attribute renderer');
assert.doesNotMatch(source,/stageRenderers\.progression\s*=\s*stageRenderers\.abilities/,'Progression & Abilities no longer aliases the legacy abilities renderer');
console.log('Phase I3 increment 4 checks passed: progression owns advancement and abilities; profession and starting gear belong to their semantic stages.');

assert.match(source,/stageRenderers\.starting_situation\s*=\s*\(\)\s*=>\s*\{\s*stageRenderers\.location\(\);\s*stageRenderers\.origin\(\);\s*stageRenderers\.bonds\(\);[\s\S]*?stageRenderers\.opening\(\);/,'Starting Situation includes opening scenario, event and hook controls');
const openingRenderer=source.slice(source.indexOf('opening: () => {'),source.indexOf('};\n        // Until the remaining mixed legacy sections'));
assert.doesNotMatch(openingRenderer,/narrative-style|UWE_NARRATIVE_PROFILES|narrativeControls/,'Starting Situation opening renderer no longer owns narrative style controls');
console.log('Phase I3 increment 5 checks passed: narrative style is independently owned; starting scenario, opening event and hook remain under Starting Situation.');

console.log('Phase I3 increment 6 checks passed: Progression & Abilities now owns a dedicated semantic renderer rather than an abilities alias.');

assert.match(source,/stageRenderers\.archetype\s*=\s*\(\)\s*=>\s*appendNonNull\(panel,\s*renderCharacterArchitectureControls\(draft,\s*'archetype'\)/,'Protagonist Archetype has a distinct semantic renderer');
assert.match(source,/stageRenderers\.identity\s*=\s*\(\)\s*=>\s*appendNonNull\(panel,\s*renderCharacterArchitectureControls\(draft,\s*'identity'\)/,'Character Identity & Background has a distinct semantic renderer');
assert.match(source,/stageRenderers\.review\s*=\s*\(\)\s*=>\s*\{\s*openCreationReview\(\);\s*\}/,'Review & Launch owns the campaign review entry point');
assert.match(source,/const legacyStageMap\s*=\s*\{[^}]*world:'foundation'[^}]*canon:'premise'[^}]*abilities:'progression'[^}]*location:'starting_situation'[^}]*origin:'starting_situation'[^}]*bonds:'starting_situation'[^}]*opening:'starting_situation'/,'Every legacy stage identifier maps to its correct semantic owner');
assert.match(block,/name:'Starting Situation & Affiliations',\s*hint:'Choose starting location, origin, affiliations, party relationships and opening circumstances\.'/,'Starting Situation guidance reflects migrated field ownership');
assert.match(block,/name:'Special Advantages',\s*hint:'Configure unique advantages, custom character\/world options and special permissions\.'/,'Special Advantages guidance no longer claims to own progression traits or starting assets');
assert.match(block,/name:'Narrative Configuration',\s*hint:'Set narrative style, prose preferences, pacing and scene emphasis\.'/,'Narrative Configuration guidance reflects its dedicated style controls');
console.log('Phase I3 increment 7 checks passed: archetype, identity and review destinations are explicit; all semantic stage guidance matches field ownership.');

const universalStart=source.indexOf('function renderUniversalSettingsCard');
const universalEnd=source.indexOf('\n    function ',universalStart+1);
const universalRenderer=source.slice(universalStart,universalEnd);
const narrativeStart=source.indexOf('stageRenderers.narrative = () => {');
const narrativeEnd=source.indexOf('stageRenderers.review =',narrativeStart);
const narrativeRenderer=source.slice(narrativeStart,narrativeEnd);
assert.doesNotMatch(universalRenderer,/paceCombo|Narrative Pacing/,'Universal Settings no longer owns narrative pacing');
assert.match(narrativeRenderer,/paceCombo[\s\S]*?draft\.pacing[\s\S]*?narrative-pacing/,'Narrative Configuration owns the existing pacing field and selector');
assert.match(narrativeRenderer,/\(val\) => \{ draft\.pacing = val; \}/,'Pacing changes continue writing to the existing CreationDraft field');
console.log('Phase I3 increment 9 checks passed: narrative pacing is owned by Narrative Configuration; Universal Settings retains challenge difficulty and preserves the existing draft field.');

