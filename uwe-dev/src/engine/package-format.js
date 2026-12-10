/* UWE package descriptor and semantic-version utilities — Phase H3.1. */
(function (root) {
  'use strict';
  const ID_RE = /^[a-z0-9][a-z0-9._-]*$/;
  const VERSION_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
  const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);

  class UWEPackageFormatError extends Error {
    constructor(message, code, details = {}) { super(message); this.name = 'UWEPackageFormatError'; this.code = code; this.details = details; }
  }

  function parseVersion(value) {
    const match = VERSION_RE.exec(String(value || ''));
    if (!match) throw new UWEPackageFormatError(`Invalid semantic version '${value}'.`, 'VERSION_INVALID', { value });
    const prerelease = match[4] ? match[4].split('.') : [];
    if (prerelease.some(part => !part || (/^\d+$/.test(part) && part.length > 1 && part[0] === '0'))) throw new UWEPackageFormatError(`Invalid semantic-version prerelease '${match[4]}'.`, 'VERSION_INVALID', { value });
    return { major: +match[1], minor: +match[2], patch: +match[3], prerelease, build: match[5] || '' };
  }
  function comparePrerelease(a, b) {
    if (!a.length && !b.length) return 0;
    if (!a.length) return 1;
    if (!b.length) return -1;
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i] === undefined) return -1;
      if (b[i] === undefined) return 1;
      if (a[i] === b[i]) continue;
      const an = /^\d+$/.test(a[i]), bn = /^\d+$/.test(b[i]);
      if (an && bn) return a[i].length !== b[i].length ? (a[i].length < b[i].length ? -1 : 1) : (a[i] < b[i] ? -1 : 1);
      if (an !== bn) return an ? -1 : 1;
      return a[i] < b[i] ? -1 : 1;
    }
    return 0;
  }
  function compareVersions(a, b) {
    const x = typeof a === 'string' ? parseVersion(a) : a;
    const y = typeof b === 'string' ? parseVersion(b) : b;
    for (const key of ['major', 'minor', 'patch']) if (x[key] !== y[key]) return x[key] < y[key] ? -1 : 1;
    return comparePrerelease(x.prerelease, y.prerelease);
  }
  function satisfiesVersion(version, range) {
    const v = parseVersion(version), r = String(range || '').trim();
    if (!r || r === '*') return !v.prerelease.length;
    if (r.startsWith('^') || r.startsWith('~')) {
      const op = r[0], base = parseVersion(r.slice(1));
      if (v.prerelease.length && !base.prerelease.length) return false;
      if (compareVersions(v, base) < 0) return false;
      let upper;
      if (op === '~') upper = { major: base.major, minor: base.minor + 1, patch: 0, prerelease: [], build: '' };
      else if (base.major > 0) upper = { major: base.major + 1, minor: 0, patch: 0, prerelease: [], build: '' };
      else if (base.minor > 0) upper = { major: 0, minor: base.minor + 1, patch: 0, prerelease: [], build: '' };
      else upper = { major: 0, minor: 0, patch: base.patch + 1, prerelease: [], build: '' };
      return compareVersions(v, upper) < 0;
    }
    if (/^(?:>=|>|<=|<|=)/.test(r)) {
      const clauses = r.split(/\s+/).filter(Boolean);
      const prereleaseAllowed = clauses.some(clause => { const m = /^(>=|>|<=|<|=)(.+)$/.exec(clause); if (!m) return false; const t = parseVersion(m[2]); return t.prerelease.length > 0 && t.major === v.major && t.minor === v.minor && t.patch === v.patch; });
      if (v.prerelease.length && !prereleaseAllowed) return false;
      return clauses.every(clause => {
        const m = /^(>=|>|<=|<|=)(.+)$/.exec(clause);
        if (!m) throw new UWEPackageFormatError(`Invalid version range clause '${clause}'.`, 'VERSION_RANGE_INVALID', { range: r });
        const target = parseVersion(m[2]);
        const c = compareVersions(v, target);
        return m[1] === '>=' ? c >= 0 : m[1] === '>' ? c > 0 : m[1] === '<=' ? c <= 0 : m[1] === '<' ? c < 0 : c === 0;
      });
    }
    return compareVersions(v, parseVersion(r)) === 0;
  }
  function validateVersionRange(range) {
    const r = String(range || '').trim();
    if (r === '*') return true;
    if (r.startsWith('^') || r.startsWith('~')) { parseVersion(r.slice(1)); return true; }
    if (/^(?:>=|>|<=|<|=)/.test(r)) {
      const clauses = r.split(/\s+/).filter(Boolean);
      if (!clauses.length) throw new UWEPackageFormatError('Empty comparator range.', 'VERSION_RANGE_INVALID', { range: r });
      for (const clause of clauses) { const m = /^(>=|>|<=|<|=)(.+)$/.exec(clause); if (!m) throw new UWEPackageFormatError(`Invalid version range clause '${clause}'.`, 'VERSION_RANGE_INVALID', { range: r }); parseVersion(m[2]); }
      return true;
    }
    parseVersion(r); return true;
  }
  function validateDescriptor(descriptor, options = {}) {
    const errors = [], warnings = [];
    const fail = (code, path, message) => errors.push({ code, path, message });
    if (!isObject(descriptor)) return { valid: false, errors: [{ code: 'DESCRIPTOR_TYPE', path: '', message: 'Package descriptor must be an object.' }], warnings };
    if (typeof descriptor.id !== 'string' || !ID_RE.test(descriptor.id)) fail('PACKAGE_ID', '/id', 'ID must be a stable lowercase identifier.');
    if (typeof descriptor.type !== 'string' || !descriptor.type.trim()) fail('PACKAGE_TYPE', '/type', 'Package type is required.');
    if (!Number.isInteger(descriptor.schemaVersion) || descriptor.schemaVersion < 1) fail('SCHEMA_VERSION', '/schemaVersion', 'schemaVersion must be a positive integer.');
    try { parseVersion(descriptor.version); } catch (e) { fail(e.code, '/version', e.message); }
    if (typeof descriptor.name !== 'string' || !descriptor.name.trim()) fail('PACKAGE_NAME', '/name', 'Package name is required.');
    if (!isObject(descriptor.provenance) || typeof descriptor.provenance.origin !== 'string' || !descriptor.provenance.origin.trim()) fail('PROVENANCE', '/provenance', 'A provenance origin is required.');
    if (!Array.isArray(descriptor.dependencies)) fail('DEPENDENCIES', '/dependencies', 'dependencies must be an array.');
    if (!isObject(descriptor.compatibility)) fail('COMPATIBILITY', '/compatibility', 'compatibility must be an object.');
    if (!Array.isArray(descriptor.files) || descriptor.files.length === 0) fail('FILES', '/files', 'At least one package file is required.');
    const seen = new Set();
    for (const [i, file] of (Array.isArray(descriptor.files) ? descriptor.files : []).entries()) {
      const p = `/files/${i}`;
      if (!isObject(file) || typeof file.path !== 'string' || !file.path.trim()) { fail('FILE_PATH', `${p}/path`, 'File path is required.'); continue; }
      const normalized = file.path.replace(/\\/g, '/');
      if (normalized.startsWith('/') || /^[A-Za-z]:/.test(normalized) || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(normalized) || normalized.split('/').some(part => part === '..' || part === '.')) fail('FILE_PATH_ESCAPE', `${p}/path`, 'File path must remain inside the package directory and cannot contain dot segments.');
      if (seen.has(normalized)) fail('FILE_DUPLICATE', `${p}/path`, `Duplicate package file path '${normalized}'.`);
      seen.add(normalized);
      if (!['content', 'presentation', 'asset', 'documentation', 'schema'].includes(file.role)) fail('FILE_ROLE', `${p}/role`, 'Unsupported package file role.');
      if (file.sha256 !== undefined && !/^[a-fA-F0-9]{64}$/.test(file.sha256)) fail('FILE_HASH', `${p}/sha256`, 'sha256 must contain exactly 64 hexadecimal characters.');
      if (options.release && file.required !== false && file.role !== 'documentation' && !file.sha256) fail('FILE_HASH_REQUIRED', `${p}/sha256`, 'Release descriptors require SHA-256 for required non-documentation files.');
    }
    for (const [i, dep] of (Array.isArray(descriptor.dependencies) ? descriptor.dependencies : []).entries()) {
      if (!isObject(dep) || typeof dep.id !== 'string' || !ID_RE.test(dep.id)) fail('DEPENDENCY_ID', `/dependencies/${i}/id`, 'Dependency requires a stable package ID.');
      if (!dep || typeof dep.versionRange !== 'string' || !dep.versionRange.trim()) fail('DEPENDENCY_RANGE', `/dependencies/${i}/versionRange`, 'Dependency requires an explicit version range.');
      else { try { validateVersionRange(dep.versionRange); } catch (e) { fail('DEPENDENCY_RANGE', `/dependencies/${i}/versionRange`, e.message); } }
    }
    if (descriptor.overrides !== undefined && !Array.isArray(descriptor.overrides)) fail('OVERRIDES', '/overrides', 'overrides must be an array.');
    for (const [i, override] of (Array.isArray(descriptor.overrides) ? descriptor.overrides : []).entries()) {
      const p = `/overrides/${i}`;
      if (!isObject(override) || typeof override.target !== 'string' || !override.target.trim()) fail('OVERRIDE_TARGET', `${p}/target`, 'Override target is required.');
      if (!override || !['add','extend','replace','override','disable','remove','conflict'].includes(override.strategy)) fail('OVERRIDE_STRATEGY', `${p}/strategy`, 'Unsupported override strategy.');
      if (override.fields !== undefined && (!Array.isArray(override.fields) || override.fields.some(x => typeof x !== 'string'))) fail('OVERRIDE_FIELDS', `${p}/fields`, 'Override fields must be an array of strings.');
      if (override.reason !== undefined && typeof override.reason !== 'string') fail('OVERRIDE_REASON', `${p}/reason`, 'Override reason must be a string.');
    }
    if (descriptor.status && !['active', 'deprecated', 'experimental', 'legacy-preserved'].includes(descriptor.status)) fail('STATUS', '/status', 'Unsupported package status.');
    if (descriptor.id && descriptor.type && !descriptor.id.startsWith(`${descriptor.type}.`) && options.requireNamespacedId) warnings.push({ code: 'ID_NAMESPACE', path: '/id', message: `Consider prefixing package ID with '${descriptor.type}.'.` });
    return { valid: errors.length === 0, errors, warnings };
  }
  function createLockRecord(descriptor, hashes = {}) {
    const validation = validateDescriptor(descriptor);
    if (!validation.valid) throw new UWEPackageFormatError('Cannot lock an invalid package descriptor.', 'DESCRIPTOR_INVALID', { errors: validation.errors });
    const files = descriptor.files.map(file => ({ path: file.path, role: file.role, sha256: hashes[file.path] || file.sha256 || null }));
    return { id: descriptor.id, type: descriptor.type, version: descriptor.version, schemaVersion: descriptor.schemaVersion, descriptorPath: 'package.json', files };
  }
  const api = { UWEPackageFormatError, parseVersion, compareVersions, satisfiesVersion, validateVersionRange, validateDescriptor, createLockRecord, PACKAGE_DESCRIPTOR_SCHEMA: '../schemas/package-descriptor.schema.json' };
  root.UWE_PACKAGE_FORMAT_API = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
