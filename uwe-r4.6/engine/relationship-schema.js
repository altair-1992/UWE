// RGS R1 schema and identity contracts. Campaign-owned relationship facts live in S.rgs;
// legacy socialLinks remains a compatibility projection while remaining writers are migrated.
const RGS_SCHEMA_VERSION = 4;
const RGS_RELATIONSHIP_TYPES = Object.freeze([
  'parent_child', 'spouse', 'sibling', 'family', 'friend', 'ally', 'mentor', 'master_servant', 'master_disciple',
  'lord_vassal', 'guardian_ward', 'employer_employee', 'commander_subordinate', 'romantic',
  'business_partner', 'betrothed', 'rival', 'enemy', 'colleague', 'other'
]);
const RGS_UNDIRECTED_TYPES = new Set(['spouse', 'sibling', 'family', 'friend', 'ally', 'romantic', 'business_partner', 'betrothed', 'colleague']);
let RGS_EVENT_SEQUENCE = 0;

function rgsEmptyState() {
  return {
    schemaVersion: RGS_SCHEMA_VERSION,
    revision: 0,
    relationshipsById: {},
    parentageById: {},
    parentageClaimsById: {},
    knowledgeById: {},
    evidenceById: {},
    rumoursById: {},
    reactionRulesById: {},
    reactionsById: {},
    socialCascadeRulesById: {},
    emotionalStateByCharacterId: {},
    emotionalEffectJournal: {},
    socialDynamicsById: {},
    socialEffectJournal: {},
    socialSimulation: { eventCursor: 0, lastCycleAt: '', cycles: 0 },
    housesById: {},
    inheritanceClaimsById: {},
    legitimacyAssessmentsById: {},
    successionTitlesById: {},
    successionAssessmentsById: {},
    successionRulingsById: {},
    eventJournal: [],
    pendingEvents: [],
    projectionMetadata: { genealogyRevision: 0, relationshipRevision: 0 },
    migration: { version: 1, completed: false, imported: [], unresolved: [] }
  };
}

function rgsCleanText(value, max = 1200) {
  if (value === null || value === undefined || typeof value === 'object') return '';
  return String(value).trim().slice(0, max);
}

function rgsResolveCharacterId(S, rawId) {
  const id = rgsCleanText(rawId, 180);
  if (!id) return { ok: false, reason: 'missing_id', input: id };
  if (id === 'player' || id === 'protagonist' || id === 'character:protagonist') {
    return S?.char ? { ok: true, id: 'character:protagonist', legacyId: id } : { ok: false, reason: 'protagonist_missing', input: id };
  }
  const playerProfiles = S?.party?.playerControlled || [];
  const partyCompanions = S?.party?.companions || [];
  for (const profile of [...playerProfiles, ...partyCompanions]) {
    if (String(profile?.id || '') === id) return { ok: true, id };
    if (String(profile?.entityId || '') === id && profile?.id) return { ok: true, id: String(profile.id) };
  }
  if (S?.npcRecords?.[id] || S?.rel?.[id]) return { ok: true, id };
  if (id === 'character:player-2' && playerProfiles.some(p => p?.id === id)) return { ok: true, id };
  return { ok: false, reason: 'unknown_character_id', input: id };
}

