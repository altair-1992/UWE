// Deterministic, review-first background consequence proposals.
// These are suggestions only; callers must explicitly accept them into character data.
const UWE_BACKGROUND_CONSEQUENCE_RULES = {
  noble_house:{contacts:[['Family steward','A household representative may know the family’s affairs.']],obligations:[['Family duty','An unresolved family expectation or responsibility.']],assets:[['Family keepsake','A modest inherited or family-linked possession.']]},
  academy:{contacts:[['Former instructor','A teacher or academic contact from the character’s education.']],assets:[['Academic credentials','Records or credentials that may establish education.']]},
  apprenticeship:{contacts:[['Former mentor','A craft or trade mentor who helped train the character.']],obligations:[['Apprenticeship obligation','A remaining duty, fee or promise connected to training.']]},
  military_service:{contacts:[['Former comrade','A person who served alongside the character.']],obligations:[['Service obligation','A prior duty, contract or unresolved service matter.']]},
  veteran:{contacts:[['War-time contact','A former comrade, medic or civilian contact from the conflict.']],obligations:[['Unresolved wartime matter','A promise, missing person or unresolved consequence from the conflict.']]},
  criminal_past:{contacts:[['Underworld contact','A former associate who may still recognize the character.']],obligations:[['Old criminal debt','An unresolved debt, favor or exposure risk.']]},
  refugee:{contacts:[['Displacement contact','Someone connected to the character’s departure or former home.']],obligations:[['Unresolved displacement','A lost home, missing person or unsettled claim.']]},
  orphan:{contacts:[['Early-life connection','Someone who knew the character before the campaign.']]},
  religious:{contacts:[['Religious mentor','A teacher, caretaker or member of the institution.']],obligations:[['Religious duty','A vow, service expectation or unresolved institutional duty.']]},
  wealthy:{assets:[['Inherited valuables','A limited asset or keepsake connected to the character’s upbringing.']]},
  poverty:{obligations:[['Old hardship or debt','A personal debt, family burden or unresolved material need.']]},
  experiment:{contacts:[['Facility contact','A researcher, technician, escaped subject or investigator connected to the origin.']],obligations:[['Origin investigation','An unresolved question or threat connected to the character’s creation or treatment.']]},
  supernatural:{contacts:[['Unusual-world contact','A witness, guide or entity connected to the supernatural influence.']]},
  rural:{contacts:[['Home-community contact','A neighbor, local leader or family friend from the character’s home.']]},
  urban:{contacts:[['City contact','A former neighbor, local worker or community connection.']]},
  wilderness:{contacts:[['Wilderness guide','A hunter, guide or community member from the character’s early life.']]}
};

function buildUweBackgroundConsequenceProposals(profile={}, options={}) {
  const background=profile.background&&typeof profile.background==='object'?profile.background:{};
  const selected=Array.isArray(background.entries)?background.entries:[];
  const ids=selected.map(value=>String(typeof value==='string'?value:value?.id||value?.name||'').toLowerCase());
  const existingNames=new Set([
    ...(Array.isArray(profile.relationships)?profile.relationships:[]).map(x=>String(x?.name||'').toLowerCase()),
    ...(Array.isArray(profile.affiliations)?profile.affiliations:[]).map(x=>String(x?.name||'').toLowerCase()),
    ...(Array.isArray(profile.resources?.entries)?profile.resources.entries:[]).map(x=>String(x?.name||'').toLowerCase())
  ].filter(Boolean));
  const proposals=[];
  const push=(type,title,description,source)=>{
    const key=`${type}:${title.toLowerCase()}`;
    if(existingNames.has(title.toLowerCase())||proposals.some(item=>item.key===key))return;
    proposals.push({id:`background_${type}_${proposals.length+1}`,key,type,title,description,source,selected:false});
  };
  for(const id of ids){
    const rule=UWE_BACKGROUND_CONSEQUENCE_RULES[id];if(!rule)continue;
    for(const [title,description] of rule.contacts||[])push('contact',title,description,id);
    for(const [title,description] of rule.obligations||[])push('obligation',title,description,id);
    for(const [title,description] of rule.assets||[])push('asset',title,description,id);
  }
  const formerAffiliations=Array.isArray(background.previousAffiliations)?background.previousAffiliations:[];
  for(const raw of formerAffiliations){
    const name=String(typeof raw==='string'?raw:raw?.name||'').trim();
    if(name)push('affiliation',`Former member: ${name}`,`A prior organizational connection. Confirm its exact nature and whether it still matters.`,name);
  }
  const enemies=Array.isArray(background.enemies)?background.enemies:[];
  for(const raw of enemies){const name=String(typeof raw==='string'?raw:raw?.name||'').trim();if(name)push('rivalry',name,`A named adversary or unresolved rivalry from the character’s history.`,name);}
  return proposals.slice(0,40);
}
