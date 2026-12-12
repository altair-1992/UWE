// RGS R7.2 — interactive multi-generation family tree.
// This is a read-only projection of canonical parentage records; it never writes genealogy.
function rgsFamilyTreeRecordVisibleTo(S, viewerId, record, kind = 'parentage') {
  const r = S?.rgs || S?.relationshipGraph || {};
  const ids = kind === 'parentage' ? [`parentage:${record?.id}`, `parentage:${record?.parentCharacterId}:${record?.childCharacterId}`] : [`parentage-claim:${record?.id}`, `parentage:${record?.childCharacterId}`];
  const knowledge = ids.map(id => typeof rgsGetKnowledge === 'function' ? rgsGetKnowledge(S, viewerId, id) : null).find(Boolean);
  if (knowledge?.state === 'unaware') return false;
  if (knowledge && ['known','believed','suspected','disputed'].includes(knowledge.state)) return true;
  if (kind === 'claim' && record?.assertedByCharacterId === viewerId) return true;
  const events = Array.isArray(r.eventJournal) ? r.eventJournal : [];
  const event = events.find(item => item?.id === record?.originEventId || item?.payload?.parentageId === record?.id || item?.payload?.claimId === record?.id);
  const secrecy = String(record?.secrecy?.level || record?.visibility || 'public').toLowerCase();
  if (secrecy === 'secret') return false;
  if (secrecy === 'private') return !!event && event.actorCharacterId === viewerId;
  return secrecy === 'public' || event?.visibility === 'public';
}
function rgsFamilyTreeTraverse(edges, focusId, direction, maxDepth) {
  const result = [], visited = new Set([focusId]); let frontier = [{ id: focusId, generation: 0 }];
  while (frontier.length) { const next = []; for (const node of frontier) { if (node.generation >= maxDepth) continue; for (const edge of edges) {
    const match = direction === 'ancestors' ? edge.childCharacterId === node.id : edge.parentCharacterId === node.id;
    if (!match) continue; const id = direction === 'ancestors' ? edge.parentCharacterId : edge.childCharacterId; if (!id || visited.has(id)) continue;
    visited.add(id); const item = { characterId:id, generation:node.generation+1, viaParentageId:edge.id, type:edge.type }; result.push(item); next.push({id,generation:item.generation});
  }} frontier = next; } return result;
}
function rgsFamilyTreeName(S, id) {
  if (!id) return 'Unknown / unrecorded';
  if (typeof rgsDossierCharacterName === 'function') return rgsDossierCharacterName(S, id);
  if (id === 'character:protagonist') return S?.char?.name || 'Protagonist';
  const party = [...(S?.party?.playerControlled || []), ...(S?.party?.companions || [])];
  const p = party.find(x => x?.id === id || x?.entityId === id);
  return p?.identity?.name || p?.name || S?.npcRecords?.[id]?.name || S?.rel?.[id]?.name || id;
}
Object.assign(app, {
  openRgsFamilyTree(characterId, options = {}) {
    const S = this.state;
    const resolved = rgsResolveCharacterId(S, characterId);
    if (!resolved.ok) { notify('Character could not be resolved by stable ID.', 'error'); return; }
    const focusId = resolved.id;
    const maxDepth = Math.max(1, Math.min(8, Number(options.maxDepth) || 3));
    const rgs = rgsEnsureState(S);
    const parentage = Object.values(rgs.parentageById || {}).filter(edge => rgsFamilyTreeRecordVisibleTo(S, focusId, edge, 'parentage'));
    const active = parentage.filter(e => e && e.status === 'active');
    const ancestors = rgsFamilyTreeTraverse(active, focusId, 'ancestors', maxDepth);
    const descendants = rgsFamilyTreeTraverse(active, focusId, 'descendants', maxDepth);
    const byGeneration = (items, direction) => {
      const groups = new Map();
      for (const item of items) {
        const key = item.generation;
        if (!groups.has(key)) groups.set(key, []);
        if (!groups.get(key).some(x => x.characterId === item.characterId)) groups.get(key).push(item);
      }
      return [...groups.entries()].sort((a,b)=>direction === 'asc' ? a[0]-b[0] : b[0]-a[0]);
    };
    const overlay = document.createElement('div');
    overlay.setAttribute('role','presentation');
    Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'10001',background:'rgba(0,0,0,.76)',display:'flex',alignItems:'center',justifyContent:'center',padding:'10px'});
    const panel = document.createElement('section');
    panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('aria-label','Family tree');
    Object.assign(panel.style,{width:'min(1180px,100%)',maxHeight:'94vh',overflow:'auto',background:'var(--panel,#17212d)',color:'var(--text,#eef3f8)',border:'1px solid var(--line,#526273)',borderRadius:'14px',padding:'14px'});
    const make = (tag, text, parent, css='') => { const el=document.createElement(tag); if(text!==undefined) el.textContent=String(text); if(css) el.style.cssText=css; parent.append(el); return el; };
    const header=make('div',undefined,panel,'display:flex;align-items:center;justify-content:space-between;gap:10px;position:sticky;top:-14px;background:var(--panel,#17212d);padding:6px 0 12px;z-index:2');
    const title=make('div',undefined,header); make('h2','Family tree',title,'margin:0'); make('div',rgsFamilyTreeName(S,focusId)+' · Canonical genealogy projection',title,'font-size:12px;opacity:.7');
    const controls=make('div',undefined,header,'display:flex;gap:8px;align-items:center;flex-wrap:wrap');
    const depthLabel=make('label','Generations ',controls,'font-size:12px');
    const depth=document.createElement('select'); depth.setAttribute('aria-label','Generations to display');
    for(const n of [1,2,3,4,5,6,7,8]) { const opt=document.createElement('option'); opt.value=String(n); opt.textContent=String(n); if(n===maxDepth) opt.selected=true; depth.append(opt); }
    depth.addEventListener('change',()=>{overlay.remove();this.openRgsFamilyTree(focusId,{maxDepth:Number(depth.value)});}); depthLabel.append(depth);
    const close=make('button','Close',controls); close.type='button'; close.className='btn'; close.addEventListener('click',()=>overlay.remove());
    const grid=make('div',undefined,panel,'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px;align-items:start');
    const column=(label)=>{const c=make('section',undefined,grid,'min-width:0;border:1px solid var(--line,#526273);border-radius:10px;padding:10px');make('h3',label,c,'margin:0 0 10px;font-size:14px');return c;};
    const card=(host,id,meta,emphasis=false)=>{const box=make('div',undefined,host,'border:1px solid '+(emphasis?'var(--accent,#78b8ff)':'var(--line,#526273)')+';border-radius:8px;padding:8px;margin:6px 0;background:rgba(127,145,165,.07)');make('strong',rgsFamilyTreeName(S,id),box,'display:block');make('div',id,box,'font-size:10px;opacity:.6;overflow-wrap:anywhere');if(meta)make('div',meta,box,'font-size:11px;opacity:.8;margin-top:4px');const actions=make('div',undefined,box,'display:flex;gap:5px;flex-wrap:wrap;margin-top:7px');const dossier=make('button','Open dossier',actions);dossier.type='button';dossier.className='btn sm';dossier.addEventListener('click',()=>{overlay.remove();this.openCharacterRelationshipDossier(id);});if(id!==focusId){const tree=make('button','Center tree',actions);tree.type='button';tree.className='btn sm';tree.addEventListener('click',()=>{overlay.remove();this.openRgsFamilyTree(id,{maxDepth});});}return box;};
    const ancCol=column('Ancestors · upward generations');
    const ancGroups=byGeneration(ancestors,'desc');
    if(!ancGroups.length)make('p','No active recorded ancestors.',ancCol,'opacity:.65');
    for(const [gen,items] of ancGroups){make('h4','Generation −'+gen,ancCol,'margin:10px 0 4px;font-size:12px;opacity:.7');for(const item of items){const edge=parentage.find(e=>e.id===item.viaParentageId);card(ancCol,item.characterId,'Parentage: '+(edge?.type||item.type||'recorded')+' · '+(edge?.certainty||'certainty unknown'));}}
    const focusCol=column('Selected person');
    card(focusCol,focusId,'Focus character',true);
    const directParents=active.filter(e=>e.childCharacterId===focusId);
    const directChildren=active.filter(e=>e.parentCharacterId===focusId);
    make('div','Direct parentage: '+directParents.length+' · Direct children: '+directChildren.length,focusCol,'font-size:12px;opacity:.75;margin-top:8px');
    const descCol=column('Descendants · downward generations');
    const descGroups=byGeneration(descendants,'asc');
    if(!descGroups.length)make('p','No active recorded descendants.',descCol,'opacity:.65');
    for(const [gen,items] of descGroups){make('h4','Generation +'+gen,descCol,'margin:10px 0 4px;font-size:12px;opacity:.7');for(const item of items){const edge=parentage.find(e=>e.id===item.viaParentageId);card(descCol,item.characterId,'Parentage: '+(edge?.type||item.type||'recorded')+' · '+(edge?.certainty||'certainty unknown'));}}
    const extra=make('section',undefined,panel,'border-top:1px solid var(--line,#526273);margin-top:12px;padding-top:10px');
    make('h3','Other recorded parentage',extra,'margin:0 0 6px;font-size:14px');
    const nonActive=parentage.filter(e=>e.status!=='active'&&(e.parentCharacterId===focusId||e.childCharacterId===focusId));
    const incomplete=parentage.filter(e=>e.status==='active'&&(e.parentCharacterId===focusId||e.childCharacterId===focusId)&&(!e.parentCharacterId||!e.childCharacterId));
    // Canonical RGS claim records use childCharacterId / parentCharacterId and state.
    // Keep claims visible even when the asserted parent is unknown (empty parentCharacterId).
    const claims=Object.values(rgs.parentageClaimsById||{}).filter(x=>rgsFamilyTreeRecordVisibleTo(S,focusId,x,'claim')&&(x.parentCharacterId===focusId||x.childCharacterId===focusId));
    if(!nonActive.length&&!incomplete.length&&!claims.length)make('p','No disputed, ended, incomplete or unknown parentage records directly attached to this person.',extra,'opacity:.65');
    for(const edge of nonActive){const other=edge.parentCharacterId===focusId?edge.childCharacterId:edge.parentCharacterId;make('div',rgsFamilyTreeName(S,other)+' · '+edge.type+' · '+edge.status+' · certainty '+(edge.certainty||'unknown')+' · recognition '+(edge.legalRecognition||'unknown'),extra,'padding:6px 0;border-bottom:1px solid rgba(127,145,165,.16);font-size:12px');}
    for(const edge of incomplete){const role=edge.childCharacterId===focusId?'Parent not recorded':'Child not recorded';make('div',role+' · '+(edge.type||'parentage')+' · certainty '+(edge.certainty||'unknown')+' · record '+(edge.id||'unidentified'),extra,'padding:6px 0;border-bottom:1px solid rgba(127,145,165,.16);font-size:12px');}
    for(const claim of claims){const parentLabel=claim.parentCharacterId?rgsFamilyTreeName(S,claim.parentCharacterId):'Unknown / unrecorded parent';make('div','Claim '+(claim.id||'')+' · '+(claim.state||'proposed')+' · '+(claim.type||'parentage')+' · '+parentLabel+' · certainty '+(claim.certainty||'unknown')+' · '+(claim.source||claim.resolutionReason||'No details recorded'),extra,'padding:6px 0;border-bottom:1px solid rgba(127,145,165,.16);font-size:12px');}
    const note=make('p','Biological, gestational, adoptive, legal, social, foster and guardian records retain their own types. Active ancestry is traversed from canonical parentage only; disputed and historical records are shown separately. Kinship is derived and is not written back.',panel,'font-size:11px;opacity:.7;margin:12px 0 0');
    overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove();});
    overlay.addEventListener('keydown',e=>{if(e.key==='Escape')overlay.remove();});
    overlay.append(panel);document.body.append(overlay);close.focus();
  }
});
