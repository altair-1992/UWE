/* UWE H3.3 — package content/presentation contribution loader.
 * Pure data orchestration. It does not mutate campaign state or perform I/O itself;
 * callers supply readFile so the same contract works in build, browser and import flows.
 */
(function (root) {
  'use strict';
  const clone = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const safeRelative = value => {
    if (typeof value !== 'string' || !value.trim()) return false;
    const p = value.replace(/\\/g, '/');
    return !p.startsWith('/') && !/^[A-Za-z]:/.test(p) && !/^[A-Za-z][A-Za-z0-9+.-]*:/.test(p) && !p.split('/').some(x => x === '..' || x === '.');
  };
  class UWEPackageContributionError extends Error {
    constructor(message, code, details = {}) { super(message); this.name = 'UWEPackageContributionError'; this.code = code; this.details = clone(details); }
  }
  function normalizePayload(raw, file, descriptor) {
    const entries = Array.isArray(raw) ? raw : [raw];
    if (!entries.length || entries.some(x => !isObject(x))) throw new UWEPackageContributionError(`Contribution '${file.path}' must contain a JSON object or array of objects.`, 'CONTRIBUTION_SHAPE', { packageId: descriptor.id, path: file.path });
    return entries.map((entry, index) => {
      const item = clone(entry);
      item.provenance = isObject(item.provenance) ? item.provenance : { origin: descriptor.provenance.origin };
      item.provenance.packageId = descriptor.id;
      item.provenance.packageVersion = descriptor.version;
      item.provenance.packageFile = file.path;
      item.provenance.packageOrigin = descriptor.provenance.origin;
      if (descriptor.provenance.sourceFile && !item.provenance.sourceFile) item.provenance.sourceFile = descriptor.provenance.sourceFile;
      if (Array.isArray(descriptor.provenance.legacyIds)) item.provenance.packageLegacyIds = clone(descriptor.provenance.legacyIds);
      item.provenance.packageMetadata = { packageId: descriptor.id, packageVersion: descriptor.version, packageType: descriptor.type, packageFile: file.path, contributionIndex: index };
      return item;
    });
  }
  async function stagePackageContributions(descriptor, readFile, options = {}) {
    if (typeof readFile !== 'function') throw new UWEPackageContributionError('A readFile function is required.', 'READ_FILE_REQUIRED');
    const format = options.packageFormat || root.UWE_PACKAGE_FORMAT_API;
    if (!format?.validateDescriptor) throw new UWEPackageContributionError('Package format API is unavailable.', 'PACKAGE_FORMAT_MISSING');
    const descriptorCheck = format.validateDescriptor(descriptor, { release: !!options.release });
    if (!descriptorCheck.valid) throw new UWEPackageContributionError('Package descriptor is invalid.', 'DESCRIPTOR_INVALID', { errors: descriptorCheck.errors });
    const staged = { descriptor: clone(descriptor), overrideDeclarations: clone(descriptor.overrides || []), content: [], presentation: [], assets: [], documentation: [], schemas: [], diagnostics: [] };
    for (const file of descriptor.files) {
      if (!safeRelative(file.path)) throw new UWEPackageContributionError(`Unsafe package path '${file.path}'.`, 'PATH_UNSAFE', { packageId: descriptor.id, path: file.path });
      let raw;
      try { raw = await readFile(file.path, file); }
      catch (error) {
        if (file.required === false) { staged.diagnostics.push({ severity: 'warning', code: 'OPTIONAL_FILE_MISSING', packageId: descriptor.id, path: file.path, message: error.message }); continue; }
        throw new UWEPackageContributionError(`Required package file '${file.path}' could not be read.`, 'FILE_READ_FAILED', { packageId: descriptor.id, path: file.path, cause: error.message });
      }
      if (file.role === 'content' || file.role === 'presentation') {
        let parsed;
        try { parsed = typeof raw === 'string' ? JSON.parse(raw) : clone(raw); }
        catch (error) { throw new UWEPackageContributionError(`Package contribution '${file.path}' is not valid JSON.`, 'CONTRIBUTION_JSON_INVALID', { packageId: descriptor.id, path: file.path, cause: error.message }); }
        const entries = normalizePayload(parsed, file, descriptor);
        const destination = file.role === 'content' ? staged.content : staged.presentation;
        for (const entry of entries) destination.push({ packageId: descriptor.id, packageVersion: descriptor.version, packageType: descriptor.type, path: file.path, registry: file.registry || null, schema: file.schema || null, entry });
      } else {
        staged[file.role === 'asset' ? 'assets' : file.role === 'documentation' ? 'documentation' : 'schemas'].push({ path: file.path, value: raw, metadata: clone(file) });
      }
    }
    const declaredContent = descriptor.files.filter(f => f.role === 'content' && f.required !== false);
    const declaredPresentation = descriptor.files.filter(f => f.role === 'presentation' && f.required !== false);
    if (declaredContent.some(f => !staged.content.some(x => x.path === f.path))) throw new UWEPackageContributionError('A required content contribution was not loaded.', 'CONTENT_REQUIRED_MISSING', { packageId: descriptor.id });
    if (declaredPresentation.some(f => !staged.presentation.some(x => x.path === f.path))) throw new UWEPackageContributionError('A required presentation contribution was not loaded.', 'PRESENTATION_REQUIRED_MISSING', { packageId: descriptor.id });
    return staged;
  }
  function integrateStagedPackage(staged, options = {}) {
    const contentRegistry = options.contentRegistry;
    const presentationRegistry = options.presentationRegistry;
    const diagnostics = [...(staged.diagnostics || [])];
    const contentAdded = [], presentationAdded = [];
    const contentEntries = staged.content || [], presentationEntries = staged.presentation || [];
    // Validate every contribution before either registry is changed.
    for (const item of contentEntries) {
      if (!contentRegistry?.validatePackage || !contentRegistry?.register || !contentRegistry?.unregister) throw new UWEPackageContributionError('A compatible content registry is required for content contributions.', 'CONTENT_REGISTRY_REQUIRED');
      const result = contentRegistry.validatePackage(item.entry, { requireSchema: !!options.requireSchemas });
      if (!result.valid) throw new UWEPackageContributionError(`Content contribution '${item.entry.id || item.path}' failed validation.`, 'CONTENT_INVALID', { packageId: staged.descriptor.id, path: item.path, errors: result.errors });
      if (contentRegistry.has(item.entry.id)) throw new UWEPackageContributionError(`Content package ID '${item.entry.id}' is already registered.`, 'CONTENT_DUPLICATE', { id: item.entry.id });
    }
    for (const item of presentationEntries) {
      if (!presentationRegistry?.validate || !presentationRegistry?.register || !presentationRegistry?.unregister) throw new UWEPackageContributionError('A compatible presentation registry is required for presentation contributions.', 'PRESENTATION_REGISTRY_REQUIRED');
      const result = presentationRegistry.validate(item.entry);
      if (!result.valid) throw new UWEPackageContributionError(`Presentation contribution '${item.entry.id || item.path}' failed validation.`, 'PRESENTATION_INVALID', { packageId: staged.descriptor.id, path: item.path, errors: result.errors });
      if (presentationRegistry.has(item.entry.id)) throw new UWEPackageContributionError(`Presentation package ID '${item.entry.id}' is already registered.`, 'PRESENTATION_DUPLICATE', { id: item.entry.id });
    }
    try {
      for (const item of contentEntries) { contentRegistry.register(item.entry, { registryId: item.registry || undefined, requireSchema: !!options.requireSchemas }); contentAdded.push(item.entry.id); }
      for (const item of presentationEntries) { presentationRegistry.register(item.entry); presentationAdded.push(item.entry.id); }
    } catch (error) {
      for (const id of presentationAdded.reverse()) presentationRegistry.unregister(id);
      for (const id of contentAdded.reverse()) contentRegistry.unregister(id);
      throw new UWEPackageContributionError('Package integration failed; registered contributions were rolled back.', 'INTEGRATION_ROLLBACK', { packageId: staged.descriptor.id, cause: error.message, code: error.code || null });
    }
    return { valid: true, packageId: staged.descriptor.id, overrideDeclarations: clone(staged.overrideDeclarations || []), contentAdded, presentationAdded, assets: clone(staged.assets || []), documentation: clone(staged.documentation || []), schemas: clone(staged.schemas || []), diagnostics };
  }
  function integrateStagedPackages(stagedPackages, options = {}) {
    if (!Array.isArray(stagedPackages)) throw new UWEPackageContributionError('A staged package array is required.', 'STAGED_PACKAGES_REQUIRED');
    const contentIds = new Set(), presentationIds = new Set();
    for (const staged of stagedPackages) {
      for (const item of staged.content || []) { if (contentIds.has(item.entry.id)) throw new UWEPackageContributionError(`Duplicate content contribution '${item.entry.id}' across package set.`, 'BATCH_CONTENT_DUPLICATE', { id: item.entry.id }); contentIds.add(item.entry.id); }
      for (const item of staged.presentation || []) { if (presentationIds.has(item.entry.id)) throw new UWEPackageContributionError(`Duplicate presentation contribution '${item.entry.id}' across package set.`, 'BATCH_PRESENTATION_DUPLICATE', { id: item.entry.id }); presentationIds.add(item.entry.id); }
    }
    const results = [];
    const contentRegistry = options.contentRegistry, presentationRegistry = options.presentationRegistry;
    try {
      for (const staged of stagedPackages) results.push(integrateStagedPackage(staged, options));
      return { valid: true, packages: results, contentAdded: results.flatMap(x => x.contentAdded), presentationAdded: results.flatMap(x => x.presentationAdded) };
    } catch (error) {
      // Each package is internally atomic. Roll back earlier successful packages as a set.
      for (const result of results.slice().reverse()) {
        for (const id of result.presentationAdded.slice().reverse()) presentationRegistry?.unregister?.(id);
        for (const id of result.contentAdded.slice().reverse()) contentRegistry?.unregister?.(id);
      }
      throw new UWEPackageContributionError('Package-set integration failed; all contributions from this batch were rolled back.', 'BATCH_INTEGRATION_ROLLBACK', { cause: error.message, code: error.code || null });
    }
  }
  async function loadAndIntegratePackageSet(descriptors, readFile, options = {}) {
    if (!Array.isArray(descriptors)) throw new UWEPackageContributionError('A descriptor array is required.', 'DESCRIPTORS_REQUIRED');
    const staged = [];
    for (const descriptor of descriptors) staged.push(await stagePackageContributions(descriptor, readFile, options));
    return integrateStagedPackages(staged, options);
  }
  async function loadAndIntegratePackage(descriptor, readFile, options = {}) {
    const staged = await stagePackageContributions(descriptor, readFile, options);
    return integrateStagedPackage(staged, options);
  }
  const api = { UWEPackageContributionError, stagePackageContributions, integrateStagedPackage, integrateStagedPackages, loadAndIntegratePackage, loadAndIntegratePackageSet, safeRelativePackagePath: safeRelative };
  root.UWE_PACKAGE_CONTRIBUTION_API = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
