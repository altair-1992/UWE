#!/usr/bin/env node
// Regenerates the native-browser IndexedDB acceptance page from the live storage helpers.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'core/storage.js'),'utf8');
function extract(start,end){const a=source.indexOf(start);const b=source.indexOf(end,a);if(a<0||b<=a)throw new Error(`Unable to extract ${start}`);return source.slice(a,b).trimEnd();}
let html=fs.readFileSync(path.join(root,'tests/phase-i4-increment-7-indexeddb-acceptance.template.html'),'utf8');
html=html.replace('__OPEN_IDB__',extract('    function openIDB() {','    // IndexedDB write, one record'));
html=html.replace('__REPLACE_CAMPAIGN_DATA__',extract('    async function replaceCampaignData(next, nextState, previous = {}, expectedRevision) {','    // backend-agnostic bulk write'));
if(html.includes('__OPEN_IDB__')||html.includes('__REPLACE_CAMPAIGN_DATA__'))throw new Error('Browser harness generation left unresolved placeholders.');
fs.writeFileSync(path.join(root,'tests/phase-i4-increment-7-indexeddb-acceptance.html'),html);
console.log('Generated browser acceptance page from core/storage.js.');
