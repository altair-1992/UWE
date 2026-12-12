// RGS R0 relationship graph query layer. Direct relationship facts are owned by S.rgs;
// this module provides read/query helpers and never creates a second relationship store.
function rgsGetRelationship(S, relationshipId) {
  const r = typeof rgsEnsureState === 'function' ? rgsEnsureState(S) : null;
  return r?.relationshipsById?.[String(relationshipId || '')] || null;
}

function rgsListRelationships(S, options = {}) {
  const r = typeof rgsEnsureState === 'function' ? rgsEnsureState(S) : null;
  if (!r) return [];
  const characterId = options.characterId ? rgsResolveCharacterId(S, options.characterId) : null;
  if (options.characterId && !characterId?.ok) return [];
  const type = String(options.type || '').toLowerCase();
  const status = String(options.status || 'active').toLowerCase();
  return Object.values(r.relationshipsById).filter(edge => {
    if (status !== 'all' && edge.status !== status) return false;
    if (type && edge.type !== type) return false;
    if (characterId && edge.fromCharacterId !== characterId.id && edge.toCharacterId !== characterId.id) return false;
    if (options.includeSecret !== true && edge.secrecy?.level === 'secret') return false;
    return true;
  }).sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')) || a.id.localeCompare(b.id));
}

function rgsGetRelationshipBetween(S, firstId, secondId, options = {}) {
  const first = rgsResolveCharacterId(S, firstId), second = rgsResolveCharacterId(S, secondId);
  if (!first.ok || !second.ok || first.id === second.id) return [];
  return rgsListRelationships(S, { ...options, status: options.status || 'active', includeSecret: options.includeSecret === true })
    .filter(edge => {
      const pairMatches = edge.fromCharacterId === first.id && edge.toCharacterId === second.id;
      const reverseMatches = edge.fromCharacterId === second.id && edge.toCharacterId === first.id;
      return pairMatches || (reverseMatches && RGS_UNDIRECTED_TYPES.has(edge.type));
    });
}