function rgsNormalizeRelationship(raw, id, S) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const from = rgsResolveCharacterId(S, raw.fromCharacterId ?? raw.fromId);
  const to = rgsResolveCharacterId(S, raw.toCharacterId ?? raw.toId);
  if (!from.ok || !to.ok || from.id === to.id) return null;
  const type = rgsCleanText(raw.type || raw.category || 'other', 40).toLowerCase();
  if (!RGS_RELATIONSHIP_TYPES.includes(type)) return null;
  const status = rgsCleanText(raw.status || 'active', 40).toLowerCase();
  const isPartnership = ['spouse', 'romantic', 'betrothed'].includes(type) || (raw.partnership && typeof raw.partnership === 'object');
  const partnershipKind = ['spouse', 'romantic', 'betrothed'].includes(type)
    ? ({ spouse: 'marriage', romantic: 'romantic', betrothed: 'betrothal' }[type])
    : 'romantic';
  const rawPartnershipStatus = rgsCleanText(raw.partnership?.status || raw.partnershipStatus || '', 40).toLowerCase();
  const partnershipStatus = ['active', 'separated', 'former', 'annulled', 'unknown'].includes(rawPartnershipStatus)
    ? rawPartnershipStatus
    : (status === 'ended' ? 'former' : status === 'annulled' ? 'annulled' : 'active');
  const partnership = isPartnership ? {
    kind: ['romantic', 'marriage', 'betrothal'].includes(String(raw.partnership?.kind || '')) ? String(raw.partnership.kind) : partnershipKind,
    status: partnershipStatus,
    arrangement: ['exclusive', 'non_exclusive', 'open', 'unspecified'].includes(String(raw.partnership?.arrangement || '').toLowerCase()) ? String(raw.partnership.arrangement).toLowerCase() : 'unspecified',
    legalRecognition: ['recognised', 'unrecognised', 'contested', 'unknown'].includes(String(raw.partnership?.legalRecognition || raw.legalRecognition || '').toLowerCase()) ? String(raw.partnership?.legalRecognition || raw.legalRecognition).toLowerCase() : 'unknown',
    culturalRecognition: ['recognised', 'unrecognised', 'contested', 'unknown'].includes(String(raw.partnership?.culturalRecognition || '').toLowerCase()) ? String(raw.partnership.culturalRecognition).toLowerCase() : 'unknown',
    ...(rgsCleanText(raw.partnership?.separationReason, 240) ? { separationReason: rgsCleanText(raw.partnership.separationReason, 240) } : {})
  } : null;
  const record = {
    id: rgsCleanText(raw.id || id, 180) || id,
    fromCharacterId: from.id,
    toCharacterId: to.id,
    type,
    subtype: rgsCleanText(raw.subtype, 60),
    status: ['active', 'ended', 'annulled', 'unknown'].includes(status) ? status : 'active',
    ...(partnership ? { partnership } : {}),
    start: rgsCleanText(raw.start ?? raw.since, 100),
    end: rgsCleanText(raw.end, 100),
    secrecy: {
      level: ['public', 'private', 'secret', 'unknown'].includes(String(raw.secrecy?.level || '').toLowerCase())
        ? String(raw.secrecy.level).toLowerCase() : (raw.revealed === false ? 'secret' : 'public'),
      ...(rgsCleanText(raw.secrecy?.reason, 240) ? { reason: rgsCleanText(raw.secrecy.reason, 240) } : {})
    },
    publicRecognition: {
      status: ['recognised', 'unrecognised', 'contested', 'unknown'].includes(String(raw.publicRecognition?.status || '').toLowerCase())
        ? String(raw.publicRecognition.status).toLowerCase() : (raw.revealed === false ? 'unrecognised' : 'recognised'),
      ...(rgsCleanText(raw.publicRecognition?.basis, 240) ? { basis: rgsCleanText(raw.publicRecognition.basis, 240) } : {})
    },
    notes: rgsCleanText(raw.notes, 1200),
    originEventId: rgsCleanText(raw.originEventId, 180),
    createdAt: rgsCleanText(raw.createdAt, 100),
    updatedAt: rgsCleanText(raw.updatedAt ?? raw.updatedClock, 100)
  };
  return record;
}

function rgsRelationshipKey(record) {
  const ids = RGS_UNDIRECTED_TYPES.has(record.type)
    ? [record.fromCharacterId, record.toCharacterId].sort()
    : [record.fromCharacterId, record.toCharacterId];
  return `${record.type}|${ids[0]}|${ids[1]}`;
}

