import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function element(tag){return {tag,children:[],style:{},attributes:{},listeners:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,fn){this.listeners[k]=fn;},append(...xs){this.children.push(...xs);},focus(){},remove(){this.removed=true;},set textContent(v){this._text=String(v);},get textContent(){return this._text||this.children.map(x=>x?.textContent||'').join(' ');}};}
const document={body:element('body'),createElement:element};
const S={char:{name:'Ari'},party:{playerControlled:[{id:'character:protagonist',identity:{name:'Ari'}}],companions:[]},npcRecords:{'npc:heir':{name:'Mira'},'npc:monarch':{name:'Tarin'}},rel:{},rgs:{
 housesById:{house1:{id:'house1',name:'House Vale',houseType:'dynasty',motto:'Hold the Dawn',seat:'North Keep',notes:'A founding house.'}},
 successionTitlesById:{title1:{id:'title1',houseId:'house1',name:'High Crown',titleType:'sovereign',status:'active',currentHolderCharacterId:'npc:monarch'}},
 inheritanceClaimsById:{claim1:{id:'claim1',houseId:'house1',titleId:'title1',claimantCharacterId:'npc:heir',subjectCharacterId:'npc:monarch',basis:'descent',status:'contested',notes:'Two competing accounts.'}},
 successionAssessmentsById:{assessment1:{id:'assessment1',houseId:'house1',titleId:'title1',subjectCharacterId:'npc:monarch',outcome:'contested',candidates:[{claimantCharacterId:'npc:heir',outcome:'contested',reasons:['Conflicting evidence.']}] }},
 successionRulingsById:{ruling1:{id:'ruling1',houseId:'house1',titleId:'title1',successorCharacterId:'npc:heir',decision:'appointed',authority:'Council',reason:'Recorded settlement.'}}
}};
const app={state:S,openCharacterRelationshipDossier(id){this.opened=id;}};
const context={app,document,notify(){},rgsEnsureState:s=>s.rgs,rgsDossierCharacterName:(s,id)=>s.npcRecords[id]?.name||id};
const source=fs.readFileSync(path.join(root,'app/dynasty-overview.js'),'utf8');
new Function(...Object.keys(context),source)(...Object.values(context));
const before=JSON.stringify(S);
app.openRgsDynastyOverview();
assert.equal(document.body.children.length,1);
const overlay=document.body.children[0], rendered=overlay.textContent;
for(const value of ['Houses & dynasties','House Vale','Hold the Dawn','North Keep','High Crown','Mira','Tarin','contested','Conflicting evidence.','appointed','Council','Recorded settlement.']) assert.ok(rendered.includes(value),'renders '+value);
assert.equal(overlay.children[0].attributes.role,'dialog');
assert.ok(rendered.includes('Open dossier'));
assert.equal(JSON.stringify(S),before,'overview does not mutate canonical dynasty records');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
assert.match(main,/@include app\/dynasty-overview\.js/);
const dossier=fs.readFileSync(path.join(root,'app/character-relationship-dossier.js'),'utf8');
assert.match(dossier,/Houses & Dynasty/);
assert.match(dossier,/openRgsDynastyOverview/);
console.log('RGS R7.3 house and dynasty overview, succession records, dossier navigation and read-only checks passed.');
