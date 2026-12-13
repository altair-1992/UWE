// Shared post-launch character profile editor for protagonists, co-protagonists and companions.
// It edits the same normalized Character schema used by Creation Studio.
Object.assign(app, {
  async editCampaignCharacterProfile(characterId='character:protagonist') {
    const S=this.state;
    if(!S.party||typeof S.party!=='object') S.party={configuration:'single',playerControlled:[],companions:[],companionsEnabled:false};
    const players=Array.isArray(S.party.playerControlled)?S.party.playerControlled:[];
    const companions=Array.isArray(S.party.companions)?S.party.companions:[];
    let target=players.find(item=>item?.id===characterId)||companions.find(item=>item?.id===characterId);
    if(!target&&characterId==='character:protagonist') target=S.char?.characterProfile;
    if(!target) return;
    const profile=normalizeUweCharacter(target,{id:characterId,control:target.control||'player',entityId:target.entityId||''});
    const csv=items=>(Array.isArray(items)?items:[]).map(item=>typeof item==='string'?item:(item.name||item.id||'')).filter(Boolean).join(', ');
    const lines=items=>(Array.isArray(items)?items:[]).map(item=>`${item.name||item.id||''}${item.value!==undefined?`: ${item.value}`:item.rating!==undefined?`: ${item.rating}`:''}`).filter(Boolean).join('\n');
    const attributes=(profile.attributes?.entries||[]).map(item=>`${item.name}: ${item.value??''}`).join('\n');
    const skills=(profile.skills||[]).map(item=>`${item.name} | ${item.proficiency||'Untrained'} | ${item.specialization||''}`).join('\n');
    const potentials=(profile.potential?.entries||[]).map(item=>`${item.name}: ${item.rating||''}`).join('\n');
    const resources=(profile.resources?.entries||[]).map(item=>[item.name,item.category,item.kind,item.quantity??1,item.amount||'',item.unit||''].join(' | ')).join('\n');
    const priorResourceEntries=[...(profile.resources?.entries||[])];
    const backgroundKeys=['familyHistory','educationHistory','socialStanding','previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline'];
    const backgroundHistory=backgroundKeys.map(key=>`${key}: ${Array.isArray(profile.background?.[key])?profile.background[key].map(x=>typeof x==='string'?x:(x.name||x.id||'')).join('; '):profile.background?.[key]||''}`).join('\n');
    const roleBucketFields={
      educationStatuses:{label:'Education / training status',hint:'Schools, academies, apprenticeships, qualifications or student standing.'},
      affiliationStatuses:{label:'Affiliation status',hint:'Membership, rank within an organization, patronage or institutional ties.'},
      socialPositions:{label:'Social position',hint:'Noble status, court position, class, inheritance or recognized social standing.'},
      rankStatuses:{label:'Rank / service status',hint:'Military rank, guild grade, hunter rank, service grade or professional seniority.'},
      characterStatuses:{label:'Character status',hint:'Non-occupational state such as decommissioned, experimental subject or anomalous existence.'},
      narrativeRoles:{label:'Narrative role',hint:'Story-facing identity such as hero, rival, sovereign or irregular.'},
      partyRoles:{label:'Party role',hint:'Functional place in a group, such as vanguard, leader or support.'},
      temporalIdentities:{label:'Temporal identity',hint:'Time-related identity such as duplicate, paradox self or split timeline.'},
      gameplayRoles:{label:'Gameplay role',hint:'Player/system-facing role such as raider, crafter, trader or PvP participant.'}
    };
    const roleBucketFieldsList=Object.entries(roleBucketFields).map(([key,meta])=>({key:`role_${key}`,label:meta.label,value:(profile.roleBuckets?.[key]||[]).join('; '),multiline:true,rows:2,description:meta.hint}));
    const educationRecords=(profile.educationRecords||[]).map(x=>[x.name||x.institution,x.level,x.status,x.mentor,x.start,x.end,x.notes,x.institution||x.name,x.field].join(' | ')).join('\n');
    const serviceRecords=(profile.serviceRecords||[]).map(x=>[x.name||x.organization,x.type,x.rank||x.role,x.status,x.start,x.end,x.notes,x.role].join(' | ')).join('\n');
    const affiliationRecords=(profile.affiliations||[]).map(x=>[x.name,x.type,x.role,x.status,x.loyalty,x.notes].join(' | ')).join('\n');
    const answers=await uiForm(`${profile.identity.name||'Character'} — Profile`,[
      {key:'name',label:'Name',value:profile.identity.name},
      {key:'age',label:'Age',value:profile.identity.age},
      {key:'gender',label:'Gender',value:profile.identity.gender,options:[...new Set([...(Array.isArray(S.worldConfig?.genderOptions||S.worldConfig?.characterOptions?.genderOptions||S.worldConfig?.identity?.genderOptions)?(S.worldConfig?.genderOptions||S.worldConfig?.characterOptions?.genderOptions||S.worldConfig?.identity?.genderOptions):[]).map(String),'Unspecified','Woman','Man','Non-binary','Other','Prefer not to say',profile.identity.gender].filter(Boolean))]},
      {key:'species',label:'Species',value:profile.identity.species,options:[{value:'',label:'Unspecified'},...Object.values(UWE_SPECIES_LIBRARY).map(item=>({value:item.id,label:item.name})),...(profile.identity.species&&!UWE_SPECIES_LIBRARY[profile.identity.species]?[{value:profile.identity.species,label:profile.identity.species}]:[])],optionDescriptions:Object.fromEntries(Object.values(UWE_SPECIES_LIBRARY).map(item=>[item.id,item.description])),description:'Custom species. Define lineage and appearance details in the profile.'},
      {key:'lineage',label:'Lineage',value:profile.identity.lineage},
      {key:'archetypes',label:'Archetypes (comma-separated)',value:csv(profile.archetypes)},
      {key:'professions',label:'Professions (comma-separated)',value:csv(profile.professions)},
      {key:'background',label:'Background',value:profile.background?.notes||'',multiline:true,rows:3},
      {key:'backgroundAI',label:'AI background assistance (optional)',value:'skip',options:[{value:'skip',label:'Do not generate'},{value:'rules',label:'Preview rule-based background consequences'},{value:'generate',label:'Generate a reviewable AI proposal after submitting these edits'}],description:'AI suggestions remain separate until you accept individual fields and consequences.'},
      {key:'backgroundHistory',label:'Structured personal history (field: entries; separate entries with semicolons)',value:backgroundHistory,multiline:true,rows:6,description:'Optional. Supported fields: familyHistory, educationHistory, socialStanding, previousOccupations, previousAffiliations, achievements, failures, secrets, enemies, timeline.'},
      {key:'socialProfileStanding',label:'Social standing',value:profile.socialProfile?.standing||'',multiline:true,rows:2},
      {key:'socialProfileClass',label:'Social class / group',value:profile.socialProfile?.class||''},
      {key:'socialProfileTitle',label:'Social title',value:profile.socialProfile?.title||''},
      {key:'socialProfileInheritance',label:'Inheritance',value:profile.socialProfile?.inheritance||'',multiline:true,rows:2},
      {key:'socialProfileLegalStatus',label:'Legal status',value:profile.socialProfile?.legalStatus||''},
      {key:'socialProfilePositions',label:'Other social positions (semicolon-separated)',value:(profile.socialProfile?.positions||[]).join('; ')},
      {key:'educationRecords',label:'Education records (one per line: Institution | Level | Status | Mentor | Start | End | Notes | Institution name | Field of study)',value:educationRecords,multiline:true,rows:4},
      {key:'serviceRecords',label:'Service / rank records (one per line: Organization | Type | Rank | Status | Start | End | Notes | Role)',value:serviceRecords,multiline:true,rows:4},
      {key:'affiliations',label:'Affiliations (one per line: Organization | Type | Role | Status | Loyalty | Notes)',value:affiliationRecords,multiline:true,rows:4},
      {key:'characterStatuses',label:'Character statuses (semicolon-separated)',value:(profile.characterStatuses||[]).join('; ')},
      {key:'narrativeRoles',label:'Narrative roles (semicolon-separated)',value:(profile.narrativeRoles||[]).join('; ')},
      {key:'partyRoles',label:'Party roles (semicolon-separated)',value:(profile.partyRoles||[]).join('; ')},
      {key:'gameplayRoles',label:'Gameplay roles (semicolon-separated)',value:(profile.gameplayRoles||[]).join('; ')},
      {key:'temporalIdentityKind',label:'Temporal identity',value:profile.temporalIdentity?.kind||''},
      {key:'temporalIdentityOrigin',label:'Temporal origin / context',value:profile.temporalIdentity?.origin||'',multiline:true,rows:2},
      {key:'temporalIdentityEntries',label:'Other temporal identities (semicolon-separated)',value:(profile.temporalIdentity?.entries||[]).join('; ')},
      {key:'temporalIdentityNotes',label:'Temporal identity notes',value:profile.temporalIdentity?.notes||'',multiline:true,rows:2},
      ...roleBucketFieldsList,
      {key:'upbringing',label:'Upbringing',value:profile.upbringingDetails||profile.upbringing||'',multiline:true,rows:2},
      {key:'personality',label:'Personality and behavioural tendencies',value:[profile.personality?.temperament,profile.personality?.notes].filter(Boolean).join('\n'),multiline:true,rows:3},
      {key:'personalityTraits',label:'Personality traits (comma-separated)',value:csv(profile.personality?.traits),multiline:true,rows:2},
      {key:'motivations',label:'Motivations (comma-separated)',value:csv(profile.motivations),multiline:true,rows:2},
      {key:'appearance',label:'Appearance',value:profile.appearance?.description||'',multiline:true,rows:3},
      {key:'attributes',label:'Attributes (one per line: Name: Value)',value:attributes,multiline:true,rows:4},
      {key:'skills',label:'Skills (one per line: Name | Proficiency | Specialization)',value:skills,multiline:true,rows:4},
      {key:'potential',label:'Potential (one per line: Name: Rating)',value:potentials,multiline:true,rows:3},
      {key:'resources',label:'Starting resources (Name | Category | Kind | Quantity | Amount | Unit)',value:resources,multiline:true,rows:4},
      {key:'resourcesNotes',label:'Resource notes',value:profile.resources?.notes||'',multiline:true,rows:2},
      {key:'overviewNotes',label:'Profile notes',value:profile.overviewNotes||'',multiline:true,rows:3}
    ]);
    if(!answers) return;
    const name=String(answers.name||'').trim();
    const age=Number(answers.age);
    if(!name){notify('Character name cannot be empty.','error');return;}
    if(!Number.isFinite(age)||age<0||age>100000){notify('Age must be between 0 and 100,000.','error');return;}
    const slug=value=>String(value||'custom').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,40)||'custom';
    const parseNames=(value,registry)=>String(value||'').split(',').map(x=>x.trim()).filter(Boolean).map(value=>{
      const match=Object.values(registry||{}).find(item=>item.id===value||item.name.toLowerCase()===value.toLowerCase());
      if(match)return match.id;
      const id=`custom_${slug(value)}`;
      return value;
    });
    profile.identity={...profile.identity,name,age:Math.floor(age),gender:String(answers.gender||'Unspecified').slice(0,80),species:String(answers.species||'').slice(0,100),lineage:String(answers.lineage||'').slice(0,120)};
    profile.archetypes=parseNames(answers.archetypes,UWE_CHARACTER_ARCHETYPE_LIBRARY);
    profile.primaryArchetype=profile.archetypes[0]||'';
    profile.professions=String(answers.professions||'').split(',').map(x=>x.trim()).filter(Boolean).map(value=>{
      const match=Object.values(UWE_PROFESSION_LIBRARY).find(item=>item.id===value||item.name.toLowerCase()===value.toLowerCase());
      return match?{id:match.id,name:match.name,status:'current'}:{id:`custom_${slug(value)}`,name:value,status:'current'};
    });
    profile.background={...(profile.background||{}),notes:String(answers.background||'').slice(0,3000)};
    for(const line of String(answers.backgroundHistory||'').split('\n')){
      const split=line.indexOf(':');if(split<1)continue;
      const key=line.slice(0,split).trim();if(!backgroundKeys.includes(key))continue;
      const value=line.slice(split+1).trim();
      profile.background[key]=['previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline'].includes(key)?value.split(';').map(x=>x.trim()).filter(Boolean):value;
    }
    profile.socialProfile={...(profile.socialProfile||{}),standing:String(answers.socialProfileStanding||'').slice(0,500),class:String(answers.socialProfileClass||'').slice(0,120),title:String(answers.socialProfileTitle||'').slice(0,120),inheritance:String(answers.socialProfileInheritance||'').slice(0,300),legalStatus:String(answers.socialProfileLegalStatus||'').slice(0,120),positions:String(answers.socialProfilePositions||'').split(';').map(x=>x.trim()).filter(Boolean),notes:profile.socialProfile?.notes||''};
    const parseRecordLines=(raw,fields,kind)=>String(raw||'').split('\n').map((line,index)=>{const values=line.split('|').map(x=>x.trim());if(!values.some(Boolean))return null;const record=Object.fromEntries(fields.map((field,i)=>[field,values[i]||'']));record.id=profile[kind]?.find(old=>String(old.name||'').toLowerCase()===String(record.name||'').toLowerCase())?.id||`${kind}_${index+1}_${slug(record.name||'record')}`;return record;}).filter(Boolean);
    profile.educationRecords=parseRecordLines(answers.educationRecords,['name','level','status','mentor','start','end','notes','institution','field'],'educationRecords').map(row=>({...row,institution:row.institution||row.name}));
    profile.serviceRecords=parseRecordLines(answers.serviceRecords,['name','type','rank','status','start','end','notes','role'],'serviceRecords').map(row=>({...row,organization:row.name,role:row.role||row.rank}));
    // Relationships are edited only in the canonical Relationship Network; preserve existing profile data here.\n    profile.affiliations=String(answers.affiliations||'').split('\n').map((line,index)=>{const [name,type,role,status,loyalty,notes]=line.split('|').map(x=>x.trim());if(!name)return null;const old=profile.affiliations?.find(item=>item.name.toLowerCase()===name.toLowerCase());return {...(old||{}),id:old?.id||`affiliation_${index+1}_${slug(name)}`,name,type:type||'Other',role:role||'',status:status||'Member',loyalty:loyalty||'',notes:notes||''};}).filter(Boolean);
    profile.characterStatuses=String(answers.characterStatuses||'').split(';').map(x=>x.trim()).filter(Boolean);
    profile.narrativeRoles=String(answers.narrativeRoles||'').split(';').map(x=>x.trim()).filter(Boolean);
    profile.partyRoles=String(answers.partyRoles||'').split(';').map(x=>x.trim()).filter(Boolean);
    profile.gameplayRoles=String(answers.gameplayRoles||'').split(';').map(x=>x.trim()).filter(Boolean);
    profile.temporalIdentity={...(profile.temporalIdentity||{}),kind:String(answers.temporalIdentityKind||''),origin:String(answers.temporalIdentityOrigin||''),entries:String(answers.temporalIdentityEntries||'').split(';').map(x=>x.trim()).filter(Boolean),notes:String(answers.temporalIdentityNotes||'')};
    profile.roleBuckets=profile.roleBuckets||{};
    for(const key of Object.keys(roleBucketFields))profile.roleBuckets[key]=String(answers[`role_${key}`]||'').split(';').map(x=>x.trim()).filter(Boolean).slice(0,60);
    profile.upbringingDetails=String(answers.upbringing||'').slice(0,2000);
    profile.personality={...(profile.personality||{}),temperament:String(answers.personality||'').split('\n')[0].slice(0,160),notes:String(answers.personality||'').slice(0,2000),traits:parseNames(answers.personalityTraits,UWE_PERSONALITY_TRAIT_LIBRARY)};
    profile.motivations=parseNames(answers.motivations,UWE_MOTIVATION_LIBRARY);
    profile.appearance={...(profile.appearance||{}),description:String(answers.appearance||'').slice(0,2000)};
    profile.attributes={...(profile.attributes||{}),entries:String(answers.attributes||'').split('\n').map((line,index)=>{
      const [fieldName,...rest]=line.split(':');const fieldValue=rest.join(':').trim();const cleanName=fieldName.trim();if(!cleanName)return null;
      const old=profile.attributes.entries?.find(item=>item.name.toLowerCase()===cleanName.toLowerCase());
      return {id:old?.id||`edited_attribute_${slug(cleanName)}`,name:cleanName,category:old?.category||'Custom',value:fieldValue,unit:old?.unit||'',description:old?.description||''};
    }).filter(Boolean)};
    profile.skills=String(answers.skills||'').split('\n').map(line=>{
      const [rawName,rawLevel,rawSpecialization]=line.split('|').map(x=>x.trim());if(!rawName)return null;
      const match=Object.values(UWE_SKILL_LIBRARY).find(item=>item.id===rawName||item.name.toLowerCase()===rawName.toLowerCase());
      const level=UWE_SKILL_PROFICIENCY_LEVELS.includes(rawLevel)?rawLevel:'Novice';
      return {id:match?.id||`custom_${slug(rawName)}`,name:match?.name||rawName,category:match?.category||'Custom',proficiency:level,experience:'',specialization:rawSpecialization||'',linkedAttributes:[],notes:''};
    }).filter(Boolean);
    profile.potential={...(profile.potential||{}),entries:String(answers.potential||'').split('\n').map(line=>{
      const [rawName,...rest]=line.split(':');const itemName=rawName.trim();if(!itemName)return null;
      const old=profile.potential.entries?.find(item=>item.name.toLowerCase()===itemName.toLowerCase());
      return {id:old?.id||`edited_potential_${slug(itemName)}`,name:itemName,category:old?.category||'Custom',rating:rest.join(':').trim(),notes:old?.notes||''};
    }).filter(Boolean)};
    profile.resources ||= {entries:[],notes:''};
    profile.resources.notes=String(answers.resourcesNotes||'').slice(0,3000);
    profile.resources.entries=String(answers.resources||'').split('\n').map(line=>{
      const [rawName,rawCategory,rawKind,rawQuantity,rawAmount,rawUnit]=line.split('|').map(x=>x.trim());
      if(!rawName)return null;
      const old=profile.resources.entries.find(item=>item.name.toLowerCase()===rawName.toLowerCase());
      const category=rawCategory||old?.category||'Custom';
      const kind=['currency','possession','asset','influence','privilege','information','obligation'].includes(rawKind)?rawKind:(old?.kind||'possession');
      return {...(old||{}),id:old?.id||`edited_resource_${slug(rawName)}`,name:rawName,category,kind,quantity:Math.max(0,Number(rawQuantity)||0),amount:rawAmount||'',unit:rawUnit||''};
    }).filter(Boolean);
    profile.overviewNotes=String(answers.overviewNotes||'').slice(0,3000);
    if(answers.backgroundAI!=='skip'){
      try{
        const proposal=answers.backgroundAI==='rules'?buildUweBackgroundProposalFromRules(profile):await requestUweBackgroundProposal(profile,{foundation:S.worldConfig?.id||S.worldConfig?.genre,premise:S.worldConfig?.description,direction:'Extend the existing history without contradicting or overwriting established character facts.'});
        const reviewed=await reviewUweBackgroundProposal(proposal,async(field,value)=>requestUweBackgroundFieldProposal(profile,field,value,{direction:'Preserve all accepted facts and regenerate only this field.'}));
        if(reviewed)Object.assign(profile,applyUweBackgroundProposalToProfile(profile,reviewed));
      }catch(error){notify(error?.message||'Background proposal failed; existing profile edits will still be saved.','error');}
    }
    const updated=normalizeUweCharacter(profile,{id:characterId,control:profile.control,entityId:profile.entityId});
    if(characterId==='character:protagonist'||players[0]?.id==='character:protagonist'){
      S.char.characterProfile=updated;S.char.name=updated.identity.name;S.char.age0=updated.identity.age;S.char.gender=updated.identity.gender;S.char.appearance=updated.appearance.description;
      S.char.persona ||= {};S.char.persona.archetype=UWE_CHARACTER_ARCHETYPE_LIBRARY[updated.archetypes[0]]?.name||updated.archetypes[0]||S.char.persona.archetype||'';S.char.persona.profession=updated.professions[0]?.name||S.char.persona.profession||'';
      S.char.persona.temperament=updated.personality.temperament||S.char.persona.temperament||'';S.char.persona.ambition=UWE_MOTIVATION_LIBRARY[updated.motivations[0]]?.name||updated.motivations[0]||S.char.persona.ambition||'';
      if(players[0])players[0]=updated;
      S.char.res ||= {};
      for(const oldResource of priorResourceEntries)if(oldResource.kind==='currency')delete S.char.res[`currency_${slug(oldResource.id||oldResource.name)}`];
      S.inventory ||= {items:[],techniques:[]};S.inventory.items ||= [];
      S.economy ||= {assets:[],marketMood:'Balanced'};S.economy.assets ||= [];
      S.inventory.items=S.inventory.items.filter(item=>!item.sourceResourceId);
      S.economy.assets=S.economy.assets.filter(item=>!item.sourceResourceId);
      for(const resource of updated.resources.entries){
        const id=String(resource.id||`resource_${slug(resource.name)}`);
        if(resource.kind==='currency'){
          const amount=Number(String(resource.amount||'').replace(/,/g,''));
          if(Number.isFinite(amount))S.char.res[`currency_${slug(id)}`]=amount;
        } else if(resource.kind==='asset') {
          S.economy.assets.push({id,name:resource.name,kind:resource.category||'Asset',ownership:resource.ownership||'Owned',value:resource.value||'',incomePerCycle:Number(resource.income)||0,upkeepPerCycle:Number(resource.upkeep)||0,description:resource.description||'',notes:resource.notes||'',sourceResourceId:id});
        } else if(['possession','information'].includes(resource.kind)) {
          S.inventory.items.push({id,name:resource.name,category:resource.category,qty:Math.max(0,Number(resource.quantity)||0),description:resource.description||'',notes:resource.notes||'',kind:resource.kind,condition:resource.condition||'',equipped:false,sourceResourceId:id});
        }
      }
    } else {
      const playerIndex=players.findIndex(item=>item.id===characterId);
      const companionIndex=companions.findIndex(item=>item.id===characterId);
      const dossier=updated.entityId?S.npcRecords?.[updated.entityId]:null;
      if(dossier){
        const snapshot=clone(S);
        const revision=Math.max(0,Number(S.campaignEvents?.revision)||0);
        const minute=Math.max(0,Math.floor(Number(S.t)||0));
        const eventId=`manual-npc-profile:${stableNameSlug(updated.entityId,'npc')}:${minute}:${revision}`;
        const updates={
          name:updated.identity.name,age:updated.identity.age,ageBase:updated.identity.age,
          ageAnchorMinute:minute,gender:updated.identity.gender,species:updated.identity.species||'',
          appearance:updated.appearance.description||'',
          personality:updated.personality.temperament||updated.personality.notes||'',
          ambition:updated.motivations.map(id=>UWE_MOTIVATION_LIBRARY[id]?.name||id).join(', '),
          background:updated.background.notes||'',
          abilities:updated.skills.map(item=>item.name).join(', '),
          faction:updated.affiliations.map(item=>item.name).join(', '),
          updatedClock:formatClock(S,S.t||0)
        };
        try{
          const queued=queueCampaignEvent(S,{id:eventId,type:'gameplay.npc_profile_editor_sync',minute,actorId:'character:protagonist',participantIds:['character:protagonist',updated.entityId],visibility:'private',consequence:{type:'gameplay.patch.batch',payload:{operations:[{type:'npc.dossier_update',payload:{npcId:updated.entityId,updates,characterProfile:updated}}]}}});
          if(!queued?.ok)throw new Error(queued?.reason||'event_queue_rejected');
          const applied=processCampaignEvent(S,eventId);
          if(!applied?.ok)throw new Error(applied?.reason||'event_processing_rejected');
        }catch(error){this.state=snapshot;notify(`NPC profile update failed: ${error?.message||error}. The unsaved change was rolled back.`,'error');return;}
      }
      if(playerIndex>=0)players[playerIndex]=updated;
      if(companionIndex>=0)companions[companionIndex]=updated;
    }
    await this.save();this.paint();notify(`${updated.identity.name}'s character profile updated.`,'success');
  }
});
