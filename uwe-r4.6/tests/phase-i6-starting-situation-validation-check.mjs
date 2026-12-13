import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context=vm.createContext({
  clone:value=>structuredClone(value),
  cl:(value,min,max)=>Math.max(min,Math.min(max,value)),
  console
});
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),context);

const validate=source=>vm.runInContext(`validateStartingSituationDraft(${JSON.stringify(source)})`,context);
const valid=validate({
  companions:[{id:'character:companion-1',identity:{name:'Tamsin'}}],
  additionalPlayerCharacters:[{id:'character:player-2',identity:{name:'Rhea'}}],
  characterAffiliations:[{id:'aff-1',name:'The Wayfarers',type:'Guild',role:'Scout',status:'Member'}],
  characterResources:{entries:[
    {id:'resource:influence',name:'Contact Network',kind:'influence',quantity:1},
    {id:'resource:privilege',name:'Guild Access',kind:'privilege',quantity:1},
    {id:'resource:oath',name:'Expedition Oath',kind:'obligation',quantity:1}
  ]},
  protagonistRelationships:[
    {id:'rel-1',targetCharacterId:'character:companion-1',type:'Ally',trustLevel:65},
    {id:'rel-2',name:'Old Mentor',type:'Mentor'}
  ]
});
assert.deepEqual(Array.from(valid),[]);

const dangling=validate({
  companions:[],
  protagonistRelationships:[{id:'rel-1',targetCharacterId:'character:missing'}]
});
assert.ok(Array.from(dangling).some(issue=>issue.code==='starting.relationship.target'));

const nameless=validate({
  characterAffiliations:[{id:'aff-1',type:'Guild',role:'Officer'}]
});
assert.ok(Array.from(nameless).some(issue=>issue.code==='starting.affiliation.name'));

const duplicate=validate({
  characterAffiliations:[{name:'The Wayfarers'},{name:' the wayfarers '}]
});
assert.ok(Array.from(duplicate).some(issue=>issue.code==='starting.affiliation.duplicate'&&issue.level==='warning'));

const unnamedRelationship=validate({protagonistRelationships:[{type:'Ally'}]});
assert.ok(Array.from(unnamedRelationship).some(issue=>issue.code==='starting.relationship.identity'));

const invalidParty=validate({
  companions:[{id:'character:duplicate',identity:{name:'A'}},{id:'character:duplicate',identity:{name:'B'}}],
  protagonistRelationships:[{targetCharacterId:'character:protagonist',type:'Ally'}]
});
assert.ok(Array.from(invalidParty).some(issue=>issue.code==='starting.party.duplicate_id'));
assert.ok(Array.from(invalidParty).some(issue=>issue.code==='starting.relationship.self'));

const invalidResources=validate({characterResources:{entries:[
  {id:'resource:coins',name:'Coins',kind:'currency',amount:'not-a-number',quantity:1},
  {id:'resource:coins',name:'Broken Pack',kind:'possession',quantity:-2},
  {id:'resource:estate',name:'Old Estate',kind:'asset',income:-10,upkeep:'bad'}
]}});
for(const code of ['starting.resources.amount','starting.resources.duplicate_id','starting.resources.quantity','starting.resources.income','starting.resources.upkeep']){
  assert.ok(Array.from(invalidResources).some(issue=>issue.code===code),`invalid resource fixture reports ${code}`);
}
const malformedResources=validate({characterResources:{entries:{name:'Not a list'}}});
assert.ok(Array.from(malformedResources).some(issue=>issue.code==='starting.resources.entries'));
const malformedParty=validate({companions:'not-a-list'});
assert.ok(Array.from(malformedParty).some(issue=>issue.code==='starting.companions.array'));
const ambiguousLocation=validate({place:'Greyhaven'});
assert.ok(Array.from(ambiguousLocation).some(issue=>issue.code==='starting.location.place_without_region'&&issue.level==='warning'));
const rankWithoutFaction=validate({factionRank:'Senior'});
assert.ok(Array.from(rankWithoutFaction).some(issue=>issue.code==='starting.faction.rank_without_name'&&issue.level==='warning'));

const legacy=validate({characterAffiliations:[],protagonistRelationships:[]});
assert.deepEqual(Array.from(legacy),[]);
console.log('PASS I6 starting affiliation completeness and duplicate guidance');
console.log('PASS I6 party relationship target integrity and free-text NPC compatibility');
console.log('PASS I6 malformed party/resource records, duplicate IDs, numeric bounds and self-links are rejected');
console.log('PASS I6 ambiguous free-text location and faction-rank context receives non-blocking guidance');
console.log('PASS I6 empty legacy starting-context payload remains valid');
