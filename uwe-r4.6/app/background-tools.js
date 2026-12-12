// Phase E — shared review-first background generation and consequence tools.
// AI output is always an editable proposal; it never mutates a character directly.
function parseUweBackgroundJSON(raw) {
  const text=String(raw||'').trim();
  const fenced=text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate=fenced?fenced[1].trim():text;
  const start=candidate.indexOf('{'),end=candidate.lastIndexOf('}');
  if(start<0||end<=start)throw new Error('The model did not return a JSON character background.');
  return JSON.parse(candidate.slice(start,end+1));
}

function normalizeUweBackgroundProposal(raw={}, source='ai') {
  const text=(value,max=2000)=>String(value??'').trim().slice(0,max);
  const list=value=>Array.isArray(value)?value.map(item=>text(typeof item==='string'?item:item?.name||item?.description||'',500)).filter(Boolean).slice(0,20):[];
  const fields={
    familyHistory:text(raw.familyHistory),educationHistory:text(raw.educationHistory),socialStanding:text(raw.socialStanding,1000),
    previousOccupations:list(raw.previousOccupations),previousAffiliations:list(raw.previousAffiliations),
    achievements:list(raw.achievements),failures:list(raw.failures),secrets:list(raw.secrets),enemies:list(raw.enemies),timeline:list(raw.timeline)
  };
  const consequences=[];
  const add=(type,items)=>list(items).forEach((value,index)=>consequences.push({id:`${source}_${type}_${index+1}`,type,title:value,description:'Review and define the exact details before accepting.',source,selected:false}));
  add('contact',raw.contacts);add('obligation',raw.obligations);add('asset',raw.assets);add('affiliation',raw.affiliations);
  return {source,notes:text(raw.backgroundNotes),fields,consequences:consequences.slice(0,40),selectedFields:Object.fromEntries(Object.keys(fields).map(key=>[key,false])),lockedFields:Object.fromEntries(Object.keys(fields).map(key=>[key,false]))};
}

function buildUweBackgroundProposalFromRules(profile={}) {
  const consequences=typeof buildUweBackgroundConsequenceProposals==='function'?buildUweBackgroundConsequenceProposals(profile):[];
  return {source:'rules',notes:'',fields:{},consequences,selectedFields:{}};
}

async function requestUweBackgroundProposal(profile={}, context={}) {
  if(!app.getEffectiveModel?.('narration'))throw new Error('Configure an AI provider and narration model in Settings before generating a character background.');
  const world=typeof getWorld==='function'?getWorld(app.state):{};
  const system=[
    'You are a character-background designer for a customizable world simulation RPG.',
    'Return ONLY valid JSON. Do not use markdown fences or commentary.',
    'Do not contradict the supplied character facts. Do not invent mechanics, ranks, powers or guaranteed resources.',
    'Keep suggestions coherent with the world foundation and premise. Leave irrelevant fields as empty strings or empty arrays.',
    'Return this schema: {"backgroundNotes":"","familyHistory":"","educationHistory":"","socialStanding":"","previousOccupations":[],"previousAffiliations":[],"achievements":[],"failures":[],"secrets":[],"enemies":[],"timeline":[],"contacts":[],"obligations":[],"assets":[],"affiliations":[]}.',
    'Contacts, obligations, assets and affiliations are suggestions only. Use concise names, no more than 5 per array. Keep history plausible and distinct from existing relationships and affiliations.'
  ].join('\n');
  const user={world:{name:world?.name||'',genre:world?.genre||'',foundation:context.foundation||'',premise:context.premise||world?.description||'',rules:world?.defaultRules||''},character:{identity:profile.identity||{},archetypes:profile.archetypes||[],professions:profile.professions||[],background:profile.background||{},upbringing:profile.upbringing||'',upbringingDetails:profile.upbringingDetails||'',personality:profile.personality||{},motivations:profile.motivations||[],relationships:(profile.relationships||[]).map(x=>({name:x.name,type:x.type})),affiliations:(profile.affiliations||[]).map(x=>({name:x.name,type:x.type,role:x.role})),existingResources:(profile.resources?.entries||[]).map(x=>x.name)},direction:String(context.direction||'Create a grounded, nuanced, playable personal history.').slice(0,1200),lockedFields:Array.isArray(context.lockedFields)?context.lockedFields:[]};
  const result=await app.callTextModel('narration',system,[{role:'user',content:JSON.stringify(user)}],2600,null,{disableThinking:true});
  if(!result?.text)throw new Error('The AI returned an empty character background proposal.');
  return normalizeUweBackgroundProposal(parseUweBackgroundJSON(result.text),'ai');
}

