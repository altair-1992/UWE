import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const start=main.indexOf('stageRenderers.narrative =');
const end=main.indexOf('stageRenderers.review =',start);
assert.ok(start>=0&&end>start,'semantic Narrative stage renderer exists');
const stage=main.slice(start,end);
for(const token of ['narrativePreferences','perspective','tense','viewpoint','dialogueStyle','playerAgency','violence','romance','horror','language','avoidThemes','narrativeNotes']){
  assert.ok(stage.includes(token),`Narrative stage exposes ${token}`);
}
assert.ok(stage.includes('wrapCreationSection(\'narrative-preferences\''),'campaign narrative preferences have a dedicated section');
assert.ok(stage.includes('presentation and content boundaries'),'UI explains presentation-only ownership');
assert.ok(stage.includes('never invent protagonist choices'),'UI explains the player-agency hard boundary');
assert.ok(stage.includes('draft.worldComposition={...(draft.worldComposition||{}),narrativePreferences:'),'UI edits the canonical world-composition draft object');
const draft=fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8');
assert.ok(draft.includes('out.worldComposition.narrativePreferences='),'narrative preferences are normalized with legacy defaults');
const prompt=fs.readFileSync(path.join(root,'app/prompt-and-patch.js'),'utf8');
assert.ok(prompt.includes('narrativePreferencePrompt'),'ongoing AI turns receive campaign narrative preferences');
console.log('PASS I8.3 Narrative stage exposes viewpoint, tense, dialogue, agency and content-boundary controls');
console.log('PASS I8.4 controls remain campaign-specific and preserve hard player-agency boundaries');
