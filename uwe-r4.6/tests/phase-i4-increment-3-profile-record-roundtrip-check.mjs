import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

// Canonical profile normalization must preserve the semantic distinction between
// display name, institution/organization, field of study, role and rank.
const context={}; vm.createContext(context);
vm.runInContext(read('engine/character-system.js'),context);
const input={
  educationRecords:[{id:'edu-1',name:'Royal Academy',institution:'North Academy',field:'Runic Engineering',level:'Advanced',status:'Completed',mentor:'Ilyra',start:'Year 2',end:'Year 8',notes:'Graduated'}],
  serviceRecords:[{id:'svc-1',name:'City Watch',organization:'North Reach',type:'Civic',role:'Investigator',rank:'Senior',status:'Former',start:'Year 9',end:'Year 12',notes:'Honourable discharge'}]
};
const profile=vm.runInContext(`normalizeUweCharacter(${JSON.stringify(input)})`,context);
assert.equal(profile.educationRecords[0].institution,'North Academy');
assert.equal(profile.educationRecords[0].field,'Runic Engineering');
assert.equal(profile.educationRecords[0].name,'Royal Academy');
assert.equal(profile.serviceRecords[0].organization,'North Reach');
assert.equal(profile.serviceRecords[0].rank,'Senior');
assert.equal(profile.serviceRecords[0].role,'Investigator');
const roundTrip=vm.runInContext(`normalizeUweCharacter(${JSON.stringify(profile)})`,context);
for(const key of ['institution','field','name','mentor','start','end','notes']) assert.equal(roundTrip.educationRecords[0][key],profile.educationRecords[0][key],`education ${key} survives repeated normalization`);
for(const key of ['organization','rank','role','name','type','status','start','end','notes']) assert.equal(roundTrip.serviceRecords[0][key],profile.serviceRecords[0][key],`service ${key} survives repeated normalization`);

// The post-launch editor must expose and parse the extended fields while retaining
// the original leading columns for existing saved profiles.
const editor=read('app/character-profile-editor.js');
assert.match(editor,/x\.institution\|\|x\.name/);
assert.match(editor,/x\.field/);
assert.match(editor,/x\.organization/);
assert.match(editor,/x\.rank\|\|x\.role/);
assert.match(editor,/\['name','level','status','mentor','start','end','notes','institution','field'\]/);
assert.match(editor,/\['name','type','rank','status','start','end','notes','role'\]/);

// Campaign creation must continue to pass the canonical records into the profile adapter.
const campaign=read('engine/campaign-creation.js');
assert.match(campaign,/educationRecords:clone\(draft\.characterEducationRecords\|\|\[\]\)/);
assert.match(campaign,/serviceRecords:clone\(draft\.characterServiceRecords\|\|\[\]\)/);
console.log('PASS I4 Increment 3: education/service semantic fields survive normalization and profile-editor round-trip contracts');
