// RGS R7.7 — read-only canonical consistency audit. Does not migrate, repair or mutate records.
function rgsRunIntegrityAudit(S, options = {}) {
  const r = S?.rgs;
  const findings = [];
  const add = (severity, code, recordType, recordId, message) => findings.push({ severity, code, recordType, recordId: String(recordId || ''), message });
  if (!r || typeof r !== 'object') return { ok:false, summary:{errors:1,warnings:0,info:0}, findings:[{severity:'error',code:'rgs_state_missing',recordType:'state',recordId:'',message:'Campaign has no RGS state.'}], checkedAt:String(options.timestamp ?? S?.t ?? 0) };
  const stores = ['relationshipsById','parentageById','parentageClaimsById','knowledgeById','evidenceById','rumoursById','housesById','inheritanceClaimsById','successionTitlesById','successionAssessmentsById','successionRulingsById'];
  for (const key of stores) if (!r[key] || typeof r[key] !== 'object' || Array.isArray(r[key])) add('error','store_invalid',key,'',`RGS store ${key} is missing or malformed.`);
  const exists = id => !!id && !!rgsResolveCharacterId(S,id)?.ok;
  const relationships = Object.values(r.relationshipsById || {});
  const relationshipKeys = new Map();
  for (const x of relationships) {
    if (!exists(x.fromCharacterId)) add('error','relationship_from_missing','relationship',x.id,`Unknown source character: ${x.fromCharacterId || '(empty)'}.`);
    if (!exists(x.toCharacterId)) add('error','relationship_to_missing','relationship',x.id,`Unknown target character: ${x.toCharacterId || '(empty)'}.`);
    if (x.fromCharacterId === x.toCharacterId) add('error','relationship_self_link','relationship',x.id,'Relationship links a character to itself.');
    if (x.status === 'active') {
      const key = typeof rgsRelationshipKey === 'function' ? rgsRelationshipKey(x) : [x.type,x.subtype,x.fromCharacterId,x.toCharacterId].join('|');
      if (relationshipKeys.has(key)) add('warning','duplicate_active_relationship','relationship',x.id,`Duplicates active relationship ${relationshipKeys.get(key)}.`);
      else relationshipKeys.set(key,x.id);
    }
  }
  const parentage = Object.values(r.parentageById || {});
  const parentageKeys = new Map(), adjacency = new Map();
  for (const x of parentage) {
    if (!exists(x.parentCharacterId)) add('error','parentage_parent_missing','parentage',x.id,`Unknown parent character: ${x.parentCharacterId || '(empty)'}.`);
    if (!exists(x.childCharacterId)) add('error','parentage_child_missing','parentage',x.id,`Unknown child character: ${x.childCharacterId || '(empty)'}.`);
    if (x.parentCharacterId === x.childCharacterId) add('error','parentage_self_link','parentage',x.id,'Parentage links a character to themselves.');
    for (const evidenceId of x.evidenceIds || []) if (!r.evidenceById?.[evidenceId]) add('warning','parentage_evidence_missing','parentage',x.id,`Missing evidence record ${evidenceId}.`);
    if (x.status === 'active') {
      const key = [x.parentCharacterId,x.childCharacterId,x.type].join('|');
      if (parentageKeys.has(key)) add('warning','duplicate_active_parentage','parentage',x.id,`Duplicates active parentage ${parentageKeys.get(key)}.`);
      else parentageKeys.set(key,x.id);
      if (!adjacency.has(x.parentCharacterId)) adjacency.set(x.parentCharacterId,[]);
      adjacency.get(x.parentCharacterId).push(x.childCharacterId);
    }
  }
  const visiting = new Set(), visited = new Set(), reportedCycles = new Set();
  const walk = (id, trail=[]) => {
    if (visiting.has(id)) { const cycle=trail.slice(trail.indexOf(id)).concat(id).join(' → '); if(!reportedCycles.has(cycle)){reportedCycles.add(cycle);add('error','parentage_cycle','parentage',id,`Active parentage cycle: ${cycle}.`);} return; }
    if (visited.has(id)) return;
    visiting.add(id); for (const child of adjacency.get(id)||[]) walk(child,[...trail,id]); visiting.delete(id); visited.add(id);
  };
  for (const id of adjacency.keys()) walk(id,[]);
  for (const x of Object.values(r.parentageClaimsById || {})) {
    if (!exists(x.childCharacterId)) add('error','claim_child_missing','parentageClaim',x.id,`Unknown claim child: ${x.childCharacterId || '(empty)'}.`);
    if (x.parentCharacterId && !exists(x.parentCharacterId)) add('error','claim_parent_missing','parentageClaim',x.id,`Unknown claimed parent: ${x.parentCharacterId}.`);
    if (x.targetParentageId && !r.parentageById?.[x.targetParentageId]) add('warning','claim_target_missing','parentageClaim',x.id,`Target parentage record ${x.targetParentageId} is missing.`);
    for (const evidenceId of x.evidenceIds || []) if (!r.evidenceById?.[evidenceId]) add('warning','claim_evidence_missing','parentageClaim',x.id,`Missing evidence record ${evidenceId}.`);
  }
  for (const x of Object.values(r.knowledgeById || {})) {
    if (!exists(x.characterId)) add('error','knowledge_character_missing','knowledge',x.id,`Unknown knowledge owner: ${x.characterId || '(empty)'}.`);
    if (!x.factId) add('warning','knowledge_fact_missing','knowledge',x.id,'Knowledge record has no fact ID.');
    for (const evidenceRef of x.evidence || []) if (String(evidenceRef).startsWith('evidence:') && !r.evidenceById?.[String(evidenceRef).slice(9)]) add('warning','knowledge_evidence_missing','knowledge',x.id,`Missing referenced evidence ${evidenceRef}.`);
  }
  for (const x of Object.values(r.evidenceById || {})) {
    if (x.sourceCharacterId && !exists(x.sourceCharacterId)) add('warning','evidence_source_missing','evidence',x.id,`Unknown evidence source ${x.sourceCharacterId}.`);
    if (x.recordedByCharacterId && !exists(x.recordedByCharacterId)) add('error','evidence_recorder_missing','evidence',x.id,`Unknown evidence recorder ${x.recordedByCharacterId}.`);
    if (x.custodianCharacterId && !exists(x.custodianCharacterId)) add('error','evidence_custodian_missing','evidence',x.id,`Unknown evidence custodian ${x.custodianCharacterId}.`);
    for (const id of x.accessCharacterIds || []) if (!exists(id)) add('warning','evidence_access_character_missing','evidence',x.id,`Unknown access character ${id}.`);
  }
  for (const x of Object.values(r.rumoursById || {})) {
    if (!x.factId || !x.claim) add('error','rumour_content_missing','rumour',x.id,'Rumour is missing its fact ID or claim text.');
    if (!exists(x.createdByCharacterId)) add('error','rumour_creator_missing','rumour',x.id,`Unknown rumour creator ${x.createdByCharacterId || '(empty)'}.`);
    for (const id of x.evidenceIds || []) if (!r.evidenceById?.[id]) add('warning','rumour_evidence_missing','rumour',x.id,`Missing evidence record ${id}.`);
    if (x.correctedByRumourId && !r.rumoursById?.[x.correctedByRumourId]) add('warning','rumour_correction_missing','rumour',x.id,`Correction rumour ${x.correctedByRumourId} is missing.`);
    for (const t of x.transmissions || []) {
      if (t.senderCharacterId && !exists(t.senderCharacterId)) add('warning','rumour_sender_missing','rumour',x.id,`Unknown transmission sender ${t.senderCharacterId}.`);
      for (const id of t.recipientCharacterIds || []) if (!exists(id)) add('warning','rumour_recipient_missing','rumour',x.id,`Unknown transmission recipient ${id}.`);
    }
  }
  for (const x of Object.values(r.inheritanceClaimsById || {})) {
    if (!exists(x.claimantCharacterId)) add('error','inheritance_claimant_missing','inheritanceClaim',x.id,`Unknown claimant ${x.claimantCharacterId || '(empty)'}.`);
    if (!exists(x.subjectCharacterId)) add('error','inheritance_subject_missing','inheritanceClaim',x.id,`Unknown inheritance subject ${x.subjectCharacterId || '(empty)'}.`);
    if (x.houseId && !r.housesById?.[x.houseId]) add('error','inheritance_house_missing','inheritanceClaim',x.id,`Unknown house ${x.houseId}.`);
    if (x.titleId && !r.successionTitlesById?.[x.titleId]) add('error','inheritance_title_missing','inheritanceClaim',x.id,`Unknown title ${x.titleId}.`);
  }
  for (const x of Object.values(r.successionTitlesById || {})) {
    if (!r.housesById?.[x.houseId]) add('error','succession_title_house_missing','successionTitle',x.id,`Unknown title house ${x.houseId}.`);
    if (x.currentHolderCharacterId && !exists(x.currentHolderCharacterId)) add('error','succession_holder_missing','successionTitle',x.id,`Unknown current title holder ${x.currentHolderCharacterId}.`);
    for (const h of x.history || []) for (const id of [h.previousHolderCharacterId,h.successorCharacterId]) if (id && !exists(id)) add('warning','succession_history_character_missing','successionTitle',x.id,`Unknown historical title holder ${id}.`);
  }
  for (const x of Object.values(r.successionAssessmentsById || {})) {
    if (!r.housesById?.[x.houseId]) add('error','succession_assessment_house_missing','successionAssessment',x.id,`Unknown assessment house ${x.houseId}.`);
    if (x.titleId && !r.successionTitlesById?.[x.titleId]) add('error','succession_assessment_title_missing','successionAssessment',x.id,`Unknown assessment title ${x.titleId}.`);
    if (!exists(x.subjectCharacterId)) add('error','succession_assessment_subject_missing','successionAssessment',x.id,`Unknown assessment subject ${x.subjectCharacterId}.`);
    for (const candidate of x.candidates || []) {
      if (!exists(candidate.claimantCharacterId)) add('error','succession_candidate_missing','successionAssessment',x.id,`Unknown succession candidate ${candidate.claimantCharacterId}.`);
      if (candidate.claimId && !r.inheritanceClaimsById?.[candidate.claimId]) add('warning','succession_candidate_claim_missing','successionAssessment',x.id,`Missing inheritance claim ${candidate.claimId}.`);
    }
  }
  for (const x of Object.values(r.successionRulingsById || {})) {
    if (!r.successionAssessmentsById?.[x.assessmentId]) add('error','succession_ruling_assessment_missing','successionRuling',x.id,`Unknown succession assessment ${x.assessmentId}.`);
    if (x.titleId && !r.successionTitlesById?.[x.titleId]) add('error','succession_ruling_title_missing','successionRuling',x.id,`Unknown succession title ${x.titleId}.`);
    if (!exists(x.subjectCharacterId)) add('error','succession_ruling_subject_missing','successionRuling',x.id,`Unknown succession subject ${x.subjectCharacterId}.`);
    if (x.successorCharacterId && !exists(x.successorCharacterId)) add('error','succession_ruling_successor_missing','successionRuling',x.id,`Unknown succession successor ${x.successorCharacterId}.`);
  }
  for (const x of Object.values(r.legitimacyAssessmentsById || {})) {
    if (x.characterId && !exists(x.characterId)) add('warning','legitimacy_character_missing','legitimacyAssessment',x.id,`Unknown legitimacy subject ${x.characterId}.`);
    if (x.houseId && !r.housesById?.[x.houseId]) add('warning','legitimacy_house_missing','legitimacyAssessment',x.id,`Unknown legitimacy house ${x.houseId}.`);
  }
  const eventIds = new Set();
  for (const event of r.eventJournal || []) {
    if (eventIds.has(event.id)) add('error','duplicate_event_id','event',event.id,'Event journal contains a duplicate event ID.');
    eventIds.add(event.id);
    if (event.actorCharacterId && !exists(event.actorCharacterId)) add('warning','event_actor_missing','event',event.id,`Unknown event actor ${event.actorCharacterId}.`);
  }
  for (const event of r.pendingEvents || []) {
    if (eventIds.has(event.id)) add('warning','pending_event_already_journaled','pendingEvent',event.id,'Pending event ID already exists in the durable journal.');
  }
  const summary = { errors:findings.filter(x=>x.severity==='error').length, warnings:findings.filter(x=>x.severity==='warning').length, info:findings.filter(x=>x.severity==='info').length, checkedRecords:relationships.length+parentage.length+Object.keys(r.parentageClaimsById||{}).length+Object.keys(r.knowledgeById||{}).length+Object.keys(r.evidenceById||{}).length+Object.keys(r.rumoursById||{}).length+(r.eventJournal||[]).length };
  return { ok:summary.errors===0, summary, findings, checkedAt:String(options.timestamp ?? S?.t ?? 0), revision:Number(r.revision)||0 };
}
