// RGS R3 — automatic kinship propagation.
// Kinship labels are rebuildable projections of canonical parentage and spouse
// facts. This module never writes inferred family links back into S.rgs.
const RGS_KINSHIP_QUERY_CACHE = new WeakMap();

function rgsKinshipAncestorDistances(S, characterId, maxDepth = 12, options = {}) {
  const index = rgsGetGenealogyIndex(S, options), result = new Map();
  let frontier = [characterId], depth = 0;
  const visited = new Set([characterId]);
  while (frontier.length && depth < Math.max(1, Math.min(24, Number(maxDepth) || 12))) {
    depth += 1;
    const next = [];
    for (const childId of frontier) for (const edge of index.parentsByChild.get(childId) || []) {
      const parentId = edge.parentCharacterId;
      if (visited.has(parentId)) continue;
      visited.add(parentId);
      result.set(parentId, { characterId: parentId, generation: depth, viaParentageId: edge.id, type: edge.type });
      next.push(parentId);
    }
    frontier = next;
  }
  return result;
}

function rgsKinshipOrdinal(value) {
  const n = Math.max(1, Number(value) || 1);
  const mod100 = n % 100;
  const suffix = mod100 >= 11 && mod100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  return `${n}${suffix}`;
}

function rgsKinshipParentLabel(type, inverse = false) {
  const labels = {
    biological: ['Biological parent', 'Biological child'], adoptive: ['Adoptive parent', 'Adopted child'],
    legal: ['Legal parent', 'Legal child'], social: ['Social parent', 'Social child'],
    foster: ['Foster parent', 'Foster child'], guardian: ['Guardian', 'Ward'], step: ['Step-parent', 'Step-child']
  };
  return (labels[type] || labels.social)[inverse ? 1 : 0];
}

