import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = vm.createContext({
  clone: value => structuredClone(value),
  cl: (value, min, max) => Math.max(min, Math.min(max, value)),
  STARTING_BODY_OPTIONS: ['Human'],
  STARTING_APTITUDE_OPTIONS: ['Generalist'],
  STARTING_PROFESSION_OPTIONS: ['Wanderer'],
  STARTING_TECHNIQUE_OPTIONS: ['Basic Technique'],
  PERSONALITY_ARCHETYPES: ['Adaptive'],
  getPresetCreationPool: preset => preset.pool,
  getCreationSchema: preset => preset.schema
});
vm.runInContext(fs.readFileSync(path.join(root, 'data/creation-draft.js'), 'utf8'), context);

const result = vm.runInContext(`(() => {
  const oldPreset = {
    id: 'old', name: 'Old World', genre: 'Old Genre', defaultRules: 'old rules',
    lore: { premise: 'old premise' }, origins: [{ name: 'Outlander' }, { name: 'Noble' }],
    factionRanks: ['Initiate', 'Elder'],
    pool: { bodies: ['Human', 'Android'], aptitudes: ['Psi'], professions: ['Agent'], techniques: ['Pulse'], regions: ['Old Reach'], places: ['Old Port'], traitsA: ['Quick'], traitsB: ['Sharp'] },
    schema: { archetypes: ['Stoic'], temperaments: ['Calm'], ambitions: ['Rule'], extras: [{id:'oldExtra', def:'old'}] }
  };
  const nextPreset = {
    id: 'next', name: 'New World', genre: 'New Genre', defaultRules: 'new rules',
    lore: { premise: 'new premise' }, origins: [{ name: 'Citizen' }, { name: 'Noble' }],
    factionRanks: ['Recruit', 'Captain'],
    pool: { bodies: ['Human', 'Synth'], aptitudes: ['Empathy'], professions: ['Medic'], techniques: ['Mend'], regions: ['New Reach'], places: ['New Port'], traitsA: ['Patient'], traitsB: ['Kind'] },
    schema: { archetypes: ['Healer'], temperaments: ['Gentle'], ambitions: ['Protect'], extras: [{id:'newExtra', def:'new'}] }
  };
  const draft = {
    presetId: 'old', variantId: 'OldVariant', name: 'Player Hero', age: 31,
    body: 'Android', aptitude: 'Custom Psi Blend', profession: 'Agent',
    startingTechnique: 'Pulse', region: 'Old Reach', place: 'Custom Hideout',
    traitA: 'Quick', traitB: 'Custom Trait', archetype: 'Stoic',
    temperament: 'Custom Temperament', ambition: 'Rule', originName: 'Outlander', originIdx: 0,
    factionRank: 'Elder', worldName: 'Old World', presetLabel: 'Old Genre',
    worldRules: 'My own rules', worldPremise: 'old premise', extras: {oldExtra:'custom'}
  };
  const transitioned = transitionCreationDraft(draft, oldPreset, nextPreset, 'VariantB');
  return { transitioned, original: draft };
})()`, context);

const d = result.transitioned;
assert.equal(d.presetId, 'next');
assert.equal(d.variantId, 'VariantB');
assert.equal(d.name, 'Player Hero');
assert.equal(d.age, 31);
assert.equal(d.body, 'Human', 'old-preset-only selection should reset to compatible target default');
assert.equal(d.aptitude, 'Custom Psi Blend', 'custom values should survive preset changes');
assert.equal(d.profession, 'Medic');
assert.equal(d.startingTechnique, 'Mend');
assert.equal(d.region, 'New Reach');
assert.equal(d.place, 'Custom Hideout');
assert.equal(d.traitA, 'Patient');
assert.equal(d.traitB, 'Custom Trait');
assert.equal(d.archetype, 'Healer');
assert.equal(d.temperament, 'Custom Temperament');
assert.equal(d.ambition, 'Protect');
assert.equal(d.originName, 'Citizen');
assert.equal(d.originIdx, 0);
assert.equal(d.factionRank, 'Recruit');
assert.equal(d.worldName, 'New World');
assert.equal(d.presetLabel, 'New Genre');
assert.equal(d.worldRules, 'My own rules', 'custom world rules should be preserved');
assert.equal(d.worldPremise, 'new premise', 'untouched preset premise should follow the target preset');
assert.equal(d.extras.oldExtra, 'custom');
assert.equal(d.extras.newExtra, 'new');
assert.equal(result.original.presetId, 'old', 'transition must not mutate the source draft');

const modeSwitchSource = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
assert.ok(modeSwitchSource.includes("function setCreationMode(mode)"));
assert.ok(modeSwitchSource.includes("setCreationMode('basic')"));
assert.ok(modeSwitchSource.includes("setCreationMode('advanced')"));
assert.ok(modeSwitchSource.includes("setCreationMode('ai')"));
assert.ok(modeSwitchSource.includes('transitionCreationDraft(draft, previousPreset, nextPreset, \'Standard\')'));
console.log('PASS preset/variant transitions preserve compatible and custom draft fields');
console.log('PASS incompatible preset selections reset to target defaults');
console.log('PASS mode controls use one normalized shared draft');
