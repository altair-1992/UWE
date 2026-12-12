import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const wizard = main.split('function renderWizard() {')[1].split('function trackSubtabScroll')[0];
const checks = [
  ['startup failure is rendered visibly instead of leaving an empty app root', fs.readFileSync(path.join(root, 'app/lifecycle.js'), 'utf8').includes('UWE could not start') && fs.readFileSync(path.join(root, 'app/lifecycle.js'), 'utf8').includes('await this.paint()')],
  ['user modifier library is included before UI renderers use it', main.indexOf('//@include engine/world-modifier-library.js') > main.indexOf('//@include engine/world-composition.js') && main.indexOf('//@include engine/world-modifier-library.js') < main.indexOf('function renderCustomModifierTools')],
  ['modifier picker includes search and eight category filters', main.includes('uwe-modifier-search') && main.includes('uwe-modifier-category-filter') && main.includes('applyModifierFilter')],
  ['custom modifier controls support create/import/export/edit/duplicate/delete', main.includes('Import JSON / Markdown') && main.includes('Export JSON') && main.includes('Duplicate') && main.includes('Delete') && main.includes('registerUweUserModifier')],
  ['modifier picker uses button semantics and pressed state', main.includes("class:'uwe-modifier-card uwe-modifier-status-' + status") && main.includes("'aria-pressed':checked ? 'true' : 'false'")],
  ['modifier picker shows removable selected chips', main.includes('uwe-modifier-selected') && main.includes('Remove ${option?.name || id}') && main.includes('getUweWorldModifier(id)?.name')],
  ['modifier picker explains compatibility and dependencies', main.includes('Unavailable with the current selection') && main.includes('Unusual combination · allowed, but review') && main.includes('Requires: ${requirementNames.join') && main.includes('Recommended for ${UWE_WORLD_FOUNDATIONS[worldId]?.name')],
  ['modifier picker reports composition validity or errors', main.includes('Composition needs attention') && main.includes('Foundation only · ready to add optional systems.') && main.includes('Guided compatibility notes')],
  ['premises use guided warnings rather than being disabled for unusual foundations', main.includes('disabled:blocked&&!active') && main.includes('Unusual combination; allowed')],
  ['premises are visible in the story premise stage', /premise:\s*\(\)\s*=>\s*\{[\s\S]*?renderStoryPremisePicker\(draft\)/.test(wizard)],
  ['starting scenarios are visible in the opening stage', /opening:\s*\(\)\s*=>\s*\{[\s\S]*?uwe-scenario-picker/.test(wizard)],
  ['modifier, premise and scenario cards collapse on narrow screens', css.includes('.uwe-modifier-grid,.uwe-premise-grid,.uwe-scenario-grid{grid-template-columns:1fr')],
  ['new controls have visible keyboard focus styling', css.includes('.uwe-modifier-card:focus-visible,.uwe-premise-card:focus-visible,.uwe-scenario-card:focus-visible')],
  ['modifier and premise selections update the shared draft', main.includes('draft.worldComposition = { ...composition, modifiers:[...next], modifierPresetCustomized:!!composition.modifierPresetId }') && main.includes('draft.worldComposition={...composition,premises:[...next]}')],
  ['premise and scenario requirement errors are visible in their own stages', main.includes('Premise requirements') && main.includes('Starting scenario requirements')],
  ['live blueprint summarizes modifiers, premises and starting scenario', main.includes('WORLD SYSTEMS') && main.includes('STORY PREMISE') && main.includes('STARTING SCENARIO')],
  ['campaign objectives and opening events have dedicated pickers', main.includes('renderCampaignObjectivePicker') && main.includes('renderOpeningEventPicker')],
  ['starting scenarios are grouped by category', main.includes('scenarioSearch') && main.includes('scenarioCategory') && main.includes('scenarioSort')],
  ['campaign objective and opening event appear in the live blueprint', main.includes('CAMPAIGN OBJECTIVES') && main.includes('OPENING EVENT')],
  ['story architecture has responsive categorized card styling', css.includes('.uwe-story-card-grid') && css.includes('.uwe-story-group')]];
let failed = false;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed = true; }
if (failed) process.exit(1);

