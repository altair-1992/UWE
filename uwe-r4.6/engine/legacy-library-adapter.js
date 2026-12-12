/* Read-only bridge from Beta 2's existing JS registries into the new library index.
 * It preserves raw source payloads and namespaced aliases; it does not rewrite legacy data.
 */
(function (root) {
  'use strict';
  const clone = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  const slug = value => String(value || 'entry').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') || 'entry';

  function entriesOf(source) {
    if (Array.isArray(source)) return source.map((value, index) => [String(value?.id || index), value]);
    if (source && typeof source === 'object') return Object.entries(source);
    return [];
  }

  function adaptCollection(registry, config) {
    if (!registry || typeof registry.register !== 'function') throw new TypeError('A UWE library registry is required.');
    const sourceName = slug(config.sourceName);
    const sourceEntries = entriesOf(config.entries);
    const results = [];
    for (const [sourceKey, raw] of sourceEntries) {
      if (!raw || typeof raw !== 'object') continue;
      const legacyId = String(raw.id || sourceKey);
      const packageId = `legacy.${sourceName}.${slug(legacyId)}`;
      const owners = (config.ownersById?.[legacyId] || []).map(String);
      const references = owners.map(ownerId => ({
        id: `ref.${slug(ownerId)}.${slug(legacyId)}`,
        targetRegistry: 'legacy-presets', targetId: `legacy.presets.${slug(ownerId)}`,
        relation: 'related-to', optional: true, sourcePath: `owners.${ownerId}`
      }));
      const pkg = {
        id: packageId, type: 'legacy-record', schemaVersion: 1, version: '1.0.0',
        name: String(raw.name || raw.title || legacyId),
        description: String(raw.description || ''),
        tags: Array.isArray(raw.tags) ? clone(raw.tags) : [],
        provenance: { origin: 'UWE Beta 2 runtime registry', sourceFile: config.sourceFile || '', legacyIds: [`${sourceName}:${legacyId}`], legacyCategory: config.sourceName, notes: ['Read-only compatibility snapshot; original runtime definition remains authoritative until H5 migration.'] },
        dependencies: [], compatibility: {}, contributions: { legacyKind: config.sourceName, legacyPayload: clone(raw), owners },
        references, status: 'legacy-preserved', extensions: { legacyId, legacyKey: sourceKey, sourceName: config.sourceName }
      };
      results.push(registry.register(pkg, { registryId: config.registryId || `legacy-${sourceName}` }));
    }
    return results;
  }

  function createRuntimeBridge(collections = {}) {
    const api = root.UWE_LIBRARY_REGISTRY_API;
    if (!api?.UWELibraryRegistry) throw new Error('Registry engine must be loaded before the legacy adapter.');
    const registry = new api.UWELibraryRegistry();
    const counts = {};
    const register = (name, entries, registryId, sourceFile, ownersById) => {
      const items = adaptCollection(registry, { sourceName: name, entries, registryId, sourceFile, ownersById });
      counts[name] = items.length;
    };

    register('presets', collections.presets, 'legacy-presets', 'data/presets.js');
    register('active-foundations', collections.foundations, 'legacy-active-foundations', 'engine/world-composition.js');
    const ownerMap = Object.create(null); const variantMap = Object.create(null);
    for (const [owner, variants] of Object.entries(collections.variants || {})) for (const variant of (Array.isArray(variants) ? variants : [])) {
      if (!variant?.id) continue;
      variantMap[variant.id] ||= variant;
      ownerMap[variant.id] ||= []; if (!ownerMap[variant.id].includes(owner)) ownerMap[variant.id].push(owner);
    }
    register('variants', variantMap, 'legacy-variants', 'data/preset-variants.js', ownerMap);
    register('modifiers', collections.modifiers, 'legacy-modifiers', 'engine/world-composition.js');
    register('story-premises', collections.storyPremises, 'legacy-story-premises', 'engine/world-composition.js');
    register('progression-frameworks', collections.progression, 'legacy-progression', 'engine/world-composition.js');
    register('narrative-profiles', collections.narrative, 'legacy-narrative', 'engine/creation-extension-system.js');
    register('special-advantages', collections.advantages, 'legacy-advantages', 'engine/creation-extension-system.js');
    register('cheat-templates', collections.cheats, 'legacy-cheats', 'data/cheat-library.js');
    return { registry, counts, total: Object.values(counts).reduce((sum, count) => sum + count, 0), readOnly: true, migrationComplete: false };
  }

  root.UWE_LEGACY_LIBRARY_ADAPTER = { adaptCollection, createRuntimeBridge };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.UWE_LEGACY_LIBRARY_ADAPTER;
})(typeof globalThis !== 'undefined' ? globalThis : window);
