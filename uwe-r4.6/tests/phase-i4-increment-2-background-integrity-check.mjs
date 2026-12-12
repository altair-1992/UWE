import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context=vm.createContext({console,Date,Math,JSON,structuredClone,clone:value=>structuredClone(value),cl:(value,min,max)=>Math.max(min,Math.min(max,value))});
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),context);
const normalized=vm.runInContext(`normalizeCreationDraft({
 characterEducationRecords:[{id:'edu-1',name:'Royal Academy',level:'Advanced',mentor:'Master Ilyra',institution:'North Academy',field:'Runes',status:'Completed',start:'Year 2',end:'Year 8',notes:'Graduated'},{name:'',notes:'discard'}],
 characterServiceRecords:[{id:'svc-1',name:'City Watch',type:'Civic',role:'Investigator',organization:'North Reach',rank:'Senior',status:'Former',start:'Year 9',end:'Year 12',notes:'Honourable discharge'},{name:'',notes:'discard'}],
 characterSocialProfile:{standing:'Minor nobility',positions:['House A','Council'],notes:'Known locally'},
 customCharacterCatalogues:{backgrounds:{custom_sailor:{id:'custom_sailor',name:'Sailor',category:'Custom',description:'At sea'}}},backgroundEntries:['custom_sailor'],upbringing:'academy',upbringingDetails:'Raised at the academy'
},{id:'i4-increment-2'});`,context);
assert.equal(normalized.characterEducationRecords.length,1);
assert.equal(normalized.characterEducationRecords[0].mentor,'Master Ilyra');
assert.equal(normalized.characterEducationRecords[0].institution,'North Academy');
assert.equal(normalized.characterServiceRecords.length,1);
assert.equal(normalized.characterServiceRecords[0].organization,'North Reach');
assert.equal(normalized.characterServiceRecords[0].rank,'Senior');
assert.deepEqual(Array.from(normalized.characterSocialProfile.positions),['House A','Council']);
assert.equal(normalized.customCharacterCatalogues.backgrounds.custom_sailor.name,'Sailor');
assert.deepEqual(Array.from(normalized.backgroundEntries),['custom_sailor']);

const checkpoint=vm.runInContext(`(()=>{let e=createCreationDraftEnvelope(${JSON.stringify({name:'Mira',characterEducationRecords:[{id:'edu',name:'Academy',mentor:'Ilyra'}],characterServiceRecords:[{id:'svc',name:'Watch',rank:'Senior'}],backgroundEntries:['custom_sailor'],customCharacterCatalogues:{backgrounds:{custom_sailor:{id:'custom_sailor',name:'Sailor'}}}})},{mode:'guided',activeStage:'identity',draftId:'i4-checkpoint'});let c=createCreationDraftCheckpoint(e,'Before mode switch',{now:'2026-12-10T00:00:00.000Z'});let changed=reviseCreationDraftEnvelope(c.envelope,{mode:'custom',activeStage:'identity',payload:{...c.envelope.payload,name:'Changed',characterEducationRecords:[],characterServiceRecords:[],backgroundEntries:[]}},{now:'2026-12-10T00:01:00.000Z'});let restored=restoreCreationDraftCheckpoint(changed,c.checkpoint.checkpointId,{now:'2026-12-10T00:02:00.000Z'});return {restored,changed};})()`,context);
assert.equal(checkpoint.changed.mode,'custom');
assert.equal(checkpoint.restored.mode,'guided');
assert.equal(checkpoint.restored.payload.name,'Mira');
assert.equal(checkpoint.restored.payload.characterEducationRecords[0].mentor,'Ilyra');
assert.equal(checkpoint.restored.payload.characterServiceRecords[0].rank,'Senior');
assert.deepEqual(Array.from(checkpoint.restored.payload.backgroundEntries),['custom_sailor']);

const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const start=main.indexOf('function renderCharacterArchitectureControls');
const end=main.indexOf('\n    function ',start+10);
const renderer=main.slice(start,end);
assert.match(renderer,/Per-draft catalogue overlays/);
assert.match(renderer,/const backgroundLibrary = characterLibraries\.backgrounds/);
assert.doesNotMatch(renderer,/UWE_BACKGROUND_LIBRARY\[id\]\s*=/,'custom background creation must not mutate the global catalogue');
assert.match(renderer,/while\(backgroundLibrary\[id\]/,'custom IDs must avoid collisions');
assert.match(renderer,/draft\.customCharacterCatalogues\.backgrounds/,'custom entries remain draft-owned');
console.log('PASS I4 Increment 2: structured history normalization, checkpoint/mode round-trip, and draft-scoped custom catalogue isolation');
