// RGS R7.7 — campaign integrity audit viewer.
Object.assign(app,{
 openRgsIntegrityAudit(characterId){
  const S=this.state;
  if(typeof rgsRunIntegrityAudit!=='function'){notify('RGS integrity audit is unavailable.','error');return;}
  const result=rgsRunIntegrityAudit(S,{timestamp:S?.t??0});
  const overlay=document.createElement('div');Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'10030',background:'rgba(0,0,0,.78)',display:'flex',alignItems:'center',justifyContent:'center',padding:'10px'});
  const panel=document.createElement('section');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','RGS integrity audit');Object.assign(panel.style,{width:'min(900px,100%)',maxHeight:'90vh',overflow:'auto',background:'var(--panel,#17212d)',color:'var(--text,#eef3f8)',border:'1px solid var(--line,#526273)',borderRadius:'14px',padding:'16px'});
  const head=document.createElement('div');head.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:10px';const title=document.createElement('h2');title.textContent='RGS Integration & Consistency Audit';title.style.margin='0';const close=document.createElement('button');close.type='button';close.className='btn';close.textContent='Close';close.addEventListener('click',()=>overlay.remove());head.append(title,close);panel.append(head);
  const summary=document.createElement('p');summary.style.cssText='padding:10px;border-radius:8px;background:var(--bg,#101820)';summary.textContent='Revision '+(result.revision??'—')+' · '+result.summary.errors+' errors · '+result.summary.warnings+' warnings · '+result.summary.checkedRecords+' records checked · '+(result.ok?'No blocking integrity errors':'Integrity errors found');panel.append(summary);
  const hint=document.createElement('p');hint.textContent='Read-only audit. No campaign records are changed, migrated, deleted or automatically repaired.';hint.style.cssText='font-size:12px;opacity:.75';panel.append(hint);
  if(!result.findings.length){const clean=document.createElement('p');clean.textContent='No inconsistencies detected in the audited RGS records.';panel.append(clean);}
  for(const item of result.findings){const row=document.createElement('article');row.style.cssText='padding:9px;margin:7px 0;border:1px solid var(--line,#526273);border-radius:8px';const label=document.createElement('strong');label.textContent='['+item.severity.toUpperCase()+'] '+item.code;const detail=document.createElement('div');detail.textContent=item.recordType+(item.recordId?' · '+item.recordId:'')+' — '+item.message;detail.style.cssText='font-size:13px;margin-top:4px;overflow-wrap:anywhere';row.append(label,detail);panel.append(row);}
  overlay.addEventListener('click',event=>{if(event.target===overlay)overlay.remove();});overlay.addEventListener('keydown',event=>{if(event.key==='Escape')overlay.remove();});overlay.append(panel);document.body.append(overlay);close.focus();
 }
});
