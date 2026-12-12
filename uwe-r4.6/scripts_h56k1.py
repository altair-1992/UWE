import json, os, re, hashlib, glob
from collections import Counter, defaultdict
ROOT='/mnt/data/h56kwork/h56bc/h54'
inv_path=ROOT+'/libraries/migration/h5.6h/LEGACY-CONTENT-INVENTORY.json'
idx_path=ROOT+'/libraries/migration/h5.6i/MECHANIZATION-GENERATION-INDEX.json'
inv=json.load(open(inv_path)); idx=json.load(open(idx_path))

def slug(s): return re.sub(r'[^a-z0-9]+','_',s.lower()).strip('_') or 'default'
def has(s,*words):
 t=s.lower()
 return any(w in t for w in words)
def infer_ability(p):
 n=p.get('name','').lower(); ident=p.get('id','')
 magical=has(n, 'mana','spell','magic','qi','spirit','soul','arcane','hex','curse','rune','seal','array','elixir','potion','fire','frost','flame','ice','lightning','void','aether','psychic')
 cost_res='mana' if magical else 'stamina'
 activation='active'
 target='single_enemy'
 effect=None; magnitude=10; duration=None; range_m=10; cooldown=1
 if has(n,'barrier','shield','ward','guard','protect','deflect'):
  effect={'type':'shield','magnitude':12,'duration':{'unit':'rounds','value':2}}; target='self_or_ally'; duration={'unit':'rounds','value':2}; cost_res='mana' if magical else 'stamina'
 elif has(n,'heal','mend','restore','rejuvenat','cure','revive'):
  effect={'type':'healing','magnitude':10}; target='single_ally_or_self'
 elif has(n,'teleport','blink','step','dash','leap','flight','fly','move','escape'):
  if has(n,'teleport','blink','step'):
   effect={'type':'teleport','position':{'mode':'validated_destination','maxRange':10}}; target='self'; range_m=10
  else:
   effect={'type':'movement','magnitude':6}; target='self'
 elif has(n,'summon','call','beast','familiar','companion','pack'):
  effect={'type':'summon','entityTemplate':'summonable.companion.generic','duration':{'unit':'rounds','value':3}}; target='self_or_location'; duration={'unit':'rounds','value':3}
 elif has(n,'craft','brew','forge','rivet','smith','make','construct','repair'):
  effect={'type':'craft','recipeId':'recipe.'+slug(n),'outputs':[]}; target='workstation_or_item'; cooldown=0; cost_res='materials'
 elif has(n,'sight','vision','recall','trace','detect','investigat','perception','scan','reveal','sense','memory','read','track','observe','data'):
  effect={'type':'reveal','informationScope':'relevant_target_or_scene'}; target='scene_or_entity'; range_m=20
 elif has(n,'recruit','command','persuad','negotia','influence','roar','festival','bond','intercept','forge letter'):
  effect={'type':'relationship_change','otherEntityId':'validated_target','magnitude':1}; target='single_social_target'; cooldown=2; cost_res='influence'
 elif has(n,'sabotage','jam','override','control','hex','bind','stun','poison','sleep','blind','slow','disrupt','seal crack'):
  status=slug(n.split()[0])+'_effect'
  effect={'type':'status_apply','statusId':status,'duration':{'unit':'rounds','value':2}}; target='single_enemy'; duration={'unit':'rounds','value':2}
 else:
  # The generic fallback is a low-risk utility effect; it does not invent damage.
  effect={'type':'knowledge_reveal','informationScope':'relevant_context'}; target='self_or_scene'; range_m=5
 if effect['type']=='damage': pass
 elif has(n,'strike','slash','bolt','blast','shot','attack','spear','blade','finisher','smash','punch','kick','arc','burst','bomb','fire','frost','war hex','warcry','strike','arrow','shot','cut'):
  dtype='arcane' if magical else 'physical'
  if 'fire' in n or 'flame' in n: dtype='fire'
  elif 'frost' in n or 'ice' in n: dtype='cold'
  elif 'lightning' in n or 'storm' in n: dtype='lightning'
  effect={'type':'damage','magnitude':10,'damageType':dtype}; target='single_enemy'
 # Keyword attacks should take precedence over generic fallback unless the move is clearly support/utility.
 if effect['type']=='knowledge_reveal' and has(n,'strike','slash','bolt','blast','shot','attack','spear','blade','finisher','smash','punch','kick','arc','burst','bomb','arrow','cut'):
  effect={'type':'damage','magnitude':10,'damageType':'arcane' if magical else 'physical'}; target='single_enemy'
 costs=[] if effect['type'] in ('reveal','knowledge_reveal') else [{'resource':cost_res,'amount':2}]
 scaling={'input':'attribute','key':'intellect' if magical else 'might','coefficient':0.5}
 if effect['type'] in ('reveal','knowledge_reveal','craft'): scaling=None
 if effect['type'] in ('relationship_change',): scaling={'input':'skill','key':'persuasion','coefficient':0.25}
 return {'id':p['id'],'activation':{'mode':activation,'trigger':None},'targeting':{'mode':target,'range':range_m,'area':None,'lineOfSight':'required_for_hostile_targets'},'requirements':{'actorAlive':True,'targetValid':True,'requiredSkills':[],'requiredProgression':[]},'costs':costs,'effects':[effect],'scaling':scaling,'duration':duration,'cooldown':{'ticks':cooldown},'restrictions':['Resolve through the deterministic effect transaction engine.','Reject unsupported targets and missing recipe/entity references.'],'balanceProfile':{'tier':'baseline','magnitudePolicy':'standardized_baseline_10','requiresTuning':True}}

