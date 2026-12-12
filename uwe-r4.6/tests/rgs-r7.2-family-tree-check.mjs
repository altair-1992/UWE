import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function element(tag){return {tag,children:[],style:{},attributes:{},listeners:{},value:'',setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,fn){this.listeners[k]=fn;},append(...xs){this.children.push(...xs);},focus(){},remove(){this.removed=true;},set textContent(v){this._text=String(v);},get textContent(){return this._text||this.children.map(x=>x?.textContent||'').join(' ');}};}
const document={body:element('body'),createElement:element};
const S={char:{name:'Ari'},party:{playerControlled:[{id:'character:protagonist',identity:{name:'Ari'}}],companions:[]},npcRecords:{'npc:parent':{name:'Mira'},'npc:grandparent':{name:'Sena'},'npc:child':{name:'Ren'},'npc:disputed':{name:'Unknown claimant'},'npc:private-parent':{name:'Hidden parent'}},rel:{},rgs:{parentageById:{
 p1:{id:'p1',parentCharacterId:'npc:parent',childCharacterId:'character:protagonist',type:'biological',status:'active',certainty:'confirmed'},
 p2:{id:'p2',parentCharacterId:'npc:grandparent',childCharacterId:'npc:parent',type:'biological',status:'active',certainty:'probable'},
 p3:{id:'p3',parentCharacterId:'character:protagonist',childCharacterId:'npc:child',type:'adoptive',status:'active',certainty:'confirmed'},
 p4:{id:'p4',parentCharacterId:'npc:disputed',childCharacterId:'character:protagonist',type:'legal',status:'disputed',certainty:'disputed'},
 p5:{id:'p5',parentCharacterId:null,childCharacterId:'character:protagonist',type:'gestational',status:'active',certainty:'unknown'},\n p6:{id:'p6',parentCharacterId:'npc:private-parent',childCharacterId:'character:protagonist',type:'biological',status:'active',certainty:'confirmed',secrecy:{level:'private'},originEventId:'evt-private-parent'}
},parentageClaimsById:{
 claim1:{id:'claim1',childCharacterId:'character:protagonist',parentCharacterId:'',state:'proposed',type:'biological',certainty:'unknown',source:'Awaiting evidence'},
 claim2:{id:'claim2',childCharacterId:'character:protagonist',parentCharacterId:'npc:disputed',state:'disputed',type:'legal',certainty:'disputed',source:'Conflicting testimony'}
}}};
const app={state:S};
const ancestors=[{characterId:'npc:parent',generation:1,viaParentageId:'p1',type:'biological'},{characterId:'npc:grandparent',generation:2,viaParentageId:'p2',type:'biological'}];
const descendants=[{characterId:'npc:child',generation:1,viaParentageId:'p3',type:'adoptive'}];
const context={app,document,notify(){},rgsResolveCharacterId:(_s,id)=>({ok:true,id}),rgsEnsureState:s=>s.rgs,rgsGetAncestors:()=>ancestors,rgsGetDescendants:()=>descendants,rgsDossierCharacterName:(s,id)=>id==='character:protagonist'?'Ari':s.npcRecords[id]?.name||id};
const source=fs.readFileSync(path.join(root,'app/family-tree.js'),'utf8');
assert.match(source,/grid-template-columns:repeat\(auto-fit/,'family tree layout adapts to narrow screens');
new Function(...Object.keys(context),source)(...Object.values(context));
const before=JSON.stringify(S);
app.openRgsFamilyTree('character:protagonist');
assert.equal(document.body.children.length,1,'family tree opens');
let overlay=document.body.children[0];
let rendered=overlay.textContent;
for(const text of ['Family tree','Ancestors · upward generations','Generation −1','Generation −2','Ari','Mira','Sena','Descendants · downward generations','Ren','Other recorded parentage','disputed','proposed','Unknown / unrecorded parent','Awaiting evidence','Conflicting testimony']) assert.ok(rendered.includes(text),'renders '+text);
assert.equal(overlay.children[0].attributes.role,'dialog','dialog semantics present');
assert.ok(overlay.textContent.includes('Open dossier'),'character dossier navigation exists');\nassert.ok(!rendered.includes('Hidden parent'),'unshared private parentage is excluded from the viewer projection');
const select=overlay.children[0].children[0].children[1].children.find(x=>x.tag==='label')?.children[0];
assert.ok(select,'generation depth selector exists');
select.value='4';select.listeners.change();
assert.equal(document.body.children.length,2,'depth change replaces tree with new view');
assert.equal(JSON.stringify(S),before,'family tree does not mutate campaign genealogy');
console.log('RGS R7.2 multi-generation family tree, disputed claims, navigation, depth control and read-only checks passed.');
