import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const presets=fs.readFileSync(path.join(root,'data/world-modifier-presets.js'),'utf8');
const composition=fs.readFileSync(path.join(root,'engine/world-composition.js'),'utf8');
const draft=fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8');
assert.ok(main.includes('//@include data/world-modifier-presets.js'),'preset registry is bundled after the modifier library');
assert.ok(main.includes('uwe-modifier-preset-select'),'modifier picker exposes a preset dropdown');
assert.ok(main.includes("if(nextId==='custom')"),'manual selection clears preset association without changing modifiers');
assert.ok(main.includes('Save current as preset'),'custom preset save control is available');
assert.ok(main.includes('Added: ${describe(added)}')&&main.includes('Removed: ${describe(removed)}'),'switching a non-empty selection previews additions/removals before confirmation');
assert.ok(main.includes('modifierPresetCustomized:!!composition.modifierPresetId'),'manual changes mark the applied preset as customized');
assert.ok(presets.includes('function validateUweWorldModifierPreset')&&presets.includes('Unknown modifier ID'),'preset IDs are validated against the canonical modifier registry');
assert.ok(presets.includes('Unsupported preset schema version'),'custom preset storage is schema-version guarded');
assert.ok(presets.includes('function resolveUweWorldModifierPreset')&&presets.includes('resolveUweWorldComposition'),'presets use the canonical composition resolver');
assert.ok(presets.includes('function saveUweCustomWorldModifierPreset'),'custom presets have a persistence path');
const match=composition.match(/const UWE_WORLD_MODIFIERS = \{([\s\S]*?)\n\};/);
assert.ok(match,'canonical modifier registry exists');
const ids=[...match[1].matchAll(/^\s{2}([a-z][a-z0-9_]*):\s*\{/gm)].map(x=>x[1]);
assert.equal(ids.length,102,'canonical built-in modifier count remains 102');
const builtins=[...presets.matchAll(/^  ([a-z][a-z0-9_]*): \{ id:/gm)].map(x=>x[1]);
assert.equal(builtins.length,11,'eleven curated built-in modifier presets are registered');
for(const id of builtins){
  const section=presets.slice(presets.indexOf(`  ${id}: {`));
  const line=section.slice(0,section.indexOf('},')+2);
  const list=line.match(/modifiers:\[([^\]]*)\]/);
  assert.ok(list,`preset ${id} has a modifier list`);
  for(const item of list[1].matchAll(/'([a-z0-9_]+)'/g))assert.ok(ids.includes(item[1]),`preset ${id} uses existing modifier ${item[1]}`);
}
assert.ok(draft.includes('clone(input.worldComposition)'),'CreationDraft preserves modifier preset metadata inside worldComposition');
const sandbox={localStorage:{getItem:()=>null,setItem:()=>{}},UWE_USER_WORLD_MODIFIERS:{}};
vm.createContext(sandbox);
vm.runInContext(composition,pandboxSafe(sandbox));
function pandboxSafe(context){return context;}
vm.runInContext(presets,sandbox);
const audit=vm.runInContext('auditUweBuiltinWorldModifierPresets()',sandbox);
assert.equal(audit.length,11,'all built-in presets are audited');
for(const result of audit)assert.ok(result.valid,`preset ${result.id} resolves without hard composition errors: ${result.errors.join('; ')}`);

console.log('PASS Phase I modifier preset contract: canonical IDs, preset dropdown, confirmation diff, custom save, composition resolver and draft persistence.');
