import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['engine/relationship-schema.js','engine/relationship-graph.js','engine/genealogy-engine.js','engine/relationship-kinship.js'];
const main = fs.readFileSync(path.join(root,'main.js'),'utf8');
assert.match(main,/\/\@include engine\/relationship-kinship\.js/,'R3 kinship service is included in the application bundle');
const source = files.map(file => fs.readFileSync(path.join(root,file),'utf8')).join('\n');
const context = { Date, Math, String, Number, Object, Array, Set, Map, JSON };
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.api={rgsEmptyState,rgsNormalizeState,rgsCreateParentage,rgsApplyRelationshipEvent,rgsGetKinshipBetween,rgsGetKinshipNetwork,rgsGetGenealogyIndex};`,context);
const api=context.api;
const names=['focal','parent-a','parent-b','grandparent','aunt','cousin','sibling','half-sibling','other-parent','spouse','spouse-parent','step-parent','step-sibling','mentor','student','master','disciple'];
const S={t:1,char:{name:'Focal'},rel:{},npcRecords:{},socialLinks:[],family:{spouses:[],children:[]},party:{playerControlled:names.map(id=>({id,identity:{name:id},relationships:[]})),companions:[]}};
api.rgsNormalizeState(S);
const parent=(id,p,c,type='biological')=>{const result=api.rgsCreateParentage(S,{id,parentCharacterId:p,childCharacterId:c,type,geneticContribution:type==='biological'},{eventId:`evt-${id}`,timestamp:1});assert.equal(result.ok,true,`parentage ${id}`);};
parent('gp-pa','grandparent','parent-a');
parent('gp-pb','grandparent','parent-b');
parent('pa-focal','parent-a','focal');
parent('pb-focal','parent-b','focal');
parent('pa-sibling','parent-a','sibling');
parent('other-half','other-parent','half-sibling');
parent('pa-half','parent-a','half-sibling');
parent('gp-aunt','grandparent','aunt');
parent('aunt-cousin','aunt','cousin');
parent('spouse-parentage','spouse-parent','spouse');
assert.equal(api.rgsGetKinshipBetween(S,'focal','parent-a').relations[0].label,'Biological parent');
assert.equal(api.rgsGetKinshipBetween(S,'parent-a','focal').relations[0].label,'Biological child');
assert.equal(api.rgsGetKinshipBetween(S,'focal','grandparent',{maxDepth:1}).relations.some(x=>x.code==='grandparent'),false,'bounded depth excludes more distant ancestors');
assert.equal(api.rgsGetKinshipBetween(S,'focal','grandparent').relations.some(x=>x.code==='grandparent'&&x.label==='Grandparent'),true);
assert.equal(api.rgsGetKinshipBetween(S,'focal','sibling').relations.some(x=>x.label==='Half-sibling'),true);
assert.equal(api.rgsGetKinshipBetween(S,'focal','half-sibling').relations.some(x=>x.label==='Half-sibling'),true);
assert.equal(api.rgsGetKinshipBetween(S,'focal','aunt').relations.some(x=>x.code==='aunt_uncle'),true);
assert.equal(api.rgsGetKinshipBetween(S,'focal','cousin').relations.some(x=>x.code==='cousin'&&x.label==='1st cousin'),true);
const createSpouse=(id,a,b)=>api.rgsApplyRelationshipEvent(S,{id,type:'relationship.created',timestamp:2,payload:{relationship:{id:`rel-${id}`,fromCharacterId:a,toCharacterId:b,type:'spouse'}}});
assert.equal(createSpouse('spouse-focal','focal','spouse').ok,true);
assert.equal(api.rgsGetKinshipBetween(S,'focal','spouse').relations.some(x=>x.code==='spouse'),true);
assert.equal(api.rgsGetKinshipBetween(S,'focal','spouse-parent').relations.some(x=>x.code==='parent_in_law'),true);
assert.equal(createSpouse('spouse-parent-step','parent-a','step-parent').ok,true);
parent('step-parent-child','step-parent','step-sibling');
assert.equal(api.rgsGetKinshipBetween(S,'focal','step-parent').relations.some(x=>x.code==='step_parent'),true);
assert.equal(api.rgsGetKinshipBetween(S,'focal','step-sibling').relations.some(x=>x.code==='step_sibling'),true);
assert.equal(api.rgsApplyRelationshipEvent(S,{id:'mentor-link',type:'relationship.created',payload:{relationship:{id:'mentor-edge',fromCharacterId:'mentor',toCharacterId:'student',type:'mentor'}}}).ok,true);
assert.equal(api.rgsGetKinshipBetween(S,'mentor','student').relations.some(x=>x.label==='Student'),true);
assert.equal(api.rgsGetKinshipBetween(S,'student','mentor').relations.some(x=>x.label==='Mentor'),true);
assert.equal(api.rgsApplyRelationshipEvent(S,{id:'master-link',type:'relationship.created',payload:{relationship:{id:'master-edge',fromCharacterId:'master',toCharacterId:'disciple',type:'master_disciple'}}}).ok,true);
assert.equal(api.rgsGetKinshipBetween(S,'master','disciple').relations.some(x=>x.label==='Disciple'),true);
const before=Object.keys(S.rgs.relationshipsById).length;
const network=api.rgsGetKinshipNetwork(S,'focal');
assert.equal(network.ok,true);
assert.equal(network.members.some(x=>x.characterId==='cousin'&&x.relations.some(y=>y.code==='cousin')),true);
assert.equal(Object.keys(S.rgs.relationshipsById).length,before,'derived kinship does not create duplicate canonical relationship records');
// Cache invalidation: newly added direct parentage is visible immediately.
assert.equal(api.rgsGetKinshipBetween(S,'focal','other-parent').relations.length,0);
parent('new-parent-focal','other-parent','focal','adoptive');
assert.equal(api.rgsGetKinshipBetween(S,'focal','other-parent').relations.some(x=>x.label==='Adoptive parent'),true);
// Explicitly declared extended-family roles remain visible when parentage is not known.
const declaredState={t:3,char:{name:'Declared focal'},rel:{},npcRecords:{},socialLinks:[],family:{spouses:[],children:[]},party:{playerControlled:[
  {id:'decl-focal',identity:{name:'Declared focal'},relationships:[
    {id:'decl-grandparent',targetCharacterId:'decl-grand',type:'Grandparent'},
    {id:'decl-aunt',targetCharacterId:'decl-auntie',type:'Aunt / uncle'},
    {id:'decl-best-friend',targetCharacterId:'decl-friend',type:'Best friend'},
    {id:'decl-former-spouse',targetCharacterId:'decl-ex',type:'Former spouse'}
  ]},
  {id:'decl-grand',identity:{name:'Grandparent'},relationships:[{id:'decl-grandparent',targetCharacterId:'decl-focal',type:'Grandchild'}]},
  {id:'decl-auntie',identity:{name:'Aunt'},relationships:[{id:'decl-aunt',targetCharacterId:'decl-focal',type:'Niece / nephew'}]},
  {id:'decl-friend',identity:{name:'Friend'},relationships:[{id:'decl-best-friend',targetCharacterId:'decl-focal',type:'Best friend'}]},
  {id:'decl-ex',identity:{name:'Former spouse'},relationships:[{id:'decl-former-spouse',targetCharacterId:'decl-focal',type:'Former spouse'}]}
],companions:[]}};
api.rgsNormalizeState(declaredState);
assert.equal(api.rgsGetKinshipBetween(declaredState,'decl-focal','decl-grand').relations.some(x=>x.code==='grandparent'&&x.declared),true);
assert.equal(api.rgsGetKinshipBetween(declaredState,'decl-focal','decl-auntie').relations.some(x=>x.code==='aunt_uncle'&&x.declared),true);
assert.equal(api.rgsGetKinshipBetween(declaredState,'decl-auntie','decl-focal').relations.some(x=>x.code==='niece_nephew'&&x.declared),true);
assert.equal(api.rgsGetKinshipBetween(declaredState,'decl-focal','decl-friend').relations.some(x=>x.code==='best_friend'),true);
assert.equal(api.rgsGetKinshipBetween(declaredState,'decl-focal','decl-ex').relations.some(x=>x.code==='former_spouse'),true);
// Bounded ancestry traversal avoids unbounded projection work.
assert.equal(api.rgsGetGenealogyIndex(S).parentsByChild instanceof Map,true);
console.log('PASS RGS R3 automatic kinship propagation: person-relative parent/child, grandparents, siblings, aunt/uncle, cousins, spouse/in-laws, step-family, mentor/master roles, network projection, no derived writes and cache invalidation.');