async function requestUweBackgroundFieldProposal(profile,fieldKey,currentValue,context={}) {
  const allowed=new Set(['backgroundNotes','familyHistory','educationHistory','socialStanding','previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline']);
  if(!allowed.has(fieldKey))throw new Error('This background field cannot be regenerated.');
  if(!app.getEffectiveModel?.('narration'))throw new Error('Configure an AI provider and narration model in Settings first.');
  const isList=['previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline'].includes(fieldKey);
  const system=`You are revising exactly one field in a character background. Return ONLY JSON in the form {\"value\":${isList?'[]':'\"\"'}}. Respect the supplied world and character facts. Do not change other fields, add mechanics, or contradict existing facts. Keep the value concise. ${isList?'Return an array of short strings.':'Return a single string.'}`;
  const user={field:fieldKey,currentValue,character:profile,world:typeof getWorld==='function'?{name:getWorld(app.state)?.name,genre:getWorld(app.state)?.genre,description:getWorld(app.state)?.description}: {},direction:String(context.direction||'Improve clarity and distinctiveness without changing established facts.')};
  const result=await app.callTextModel('narration',system,[{role:'user',content:JSON.stringify(user)}],700,null,{disableThinking:true});
  if(!result?.text)throw new Error('The model returned an empty field proposal.');
  const data=parseUweBackgroundJSON(result.text);
  if(isList)return Array.isArray(data.value)?data.value.map(x=>String(x||'').trim()).filter(Boolean).slice(0,20):[];
  return String(data.value||'').trim().slice(0,2000);
}

function applyUweBackgroundProposalToProfile(profile,proposal) {
  const target=profile&&typeof profile==='object'?profile:{};
  target.background=target.background&&typeof target.background==='object'?target.background:{};
  const selected=proposal?.selectedFields||{};
  for(const [key,value] of Object.entries(proposal?.fields||{})){
    if(!selected[key])continue;
    if(Array.isArray(value))target.background[key]=[...new Set([...(Array.isArray(target.background[key])?target.background[key]:[]),...value])];
    else if(String(value||'').trim())target.background[key]=String(value).trim();
  }
  if(proposal?.notes&&selected.backgroundNotes)target.background.notes=[target.background.notes,proposal.notes].filter(Boolean).join('\n\n').slice(0,3000);
  if(selected.socialStanding&&target.background.socialStanding){target.socialProfile=target.socialProfile&&typeof target.socialProfile==='object'?target.socialProfile:{};target.socialProfile.standing=target.background.socialStanding;target.identity=target.identity&&typeof target.identity==='object'?target.identity:{};target.identity.socialStatus=target.background.socialStanding;}
  target.relationships=Array.isArray(target.relationships)?target.relationships:[];
  target.affiliations=Array.isArray(target.affiliations)?target.affiliations:[];
  target.resources=target.resources&&typeof target.resources==='object'?target.resources:{entries:[],notes:''};
  target.resources.entries=Array.isArray(target.resources.entries)?target.resources.entries:[];
  for(const item of proposal?.consequences||[]){
    if(!item.selected)continue;
    const name=String(item.title||'').trim();if(!name)continue;
    if(item.type==='contact'&&!target.relationships.some(x=>String(x.name||'').toLowerCase()===name.toLowerCase()))target.relationships.push({id:`background_contact_${target.relationships.length+1}_${Date.now()}`,name,type:'Other',role:'Background contact',strength:30,trust:'Unspecified',description:item.description||'Suggested by character background; details require confirmation.'});
    else if(item.type==='affiliation'&&!target.affiliations.some(x=>String(x.name||'').toLowerCase()===name.toLowerCase()))target.affiliations.push({id:`background_affiliation_${target.affiliations.length+1}_${Date.now()}`,name,type:'Other',role:'Former connection',status:'Former',loyalty:'Unspecified',notes:item.description||''});
    else if(['obligation','asset'].includes(item.type)&&!target.resources.entries.some(x=>String(x.name||'').toLowerCase()===name.toLowerCase()))target.resources.entries.push({id:`background_${item.type}_${target.resources.entries.length+1}_${Date.now()}`,name,category:item.type==='asset'?'Asset':'Obligation',kind:item.type==='asset'?'asset':'obligation',quantity:1,amount:'',unit:'',description:item.description||'Suggested by character background; confirm details before play.'});
    else if(item.type==='rivalry'&&!target.relationships.some(x=>String(x.name||'').toLowerCase()===name.toLowerCase()))target.relationships.push({id:`background_rival_${target.relationships.length+1}_${Date.now()}`,name,type:'Rival',role:'Historical adversary',strength:45,trust:'Distrustful',description:item.description||''});
  }
  return typeof normalizeUweCharacter==='function'?normalizeUweCharacter(target,{id:target.id,control:target.control,entityId:target.entityId}):target;
}

