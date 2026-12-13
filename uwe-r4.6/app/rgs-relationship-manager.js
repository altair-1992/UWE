// RGS R7.5 — relationship management UI backed exclusively by canonical RGS domain operations.
function rgsManagerNode(tag, text = '') {
  const node = document.createElement(tag);
  if (text !== '') node.textContent = String(text);
  return node;
}
function rgsManagerField(labelText, control) {
  const label = rgsManagerNode('label');
  label.style.cssText = 'display:grid;gap:4px;font-size:13px;min-width:0';
  const caption = rgsManagerNode('span', labelText);
  label.append(caption, control);
  return label;
}
function rgsManagerInput(value = '', placeholder = '') {
  const input = rgsManagerNode('input');
  input.type = 'text'; input.value = String(value ?? ''); input.placeholder = placeholder;
  input.style.cssText = 'width:100%;box-sizing:border-box;padding:8px;border-radius:7px;border:1px solid var(--line,#526273);background:var(--bg,#101820);color:inherit';
  return input;
}
function rgsManagerSelect(values, selected) {
  const select = rgsManagerNode('select');
  select.style.cssText = 'width:100%;box-sizing:border-box;padding:8px;border-radius:7px;border:1px solid var(--line,#526273);background:var(--bg,#101820);color:inherit';
  for (const [value, label] of values) {
    const option = rgsManagerNode('option', label); option.value = value; select.append(option);
  }
  // Set the value only after all options are attached. Some WebViews reset a
  // select's selection while options are appended, even when option.selected
  // was assigned before insertion.
  const requested = String(selected ?? '');
  if (values.some(([value]) => String(value) === requested)) select.value = requested;
  else if (values.length) select.value = String(values[0][0]);
  return select;
}
Object.assign(app, {
  commitRgsMutation(type,payload,actorId='character:protagonist',visibility='private'){
    const S=this.state,snapshot=clone(S),minute=Math.max(0,Math.floor(Number(S.t)||0)),revision=Math.max(0,Number(S.campaignEvents?.revision)||0);
    const identity=payload.relationshipId||payload.parentageId||payload.claimId||payload.rumourId||payload.evidenceId||payload.factId||payload.id||[payload.fromCharacterId,payload.toCharacterId,payload.parentCharacterId,payload.childCharacterId].filter(Boolean).join('-')||type;
    const key=stableNameSlug(String(identity),'rgs-mutation');
    const eventId=`manual-rgs:${key}:${minute}:${revision}`;
    try{
      const queued=queueCampaignEvent(S,{id:eventId,type:'gameplay.manual_rgs_mutation',minute,actorId,participantIds:[actorId,payload.characterId,payload.fromCharacterId,payload.toCharacterId,payload.parentCharacterId,payload.childCharacterId,payload.claimantCharacterId,payload.subjectCharacterId].filter(Boolean),visibility,consequence:{type,payload,visibility}});
      if(!queued?.ok)throw new Error(queued?.reason||'event_queue_rejected');
      const applied=processCampaignEvent(S,eventId);if(!applied?.ok)throw new Error(applied?.reason||'event_processing_rejected');
      return {ok:true,eventId};
    }catch(error){this.state=snapshot;return {ok:false,reason:String(error?.message||error).slice(0,180)};}
  },
  openRgsRelationshipManager(characterId, options = {}) {
    const S = this.state;
    if (typeof rgsEnsureState !== 'function' || typeof rgsCreateRelationship !== 'function' || typeof rgsCreateParentage !== 'function') {
      notify('RGS relationship editing services are unavailable.', 'error'); return;
    }
    const resolved = rgsResolveCharacterId(S, characterId);
    if (!resolved.ok) { notify('Character could not be resolved by stable ID.', 'error'); return; }
    const focusId = resolved.id, rgs = rgsEnsureState(S);
    const people = new Map();
    for (const item of [...(S.party?.playerControlled || []), ...(S.party?.companions || [])]) {
      const id = item?.id || item?.entityId; if (id) people.set(id, item.identity?.name || item.name || id);
    }
    for (const [id, item] of Object.entries(S.npcRecords || {})) people.set(id, item?.name || item?.characterProfile?.identity?.name || id);
    if (!people.has(focusId)) people.set(focusId, rgsDossierCharacterName(S, focusId));
    const personOptions = [...people].sort((a,b) => String(a[1]).localeCompare(String(b[1]))).map(([id,name]) => [id, name]);
    const overlay = rgsManagerNode('div'); overlay.setAttribute('role','presentation');
    Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'10010',background:'rgba(0,0,0,.74)',display:'flex',alignItems:'center',justifyContent:'center',padding:'10px'});
    const panel = rgsManagerNode('section'); panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label', 'RGS relationship manager');
    Object.assign(panel.style,{width:'min(920px,100%)',maxHeight:'90vh',overflow:'auto',background:'var(--panel,#17212d)',color:'var(--text,#eef3f8)',border:'1px solid var(--line,#526273)',borderRadius:'14px',padding:'16px'});
    const header=rgsManagerNode('div'); header.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:-16px;background:var(--panel,#17212d);padding:4px 0 12px;z-index:2';
    const title=rgsManagerNode('h2',`Manage relationships · ${rgsDossierCharacterName(S,focusId)}`); title.style.margin='0';
    const close=rgsManagerNode('button','Close'); close.type='button'; close.className='btn'; close.addEventListener('click',()=>overlay.remove()); header.append(title,close); panel.append(header);
    const status=rgsManagerNode('p','Changes are written through RGS domain operations and recorded in its event journal.'); status.style.cssText='font-size:12px;opacity:.75';
    panel.append(status);
    const inputStyle='padding:8px;border-radius:7px;border:1px solid var(--line,#526273);background:var(--bg,#101820);color:inherit';
    const button=(label,fn,kind='btn')=>{const b=rgsManagerNode('button',label);b.type='button';b.className=kind;b.addEventListener('click',fn);return b;};
    const select=(vals,selected)=>rgsManagerSelect(vals,selected);
    // Keep the add-relationship selectors stable across UI rebuilds and saves.
    // The state is captured from live controls, not inferred from defaults.
    const selectedOptions = {
      fromCharacterId: options.fromCharacterId || focusId,
      targetCharacterId: options.targetCharacterId || '',
      relationshipType: options.relationshipType || 'friend'
    };
    // RGS domain events mutate the in-memory campaign. Persist each successful
    // edit before reporting success or closing the editor. Restore the complete
    // prior state if persistence fails, so the UI cannot claim an unsaved edit.
    const commitMutation=async(mutationType,payload,successMessage,failureLabel)=>{
      const snapshot=clone(S);
      try{
        const result=this.commitRgsMutation(mutationType,payload,focusId,payload.visibility||'private');
        if(!result?.ok){
          this.state=snapshot;
          notify(`${failureLabel}: ${result?.reason||'operation_rejected'}`,'error');
          return;
        }
        await this.save();
        notify(successMessage,'success');
        selectedOptions.fromCharacterId = from.value;
        selectedOptions.targetCharacterId = to.value;
        selectedOptions.relationshipType = type.value;
        overlay.remove();
        this.openRgsRelationshipManager(focusId, selectedOptions);
      }catch(error){
        this.state=snapshot;
        notify(`${failureLabel}: ${error?.message||error}. The unsaved change was rolled back.`,'error');
      }
    };
    const section=(label)=>{const box=rgsManagerNode('section');box.style.cssText='border-top:1px solid var(--line,#526273);padding:12px 0';const h=rgsManagerNode('h3',label);h.style.margin='0 0 10px';box.append(h);panel.append(box);return box;};
    const grid=(...items)=>{const g=rgsManagerNode('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:9px;margin:8px 0';g.append(...items);return g;};
    const refresh=()=>this.openRgsRelationshipManager(focusId) && overlay.remove();
    const relationshipSection=section('Direct relationships');
    const relationships=Object.values(rgs.relationshipsById||{}).filter(x=>(x.fromCharacterId===focusId||x.toCharacterId===focusId));
    if(!relationships.length) relationshipSection.append(rgsManagerNode('p','No direct relationship records.'));
    for(const edge of relationships){
      const row=rgsManagerNode('div');row.style.cssText='padding:9px 0;border-bottom:1px solid rgba(127,145,165,.2)';
      const other=edge.fromCharacterId===focusId?edge.toCharacterId:edge.fromCharacterId;
      const heading=rgsManagerNode('strong',`${rgsDossierCharacterName(S,other)} · ${edge.type} · ${edge.status}`);
      const detail=rgsManagerNode('div',`ID: ${edge.id} · Direction: ${edge.fromCharacterId===focusId?'outgoing':'incoming'} · Visibility: ${edge.secrecy?.level||'unknown'} · ${edge.notes||'No notes'}`);
      detail.style.cssText='font-size:12px;opacity:.75;margin:4px 0';
      const actions=rgsManagerNode('div');actions.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
      if(edge.status==='active') actions.append(button('Edit',()=>{
        const edit=section(`Edit relationship · ${edge.id}`);
        const notes=rgsManagerInput(edge.notes,'Relationship notes');
        const subtype=rgsManagerInput(edge.subtype,'Subtype');
        const visibility=select([['public','Public'],['private','Private'],['secret','Secret'],['unknown','Unknown']],edge.secrecy?.level||'public');
        const recognition=select([['recognised','Recognised'],['unrecognised','Unrecognised'],['contested','Contested'],['unknown','Unknown']],edge.publicRecognition?.status||'unknown');
        const partnershipStatus=edge.partnership?select([['active','Active'],['separated','Separated'],['former','Former'],['annulled','Annulled'],['unknown','Unknown']],edge.partnership.status||'active'):null;
        const save=button('Save relationship changes',async()=>{
          const changes={notes:notes.value,subtype:subtype.value,secrecy:{...(edge.secrecy||{}),level:visibility.value},publicRecognition:{...(edge.publicRecognition||{}),status:recognition.value}};
          if(partnershipStatus){changes.status=partnershipStatus.value==='former'?'ended':partnershipStatus.value==='annulled'?'annulled':'active';changes.partnership={...edge.partnership,status:partnershipStatus.value};}
          await commitMutation('relationship.update',{relationshipId:edge.id,changes},'Relationship updated.','Relationship update failed');
        });
        edit.append(grid(rgsManagerField('Subtype',subtype),rgsManagerField('Visibility',visibility),rgsManagerField('Public recognition',recognition),...(partnershipStatus?[rgsManagerField('Partnership status',partnershipStatus)]:[]),rgsManagerField('Notes',notes)),save);
        edit.scrollIntoView?.({block:'nearest'});
      }),button('End',async()=>{
        if(typeof confirm==='function'&&!confirm(`End relationship with ${rgsDossierCharacterName(S,other)}?`))return;
        await commitMutation('relationship.end',{relationshipId:edge.id},'Relationship ended.','Could not end relationship');
      },'btn danger'));
      row.append(heading,detail,actions);relationshipSection.append(row);
    }
    const addRelationship=section('Add a relationship');
    const from=select(personOptions,personOptions.some(x=>x[0]===selectedOptions.fromCharacterId)?selectedOptions.fromCharacterId:focusId);
    const to=select(personOptions,personOptions.some(x=>x[0]===selectedOptions.targetCharacterId&&x[0]!==from.value)?selectedOptions.targetCharacterId:(personOptions.find(x=>x[0]!==from.value)?.[0]||focusId));
    const type=select(['spouse','sibling','family','friend','ally','mentor','master_servant','master_disciple','lord_vassal','guardian_ward','employer_employee','commander_subordinate','romantic','business_partner','betrothed','rival','enemy','colleague','other'].map(x=>[x,x.replaceAll('_',' ')]),(typeof RGS_RELATIONSHIP_TYPES!=='undefined' && RGS_RELATIONSHIP_TYPES.includes(selectedOptions.relationshipType))?selectedOptions.relationshipType:'friend');
    const rememberSelections=()=>{selectedOptions.fromCharacterId=from.value;selectedOptions.targetCharacterId=to.value;selectedOptions.relationshipType=type.value;};
    from.addEventListener('change',rememberSelections);
    to.addEventListener('change',rememberSelections);
    type.addEventListener('change',rememberSelections);
    const subtype=rgsManagerInput('','Optional subtype');
    const visibility=select([['public','Public'],['private','Private'],['secret','Secret'],['unknown','Unknown']],'public');
    const notes=rgsManagerInput('','Context / notes');
    const add=button('Create relationship',async()=>{
      if(from.value===to.value){notify('Choose two different characters.','error');return;}
      await commitMutation('relationship.create',{fromCharacterId:from.value,toCharacterId:to.value,type:type.value,subtype:subtype.value,notes:notes.value,secrecy:{level:visibility.value},visibility:visibility.value},'Relationship created.','Relationship was not created');
    });
    addRelationship.append(grid(rgsManagerField('From',from),rgsManagerField('To',to),rgsManagerField('Type',type),rgsManagerField('Subtype',subtype),rgsManagerField('Visibility',visibility),rgsManagerField('Notes',notes)),add);
    const parentageSection=section('Parentage records');
    const parentage=Object.values(rgs.parentageById||{}).filter(x=>x.parentCharacterId===focusId||x.childCharacterId===focusId);
    if(!parentage.length) parentageSection.append(rgsManagerNode('p','No parentage records.'));
    for(const edge of parentage){
      const row=rgsManagerNode('div');row.style.cssText='padding:9px 0;border-bottom:1px solid rgba(127,145,165,.2)';
      const other=edge.parentCharacterId===focusId?edge.childCharacterId:edge.parentCharacterId;
      row.append(rgsManagerNode('strong',`${edge.type} · ${edge.parentCharacterId===focusId?'Parent of':'Child of'} ${rgsDossierCharacterName(S,other)} · ${edge.status}`));
      const detail=rgsManagerNode('div',`ID: ${edge.id} · Certainty: ${edge.certainty} · Legal: ${edge.legalRecognition} · Visibility: ${edge.secrecy?.level||'unknown'}`);
      detail.style.cssText='font-size:12px;opacity:.75;margin:4px 0';row.append(detail);
      const actions=rgsManagerNode('div');actions.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
      if(edge.status==='active') actions.append(button('Edit notes / visibility',()=>{
        const edit=section(`Edit parentage · ${edge.id}`),n=rgsManagerInput(edge.notes,'Parentage notes');
        const v=select([['public','Public'],['private','Private'],['secret','Secret'],['unknown','Unknown']],edge.secrecy?.level||'public');
        const certainty=select([['confirmed','Confirmed'],['probable','Probable'],['suspected','Suspected'],['disputed','Disputed'],['unknown','Unknown']],edge.certainty||'confirmed');
        edit.append(grid(rgsManagerField('Notes',n),rgsManagerField('Visibility',v),rgsManagerField('Certainty',certainty)),button('Save parentage changes',async()=>{
          await commitMutation('parentage.update',{parentageId:edge.id,changes:{notes:n.value,secrecy:{...(edge.secrecy||{}),level:v.value},certainty:certainty.value}},'Parentage updated.','Parentage update failed');
        }));
      }),button('End',async()=>{
        if(typeof confirm==='function'&&!confirm('End this parentage record?'))return;
        await commitMutation('parentage.end',{parentageId:edge.id},'Parentage record ended.','Could not end parentage');
      },'btn danger'));
      row.append(actions);parentageSection.append(row);
    }
    const addParentage=section('Add a parentage fact');
    const parent=select(personOptions,focusId),child=select(personOptions,personOptions.find(x=>x[0]!==focusId)?.[0]||focusId);
    const ptype=select([['biological','Biological'],['gestational','Gestational'],['legal','Legal'],['adoptive','Adoptive'],['foster','Foster'],['social','Social'],['step','Step']],'biological');
    const certainty=select([['confirmed','Confirmed'],['probable','Probable'],['suspected','Suspected'],['disputed','Disputed'],['unknown','Unknown']],'confirmed');
    const pvisibility=select([['public','Public'],['private','Private'],['secret','Secret'],['unknown','Unknown']],'public');
    const pnotes=rgsManagerInput('','Parentage context / notes');
    const createParentage=button('Create parentage',async()=>{
      if(parent.value===child.value){notify('Choose different parent and child characters.','error');return;}
      await commitMutation('parentage.create',{parentCharacterId:parent.value,childCharacterId:child.value,type:ptype.value,certainty:certainty.value,secrecy:{level:pvisibility.value},notes:pnotes.value,visibility:pvisibility.value},'Parentage recorded.','Parentage was not created');
    });
    addParentage.append(grid(rgsManagerField('Parent',parent),rgsManagerField('Child',child),rgsManagerField('Parentage type',ptype),rgsManagerField('Certainty',certainty),rgsManagerField('Visibility',pvisibility),rgsManagerField('Notes',pnotes)),createParentage);
    const footer=rgsManagerNode('p','This manager edits direct RGS records only. Uncertain parentage assertions should remain claims, not be entered as confirmed genealogy facts.');footer.style.cssText='font-size:12px;opacity:.72;border-top:1px solid var(--line,#526273);padding-top:10px';panel.append(footer);
    overlay.addEventListener('click',event=>{if(event.target===overlay)overlay.remove();});
    overlay.addEventListener('keydown',event=>{if(event.key==='Escape')overlay.remove();});
    overlay.append(panel);document.body.append(overlay);close.focus();
  }
});
