#!/usr/bin/env node
// Reproducible UWE source builder. Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const packageFormat = require('./engine/package-format.js');
const dependencyResolver = require('./engine/package-dependency-resolver.js');
const compatibilityResolver = require('./engine/package-compatibility-resolver.js');
const contributionLoader = require('./engine/package-contribution-loader.js');
const packageComposer = require('./engine/package-composer.js');
const libraryRegistryApi = require('./engine/library-registry.js');
const presentationRegistryApi = require('./engine/presentation-registry.js');
const outDir = path.join(root, 'dist');

function expand(source, fromFile, stack = []) {
  const includePattern = /(?:^\s*\/\/@include\s+([^\s]+)\s*$|\/\*@include\s+([^\s*]+)\s*\*\/)/gm;
  return source.replace(includePattern, (_match, linePath, commentPath) => {
    const relativePath = linePath || commentPath;
    const target = path.resolve(root, relativePath);
    if (!target.startsWith(root + path.sep)) throw new Error(`Include escapes project root: ${relativePath}`);
    if (stack.includes(target)) throw new Error(`Circular include: ${[...stack, target].join(' -> ')}`);
    if (!fs.existsSync(target)) throw new Error(`Missing include ${relativePath} referenced by ${fromFile}`);
    return expand(fs.readFileSync(target, 'utf8'), target, [...stack, target]);
  });
}


