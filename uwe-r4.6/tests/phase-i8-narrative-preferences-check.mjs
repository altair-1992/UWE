import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={console,Date,Math,JSON,structuredClone,clone:value=>value===undefined?undefined:structuredClone(value),cl:(value,min,max)=>Math.max(min,Math.min(max,value))};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'engine/world-composition.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'engine/creation-extension-system.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),context);

const raw={age:20,worldComposition:{narrativeStyles:['cinematic'],narrativeControls:{sceneDetail:85},narrativePreferences:{
  perspective:'first_person',tense:'past',viewpoint:'rotating_limited',dialogueStyle:'stylized',playerAgency:'guided',
  content:{violence:'offscreen',romance:'none',horror:'none',language:'clean'},
  avoidThemes:['animal cruelty','body horror'],notes:'Keep emotional consequences meaningful without graphic detail.'
}}};
const draft=vm.runInContext(`normalizeCreationDraft(${JSON.stringify(raw)},{id:'high_fantasy'})`,context);
assert.equal(draft.worldComposition.narrativePreferences.perspective,'first_person');
assert.equal(draft.worldComposition.narrativePreferences.tense,'past');
assert.equal(draft.worldComposition.narrativePreferences.content.violence,'offscreen');
assert.deepEqual(JSON.parse(JSON.stringify(draft.worldComposition.narrativePreferences.avoidThemes)),['animal cruelty','body horror']);
const resolved=vm.runInContext(`resolveUweWorldComposition({worldId:'high_fantasy',...(${JSON.stringify(draft.worldComposition)})})`,context);
assert.equal(Array.from(resolved.issues).some(issue=>issue.severity==='error'),false);
assert.ok(Array.from(resolved.issues).some(issue=>issue.code==='guided_compatibility')||resolved.selection.narrativeStyles.includes('cinematic'));
assert.equal(resolved.selection.narrativePreferences.playerAgency,'guided');
assert.equal(resolved.selection.narrativePreferences.notes,raw.worldComposition.narrativePreferences.notes);

const legacy=vm.runInContext(`normalizeCreationDraft({age:20,worldComposition:{narrativeStyles:['cinematic']}},{id:'high_fantasy'})`,context);
assert.equal(legacy.worldComposition.narrativePreferences.perspective,'second_person');
assert.equal(legacy.worldComposition.narrativePreferences.tense,'present');
assert.equal(legacy.worldComposition.narrativePreferences.playerAgency,'strict');

const invalid=vm.runInContext(`resolveUweWorldComposition({worldId:'high_fantasy',narrativePreferences:{perspective:'telepathic',tense:'future',viewpoint:'all-knowing-camera',dialogueStyle:'nonsense',playerAgency:'unrestricted',content:{violence:'graphic',romance:'unbounded',horror:'nightmare',language:'slur-heavy'},avoidThemes:'not-a-list'}})`,context);
for(const code of ['invalid_narrative_preference','invalid_narrative_content_preference','invalid_narrative_avoid_themes']){
  assert.ok(Array.from(invalid.issues).some(issue=>issue.code===code),`invalid narrative settings report ${code}`);
}
const malformed=vm.runInContext(`resolveUweWorldComposition({worldId:'high_fantasy',narrativePreferences:{content:[],avoidThemes:[42]}})`,context);
assert.ok(Array.from(malformed.issues).some(issue=>issue.code==='invalid_narrative_content_object'));
assert.ok(Array.from(malformed.issues).some(issue=>issue.code==='invalid_narrative_avoid_theme_entry'));

const campaign=fs.readFileSync(path.join(root,'engine/campaign-creation.js'),'utf8');
const prompt=fs.readFileSync(path.join(root,'app/prompt-and-patch.js'),'utf8');
assert.ok(campaign.includes('narrativePreferences:clone(worldComposition.selection.narrativePreferences || {})'));
assert.ok(campaign.includes('Campaign narrative preferences (presentation only)'));
assert.ok(prompt.includes('narrativePreferencePrompt'));
assert.ok(prompt.includes('const agencyGuidance='));
assert.ok(prompt.includes('never invent the protagonist’s intentional actions'));
assert.ok(campaign.includes('narrativeAgencyGuidance'));
console.log('PASS I8.2 legacy narrative defaults and bounded campaign preference normalization');
console.log('PASS I8.3 viewpoint, tense, dialogue, agency and content preference validation');
console.log('PASS I8.5 narrative preferences flow into campaign snapshot, opening prompt and ongoing AI turns');