function buildUweProfileFromCreationDraft(draft={}) {
  const details=draft.characterBackgroundDetails||{};
  const parseLines=value=>String(value||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  return {id:'character:protagonist',control:'player',identity:{name:draft.name,age:draft.age,gender:draft.gender,species:draft.species,lineage:draft.lineage,nationality:draft.nationality,civilization:draft.civilization,birthplace:draft.birthplace,residence:draft.residence,socialStatus:draft.socialStatus,legalIdentity:draft.legalIdentity},appearance:draft.characterAppearance&&typeof draft.characterAppearance==='object'?{...draft.characterAppearance}:{description:draft.appearance||''},archetypes:draft.characterArchetypes||[],professions:draft.characterProfessions||[],background:{entries:draft.backgroundEntries||[],notes:draft.backgroundNotes||'',...Object.fromEntries(Object.entries(details).map(([key,value])=>[key,['previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline'].includes(key)?parseLines(value):value]))},upbringing:draft.upbringing,upbringingDetails:draft.upbringingDetails,personality:draft.characterPersonality||{},motivations:draft.characterMotivations||[],relationships:draft.characterRelationships||[],affiliations:draft.characterAffiliations||[],resources:draft.characterResources||{entries:[],notes:''},socialProfile:draft.characterSocialProfile||{standing:draft.socialStatus||'',positions:[]},educationRecords:draft.characterEducationRecords||[],serviceRecords:draft.characterServiceRecords||[],characterStatuses:draft.characterStatuses||[],narrativeRoles:draft.characterNarrativeRoles||[],partyRoles:draft.characterPartyRoles||[],temporalIdentity:draft.characterTemporalIdentity||{},gameplayRoles:draft.characterGameplayRoles||[]};
}

function applyUweBackgroundProposalToDraft(draft,proposal) {
  const profile=buildUweProfileFromCreationDraft(draft);
  const updated=applyUweBackgroundProposalToProfile(profile,proposal);
  draft.backgroundNotes=updated.background.notes||draft.backgroundNotes||'';
  draft.characterBackgroundDetails=draft.characterBackgroundDetails||{};
  for(const key of ['familyHistory','educationHistory','socialStanding','previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline']){
    const value=updated.background[key];draft.characterBackgroundDetails[key]=Array.isArray(value)?value.join('\n'):String(value||'');
  }
  draft.characterRelationships=updated.relationships;draft.characterAffiliations=updated.affiliations;draft.characterResources=updated.resources;draft.characterSocialProfile=updated.socialProfile;draft.characterEducationRecords=updated.educationRecords;draft.characterServiceRecords=updated.serviceRecords;draft.characterStatuses=updated.characterStatuses;draft.characterNarrativeRoles=updated.narrativeRoles;draft.characterPartyRoles=updated.partyRoles;draft.characterTemporalIdentity=updated.temporalIdentity;draft.characterGameplayRoles=updated.gameplayRoles;
}

function renderUweBackgroundProposalPanel(proposal,onAccept,onReject,onRegenerate) {
  if(!proposal)return null;
  const box=h('section',{class:'card uwe-background-proposal'},h('div',{class:'hdr-kicker'},proposal.source==='ai'?'AI-GENERATED BACKGROUND PROPOSAL':'BACKGROUND CONSEQUENCE PREVIEW'),h('p',{class:'m'},'Nothing is applied until you accept it. Select individual history fields and consequences; edit accepted details afterward.' ) );
  const fieldLabels={backgroundNotes:'Background summary',familyHistory:'Family history',educationHistory:'Education and mentors',socialStanding:'Social standing',previousOccupations:'Previous occupations',previousAffiliations:'Previous affiliations',achievements:'Achievements',failures:'Failures and losses',secrets:'Secrets',enemies:'Enemies and rivalries',timeline:'Life timeline'};
  for(const [key,value] of Object.entries(proposal.fields||{})){
    if(!(Array.isArray(value)?value.length:String(value||'').trim()))continue;
    const row=h('div',{class:'uwe-proposal-row'});const check=h('input',{type:'checkbox',checked:!!proposal.selectedFields?.[key],onchange:e=>{proposal.selectedFields[key]=e.target.checked;}});const locked=!!proposal.lockedFields?.[key];
    const editor=h('textarea',{rows:Array.isArray(value)?3:2,value:Array.isArray(value)?value.join('\n'):value,oninput:e=>{proposal.fields[key]=Array.isArray(value)?e.target.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean):e.target.value;}});
    const lock=h('label',{class:'uwe-proposal-lock'},h('input',{type:'checkbox',checked:locked,onchange:e=>{proposal.lockedFields[key]=e.target.checked;}}),'Lock');
    const regenerate=onRegenerate&&proposal.source==='ai'?h('button',{type:'button',class:'btn sm g',disabled:locked,onclick:async()=>{try{const next=await onRegenerate(key,proposal.fields[key]);proposal.fields[key]=next;editor.value=Array.isArray(next)?next.join('\n'):next;}catch(error){notify(error?.message||'Field regeneration failed.','error');}}},'Regenerate field'):null;
    row.append(check,h('div',{class:'uwe-proposal-field'},h('strong',{},fieldLabels[key]||key),editor,h('div',{class:'uwe-proposal-field-actions'},lock,regenerate)));box.append(row);
  }
  if(proposal.notes){const row=h('div',{class:'uwe-proposal-row'});const check=h('input',{type:'checkbox',checked:!!proposal.selectedFields?.backgroundNotes,onchange:e=>{proposal.selectedFields.backgroundNotes=e.target.checked;}});const editor=h('textarea',{rows:3,value:proposal.notes,oninput:e=>{proposal.notes=e.target.value;}});row.append(check,h('div',{class:'uwe-proposal-field'},h('strong',{},'Background summary'),editor));box.append(row);}
  if(proposal.consequences?.length){box.append(h('h4',{},`Suggested consequences (${proposal.consequences.length})`));for(const item of proposal.consequences){const row=h('label',{class:'uwe-proposal-row'});const check=h('input',{type:'checkbox',checked:!!item.selected,onchange:e=>{item.selected=e.target.checked;}});row.append(check,h('span',{},h('strong',{},`${item.type}: ${item.title}`),h('small',{},item.description||'')));box.append(row);}}
  box.append(h('div',{class:'uw-toolbar'},h('button',{type:'button',class:'btn sm',onclick:onAccept},'Accept selected'),h('button',{type:'button',class:'btn g sm',onclick:onReject},'Discard proposal')));
  return box;
}

