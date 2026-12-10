import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import format from '../../engine/package-format.js';
import contentApi from '../../engine/library-registry.js';
import presentationApi from '../../engine/presentation-registry.js';
import loader from '../../engine/package-contribution-loader.js';

const { UWELibraryRegistry } = contentApi;
const { UWEPresentationRegistry } = presentationApi;
const { stagePackageContributions, integrateStagedPackage, integrateStagedPackages, loadAndIntegratePackage, safeRelativePackagePath } = loader;
const content = new UWELibraryRegistry();
const presentation = new UWEPresentationRegistry();
const descriptor = {
  id: 'foundation.test-world', type: 'foundation', schemaVersion: 1, version: '1.0.0', name: 'Test World',
  provenance: { origin: 'H3.3 test fixture', legacyIds: ['legacy-test-world'] }, dependencies: [], compatibility: {}, overrides: [{ target: '/definition/tokens/colors/primary', strategy: 'override', reason: 'Fixture demonstrates retained package override intent.' }],
  files: [
    { path: 'content/foundation.json', role: 'content', registry: 'foundations', required: true },
    { path: 'presentation/theme.json', role: 'presentation', required: true },
    { path: 'docs/readme.md', role: 'documentation', required: false }
  ]
};
const files = {
  'content/foundation.json': { id: 'foundation.test-world.content', type: 'foundation', schemaVersion: 1, version: '1.0.0', name: 'Test World Content', provenance: { origin: 'fixture' }, dependencies: [], compatibility: {}, contributions: { worldModel: { model: 'plane' }, capabilities: [] } },
  'presentation/theme.json': { id: 'theme.test-world', type: 'theme', schemaVersion: 1, version: '1.0.0', name: 'Test World Theme', provenance: { origin: 'fixture' }, definition: { tokens: { colors: { primary: '#123456' } } } },
  'docs/readme.md': '# test package'
};
const readFile = async path => { if (!(path in files)) throw new Error(`Missing ${path}`); return files[path]; };
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks++; };

check(safeRelativePackagePath('content/a.json'), 'normal relative paths accepted');
check(!safeRelativePackagePath('../escape.json'), 'parent traversal rejected');
check(!safeRelativePackagePath('/absolute.json'), 'absolute paths rejected');
check(format.validateDescriptor(descriptor).valid, 'descriptor validates');
const staged = await stagePackageContributions(descriptor, readFile, { packageFormat: format });
check(staged.overrideDeclarations.length === 1 && staged.overrideDeclarations[0].strategy === 'override', 'package-level override declarations retained for deterministic composition');
check(staged.content.length === 1, 'content file staged');
check(staged.presentation.length === 1, 'presentation file staged');
check(staged.documentation.length === 1, 'optional documentation staged');
check(staged.content[0].entry.provenance.packageId === descriptor.id, 'package provenance attached');
check(staged.presentation[0].entry.provenance.packageMetadata.packageVersion === '1.0.0', 'package metadata attached');
const integrated = integrateStagedPackage(staged, { contentRegistry: content, presentationRegistry: presentation });
check(integrated.valid, 'package integration succeeds');
check(integrated.overrideDeclarations.length === 1, 'package override declarations returned without premature application');
check(content.has('foundation.test-world.content'), 'content contribution registered');
check(presentation.has('theme.test-world'), 'presentation contribution registered');
check(content.get('foundation.test-world.content').provenance.packageFile === 'content/foundation.json', 'source file provenance retained');

const missingRequired = { ...descriptor, id: 'foundation.missing', files: [{ path: 'missing.json', role: 'content', required: true }] };
let missingCaught = false;
try { await stagePackageContributions(missingRequired, async () => { throw new Error('no file'); }, { packageFormat: format }); } catch (e) { missingCaught = e.code === 'FILE_READ_FAILED'; }
check(missingCaught, 'missing required file rejected');

const malformed = { ...descriptor, id: 'foundation.bad-json', files: [{ path: 'bad.json', role: 'content', required: true }] };
let jsonCaught = false;
try { await stagePackageContributions(malformed, async () => '{bad json', { packageFormat: format }); } catch (e) { jsonCaught = e.code === 'CONTRIBUTION_JSON_INVALID'; }
check(jsonCaught, 'malformed JSON rejected');