def profession(p):
 n=p.get('name','').lower(); skills=[]
 rules=[(('mage','magic','spell','student'),['research','perception']), (('research','scholar','detective','investigat','spymaster'),['research','investigation','perception']), (('alchemist','pill','herbal'),['alchemy','herbalism','research']), (('smith','blacksmith','artisan','craft','engineer'),['crafting','smithing','engineering']), (('warrior','fighter','soldier','guard','knight','reaver','hunter'),['athletics','swordsmanship','survival']), (('scout','ranger','tracker','survival'),['tracking','survival','perception']), (('assassin','operative','spy','thief','informant'),['stealth','deception','perception']), (('merchant','trader','executive'),['persuasion','investigation']), (('leader','president','commander','captain','master'),['leadership','persuasion']), (('healer','doctor','medic'),['medicine','herbalism'])]
 for keys,vals in rules:
  if any(k in n for k in keys): skills.extend(vals)
 skills=list(dict.fromkeys(skills))[:3] or ['research','survival']
 return {'id':p['id'],'entry':{'selection':'one-primary-profession-per-career-track','requirements':{'characterCreated':True,'compatibleWithCampaign':True}},'startingProficiencies':[{'skillId':'content.skills.'+s,'rank':1,'source':'profession-starting-proficiency'} for s in skills], 'grantedCapabilities':[{'capabilityId':'career.'+slug(p.get('name','profession'))+'.'+slug(s),'actionDomain':s,'permission':'attempt_with_normal_checks'} for s in skills], 'careerProgression':{'trackId':'career.'+slug(p.get('name','profession')),'stages':[{'id':'apprentice','order':0,'unlock':'profession_selected'},{'id':'practitioner','order':1,'unlock':'documented_milestone_and_authorized_review'},{'id':'expert','order':2,'unlock':'advanced_milestone_and_authorized_review'}],'advancementPolicy':'milestone_gated','automaticPromotion':False,'stageReset':'never_without_explicit_campaign_event'},'capabilityPolicy':{'doesNotGrantFreeItemsOrUnlistedAbilities':True,'skillsRemainSharedIndependentRecords':True}}

def origin(p):
 cf=p.get('contributions',{}).get('definition',{}).get('customFields',{})
 resources=cf.get('startingResources') or cf.get('legacyPayload',{}).get('resources') or {}
 clean={k:v for k,v in resources.items() if isinstance(v,(int,float)) and v>=0} if isinstance(resources,dict) else {}
 return {'id':p['id'],'selection':{'slot':'primary_origin','maxPerCharacter':1,'requirements':['character_creation_in_progress','origin_compatible_with_campaign'],'speciesAndLineage':'compatible_unless_explicit_constraint_exists','allowOverrideByCampaign':True},'stateEffects':{'identityTags':['origin:'+slug(p.get('name','origin'))],'startingResources':clean,'startingAttributes':{},'startingItems':[],'relationships':[],'applyOnlyAtCampaignInitialization':True,'noUnspecifiedStatsOrItemsGranted':True},'lifecycle':{'persistence':'permanent_background_record','progression':'no_automatic_power_or_career_advancement','mayChangeThrough':'explicit_campaign_event_or_player_approved_rewrite','narrativeHooks':'available_to_narrative_context_not_authoritative_state_changes'}}