async function generatePackageFormatBuiltins() {
  const descriptorSchema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'package-descriptor.schema.json'), 'utf8'));
  const catalogSchema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'package-catalog.schema.json'), 'utf8'));
  const lockSchema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'package-lock.schema.json'), 'utf8'));
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'manifest', 'package-lock.json'), 'utf8'));
  const catalogPath = path.join(root, 'manifest', 'package-catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  if (!Array.isArray(catalog.packages)) throw new Error('Package catalog must contain a packages array.');
  if (!Array.isArray(lock.packages)) throw new Error('Package lock must contain a packages array.');
  const ids = catalog.packages.map(p => p.id);
  if (new Set(ids).size !== ids.length) throw new Error('Duplicate package IDs in package catalog.');
  const lockIds = lock.packages.map(p => p.id);
  if (new Set(lockIds).size !== lockIds.length) throw new Error('Duplicate package IDs in package lock.');
  const catalogById = new Map(catalog.packages.map(p => [p.id, p]));
  for (const entry of catalog.packages) {
    if (typeof entry.descriptor !== 'string' || path.isAbsolute(entry.descriptor) || entry.descriptor.split(/[\\/]/).includes('..')) throw new Error(`Unsafe package descriptor path for ${entry.id}.`);
    const descriptorPath = path.resolve(root, entry.descriptor);
    if (!descriptorPath.startsWith(root + path.sep) || !fs.existsSync(descriptorPath)) throw new Error(`Missing or out-of-root package descriptor: ${entry.descriptor}`);
    const descriptor = JSON.parse(fs.readFileSync(descriptorPath, 'utf8'));
    const result = packageFormat.validateDescriptor(descriptor);
    if (!result.valid) throw new Error(`Invalid package descriptor ${entry.id}: ${JSON.stringify(result.errors)}`);
    if (descriptor.id !== entry.id || descriptor.version !== entry.version || (entry.type && descriptor.type !== entry.type)) throw new Error(`Package catalog identity/version mismatch for ${entry.id}.`);
  }
  const descriptors = catalog.packages.map(entry => JSON.parse(fs.readFileSync(path.resolve(root, entry.descriptor), 'utf8')));
  const dependencyResult = dependencyResolver.resolveDependencies(descriptors);
  if (!dependencyResult.valid) throw new Error(`Package dependency validation failed: ${JSON.stringify(dependencyResult.diagnostics)}`);
  // Compatibility is context-dependent; validate descriptor shape now and resolve against a campaign context later.
  for (const descriptor of descriptors) {
    const assessment = compatibilityResolver.assessCompatibility(descriptor, {});
    if (!assessment || !['recommended', 'available', 'add-with-caution', 'unavailable'].includes(assessment.status)) throw new Error(`Invalid compatibility assessment for ${descriptor.id}.`);
  }
  // Validate and stage every content/presentation contribution before any registry is mutated.
  const contentSchemaIndex = JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'schema-index.json'), 'utf8'));
  const presentationSchemaIndex = JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'presentation', 'schema-index.json'), 'utf8'));
  const schemaCatalog = {};
  for (const name of fs.readdirSync(path.join(root, 'schemas')).filter(n => n.endsWith('.schema.json'))) {
    const schema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', name), 'utf8'));
    schemaCatalog[name] = schema;
  }
  for (const [folder, prefix] of [['categories', 'categories/'], ['presentation', 'presentation/']]) {
    const dir = path.join(root, 'schemas', folder);
    for (const name of fs.readdirSync(dir).filter(n => n.endsWith('.schema.json'))) {
      const schema = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
      schemaCatalog[`${prefix}${name}`] = schema; schemaCatalog[name] = schema;
    }
  }
  const validator = new libraryRegistryApi.UWESchemaValidator(schemaCatalog);
  const contentRegistry = new libraryRegistryApi.UWELibraryRegistry({ schemas: schemaCatalog, validator, schemaIndex: contentSchemaIndex });
  const presentationRegistry = new presentationRegistryApi.UWEPresentationRegistry({ schemaIndex: presentationSchemaIndex, validator, requireSchema: true });
  const stagedPackages = [];
  for (const entry of catalog.packages) {
    const descriptorPath = path.resolve(root, entry.descriptor);
    const packageRoot = path.dirname(descriptorPath);
    const descriptor = JSON.parse(fs.readFileSync(descriptorPath, 'utf8'));
    stagedPackages.push(await contributionLoader.stagePackageContributions(descriptor, async relative => {
      const target = path.resolve(packageRoot, relative);
      if (!target.startsWith(packageRoot + path.sep) || !fs.existsSync(target)) throw new Error(`Missing or unsafe package file: ${relative}`);
      return fs.readFileSync(target, 'utf8');
    }, { packageFormat }));
  }
  if (stagedPackages.length) contributionLoader.integrateStagedPackages(stagedPackages, { contentRegistry, presentationRegistry, requireSchemas: true });
  for (const entry of lock.packages) {
    const catalogEntry = catalogById.get(entry.id);
    if (!catalogEntry || catalogEntry.version !== entry.version) throw new Error(`Package lock entry ${entry.id} does not match the package catalog.`);
  }
  const source = '/* Generated from package format schemas and catalog; do not hand-edit. */\n'
    + `const UWE_PACKAGE_DESCRIPTOR_SCHEMA = ${JSON.stringify(descriptorSchema)};\n`
    + `const UWE_PACKAGE_CATALOG_SCHEMA = ${JSON.stringify(catalogSchema)};\n`
    + `const UWE_PACKAGE_LOCK_SCHEMA = ${JSON.stringify(lockSchema)};\n`
    + `const UWE_PACKAGE_CATALOG = ${JSON.stringify(catalog)};\n`
    + `const UWE_PACKAGE_LOCK = ${JSON.stringify(lock)};\n`;
  fs.writeFileSync(path.join(root, 'data', 'package-format-builtins.js'), source);
  console.log(`Prepared package format schemas and ${catalog.packages.length} catalog records.`);
}

