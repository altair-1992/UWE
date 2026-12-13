import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const context={console,JSON,Math,Number,String,Array,Object,Set,Map,Date,structuredClone,
  cl:(v,min,max)=>Math.max(min,Math.min(max,v)),
  num:(v,f=0)=>Number.isFinite(Number(v))?Number(v):f,
  getWorld:S=>S?.worldConfig||{calendar:{minutesPerDay:1440,minutesPerHour:60,daysPerYear:365,startYear:1000}},
  app:{cfg:{simAdvanceMinutes:20},state:null}
};
vm.createContext(context);
vm.runInContext(read('engine/time-service.js'),context,{filename:'time-service.js'});
vm.runInContext(read('engine/world-sim.js')+'\nglobalThis.__world={formatClock,worldSimPeriod,npcAgeAt,worldSimScheduledActivity,worldSimNpcDecision,normalizeWorldSimulation};',context,{filename:'world-sim.js'});
vm.runInContext(read('engine/state.js')+'\nglobalThis.__state={getAge};',context,{filename:'state.js'});
vm.runInContext(read('engine/mechanics.js')+'\nglobalThis.__mechanics={estimateStepMins};',context,{filename:'mechanics.js'});

const calendar={minutesPerDay:1000,minutesPerHour:50,daysPerYear:300,startYear:50,
  months:Array.from({length:10},(_,i)=>({id:'m'+(i+1),name:'Month '+(i+1),days:30})),
  seasons:[{id:'spring',name:'Spring',startDay:1,endDay:90},{id:'summer',name:'Summer',startDay:91,endDay:180},{id:'autumn',name:'Autumn',startDay:181,endDay:240},{id:'winter',name:'Winter',startDay:241,endDay:300}]};
