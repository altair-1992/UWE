import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context=vm.createContext({clone:value=>structuredClone(value),cl:(value,min,max)=>Math.max(min,Math.min(max,value))});
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),context);
const normalized=vm.runInContext(`normalizeCreationDraft({
 name:'Mira',age:31,gender:'Woman',species:'Elf',lineage:'Moon Court',nationality:'Aster',civilization:'High Vale',birthplace:'North Reach',residence:'Old City',socialStatus:'Minor nobility',legalIdentity:'Licensed citizen',
 appearance:'Legacy appearance text',backgroundEntries:['family','family','academy'],backgroundNotes:'Raised near the coast',
 characterBackgroundDetails:{familyHistory:'Two siblings',educationHistory:'Apprenticed',previousOccupations:'Courier\\nScribe',secrets:'',unknownField:'discard'},
 upbringing:'academy',upbringingDetails:'Raised by scholars',characterAppearance:{height:'Tall',description:''}
},{id:'test'});`,context);
assert.equal(normalized.name,'Mira');
for(const key of ['gender','species','lineage','nationality','civilization','birthplace','residence','socialStatus','legalIdentity'])assert.ok(normalized[key]!==undefined,`identity field ${key} retained`);
assert.equal(normalized.characterAppearance.description,'Legacy appearance text','legacy appearance migrates into the canonical appearance description');
assert.deepEqual(Array.from(normalized.backgroundEntries),['family','academy']);
assert.equal(normalized.characterBackgroundDetails.previousOccupations,'Courier\nScribe');
assert.equal(normalized.upbringing,'academy');
assert.equal(normalized.upbringingDetails,'Raised by scholars');

const tools=fs.readFileSync(path.join(root,'app/background-tools.js'),'utf8');
assert.match(tools,/identity:\{name:draft\.name,age:draft\.age,gender:draft\.gender,species:draft\.species,lineage:draft\.lineage,nationality:draft\.nationality,civilization:draft\.civilization,birthplace:draft\.birthplace,residence:draft\.residence,socialStatus:draft\.socialStatus,legalIdentity:draft\.legalIdentity\}/);
assert.match(tools,/appearance:draft\.characterAppearance/);
assert.match(tools,/function syncUweStructuredIdentityToDraft\(draft,profile\)/);
for(const key of ['nationality','civilization','birthplace','residence','socialStatus','legalIdentity'])assert.ok(tools.includes(`'${key}'`),`structured identity sync includes ${key}`);
assert.match(tools,/draft\.characterBackgroundDetails\[key\]=Array\.isArray\(profile\.background\[key\]\)/);

const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const stage=main.slice(main.indexOf("stageRenderers.identity ="),main.indexOf("stageRenderers.progression =",main.indexOf("stageRenderers.identity =")));
assert.match(stage,/renderCharacterArchitectureControls\(draft, 'identity'\)/);
assert.match(main,/renderUweStructuredIdentityEditor\(creationIdentityProfile/);
console.log('PASS I4 identity/background contract: identity and appearance round-trip, background history normalization, and semantic identity renderer integration');