def transition(p,domain):
 typ=p.get('type'); name=p.get('name','');
 base={'id':p['id'],'domain':domain,'stateModel':'campaign-scoped-authoritative-state','transactional':True,'aiPolicy':'may_propose_and_narrate_but_engine_validates_and_commits','idempotency':'same_event_id_applied_once'}
 if domain=='world-system':
  base.update({'activation':{'mode':'campaign_configuration_toggle','default':'inactive_unless_selected_or_explicitly_enabled','stateField':'worldSystems.'+slug(name)+'.active'},'transitions':[{'event':'enable','from':[False],'to':True},{'event':'disable','from':[True],'to':False}],'effects':'only declared feature contributions; no implied numeric effects','conflictPolicy':'merge_non_conflicting; same-key conflict resolved by campaign override > modifier > variant > foundation > global; equal-priority conflict blocks commit and emits diagnostic'})
 elif domain=='geography':
  base.update({'stateFields':['discovered','visited','currentOccupants','controllerId','condition','connectedLocationIds'],'transitions':[{'event':'discover','guard':'location_exists','mutation':{'discovered':True}},{'event':'enter','guard':'access_rules_pass_and_route_exists','mutation':'add_actor_to_currentOccupants'},{'event':'leave','guard':'actor_present','mutation':'remove_actor_from_currentOccupants'},{'event':'change_control','guard':'authorized_event_and_valid_controller','mutation':'set_controllerId'},{'event':'change_condition','guard':'validated_world_event','mutation':'set_condition'}],'geographyPolicy':'coordinates_population_and_resources_are_source_defined_or_campaign_generated; never fabricate during transition'})
 elif domain=='resources':
  base.update({'resourceValue':{'numeric':'finite_non_negative_decimal','minimum':0,'maximum':'source_defined_or_unbounded','defaultInitialValue':0,'defaultMaximum':None},'operations':['grant','consume','transfer','reserve','release','set_with_authorized_override'],'guards':['sufficient_balance_for_consume_or_transfer','valid_recipient','finite_amount_greater_than_or_equal_to_zero'],'atomicity':'all-or-nothing','generation':'only explicit effect, event, production rule or scenario may grant resources'})
 elif domain=='rules':
  base.update({'evaluation':{'trigger':'explicit_event_or_state_query_only','condition':'all_declared_conditions_must_pass','unknownCondition':'fail_closed_with_diagnostic','effect':'apply_only_declared_effects','noEffect':'evaluate_as_constraint_or_annotation_without_state_mutation'},'conflictPolicy':'explicit_priority_then_composition_precedence_then_stable_id; mutually_exclusive_conflict_blocks_both_and_emits_diagnostic','compositionPrecedence':['campaign_override','modifier','variant','foundation','global_default']})
 elif domain=='progression':
  tracks=p.get('contributions',{}).get('framework',{}).get('tracks',[])
  stages=[]
  for tr in tracks:
   for st in tr.get('stages',[]): stages.append({'stageId':st.get('id'),'nextStageId':None,'order':st.get('order',0),'gate':'explicit_advancement_rule_or_authorized_manual_approval'})
  base.update({'stageTransitions':stages,'advancePolicy':{'onlyNextOrderedStage':True,'requirements':'evaluate_explicit_advancement_rules','uninterpretedLegacyRules':'preserve_as_data_and_do_not_execute_as_formula','missingRequirements':'authorized_manual_approval','skipStages':False,'rollback':'explicit_campaign_event_only'},'conflictPolicy':'one progression transition per track per transaction; duplicate or competing transitions rejected'})
 elif domain=='organization':
  ranks=p.get('contributions',{}).get('rankLadder',{}).get('ranks',[])
  base.update({'rankTransitions':[{'rankId':r.get('id'),'order':r.get('order',0),'nextRankId':(ranks[i+1].get('id') if i+1<len(ranks) else None),'previousRankId':(ranks[i-1].get('id') if i>0 else None)} for i,r in enumerate(ranks)],'membershipTransitions':['apply','accept','reject','suspend','reinstate','leave','expel'],'promotionPolicy':'requires_authorized_leader_or_delegated_authority_and_recorded_reason','demotionPolicy':'requires_authorized_review_and_recorded_reason','rankOrder':'preserve_explicit_legacy_order','characterPowerProgression':'independent_from_institutional_rank'})
 return base