const state={worldConfig:{calendar},t:300000,char:{t0:0,age0:20},npcRecords:{npc:{ageBase:30,ageAnchorMinute:0}}};
assert.equal(context.uweCalendarConfig(state).minutesPerHour,50);
assert.equal(context.uweCalendarElapsedYears(300000,state),1);
assert.deepEqual(JSON.parse(JSON.stringify(context.uweCalendarDateAt(335000,state))),{
  year:51,totalDays:335,dayOfYear:36,minuteOfDay:0,month:{id:'m2',name:'Month 2'},dayOfMonth:6,season:{id:'spring',name:'Spring'}
});
assert.equal(context.__world.formatClock(state,125),'Year 50, Day 1, 02:25');
assert.equal(context.__state.getAge(state),21);
assert.equal(context.__world.npcAgeAt(state,'npc',300000),31);
assert.equal(context.__mechanics.estimateStepMins('wait 2 days','',null,state),2000);
assert.equal(context.__mechanics.estimateStepMins('work for 3 hours','',null,state),150);
assert.equal(context.__mechanics.estimateStepMins('train for 2 months','',null,state),60000);
assert.equal(context.__mechanics.estimateStepMins('journey for 1 year','',null,state),300000);
assert.equal(context.__mechanics.estimateStepMins('travel to the next town','',null,state),150);
assert.equal(context.__mechanics.estimateStepMins('sleep until dawn','',null,state),400);
assert.equal(context.__mechanics.estimateStepMins('train hard today','',null,state),200);
assert.equal(context.__mechanics.estimateStepMins('fight the guard','',null,state),5);
assert.equal(context.__world.worldSimPeriod(0,state),'Night');
assert.equal(context.__world.worldSimPeriod(250,state),'Morning');
assert.equal(context.__world.worldSimPeriod(500,state),'Afternoon');
assert.equal(context.__world.worldSimPeriod(750,state),'Evening');
assert.equal(context.uweNextDailyScheduleMinute(1010,200,state),1200);
assert.equal(context.uweNextDailyScheduleMinute(1200,200,state),2200);
const weekly=context.uweNormalizeScheduleRecord({id:'market-day',minuteOfDay:100,daysOfWeek:[1,3,3,9],activity:'Open market'},state);
assert.deepEqual(JSON.parse(JSON.stringify(weekly)),{id:'market-day',minuteOfDay:100,daysOfWeek:[1,3],activity:'Open market'});
assert.equal(context.uweNextScheduleOccurrence(0,weekly,state),1100);
assert.equal(context.uweNextScheduleOccurrence(1100,weekly,state),3100);
assert.equal(context.uweNextScheduleOccurrence(3101,weekly,state),8100);
assert.equal(context.uweNormalizeScheduleRecord({minuteOfDay:1000},state),null);
assert.equal(context.uweScheduleWindowActive(900,{startMinuteOfDay:800,endMinuteOfDay:200},state),true);
assert.equal(context.uweScheduleWindowActive(100,{startMinuteOfDay:800,endMinuteOfDay:200},state),true);
assert.equal(context.uweScheduleWindowActive(300,{startMinuteOfDay:800,endMinuteOfDay:200},state),false);
assert.equal(context.uweScheduleWindowActive(900,{startMinuteOfDay:800,endMinuteOfDay:200,daysOfWeek:[1]},state),false);
const scheduleWindow=context.uweNormalizeScheduleWindowRecord({id:'night-watch',startMinuteOfDay:800,endMinuteOfDay:200,activity:'Patrols the north wall'},state);
assert.equal(scheduleWindow.activity,'Patrols the north wall');
assert.equal(context.uweNormalizeScheduleWindowRecord({startMinuteOfDay:1000,endMinuteOfDay:200,activity:'Invalid'},state),null);
const scheduledProfile={scheduleEntries:[scheduleWindow]};
assert.equal(context.__world.worldSimScheduledActivity(scheduledProfile,'Night',900,state),'Patrols the north wall');
assert.equal(context.__world.worldSimScheduledActivity(scheduledProfile,'Night',300,state),'');
const scheduledDecision=context.__world.worldSimNpcDecision({id:'npc-scheduler',profile:scheduledProfile},'Night','seed',900,state);
assert.equal(scheduledDecision.action,'Patrols the north wall');
const normalizedSimState={t:0,char:{loc:'Greyhaven'},rel:{npc:{name:'Night Watcher'}},worldConfig:{calendar},worldSim:{npcProfiles:{npc:{scheduleEntries:[{id:'night-watch',startMinuteOfDay:800,endMinuteOfDay:200,activity:'Patrols the north wall'}]}}}};
context.__world.normalizeWorldSimulation(normalizedSimState);
assert.equal(normalizedSimState.worldSim.npcProfiles.npc.scheduleEntries[0].activity,'Patrols the north wall');
assert.equal(context.uweCalendarCatchupMinutes(5,state),5000);
const normalized=context.uweNormalizeCalendarDefinition(calendar,{});
assert.equal(normalized.months.length,10);
assert.equal(normalized.seasons.length,4);
assert.equal(context.uweCalendarDateAt(335000,normalized).month.name,'Month 2');
const invalidCalendar=context.uweNormalizeCalendarDefinition({minutesPerDay:1000,daysPerYear:300,months:[{name:'Broken',days:20}],seasons:[{name:'Out of range',startDay:0,endDay:400}]},{});
assert.deepEqual(JSON.parse(JSON.stringify(invalidCalendar.months)),[]);
assert.deepEqual(JSON.parse(JSON.stringify(invalidCalendar.seasons)),[]);
assert.equal(context.uweCalendarConfig({calendar:{minutesPerDay:1440,daysPerYear:365}}).minutesPerHour,60);
console.log('PASS J2 custom calendar conversion: duration units, date/month/season boundaries and clock formatting');
console.log('PASS J2 shared aging and four-period scheduler use the same campaign calendar');
console.log('PASS J2 daily and weekly schedule occurrence, overnight windows and bounded catch-up budgets are deterministic');
