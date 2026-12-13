// RGS R7.3 — House and dynasty management UI.
// House/title/claim facts are persisted only through the canonical RGS dynasty APIs.
function rgsDynastyName(S,id){
  if(!id)return 'Vacant / unrecorded';
  if(typeof rgsDossierCharacterName==='function')return rgsDossierCharacterName(S,id);
  if(id==='character:protagonist')return S?.char?.name||'Protagonist';
  const all=[...(S?.party?.playerControlled||[]),...(S?.party?.companions||[])];
  return all.find(x=>x?.id===id||x?.entityId===id)?.identity?.name||S?.npcRecords?.[id]?.name||S?.rel?.[id]?.name||id;
}
Object.assign(app,{
  openRgsDynastyManagement(options={}){
    const S=this.state, r=rgsEnsureState(S);
    const overlay=document.createElement('div');
    overlay.setAttribute('role','presentation');
    Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'10002',background:'rgba(0,0,0,.76)',display:'flex',alignItems:'center',justifyContent:'center',padding:'10px'});
    const panel=document.createElement('section');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Dynasty and house management');
    Object.assign(panel.style,{width:'min(1100px,100%)',maxHeight:'94vh',overflow:'auto',background:'var(--panel,#17212d)',color:'var(--text,#eef3f8)',border:'1px solid var(--line,#526273)',borderRadius:'14px',padding:'14px'});
    const el=(tag,value,parent,css='')=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(css)n.style.cssText=css;parent.append(n);return n;};
    const header=el('div',undefined,panel,'display:flex;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:-14px;background:var(--panel,#17212d);padding:6px 0 12px;z-index:2');
    const title=el('h2','Dynasty & House Management',header,'margin:0');
    const close=el('button','Close',header);close.type='button';close.className='btn';close.addEventListener('click',()=>overlay.remove());
    const message=el('div','Authoritative campaign-record management view. This interface exposes canonical dynasty records for campaign administration; character-facing projections use character-specific knowledge filters.',panel,'font-size:12px;min-height:18px;color:var(--muted,#9aa8b7);padding:4px 0 10px');
    const refresh=()=>{while(content.firstChild)content.removeChild(content.firstChild);render();};
    const commitMutation=async(type,payload,success,failure)=>{
      const snapshot=clone(S);
      try{
        const result=this.commitRgsMutation(type,payload,'character:protagonist','private');
        if(!result?.ok){this.state=snapshot;message.textContent=failure+': '+(result?.reason||'transaction_rejected');return;}
        await this.save();message.textContent=success;refresh();
      }catch(error){this.state=snapshot;message.textContent=failure+': '+(error?.message||error)+'; unsaved change rolled back.';}
    };
    const content=el('div',undefined,panel);
    const button=(host,label,fn)=>{const b=el('button',label,host);b.type='button';b.className='btn';b.addEventListener('click',fn);return b;};
    const input=(host,label,value='',type='text')=>{const wrap=el('label',label,host,'display:flex;flex-direction:column;gap:4px;font-size:12px;min-width:150px;flex:1');const i=document.createElement('input');i.type=type;i.value=value||'';i.className='input';wrap.append(i);return i;};
    const select=(host,label,items)=>{const wrap=el('label',label,host,'display:flex;flex-direction:column;gap:4px;font-size:12px;min-width:180px;flex:1');const s=document.createElement('select');s.className='input';for(const [v,t] of items){const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o);}wrap.append(s);return s;};
    const section=(name)=>{const box=el('section',undefined,content,'border-top:1px solid var(--line,#526273);padding:12px 0');el('h3',name,box,'margin:0 0 8px;font-size:15px');return box;};
    const row=(host)=>el('div',undefined,host,'display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin:8px 0');
    const render=()=>{
      const houses=Object.values(r.housesById||{}),titles=Object.values(r.successionTitlesById||{}),claims=Object.values(r.inheritanceClaimsById||{}),assessments=Object.values(r.successionAssessmentsById||{}),rulings=Object.values(r.successionRulingsById||{});
      const hs=section('Houses & dynasties');
      if(!houses.length)el('p','No houses have been recorded.',hs,'opacity:.65');
      for(const house of houses){const card=el('article',undefined,hs,'border:1px solid var(--line,#526273);border-radius:9px;padding:10px;margin:7px 0');el('strong',house.name,card);el('div',[house.houseType,house.seat?'Seat: '+house.seat:'',house.foundedAt?'Founded: '+house.foundedAt:''].filter(Boolean).join(' · '),card,'font-size:12px;opacity:.75');if(house.motto)el('div','Motto: '+house.motto,card,'font-size:12px');if(house.notes)el('p',house.notes,card,'font-size:12px');const relatedTitles=titles.filter(t=>t.houseId===house.id);const relatedClaims=claims.filter(c=>c.houseId===house.id);el('div',relatedTitles.length+' titles · '+relatedClaims.length+' inheritance claims',card,'font-size:12px;opacity:.7');}
      const add=section('Create or update a house');
      const form=row(add),id=input(form,'Stable house ID'),name=input(form,'House name'),kind=select(form,'House type',[['house','House'],['dynasty','Dynasty'],['clan','Clan'],['family','Family'],['guild','Guild'],['other','Other']]),seat=input(form,'Seat'),motto=input(form,'Motto');
      button(add,'Save house',()=>commitMutation('house.upsert',{id:id.value,name:name.value,houseType:kind.value,seat:seat.value,motto:motto.value},'House saved.','Could not save house'));
      const ts=section('Titles & offices');
      if(!titles.length)el('p','No titles or offices recorded.',ts,'opacity:.65');
      for(const t of titles){const h=r.housesById[t.houseId];const card=el('article',undefined,ts,'border:1px solid var(--line,#526273);border-radius:9px;padding:9px;margin:6px 0');el('strong',t.name,card);el('div',(h?.name||t.houseId)+' · '+t.titleType+' · '+t.status,card,'font-size:12px;opacity:.75');el('div','Current holder: '+rgsDynastyName(S,t.currentHolderCharacterId),card,'font-size:12px');}
      const titleForm=row(ts),houseSel=select(titleForm,'House',houses.map(h=>[h.id,h.name])),titleId=input(titleForm,'Stable title ID'),titleName=input(titleForm,'Title / office name'),titleType=select(titleForm,'Title type',[['title','Title'],['office','Office'],['rank','Rank'],['territory','Territorial title']]);
      button(ts,'Save title',()=>commitMutation('title.upsert',{id:titleId.value,houseId:houseSel.value,name:titleName.value,titleType:titleType.value},'Title saved.','Could not save title'));
      const cs=section('Inheritance claims');
      if(!claims.length)el('p','No inheritance claims recorded.',cs,'opacity:.65');
      for(const c of claims){const card=el('article',undefined,cs,'border:1px solid var(--line,#526273);border-radius:9px;padding:9px;margin:6px 0');el('strong',rgsDynastyName(S,c.claimantCharacterId)+' → '+rgsDynastyName(S,c.subjectCharacterId),card);el('div',(r.housesById[c.houseId]?.name||c.houseId)+' · '+(c.titleId||'House-level claim')+' · '+c.basis+' · '+c.status,card,'font-size:12px;opacity:.75');if(c.notes)el('p',c.notes,card,'font-size:12px');}
      const people=[['character:protagonist',rgsDynastyName(S,'character:protagonist')],...(S.party?.playerControlled||[]).map(p=>[p.id,p.identity?.name||p.name||p.id]),...(S.party?.companions||[]).map(p=>[p.id,p.identity?.name||p.name||p.id]),...Object.entries(S.npcRecords||{}).map(([id,p])=>[id,p.name||id])];
      const unique=[...new Map(people.filter(p=>p[0]).map(p=>[p[0],p])).values()];
      const claimForm=row(cs),claimHouse=select(claimForm,'House',houses.map(h=>[h.id,h.name])),claimTitle=select(claimForm,'Title (optional)',[['','House-level claim'],...titles.map(t=>[t.id,t.name])]),claimant=select(claimForm,'Claimant',unique),subject=select(claimForm,'Succession subject',unique),basis=select(claimForm,'Claim basis',[['descent','Descent'],['designation','Designation'],['marriage','Marriage / alliance'],['custom','Custom'],['other','Other']]),claimId=input(claimForm,'Stable claim ID');
      button(cs,'Record inheritance claim',()=>commitMutation('inheritance.claim_create',{id:claimId.value,claimantCharacterId:claimant.value,subjectCharacterId:subject.value,houseId:claimHouse.value,titleId:claimTitle.value,basis:basis.value},'Inheritance claim recorded.','Could not record claim'));
      const as=section('Succession assessment');
      const assessmentForm=row(as),assessmentHouse=select(assessmentForm,'House',houses.map(h=>[h.id,h.name])),assessmentTitle=select(assessmentForm,'Title (optional)',[['','House-wide assessment'],...titles.map(t=>[t.id,t.name])]),assessmentSubject=select(assessmentForm,'Incumbent / succession subject',unique),jurisdiction=input(assessmentForm,'Jurisdiction');
      button(as,'Assess succession',()=>commitMutation('succession.assess',{houseId:assessmentHouse.value,titleId:assessmentTitle.value,subjectCharacterId:assessmentSubject.value,jurisdiction:jurisdiction.value},'Succession assessment recorded.','Assessment failed'));
      for(const a of assessments.slice().reverse()){const card=el('article',undefined,as,'border:1px solid var(--line,#526273);border-radius:9px;padding:9px;margin:6px 0');el('strong','Assessment · '+a.outcome,card);el('div',(r.housesById[a.houseId]?.name||a.houseId)+' · '+(a.titleId||'house-wide')+' · '+rgsDynastyName(S,a.subjectCharacterId),card,'font-size:12px;opacity:.75');for(const c of a.candidates||[]){el('div',rgsDynastyName(S,c.claimantCharacterId)+' · '+c.outcome+' · '+(c.reasons||[]).join(' '),card,'font-size:12px;margin:5px 0');}}
      const rs=section('Recorded rulings & succession history');
      if(!rulings.length)el('p','No succession rulings recorded. Assessments do not change title holders until a ruling is explicitly recorded.',rs,'opacity:.65');
      for(const ruling of rulings.slice().reverse()){const card=el('article',undefined,rs,'border:1px solid var(--line,#526273);border-radius:9px;padding:9px;margin:6px 0');el('strong',rgsDynastyName(S,ruling.successorCharacterId)+' · '+ruling.decision,card);el('div',(r.housesById[ruling.houseId]?.name||ruling.houseId)+' · '+(ruling.titleId||'house-wide')+' · '+ruling.effectiveAt,card,'font-size:12px;opacity:.75');if(ruling.reason)el('p',ruling.reason,card,'font-size:12px');}
      el('p','Integrity boundaries: house membership is not inferred from ancestry. This release displays recorded house/title/claim links only; it does not create a separate membership database. Succession assessment is provisional and does not transfer a title. Only an explicit recorded ruling changes the title holder.',content,'font-size:11px;opacity:.7;margin-top:12px');
    };
    render();overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove();});overlay.addEventListener('keydown',e=>{if(e.key==='Escape')overlay.remove();});overlay.append(panel);document.body.append(overlay);close.focus();
  }
});