function rgsEnsureState(S) {
  if (!S || typeof S !== 'object') return null;
  if (!S.rgs || typeof S.rgs !== 'object' || Array.isArray(S.rgs)) S.rgs = rgsEmptyState();
  const r = S.rgs;
  const defaults = rgsEmptyState();
  r.schemaVersion = RGS_SCHEMA_VERSION;
  r.revision = Math.max(0, Math.floor(Number(r.revision) || 0));
  for (const key of ['relationshipsById', 'parentageById', 'parentageClaimsById', 'knowledgeById', 'evidenceById', 'rumoursById', 'reactionRulesById', 'reactionsById', 'socialCascadeRulesById', 'emotionalStateByCharacterId', 'emotionalEffectJournal', 'socialDynamicsById', 'socialEffectJournal', 'housesById', 'inheritanceClaimsById', 'legitimacyAssessmentsById', 'successionTitlesById', 'successionAssessmentsById', 'successionRulingsById', 'conceptionsById', 'pregnanciesById', 'birthsById', 'adoptionsById']) {
    if (!r[key] || typeof r[key] !== 'object' || Array.isArray(r[key])) r[key] = {};
  }
  if (!r.socialSimulation || typeof r.socialSimulation !== 'object') r.socialSimulation = { eventCursor: 0, lastCycleAt: '', cycles: 0 };
  r.socialSimulation.eventCursor = Math.max(0, Math.floor(Number(r.socialSimulation.eventCursor) || 0));
  r.socialSimulation.lastCycleAt = rgsCleanText(r.socialSimulation.lastCycleAt, 100);
  r.socialSimulation.cycles = Math.max(0, Math.floor(Number(r.socialSimulation.cycles) || 0));
  if (!Array.isArray(r.eventJournal)) r.eventJournal = [];
  if (!Array.isArray(r.pendingEvents)) r.pendingEvents = [];
  if (!r.projectionMetadata || typeof r.projectionMetadata !== 'object') r.projectionMetadata = { ...defaults.projectionMetadata };
  r.projectionMetadata.genealogyRevision = Math.max(0, Number(r.projectionMetadata.genealogyRevision) || 0);
  r.projectionMetadata.relationshipRevision = Math.max(0, Number(r.projectionMetadata.relationshipRevision) || 0);
  if (!r.migration || typeof r.migration !== 'object') r.migration = { ...defaults.migration };
  r.migration.version = 1;
  if (!Array.isArray(r.migration.imported)) r.migration.imported = [];
  if (!Array.isArray(r.migration.unresolved)) r.migration.unresolved = [];
  r.eventJournal = r.eventJournal.filter(e => e && typeof e === 'object' && e.id).map(e => ({
    id: rgsCleanText(e.id, 180), type: rgsCleanText(e.type, 80) || 'relationship.unknown',
    timestamp: rgsCleanText(e.timestamp, 100), actorCharacterId: rgsCleanText(e.actorCharacterId, 180),
    payload: e.payload && typeof e.payload === 'object' && !Array.isArray(e.payload) ? { ...e.payload } : {},
    visibility: ['public', 'private', 'secret'].includes(e.visibility) ? e.visibility : 'private',
    processed: e.processed === true
  }));
  r.pendingEvents = r.pendingEvents.filter(e => e && typeof e === 'object' && e.id).map(e => ({
    id: rgsCleanText(e.id, 180), type: rgsCleanText(e.type, 80), timestamp: rgsCleanText(e.timestamp, 100),
    payload: e.payload && typeof e.payload === 'object' && !Array.isArray(e.payload) ? { ...e.payload } : {},
    visibility: ['public', 'private', 'secret'].includes(e.visibility) ? e.visibility : 'private'
  }));
  const clean = {};
  for (const [id, raw] of Object.entries(r.relationshipsById)) {
    const record = rgsNormalizeRelationship(raw, id, S);
    if (record) clean[record.id] = record;
  }
  r.relationshipsById = clean;
  return r;
}

function rgsRecordUnresolved(S, source, recordId, raw, reason) {
  const r = rgsEnsureState(S);
  const key = `${source}:${recordId}`;
  if (r.migration.unresolved.some(x => x.key === key)) return;
  r.migration.unresolved.push({
    key, source, recordId: rgsCleanText(recordId, 180),
    from: rgsCleanText(raw?.fromId ?? raw?.entityId, 180),
    to: rgsCleanText(raw?.toId, 180),
    name: rgsCleanText(raw?.name, 120), reason,
    rawRecord: raw && typeof raw === 'object' ? { ...raw } : null,
    recordedAt: rgsCleanText(S?.t, 40)
  });
}

