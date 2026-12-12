// RGS R7.1 — unified, read-only character relationship dossier.
// This view is a projection over canonical character profiles and S.rgs; it owns no records.
function rgsDossierCharacterName(S, id) {
  if (!id) return 'Unknown character';
  if (id === 'character:protagonist') return S?.char?.name || S?.char?.characterProfile?.identity?.name || 'Protagonist';
  const party = [...(S?.party?.playerControlled || []), ...(S?.party?.companions || [])];
  const profile = party.find(item => item?.id === id || item?.entityId === id);
  if (profile) return profile.identity?.name || profile.name || id;
  const npc = S?.npcRecords?.[id];
  if (npc) return npc.name || id;
  return S?.rel?.[id]?.name || id;
}
function rgsDossierText(value, fallback = 'Not recorded') {
  if (value === null || value === undefined || value === '') return fallback;
  if (Array.isArray(value)) return value.map(item => typeof item === 'string' ? item : item?.name || item?.id || '').filter(Boolean).join(', ') || fallback;
  if (typeof value === 'object') return Object.entries(value).map(([key, val]) => `${key}: ${rgsDossierText(val)}`).join(' · ') || fallback;
  return String(value);
}
Object.assign(app, {
  openCharacterRelationshipDossier(characterId) {
    const S = this.state;
    if (typeof rgsEnsureState !== 'function') { notify('Relationship system is unavailable.', 'error'); return; }
    const resolved = rgsResolveCharacterId(S, characterId);
    if (!resolved.ok) { notify('Character could not be resolved by stable ID.', 'error'); return; }
    const id = resolved.id, rgs = rgsEnsureState(S);
    const party = [...(S.party?.playerControlled || []), ...(S.party?.companions || [])];
    const member = party.find(item => item?.id === id);
    const npc = S.npcRecords?.[id] || {};
    const profile = member ? normalizeUweCharacter(member, { id, entityId: member.entityId || id, control: member.control || 'ai' }) : npc.characterProfile || null;
    const identity = profile?.identity || {};
    const name = identity.name || npc.name || rgsDossierCharacterName(S, id);
    const knowledge = rgsGetKnowledge(S, id) || [];
    const knownFactIds = new Set(knowledge.filter(item => ['known','believed','suspected'].includes(item.state)).map(item => String(item.factId)));
    const knowsFact = factId => !!factId && knownFactIds.has(String(factId));
    const direct = rgsListRelationships(S, { characterId: id, status: 'all', includeSecret: true })
      .filter(edge => edge.secrecy?.level !== 'secret' || knowsFact(edge.factId) || knowsFact(`relationship:${edge.id}`) || knowsFact(edge.id));
    const parentage = Object.values(rgs.parentageById || {}).filter(edge =>
      (edge.parentCharacterId === id || edge.childCharacterId === id) &&
      (edge.secrecy?.level !== 'secret' || knowsFact(edge.factId) || knowsFact(`parentage:${edge.id}`) || knowsFact(edge.id)));
    const kinship = rgsGetKinshipNetwork(S, id, { limit: 500, maxDepth: 32, includeSecret: false });
    const rumours = Object.values(rgs.rumoursById || {}).filter(item => item.characterId === id || item.subjectCharacterId === id || item.aboutCharacterId === id || item.ownerCharacterId === id);
    const evidence = Object.values(rgs.evidenceById || {}).filter(item => item.characterId === id || item.subjectCharacterId === id || item.ownerCharacterId === id || String(item.factId || '').includes(id));
    const allEvents = (rgs.eventJournal || []).filter(event => event.actorCharacterId === id || Object.values(event.payload || {}).some(value => value === id));
    const eventVisible = event => {
      if (!event) return false;
      if (event.visibility === 'public') return true;
      const payload = event.payload || {};
      const involved = event.actorCharacterId === id ||
        ['characterId','subjectCharacterId','ownerCharacterId','fromCharacterId','toCharacterId','parentCharacterId','childCharacterId'].some(key => payload[key] === id) ||
        ['characterIds','participantCharacterIds','witnessedCharacterIds','recipientCharacterIds'].some(key => Array.isArray(payload[key]) && payload[key].includes(id));
      if (event.visibility === 'private' && involved) return true;
      const factId = payload.factId || payload.relationshipFactId || payload.parentageFactId ||
        (payload.relationshipId ? `relationship:${payload.relationshipId}` : '') ||
        (payload.parentageId ? `parentage:${payload.parentageId}` : '');
      return knowsFact(factId) || knowsFact(event.id) || knowsFact(`event:${event.id}`);
    };
    const sourceVisible = sourceEventId => {
      const source = (rgs.eventJournal || []).find(event => event.id === sourceEventId);
      if (source) return eventVisible(source);
      if (String(sourceEventId || '').startsWith('reaction:')) {
        const reaction = rgs.reactionsById?.[String(sourceEventId).slice('reaction:'.length)];
        const reactionEvent = reaction && (rgs.eventJournal || []).find(event => event.id === reaction.sourceEventId);
        return !!reaction && !!reactionEvent && eventVisible(reactionEvent);
      }
      return false;
    };
    const events = allEvents.filter(eventVisible);
    // Rebuild character-facing aggregates from provenance-checked journal entries.
    // The stored aggregate maps are administrative/world state and may include effects
    // from private or secret events the focused character has not learned about.
    const emotionalHistory = Object.values(rgs.emotionalEffectJournal || {}).filter(item => item.characterId === id && sourceVisible(item.sourceEventId))
      .sort((a,b) => String(a.timestamp || '').localeCompare(String(b.timestamp || '')));
    const emotional = emotionalHistory.length ? { characterId:id, stress:0, anger:0, fear:0, grief:0, joy:0, hope:0, updatedAt:'' } : null;
    if (emotional) for (const item of emotionalHistory) {
      for (const [key, delta] of Object.entries(item.effects || {})) if (['stress','anger','fear','grief','joy','hope'].includes(key)) emotional[key] = Math.max(0,Math.min(100,emotional[key] + (Number(delta) || 0)));
      emotional.updatedAt = String(item.timestamp || emotional.updatedAt);
    }
    const socialHistory = Object.values(rgs.socialEffectJournal || {}).filter(item => (item.fromCharacterId === id || item.toCharacterId === id) && sourceVisible(item.sourceEventId))
      .sort((a,b) => String(a.timestamp || '').localeCompare(String(b.timestamp || '')));
    const dynamicsByPair = new Map();
    for (const item of socialHistory) {
      const pairId = `${item.fromCharacterId}|${item.toCharacterId}`;
      const current = dynamicsByPair.get(pairId) || { id:pairId, fromCharacterId:item.fromCharacterId, toCharacterId:item.toCharacterId, affectionDelta:0, trustDelta:0, respectDelta:0, resentmentDelta:0, fearDelta:0, updatedAt:'' };
      for (const [key, delta] of Object.entries(item.effects || {})) if (['affectionDelta','trustDelta','respectDelta','resentmentDelta','fearDelta'].includes(key)) current[key] = Math.max(-100,Math.min(100,current[key] + (Number(delta) || 0)));
      current.updatedAt = String(item.timestamp || current.updatedAt);
      dynamicsByPair.set(pairId,current);
    }
    const dynamics = [...dynamicsByPair.values()];
    const reactions = Object.values(rgs.reactionsById || {}).filter(item => item.characterId === id && sourceVisible(item.sourceEventId))
      .sort((a,b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
    const sections = [
      ['Identity & roles', [
        ['Name', name], ['Age', identity.age ?? npc.age], ['Gender', identity.gender || npc.gender],
        ['Species / lineage', [identity.species || npc.species, identity.lineage].filter(Boolean).join(' · ')],
        ['Archetypes', profile?.archetypes], ['Professions', profile?.professions],
        ['Social standing', profile?.socialProfile?.standing], ['Social title', profile?.socialProfile?.title],
        ['Affiliations', profile?.affiliations], ['Party / narrative roles', [profile?.partyRoles, profile?.narrativeRoles].flat()]
      ]],
      ['Direct relationships & history', direct.map(edge => [`${rgsDossierCharacterName(S, edge.fromCharacterId === id ? edge.toCharacterId : edge.fromCharacterId)} · ${edge.type}`, [
        `Direction: ${edge.fromCharacterId === id ? 'Character → other' : 'Other → character'}`,
        `Status: ${edge.status}`, edge.subtype ? `Subtype: ${edge.subtype}` : '',
        edge.partnership ? `Partnership: ${edge.partnership.kind} / ${edge.partnership.status}` : '',
        `Recognition: ${edge.publicRecognition?.status || 'unknown'}`,
        `Visibility: ${edge.secrecy?.level || 'unknown'}`, edge.start ? `Since: ${edge.start}` : '',
        edge.end ? `Ended: ${edge.end}` : '', edge.notes || ''
      ].filter(Boolean).join(' · ')])],
      ['Parentage facts', parentage.map(edge => [`${edge.type} · ${edge.parentCharacterId === id ? 'Parent of' : 'Child of'} ${rgsDossierCharacterName(S, edge.parentCharacterId === id ? edge.childCharacterId : edge.parentCharacterId)}`, [
        `Status: ${edge.status}`, `Certainty: ${edge.certainty}`, `Legal recognition: ${edge.legalRecognition}`,
        `Legitimacy: ${edge.legitimacy}`, `Inheritance eligible: ${edge.inheritanceEligible ? 'Yes' : 'No'}`,
        `Visibility: ${edge.secrecy?.level || 'unknown'}`, edge.notes || ''
      ].filter(Boolean).join(' · ')])],
      ['Derived kinship', (kinship.members || []).map(item => [rgsDossierCharacterName(S, item.characterId), item.relations.map(relation => relation.label).join(', ')])],
      ['Character knowledge', knowledge.map(item => [item.factId, `${item.state} · confidence ${item.confidence}% · source: ${item.source || 'not recorded'}`])],
      ['Rumours (separate from established facts)', rumours.map(item => [item.id || 'Rumour', rgsDossierText(item.text || item.content || item.claim || item.summary || item, 'No description')])],
      ['Evidence & provenance (not automatic truth)', evidence.map(item => [item.id || 'Evidence', [item.factId, item.type, item.source, item.custody?.holderCharacterId ? `Custody: ${item.custody.holderCharacterId}` : '', item.description || item.summary].filter(Boolean).join(' · ') || rgsDossierText(item)])],
      ['Emotional state (not partnership status)', emotional ? Object.entries(emotional).map(([key, value]) => [key, rgsDossierText(value)]) : []],
      ['Emotional history', emotionalHistory.slice(-100).reverse().map(item => [item.timestamp || 'Undated', `Source: ${item.sourceEventId} · ${rgsDossierText(item.effects)}`])],
      ['Social dynamics', dynamics.map(item => [`${rgsDossierCharacterName(S, item.fromCharacterId)} → ${rgsDossierCharacterName(S, item.toCharacterId)}`, rgsDossierText(item)])],
      ['Trust, affection & respect history', socialHistory.slice(-150).reverse().map(item => [`${item.timestamp || 'Undated'} · ${rgsDossierCharacterName(S, item.fromCharacterId)} → ${rgsDossierCharacterName(S, item.toCharacterId)}`, `Source: ${item.sourceEventId} · ${rgsDossierText(item.effects)}`])],
      ['NPC reaction history', reactions.slice(-100).reverse().map(item => [item.reactionType || item.id, `${item.status} · ${item.createdAt || 'Undated'} · ${item.outcome || item.intent?.summary || 'No outcome recorded'} · Source event: ${item.sourceEventId}`])],
      ['Recorded event history', events.slice(-100).reverse().map(event => [`${event.type} · ${event.id}`, `${event.timestamp || 'Undated'} · ${rgsDossierText(event.payload)}`])]
    ];
    const overlay = document.createElement('div');
    overlay.setAttribute('role', 'presentation');
    Object.assign(overlay.style, { position:'fixed', inset:'0', zIndex:'10000', background:'rgba(0,0,0,.72)', display:'flex', alignItems:'center', justifyContent:'center', padding:'12px' });
    const panel = document.createElement('section');
    panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('aria-label', `${name} relationship dossier`);
    Object.assign(panel.style, { width:'min(900px,100%)', maxHeight:'min(88vh,900px)', overflow:'auto', background:'var(--panel, #17212d)', color:'var(--text, #eef3f8)', border:'1px solid var(--line, #526273)', borderRadius:'14px', padding:'16px', boxShadow:'0 18px 60px rgba(0,0,0,.5)' });
    const heading = document.createElement('div');
    Object.assign(heading.style,{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'12px',position:'sticky',top:'-16px',background:'var(--panel, #17212d)',padding:'4px 0 12px',zIndex:'1'});
    const title = document.createElement('div'); const h = document.createElement('h2'); h.textContent = name; h.style.margin='0';
    const sub = document.createElement('div'); sub.textContent = `Unified relationship dossier · ${id}`; sub.style.cssText='font-size:12px;opacity:.72;margin-top:4px'; title.append(h,sub);
    const actions = document.createElement('div'); actions.style.cssText='display:flex;gap:6px;flex-wrap:wrap'; const knowledgeManage = document.createElement('button'); knowledgeManage.type='button'; knowledgeManage.className='btn'; knowledgeManage.textContent='Knowledge & Evidence'; knowledgeManage.addEventListener('click',()=>{overlay.remove(); this.openRgsKnowledgeEvidenceManager(id);}); const manage = document.createElement('button'); manage.type='button'; manage.className='btn'; manage.textContent='Manage Relationships'; manage.addEventListener('click',()=>{overlay.remove(); this.openRgsRelationshipManager(id);}); const family = document.createElement('button'); family.type='button'; family.className='btn'; family.textContent='Family Tree'; family.addEventListener('click',()=>{overlay.remove(); this.openRgsFamilyTree(id);}); const audit = document.createElement('button'); audit.type='button'; audit.className='btn'; audit.textContent='RGS Integrity Audit'; audit.addEventListener('click',()=>{overlay.remove(); this.openRgsIntegrityAudit(id);}); const dynasty = document.createElement('button'); dynasty.type='button'; dynasty.className='btn'; dynasty.textContent='Houses & Dynasty'; dynasty.addEventListener('click',()=>{overlay.remove(); this.openRgsDynastyOverview();}); const close = document.createElement('button'); close.type='button'; close.className='btn'; close.textContent='Close'; close.addEventListener('click',()=>overlay.remove()); actions.append(manage,knowledgeManage,family,dynasty,audit,close); heading.append(title,actions); panel.append(heading);
    // Interactive relationship-status projection inside the character profile.
    const relationshipPanel = document.createElement('section');
    relationshipPanel.style.cssText='border:1px solid var(--line,#526273);border-radius:10px;padding:12px;margin:4px 0 12px;background:rgba(127,145,165,.06)';
    const relationshipHeading=document.createElement('h3');relationshipHeading.textContent='Relationship status';relationshipHeading.style.margin='0 0 9px';relationshipPanel.append(relationshipHeading);
    const roster=new Map();
    for(const item of party){const personId=item?.id||item?.entityId;if(personId)roster.set(personId,item.identity?.name||item.name||personId);}
    roster.set(id,name);
    const makeSelect=(labelText,options)=>{
      const wrap=document.createElement('label');wrap.style.cssText='display:grid;gap:4px;font-size:12px;min-width:140px;flex:1';
      const caption=document.createElement('span');caption.textContent=labelText;
      const control=document.createElement('select');control.className='input';control.style.cssText='width:100%;padding:8px;box-sizing:border-box';
      for(const [value,label] of options){const option=document.createElement('option');option.value=value;option.textContent=label;control.append(option);}
      wrap.append(caption,control);control.labelElement=wrap;return control;
    };
    const controls=document.createElement('div');controls.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:end';
    for(const edge of direct){const other=edge.fromCharacterId===id?edge.toCharacterId:edge.fromCharacterId;if(!roster.has(other))roster.set(other,rgsDossierCharacterName(S,other));}
    const targetFilter=makeSelect('Related character',[['','All characters'],...[...roster].filter(([personId])=>personId!==id).sort((a,b)=>a[1].localeCompare(b[1])).map(([personId,label])=>[personId,label])]);
    const relationshipTypes=typeof RGS_RELATIONSHIP_TYPES!=='undefined'?RGS_RELATIONSHIP_TYPES:['spouse','sibling','family','friend','ally','mentor','master_servant','master_disciple','lord_vassal','guardian_ward','employer_employee','commander_subordinate','romantic','business_partner','betrothed','rival','enemy','colleague','other'];
    const natureFilter=makeSelect('Nature of relationship',[['','All relationship types'],...relationshipTypes.filter(type=>type!=='parent_child').map(type=>[type,type.replaceAll('_',' ')])]);
    const statusFilter=makeSelect('Relationship status',[['','All statuses'],['active','Active'],['ended','Ended'],['annulled','Annulled'],['unknown','Unknown']]);
    const manageSelected=document.createElement('button');manageSelected.type='button';manageSelected.className='btn';manageSelected.textContent='Manage relationships';manageSelected.addEventListener('click',()=>{this.openRgsRelationshipManager(id,{targetCharacterId:targetFilter.value,relationshipType:natureFilter.value});});
    controls.append(targetFilter.labelElement,natureFilter.labelElement,statusFilter.labelElement,manageSelected);relationshipPanel.append(controls);
    const relationshipResults=document.createElement('div');relationshipResults.style.cssText='margin-top:10px';
    const renderRelationshipResults=()=>{
      relationshipResults.textContent='';
      const rows=direct.filter(edge=>(!targetFilter.value || (edge.fromCharacterId===id?edge.toCharacterId:edge.fromCharacterId)===targetFilter.value) && (!natureFilter.value || edge.type===natureFilter.value) && (!statusFilter.value || edge.status===statusFilter.value));
      const count=document.createElement('div');count.textContent=`${rows.length} matching relationship record${rows.length===1?'':'s'}`;count.style.cssText='font-size:12px;opacity:.7;margin-bottom:5px';relationshipResults.append(count);
      if(!rows.length){const empty=document.createElement('p');empty.textContent='No relationship records match these selections.';empty.style.cssText='font-size:13px;opacity:.7';relationshipResults.append(empty);}
      for(const edge of rows){
        const other=edge.fromCharacterId===id?edge.toCharacterId:edge.fromCharacterId;
        const row=document.createElement('div');row.style.cssText='padding:8px 0;border-top:1px solid rgba(127,145,165,.18)';
        const title=document.createElement('strong');title.textContent=`${rgsDossierCharacterName(S,other)} · ${edge.type.replaceAll('_',' ')}`;
        const detail=document.createElement('div');detail.textContent=`Status: ${edge.status} · ${edge.partnership?edge.partnership.status+' partnership · ':''}Recognition: ${edge.publicRecognition?.status||'unknown'} · Visibility: ${edge.secrecy?.level||'unknown'}`;
        detail.style.cssText='font-size:12px;opacity:.78;margin-top:3px';row.append(title,detail);relationshipResults.append(row);
      }
    };
    for(const control of [targetFilter,natureFilter,statusFilter])control.addEventListener('change',renderRelationshipResults);
    renderRelationshipResults();relationshipPanel.append(relationshipResults);panel.append(relationshipPanel);
    for (const [sectionTitle, rows] of sections) {
      const section = document.createElement('section'); section.style.cssText='border-top:1px solid var(--line, #526273);padding:12px 0';
      const sh = document.createElement('h3'); sh.textContent = `${sectionTitle} · ${rows.length}`; sh.style.margin='0 0 8px'; section.append(sh);
      if (!rows.length) { const empty=document.createElement('p'); empty.textContent='No records.'; empty.style.opacity='.65'; section.append(empty); }
      for (const row of rows) {
        const item=document.createElement('div'); item.style.cssText='padding:7px 0;border-bottom:1px solid rgba(127,145,165,.18)';
        const label=document.createElement('strong'); label.textContent=String(row[0] || 'Record');
        const detail=document.createElement('div'); detail.textContent=String(row[1] ?? ''); detail.style.cssText='font-size:13px;opacity:.82;white-space:pre-wrap;margin-top:3px';
        item.append(label,detail); section.append(item);
      }
      panel.append(section);
    }
    const footer=document.createElement('p'); footer.textContent='Read-only projection. Edit relationship, parentage, knowledge, evidence or rumour records in their existing domain editors; this dossier does not create duplicate data.'; footer.style.cssText='font-size:12px;opacity:.7;border-top:1px solid var(--line, #526273);padding-top:10px'; panel.append(footer);
    overlay.addEventListener('click',event=>{if(event.target===overlay)overlay.remove();});
    overlay.addEventListener('keydown',event=>{if(event.key==='Escape')overlay.remove();});
    overlay.append(panel); document.body.append(overlay); close.focus();
  }
});
