import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const presets=fs.readFileSync(path.join(root,'data/world-modifier-presets.js'),'utf8');
const composition=fs.readFileSync(path.join(root,'engine/world-composition.js'),'utf8');
const variants=fs.readFileSync(path.join(root,'data/preset-variants.js'),'utf8');
const draft=fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8');
assert.ok(main.includes('//@include data/world-modifier-presets.js'),'preset registry is bundled after the modifier library');
assert.ok(main.includes('uwe-modifier-preset-select'),'modifier picker exposes a preset dropdown');
assert.ok(main.includes('getUweRecommendedModifierPresetForVariant'),'modifier picker looks up the current variant recommendation');
assert.ok(main.includes('Recommended for ${variantRecommendation.variantName}'),'dropdown groups the recommended preset for the selected variant');
assert.ok(main.includes('Your current selection is not changed automatically.'),'variant changes only suggest a preset and do not silently overwrite modifiers');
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
const customPresetStorage=new Map();
const makeLocalStorage=()=>({getItem:key=>customPresetStorage.get(key)||null,setItem:(key,value)=>customPresetStorage.set(key,String(value))});
const sandbox={localStorage:makeLocalStorage(),UWE_USER_WORLD_MODIFIERS:{}};
vm.createContext(sandbox);
vm.runInContext(composition,sandbox);
vm.runInContext(variants,sandbox);
vm.runInContext(presets,sandbox);
const audit=vm.runInContext('auditUweBuiltinWorldModifierPresets()',sandbox);
assert.equal(audit.length,11,'all built-in presets are audited');
for(const result of audit)assert.ok(result.valid,`preset ${result.id} resolves without hard composition errors: ${result.errors.join('; ')}`);
const variantRecommendations=vm.runInContext(`Object.keys(VARIANTS).flatMap(mainId=>getVariants(mainId).map(variant=>({mainId,variantId:variant.id,recommendation:getUweRecommendedModifierPresetForVariant(mainId,variant.id)})))`,sandbox);
assert.ok(variantRecommendations.length>=70,'the curated variant registry is covered by modifier recommendations');
for(const item of variantRecommendations){
  assert.ok(item.recommendation, `variant ${item.mainId}/${item.variantId} has a recommended modifier preset`);
  assert.ok(item.recommendation.preset.modifiers.length>0,`variant ${item.variantId} recommendation has preselected modifiers`);
  assert.ok(item.recommendation.reason.length>30,`variant ${item.variantId} recommendation has an explanation`);
  const resolved=vm.runInContext(`resolveUweWorldModifierPreset('${item.recommendation.presetId}','custom')`,sandbox);
  assert.ok(resolved.valid,`variant ${item.variantId} recommended preset resolves through the canonical composition resolver`);
}
assert.equal(vm.runInContext(`getUweRecommendedModifierPresetForVariant('cultivation','demonic_path').presetId`,sandbox),'dark_fantasy');
assert.equal(vm.runInContext(`getUweRecommendedModifierPresetForVariant('scifi','android_witness').presetId`,sandbox),'technological_advancement');
assert.equal(vm.runInContext(`getUweRecommendedModifierPresetForVariant('cultivation','Standard')`,sandbox),null);
const savedCustom=vm.runInContext(`saveUweCustomWorldModifierPreset({name:'My Test Preset',description:'A test preset for persistent modifier selection.',modifiers:['living_world','world_quests'],modifierParameters:{living_world:{intensity:'high',scope:'global'}}})`,sandbox);
assert.equal(savedCustom.valid,true,'custom modifier preset saves against canonical modifier IDs');
const invalidCustom=vm.runInContext(`validateUweWorldModifierPreset({id:'invalid_custom',name:'Invalid',description:'Unknown modifier test',modifiers:['not_a_real_modifier']},{allowBuiltinIds:false})`,sandbox);
assert.equal(invalidCustom.valid,false,'custom presets reject unknown modifier IDs');
const reloadedSandbox={localStorage:makeLocalStorage(),UWE_USER_WORLD_MODIFIERS:{}};
vm.createContext(reloadedSandbox);
vm.runInContext(composition,reloadedSandbox);vm.runInContext(variants,reloadedSandbox);vm.runInContext(presets,reloadedSandbox);
const reloadedCustom=vm.runInContext(`getUweWorldModifierPreset('my_test_preset')`,reloadedSandbox);
assert.ok(reloadedCustom,'custom modifier preset reloads from local storage');
assert.deepEqual(Array.from(reloadedCustom.modifiers),['living_world','world_quests']);
assert.equal(reloadedCustom.modifierParameters.living_world.intensity,'high');



console.log('PASS B2-I2 modifier preset contract: canonical IDs, custom save, composition resolver and draft persistence.');
console.log('PASS B2-I2 every registered world variant receives an explained, valid modifier preset recommendation in the dropdown.');
console.log('PASS B2-I2 custom modifier presets reject unknown IDs and survive local-storage reload.');
