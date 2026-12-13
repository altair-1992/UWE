// J1: canonical campaign-state ownership and validation contract.
// This metadata describes the existing root S; it does not create a second state root.
const UWE_CAMPAIGN_STATE_OWNERSHIP = Object.freeze([
  {path:'campaignStateVersion',owner:'campaign-state-contract',authority:'canonical',purpose:'Version of the normalized in-memory campaign aggregate.'},
  {path:'t',owner:'world-clock',authority:'canonical',purpose:'Monotonic elapsed in-world minutes.'},
  {path:'n',owner:'turn-runtime',authority:'canonical',purpose:'Turn/action sequence counter; not a world-time clock.'},
  {path:'worldConfig',owner:'world-composition',authority:'canonical',purpose:'Selected world rules, calendar, progression and enabled mechanics.'},
  {path:'worldComposition',owner:'campaign-composition',authority:'canonical_snapshot',purpose:'Campaign-specific composition and narrative selection snapshot.'},
  {path:'char',owner:'character-system',authority:'canonical',purpose:'Protagonist identity, attributes, progression and personal state.'},
  {path:'party',owner:'party-system',authority:'canonical',purpose:'Player-controlled characters and companions with stable IDs.'},
  {path:'rgs',owner:'relationship-system',authority:'canonical',purpose:'Canonical relationship graph, parentage, knowledge, evidence, reactions, succession and RGS event journal.'},
  {path:'npcRecords',owner:'npc-dossier-system',authority:'canonical',purpose:'Stable NPC dossier/profile records referenced by RGS and simulation.'},
  {path:'rel',owner:'npc-dossier-compatibility',authority:'compatibility',purpose:'Legacy NPC directory retained for existing UI and simulation adapters.'},
  {path:'socialLinks',owner:'relationship-system',authority:'compatibility_projection',purpose:'Legacy social-link projection; RGS S.rgs records are authoritative.'},
  {path:'family.houseName/houseRank/housePrestige',owner:'family-system',authority:'canonical',purpose:'House identity and prestige metadata.'},
  {path:'family.spouses/family.children',owner:'relationship-system',authority:'compatibility_projection',purpose:'Legacy family rows; canonical person-to-person links and parentage live in S.rgs.'},
  {path:'worldSim',owner:'world-simulation',authority:'canonical',purpose:'Bounded off-screen simulation state, activity, factions, settlements, diplomacy and world chronicle.'},
  {path:'campaignEvents',owner:'campaign-event-engine',authority:'canonical',purpose:'Cross-domain validated event queue and applied/rejected campaign event journal.'},
  {path:'entityWriteOutbox',owner:'entity-persistence',authority:'canonical',purpose:'Durable pending entity-store writes; entries remain pending until an idempotent entity-store commit is confirmed.'},
  {path:'inventory',owner:'inventory-system',authority:'canonical',purpose:'Items, techniques and equipment ownership.'},
  {path:'economy',owner:'economy-system',authority:'canonical',purpose:'Assets, market state and resource/economic records.'},
  {path:'atlas',owner:'location-system',authority:'canonical',purpose:'Stable places, routes and current-place references.'},
  {path:'worldPremise/worldRules',owner:'campaign-context',authority:'canonical',purpose:'Campaign premise and canonical world-rule text.'},
  {path:'lorebook',owner:'campaign-lore',authority:'canonical',purpose:'Campaign-owned lore entries with stable IDs and sources.'},
  {path:'recaps/extraMemory',owner:'narrative-memory',authority:'derived_supporting_state',purpose:'Narrative summaries and prompt support; not canonical simulation facts.'}
]);
const UWE_CAMPAIGN_STATE_PROJECTIONS = Object.freeze([
  {path:'worldSim.lastSimulatedMinute',source:'t',kind:'monotonic_processing_cursor',rule:'May lag S.t; must never be treated as a second clock or move backwards.'},
  {path:'worldSim.events',source:'worldSim.history',kind:'bounded_activity_feed',rule:'Short-lived display feed; durable confirmed world events are retained in worldSim.history.'},
  {path:'socialLinks',source:'rgs.relationshipsById',kind:'legacy_relationship_projection',rule:'Must not create a competing relationship identity or edge authority.'},
  {path:'family.spouses/family.children',source:'rgs.relationshipsById + rgs.parentageById',kind:'legacy_family_projection',rule:'Names alone do not establish canonical identity or parentage.'},
  {path:'recaps/extraMemory',source:'turns + chronicle + campaign events',kind:'narrative_projection',rule:'May summarize facts but cannot override canonical state or reveal hidden knowledge.'}
]);

function getUweCampaignStateOwnership(path) {
  const key=String(path||'').trim();
  return UWE_CAMPAIGN_STATE_OWNERSHIP.find(entry=>entry.path===key)||null;
}

