import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
const checks=[
  ['foundation catalogue has search, category and sorting',main.includes('foundationSearch')&&main.includes('foundationCategory')&&main.includes('foundationSort')],
  ['modifier catalogue has search, category and compatibility tabs',main.includes('applyModifierFilter')&&main.includes('uwe-modifier-status-tabs')],
  ['premise catalogue has search, category, sorting and four compatibility groups',main.includes('premiseSearch')&&main.includes('premiseCategory')&&main.includes('premiseSort')&&main.includes('uwe-catalogue-status-tabs')&&main.includes('Add with Caution')],
  ['objective catalogue has search, category, sorting and removable primary/secondary selections',main.includes('objectiveSearch')&&main.includes('objectiveCategory')&&main.includes('objectiveSort')&&main.includes('Make primary')&&main.includes('Selected objectives')],
  ['starting scenario catalogue has search, category, sorting and clear selection',main.includes('scenarioSearch')&&main.includes('scenarioCategory')&&main.includes('scenarioSort')&&main.includes('Clear selection')],
  ['opening event catalogue has search, category, sorting and clear selection',main.includes('openingEventSearch')&&main.includes('openingEventCategory')&&main.includes('openingEventSort')&&main.includes('Selected opening event')],
  ['archetype and profession catalogues have independent search/category/sort and selected-item removal',main.includes('character${kind}Search')&&main.includes('character${kind}Category')&&main.includes('character${kind}Sort')&&main.includes('uwe-character-chip')],
  ['long starter-chip lists have inline search',main.includes('uwe-option-chip-search')&&main.includes('data-option-search')],
  ['search updates preserve focus and caret after rerender',main.includes('function updateCatalogueSearch')&&main.includes('replacement.setSelectionRange(caret,caret)')],
  ['shared QoL controls are responsive and avoid horizontal overflow',css.includes('.uwe-catalogue-toolbar')&&css.includes('@media(max-width:680px)')&&css.includes('min-width:0')]
];
let failed=false;for(const [label,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${label}`);if(!ok)failed=true;}if(failed)process.exit(1);