function generateEffectRegistryBuiltins() {
  const registryPath = path.join(root, 'libraries', 'mechanics', 'effect-registry.json');
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  if (registry.registryId !== 'uwe.mechanics.effects' || !Array.isArray(registry.effectFamilies) || registry.effectFamilies.length !== 25) throw new Error('Mechanical effect registry is incomplete.');
  const ids = registry.effectFamilies.map(x => x.id);
  if (new Set(ids).size !== ids.length || registry.principles?.aiMayCommit !== false || registry.principles?.unknownEffectsFailClosed !== true) throw new Error('Mechanical effect registry violates uniqueness or safety policy.');
  const source = '/* Generated from libraries/mechanics/effect-registry.json; do not hand-edit. */\n'
    + `const UWE_MECHANICAL_EFFECT_REGISTRY = ${JSON.stringify(registry)};\n`;
  fs.writeFileSync(path.join(root, 'data', 'effect-registry-builtins.js'), source);
  console.log(`Prepared ${registry.effectFamilies.length} mechanical effect families.`);
}

function generatePresentationBuiltins() {
  const presentationRoot = path.join(root, 'presentation');
  const themesDir = path.join(presentationRoot, 'themes');
  const themes = fs.readdirSync(themesDir).filter(name => name.endsWith('.json')).sort().map(name => JSON.parse(fs.readFileSync(path.join(themesDir, name), 'utf8')));
  const accentPath = path.join(presentationRoot, 'overlays', 'legacy-genre-accents.json');
  const accent = JSON.parse(fs.readFileSync(accentPath, 'utf8'));
  const schemaDir = path.join(root, 'schemas', 'presentation');
  const schemaIndex = JSON.parse(fs.readFileSync(path.join(schemaDir, 'schema-index.json'), 'utf8'));
  const schemas = Object.fromEntries(fs.readdirSync(schemaDir).filter(name => name.endsWith('.schema.json')).sort().map(name => [name, JSON.parse(fs.readFileSync(path.join(schemaDir, name), 'utf8'))]));
  const ids = themes.map(pkg => pkg.id);
  if (new Set(ids).size !== ids.length) throw new Error('Duplicate built-in presentation theme IDs.');
  const source = '/* Generated from presentation JSON sources; do not hand-edit. */\n'
    + `const UWE_BUILTIN_PRESENTATION_PACKAGES = ${JSON.stringify(themes)};\n`
    + `const UWE_LEGACY_GENRE_ACCENT_PACKAGE = ${JSON.stringify(accent)};\n`
    + `const UWE_PRESENTATION_SCHEMA_INDEX = ${JSON.stringify(schemaIndex)};\n`
    + `const UWE_PRESENTATION_SCHEMA_CATALOG = ${JSON.stringify(schemas)};\n`;
  fs.writeFileSync(path.join(root, 'data', 'presentation-builtins.js'), source);
  console.log(`Prepared ${themes.length} independent presentation theme packages and ${Object.keys(schemas).length} schemas.`);
}

if (typeof contributionLoader.stagePackageContributions !== 'function' || typeof contributionLoader.integrateStagedPackages !== 'function') throw new Error('Package contribution integration API is incomplete.');
if (typeof packageComposer.composePackages !== 'function' || packageComposer.PACKAGE_COMPOSITION_LAYER_ORDER.join(',') !== 'global,foundation,variant,modifier,campaign') throw new Error('Deterministic package composer API is incomplete.');
await generatePackageFormatBuiltins();
generateEffectRegistryBuiltins();
generatePresentationBuiltins();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const built = expand(html, path.join(root, 'index.html'));
fs.mkdirSync(outDir, { recursive: true });
const outputName = 'UWE-v2.0-beta2-phase-H5.6l-content-integration.html';
fs.writeFileSync(path.join(outDir, outputName), built);
const rgsOutputName = 'UWE-v2.0-beta2-RGS-R2.1.html';
const rgsR3OutputName = 'UWE-v2.0-beta2-RGS-R3.html';
fs.writeFileSync(path.join(outDir, rgsOutputName), built);
fs.writeFileSync(path.join(outDir, rgsR3OutputName), built);
console.log(`Built dist/${outputName}`);
console.log(`Built dist/${rgsOutputName}`);
console.log(`Built dist/${rgsR3OutputName}`);