function validateUweCampaignStateContract(state) {
  const issues=[];
  const add=(level,code,path,message)=>issues.push({level,code,path,message});
  if(!state||typeof state!=='object'||Array.isArray(state)){
    add('error','campaign_state.invalid_root','S','Campaign state must be an object.');
    return {valid:false,schemaVersion:UWE_CAMPAIGN_STATE_SCHEMA_VERSION,canonicalRoot:'S',issues};
  }
  const version=Number(state.campaignStateVersion);
  if(!Number.isInteger(version)||version!==UWE_CAMPAIGN_STATE_SCHEMA_VERSION)
    add('error','campaign_state.version','campaignStateVersion',`Expected campaign state version ${UWE_CAMPAIGN_STATE_SCHEMA_VERSION}; received ${String(state.campaignStateVersion)}.`);
  const minute=Number(state.t);
  if(!Number.isFinite(minute)||minute<0)
    add('error','campaign_state.clock','t','The canonical campaign clock S.t must be a finite non-negative minute count.');
  if(!state.worldConfig||typeof state.worldConfig!=='object'||Array.isArray(state.worldConfig))
    add('error','campaign_state.world_config','worldConfig','The campaign requires one canonical world configuration.');
  else if(!state.worldConfig.calendar||typeof state.worldConfig.calendar!=='object')
    add('warning','campaign_state.calendar_fallback','worldConfig.calendar','Calendar fields are missing; the runtime may fall back to default calendar values.');
  const hasCampaignActivity=Number(state.n)>0||Number(state.worldSim?.totalTicks)>0||(Array.isArray(state.turns)&&state.turns.length>0)||state.campaignStarted===true;
  if(state.char===undefined&&!hasCampaignActivity)
    add('warning','campaign_state.pre_campaign','char','No protagonist is required until a campaign has been launched.');
  else if(!state.char||typeof state.char!=='object'||Array.isArray(state.char))
    add('error','campaign_state.protagonist','char','A launched campaign requires a canonical protagonist record.');
  if(!state.worldSim||typeof state.worldSim!=='object'||Array.isArray(state.worldSim))
    add('warning','campaign_state.world_sim_missing','worldSim','World simulation state is absent and will be initialized by the simulation normalizer.');
  else {
    const cursor=Number(state.worldSim.lastSimulatedMinute);
    if(!Number.isFinite(cursor)||cursor<0)
      add('error','campaign_state.simulation_cursor','worldSim.lastSimulatedMinute','The world simulation cursor must be a finite non-negative minute count.');
    else if(Number.isFinite(minute)&&cursor>minute)
      add('warning','campaign_state.simulation_cursor_ahead','worldSim.lastSimulatedMinute','The simulation cursor is ahead of the canonical campaign clock and should be reconciled during migration.');
  }
  if(!state.rgs||typeof state.rgs!=='object'||Array.isArray(state.rgs))
    add('warning','campaign_state.rgs_missing','rgs','The canonical RGS graph is not initialized; relationship writes must initialize it before use.');
  if(state.campaignEvents!==undefined){
    const events=state.campaignEvents;
    if(!events||typeof events!=='object'||Array.isArray(events))
      add('error','campaign_state.events_shape','campaignEvents','Campaign event state must be an object.');
    else {
      if(Number(events.schemaVersion)!==1)add('error','campaign_state.events_version','campaignEvents.schemaVersion','Campaign event schema version must be 1.');
      if(!Number.isInteger(Number(events.revision))||Number(events.revision)<0)add('error','campaign_state.events_revision','campaignEvents.revision','Campaign event revision must be a non-negative integer.');
      if(!Array.isArray(events.pending)||!Array.isArray(events.history))add('error','campaign_state.events_collections','campaignEvents','Campaign event pending and history collections must be arrays.');
      else {
        const ids=new Set();
        for(const [collection,rows] of [['pending',events.pending],['history',events.history]])for(const event of rows){
          if(!event||typeof event!=='object'||Array.isArray(event)||!String(event.id||'').trim()||!String(event.type||'').trim()||!Number.isFinite(Number(event.minute))||Number(event.minute)<0)
            add('error','campaign_state.event_record',`campaignEvents.${collection}`,'Campaign event records require stable IDs, types and non-negative minute timestamps.');
          else if(ids.has(String(event.id)))add('error','campaign_state.event_duplicate',`campaignEvents.${collection}`,'Campaign event IDs must be unique across pending and history.');
          else ids.add(String(event.id));
          if(collection==='pending'&&event?.status!=='pending')add('error','campaign_state.event_status',`campaignEvents.${collection}`,'Pending events must have pending status.');
          if(collection==='history'&&!['applied','rejected'].includes(event?.status))add('error','campaign_state.event_status',`campaignEvents.${collection}`,'History events must have applied or rejected status.');
        }
      }
    }
  }
  if(!state.party||typeof state.party!=='object'||Array.isArray(state.party))
    add('warning','campaign_state.party_missing','party','Party state is absent; legacy or pre-party saves may require normalization.');
  if(state.socialLinks!==undefined&&state.rgs===undefined)
    add('warning','campaign_state.legacy_relationship_only','socialLinks','Legacy social links exist without the canonical RGS graph; do not treat them as authoritative until migrated.');
  if(state.entityWriteOutbox!==undefined){
    if(!Array.isArray(state.entityWriteOutbox))add('error','campaign_state.entity_outbox_shape','entityWriteOutbox','Entity write outbox must be an array.');
    else {
      const ids=new Set();
      for(const item of state.entityWriteOutbox){
        const id=String(item?.id||'').trim(),type=String(item?.type||'').trim(),name=String(item?.name||'').trim(),eventId=String(item?.eventId||'').trim();
        if(!item||typeof item!=='object'||Array.isArray(item)||!id||id.length>512||!type||type.length>80||!name||name.length>240||!eventId||eventId.length>512)
          add('error','campaign_state.entity_outbox_record','entityWriteOutbox','Outbox entries require stable IDs, entity types, names and originating event IDs.');
        else if(ids.has(id))add('error','campaign_state.entity_outbox_duplicate','entityWriteOutbox','Outbox entity IDs must be unique until their pending writes are acknowledged.');
        else ids.add(id);
      }
    }
  }
  return {valid:!issues.some(issue=>issue.level==='error'),schemaVersion:UWE_CAMPAIGN_STATE_SCHEMA_VERSION,canonicalRoot:'S',issues};
}
