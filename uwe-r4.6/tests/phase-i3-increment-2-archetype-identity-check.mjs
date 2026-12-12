import fs from 'node:fs';
import assert from 'node:assert/strict';

const main = fs.readFileSync(new URL('../main.js', import.meta.url), 'utf8');
const draft = fs.readFileSync(new URL('../data/creation-draft.js', import.meta.url), 'utf8');

assert.match(main, /function renderCharacterArchitectureControls\(draft, stageScope = null\)/);
assert.match(main, /stageRenderers\.archetype\s*=\s*\(\)\s*=>\s*appendNonNull\(panel,[\s\S]*?renderCharacterArchitectureControls\(draft, 'archetype'\)/);
assert.match(main, /stageRenderers\.identity\s*=\s*\(\)\s*=>\s*appendNonNull\(panel,[\s\S]*?renderCharacterArchitectureControls\(draft, 'identity'\)/);

const archetypeScope = main.slice(main.indexOf("if (stageScope === 'archetype')"), main.indexOf("if (stageScope === 'identity')"));
assert.match(archetypeScope, /archPanel/);
assert.doesNotMatch(archetypeScope, /profPanel|speciesPanel|backgroundPanel/);
assert.match(archetypeScope, /does not determine identity, species, lineage, profession, skills or progression/);

const identityScope = main.slice(main.indexOf("if (stageScope === 'identity')"), main.indexOf("return h\('section',\{class:'uwe-character-architecture'\},h\('section'", main.indexOf("if (stageScope === 'identity')")));
for (const panel of ['identityCorePanel', 'speciesPanel', 'backgroundPanel', 'personalityPanel', 'profPanel']) {
  assert.ok(identityScope.includes(panel), `identity stage must render ${panel}`);
}
assert.doesNotMatch(identityScope, /archPanel/, 'identity stage must not render archetype controls');

assert.match(main, /const selectedArch = draft\.characterArchetypes/);
assert.match(main, /const selectedProf = draft\.characterProfessions/);
assert.match(main, /draft\.name=e\.target\.value/);
assert.match(main, /Appearance notes/);
assert.match(draft, /out\.characterArchetypes = Array\.isArray\(input\.characterArchetypes\)/);
assert.match(draft, /out\.characterProfessions = Array\.isArray\(input\.characterProfessions\)/);
assert.match(draft, /for \(const key of \['species','lineage','nationality','civilization','birthplace','residence','socialStatus','legalIdentity'\]\)/);

console.log('Phase I3 Increment 2 checks passed: archetype and identity have independent semantic renderers and separate draft ownership.');
