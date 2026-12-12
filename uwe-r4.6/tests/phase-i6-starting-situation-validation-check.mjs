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
  companions:[{id:'character:companion-1'}],
  additionalPlayerCharacters:[{id:'character:player-2'}],
  characterAffiliations:[{id:'aff-1',name:'The Wayfarers',type:'Guild',role:'Scout',status:'Member'}],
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

const legacy=validate({characterAffiliations:[],protagonistRelationships:[]});
assert.deepEqual(Array.from(legacy),[]);
console.log('PASS I6 starting affiliation completeness and duplicate guidance');
console.log('PASS I6 party relationship target integrity and free-text NPC compatibility');
console.log('PASS I6 empty legacy starting-context payload remains valid');