function rgsGetKinshipBetween(S, characterId, otherCharacterId, options = {}) {
  const focal = rgsResolveCharacterId(S, characterId), other = rgsResolveCharacterId(S, otherCharacterId);
  if (!focal.ok || !other.ok || focal.id === other.id) return { ok: false, reason: !focal.ok ? 'character_not_found' : !other.ok ? 'other_character_not_found' : 'same_character', characterId: focal.id || '', otherCharacterId: other.id || '', relations: [] };
  const r = rgsEnsureState(S), revision = `${r.revision}:${r.projectionMetadata.genealogyRevision}:${r.projectionMetadata.relationshipRevision}`;
  let cache = RGS_KINSHIP_QUERY_CACHE.get(S);
  if (!cache) { cache = new Map(); RGS_KINSHIP_QUERY_CACHE.set(S, cache); }
  const maxDepth = Math.max(1, Math.min(100, Number(options.maxDepth) || 32));
  const cacheKey = `${revision}|${focal.id}|${other.id}|${maxDepth}|${options.includeSecret === true ? 1 : 0}`;
  if (cache.has(cacheKey)) return { ok: true, ...cache.get(cacheKey) };

  const index = rgsGetGenealogyIndex(S, options), relations = [], add = (code, label, category, details = {}) => {
    if (!relations.some(item => item.code === code)) relations.push({ code, label, category, ...details });
  };
  const parents = index.parentsByChild.get(focal.id) || [];
  const children = index.childrenByParent.get(focal.id) || [];
  for (const edge of parents) if (edge.parentCharacterId === other.id) add('parent', rgsKinshipParentLabel(edge.type, false), 'family', { parentageType: edge.type, parentageId: edge.id });
  for (const edge of children) if (edge.childCharacterId === other.id) add('child', rgsKinshipParentLabel(edge.type, true), 'family', { parentageType: edge.type, parentageId: edge.id });

  const ancestorMap = rgsKinshipAncestorDistances(S, focal.id, maxDepth, options);
  const descendantMap = new Map(rgsGetDescendants(S, focal.id, { maxDepth, includeSecret: options.includeSecret === true }).map(item => [item.characterId, item]));
  if (ancestorMap.has(other.id)) {
    const generation = ancestorMap.get(other.id).generation;
    if (generation >= 2) add('grandparent', generation === 2 ? 'Grandparent' : `${'Great-'.repeat(generation - 2)}Grandparent`, 'family', { generation, parentageType: ancestorMap.get(other.id).type });
  }
  if (descendantMap.has(other.id)) {
    const generation = descendantMap.get(other.id).generation;
    if (generation >= 2) add('grandchild', generation === 2 ? 'Grandchild' : `${'Great-'.repeat(generation - 2)}Grandchild`, 'family', { generation, parentageType: descendantMap.get(other.id).type });
  }

  const sibling = rgsGetSiblings(S, focal.id, options).find(item => item.characterId === other.id);
  if (sibling) add('sibling', sibling.kind === 'full' ? 'Full sibling' : sibling.kind === 'half' ? 'Half-sibling' : sibling.kind === 'declared_half' ? 'Declared half-sibling' : 'Sibling', 'family', { siblingKind: sibling.kind, sharedParentCount: sibling.sharedParentCount || 0, declared: sibling.declared === true });

  const parentIds = parents.map(edge => edge.parentCharacterId);
  let auntUncle = false;
  for (const parentId of parentIds) if (rgsGetSiblings(S, parentId, options).some(item => item.characterId === other.id)) auntUncle = true;
  if (auntUncle) add('aunt_uncle', 'Aunt / uncle', 'family');
  const siblingIds = rgsGetSiblings(S, focal.id).map(item => item.characterId);
  if (siblingIds.some(siblingId => (index.childrenByParent.get(siblingId) || []).some(edge => edge.childCharacterId === other.id))) add('niece_nephew', 'Niece / nephew', 'family');

  const otherAncestors = rgsKinshipAncestorDistances(S, other.id, maxDepth, options);
  let cousinCandidate = null;
  for (const [ancestorId, ownPath] of ancestorMap) {
    const otherPath = otherAncestors.get(ancestorId);
    if (!otherPath || ownPath.generation < 2 || otherPath.generation < 2) continue;
    const degree = Math.min(ownPath.generation, otherPath.generation) - 1;
    const removed = Math.abs(ownPath.generation - otherPath.generation);
    const candidate = { ancestorId, degree, removed, ownGeneration: ownPath.generation, otherGeneration: otherPath.generation };
    if (!cousinCandidate || degree + removed < cousinCandidate.degree + cousinCandidate.removed) cousinCandidate = candidate;
  }
  const declaredFamilyEdges = Object.values(r.relationshipsById || {}).filter(edge => edge.status === 'active' && (options.includeSecret === true || edge.secrecy?.level !== 'secret') && edge.type === 'family' && ((edge.fromCharacterId === focal.id && edge.toCharacterId === other.id) || (edge.toCharacterId === focal.id && edge.fromCharacterId === other.id)));
  const declaredCousin = declaredFamilyEdges.some(edge => edge.subtype === 'cousin');
  if (cousinCandidate) {
    const label = `${rgsKinshipOrdinal(cousinCandidate.degree)} cousin${cousinCandidate.removed ? ` ${cousinCandidate.removed} time${cousinCandidate.removed === 1 ? '' : 's'} removed` : ''}`;
    add('cousin', label, 'family', { degree: cousinCandidate.degree, removed: cousinCandidate.removed, commonAncestorCharacterId: cousinCandidate.ancestorId, derived: true });
  } else if (declaredCousin) add('cousin', 'Cousin (declared)', 'family', { declared: true, derived: false });
  for (const edge of declaredFamilyEdges) {
    const focalIsFrom = edge.fromCharacterId === focal.id;
    if (edge.subtype === 'grandparent' || edge.subtype === 'grandchild') {
      const targetIsGrandparent = edge.subtype === 'grandparent' ? focalIsFrom : !focalIsFrom;
      add(targetIsGrandparent ? 'grandparent' : 'grandchild', targetIsGrandparent ? 'Grandparent (declared)' : 'Grandchild (declared)', 'family', { declared: true, derived: false });
    }
    if (edge.subtype === 'aunt_uncle' || edge.subtype === 'niece_nephew') {
      const targetIsAunt = edge.subtype === 'aunt_uncle' ? focalIsFrom : !focalIsFrom;
      add(targetIsAunt ? 'aunt_uncle' : 'niece_nephew', targetIsAunt ? 'Aunt / uncle (declared)' : 'Niece / nephew (declared)', 'family', { declared: true, derived: false });
    }
  }

  const step = rgsGetStepRelations(S, focal.id, options);
  if (step.stepParents.includes(other.id)) add('step_parent', 'Step-parent', 'step-family', { derived: true });
  if (step.stepChildren.includes(other.id)) add('step_child', 'Step-child', 'step-family', { derived: true });
  if (step.stepSiblings.includes(other.id)) add('step_sibling', 'Step-sibling', 'step-family', { derived: true });

  if ((index.spousesByCharacter.get(focal.id) || []).includes(other.id)) add('spouse', 'Spouse', 'partnership');
  const spouseIds = index.spousesByCharacter.get(focal.id) || [];
  for (const spouseId of spouseIds) {
    if ((index.parentsByChild.get(spouseId) || []).some(edge => edge.parentCharacterId === other.id)) add('parent_in_law', 'Parent-in-law', 'in-law', { viaCharacterId: spouseId });
    if (rgsGetSiblings(S, spouseId, options).some(item => item.characterId === other.id)) add('sibling_in_law', 'Sibling-in-law', 'in-law', { viaCharacterId: spouseId });
  }
  for (const siblingId of siblingIds) if ((index.spousesByCharacter.get(siblingId) || []).includes(other.id)) add('sibling_in_law', 'Sibling-in-law', 'in-law', { viaCharacterId: siblingId });
  for (const childEdge of children) if ((index.spousesByCharacter.get(childEdge.childCharacterId) || []).includes(other.id)) add('child_in_law', 'Child-in-law', 'in-law', { viaCharacterId: childEdge.childCharacterId });

  const directEdges = rgsListRelationships(S, { characterId: focal.id, status: 'all', includeSecret: options.includeSecret === true });
  const labels = {
    friend: ['Friend', 'Friend'], ally: ['Ally', 'Ally'], rival: ['Rival', 'Rival'], enemy: ['Enemy', 'Enemy'], colleague: ['Colleague', 'Colleague'],
    business_partner: ['Business partner', 'Business partner'], romantic: ['Romantic partner', 'Romantic partner'], betrothed: ['Betrothed', 'Betrothed'],
    mentor: ['Student', 'Mentor'], master_disciple: ['Disciple', 'Master'], master_servant: ['Servant', 'Master'], lord_vassal: ['Vassal', 'Lord'],
    guardian_ward: ['Ward', 'Guardian'], employer_employee: ['Employee', 'Employer'], commander_subordinate: ['Subordinate', 'Commander']
  };
  for (const edge of directEdges) {
    if (edge.type === 'parent_child' || edge.type === 'sibling' || edge.type === 'family') continue;
    const isFrom = edge.fromCharacterId === focal.id;
    const targetId = isFrom ? edge.toCharacterId : edge.fromCharacterId;
    if (targetId !== other.id) continue;
    if (edge.type === 'spouse') {
      if ((edge.subtype === 'former_spouse' || edge.partnership?.status === 'former') && edge.status === 'ended') add('former_spouse', 'Former spouse', 'partnership', { relationshipId: edge.id, status: edge.status });
      continue;
    }
    if (edge.partnership?.status === 'former' && edge.status === 'ended') {
      add(edge.partnership.kind === 'betrothal' ? 'former_betrothed' : 'former_partner', edge.partnership.kind === 'betrothal' ? 'Former betrothed' : 'Former romantic partner', 'partnership', { relationshipId: edge.id, status: edge.status });
      continue;
    }
    if (edge.status !== 'active') continue;
    const pair = labels[edge.type];
    if (edge.type === 'friend' && edge.subtype === 'best_friend') add('best_friend', 'Best friend', 'social', { relationshipId: edge.id, subtype: edge.subtype });
    else if (edge.type === 'spouse' && edge.subtype === 'former_spouse') add('former_spouse', 'Former spouse', 'partnership', { relationshipId: edge.id, status: edge.status });
    else if (pair) add(edge.type, pair[isFrom ? 0 : 1], 'social', { relationshipId: edge.id, subtype: edge.subtype || '' });
    else add(edge.type, edge.subtype || 'Other relationship', 'social', { relationshipId: edge.id });
  }
  const result = { characterId: focal.id, otherCharacterId: other.id, relations };
  if (cache.size > 4000) cache.clear();
  cache.set(cacheKey, result);
  return { ok: true, ...result };
}

