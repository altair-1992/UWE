/* UWE modular library registry — H1.3.
 * Pure data infrastructure: no UI, campaign-state mutation, network access, or gameplay rules.
 * JSON Schema support is deliberately bounded to the keywords used by the checked-in UWE schemas.
 */
(function (root) {
  'use strict';

  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const clone = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  const pointer = (obj, path) => String(path || '').split('/').filter(Boolean).reduce((v, key) => v == null ? undefined : v[key.replace(/~1/g, '/').replace(/~0/g, '~')], obj);

  class UWERegistryError extends Error {
    constructor(message, code, details = {}) { super(message); this.name = 'UWERegistryError'; this.code = code; this.details = details; }
  }

  class UWESchemaValidator {
    constructor(schemaCatalog = {}) { this.schemas = new Map(Object.entries(schemaCatalog)); }
    addSchema(id, schema) { if (!id || !isObject(schema)) throw new UWERegistryError('Schema ID and object are required.', 'SCHEMA_INPUT'); this.schemas.set(id, schema); return this; }
    resolveRefInfo(ref, currentSchema) {
      if (ref.startsWith('#')) return { schema: pointer(currentSchema, ref.slice(2)), baseSchema: currentSchema };
      const [uri, fragment = ''] = ref.split('#');
      const schema = this.schemas.get(uri) || [...this.schemas.entries()].find(([key]) => uri.endsWith(key) || key.endsWith(uri))?.[1];
      if (!schema) return undefined;
      return { schema: fragment ? pointer(schema, fragment.slice(1)) : schema, baseSchema: schema };
    }
    resolveRef(ref, currentSchema) { return this.resolveRefInfo(ref, currentSchema)?.schema; }
    validate(value, schema, options = {}) {
      const errors = []; const rootSchema = schema; const maxDepth = options.maxDepth || 64;
      const visit = (v, s, path, depth, refStack = [], baseSchema = s) => {
        if (!isObject(s)) { errors.push({ path, keyword: 'schema', message: 'Invalid schema node.' }); return new Set(); }
        if (depth > maxDepth) { errors.push({ path, keyword: 'depth', message: 'Schema validation depth exceeded.' }); return new Set(); }
        let evaluated = new Set();
        if (s.$ref) {
          const resolved = this.resolveRefInfo(s.$ref, baseSchema);
          if (!resolved?.schema) errors.push({ path, keyword: '$ref', message: `Unresolved schema reference: ${s.$ref}` });
          else if (refStack.includes(`${s.$ref}@${path}`)) errors.push({ path, keyword: '$ref', message: `Circular schema reference: ${s.$ref}` });
          else evaluated = new Set([...evaluated, ...visit(v, resolved.schema, path, depth + 1, [...refStack, `${s.$ref}@${path}`], resolved.baseSchema)]);
        }
        if (s.allOf) for (const sub of s.allOf) evaluated = new Set([...evaluated, ...visit(v, sub, path, depth + 1, refStack, baseSchema)]);
        if (s.anyOf) { const branches = s.anyOf.map(sub => { const before = errors.length; const keys = visit(v, sub, path, depth + 1, refStack, baseSchema); const ok = errors.length === before; if (!ok) errors.splice(before); return { ok, keys }; }); if (!branches.some(x => x.ok)) errors.push({ path, keyword: 'anyOf', message: 'Value does not match any allowed schema.' }); else branches.filter(x => x.ok).forEach(x => x.keys.forEach(k => evaluated.add(k))); }
        if (s.oneOf) { let matches = 0; for (const sub of s.oneOf) { const before = errors.length; visit(v, sub, path, depth + 1, refStack, baseSchema); if (errors.length === before) matches++; errors.splice(before); } if (matches !== 1) errors.push({ path, keyword: 'oneOf', message: `Expected exactly one matching schema; found ${matches}.` }); }
        if (s.not) { const before = errors.length; visit(v, s.not, path, depth + 1, refStack); const matched = errors.length === before; errors.splice(before); if (matched) errors.push({ path, keyword: 'not', message: 'Value matches a prohibited schema.' }); }
        if (s.const !== undefined && JSON.stringify(v) !== JSON.stringify(s.const)) errors.push({ path, keyword: 'const', message: `Expected constant ${JSON.stringify(s.const)}.` });
        if (s.enum && !s.enum.some(x => JSON.stringify(x) === JSON.stringify(v))) errors.push({ path, keyword: 'enum', message: `Value must be one of: ${s.enum.join(', ')}.` });
        if (s.type) {
          const types = Array.isArray(s.type) ? s.type : [s.type];
          const typeOk = types.some(t => t === 'null' ? v === null : t === 'array' ? Array.isArray(v) : t === 'object' ? isObject(v) : t === 'integer' ? Number.isInteger(v) : t === 'number' ? typeof v === 'number' && Number.isFinite(v) : t === 'string' ? typeof v === 'string' : t === 'boolean' ? typeof v === 'boolean' : true);
          if (!typeOk) { errors.push({ path, keyword: 'type', message: `Expected ${types.join(' or ')}.` }); return evaluated; }
        }
        if (typeof v === 'string') {
          if (s.minLength !== undefined && v.length < s.minLength) errors.push({ path, keyword: 'minLength', message: `Must contain at least ${s.minLength} characters.` });
          if (s.maxLength !== undefined && v.length > s.maxLength) errors.push({ path, keyword: 'maxLength', message: `Must contain at most ${s.maxLength} characters.` });
          if (s.pattern && !(new RegExp(s.pattern).test(v))) errors.push({ path, keyword: 'pattern', message: `Must match ${s.pattern}.` });
        }
        if (typeof v === 'number') {
          if (s.minimum !== undefined && v < s.minimum) errors.push({ path, keyword: 'minimum', message: `Must be >= ${s.minimum}.` });
          if (s.maximum !== undefined && v > s.maximum) errors.push({ path, keyword: 'maximum', message: `Must be <= ${s.maximum}.` });
        }
        if (Array.isArray(v)) {
          if (s.minItems !== undefined && v.length < s.minItems) errors.push({ path, keyword: 'minItems', message: `Requires at least ${s.minItems} items.` });
          if (s.maxItems !== undefined && v.length > s.maxItems) errors.push({ path, keyword: 'maxItems', message: `Allows at most ${s.maxItems} items.` });
          if (s.uniqueItems && new Set(v.map(x => JSON.stringify(x))).size !== v.length) errors.push({ path, keyword: 'uniqueItems', message: 'Items must be unique.' });
          if (s.items) v.forEach((item, i) => visit(item, s.items, `${path}/${i}`, depth + 1, refStack, baseSchema));
        }
        if (isObject(v)) {
          const props = s.properties || {};
          if (s.minProperties !== undefined && Object.keys(v).length < s.minProperties) errors.push({ path, keyword: 'minProperties', message: `Requires at least ${s.minProperties} properties.` });
          if (s.maxProperties !== undefined && Object.keys(v).length > s.maxProperties) errors.push({ path, keyword: 'maxProperties', message: `Allows at most ${s.maxProperties} properties.` });
          for (const key of Object.keys(props)) evaluated.add(key);
          for (const key of s.required || []) if (!Object.prototype.hasOwnProperty.call(v, key)) errors.push({ path, keyword: 'required', message: `Missing required property: ${key}.` });
          for (const [key, child] of Object.entries(props)) if (Object.prototype.hasOwnProperty.call(v, key)) visit(v[key], child, `${path}/${key}`, depth + 1, refStack, baseSchema);
          if (s.patternProperties) for (const [pattern, child] of Object.entries(s.patternProperties)) for (const [key, val] of Object.entries(v)) if (new RegExp(pattern).test(key)) { evaluated.add(key); visit(val, child, `${path}/${key}`, depth + 1, refStack, baseSchema); }
          if (s.additionalProperties === false) for (const key of Object.keys(v)) if (!evaluated.has(key) && !Object.prototype.hasOwnProperty.call(props, key)) errors.push({ path: `${path}/${key}`, keyword: 'additionalProperties', message: 'Property is not allowed.' });
          else if (isObject(s.additionalProperties)) for (const [key, val] of Object.entries(v)) if (!evaluated.has(key)) visit(val, s.additionalProperties, `${path}/${key}`, depth + 1, refStack, baseSchema);
          if (s.unevaluatedProperties === false) for (const key of Object.keys(v)) if (!evaluated.has(key)) errors.push({ path: `${path}/${key}`, keyword: 'unevaluatedProperties', message: 'Property was not declared by the composed schema.' });
          if (isObject(s.unevaluatedProperties)) for (const [key, val] of Object.entries(v)) if (!evaluated.has(key)) visit(val, s.unevaluatedProperties, `${path}/${key}`, depth + 1, refStack, baseSchema);
        }
        return evaluated;
      };
      visit(value, schema, '$', 0);
      return { valid: errors.length === 0, errors };
    }
  }

  class UWELibraryRegistry {
    constructor(options = {}) {
      this.manifest = options.manifest || null;
      this.schemas = options.validator || new UWESchemaValidator(options.schemas || {});
      this.schemaIndex = options.schemaIndex || {};
      this.packages = new Map();
      this.byRegistry = new Map();
      this.aliases = new Map();
      this.diagnostics = [];
    }
    _record(level, code, message, details = {}) { const item = { level, code, message, details: clone(details) }; this.diagnostics.push(item); return item; }
    _schemaFor(pkg, explicitSchema) {
      if (explicitSchema) return explicitSchema;
      const category = Object.values(this.schemaIndex.categories || {}).find(x => x.packageType === pkg.type);
      if (!category) return null;
      return this.schemas.schemas.get(category.schema) || this.schemas.schemas.get(category.schema.replace(/^.*\//, '')) || null;
    }
    validatePackage(pkg, options = {}) {
      const errors = [];
      if (!isObject(pkg)) return { valid: false, errors: [{ code: 'PACKAGE_TYPE', message: 'Package must be a JSON object.' }] };
      if (typeof pkg.id !== 'string' || !pkg.id.trim()) errors.push({ code: 'PACKAGE_ID', message: 'Package requires a non-empty stable ID.' });
      if (typeof pkg.type !== 'string' || !pkg.type.trim()) errors.push({ code: 'PACKAGE_TYPE', message: 'Package requires a type.' });
      if (pkg.id && !/^[a-z0-9][a-z0-9._-]*$/.test(pkg.id)) errors.push({ code: 'PACKAGE_ID_FORMAT', message: 'Package ID must use lowercase letters, digits, dots, underscores or hyphens.' });
      const schema = this._schemaFor(pkg, options.schema);
      if (schema) {
        const result = this.schemas.validate(pkg, schema);
        result.errors.forEach(e => errors.push({ code: `SCHEMA_${e.keyword.toUpperCase()}`, message: `${e.path}: ${e.message}` }));
      } else if (options.requireSchema) errors.push({ code: 'SCHEMA_MISSING', message: `No category schema registered for package type '${pkg.type}'.` });
      return { valid: errors.length === 0, errors };
    }
    register(pkg, options = {}) {
      const validation = this.validatePackage(pkg, options);
      if (!validation.valid) throw new UWERegistryError(`Package '${pkg?.id || '(unknown)'}' failed validation.`, 'PACKAGE_INVALID', { errors: validation.errors });
      if (this.packages.has(pkg.id) && !options.replace) throw new UWERegistryError(`Duplicate package ID '${pkg.id}'.`, 'DUPLICATE_ID', { id: pkg.id });
      const frozen = clone(pkg);
      for (const legacyId of frozen.provenance?.legacyIds || []) {
        const existing = this.aliases.get(legacyId);
        if (existing && existing !== frozen.id && !(options.replace && existing === pkg.id)) throw new UWERegistryError(`Legacy alias '${legacyId}' is already assigned.`, 'DUPLICATE_ALIAS', { legacyId, existing });
      }
      if (this.packages.has(pkg.id) && options.replace) this.unregister(pkg.id);
      this.packages.set(frozen.id, frozen);
      const registryId = options.registryId || this._registryForType(frozen.type);
      if (registryId) { if (!this.byRegistry.has(registryId)) this.byRegistry.set(registryId, new Set()); this.byRegistry.get(registryId).add(frozen.id); }
      for (const legacyId of frozen.provenance?.legacyIds || []) this.aliases.set(legacyId, frozen.id);
      return clone(frozen);
    }
    unregister(id) {
      const pkg = this.packages.get(id); if (!pkg) return false;
      this.packages.delete(id);
      for (const set of this.byRegistry.values()) set.delete(id);
      for (const [alias, target] of this.aliases) if (target === id) this.aliases.delete(alias);
      return true;
    }
    get(id) { const key = this.packages.has(id) ? id : this.aliases.get(id); return key ? clone(this.packages.get(key)) : null; }
    has(id) { return !!this.get(id); }
    list(registryId) { const ids = registryId ? [...(this.byRegistry.get(registryId) || [])] : [...this.packages.keys()]; return ids.map(id => clone(this.packages.get(id))).filter(Boolean); }
    search(query = {}, registryId) {
      const q = String(query.text || '').trim().toLowerCase();
      return this.list(registryId).filter(pkg => (!q || `${pkg.name || ''} ${pkg.description || ''} ${(pkg.tags || []).join(' ')}`.toLowerCase().includes(q)) && (!query.type || pkg.type === query.type) && (!query.status || pkg.status === query.status) && (!query.tag || (pkg.tags || []).includes(query.tag)));
    }
    _registryForType(type) { return (this.manifest?.registries || []).find(r => r.packageType === type)?.id || null; }
    validateDependencies() {
      const issues = [];
      for (const pkg of this.packages.values()) for (const dep of pkg.dependencies || []) {
        if (!this.has(dep.id) && !dep.optional) issues.push({ code: 'DEPENDENCY_MISSING', packageId: pkg.id, dependencyId: dep.id, message: `Required dependency '${dep.id}' is not registered.` });
      }
      const graph = new Map([...this.packages].map(([id, pkg]) => [id, (pkg.dependencies || []).filter(d => this.has(d.id)).map(d => d.id)]));
      const visiting = new Set(), visited = new Set();
      const walk = (id, stack = []) => {
        if (visiting.has(id)) { issues.push({ code: 'DEPENDENCY_CYCLE', packageId: id, cycle: [...stack, id], message: `Circular dependency detected: ${[...stack, id].join(' -> ')}` }); return; }
        if (visited.has(id)) return;
        visiting.add(id); for (const next of graph.get(id) || []) walk(next, [...stack, id]); visiting.delete(id); visited.add(id);
      };
      for (const id of graph.keys()) walk(id);
      return { valid: issues.length === 0, issues };
    }
    validateReferences() {
      const issues = [];
      for (const pkg of this.packages.values()) {
        const refs = Array.isArray(pkg.references) ? pkg.references : [];
        for (const ref of refs) { const targetId = ref.targetId || ref.id; if (targetId && !this.has(targetId) && !ref.optional) issues.push({ code: 'REFERENCE_MISSING', packageId: pkg.id, referenceId: targetId, registryId: ref.targetRegistry || null, path: ref.sourcePath || ref.path || null, message: `Reference '${targetId}' does not resolve.` }); }
      }
      return { valid: issues.length === 0, issues };
    }
    validateCompatibility(selectedIds = []) {
      const selected = selectedIds.map(id => this.get(id)).filter(Boolean); const issues = [];
      const foundations = selected.filter(p => p.type === 'foundation');
      for (const pkg of selected) {
        const compat = pkg.compatibility || {};
        if (compat.foundations?.length && foundations.length && !foundations.some(f => compat.foundations.includes(f.id))) issues.push({ code: 'FOUNDATION_INCOMPATIBLE', packageId: pkg.id, message: `Package '${pkg.name}' does not declare compatibility with the selected foundation.` });
        const exclusions = compat.exclusions || [];
        for (const other of selected) if (other.id !== pkg.id && exclusions.includes(other.id)) issues.push({ code: 'PACKAGE_EXCLUDED', packageId: pkg.id, conflictingId: other.id, message: `'${pkg.name}' excludes '${other.name}'.` });
      }
      return { valid: issues.length === 0, issues };
    }
    audit() { const dependencies = this.validateDependencies(), references = this.validateReferences(); return { valid: dependencies.valid && references.valid, packageCount: this.packages.size, dependencies, references, diagnostics: clone(this.diagnostics) }; }
    static async fromManifest(manifest, readFile, options = {}) {
      if (!isObject(manifest) || typeof readFile !== 'function') throw new UWERegistryError('Manifest object and readFile function are required.', 'MANIFEST_INPUT');
      const registry = new UWELibraryRegistry({ ...options, manifest }); const loaded = [];
      for (const group of manifest.registries || []) {
        const files = group.files || [];
        for (const file of files) {
          const raw = await readFile(`${group.path}${file}`); const pkg = typeof raw === 'string' ? JSON.parse(raw) : raw;
          registry.register(pkg, { registryId: group.id, requireSchema: !!options.requireSchema }); loaded.push(pkg.id);
        }
      }
      return { registry, loaded };
    }
  }

  const api = { UWELibraryRegistry, UWESchemaValidator, UWERegistryError };
  root.UWE_LIBRARY_REGISTRY_API = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
