// J2: shared calendar and elapsed-time primitives. This module never owns campaign time;
// S.t remains the sole clock and callers pass its current elapsed-minute value.
function uweNormalizeCalendarDefinition(raw={},fallback={}) {
  const source=raw&&typeof raw==='object'?raw:{},base=fallback&&typeof fallback==='object'?fallback:{};
  const bounded=(value,defaultValue,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(value)||defaultValue)));
  const minutesPerDay=bounded(source.minutesPerDay,Number(base.minutesPerDay)||1440,60,100000);
  const minutesPerHour=bounded(source.minutesPerHour,Number(base.minutesPerHour)||60,1,1000);
  const daysPerYear=bounded(source.daysPerYear,Number(base.daysPerYear)||365,1,10000);
  const startRaw=source.startYear??base.startYear??1000;
  const startYear=Math.max(-1000000,Math.min(1000000,Number.isFinite(Number(startRaw))?Math.floor(Number(startRaw)):1000));
  const normalizeMonths=value=>Array.isArray(value)?value.slice(0,24).filter(m=>m&&Number.isFinite(Number(m.days))&&Number(m.days)>0).map((m,i)=>({id:String(m.id||m.name||'month_'+(i+1)).slice(0,64),name:String(m.name||m.id||('Month '+(i+1))).slice(0,60),days:Math.max(1,Math.min(1000,Math.floor(Number(m.days))))})):[];
  let months=normalizeMonths(source.months);
  if(!months.length||months.reduce((sum,m)=>sum+m.days,0)!==daysPerYear){
    const prior=normalizeMonths(base.months);
    months=prior.reduce((sum,m)=>sum+m.days,0)===daysPerYear?prior:[];
  }
  const normalizeSeasons=value=>Array.isArray(value)?value.slice(0,24).filter(s=>s&&Number.isFinite(Number(s.startDay))&&Number.isFinite(Number(s.endDay))).map((s,i)=>({id:String(s.id||s.name||'season_'+(i+1)).slice(0,64),name:String(s.name||s.id||('Season '+(i+1))).slice(0,60),startDay:Math.floor(Number(s.startDay)),endDay:Math.floor(Number(s.endDay))})).filter(s=>s.startDay>=1&&s.startDay<=daysPerYear&&s.endDay>=1&&s.endDay<=daysPerYear):[];
  const seasons=normalizeSeasons(source.seasons),fallbackSeasons=normalizeSeasons(base.seasons);
  return {...base,...source,minutesPerDay,minutesPerHour,daysPerYear,startYear,months,seasons:seasons.length?seasons:fallbackSeasons};
}
function uweCalendarConfig(source) {
  const raw=source?.worldConfig?.calendar || source?.calendar || source || {};
  return uweNormalizeCalendarDefinition(raw);
}
function uweCalendarElapsedYears(elapsedMinutes,source) {
  const c=uweCalendarConfig(source),yearMinutes=c.minutesPerDay*c.daysPerYear;
  return Math.max(0,Number(elapsedMinutes)||0)/yearMinutes;
}
function uweCalendarDateAt(minute,source) {
  const c=uweCalendarConfig(source),elapsed=Math.max(0,Math.floor(Number(minute)||0));
  const totalDays=Math.floor(elapsed/c.minutesPerDay),dayOfYear=(totalDays%c.daysPerYear)+1;
  const year=c.startYear+Math.floor(totalDays/c.daysPerYear),minuteOfDay=elapsed%c.minutesPerDay;
  let month=null,dayOfMonth=null;
  if(c.months.length&&c.months.reduce((n,m)=>n+m.days,0)===c.daysPerYear){
    let remaining=dayOfYear;
    for(const m of c.months){if(remaining<=m.days){month=m;dayOfMonth=remaining;break;}remaining-=m.days;}
  }
  const season=c.seasons.find(s=>s.startDay<=s.endDay?(dayOfYear>=s.startDay&&dayOfYear<=s.endDay):(dayOfYear>=s.startDay||dayOfYear<=s.endDay))||null;
  return {year,totalDays,dayOfYear,minuteOfDay,month:month?{id:month.id,name:month.name}:null,dayOfMonth,season:season?{id:season.id,name:season.name}:null};
}
function uweFormatCalendarClock(source,minute=0) {
  const c=uweCalendarConfig(source),date=uweCalendarDateAt(minute,c),hour=Math.floor(date.minuteOfDay/c.minutesPerHour),mins=date.minuteOfDay%c.minutesPerHour;
  return `Year ${date.year}, Day ${date.dayOfYear}, ${String(hour).padStart(2,'0')}:${String(mins).padStart(2,'0')}`;
}
function uweDurationToMinutes(value,unit,source) {
  const c=uweCalendarConfig(source),n=Math.max(0,Number(value)||0),u=String(unit||'').toLowerCase();
  const monthDays=c.months.length&&c.months.reduce((sum,m)=>sum+m.days,0)===c.daysPerYear?c.daysPerYear/c.months.length:c.daysPerYear/12;
  const factors={minute:1,minutes:1,min:1,mins:1,hour:c.minutesPerHour,hours:c.minutesPerHour,hr:c.minutesPerHour,hrs:c.minutesPerHour,day:c.minutesPerDay,days:c.minutesPerDay,week:c.minutesPerDay*7,weeks:c.minutesPerDay*7,month:c.minutesPerDay*monthDays,months:c.minutesPerDay*monthDays,year:c.minutesPerDay*c.daysPerYear,years:c.minutesPerDay*c.daysPerYear};
  return Math.max(0,Math.round(n*(factors[u]??1)));
}
function uweCalendarPeriodAt(minute,source) {
  const c=uweCalendarConfig(source),fraction=(Math.max(0,Number(minute)||0)%c.minutesPerDay)/c.minutesPerDay;
  return fraction<.25?'Night':fraction<.5?'Morning':fraction<.75?'Afternoon':'Evening';
}
function uweNormalizeScheduleRecord(raw,source) {
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const c=uweCalendarConfig(source),minute=Number(raw.minuteOfDay);
  if(!Number.isInteger(minute)||minute<0||minute>=c.minutesPerDay)return null;
  const days=Array.isArray(raw.daysOfWeek)?[...new Set(raw.daysOfWeek.map(Number).filter(day=>Number.isInteger(day)&&day>=0&&day<=6))].sort((a,b)=>a-b):[];
  return {id:String(raw.id||'').slice(0,100),minuteOfDay:minute,daysOfWeek:days,activity:String(raw.activity||raw.label||'').trim().slice(0,200)};
}
function uweScheduleOccursOnDay(schedule,dayIndex) {
  const days=Array.isArray(schedule?.daysOfWeek)?schedule.daysOfWeek:[];
  return !days.length||days.includes(((Math.floor(Number(dayIndex)||0)%7)+7)%7);
}
function uweNextScheduleOccurrence(fromMinute,schedule,source) {
  const c=uweCalendarConfig(source),from=Math.max(0,Math.floor(Number(fromMinute)||0)),record=typeof schedule==='number'?{minuteOfDay:schedule}:uweNormalizeScheduleRecord(schedule,source);
  if(!record)return null;
  const firstDay=Math.floor(from/c.minutesPerDay);
  for(let offset=0;offset<=7;offset++){
    const day=firstDay+offset,candidate=day*c.minutesPerDay+record.minuteOfDay;
    if(candidate>from&&uweScheduleOccursOnDay(record,day))return candidate;
  }
  return null;
}
function uweNextDailyScheduleMinute(fromMinute,minuteOfDay,source) {
  return uweNextScheduleOccurrence(fromMinute,{minuteOfDay},source);
}
function uweNormalizeScheduleWindowRecord(raw,source) {
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const c=uweCalendarConfig(source),start=Number(raw.startMinuteOfDay),end=Number(raw.endMinuteOfDay),activity=String(raw.activity||'').trim();
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<0||start>=c.minutesPerDay||end>=c.minutesPerDay||!activity)return null;
  const days=Array.isArray(raw.daysOfWeek)?[...new Set(raw.daysOfWeek.map(Number).filter(day=>Number.isInteger(day)&&day>=0&&day<=6))].sort((a,b)=>a-b):[];
  return {id:String(raw.id||'').slice(0,100),startMinuteOfDay:start,endMinuteOfDay:end,daysOfWeek:days,activity:activity.slice(0,200)};
}
function uweScheduleWindowActive(minute,window,source) {
  const c=uweCalendarConfig(source),record=window&&typeof window==='object'?window:{};
  const current=Math.max(0,Math.floor(Number(minute)||0))%c.minutesPerDay;
  const start=Math.max(0,Math.min(c.minutesPerDay-1,Math.floor(Number(record.startMinuteOfDay)||0)));
  const end=Math.max(0,Math.min(c.minutesPerDay-1,Math.floor(Number(record.endMinuteOfDay)||0)));
  const day=Math.floor(Math.max(0,Number(minute)||0)/c.minutesPerDay);
  if(Array.isArray(record.daysOfWeek)&&record.daysOfWeek.length&&!uweScheduleOccursOnDay(record,day))return false;
  return start<=end?(current>=start&&current<end):(current>=start||current<end);
}
function uweCalendarCatchupMinutes(days,source) {
  const c=uweCalendarConfig(source);
  return Math.max(0,Math.floor(Number(days)||0))*c.minutesPerDay;
}