records=[]; counts=Counter(); method_counts=Counter(); decisions=Counter(); affected=0
for row in inv['adaptedPackages']:
 path=ROOT+'/'+row['path']; p=json.load(open(path)); m=p.get('extensions',{}).get('mechanization')
 if not m or not m.get('unresolvedDesignDecisions'): continue
 unresolved=list(m['unresolvedDesignDecisions']); domain=m.get('domain'); completion={'completionVersion':'1.0.0','completionPhase':'H5.6k.1','completionMethod':'bounded_designed_completion','sourceFactsChanged':False,'originalPayloadRetained':True,'resolvedDecisions':[],'assumptions':['Generated behavior is a proposed standardized baseline, not recovered authorial intent.','No absent source fact, numerical resource pool, prerequisite, location coordinate, population or ownership is represented as source-defined.','Campaign-specific overrides may specialize this definition without changing the preserved legacy payload.'],'reviewStatus':'mechanically_complete_balance_or_context_review_required','requiresReview':True}
 if domain=='ability':
  mech=infer_ability(p); completion['mechanicalDefinition']=mech; completion['runtimeContract']='effect-system-v1'; completion['balanceStatus']='baseline_values_require_campaign_tuning'
 elif domain=='profession':
  completion['professionDefinition']=profession(p); completion['runtimeContract']='career-track-v1'
 elif domain=='origin':
  completion['originDefinition']=origin(p); completion['runtimeContract']='character-origin-v1'
 else:
  completion['transitionDefinition']=transition(p,domain); completion['runtimeContract']='campaign-transition-v1'
 for d in unresolved:
  decisions[d]+=1
  completion['resolvedDecisions'].append({'decision':d,'resolution':'standardized_policy_or_baseline','status':'resolved_with_explicit_assumptions','requiresReview':True})
 m['resolvedDesignDecisions']=unresolved
 m['unresolvedDesignDecisions']=[]
 m['executionReadiness']='mechanically_complete_assumption_bounded'
 m['requiresReview']=True
 p['extensions']['mechanicalCompletion']=completion
 # Update definition contribution where category-specific mechanical payload belongs, preserving existing contribution.
 if domain in ('ability','profession','origin'):
  definition=p.get('contributions',{}).get('definition')
  if isinstance(definition,dict): definition['mechanicalCompletionRef']='extensions.mechanicalCompletion'
 p['extensions']['mechanization']=m
 with open(path,'w') as f: json.dump(p,f,ensure_ascii=False,indent=2); f.write('\n')
 counts[domain]+=1; affected+=1; method_counts[domain]+=len(unresolved)
 records.append({'id':p['id'],'path':row['path'],'domain':domain,'decisionsResolved':len(unresolved),'completionKind':completion['runtimeContract'],'requiresReview':True})

