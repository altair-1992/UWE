// User-authored world modifiers. Imported content is data-only and schema validated.
const UWE_MODIFIER_LIBRARY_KEY = 'uwe_user_world_modifiers_v1';
const UWE_MODIFIER_SCHEMA_VERSION = 1;
const UWE_USER_WORLD_MODIFIERS = loadUweUserWorldModifiers();

function loadUweUserWorldModifiers() {
  try {
    const raw = localStorage.getItem(UWE_MODIFIER_LIBRARY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return {};
    return Object.fromEntries(parsed.filter(item => validateUweUserModifier(item).valid).map(item => [item.id, item]));
  } catch (_) { return {}; }
}
function saveUweUserWorldModifiers(registry = UWE_USER_WORLD_MODIFIERS) {
  try {
    const entries = Object.values(registry);
    if (JSON.stringify(entries).length > 500000) return {ok:false,error:'Modifier library exceeds the 500 KB storage limit.'};
    localStorage.setItem(UWE_MODIFIER_LIBRARY_KEY, JSON.stringify(entries));
    return {ok:true};
  } catch (error) { return {ok:false,error:error?.message || 'Could not save modifier library.'}; }
}
function normalizeUweModifierId(value) {
  return String(value || '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,64);
}
function validateUweUserModifier(raw) {
  const errors = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {valid:false,errors:['Modifier must be an object.']};
  const id = normalizeUweModifierId(raw.id);
  if (!/^[a-z][a-z0-9_-]{1,63}$/.test(id)) errors.push('ID must start with a letter and contain 2–64 letters, numbers, underscores or hyphens.');
  const text = (key,max,required=false) => {
    const value = typeof raw[key] === 'string' ? raw[key].trim() : '';
    if (required && !value) errors.push(`${key} is required.`);
    if (value.length > max) errors.push(`${key} exceeds ${max} characters.`);
    if (/<\s*script|javascript:|on\w+\s*=|<\s*iframe/i.test(value)) errors.push(`${key} contains markup or executable content.`);
    return value;
  };
  const name = text('name',100,true), description = text('description',1000);
  const category = text('category',60) || 'custom';
  const list = (key,max=40) => {
    const value = raw[key] === undefined ? [] : raw[key];
    if (!Array.isArray(value) || value.length > max || value.some(x => typeof x !== 'string' || x.length > 100)) { errors.push(`${key} must be an array of at most ${max} short strings.`); return []; }
    return [...new Set(value.map(x=>x.trim()).filter(Boolean))];
  };
  const compatibleWorlds = raw.compatibleWorlds === undefined ? '*' : raw.compatibleWorlds;
  if (!(compatibleWorlds === '*' || (Array.isArray(compatibleWorlds) && compatibleWorlds.length <= 12 && compatibleWorlds.every(x=>typeof x==='string' && x.length<=64)))) errors.push('compatibleWorlds must be * or an array of foundation IDs.');
  else if(Array.isArray(compatibleWorlds)) for(const world of compatibleWorlds) if(!UWE_WORLD_FOUNDATIONS[world]) errors.push(`Unknown foundation ID: ${world}.`);
  const intensity = ['low','moderate','high','pervasive'].includes(raw.parameters?.intensity) ? raw.parameters.intensity : 'moderate';
  const scope = ['local','regional','global'].includes(raw.parameters?.scope) ? raw.parameters.scope : 'global';
  const addsMechanics = list('addsMechanics',30).map(x=>normalizeUweModifierId(x));
  const ruleDirectives = list('ruleDirectives',20);
  if (ruleDirectives.some(x=>x.length>1200 || /<\s*script|javascript:|on\w+\s*=/i.test(x))) errors.push('Rule directives must be plain text under 1,200 characters each.');
  const conflictsWith = list('conflictsWith'), requires = list('requires'), overrides = list('overrides'), tags = list('tags');
  const compatibilityMode = ['recommended','warning','blocked'].includes(raw.compatibilityMode) ? raw.compatibilityMode : 'warning';
  const categoryGroups = {metaphysical:'metaphysical',magic:'metaphysical',society:'civilization_society',civilization:'civilization_society',institution:'civilization_society',technology:'technology',geography:'geography_environment',politics:'political_economic',economy:'political_economic',species:'supernatural_species',supernatural:'supernatural_species',lineage:'supernatural_species',conflict:'conflict_threats',collapse:'conflict_threats',special:'special_conditions',custom:'special_conditions',virtual:'special_conditions',general:'special_conditions'};
  const categoryGroup = categoryGroups[category.toLowerCase()] || 'special_conditions';
  const result = {id,name,description,category,categoryGroup,type:'world_modifier',source:'user',schemaVersion:UWE_MODIFIER_SCHEMA_VERSION,
    compatibleWorlds:compatibleWorlds === '*' ? '*' : [...compatibleWorlds], compatibilityMode,
    conflictsWith,requires,overrides,tags,addsMechanics,ruleDirectives,creationFields:[],
    parameters:{intensity,scope}, provenance:raw.provenance && typeof raw.provenance==='object' ? {sourceName:String(raw.provenance.sourceName||'').slice(0,120)} : {sourceName:'In-app'} };
  return {valid:errors.length===0,errors,modifier:result};
}
function registerUweUserModifier(raw, {replace=false} = {}) {
  const checked = validateUweUserModifier(raw);
  if (!checked.valid) return checked;
  const id = checked.modifier.id;
  if (UWE_WORLD_MODIFIERS[id] || UWE_STORY_PREMISES[id] || UWE_USER_WORLD_MODIFIERS[id] && !replace) return {valid:false,errors:[`ID collision: ${id}. Choose a different ID or explicitly replace the user modifier.`]};
  const previous = UWE_USER_WORLD_MODIFIERS[id];
  UWE_USER_WORLD_MODIFIERS[id] = checked.modifier;
  const saved = saveUweUserWorldModifiers();
  if (!saved.ok) { if (previous) UWE_USER_WORLD_MODIFIERS[id]=previous; else delete UWE_USER_WORLD_MODIFIERS[id]; return {valid:false,errors:[saved.error]}; }
  return {valid:true,modifier:checked.modifier};
}
function parseUweModifierImport(text, filename='') {
  const source = String(text || '');
  if (source.length > 200000) return {valid:false,errors:['Import file exceeds 200 KB.'],modifiers:[]};
  let parsed;
  try {
    if (/\.json$/i.test(filename) || /^[\[{]/.test(source.trimStart())) {
      parsed = JSON.parse(source);
      if(parsed && !Array.isArray(parsed) && Array.isArray(parsed.modifiers) && parsed.schemaVersion !== UWE_MODIFIER_SCHEMA_VERSION) throw new Error(`Unsupported modifier library schema version: ${parsed.schemaVersion ?? 'missing'}. Expected ${UWE_MODIFIER_SCHEMA_VERSION}.`);
    }
    else {
      // Explicit Markdown template: one modifier per `## Modifier: ID` section;
      // fields are `Name:`, `Description:`, `Category:`, `Compatible worlds:`, `Intensity:`, `Scope:`, `Mechanics:`, `Rules:`, `Requires:`, `Conflicts:`, `Tags:`.
      const sections = source.split(/^##\s+Modifier:\s*/mi).slice(1);
      if (!sections.length) throw new Error('Markdown must use the documented “## Modifier: id” template.');
      parsed = sections.map(section => {
        const lines = section.split(/\r?\n/), id = lines.shift().trim();
        const fields = {};
        for (const line of lines) { const match=line.match(/^\s*([A-Za-z ]+):\s*(.*)$/); if(match) fields[match[1].trim().toLowerCase()]=match[2].trim(); }
        const split = key => (fields[key] || '').split(key === 'rules' ? '|' : ',').map(x=>x.trim()).filter(Boolean);
        return {id,name:fields.name,description:fields.description,category:fields.category,
          compatibleWorlds:fields['compatible worlds'] ? split('compatible worlds') : '*',
          parameters:{intensity:fields.intensity,scope:fields.scope}, addsMechanics:split('mechanics'),ruleDirectives:split('rules'),
          requires:split('requires'),conflictsWith:split('conflicts'),tags:split('tags')};
      });
    }
  } catch (error) { return {valid:false,errors:[`Could not parse import: ${error.message}`],modifiers:[]}; }
  const items = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.modifiers) ? parsed.modifiers : [parsed];
  if (!items.length || items.length>100) return {valid:false,errors:['Import must contain between 1 and 100 modifiers.'],modifiers:[]};
  const checked = items.map(validateUweUserModifier);
  const errors = checked.flatMap((x,i)=>x.errors.map(error=>`Modifier ${i+1}: ${error}`));
  const validModifiers = checked.filter(x=>x.valid).map(x=>x.modifier);
  const ids = validModifiers.map(x=>x.id);
  if (new Set(ids).size !== ids.length) errors.push('Import contains duplicate modifier IDs.');
  for (const id of ids) if (UWE_WORLD_MODIFIERS[id] || UWE_STORY_PREMISES[id]) errors.push(`ID collision with built-in content: ${id}.`);
  const knownRefs = new Set([...Object.keys(UWE_WORLD_MODIFIERS),...Object.keys(UWE_STORY_PREMISES),...Object.keys(UWE_USER_WORLD_MODIFIERS),...ids]);
  for (const item of validModifiers) for (const ref of [...item.requires,...item.conflictsWith,...item.overrides]) if(!knownRefs.has(ref)) errors.push(`${item.name} references unknown modifier or premise ID: ${ref}.`);
  for (const item of validModifiers) if(Array.isArray(item.compatibleWorlds)) for(const world of item.compatibleWorlds) if(!UWE_WORLD_FOUNDATIONS[world]) errors.push(`${item.name} references unknown foundation ID: ${world}.`);
  return {valid:errors.length===0,errors,modifiers:validModifiers};
}
function deleteUweUserModifier(id) {
  if (!UWE_USER_WORLD_MODIFIERS[id]) return {ok:false,error:'User modifier not found.'};
  const dependents=Object.values(UWE_USER_WORLD_MODIFIERS).filter(item=>item.id!==id&&(item.requires||[]).includes(id));
  if(dependents.length) return {ok:false,error:`Cannot delete ${id}; required by ${dependents.map(x=>x.name).join(', ')}.`};
  const previous=UWE_USER_WORLD_MODIFIERS[id]; delete UWE_USER_WORLD_MODIFIERS[id];
  const saved=saveUweUserWorldModifiers(); if(!saved.ok){UWE_USER_WORLD_MODIFIERS[id]=previous;return saved;} return {ok:true};
}

function getUweWorldModifier(id) { return UWE_WORLD_MODIFIERS[id] || UWE_USER_WORLD_MODIFIERS[id] || null; }
