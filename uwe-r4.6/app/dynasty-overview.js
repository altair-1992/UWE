// RGS R7.3 — read-only house and dynasty overview.
// This is a projection of canonical RGS house, title, claim, assessment and ruling records.
// Claims and assessments are character-scoped: world truth is not automatically known.
function rgsDynastyRecordKnownTo(S, characterId, factId, record, eventType, eventRecordIdKey) {
  const visibility = String(record?.visibility || '');
  const knowledge = typeof rgsGetKnowledge === 'function' ? rgsGetKnowledge(S, characterId, factId) : null;
  // An explicit unaware state is stronger than general public availability.
  if (knowledge?.state === 'unaware') return false;
  if (knowledge && ['known', 'suspected', 'believed', 'disputed'].includes(knowledge.state)) return true;
  // Public means publicly accessible/recorded, not proof that this character
  // has personally learned the fact. A character-specific unaware record above
  // suppresses it until a later discovery updates that record.
  if (visibility === 'public') return true;
  const r = S?.rgs || S?.relationshipGraph || {};
  const events = Array.isArray(r.eventJournal) ? r.eventJournal : [];
  const event = events.find(item => item?.type === eventType && item?.payload?.[eventRecordIdKey] === record?.id);
  if (!event) return false;
  // A private/secret record is known to its recorded author, but not to other characters.
  if (event.actorCharacterId && event.actorCharacterId === characterId) return true;
  // An explicit private/secret record setting is stricter than a public journal
  // event. Only legacy records without their own visibility field inherit the
  // event's visibility.
  if (['private', 'secret'].includes(visibility)) return false;
  return event.visibility === 'public';
}
function rgsDynastyDisplayName(S, id) {
  if (!id) return 'Unknown / unrecorded';
  if (typeof rgsDossierCharacterName === 'function') return rgsDossierCharacterName(S, id);
  return S?.npcRecords?.[id]?.name || S?.rel?.[id]?.name || id;
}
Object.assign(app, {
  openRgsDynastyOverview(options = {}) {
    const S = this.state, r = rgsEnsureState(S);
    if (!r) { notify('Campaign RGS state is unavailable.', 'error'); return; }
    const viewerId = String(options.characterId || 'character:protagonist');
    const houses = Object.values(r.housesById || {});
    const titles = Object.values(r.successionTitlesById || {});
    const allClaims = Object.values(r.inheritanceClaimsById || {});
    const allAssessments = Object.values(r.successionAssessmentsById || {});
    const claims = allClaims.filter(record => rgsDynastyRecordKnownTo(S, viewerId, `inheritance-claim:${record.id}`, record, 'dynasty.inheritance.claim.created', 'claimId'));
    const assessments = allAssessments.filter(record => rgsDynastyRecordKnownTo(S, viewerId, `succession-assessment:${record.id}`, record, 'dynasty.succession.assessed', 'assessmentId')).map(record => {
      // An assessment can be known while some of its underlying claimant records
      // remain private. Do not let its candidate list or aggregate outcome reveal
      // hidden claims indirectly.
      const candidates = Array.isArray(record.candidates) ? record.candidates : [];
      const visibleCandidates = candidates.filter(candidate => {
        const claim = candidate.claimId ? r.inheritanceClaimsById?.[candidate.claimId] :
          allClaims.find(item => item.claimantCharacterId === candidate.claimantCharacterId &&
            item.subjectCharacterId === record.subjectCharacterId && item.houseId === record.houseId &&
            (!record.titleId || item.titleId === record.titleId));
        return !!claim && rgsDynastyRecordKnownTo(S, viewerId, `inheritance-claim:${claim.id}`, claim, 'dynasty.inheritance.claim.created', 'claimId');
      });
      if (visibleCandidates.length === candidates.length) return record;
      return { ...record, outcome: 'unknown', provisionalSuccessorCharacterId: '', candidates: visibleCandidates, partiallyRedacted: true };
    });
    const rulings = Object.values(r.successionRulingsById || {}).filter(record => rgsDynastyRecordKnownTo(S, viewerId, `succession-ruling:${record.id}`, record, 'dynasty.succession.ruled', 'rulingId'));
    const overlay = document.createElement('div');
    overlay.setAttribute('role','presentation');
    Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'10002',background:'rgba(0,0,0,.76)',display:'flex',alignItems:'center',justifyContent:'center',padding:'10px'});
    const panel=document.createElement('section');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Houses and dynasties');
    Object.assign(panel.style,{width:'min(1100px,100%)',maxHeight:'94vh',overflow:'auto',background:'var(--panel,#17212d)',color:'var(--text,#eef3f8)',border:'1px solid var(--line,#526273)',borderRadius:'14px',padding:'14px'});
    const make=(tag,value,parent,css='')=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=String(value);if(css)el.style.cssText=css;parent.append(el);return el;};
    const header=make('div',undefined,panel,'display:flex;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:-14px;background:var(--panel,#17212d);padding:6px 0 12px;z-index:2');
    const heading=make('div',undefined,header);make('h2','Houses & dynasties',heading,'margin:0');make('div','House/title metadata and publicly available or character-known claims · read-only overview',heading,'font-size:12px;opacity:.7');make('div','Knowledge perspective: '+rgsDynastyDisplayName(S,viewerId),heading,'font-size:11px;opacity:.65');
    const actions=make('div',undefined,header,'display:flex;gap:6px;align-items:center');const manage=make('button','Manage records',actions);manage.type='button';manage.className='btn';manage.addEventListener('click',()=>{overlay.remove();this.openRgsDynastyManagement();});const close=make('button','Close',actions);close.type='button';close.className='btn';close.addEventListener('click',()=>overlay.remove());
    const summary=make('div',undefined,panel,'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:12px');
    for(const [label,count] of [['Houses',houses.length],['Titles',titles.length],['Claims',claims.length],['Assessments',assessments.length],['Rulings',rulings.length]]){const box=make('div',undefined,summary,'border:1px solid var(--line,#526273);border-radius:8px;padding:9px');make('strong',count,box,'display:block;font-size:20px');make('span',label,box,'font-size:12px;opacity:.7');}
    const section=(name)=>{const host=make('section',undefined,panel,'border-top:1px solid var(--line,#526273);padding:12px 0');make('h3',name,host,'margin:0 0 8px;font-size:15px');return host;};
    const empty=(host,label)=>{if(!host.children.some(x=>x.tag==='article'))make('p',label,host,'opacity:.65;font-size:13px');};
    const person=(host,id,label)=>{const row=make('div',undefined,host,'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0');make('span',label+': '+rgsDynastyDisplayName(S,id),row,'font-size:13px');if(id){const b=make('button','Open dossier',row);b.type='button';b.className='btn sm';b.addEventListener('click',()=>{overlay.remove();this.openCharacterRelationshipDossier(id);});}};
    const houseSection=section('Houses');
    for(const house of houses){const card=make('article',undefined,houseSection,'border:1px solid var(--line,#526273);border-radius:9px;padding:10px;margin:7px 0');make('strong',house.name||house.id,card,'display:block;font-size:15px');make('div',(house.houseType||'house')+' · '+(house.id||''),card,'font-size:11px;opacity:.65');if(house.motto)make('div','Motto: '+house.motto,card,'margin-top:5px');if(house.seat)make('div','Seat: '+house.seat,card,'font-size:12px');if(house.foundedAt)make('div','Founded: '+house.foundedAt,card,'font-size:12px');if(house.notes)make('p',house.notes,card,'font-size:12px;opacity:.75;margin:6px 0 0');}
    empty(houseSection,'No houses are recorded in this campaign.');
    const titleSection=section('Titles & offices');
    for(const title of titles){const card=make('article',undefined,titleSection,'border:1px solid var(--line,#526273);border-radius:9px;padding:10px;margin:7px 0');make('strong',title.name||title.id,card,'display:block');make('div','House: '+(r.housesById?.[title.houseId]?.name||title.houseId||'Unassigned')+' · '+(title.titleType||'title')+' · '+(title.status||'unknown'),card,'font-size:12px;opacity:.75');if(title.currentHolderCharacterId)person(card,title.currentHolderCharacterId,'Current holder');}
    empty(titleSection,'No titles or offices are recorded.');
    const claimSection=section('Inheritance claims');
    for(const claim of claims){const card=make('article',undefined,claimSection,'border:1px solid var(--line,#526273);border-radius:9px;padding:9px;margin:6px 0');make('strong','Claim '+(claim.id||''),card);make('div',(claim.status||'unknown')+' · '+(claim.basis||'unspecified basis')+' · '+(claim.houseId||'no house')+(claim.titleId?' · '+claim.titleId:''),card,'font-size:12px;opacity:.75');person(card,claim.claimantCharacterId,'Claimant');person(card,claim.subjectCharacterId,'Claim concerning');if(claim.notes)make('p',claim.notes,card,'font-size:12px;margin:5px 0 0');}
    empty(claimSection,'No inheritance claims are recorded.');
    const assessmentSection=section('Succession assessments');
    for(const item of assessments){const card=make('article',undefined,assessmentSection,'border:1px solid var(--line,#526273);border-radius:9px;padding:9px;margin:6px 0');make('strong',(item.outcome||'unknown').replaceAll('_',' '),card);make('div','Assessment '+(item.id||'')+' · House '+(item.houseId||'')+(item.titleId?' · Title '+item.titleId:''),card,'font-size:12px;opacity:.75');person(card,item.subjectCharacterId,'Succession subject');if(item.partiallyRedacted)make('div','Some claimant details are withheld because this character has not learned the underlying claims.',card,'font-size:11px;opacity:.7');for(const candidate of item.candidates||[]){const row=make('div',undefined,card,'border-top:1px solid rgba(127,145,165,.15);padding:5px 0;margin-top:5px');make('div',rgsDynastyDisplayName(S,candidate.claimantCharacterId)+' · '+(candidate.outcome||'unknown'),row,'font-size:13px');for(const reason of candidate.reasons||[])make('div',reason,row,'font-size:11px;opacity:.7');}}
    empty(assessmentSection,'No succession assessments are recorded.');
    const rulingSection=section('Recorded succession rulings');
    for(const ruling of rulings){const card=make('article',undefined,rulingSection,'border:1px solid var(--line,#526273);border-radius:9px;padding:9px;margin:6px 0');make('strong',ruling.decision||'Ruling',card);make('div','Ruling '+(ruling.id||'')+' · '+(ruling.effectiveAt||'date unknown'),card,'font-size:12px;opacity:.75');person(card,ruling.successorCharacterId,'Recorded successor');if(ruling.authority)make('div','Authority: '+ruling.authority,card,'font-size:12px');if(ruling.reason)make('p',ruling.reason,card,'font-size:12px;margin:5px 0 0');}
    empty(rulingSection,'No succession rulings are recorded.');
    make('p','This overview does not infer house membership, change title holders, decide inheritance eligibility or issue rulings. Those remain explicit canonical records managed by the RGS domain operations.',panel,'font-size:11px;opacity:.7;border-top:1px solid var(--line,#526273);padding-top:10px');
    overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove();});overlay.addEventListener('keydown',e=>{if(e.key==='Escape')overlay.remove();});
    overlay.append(panel);document.body.append(overlay);close.focus();
  }
});