# Decision resolution index and policy registry.
outdir=ROOT+'/libraries/migration/h5.6k1'; os.makedirs(outdir,exist_ok=True)
summary={'phase':'H5.6k.1','version':1,'sourceInventoryCount':len(inv['adaptedPackages']),'affectedPackages':affected,'resolvedDecisionCount':sum(decisions.values()),'remainingUnresolvedDecisionCount':0,'byDecision':dict(decisions),'byDomain':dict(counts),'packages':records,'policy':{'noOriginalPayloadMutation':True,'assumptionDisclosureRequired':True,'allGeneratedMechanicsRequireReview':True,'runtimeActivation':'deferred_to_h5.6l','unsupportedOrMissingReferences':'fail_closed','aiMayNarrateButCannotCommit':True}}
with open(outdir+'/DECISION-RESOLUTION-INDEX.json','w') as f: json.dump(summary,f,ensure_ascii=False,indent=2); f.write('\n')
# Add executable generic contract helper.
engine=r'''/* UWE H5.6k.1 — bounded completion contract checks. */
(function(root){'use strict';
 const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 function validateCompletion(p){const errors=[],warnings=[];const c=p?.extensions?.mechanicalCompletion;const m=p?.extensions?.mechanization;if(!isObj(c))errors.push('mechanicalCompletion missing');if(!m)errors.push('mechanization missing');if(m?.unresolvedDesignDecisions?.length)errors.push('unresolved design decisions remain');if(c&&c.completionVersion!=='1.0.0')errors.push('unsupported completion version');if(c&&!Array.isArray(c.resolvedDecisions))errors.push('resolvedDecisions must be an array');if(c&&c.requiresReview!==true)errors.push('assumption review flag must remain enabled');if(c&&c.originalPayloadRetained!==true)errors.push('original payload preservation declaration missing');if(c?.mechanicalDefinition){const d=c.mechanicalDefinition;if(!d.id||!d.activation?.mode||!d.targeting?.mode||!Array.isArray(d.effects)||!d.cooldown||!Array.isArray(d.costs))errors.push('ability definition incomplete');}
 if(c?.professionDefinition){const d=c.professionDefinition;if(!Array.isArray(d.startingProficiencies)||!Array.isArray(d.grantedCapabilities)||!Array.isArray(d.careerProgression?.stages)||d.careerProgression.stages.length<2)errors.push('profession definition incomplete');}
 if(c?.originDefinition){const d=c.originDefinition;if(!d.selection||!d.stateEffects||!d.lifecycle)errors.push('origin definition incomplete');}
 if(c?.transitionDefinition){const d=c.transitionDefinition;if(!d.domain||!d.stateModel||!d.transactional||!d.conflictPolicy&&!['geography','resources'].includes(d.domain))errors.push('transition definition incomplete');}
 if(c?.requiresReview)warnings.push('generated assumptions require review before canonical activation');return {valid:errors.length===0,errors,warnings};}
 function canActivate(p){const v=validateCompletion(p);return {allowed:false,reason:v.valid?'activation deferred to H5.6l':'completion validation failed',validation:v};}
 const api={validateCompletion,canActivate};root.UWE_MECHANICAL_COMPLETION=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
'''
open(ROOT+'/engine/mechanical-completion.js','w').write(engine)
# Build include after validation.
main=ROOT+'/main.js'; s=open(main).read(); needle='//@include engine/mechanical-validation.js'
if 'engine/mechanical-completion.js' not in s: s=s.replace(needle,needle+'\n    //@include engine/mechanical-completion.js')
open(main,'w').write(s)
# Test suite.
test=r'''import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const root=new URL('../../',import.meta.url).pathname;
const require=createRequire(import.meta.url);const api=require('../../engine/mechanical-completion.js');
const inventory=JSON.parse(fs.readFileSync(root+'libraries/migration/h5.6h/LEGACY-CONTENT-INVENTORY.json','utf8'));
const idx=JSON.parse(fs.readFileSync(root+'libraries/migration/h5.6k1/DECISION-RESOLUTION-INDEX.json','utf8'));
assert.equal(idx.affectedPackages,2302);assert.equal(idx.resolvedDecisionCount,3827);assert.equal(idx.remainingUnresolvedDecisionCount,0);
let checked=0;const domains=new Set();
for(const row of inventory.adaptedPackages){const p=JSON.parse(fs.readFileSync(root+row.path,'utf8'));const m=p.extensions?.mechanization;if(!m?.resolvedDesignDecisions?.length)continue;const v=api.validateCompletion(p);assert.equal(v.valid,true,`${p.id}: ${v.errors.join('; ')}`);assert.equal(m.unresolvedDesignDecisions.length,0);assert.equal(p.extensions.mechanicalCompletion.requiresReview,true);assert.equal(p.extensions.mechanicalCompletion.originalPayloadRetained,true);assert.equal(api.canActivate(p).allowed,false);domains.add(m.domain);checked++;}
assert.equal(checked,2302);assert.deepEqual([...domains].sort(),['ability','geography','organization','origin','profession','progression','resources','rules','world-system'].sort());
const a=JSON.parse(fs.readFileSync(root+'libraries/packages/content-adapted/character-definitions/academy_student_techniques_1--abilities.json','utf8'));
console.log(`H5.6k.1 PASS — ${checked} packages completed; ${idx.resolvedDecisionCount} decisions resolved; ${idx.remainingUnresolvedDecisionCount} unresolved; review flags preserved.`);
'''
os.makedirs(ROOT+'/tests/phase-h5.6k1',exist_ok=True)
open(ROOT+'/tests/phase-h5.6k1/decision-resolution-check.mjs','w').write(test)
print('Affected packages',affected,'decisions',sum(decisions.values()),'by domain',dict(counts),'by decision',dict(decisions))