function rgsImportLegacyRelationship(S, raw, source, recordId) {
  const r = rgsEnsureState(S);
  const migrationKey = `${source}:${recordId}`;
  if (r.migration.imported.includes(migrationKey)) return false;
  const fromRaw = raw?.fromCharacterId ?? raw?.fromId;
  const toRaw = raw?.toCharacterId ?? raw?.toId;
  const from = rgsResolveCharacterId(S, fromRaw);
  const to = rgsResolveCharacterId(S, toRaw);
  if (!from.ok || !to.ok || from.id === to.id) {
    rgsRecordUnresolved(S, source, recordId, raw, !from.ok ? from.reason : !to.ok ? to.reason : 'self_relationship');
    return false;
  }
  const legacyType = rgsCleanText(raw?.type || raw?.category || 'other', 40).toLowerCase();
  if (legacyType === 'parent_child') {
    if (typeof rgsCreateParentage !== 'function') {
      rgsRecordUnresolved(S, source, recordId, raw, 'genealogy_service_unavailable');
      return false;
    }
    const parentageId = rgsCleanText(raw?.parentageId || raw?.id, 180) || `rgs_parentage_${source}_${recordId}`;
    const result = rgsCreateParentage(S, {
      id: parentageId, parentCharacterId: from.id, childCharacterId: to.id,
      type: raw?.parentageType || 'social', status: raw?.status === 'ended' ? 'ended' : 'active',
      legalRecognition: raw?.legalRecognition || 'unknown', socialRecognition: raw?.publicRecognition?.status || 'unknown',
      secrecy: raw?.secrecy || { level: raw?.revealed === false ? 'secret' : 'public' },
      legitimacy: raw?.legitimacy || 'unknown', inheritanceEligible: raw?.inheritanceEligible === true,
      certainty: raw?.certainty || 'confirmed', notes: raw?.notes || 'Migrated from a legacy parent-child relationship.'
    }, { eventId: `rgs_migrate_${source}_${recordId}`, timestamp: S?.t ?? 0 });
    if (!result.ok && !result.duplicate && result.reason !== 'duplicate_parentage') {
      rgsRecordUnresolved(S, source, recordId, raw, result.reason || 'parentage_migration_failed');
      return false;
    }
    r.migration.imported.push(migrationKey);
    r.migration.unresolved = r.migration.unresolved.filter(x => x.key !== migrationKey);
    return !result.duplicate;
  }
  const candidate = rgsNormalizeRelationship({ ...raw, id: raw?.id || `rgs_${source}_${recordId}`, fromCharacterId: from.id, toCharacterId: to.id }, raw?.id || `rgs_${source}_${recordId}`, S);
  if (!candidate) {
    rgsRecordUnresolved(S, source, recordId, raw, 'invalid_relationship_record');
    return false;
  }
  const key = rgsRelationshipKey(candidate);
  const idCollision = r.relationshipsById[candidate.id];
  if (idCollision && rgsRelationshipKey(idCollision) !== key) {
    rgsRecordUnresolved(S, source, recordId, raw, 'relationship_id_conflict');
    return false;
  }
  const duplicate = idCollision || Object.values(r.relationshipsById).find(existing => rgsRelationshipKey(existing) === key && existing.status === candidate.status);
  if (!duplicate) {
    const migrationEventId = `rgs_migrate_${source}_${recordId}`;
    candidate.originEventId = migrationEventId;
    r.relationshipsById[candidate.id] = candidate;
    if (!r.eventJournal.some(e => e.id === migrationEventId)) r.eventJournal.push({
      id: migrationEventId, type: 'relationship.migrated', timestamp: rgsCleanText(S?.t ?? 0, 100),
      payload: { relationshipId: candidate.id, source, recordId }, visibility: 'private', processed: true
    });
    r.revision += 1;
    r.projectionMetadata.relationshipRevision = r.revision;
  }
  r.migration.imported.push(migrationKey);
  r.migration.unresolved = r.migration.unresolved.filter(x => x.key !== migrationKey);
  return !duplicate;
}

