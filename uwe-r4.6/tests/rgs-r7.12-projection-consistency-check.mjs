import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const engineFiles=[
 'engine/relationship-schema.js','engine/relationship-events.js','engine/relationship-graph.js',
 'engine/genealogy-engine.js','engine/relationship-kinship.js','engine/relationship-knowledge.js',
 'engine/relationship-reproduction.js','engine/relationship-culture.js','engine/relationship-legitimacy.js',
 'engine/relationship-dynasty.js'
];
const engine=engineFiles.map(file=>fs.readFileSync(path.join(root,file),'utf8')).join('\n');
const dossier=fs.readFileSync(path.join(root,'app/character-relationship-dossier.js'),'utf8');
const tree=fs.readFileSync(path.join(root,'app/family-tree.js'),'utf8');

function element(tag){
 return {tag,children:[],style:{},attributes:{},listeners:{},value:'',className:'',type:'',_text:'',removed:false,
  setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,fn){this.listeners[k]=fn;},
  append(...items){this.children.push(...items);},focus(){},remove(){this.removed=true;},
  set textContent(v){this._text=String(v);this.children=[];},
  get textContent(){return this._text+this.children.map(x=>x?.textContent||'').join(' ');}};
}
const document={body:element('body'),createElement:element};
const S={t:100,char:{name:'Ari'},rel:{},npcRecords:{
 'npc:public-parent':{id:'npc:public-parent',name:'Public Parent'},
 'npc:secret-parent':{id:'npc:secret-parent',name:'Secret Parent'},
 'npc:public-child':{id:'npc:public-child',name:'Public Child'},
 'npc:secret-child':{id:'npc:secret-child',name:'Secret Child'},
 'npc:secret-sibling':{id:'npc:secret-sibling',name:'Secret Sibling'},
 'npc:secret-spouse':{id:'npc:secret-spouse',name:'Secret Spouse'},
 'npc:secret-spouse-parent':{id:'npc:secret-spouse-parent',name:'Secret Spouse Parent'},
 'npc:stepchild':{id:'npc:stepchild',name:'Secret Stepchild'},
 'npc:declared-secret-sibling':{id:'npc:declared-secret-sibling',name:'Declared Secret Sibling'},
 'npc:declared-secret-cousin':{id:'npc:declared-secret-cousin',name:'Declared Secret Cousin'}
},party:{playerControlled:[{id:'character:protagonist',control:'player',identity:{name:'Ari'}}],companions:[]}};
const app={state:S};
const context={app,document,notify(){},console,Date,Math,JSON,Object,Array,String,Number,Set,Map,WeakMap,Promise,
 normalizeUweCharacter:(p)=>({identity:p.identity||{}})};
vm.createContext(context);
vm.runInContext(engine,context);
vm.runInContext(dossier,context);
vm.runInContext(tree,context);

const publicParent=context.rgsCreateParentage(S,{id:'p-public',parentCharacterId:'npc:public-parent',childCharacterId:'character:protagonist',type:'biological',certainty:'confirmed',secrecy:{level:'public'}},{eventId:'evt-p-public',timestamp:100});
const secretParent=context.rgsCreateParentage(S,{id:'p-secret',parentCharacterId:'npc:secret-parent',childCharacterId:'character:protagonist',type:'biological',certainty:'confirmed',secrecy:{level:'secret'}},{eventId:'evt-p-secret',timestamp:101});
const publicChild=context.rgsCreateParentage(S,{id:'p-public-child',parentCharacterId:'character:protagonist',childCharacterId:'npc:public-child',type:'adoptive',certainty:'confirmed',secrecy:{level:'public'}},{eventId:'evt-p-public-child',timestamp:102});
const secretChild=context.rgsCreateParentage(S,{id:'p-secret-child',parentCharacterId:'character:protagonist',childCharacterId:'npc:secret-child',type:'biological',certainty:'confirmed',secrecy:{level:'secret'}},{eventId:'evt-p-secret-child',timestamp:103});
const secretSibling=context.rgsCreateParentage(S,{id:'p-secret-sibling',parentCharacterId:'npc:secret-parent',childCharacterId:'npc:secret-sibling',type:'biological',certainty:'confirmed',secrecy:{level:'secret'}},{eventId:'evt-p-secret-sibling',timestamp:104});
for(const result of [publicParent,secretParent,publicChild,secretChild,secretSibling])assert.equal(result.ok,true,'parentage fact created');

const r=context.rgsEnsureState(S);
r.parentageClaimsById['claim-secret']={id:'claim-secret',parentCharacterId:'npc:secret-parent',childCharacterId:'character:protagonist',type:'biological',state:'proposed',certainty:'suspected',secrecy:{level:'secret'},source:'Hidden testimony'};
r.relationshipsById['spouse-secret']={id:'spouse-secret',fromCharacterId:'character:protagonist',toCharacterId:'npc:secret-spouse',type:'spouse',status:'active',secrecy:{level:'secret'}};
r.relationshipsById['sibling-secret']={id:'sibling-secret',fromCharacterId:'character:protagonist',toCharacterId:'npc:declared-secret-sibling',type:'sibling',status:'active',secrecy:{level:'secret'}};
r.relationshipsById['cousin-secret']={id:'cousin-secret',fromCharacterId:'character:protagonist',toCharacterId:'npc:declared-secret-cousin',type:'family',subtype:'cousin',status:'active',secrecy:{level:'secret'}};
r.parentageById['p-spouse-parent']={id:'p-spouse-parent',parentCharacterId:'npc:secret-spouse-parent',childCharacterId:'npc:secret-spouse',type:'biological',status:'active',certainty:'confirmed',secrecy:{level:'public'}};
r.parentageById['p-stepchild']={id:'p-stepchild',parentCharacterId:'npc:secret-spouse',childCharacterId:'npc:stepchild',type:'biological',status:'active',certainty:'confirmed',secrecy:{level:'public'}};
r.projectionMetadata.relationshipRevision=(Number(r.projectionMetadata.relationshipRevision)||0)+1;
r.projectionMetadata.genealogyRevision=(Number(r.projectionMetadata.genealogyRevision)||0)+1;

