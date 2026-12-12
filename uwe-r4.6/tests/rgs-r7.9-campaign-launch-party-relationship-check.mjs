import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const creation=read('engine/campaign-creation.js');
const main=read('main.js');
const schema=read('engine/relationship-schema.js');
const genealogy=read('engine/genealogy-engine.js');
const draft=read('data/creation-draft.js');

// Candidate construction normalizes the state before party assembly. It must
// normalize again after all party profiles and their Stage 7 links are attached,
// and before the candidate is returned for durable persistence.
const partyAssembly=creation.indexOf('freshState.party = {');
const finalCandidateNormalization=creation.indexOf('rgsNormalizeState(freshState)');
const loreAssembly=creation.indexOf('const keepLore = clone(Array.isArray(existingLore)');
assert.ok(partyAssembly>=0,'campaign candidate constructs the party roster');
assert.ok(finalCandidateNormalization>partyAssembly,'RGS normalization occurs after party roster assembly');
assert.ok(loreAssembly>finalCandidateNormalization,'normalization occurs before the campaign candidate is finalized');
assert.match(creation,/if \(typeof rgsNormalizeState === 'function'\) rgsNormalizeState\(freshState\)/);
assert.ok(main.indexOf('//@include engine/relationship-schema.js')<main.indexOf('//@include engine/genealogy-engine.js'));
assert.ok(main.indexOf('//@include engine/genealogy-engine.js')<main.indexOf('//@include engine/campaign-creation.js'));

// Execute the actual draft relationship helpers and canonical RGS schema +
// genealogy import path with a campaign-shaped party.
const context={Date,Math,String,Number,Object,Array,Set,Map,JSON};
vm.createContext(context);
vm.runInContext(`
${draft}
${schema}
${genealogy}
globalThis.api={createUwePartyRelationship,rgsEmptyState,rgsNormalizeState};
`,context);
const profiles=[
 {id:'character:protagonist',identity:{name:'Ari'},relationships:[]},
 {id:'character:player-2',identity:{name:'Cato'},relationships:[]},
 {id:'character:companion-1',identity:{name:'Bela'},relationships:[]},
 {id:'character:companion-2',identity:{name:'Dara'},relationships:[]}
];
const links=[
 ['character:protagonist','character:companion-1','Friend','link:lead-companion'],
 ['character:protagonist','character:player-2','Ally','link:lead-player2'],
 ['character:companion-1','character:companion-2','Rival','link:companion-pair'],
 ['character:player-2','character:companion-1','Mentor','link:player-mentor'],
 ['character:companion-1','character:companion-2','Master','link:master-disciple'],
 ['character:protagonist','character:companion-2','Parent','link:parent-child']
];
for(const [from,to,type,id] of links){
 const result=context.api.createUwePartyRelationship(profiles,from,to,{id,type,disposition:'Friendly',trustLevel:75});
 assert.equal(result.ok,true,`draft link ${id} is created`);
}
const state={
 t:0,char:{name:'Ari'},
 party:{playerControlled:profiles.slice(0,2),companions:profiles.slice(2)},
 npcRecords:{'npc:companion-1':{id:'npc:companion-1',name:'Bela'},'npc:companion-2':{id:'npc:companion-2',name:'Dara'}},
 rel:{}
};
state.rgs=context.api.rgsEmptyState();
context.api.rgsNormalizeState(state);
const edges=Object.values(state.rgs.relationshipsById);
const hasEdge=(type,from,to)=>edges.some(x=>x.type===type&&x.fromCharacterId===from&&x.toCharacterId===to);
assert.ok(hasEdge('friend','character:protagonist','character:companion-1'),'protagonist-companion link reaches canonical RGS');
assert.ok(hasEdge('ally','character:protagonist','character:player-2'),'protagonist-additional-player link reaches canonical RGS');
assert.ok(hasEdge('mentor','character:player-2','character:companion-1'),'mentor/student role is directionally normalized');
assert.ok(hasEdge('master_disciple','character:companion-1','character:companion-2'),'master/disciple role is directionally normalized');
assert.ok(Object.values(state.rgs.parentageById).some(x=>x.parentCharacterId==='character:protagonist'&&x.childCharacterId==='character:companion-2'&&x.type==='biological'),'parent/child link becomes a canonical parentage fact');
assert.equal(state.rgs.migration.unresolved.length,0,'all explicit party references resolve without name matching');

const relationshipCount=Object.keys(state.rgs.relationshipsById).length;
const parentageCount=Object.keys(state.rgs.parentageById).length;
const reloaded=JSON.parse(JSON.stringify(state));
context.api.rgsNormalizeState(reloaded);
assert.equal(Object.keys(reloaded.rgs.relationshipsById).length,relationshipCount,'save/reload normalization does not duplicate canonical relationship facts');
assert.equal(Object.keys(reloaded.rgs.parentageById).length,parentageCount,'save/reload normalization does not duplicate canonical parentage facts');
assert.ok(Object.values(reloaded.rgs.parentageById).some(x=>x.parentCharacterId==='character:protagonist'&&x.childCharacterId==='character:companion-2'),'parentage survives JSON save/reload');
console.log('PASS RGS R7.9 campaign-launch party relationship normalization and save/reload contract.');