function rgsImportPartyProfileRelationships(S) {
  const profiles = [
    ...(Array.isArray(S?.party?.playerControlled) ? S.party.playerControlled : []),
    ...(Array.isArray(S?.party?.companions) ? S.party.companions : [])
  ];
  let imported = 0;
  for (const profile of profiles) {
    const sourceId = rgsCleanText(profile?.id, 180);
    if (!sourceId) continue;
    const rows = Array.isArray(profile.relationships) ? profile.relationships : [];
    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      if (!row || typeof row !== 'object') continue;
      const targetId = rgsCleanText(row.targetCharacterId || row.toCharacterId, 180);
      const recordId = `${sourceId}:${rgsCleanText(row.id || `relationship_${index + 1}`, 120)}`;
      if (!targetId) {
        rgsRecordUnresolved(S, 'partyProfile.relationships', recordId, row, 'target_character_id_missing_name_not_matched');
        continue;
      }
      const typeRaw = rgsCleanText(row.type || 'other', 60).toLowerCase().replace(/[\s/-]+/g, '_');
      const typeMap = {
        friend:'friend', friendship:'friend', best_friend:'friend', spouse:'spouse', former_spouse:'spouse', betrothed:'betrothed', partner:'romantic', romantic_partner:'romantic',
        sibling:'sibling', half_sibling:'sibling', cousin:'family', aunt_uncle:'family', niece_nephew:'family', grandparent:'family', grandchild:'family',
        rival:'rival', enemy:'enemy', ally:'ally', mentor:'mentor', student:'mentor', master:'master_disciple', disciple:'master_disciple', servant:'master_servant',
        lord:'lord_vassal', vassal:'lord_vassal', guardian:'guardian_ward', ward:'guardian_ward', employer:'employer_employee', employee:'employer_employee',
        commander:'commander_subordinate', subordinate:'commander_subordinate', colleague:'colleague', business_partner:'business_partner',
        parent:'parent_child', child:'parent_child', adoptive_parent:'parent_child', adopted_child:'parent_child', foster_parent:'parent_child', foster_child:'parent_child',
        step_parent:'parent_child', step_child:'parent_child', parent_child:'parent_child', other:'other'
      };
      const type = typeMap[typeRaw] || 'other';
      const reversedRole = new Set(['child','adopted_child','foster_child','step_child','student','servant','disciple','vassal','ward','employee','subordinate','grandchild','niece_nephew']);
      const reverse = reversedRole.has(typeRaw);
      const parentageType = ({parent:'biological',child:'biological',adoptive_parent:'adoptive',adopted_child:'adoptive',foster_parent:'foster',foster_child:'foster',step_parent:'step',step_child:'step'}[typeRaw] || 'social');
      const raw = {
        id: `rgs_party_${sourceId}_${rgsCleanText(row.id || index + 1, 100)}`,
        fromCharacterId: reverse ? targetId : sourceId, toCharacterId: reverse ? sourceId : targetId, type,
        ...(type === 'parent_child' ? { parentageType } : {}),
        subtype: typeRaw,
        status: typeRaw === 'former_spouse' ? 'ended' : 'active',
        notes: [row.role, row.disposition, row.description].filter(Boolean).join(' · '),
        secrecy: { level: row.secret === true ? 'secret' : 'public' },
        publicRecognition: { status: row.recognised === false ? 'unrecognised' : 'recognised' }
      };
      if (rgsImportLegacyRelationship(S, raw, 'partyProfile.relationships', recordId)) imported++;
    }
  }
  return imported;
}

