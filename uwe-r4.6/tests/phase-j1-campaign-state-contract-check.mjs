import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const stateSource=fs.readFileSync(path.join(root,'engine/state.js'),'utf8');
const contractSource=fs.readFileSync(path.join(root,'engine/campaign-state-contract.js'),'utf8');
const context={console,Math,Number,String,Object,Array,Set,Map,JSON,structuredClone};
vm.createContext(context);
vm.runInContext(stateSource,context,{filename:'state.js'});
vm.runInContext(contractSource+'\nglobalThis.__api={normalizeCampaignStateVersion,validateUweCampaignStateContract,getUweCampaignStateOwnership,UWE_CAMPAIGN_STATE_OWNERSHIP,UWE_CAMPAIGN_STATE_PROJECTIONS,UWE_CAMPAIGN_STATE_SCHEMA_VERSION};',context,{filename:'campaign-state-contract.js'});
const api=context.__api;

assert.equal(api.UWE_CAMPAIGN_STATE_SCHEMA_VERSION,1);
const legacy={t:120};
assert.equal(api.normalizeCampaignStateVersion(legacy),legacy);
assert.equal(legacy.campaignStateVersion,1,'legacy campaign state receives the current schema version');
const current={campaignStateVersion:1,t:0};
api.normalizeCampaignStateVersion(current);
assert.equal(current.campaignStateVersion,1);
assert.throws(()=>api.normalizeCampaignStateVersion({campaignStateVersion:2}),/newer than this runtime supports/);

const valid={
  campaignStateVersion:1,t:120,n:4,
  worldConfig:{calendar:{minutesPerDay:1440,daysPerYear:365,startYear:1000}},
  char:{id:'character:protagonist',name:'Mira'},
  party:{playerControlled:[],companions:[]},
  rgs:{schemaVersion:4,relationshipsById:{},eventJournal:[]},
  worldSim:{lastSimulatedMinute:60,events:[],history:[]},
  npcRecords:{},rel:{},socialLinks:[],
  inventory:{items:[],techniques:[]},economy:{assets:[]},atlas:{places:{},routes:[]}
};
const preCampaign={campaignStateVersion:1,t:0,n:0,worldConfig:{calendar:{minutesPerDay:1440,daysPerYear:365}},worldSim:{lastSimulatedMinute:0}};
const preCampaignResult=api.validateUweCampaignStateContract(preCampaign);
assert.equal(preCampaignResult.valid,true,'pre-campaign setup may exist before protagonist creation');
assert.ok(Array.from(preCampaignResult.issues).some(issue=>issue.code==='campaign_state.pre_campaign'&&issue.level==='warning'));
assert.equal(api.validateUweCampaignStateContract({...preCampaign,char:null}).valid,false,'an explicitly malformed protagonist remains invalid');
const before=structuredClone(valid);
const result=api.validateUweCampaignStateContract(valid);
assert.equal(result.valid,true);
assert.equal(result.canonicalRoot,'S');
assert.deepEqual(Array.from(result.issues),[]);
assert.deepEqual(valid,before,'validation is read-only and does not normalize or mutate state');

const ahead=api.validateUweCampaignStateContract({...valid,worldSim:{lastSimulatedMinute:180}});
assert.equal(ahead.valid,true,'a cursor ahead of the clock is a migration warning, not a destructive blocker');
assert.ok(Array.from(ahead.issues).some(issue=>issue.code==='campaign_state.simulation_cursor_ahead'&&issue.level==='warning'));
const invalid=api.validateUweCampaignStateContract({...valid,t:-1,worldConfig:null,char:null});
assert.equal(invalid.valid,false);
assert.ok(Array.from(invalid.issues).some(issue=>issue.code==='campaign_state.clock'));
assert.ok(Array.from(invalid.issues).some(issue=>issue.code==='campaign_state.world_config'));
assert.ok(Array.from(invalid.issues).some(issue=>issue.code==='campaign_state.protagonist'));

assert.equal(api.getUweCampaignStateOwnership('t').authority,'canonical');
assert.equal(api.getUweCampaignStateOwnership('rgs').authority,'canonical');
assert.equal(api.getUweCampaignStateOwnership('campaignEvents').authority,'canonical');
assert.equal(api.getUweCampaignStateOwnership('entityWriteOutbox').authority,'canonical');
const outboxValid={...valid,entityWriteOutbox:[{id:'npc:mina',type:'npc',name:'Mina',eventId:'npc-create-1'}]};
assert.equal(api.validateUweCampaignStateContract(outboxValid).valid,true,'pending entity writes are valid canonical campaign state');
assert.equal(api.validateUweCampaignStateContract({...valid,entityWriteOutbox:{}}).valid,false,'outbox must remain an array');
assert.ok(api.validateUweCampaignStateContract({...valid,entityWriteOutbox:[{id:'npc:mina',type:'npc',name:'Mina',eventId:'e1'},{id:'npc:mina',type:'npc',name:'Mina Vale',eventId:'e2'}]}).issues.some(issue=>issue.code==='campaign_state.entity_outbox_duplicate'));
assert.ok(api.validateUweCampaignStateContract({...valid,entityWriteOutbox:[{id:'npc:mina',type:'npc',name:'Mina'}]}).issues.some(issue=>issue.code==='campaign_state.entity_outbox_record'));

assert.equal(api.getUweCampaignStateOwnership('socialLinks').authority,'compatibility_projection');
assert.ok(Array.from(api.UWE_CAMPAIGN_STATE_PROJECTIONS).some(item=>item.path==='socialLinks'&&item.source==='rgs.relationshipsById'));
assert.ok(stateSource.includes('normalizeCampaignStateVersion(s);'));
assert.ok(stateSource.includes('normalizeCampaignStateVersion(S);'));
assert.ok(stateSource.includes('validateUweCampaignStateContract(s)'),'normalizeState enforces the ownership contract after canonical normalization');
console.log('PASS J1 campaign aggregate has one explicit schema version and rejects unsupported future versions');
console.log('PASS J1 canonical state ownership and compatibility projections are explicit and validated read-only');
console.log('PASS J4.4 entity write outbox is canonical, structurally validated, and rejects duplicate pending entity IDs');
console.log('PASS J1 world clock and simulation cursor are distinct; cursor-ahead saves surface a migration warning');