const optional = { ...descriptor, id: 'foundation.optional', files: [{ path: 'optional.md', role: 'documentation', required: false }] };
const optionalStage = await stagePackageContributions(optional, async () => { throw new Error('not found'); }, { packageFormat: format });
check(optionalStage.diagnostics.some(d => d.code === 'OPTIONAL_FILE_MISSING'), 'missing optional file becomes warning');

const invalidPresentation = { ...staged, descriptor: { ...descriptor, id: 'foundation.invalid-presentation' }, content: [{ ...staged.content[0], entry: { ...staged.content[0].entry, id: 'foundation.rollback-content' } }], presentation: [{ ...staged.presentation[0], entry: { ...staged.presentation[0].entry, id: 'bad theme id' } }] };
let validationCaught = false;
try { integrateStagedPackage(invalidPresentation, { contentRegistry: content, presentationRegistry: presentation }); } catch (e) { validationCaught = e.code === 'PRESENTATION_INVALID'; }
check(validationCaught, 'invalid presentation contribution rejected');
check(!content.has('foundation.rollback-content'), 'prevalidation prevents partial content registration');

const stagedA = { ...staged, descriptor: { ...descriptor, id: 'foundation.batch-a' }, content: [{ ...staged.content[0], entry: { ...staged.content[0].entry, id: 'foundation.batch-a.content' } }], presentation: [] };
const stagedB = { ...staged, descriptor: { ...descriptor, id: 'foundation.batch-b' }, content: [{ ...staged.content[0], entry: { ...staged.content[0].entry, id: 'foundation.batch-b.content' } }], presentation: [{ ...staged.presentation[0], entry: { ...staged.presentation[0].entry, id: 'invalid id' } }] };
let batchCaught = false;
try { integrateStagedPackages([stagedA, stagedB], { contentRegistry: content, presentationRegistry: presentation }); } catch (e) { batchCaught = e.code === 'BATCH_INTEGRATION_ROLLBACK'; }
check(batchCaught, 'multi-package batch failure reported');
check(!content.has('foundation.batch-a.content'), 'earlier package rolled back after batch failure');

const freshContent = new UWELibraryRegistry();
const freshPresentation = new UWEPresentationRegistry();
const loaded = await loadAndIntegratePackage(descriptor, readFile, { packageFormat: format, contentRegistry: freshContent, presentationRegistry: freshPresentation });
check(loaded.contentAdded.length === 1 && loaded.presentationAdded.length === 1, 'combined load-and-integrate API works');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const schemaCatalog = {};
for (const name of fs.readdirSync(path.join(root, 'schemas')).filter(n => n.endsWith('.schema.json'))) schemaCatalog[name] = JSON.parse(fs.readFileSync(path.join(root, 'schemas', name), 'utf8'));
for (const folder of ['categories', 'presentation']) for (const name of fs.readdirSync(path.join(root, 'schemas', folder)).filter(n => n.endsWith('.schema.json'))) { schemaCatalog[name] = JSON.parse(fs.readFileSync(path.join(root, 'schemas', folder, name), 'utf8')); schemaCatalog[`${folder}/${name}`] = schemaCatalog[name]; }
const validator = new contentApi.UWESchemaValidator(schemaCatalog);
const strictContent = new UWELibraryRegistry({ schemas: schemaCatalog, validator, schemaIndex: JSON.parse(fs.readFileSync(path.join(root, 'schemas/schema-index.json'), 'utf8')) });
const strictPresentation = new UWEPresentationRegistry({ schemaIndex: JSON.parse(fs.readFileSync(path.join(root, 'schemas/presentation/schema-index.json'), 'utf8')), validator, requireSchema: true });
const strictResult = integrateStagedPackage(staged, { contentRegistry: strictContent, presentationRegistry: strictPresentation, requireSchemas: true });
check(strictResult.valid, 'content and presentation contributions pass their category schemas');
check(strictContent.has('foundation.test-world.content') && strictPresentation.has('theme.test-world'), 'schema-validated contributions register together');
console.log(`H3.3 package contribution loader: ${checks} assertions passed.`);