function renderUweStructuredIdentityEditor(profile,onChange=()=>{}) {
  profile.socialProfile=profile.socialProfile&&typeof profile.socialProfile==='object'?profile.socialProfile:{positions:[]};
  profile.socialProfile.positions=Array.isArray(profile.socialProfile.positions)?profile.socialProfile.positions:[];
  profile.educationRecords=Array.isArray(profile.educationRecords)?profile.educationRecords:[];
  profile.serviceRecords=Array.isArray(profile.serviceRecords)?profile.serviceRecords:[];
  profile.characterStatuses=Array.isArray(profile.characterStatuses)?profile.characterStatuses:[];
  profile.narrativeRoles=Array.isArray(profile.narrativeRoles)?profile.narrativeRoles:[];
  profile.partyRoles=Array.isArray(profile.partyRoles)?profile.partyRoles:[];
  profile.gameplayRoles=Array.isArray(profile.gameplayRoles)?profile.gameplayRoles:[];
  profile.temporalIdentity=profile.temporalIdentity&&typeof profile.temporalIdentity==='object'?profile.temporalIdentity:{entries:[]};
  profile.temporalIdentity.entries=Array.isArray(profile.temporalIdentity.entries)?profile.temporalIdentity.entries:[];
  const update=()=>onChange(profile);
  const input=(label,value,set,placeholder='')=>h('label',{},label,h('input',{value:value||'',placeholder,oninput:e=>{set(e.target.value);update();}}));
  const textarea=(label,value,set)=>h('label',{},label,h('textarea',{rows:'2',value:value||'',oninput:e=>{set(e.target.value);update();}}));
  const educationRows=profile.educationRecords.map((item,index)=>h('article',{class:'uwe-character-record'},h('div',{class:'uwe-character-record-head'},h('strong',{},item.name||item.level||`Education ${index+1}`),h('button',{type:'button',class:'btn sm danger',onclick:()=>{profile.educationRecords.splice(index,1);update();app.paint();}},'Remove')),h('div',{class:'uwe-companion-fields'},input('Institution / mentor',item.name,v=>item.name=v),input('Level / qualification',item.level,v=>item.level=v),input('Status',item.status,v=>item.status=v,'Current, completed, former…'),input('Mentor',item.mentor,v=>item.mentor=v),input('Start',item.start,v=>item.start=v),input('End',item.end,v=>item.end=v),textarea('Notes',item.notes,v=>item.notes=v))));
  const serviceRows=profile.serviceRecords.map((item,index)=>h('article',{class:'uwe-character-record'},h('div',{class:'uwe-character-record-head'},h('strong',{},item.name||item.role||`Service ${index+1}`),h('button',{type:'button',class:'btn sm danger',onclick:()=>{profile.serviceRecords.splice(index,1);update();app.paint();}},'Remove')),h('div',{class:'uwe-companion-fields'},input('Organization',item.name,v=>item.name=v),input('Service type',item.type,v=>item.type=v,'Military, guild, civil service…'),input('Rank / grade',item.role,v=>item.role=v),input('Status',item.status,v=>item.status=v,'Active, former, reserve…'),input('Start',item.start,v=>item.start=v),input('End',item.end,v=>item.end=v),textarea('Notes',item.notes,v=>item.notes=v))));
  return h('details',{class:'uw-sec uwe-structured-identity'},h('summary',{},'Social standing, education & service records'),h('p',{class:'m'},'These are structured records, separate from occupation and archetype. Leave unknown or irrelevant details empty.'),
    h('div',{class:'uwe-companion-fields'},input('Social standing',profile.socialProfile.standing,v=>profile.socialProfile.standing=v),input('Class / social group',profile.socialProfile.class,v=>profile.socialProfile.class=v),input('Title',profile.socialProfile.title,v=>profile.socialProfile.title=v),input('Inheritance',profile.socialProfile.inheritance,v=>profile.socialProfile.inheritance=v),input('Legal status',profile.socialProfile.legalStatus,v=>profile.socialProfile.legalStatus=v),input('Other social positions',profile.socialProfile.positions.join('; '),v=>profile.socialProfile.positions=v.split(';').map(x=>x.trim()).filter(Boolean)),textarea('Social notes',profile.socialProfile.notes,v=>profile.socialProfile.notes=v)),
    h('div',{class:'uwe-character-record-head'},h('strong',{},`Education records · ${profile.educationRecords.length}`),h('button',{type:'button',class:'btn sm g',onclick:()=>{profile.educationRecords.push({id:`education_${Date.now()}`,name:'',level:'',status:'Unspecified',mentor:'',start:'',end:'',notes:''});update();app.paint();}},'＋ Add education')),educationRows.length?h('div',{class:'uwe-character-record-list'},...educationRows):h('p',{class:'m'},'No education records.'),
    h('div',{class:'uwe-character-record-head'},h('strong',{},`Service / rank records · ${profile.serviceRecords.length}`),h('button',{type:'button',class:'btn sm g',onclick:()=>{profile.serviceRecords.push({id:`service_${Date.now()}`,name:'',type:'Other',role:'',status:'Unspecified',start:'',end:'',notes:''});update();app.paint();}},'＋ Add service / rank')),serviceRows.length?h('div',{class:'uwe-character-record-list'},...serviceRows):h('p',{class:'m'},'No service or rank records.'),
    h('div',{class:'uwe-companion-fields'},input('Character statuses',profile.characterStatuses.join('; '),v=>profile.characterStatuses=v.split(';').map(x=>x.trim()).filter(Boolean)),input('Narrative roles',profile.narrativeRoles.join('; '),v=>profile.narrativeRoles=v.split(';').map(x=>x.trim()).filter(Boolean)),input('Party roles',profile.partyRoles.join('; '),v=>profile.partyRoles=v.split(';').map(x=>x.trim()).filter(Boolean)),input('Gameplay roles',profile.gameplayRoles.join('; '),v=>profile.gameplayRoles=v.split(';').map(x=>x.trim()).filter(Boolean)),input('Temporal identity / nature',profile.temporalIdentity.kind,v=>profile.temporalIdentity.kind=v),input('Temporal origin / context',profile.temporalIdentity.origin,v=>profile.temporalIdentity.origin=v),input('Temporal identity notes',profile.temporalIdentity.notes,v=>profile.temporalIdentity.notes=v),input('Other temporal identities',profile.temporalIdentity.entries.join('; '),v=>profile.temporalIdentity.entries=v.split(';').map(x=>x.trim()).filter(Boolean)))
  );
}

