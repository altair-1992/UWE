import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const context={}; vm.createContext(context);
vm.runInContext(read('engine/character-system.js'),context,{filename:'engine/character-system.js'});

const fixtures=[
  {
    id:'classic-save',name:'Ari Vale',age0:27,gender:'Woman',appearance:'Scar over left brow',archetype:'Calculating Strategist',profession:'Scholar',
    persona:{temperament:'Measured',coreValues:'Truth and duty',flawOrCode:'Never break an oath'},
    attrs:{strength:12,intellect:17},res:{coin:42,provisions:3},stage:2,xp:450,origin:'Academy District',loc:'North Reach',
    milestones:['Joined the academy','Found the sealed archive'],extras:{oath:{label:'Oath',value:'Protect the archive'}},cheat:{enabled:false}
  },
  {
    id:'enriched-save',name:'Mira Thorn',age:34,gender:'Non-binary',species:'Elf',lineage:'Moon Court',nationality:'Aster',civilization:'High Vale',birthplace:'Silverhaven',residence:'Old Quarter',socialStatus:'Minor nobility',legalIdentity:'Registered citizen',
    appearance:{description:'Tall',hair:'White',eyes:'Silver'},archetypes:['mentor'],professions:[{id:'scholar',name:'Scholar',status:'former'}],
    background:{entries:['academy'],notes:'Raised near the coast',familyHistory:'Two siblings',educationHistory:'North Academy',previousOccupations:['Courier'],achievements:['Mapped the coast'],secrets:['Hidden debt'],timeline:['Age 12: left home']},
    upbringing:'academy',upbringingDetails:'Raised by scholars',relationships:[{id:'rel-1',name:'Ilyra',type:'Mentor'}],affiliations:[{id:'aff-1',name:'Harbour Council',type:'Civic'}],
    skills:['navigation'],abilities:['research'],ambition:'Discover the old routes',milestones:[{title:'Mapped the coast',detail:'Completed'}],customLegacyToken:'retain-in-source'
  },
  {id:'sparse-save',name:'Unnamed Wanderer',age:18,gender:'Unspecified',loc:'Starting Frontier',stage:0,xp:0}
];

for(const fixture of fixtures){
  const original=JSON.stringify(fixture);
  const migrated=vm.runInContext(`migrateLegacyUweCharacterRecord(${JSON.stringify(fixture)},{id:'character:protagonist',control:'player'})`,context);
  assert.equal(migrated.schemaVersion,1);
  assert.equal(migrated.identity.name,fixture.name);
  assert.equal(migrated.identity.age,fixture.age0??fixture.age??18);
  assert.equal(migrated.control,'player');
  assert.ok(migrated.legacyMigration,'migration provenance is explicit');
  const repeated=vm.runInContext(`normalizeUweCharacter(${JSON.stringify(migrated)})`,context);
  assert.deepEqual(JSON.parse(JSON.stringify(repeated.identity)),JSON.parse(JSON.stringify(migrated.identity)));
  assert.deepEqual(JSON.parse(JSON.stringify(repeated.history)),JSON.parse(JSON.stringify(migrated.history)));
  assert.deepEqual(JSON.parse(JSON.stringify(repeated.legacyMigration)),JSON.parse(JSON.stringify(migrated.legacyMigration)));
  assert.equal(JSON.stringify(fixture),original,'migration adapter must not mutate the source legacy record');
}

const classic=vm.runInContext(`migrateLegacyUweCharacterRecord(${JSON.stringify(fixtures[0])})`,context);
assert.equal(classic.appearance.description,'Scar over left brow');
assert.ok(classic.archetypes.includes('strategist'));
assert.equal(classic.professions[0].id,'scholar');
assert.equal(classic.personality.values,'Truth and duty');
assert.equal(classic.attributes.entries.find(x=>x.name==='intellect').value,'17');
assert.equal(classic.resources.entries.find(x=>x.id==='coin').quantity,42);
assert.equal(classic.history.length,2);
assert.ok(classic.legacyMigration.reviewRequired,'legacy cheat payload is flagged for review rather than silently discarded');
assert.ok(classic.legacyMigration.unmappedFields.includes('cheat'));

const enriched=vm.runInContext(`migrateLegacyUweCharacterRecord(${JSON.stringify(fixtures[1])})`,context);
assert.equal(enriched.identity.nationality,'Aster');
assert.equal(enriched.background.familyHistory,'Two siblings');
assert.deepEqual(Array.from(enriched.background.previousOccupations),['Courier']);
assert.equal(enriched.relationships[0].name,'Ilyra');
assert.equal(enriched.affiliations[0].name,'Harbour Council');
assert.ok(enriched.legacyMigration.unmappedFields.includes('customLegacyToken'));

const state=read('engine/state.js');
assert.match(state,/migrateLegacyUweCharacterRecord\(s\.char/,'legacy state normalization uses the explicit adapter');
assert.match(state,/s\.char\.characterProfile\s*\?/,'existing canonical profiles take precedence over legacy migration');
console.log('PASS I4 Increment 5 legacy character migration: classic, enriched and sparse profiles; source immutability; provenance; idempotent normalization; unmapped-field review flags; state-loader integration');
