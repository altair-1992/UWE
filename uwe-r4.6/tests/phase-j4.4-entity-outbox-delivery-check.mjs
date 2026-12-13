import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'app/lifecycle.js'),'utf8');
function harness({failEntity=false,failSnapshot=false}={}){
 const writes=[],snapshots=[];let snapshotFailure=failSnapshot;
 const app={state:{entityWriteOutbox:[{id:'npc:mina',type:'npc',name:'Mina',eventId:'event:create-mina'}]},cfg:{},profile:{},_campaignRevision:0};
 const context={app,console,clone:value=>JSON.parse(JSON.stringify(value)),sanitizeCampaignState:()=>{},put:async(store,row)=>{if(failEntity)throw new Error('entity store unavailable');writes.push({store,row:{...row}});},putCampaignSnapshot:async(records)=>{if(snapshotFailure){snapshotFailure=false;throw new Error('snapshot conflict');}snapshots.push(JSON.parse(JSON.stringify(records)));return 1;},notify:()=>{}};
 vm.createContext(context);vm.runInContext(source,context);
 return {app,writes,snapshots};
}
{
 const h=harness();await h.app.save();
 assert.equal(h.writes.length,1);assert.deepEqual(h.writes[0],{store:'ents',row:{id:'npc:mina',type:'npc',name:'Mina'}});
 assert.equal(h.app.state.entityWriteOutbox.length,0);
 assert.equal(h.snapshots[0][0].v.entityWriteOutbox.length,0);
 await h.app.save();assert.equal(h.writes.length,1,'acknowledged entity is not rewritten on later saves');
}
{
 const h=harness({failEntity:true});await h.app.save();
 assert.equal(h.app.state.entityWriteOutbox.length,1,'failed entity write remains pending');
 assert.equal(h.snapshots[0][0].v.entityWriteOutbox.length,1,'pending write is durably retained');
}
{
 const h=harness({failSnapshot:true});await assert.rejects(()=>h.app.save(),/snapshot conflict/);
 assert.equal(h.app.state.entityWriteOutbox.length,1,'snapshot failure restores acknowledged outbox item for retry');
 await h.app.save();assert.equal(h.writes.length,2,'replayed write is safe and acknowledged on successful snapshot');
 assert.equal(h.app.state.entityWriteOutbox.length,0);
}
console.log('PASS J4.4 entity outbox delivery: idempotent write, durable pending retry, and snapshot-failure recovery');