function rgsGetKinshipNetwork(S, characterId, options = {}) {
  const focal = rgsResolveCharacterId(S, characterId);
  if (!focal.ok) return { ok: false, reason: 'character_not_found', characterId: String(characterId || ''), members: [] };
  const r = rgsEnsureState(S), candidates = new Set();
  const add = value => { const resolved = rgsResolveCharacterId(S, value); if (resolved.ok && resolved.id !== focal.id) candidates.add(resolved.id); };
  for (const profile of [...(S.party?.playerControlled || []), ...(S.party?.companions || [])]) add(profile?.id);
  for (const id of Object.keys(S.npcRecords || {})) add(id);
  for (const id of Object.keys(S.rel || {})) add(id);
  for (const edge of Object.values(r.parentageById || {})) { add(edge.parentCharacterId); add(edge.childCharacterId); }
  for (const edge of Object.values(r.relationshipsById || {})) { add(edge.fromCharacterId); add(edge.toCharacterId); }
  const maxResults = Math.max(1, Math.min(1000, Number(options.limit) || 500));
  const members = [], candidateIds = [...candidates];
  let truncated = false;
  for (let index = 0; index < candidateIds.length; index++) {
    const id = candidateIds[index];
    const result = rgsGetKinshipBetween(S, focal.id, id, options);
    if (result.ok && result.relations.length) members.push({ characterId: id, relations: result.relations });
    if (members.length >= maxResults && index < candidateIds.length - 1) { truncated = true; break; }
  }
  return { ok: true, characterId: focal.id, revision: r.revision, members, truncated };
}