function rgsMigrateLegacyState(S) {
  const r = rgsEnsureState(S);
  if (!r) return null;
  for (const unresolved of [...r.migration.unresolved]) {
    if (unresolved.source === 'socialLinks' && unresolved.rawRecord) {
      rgsImportLegacyRelationship(S, unresolved.rawRecord, unresolved.source, unresolved.recordId);
    }
  }
  for (const link of Array.isArray(S.socialLinks) ? S.socialLinks : []) {
    if (!link || typeof link !== 'object') continue;
    rgsImportLegacyRelationship(S, link, 'socialLinks', link.id || rgsRelationshipKey({
      type: rgsCleanText(link.type || 'other', 40).toLowerCase(),
      fromCharacterId: rgsCleanText(link.fromId, 180), toCharacterId: rgsCleanText(link.toId, 180)
    }));
  }
  rgsImportPartyProfileRelationships(S);
  // Family records are migrated only when they contain an explicit, resolvable identity.
  // Names are retained in the unresolved report and are never used to guess a character.
  for (const [kind, rows] of [['spouse', S.family?.spouses], ['child', S.family?.children]]) {
    for (let i = 0; i < (Array.isArray(rows) ? rows.length : 0); i++) {
      const row = rows[i];
      if (!row || typeof row !== 'object') continue;
      const explicitId = row.characterId || row.entityId || row.id;
      if (!explicitId) {
        rgsRecordUnresolved(S, `family.${kind}`, `${kind}_${i + 1}`, row, 'name_only_identity_not_resolved');
        continue;
      }
      const resolved = rgsResolveCharacterId(S, explicitId);
      if (!resolved.ok) {
        rgsRecordUnresolved(S, `family.${kind}`, `${kind}_${i + 1}`, row, resolved.reason);
        continue;
      }
      const raw = kind === 'spouse'
        ? { id: `rgs_family_spouse_${resolved.id}`, fromId: 'player', toId: resolved.id, type: 'spouse', notes: 'Migrated from an explicitly identified legacy family record.' }
        : { id: `rgs_family_child_${resolved.id}`, fromId: 'player', toId: resolved.id, type: 'parent_child', notes: 'Migrated from an explicitly identified legacy family record.' };
      rgsImportLegacyRelationship(S, raw, `family.${kind}`, `${kind}_${i + 1}`);
    }
  }
  r.migration.completed = r.migration.unresolved.length === 0;
  r.migration.attemptedAtRevision = r.revision;
  if (r.migration.completed) r.migration.completedAtRevision = r.revision;
  return r;
}

function rgsRefreshLegacyProjection(S) {
  const r = rgsEnsureState(S);
  if (!r) return [];
  const relationshipProjection = Object.values(r.relationshipsById)
    .filter(x => x.status === 'active')
    .map(x => ({
      id: x.id,
      fromId: x.fromCharacterId === 'character:protagonist' ? 'player' : x.fromCharacterId,
      toId: x.toCharacterId === 'character:protagonist' ? 'player' : x.toCharacterId,
      type: x.type, notes: x.notes, since: x.start, updatedClock: x.updatedAt,
      revealed: x.secrecy?.level !== 'secret'
    }));
  const parentageProjection = Object.values(r.parentageById || {})
    .filter(x => x.status === 'active')
    .map(x => ({ id: x.id, fromId: x.parentCharacterId === 'character:protagonist' ? 'player' : x.parentCharacterId, toId: x.childCharacterId === 'character:protagonist' ? 'player' : x.childCharacterId, type: 'parent_child', notes: x.notes || '', since: x.createdAt || '', revealed: x.secrecy?.level !== 'secret' }));
  S.socialLinks = [...relationshipProjection, ...parentageProjection];
  return S.socialLinks;
}

function rgsNormalizeState(S, options = {}) {
  const r = rgsEnsureState(S);
  if (!r) return null;
  if (typeof rgsNormalizeDomainRecords === 'function') rgsNormalizeDomainRecords(S);
  if (typeof rgsNormalizeReproductionState === 'function') rgsNormalizeReproductionState(S);
  if (options.migrateLegacy !== false) rgsMigrateLegacyState(S);
  rgsRefreshLegacyProjection(S);
  return r;
}

function rgsCreateEventId() {
  RGS_EVENT_SEQUENCE += 1;
  return `rgs_evt_${Date.now().toString(36)}_${RGS_EVENT_SEQUENCE.toString(36)}`;
}

