import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const architectureStart=main.indexOf('function renderCharacterArchitectureControls');
const architectureEnd=main.indexOf('\n    function ',architectureStart+20);
assert.ok(architectureStart>=0&&architectureEnd>architectureStart,'character architecture renderer is present');
const architecture=main.slice(architectureStart,architectureEnd);
const stageStart=main.indexOf('const stageRenderers = {');
const stageEnd=main.indexOf('stageRenderers.review =',stageStart);
assert.ok(stageStart>=0&&stageEnd>stageStart,'Creation Studio stage renderer map is present');
const stage=main.slice(stageStart,stageEnd);

for(const [scope,label] of [['affiliations','affiliationsPanel'],['resources','resourcePanel'],['companions','companionAvailability'],['relationships','relationshipEditors']]){
  assert.ok(architecture.includes(`stageScope === '${scope}'`),`dedicated ${scope} renderer scope exists`);
  assert.ok(architecture.includes(label),`${scope} renderer preserves its existing editor`);
}
for(const section of ['starting-location','origin-background','starting-affiliations','starting-resources','starting-family-bonds','starting-assets','starting-companions','starting-relationships','starting-scenario','opening-event','opening-hook-notes']){
  assert.ok(main.includes(`wrapCreationSection('${section}'`),`starting situation section ${section} remains rendered`);
}
assert.ok(stage.includes('stageRenderers.location();'),'starting situation retains location controls');
assert.ok(stage.includes('stageRenderers.origin();'),'starting situation retains origin controls');
assert.ok(stage.includes('stageRenderers.bonds();'),'starting situation retains family and asset controls');
assert.ok(stage.includes('stageRenderers.opening();'),'starting situation retains opening scenario and hook controls');
assert.ok(main.includes('draft.characterAffiliations'),'structured organization memberships remain draft-backed');
assert.ok(main.includes('draft.characterResources'),'structured starting resources remain draft-backed');
assert.ok(main.includes('draft.factionName')&&main.includes('draft.factionRank'),'legacy faction and rank fields remain editable');
console.log('PASS I6.2 starting situation has distinct location, origin, affiliation, resource, bond, asset, party and opening sections');
console.log('PASS I6.2 existing CreationDraft fields and specialized editors remain preserved');
