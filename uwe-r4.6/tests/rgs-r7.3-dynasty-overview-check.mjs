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
 inheritanceClaimsById:{claim1:{id:'claim1',houseId:'house1',titleId:'title1',claimantCharacterId:'npc:heir',subjectCharacterId:'npc:monarch',basis:'descent',status:'contested',notes:'Two competing accounts.'},hiddenClaim:{id:'hiddenClaim',houseId:'house1',claimantCharacterId:'npc:hidden-heir',subjectCharacterId:'npc:monarch',basis:'secret descent',status:'active',notes:'Hidden succession claimant evidence.'},secretClaim:{id:'secretClaim',houseId:'house1',claimantCharacterId:'npc:hidden-heir',subjectCharacterId:'npc:monarch',basis:'sealed descent',status:'active',visibility:'secret',notes:'Explicit secret claim must not leak from public event.'}},
 successionAssessmentsById:{assessment1:{id:'assessment1',houseId:'house1',titleId:'title1',subjectCharacterId:'npc:monarch',outcome:'contested',candidates:[{claimId:'claim1',claimantCharacterId:'npc:heir',outcome:'contested',reasons:['Conflicting evidence.']},{claimId:'hiddenClaim',claimantCharacterId:'npc:hidden-heir',outcome:'eligible',reasons:['Secret council evidence.']}] },hiddenAssessment:{id:'hiddenAssessment',houseId:'house1',subjectCharacterId:'npc:monarch',outcome:'unknown',candidates:[{claimantCharacterId:'npc:hidden-heir',outcome:'unknown',reasons:['Secret council evidence.']}] }},
 successionRulingsById:{ruling1:{id:'ruling1',houseId:'house1',titleId:'title1',successorCharacterId:'npc:heir',decision:'appointed',authority:'Council',reason:'Recorded settlement.'}},
 knowledgeById:{'character:protagonist|inheritance-claim:claim1':{characterId:'character:protagonist',factId:'inheritance-claim:claim1',state:'known'},'character:protagonist|succession-assessment:assessment1':{characterId:'character:protagonist',factId:'succession-assessment:assessment1',state:'believed'}},
 eventJournal:[{id:'evt-ruling1',type:'dynasty.succession.ruled',visibility:'public',actorCharacterId:'npc:monarch',payload:{rulingId:'ruling1'}},{id:'evt-secret-claim',type:'dynasty.inheritance.claim.created',visibility:'public',actorCharacterId:'npc:monarch',payload:{claimId:'secretClaim'}}]
}};
const app={state:S,openCharacterRelationshipDossier(id){this.opened=id;}};
const context={app,document,notify(){},rgsEnsureState:s=>s.rgs,rgsGetKnowledge:(s,characterId,factId)=>s.rgs.knowledgeById?.[`${characterId}|${factId}`]||null,rgsDossierCharacterName:(s,id)=>id==='character:protagonist'?'Ari':s.npcRecords[id]?.name||id};
const source=fs.readFileSync(path.join(root,'app/dynasty-overview.js'),'utf8');
new Function(...Object.keys(context),source)(...Object.values(context));
const before=JSON.stringify(S);
app.openRgsDynastyOverview({characterId:'character:protagonist'});
assert.equal(document.body.children.length,1);
const overlay=document.body.children[0], rendered=overlay.textContent;
for(const value of ['Houses & dynasties','House Vale','Hold the Dawn','North Keep','High Crown','Mira','Tarin','contested','Conflicting evidence.','appointed','Council','Recorded settlement.']) assert.ok(rendered.includes(value),'renders '+value);
assert.equal(overlay.children[0].attributes.role,'dialog');
assert.ok(rendered.includes('Knowledge perspective: Ari'),'shows the selected character knowledge perspective');
assert.ok(rendered.includes('Open dossier'));
assert.equal(JSON.stringify(S),before,'overview does not mutate canonical dynasty records');
assert.ok(!rendered.includes('Hidden succession claimant evidence.'));
assert.ok(!rendered.includes('Explicit secret claim must not leak from public event.'),'explicit secret record overrides a public event');
assert.ok(!rendered.includes('Secret council evidence.'));\nassert.ok(!rendered.includes('hidden-heir'),'hidden claimant identity is not disclosed through a known assessment');\nassert.ok(rendered.includes('Some claimant details are withheld'),'partially visible assessment is explicitly redacted');\nassert.ok(rendered.includes('Some claimant details are withheld') && rendered.includes('unknown'),'aggregate outcome is withheld when hidden candidates could affect it');
overlay.remove();
app.openRgsDynastyOverview({characterId:'npc:heir'});
const restricted=document.body.children.at(-1).textContent;
assert.ok(!restricted.includes('Two competing accounts.'),'another character cannot see an unshared private claim');
assert.ok(!restricted.includes('Conflicting evidence.'),'another character cannot see an unshared private assessment');
assert.ok(restricted.includes('Recorded settlement.'),'publicly available rulings remain accessible when the character has no contrary knowledge record');
S.rgs.knowledgeById['npc:heir|succession-ruling:ruling1']={characterId:'npc:heir',factId:'succession-ruling:ruling1',state:'unaware'};
app.openRgsDynastyOverview({characterId:'npc:heir'});
const unaware=document.body.children.at(-1).textContent;
assert.ok(!unaware.includes('Recorded settlement.'),'explicit unawareness suppresses even a publicly available ruling');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
assert.match(main,/@include app\/dynasty-overview\.js/);
const dossier=fs.readFileSync(path.join(root,'app/character-relationship-dossier.js'),'utf8');
assert.match(dossier,/Houses & Dynasty/);
assert.match(dossier,/openRgsDynastyOverview/);
console.log('RGS dynasty overview explicit knowledge, unawareness precedence, record secrecy, public availability, dossier navigation and read-only checks passed.');
