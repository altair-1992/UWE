/* UWE Presentation Registry — H2.3.
 * Presentation-only packages and deterministic layered composition. No gameplay-state writes.
 */
(function (root) {
  'use strict';
  const ORDER = ['global', 'foundation', 'variant', 'modifier', 'campaign', 'user'];
  const TYPE_SCHEMAS = {
    theme: 'theme.schema.json', 'icon-set': 'icon-set.schema.json', 'emblem-set': 'emblem-set.schema.json',
    'badge-set': 'badge-set.schema.json', terminology: 'terminology.schema.json', navigation: 'navigation.schema.json',
    'status-display': 'status-display.schema.json', 'progression-display': 'progression-display.schema.json',
    'resource-display': 'resource-display.schema.json', 'archive-display': 'archive-display.schema.json',
    'presentation-overlay': 'presentation-overlay.schema.json'
  };
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  const decode = s => String(s).replace(/~1/g, '/').replace(/~0/g, '~');
  const parts = p => { if (typeof p !== 'string' || !p.startsWith('/') || p === '/') throw new Error('A non-root absolute JSON Pointer is required.'); return p.slice(1).split('/').map(decode); };
  const FORBIDDEN = /(^|\/)(gameplay|rules?|progressionCalculation|simulation|campaignState|authoritativeState|combatResolution|resourceLogic)(\/|$)/i;
  class UWEPresentationError extends Error { constructor(message, code, details = {}) { super(message); this.name = 'UWEPresentationError'; this.code = code; this.details = details; } }
  function getAt(obj, path) { return parts(path).reduce((v, k) => v == null ? undefined : v[k], obj); }
  function setAt(obj, path, value) {
    const keys = parts(path); let cur = obj;
    for (const key of keys.slice(0, -1)) { if (!isObj(cur[key]) && !Array.isArray(cur[key])) cur[key] = {}; cur = cur[key]; }
    cur[keys[keys.length - 1]] = clone(value);
  }
  function leafPaths(value, prefix = '') {
    if (isObj(value)) return Object.entries(value).flatMap(([k, v]) => leafPaths(v, `${prefix}/${k}`));
    if (Array.isArray(value)) return [prefix || '/'];
    return [prefix || '/'];
  }
  function deepMerge(target, source, path = '') {
    if (target === undefined) {
      if (Array.isArray(source) && !source.every(x => isObj(x) && typeof x.id === 'string' && x.id)) throw new UWEPresentationError(`Array extension at '${path || '/'}' requires stable string IDs.`, 'ARRAY_ID_REQUIRED', { path });
      return clone(source);
    }
    if (isObj(target) && isObj(source)) {
      const out = clone(target);
      for (const [k, v] of Object.entries(source)) out[k] = Object.prototype.hasOwnProperty.call(out, k) ? deepMerge(out[k], v, `${path}/${k}`) : clone(v);
      return out;
    }
    if (Array.isArray(target) && Array.isArray(source)) {
      if (![...target, ...source].every(x => isObj(x) && typeof x.id === 'string' && x.id)) throw new UWEPresentationError(`Array extension at '${path || '/'}' requires stable string IDs.`, 'ARRAY_ID_REQUIRED', { path });
      const out = clone(target), index = new Map(out.map((x, i) => [x.id, i]));
      for (const item of source) { if (index.has(item.id)) out[index.get(item.id)] = deepMerge(out[index.get(item.id)], item, `${path}/${item.id}`); else { index.set(item.id, out.length); out.push(clone(item)); } }
      return out;
    }
    if (isObj(target) !== isObj(source) || Array.isArray(target) !== Array.isArray(source)) throw new UWEPresentationError(`Cannot extend incompatible values at '${path || '/'}'.`, 'EXTEND_TYPE_CONFLICT', { path });
    return clone(source);
  }
  class UWEPresentationRegistry {
    constructor(options = {}) {
      this.packages = new Map(); this.aliases = new Map(); this.byType = new Map(); this.diagnostics = [];
      this.schemaIndex = options.schemaIndex || {}; this.validator = options.validator || null; this.requireSchema = !!options.requireSchema;
    }
    _schema(pkg) {
      const entry = Object.values(this.schemaIndex.categories || {}).find(x => x.packageType === pkg.type);
      if (!entry || !this.validator) return null;
      const schemaPath = entry.schema;
      return this.validator.schemas?.get?.(schemaPath) || this.validator.schemas?.get?.(schemaPath.split('/').pop()) || null;
    }
    validate(pkg) {
      const errors = [];
      if (!isObj(pkg)) return { valid: false, errors: [{ code: 'PACKAGE_OBJECT', message: 'Presentation package must be an object.' }] };
      for (const k of ['id', 'type', 'schemaVersion', 'version', 'name', 'provenance', 'definition']) if (pkg[k] === undefined) errors.push({ code: 'REQUIRED', field: k, message: `Missing required field '${k}'.` });
      if (typeof pkg.id !== 'string' || !/^[a-z0-9][a-z0-9._-]*$/.test(pkg.id)) errors.push({ code: 'ID_FORMAT', message: 'Invalid stable package ID.' });
      if (!TYPE_SCHEMAS[pkg.type]) errors.push({ code: 'TYPE', message: `Unsupported presentation package type '${pkg.type}'.` });
      if (pkg.provenance && typeof pkg.provenance.origin !== 'string') errors.push({ code: 'PROVENANCE', message: 'provenance.origin is required.' });
      const schema = this._schema(pkg);
      if (schema && this.validator) {
        const result = this.validator.validate(pkg, schema);
        for (const e of result.errors || []) errors.push({ code: `SCHEMA_${String(e.keyword || 'INVALID').toUpperCase()}`, message: `${e.path || '/'}: ${e.message}` });
      } else if (this.requireSchema) errors.push({ code: 'SCHEMA_MISSING', message: `No schema loaded for '${pkg.type}'.` });
      return { valid: errors.length === 0, errors };
    }
    register(pkg, options = {}) {
      const result = this.validate(pkg); if (!result.valid) throw new UWEPresentationError(`Invalid presentation package '${pkg?.id || '?'}'.`, 'PACKAGE_INVALID', { errors: result.errors });
      if (this.packages.has(pkg.id) && !options.replace) throw new UWEPresentationError(`Duplicate presentation ID '${pkg.id}'.`, 'DUPLICATE_ID', { id: pkg.id });
      const copy = clone(pkg);
      for (const alias of copy.provenance.legacyIds || []) { const prior = this.aliases.get(alias); if (prior && prior !== copy.id) throw new UWEPresentationError(`Duplicate legacy alias '${alias}'.`, 'DUPLICATE_ALIAS', { alias, prior }); }
      if (options.replace) this.unregister(copy.id);
      this.packages.set(copy.id, copy); if (!this.byType.has(copy.type)) this.byType.set(copy.type, new Set()); this.byType.get(copy.type).add(copy.id);
      for (const alias of copy.provenance.legacyIds || []) this.aliases.set(alias, copy.id);
      return clone(copy);
    }
    unregister(id) { if (!this.packages.has(id)) return false; this.packages.delete(id); for (const set of this.byType.values()) set.delete(id); for (const [a, id2] of this.aliases) if (id2 === id) this.aliases.delete(a); return true; }
    get(id) { const key = this.packages.has(id) ? id : this.aliases.get(id); return key ? clone(this.packages.get(key)) : null; }
    has(id) { return !!this.get(id); }
    list(type) { const ids = type ? [...(this.byType.get(type) || [])] : [...this.packages.keys()]; return ids.map(id => clone(this.packages.get(id))).filter(Boolean); }
    search(q = {}) { const text = String(q.text || '').toLowerCase(); return this.list(q.type).filter(p => (!q.status || p.status === q.status) && (!q.tag || (p.tags || []).includes(q.tag)) && (!text || `${p.name} ${p.description || ''} ${(p.tags || []).join(' ')}`.toLowerCase().includes(text))); }
    registerMany(packages, options = {}) {
      if (!Array.isArray(packages)) throw new UWEPresentationError('registerMany expects an array.', 'BATCH_INPUT');
      const staged = [], ids = new Set(), aliases = new Map();
      for (const p of packages) {
        if (!p || ids.has(p.id) || (this.has(p.id) && !options.replace)) throw new UWEPresentationError(`Duplicate ID in presentation batch: '${p?.id}'.`, 'DUPLICATE_ID', { id: p?.id });
        ids.add(p.id); const v = this.validate(p);
        if (!v.valid) throw new UWEPresentationError(`Invalid package '${p.id}'.`, 'PACKAGE_INVALID', { errors: v.errors });
        for (const alias of p.provenance?.legacyIds || []) { if (aliases.has(alias) || (this.aliases.has(alias) && this.aliases.get(alias) !== p.id)) throw new UWEPresentationError(`Duplicate legacy alias '${alias}'.`, 'DUPLICATE_ALIAS', { alias }); aliases.set(alias, p.id); }
        staged.push(clone(p));
      }
      const before = new Map(this.packages), beforeAliases = new Map(this.aliases), beforeTypes = new Map([...this.byType].map(([k,v]) => [k,new Set(v)]));
      try { return staged.map(p => this.register(p, options)); }
      catch (e) { this.packages = before; this.aliases = beforeAliases; this.byType = beforeTypes; throw e; }
    }
    validateDependencies() {
      const issues = [];
      for (const pkg of this.packages.values()) for (const id of pkg.dependencies || []) if (typeof id === 'string' && !this.has(id)) issues.push({ code: 'DEPENDENCY_MISSING', packageId: pkg.id, dependencyId: id, message: `Required presentation dependency '${id}' is not registered.` });
      return { valid: issues.length === 0, issues };
    }
    validateAssetReferences() {
      const assets = new Set();
      for (const pkg of this.packages.values()) for (const key of ['icons','emblems','badges']) for (const item of Object.values(pkg.definition?.[key] || {})) if (item?.assetId) assets.add(item.assetId);
      const issues = [];
      const walk = (value, pkg, path = '') => {
        if (Array.isArray(value)) return value.forEach((v,i) => walk(v,pkg,`${path}/${i}`));
        if (!isObj(value)) return;
        if (typeof value.assetId === 'string' && !assets.has(value.assetId) && !value.glyphFallback) issues.push({ code: 'ASSET_REFERENCE_MISSING', packageId: pkg.id, assetId: value.assetId, path, message: `Asset '${value.assetId}' is not registered and has no legacy glyph fallback.` });
        for (const [k,v] of Object.entries(value)) walk(v,pkg,`${path}/${k}`);
      };
      for (const pkg of this.packages.values()) walk(pkg.definition, pkg, '/definition');
      return { valid: issues.length === 0, issues };
    }
    async loadFromManifest(manifest, readFile, options = {}) {
      if (!isObj(manifest) || typeof readFile !== 'function') throw new UWEPresentationError('Manifest object and readFile function are required.', 'MANIFEST_INPUT');
      const staged = [];
      for (const group of manifest.presentationRegistries || []) for (const file of group.files || []) {
        const raw = await readFile(`${group.path}${file}`); staged.push(typeof raw === 'string' ? JSON.parse(raw) : raw);
      }
      this.registerMany(staged, options);
      return { registry: this, loaded: staged.map(p => p.id), count: staged.length };
    }
    static async fromManifest(manifest, readFile, options = {}) {
      const registry = new UWEPresentationRegistry(options);
      const result = await registry.loadFromManifest(manifest, readFile, options);
      return result;
    }
    audit() { const dependencies = this.validateDependencies(), assets = this.validateAssetReferences(); return { valid: dependencies.valid && assets.valid, packageCount: this.packages.size, byType: Object.fromEntries([...this.byType].map(([k, v]) => [k, v.size])), aliases: this.aliases.size, dependencies, assets, diagnostics: clone(this.diagnostics) }; }
    compose(layers = [], options = {}) {
      const ordered = layers.map((layer, i) => ({ ...layer, _index: i, layerType: layer.layerType || 'global', sourceId: layer.sourceId || layer.packageId || `layer-${i}` }))
        .sort((a, b) => ORDER.indexOf(a.layerType) - ORDER.indexOf(b.layerType) || (a.priority || 0) - (b.priority || 0) || a._index - b._index);
      const state = clone(options.base || {}), provenance = [], conflicts = [], disabled = [], applied = [], lowerSnapshots = new Map();
      const policy = options.conflictPolicy || 'report';
      const writers = new Map();
      const conflict = (op, layer, previous) => { const item = { code: 'PRESENTATION_OVERRIDE_COLLISION', target: op.target, sourceId: layer.sourceId, previousSourceId: previous.sourceId, message: `Multiple presentation contributions write '${op.target}'.` }; conflicts.push(item); return item; };
      for (const layer of ordered) {
        if (!ORDER.includes(layer.layerType)) { conflicts.push({ code: 'LAYER_TYPE', sourceId: layer.sourceId, message: `Unknown presentation layer '${layer.layerType}'.` }); continue; }
        const pkg = layer.packageId ? this.get(layer.packageId) : null;
        if (layer.packageId && !pkg) { conflicts.push({ code: 'PACKAGE_MISSING', sourceId: layer.sourceId, packageId: layer.packageId, message: `Presentation package '${layer.packageId}' is not registered.` }); continue; }
        const source = pkg || layer;
        const contribution = layer.definition || pkg?.definition;
        const layerSnapshot = clone(state);
        if (contribution && isObj(contribution)) {
          // A package's metadata is not part of the composed presentation payload.
          const payload = clone(contribution); delete payload.operations;
          const paths = leafPaths(payload).filter(Boolean);
          const collisions = paths.map(target => ({ target, prior: writers.get(target) })).filter(x => x.prior && x.prior.layerType === layer.layerType && x.prior.priority === (layer.priority || 0) && x.prior.sourceId !== layer.sourceId);
          for (const hit of collisions) conflict({ target: hit.target }, layer, hit.prior);
          if (!(collisions.length && (policy === 'reject' || policy === 'require-resolution'))) {
            try {
              Object.assign(state, deepMerge(state, payload));
              for (const target of paths) { writers.set(target, { sourceId: layer.sourceId, layerType: layer.layerType, priority: layer.priority || 0 }); provenance.push({ target, sourceId: layer.sourceId, layerType: layer.layerType, strategy: 'contribution' }); }
              applied.push({ sourceId: layer.sourceId, layerType: layer.layerType, kind: 'contribution' });
            } catch (e) { conflicts.push({ code: e.code || 'CONTRIBUTION_INVALID', sourceId: layer.sourceId, message: e.message }); }
          }
        }
        const operations = [...(pkg?.overrides || []), ...(layer.operations || []), ...(contribution?.operations || [])];
        for (const op of operations) {
          if (!op || typeof op.target !== 'string' || !['extend','replace','override','disable','reset'].includes(op.strategy)) { conflicts.push({ code: 'OPERATION_INVALID', sourceId: layer.sourceId, message: 'Malformed presentation operation.' }); continue; }
          if (FORBIDDEN.test(op.target)) { conflicts.push({ code: 'GAMEPLAY_TARGET_FORBIDDEN', sourceId: layer.sourceId, target: op.target, message: 'Presentation operations cannot target gameplay or authoritative state.' }); continue; }
          let keys; try { keys = parts(op.target); } catch (e) { conflicts.push({ code: 'POINTER_INVALID', sourceId: layer.sourceId, target: op.target, message: e.message }); continue; }
          const prior = writers.get(op.target);
          if (prior && prior.layerType === layer.layerType && prior.priority === (layer.priority || 0) && prior.sourceId !== layer.sourceId) {
            conflict(op, layer, prior); if (policy === 'reject' || policy === 'require-resolution') continue;
          }
          const old = clone(getAt(state, op.target));
          try {
            if (op.strategy === 'extend') { if (op.value === undefined) throw new Error('extend requires value'); setAt(state, op.target, deepMerge(old, op.value, op.target)); }
            else if (op.strategy === 'replace' || op.strategy === 'override') { if (op.value === undefined) throw new Error(`${op.strategy} requires value`); setAt(state, op.target, op.value); }
            else if (op.strategy === 'disable') { disabled.push({ target: op.target, sourceId: op.sourceId || layer.sourceId, previousValue: old }); }
            else if (op.strategy === 'reset') { const base = getAt(layerSnapshot, op.target); if (base === undefined) throw new Error('No lower-precedence value exists to reset to'); setAt(state, op.target, base); }
            writers.set(op.target, { sourceId: layer.sourceId, layerType: layer.layerType, priority: layer.priority || 0 });
            applied.push({ sourceId: op.sourceId || layer.sourceId, layerType: layer.layerType, target: op.target, strategy: op.strategy });
            provenance.push({ target: op.target, sourceId: op.sourceId || layer.sourceId, layerType: layer.layerType, strategy: op.strategy });
          } catch (e) { conflicts.push({ code: e.code || 'OPERATION_FAILED', sourceId: layer.sourceId, target: op.target, strategy: op.strategy, message: e.message }); }
        }
        lowerSnapshots.set(layer.sourceId, layerSnapshot);
      }
      const hardErrors = conflicts.some(c => c.code !== 'PRESENTATION_OVERRIDE_COLLISION');
      const rejected = hardErrors || (policy === 'reject' && conflicts.length > 0) || (policy === 'require-resolution' && conflicts.length > 0);
      return { valid: !rejected, value: state, order: ordered.map(x => ({ layerType: x.layerType, sourceId: x.sourceId })), applied, provenance, disabled, conflicts, requiresResolution: conflicts.length > 0 && policy === 'require-resolution', conflictPolicy: policy };
    }
  }
  root.UWE_PRESENTATION_REGISTRY_API = { UWEPresentationRegistry, UWEPresentationError, PRESENTATION_LAYER_ORDER: ORDER.slice(), PRESENTATION_PACKAGE_TYPES: Object.keys(TYPE_SCHEMAS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.UWE_PRESENTATION_REGISTRY_API;
})(typeof globalThis !== 'undefined' ? globalThis : window);
