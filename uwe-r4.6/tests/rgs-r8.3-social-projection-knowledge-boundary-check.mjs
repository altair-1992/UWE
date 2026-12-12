import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'engine/relationship-reactions.js'),'utf8');
const characters=new Set(['character:protagonist','npc:target','npc:other']);
const context={
  Date,Math,String,Number,Object,Array,Set,Map,WeakMap,JSON,
  RGS_EMOTION_DIMENSIONS:['stress','anger','fear','grief','joy','hope'],
  RGS_SOCIAL_DIMENSIONS:['affectionDelta','trustDelta','respectDelta','resentmentDelta','fearDelta'],
  rgsEnsureState:S=>S?.rgs||null,
  rgsResolveCharacterId:(_S,id)=>characters.has(id)?{ok:true,id}:{ok:false},
  rgsGetKnowledge:(S,characterId,factId)=>S.rgs.knowledgeById?.[`${characterId}|${factId}`]||null
};
vm.createContext(context);
vm.runInContext(source,context);

const S={t:100,rgs:{
  emotionalStateByCharacterId:{'npc:target':{characterId:'npc:target',stress:72,joy:0}},
  emotionalEffectJournal:{
    e1:{id:'e1',characterId:'npc:target',sourceEventId:'event:public',effects:{stress:10},timestamp:'1'},
    e2:{id:'e2',characterId:'npc:target',sourceEventId:'event:private-other',effects:{stress:20},timestamp:'2'},
    e3:{id:'e3',characterId:'npc:target',sourceEventId:'event:private-viewer',effects:{stress:5},timestamp:'3'},
    e4:{id:'e4',characterId:'npc:target',sourceEventId:'event:secret-unknown',effects:{stress:30},timestamp:'4'},
    e5:{id:'e5',characterId:'npc:target',sourceEventId:'event:secret-known',effects:{stress:7},timestamp:'5'}
  },
  socialDynamicsById:{'character:protagonist|npc:target':{id:'character:protagonist|npc:target',fromCharacterId:'character:protagonist',toCharacterId:'npc:target',trustDelta:100}},
  socialEffectJournal:{
    s1:{id:'s1',fromCharacterId:'character:protagonist',toCharacterId:'npc:target',sourceEventId:'event:public',effects:{trustDelta:5},timestamp:'1'},
    s2:{id:'s2',fromCharacterId:'character:protagonist',toCharacterId:'npc:target',sourceEventId:'event:private-other',effects:{trustDelta:50},timestamp:'2'},
    s3:{id:'s3',fromCharacterId:'character:protagonist',toCharacterId:'npc:target',sourceEventId:'event:private-viewer',effects:{trustDelta:3},timestamp:'3'},
    s4:{id:'s4',fromCharacterId:'character:protagonist',toCharacterId:'npc:target',sourceEventId:'event:secret-unknown',effects:{trustDelta:80},timestamp:'4'},
    s5:{id:'s5',fromCharacterId:'character:protagonist',toCharacterId:'npc:target',sourceEventId:'event:secret-known',effects:{trustDelta:4},timestamp:'5'}
  },
  reactionsById:{
    r1:{id:'r1',characterId:'npc:target',sourceEventId:'event:public',status:'acted',priority:1,createdAt:'1'},
    r2:{id:'r2',characterId:'npc:target',sourceEventId:'event:private-other',status:'acted',priority:2,createdAt:'2'},
    r3:{id:'r3',characterId:'npc:target',sourceEventId:'event:private-viewer',status:'acted',priority:3,createdAt:'3'},
    r4:{id:'r4',characterId:'npc:target',sourceEventId:'event:secret-unknown',status:'acted',priority:4,createdAt:'4'},
    r5:{id:'r5',characterId:'npc:target',sourceEventId:'event:secret-known',status:'acted',priority:5,createdAt:'5'}
  },
  knowledgeById:{'character:protagonist|known-fact':{characterId:'character:protagonist',factId:'known-fact',state:'known'}},
  eventJournal:[
    {id:'event:public',visibility:'public',actorCharacterId:'npc:other',payload:{}},
    {id:'event:private-other',visibility:'private',actorCharacterId:'npc:other',payload:{subjectCharacterId:'npc:other'}},
    {id:'event:private-viewer',visibility:'private',actorCharacterId:'npc:other',payload:{participantCharacterIds:['character:protagonist']}},
    {id:'event:secret-unknown',visibility:'secret',actorCharacterId:'npc:other',payload:{factId:'unknown-fact'}},
    {id:'event:secret-known',visibility:'secret',actorCharacterId:'npc:other',payload:{factId:'known-fact'}}
  ]
}};

const emotional=context.rgsGetEmotionalState(S,'npc:target',{viewerCharacterId:'character:protagonist'});
assert.equal(emotional.stress,22,'viewer sees public, involved-private and known-secret emotional effects only');
assert.equal(context.rgsGetEmotionalState(S,'npc:target').stress,72,'unscoped internal getter preserves authoritative aggregate');

const social=context.rgsGetSocialDynamics(S,'character:protagonist','npc:target',{viewerCharacterId:'character:protagonist'});
assert.equal(social.trustDelta,12,'viewer sees only provenance-visible social effects');
assert.equal(context.rgsGetSocialDynamics(S,'character:protagonist','npc:target').trustDelta,100,'unscoped internal getter preserves authoritative aggregate');

const reactions=context.rgsListReactions(S,{characterId:'npc:target',viewerCharacterId:'character:protagonist'});
assert.deepEqual(reactions.map(x=>x.id).sort(),['r1','r3','r5'],'reaction list hides unrelated private and unknown secret sources');
assert.equal(context.rgsListReactions(S,{characterId:'npc:target'}).length,5,'unscoped internal reaction list remains available');
console.log('PASS RGS R8.3 social consequence and NPC reaction projections enforce viewer knowledge boundaries.');