function rgsApplyRelationshipEvent(S, event) {
  const r = rgsEnsureState(S);
  if (!r || !event || typeof event !== 'object') return { ok: false, reason: 'invalid_event' };
  const eventId = rgsCleanText(event.id, 180) || rgsCreateEventId();
  if (r.eventJournal.some(x => x.id === eventId)) return { ok: true, duplicate: true, eventId };
  const type = rgsCleanText(event.type, 60);
  const payload = event.payload && typeof event.payload === 'object' ? event.payload : {};
  const relationshipId = rgsCleanText(payload.relationshipId || payload.relationship?.id, 180);
  const now = rgsCleanText(event.timestamp ?? S.t ?? 0, 100);
  if (type === 'relationship.created') {
    const record = rgsNormalizeRelationship({ ...payload.relationship, originEventId: eventId, createdAt: now, updatedAt: now }, relationshipId, S);
    if (!record) return { ok: false, reason: 'invalid_relationship' };
    const idCollision = r.relationshipsById[record.id];
    if (idCollision) return { ok: false, reason: rgsRelationshipKey(idCollision) === rgsRelationshipKey(record) ? 'duplicate_relationship' : 'relationship_id_conflict', relationshipId: record.id };
    const duplicate = Object.values(r.relationshipsById).find(x => x.status === 'active' && rgsRelationshipKey(x) === rgsRelationshipKey(record));
    if (duplicate) return { ok: false, reason: 'duplicate_relationship', relationshipId: duplicate.id };
    r.relationshipsById[record.id] = record;
  } else if (type === 'relationship.updated') {
    const existing = r.relationshipsById[relationshipId];
    if (!existing || existing.status !== 'active') return { ok: false, reason: 'relationship_not_found' };
    const merged = rgsNormalizeRelationship({ ...existing, ...payload.changes, id: existing.id, updatedAt: now }, existing.id, S);
    if (!merged) return { ok: false, reason: 'invalid_relationship_update' };
    const duplicate = Object.values(r.relationshipsById).find(x => x.id !== relationshipId && x.status === 'active' && rgsRelationshipKey(x) === rgsRelationshipKey(merged));
    if (duplicate) return { ok: false, reason: 'duplicate_relationship', relationshipId: duplicate.id };
    r.relationshipsById[relationshipId] = merged;
  } else if (type === 'relationship.partnership_status_changed') {
    const existing = r.relationshipsById[relationshipId];
    if (!existing || !existing.partnership) return { ok: false, reason: 'partnership_not_found' };
    const nextStatus = rgsCleanText(payload.status, 40).toLowerCase();
    if (!['active', 'separated', 'former', 'annulled', 'unknown'].includes(nextStatus)) return { ok: false, reason: 'invalid_partnership_status' };
    const outerStatus = nextStatus === 'former' ? 'ended' : nextStatus === 'annulled' ? 'annulled' : 'active';
    const subtype = nextStatus === 'former'
      ? (existing.partnership.kind === 'marriage' ? 'former_spouse' : existing.partnership.kind === 'betrothal' ? 'former_betrothed' : 'former_partner')
      : (existing.subtype.startsWith('former_') ? '' : existing.subtype);
    r.relationshipsById[relationshipId] = {
      ...existing, status: outerStatus, subtype,
      partnership: { ...existing.partnership, status: nextStatus, ...(rgsCleanText(payload.reason, 240) ? { separationReason: rgsCleanText(payload.reason, 240) } : {}) },
      ...(outerStatus === 'active' && existing.end ? { end: '' } : {}),
      ...(outerStatus !== 'active' ? { end: now } : {}), updatedAt: now
    };
  } else if (type === 'relationship.ended') {
    const existing = r.relationshipsById[relationshipId];
    if (!existing || existing.status !== 'active') return { ok: false, reason: 'relationship_not_found' };
    r.relationshipsById[relationshipId] = { ...existing, status: 'ended', end: now, updatedAt: now,
      ...(existing.partnership ? { partnership: { ...existing.partnership, status: 'former' }, subtype: existing.partnership.kind === 'marriage' ? 'former_spouse' : existing.partnership.kind === 'betrothal' ? 'former_betrothal' : 'former_partner' } : {}) };
  } else return { ok: false, reason: 'unsupported_event_type' };
  r.eventJournal.push({ id: eventId, type, timestamp: now, actorCharacterId: rgsCleanText(event.actorCharacterId, 180), payload: { ...payload }, visibility: event.visibility || 'private', processed: true });
  r.revision += 1;
  r.projectionMetadata.relationshipRevision = r.revision;
  rgsRefreshLegacyProjection(S);
  return { ok: true, eventId, revision: r.revision };
}

