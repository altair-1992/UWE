/* Read-only Beta 2 presentation adapter. Legacy sources remain authoritative until H5. */
(function (root) {
  'use strict';
  const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  const slug = v => String(v || 'entry').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') || 'entry';
  function packageBase(id, type, name, sourceFile, legacyIds = []) {
    return { id, type, schemaVersion: 1, version: '1.0.0', name, description: `Read-only compatibility snapshot of ${name}.`, provenance: { origin: 'UWE Beta 2 runtime presentation', sourceFile, legacyIds, notes: 'Original runtime presentation remains authoritative until H5 field-level migration.' }, dependencies: [], compatibility: {}, status: 'legacy-preserved', tags: ['legacy-preserved','presentation-bridge'] };
  }
  function createRuntimeBridge(input = {}) {
    const api = root.UWE_PRESENTATION_REGISTRY_API;
    if (!api?.UWEPresentationRegistry) throw new Error('Presentation registry engine must load before the legacy presentation adapter.');
    const registry = input.registry || new api.UWEPresentationRegistry();
    const counts = Object.create(null), register = (pkg, bucket) => { registry.register(pkg); counts[bucket] = (counts[bucket] || 0) + 1; };
    const genreEmblems = {}, genreBadges = {};
    for (const theme of input.themes || []) register(clone(theme), 'themes');
    const dictionary = input.uiDictionary || {};
    for (const [legacyKey, raw] of Object.entries(dictionary)) {
      if (!raw || typeof raw !== 'object') continue;
      const key = slug(legacyKey), legacyId = `genre-ui:${legacyKey}`;
      if (raw.emblem) genreEmblems[legacyKey] = { assetId: `legacy.genre.emblem.${key}`, glyphFallback: String(raw.emblem), alt: `${legacyKey} emblem`, role: 'identity', sourceLegacyId: legacyId };
      if (raw.skinBadge) genreBadges[`genre.${key}`] = { assetId: `legacy.genre.badge.${key}`, glyphFallback: String(raw.skinBadge), alt: `${legacyKey} badge`, role: 'identity', sourceLegacyId: legacyId };
      const overlay = packageBase(`legacy.ui.${key}`, 'presentation-overlay', `${legacyKey} UI profile`, 'data/genre-ui-dictionary.js', [legacyId]);
      overlay.definition = { layers: [{ sourceId: `legacy.ui.${key}`, layerType: 'foundation', priority: 0, enabled: true }], compositionVersion: 1, legacyPayload: clone(raw), legacyKey };
      register(overlay, 'uiProfiles');
      const nav = packageBase(`legacy.navigation.${key}`, 'navigation', `${legacyKey} navigation`, 'data/genre-ui-dictionary.js', [`${legacyId}:navigation`]);
      const labels = raw.navLabels || {}, icons = raw.navIcons || {};
      const menus = { primary: Object.keys(labels).map((label, order) => ({ id: slug(label), labelKey: `nav.${slug(label)}`, order, icon: { assetId: `legacy.glyph.nav.${slug(label)}`, glyphFallback: icons[label] || '', role: 'navigation', sourceLegacyId: legacyId } })) };
      for (const [menuKey, field] of [['status','statusTabs'],['codex','codexTabs'],['atlas','atlasTabs'],['archive','archiveTabs']]) {
        const tabs = Array.isArray(raw[field]) ? raw[field] : [];
        if (tabs.length) menus[menuKey] = tabs.map((tab, order) => ({ id: String(tab.id || `${menuKey}-${order}`), labelKey: `tab.${menuKey}.${slug(tab.id || order)}`, order, icon: { assetId: `legacy.glyph.${menuKey}.${slug(tab.id || order)}`, glyphFallback: String(tab.icon || ''), role: 'navigation', sourceLegacyId: legacyId }, enabled: true }));
      }
      nav.definition = { menus, defaultMenuId: 'primary', legacyLabels: clone(labels), legacyIcons: clone(icons) };
      register(nav, 'navigation');
      const terms = {};
      for (const [k, v] of Object.entries(raw.statusLabels || {})) if (typeof v === 'string') terms[`status.${slug(k)}`] = { label: v.replace(/^\p{Emoji_Presentation}+/u, '').trim() || v, aliases: [k] };
      for (const [k, v] of Object.entries(raw.navLabels || {})) if (typeof v === 'string') terms[`nav.${slug(k)}`] = { label: v, aliases: [k] };
      for (const [menuKey, field] of [['status','statusTabs'],['codex','codexTabs'],['atlas','atlasTabs'],['archive','archiveTabs']]) for (const tab of (Array.isArray(raw[field]) ? raw[field] : [])) if (tab?.label) terms[`tab.${menuKey}.${slug(tab.id)}`] = { label: String(tab.label), aliases: [String(tab.id)] };
      for (const topic of (Array.isArray(raw.gridTopics) ? raw.gridTopics : [])) if (topic?.name) terms[`creation.topic.${slug(topic.id)}`] = { label: String(topic.name), description: String(topic.hint || '') };
      for (const [k, v] of Object.entries(raw)) if (/(Title|Sub)$/.test(k) && Array.isArray(v)) terms[`screen.${slug(k)}`] = { label: String(v[0] || ''), description: String(v[1] || '') };
      for (const [k, v] of Object.entries(raw)) if (/(Title|Sub)$/.test(k) && typeof v === 'string') terms[`screen.${slug(k)}`] = { label: v, aliases: [k] };
      const terminology = packageBase(`legacy.terminology.${key}`, 'terminology', `${legacyKey} terminology`, 'data/genre-ui-dictionary.js', [`${legacyId}:terminology`]);
      terminology.definition = { locale: 'en', terms, legacyPayload: { skinBadge: raw.skinBadge || '', emblem: raw.emblem || '' } };
      register(terminology, 'terminology');
      const indicators = {};
      for (const [k, v] of Object.entries(raw.statusLabels || {})) if (typeof v === 'string') indicators[slug(k)] = { labelKey: `status.${slug(k)}`, display: 'text', visibility: 'when-relevant' };
      const status = packageBase(`legacy.status.${key}`, 'status-display', `${legacyKey} status presentation`, 'data/genre-ui-dictionary.js', [`${legacyId}:status`]);
      status.definition = { indicators, legacyTabs: clone(raw.statusTabs || []) };
      register(status, 'statusDisplays');
    }
    const variants = input.variants || {};
    const flattened = new Map();
    for (const [owner, entries] of Object.entries(variants)) for (const variant of (Array.isArray(entries) ? entries : [])) if (variant?.id) {
      if (!flattened.has(variant.id)) flattened.set(variant.id, { raw: variant, owners: [] });
      const item = flattened.get(variant.id); if (!item.owners.includes(owner)) item.owners.push(owner);
    }
    const badges = { ...genreBadges };
    for (const [id, { raw }] of flattened) {
      const glyph = raw.badge ?? raw.icon ?? raw.emoji ?? raw.symbol ?? '';
      badges[id] = { assetId: `legacy.variant.${slug(id)}`, glyphFallback: String(glyph || ''), alt: String(raw.name || id), role: 'identity', sourceLegacyId: `variant:${id}`, decorative: false };
    }
    const badgePkg = packageBase('legacy.variant-badges', 'badge-set', 'Legacy variant badges', 'data/preset-variants.js', [...flattened.keys()].map(id => `variant:${id}`));
    badgePkg.definition = { badges, legacyOwners: Object.fromEntries([...flattened].map(([id, v]) => [id, v.owners])) };
    register(badgePkg, 'variantBadges');
    const emblemPkg = packageBase('legacy.genre-emblems', 'emblem-set', 'Legacy genre emblems', 'data/genre-ui-dictionary.js', Object.keys(genreEmblems).map(id => `genre-ui:${id}:emblem`));
    emblemPkg.definition = { emblems: genreEmblems };
    register(emblemPkg, 'genreEmblems');
    if (input.genreAccentPackage) register(clone(input.genreAccentPackage), 'genreAccents');
    const textStyles = input.textStyles || [];
    const textStylePkg = packageBase('legacy.narrative-text-styles', 'presentation-overlay', 'Legacy narrative text styles', 'ui/story-text.js', textStyles.map(x => `text-style:${x[0]}`));
    textStylePkg.definition = { layers: [{ sourceId: 'legacy.narrative-text-styles', layerType: 'global', priority: 0, enabled: true }], compositionVersion: 1, textStyles: clone(textStyles) };
    register(textStylePkg, 'textStyles');
    return { registry, counts, total: Object.values(counts).reduce((a,b)=>a+b,0), readOnly: true, migrationComplete: false, sourceAuthority: 'legacy-runtime', audit: registry.audit() };
  }
  root.UWE_LEGACY_PRESENTATION_ADAPTER = { createRuntimeBridge };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.UWE_LEGACY_PRESENTATION_ADAPTER;
})(typeof globalThis !== 'undefined' ? globalThis : window);
