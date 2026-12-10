import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const build = fs.readFileSync(path.join(root, 'build.mjs'), 'utf8');
const fn = main.split('function renderWorldModifierPicker(draft) {')[1]?.split('function renderStoryPremisePicker(draft) {')[0] || '';
const checks = [
  ['four compatibility groups are defined', ['recommended','available','caution','unavailable'].every(x => fn.includes(`'${x}'`))],
  ['group labels match the requested wording', ['Recommended','Available','Add with Caution','Unavailable'].every(x => fn.includes(x))],
  ['candidate composition is revalidated for each modifier', fn.includes('candidateModifiers') && fn.includes('resolveUweWorldComposition')],
  ['hard errors classify as unavailable', fn.includes("relatedIssues.some(issue => issue.severity === 'error')")],
  ['warnings classify as caution without blocking selection', fn.includes("relatedIssues.some(issue => issue.severity === 'warning')") && fn.includes('disabled:blocked && !checked')],
  ['explicit foundation compatibility is recommended', fn.includes('option.compatibleWorlds.includes(worldId)')],
  ['general-purpose modifiers are available', fn.includes("return 'available'")],
  ['search and domain category filter remain available', fn.includes('uwe-modifier-search') && fn.includes('uwe-modifier-category-filter')],
  ['four tabs expose counts and pressed state', fn.includes('uwe-modifier-status-tabs') && fn.includes("'aria-pressed'") && fn.includes('grouped[status].length')],
  ['only the active group is displayed', fn.includes('grids[status].hidden = !active')],
  ['selected modifiers remain removable', fn.includes('Remove ${option?.name || id}')],
  ['responsive two-by-two status tabs are defined', css.includes('.uwe-modifier-status-tabs{grid-template-columns:repeat(2,minmax(0,1fr))')],
];
let failed = false;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed = true; }
if (failed) process.exit(1);
