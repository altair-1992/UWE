import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),context);
const api=vm.runInContext('({UWE_CHARACTER_SCHEMA_VERSION,UWE_PARTY_CONFIGURATIONS,UWE_CHARACTER_ARCHETYPE_LIBRARY,UWE_PROFESSION_LIBRARY,UWE_ARCHETYPE_CATEGORIES,UWE_PROFESSION_CATEGORIES,normalizeUweCharacter,normalizeUwePartyDraft,validateUwePartyDraft})',context);
assert.equal(api.UWE_CHARACTER_SCHEMA_VERSION,1);
assert.equal(Object.keys(api.UWE_PARTY_CONFIGURATIONS).length,4);
assert.ok(Object.keys(api.UWE_CHARACTER_ARCHETYPE_LIBRARY).length>=20);
assert.ok(Object.keys(api.UWE_PROFESSION_LIBRARY).length>=25);
for(const registry of [api.UWE_CHARACTER_ARCHETYPE_LIBRARY,api.UWE_PROFESSION_LIBRARY]){
 const ids=new Set();for(const item of Object.values(registry)){assert.ok(item.id&&item.name&&item.description);assert.ok(item.category);assert.equal(ids.has(item.id),false);ids.add(item.id);}
}
const p=api.normalizeUwePartyDraft({configuration:'multiple_with_companions',members:[{id:'pc1',name:'A',archetypes:['warrior'],professions:['soldier']},{id:'pc2',identity:{name:'B'}}]});
assert.equal(p.playerCharacterCount,2);assert.equal(p.companionsEnabled,true);assert.equal(p.members.length,2);
assert.equal(api.validateUwePartyDraft({configuration:'single',members:[]}).length,0);
const c=api.normalizeUweCharacter({name:'Test',age0:30,archetypes:['warrior','scholar'],professions:[{id:'soldier',status:'former'}]});
assert.equal(c.identity.name,'Test');assert.equal(c.archetypes.length,2);assert.equal(c.professions[0].status,'former');assert.equal(c.control,'player');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');const campaign=fs.readFileSync(path.join(root,'engine/campaign-creation.js'),'utf8');const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');const build=fs.readFileSync(path.join(root,'build.mjs'),'utf8');
assert.ok(main.includes('renderCharacterArchitectureControls')&&main.includes('4A · CHARACTER & PARTY MODEL')&&main.includes('4B · ARCHETYPES')&&main.includes('4C · PROFESSIONS'));
assert.ok(main.includes('UWE_CHARACTER_ARCHETYPE_LIBRARY')&&main.includes('UWE_PROFESSION_LIBRARY'));
assert.ok(campaign.includes('freshState.party')&&campaign.includes('characterProfile')&&campaign.includes('playerControlled'));
assert.ok(css.includes('.uwe-character-card-grid')&&css.includes('@media(max-width:560px)'));
assert.ok(build.includes('UWE-v2.0-beta2-phase-H5.6l-content-integration.html'));
console.log('PASS Phase 04A-04C character schema, party configurations, archetype/profession libraries, normalization, UI wiring, campaign persistence and mobile CSS');