assert.ok(context.rgsGetAncestors(S,'character:protagonist').some(x=>x.characterId==='npc:public-parent'));
assert.ok(!context.rgsGetAncestors(S,'character:protagonist').some(x=>x.characterId==='npc:secret-parent'),'default ancestors exclude secret parentage');
assert.ok(context.rgsGetAncestors(S,'character:protagonist',{includeSecret:true}).some(x=>x.characterId==='npc:secret-parent'),'explicit secret-inclusive ancestor query can include it');
assert.ok(context.rgsGetDescendants(S,'character:protagonist').some(x=>x.characterId==='npc:public-child'));
assert.ok(!context.rgsGetDescendants(S,'character:protagonist').some(x=>x.characterId==='npc:secret-child'),'default descendants exclude secret parentage');
assert.ok(context.rgsGetDescendants(S,'character:protagonist',{includeSecret:true}).some(x=>x.characterId==='npc:secret-child'));
assert.ok(!context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-parent').relations.some(x=>x.code==='parent'));
assert.ok(context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-parent',{includeSecret:true}).relations.some(x=>x.code==='parent'));
assert.ok(!context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-sibling').relations.some(x=>x.code==='sibling'));
assert.ok(context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-sibling',{includeSecret:true}).relations.some(x=>x.code==='sibling'));
assert.ok(!context.rgsGetKinshipBetween(S,'character:protagonist','npc:declared-secret-sibling').relations.some(x=>x.code==='sibling'));
assert.ok(context.rgsGetKinshipBetween(S,'character:protagonist','npc:declared-secret-sibling',{includeSecret:true}).relations.some(x=>x.code==='sibling'));
assert.ok(!context.rgsGetKinshipBetween(S,'character:protagonist','npc:declared-secret-cousin').relations.some(x=>x.code==='cousin'));
assert.ok(context.rgsGetKinshipBetween(S,'character:protagonist','npc:declared-secret-cousin',{includeSecret:true}).relations.some(x=>x.code==='cousin'));
assert.ok(!context.rgsGetCousins(S,'character:protagonist').some(x=>x.characterId==='npc:declared-secret-cousin'));
assert.ok(context.rgsGetCousins(S,'character:protagonist',{includeSecret:true}).some(x=>x.characterId==='npc:declared-secret-cousin'));
assert.ok(!context.rgsGetInLaws(S,'character:protagonist').spouseFamily.includes('npc:secret-spouse-parent'));
assert.ok(context.rgsGetInLaws(S,'character:protagonist',{includeSecret:true}).spouseFamily.includes('npc:secret-spouse-parent'));
assert.ok(!context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-spouse').relations.some(x=>x.code==='spouse'));
assert.ok(context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-spouse',{includeSecret:true}).relations.some(x=>x.code==='spouse'));
assert.ok(!context.rgsGetStepRelations(S,'character:protagonist').stepChildren.includes('npc:stepchild'));
assert.ok(context.rgsGetStepRelations(S,'character:protagonist',{includeSecret:true}).stepChildren.includes('npc:stepchild'));
assert.ok(!context.rgsGetKinshipNetwork(S,'character:protagonist',{limit:100}).members.some(x=>x.characterId==='npc:secret-parent'||x.characterId==='npc:secret-child'));

// Repeatedly alternate visibility modes to exercise the genealogy and kinship caches.
assert.ok(!context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-parent').relations.some(x=>x.code==='parent'));
assert.ok(context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-parent',{includeSecret:true}).relations.some(x=>x.code==='parent'));
assert.ok(!context.rgsGetKinshipBetween(S,'character:protagonist','npc:secret-parent').relations.some(x=>x.code==='parent'));

app.openRgsFamilyTree('character:protagonist');
assert.equal(document.body.children.length,1);
const treeText=document.body.children[0].textContent;
assert.ok(treeText.includes('Public Parent')&&treeText.includes('Public Child'));
for(const secret of ['Secret Parent','Secret Child','Secret Sibling','Secret Spouse','Secret Stepchild','Declared Secret Sibling','Declared Secret Cousin','claim-secret'])assert.ok(!treeText.includes(secret),'family tree hides '+secret);
assert.ok(treeText.includes('Direct parentage: 1'),'secret parentage is not included in direct-parent count');
document.body.children[0].remove();document.body.children=[];

app.openCharacterRelationshipDossier('character:protagonist');
assert.equal(document.body.children.length,1);
const dossierText=document.body.children[0].textContent;
assert.ok(dossierText.includes('Parentage facts'));
assert.ok(dossierText.includes('Public Parent')&&dossierText.includes('Public Child'));
for(const secret of ['Secret Parent','Secret Child','Secret Sibling','Secret Spouse','Secret Stepchild','claim-secret'])assert.ok(!dossierText.includes(secret),'dossier derived projections hide '+secret);
assert.equal(r.parentageById['p-secret'].status,'active','read-only views do not mutate canonical secret fact');
console.log('PASS RGS R7.12 secret-aware genealogy, kinship, family tree and dossier projection consistency.');