function rgsCreateRelationship(S, input, options = {}) {
  if (String(input?.type || '').toLowerCase() === 'parent_child') {
    if (typeof rgsCreateParentage !== 'function') return { ok: false, reason: 'genealogy_service_unavailable' };
    return rgsCreateParentage(S, {
      id: rgsCleanText(input?.id, 180) || `rgs_parentage_${rgsCreateEventId()}`,
      parentCharacterId: input?.fromCharacterId ?? input?.fromId, childCharacterId: input?.toCharacterId ?? input?.toId,
      type: input?.parentageType || 'social', notes: input?.notes || '', status: input?.status || 'active',
      legalRecognition: input?.legalRecognition || 'unknown', socialRecognition: input?.publicRecognition?.status || 'unknown',
      secrecy: input?.secrecy || { level: input?.revealed === false ? 'secret' : 'public' },
      legitimacy: input?.legitimacy || 'unknown', inheritanceEligible: input?.inheritanceEligible === true, certainty: input?.certainty || 'confirmed'
    }, options);
  }
  const id = rgsCleanText(input?.id, 180) || `rgs_rel_${rgsCreateEventId()}`;
  const result = rgsApplyRelationshipEvent(S, {
    id: options.eventId || rgsCreateEventId(), type: 'relationship.created', timestamp: options.timestamp ?? S?.t ?? 0,
    actorCharacterId: options.actorCharacterId || 'character:protagonist',
    payload: { relationshipId: id, relationship: { ...input, id } }
  });
  return result.ok ? { ...result, relationship: S.rgs.relationshipsById[id] || S.rgs.relationshipsById[result.relationshipId] } : result;
}

function rgsCreatePartnership(S, input = {}, options = {}) {
  const kind = String(input.kind || input.partnership?.kind || 'romantic').toLowerCase();
  const type = ({ marriage: 'spouse', romantic: 'romantic', betrothal: 'betrothed' })[kind];
  if (!type) return { ok: false, reason: 'invalid_partnership_kind' };
  const assessment = rgsAssessPartnership({ kind, relationshipType: kind }, input.policy || {});
  const partnership = {
    kind, status: input.status || 'active',
    arrangement: input.arrangement || 'unspecified',
    legalRecognition: input.legalRecognition || assessment.recognitionStatus,
    culturalRecognition: input.culturalRecognition || 'unknown'
  };
  return rgsCreateRelationship(S, {
    ...input, type, partnership,
    publicRecognition: input.publicRecognition || { status: assessment.recognitionStatus, basis: assessment.policyId ? `policy:${assessment.policyId}` : '' }
  }, options);
}

function rgsChangePartnershipStatus(S, relationshipId, status, options = {}) {
  const eventId = options.eventId || rgsCreateEventId();
  return rgsApplyRelationshipEvent(S, {
    id: eventId, type: 'relationship.partnership_status_changed', timestamp: options.timestamp ?? S?.t ?? 0,
    actorCharacterId: options.actorCharacterId || 'character:protagonist', visibility: options.visibility || 'private',
    payload: { relationshipId, status, reason: options.reason || '' }
  });
}

function rgsUpdateRelationship(S, id, changes, options = {}) {
  return rgsApplyRelationshipEvent(S, {
    id: options.eventId || rgsCreateEventId(), type: 'relationship.updated', timestamp: options.timestamp ?? S?.t ?? 0,
    actorCharacterId: options.actorCharacterId || 'character:protagonist', payload: { relationshipId: id, changes }
  });
}

function rgsEndRelationship(S, id, options = {}) {
  return rgsApplyRelationshipEvent(S, {
    id: options.eventId || rgsCreateEventId(), type: 'relationship.ended', timestamp: options.timestamp ?? S?.t ?? 0,
    actorCharacterId: options.actorCharacterId || 'character:protagonist', payload: { relationshipId: id }
  });
}
