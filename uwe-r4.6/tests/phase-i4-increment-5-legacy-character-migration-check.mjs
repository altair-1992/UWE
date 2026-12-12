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


// I4 migration corpus expansion: canonical-in-legacy precedence and hostile/sparse input boundaries.
const canonicalSource={
  id:'wrapper-record',
  name:'Obsolete wrapper name',
  characterProfile:{
    schemaVersion:1,
    identity:{name:'Canonical Name',age:31,gender:'Unspecified'},
    archetypes:['strategist'],
    legacyMigration:{source:'prior-import',sourceSchema:'v0.8',reviewRequired:true,unmappedFields:['customToken']}
  },
  untrustedExtra:{nested:true}
};
const canonical=vm.runInContext(`migrateLegacyUweCharacterRecord(${JSON.stringify(canonicalSource)})`,context);
assert.equal(canonical.identity.name,'Canonical Name','canonical profile must win over stale wrapper fields');
assert.equal(canonical.identity.age,31);
assert.equal(canonical.legacyMigration.source,'prior-import','existing migration provenance must survive normalization');
assert.deepEqual(Array.from(canonical.legacyMigration.unmappedFields),['customToken']);
assert.equal(canonical.legacyMigration.reviewRequired,true);

const malformedInputs=[null,[], 'not-a-record', 17, false];
for(const input of malformedInputs){
  const migrated=vm.runInContext(`migrateLegacyUweCharacterRecord(${JSON.stringify(input)})`,context);
  assert.equal(migrated.schemaVersion,1,'non-object legacy inputs must normalize to a valid profile');
  assert.equal(typeof migrated.identity,'object');
  assert.equal(migrated.identity.name,'');
}

const nested={
  name:'Tarin',
  background:{notes:'Found in the old quarter',familyHistory:'Raised by Aunt Sera',legacyFamilyTree:{guardian:'Aunt Sera'},previousOccupations:['Courier','Guide']},
  extras:{token:{value:'kept as text',metadata:{source:'old-save'}}},
  relationships:[{id:'r1',name:'Sela',type:'Sibling',notes:'Trusted'}],
  opaqueLegacyPayload:{version:4,flags:['a','b']}
};
const nestedBefore=JSON.stringify(nested);
const nestedProfile=vm.runInContext(`migrateLegacyUweCharacterRecord(${JSON.stringify(nested)})`,context);
assert.equal(nestedProfile.background.familyHistory,'Raised by Aunt Sera');
assert.equal(nestedProfile.background.legacyFamilyTree.guardian,'Aunt Sera','unknown nested background metadata must survive via the non-destructive spread');
assert.deepEqual(Array.from(nestedProfile.background.previousOccupations),['Courier','Guide']);
assert.equal(nestedProfile.customFields.find(x=>x.id==='token').value,'kept as text');
assert.ok(nestedProfile.legacyMigration.unmappedFields.includes('opaqueLegacyPayload'));
assert.equal(JSON.stringify(nested),nestedBefore,'nested legacy data must not be mutated');

console.log('PASS I4 migration edge corpus: canonical-profile precedence, retained provenance, malformed inputs, nested history/custom fields and immutable source payload');