function syncUweStructuredIdentityToDraft(draft,profile) {
  const identity=profile.identity||{};
  for(const key of ['name','age','gender','species','lineage','nationality','civilization','birthplace','residence','socialStatus','legalIdentity'])if(identity[key]!==undefined)draft[key]=identity[key];
  if(profile.appearance&&typeof profile.appearance==='object')draft.characterAppearance={...(draft.characterAppearance||{}),...profile.appearance};
  if(profile.background&&typeof profile.background==='object'){
    draft.backgroundEntries=Array.isArray(profile.background.entries)?[...new Set(profile.background.entries.map(item=>typeof item==='string'?item:item?.id).filter(Boolean))]:(draft.backgroundEntries||[]);
    if(profile.background.notes!==undefined)draft.backgroundNotes=String(profile.background.notes||'');
    draft.characterBackgroundDetails=draft.characterBackgroundDetails||{};
    for(const key of ['familyHistory','educationHistory','socialStanding','previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline'])if(profile.background[key]!==undefined)draft.characterBackgroundDetails[key]=Array.isArray(profile.background[key])?profile.background[key].map(item=>typeof item==='string'?item:item?.name||'').filter(Boolean).join('\n'):String(profile.background[key]||'');
  }
  if(profile.upbringing!==undefined)draft.upbringing=profile.upbringing;
  if(profile.upbringingDetails!==undefined)draft.upbringingDetails=profile.upbringingDetails;
  draft.characterSocialProfile=profile.socialProfile;draft.characterEducationRecords=profile.educationRecords;draft.characterServiceRecords=profile.serviceRecords;draft.characterStatuses=profile.characterStatuses;draft.characterNarrativeRoles=profile.narrativeRoles;draft.characterPartyRoles=profile.partyRoles;draft.characterTemporalIdentity=profile.temporalIdentity;draft.characterGameplayRoles=profile.gameplayRoles;
}

function reviewUweBackgroundProposal(proposal,onRegenerate) {
  return new Promise(resolve=>{
    const close=value=>{overlay.remove();resolve(value);};
    const panel=renderUweBackgroundProposalPanel(proposal,()=>close(proposal),()=>close(null),onRegenerate);
    const overlay=h('div',{class:'uwe-modal-ov',onclick:e=>{if(e.target===overlay)close(null);}},h('div',{class:'uwe-modal uwe-background-review-modal',role:'dialog','aria-modal':'true'},h('div',{class:'uwe-modal-title'},'Review character background proposal'),panel));
    document.body.append(overlay);
  });
}
