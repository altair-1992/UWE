// J2: shared calendar and elapsed-time primitives. This module never owns campaign time;
// S.t remains the sole clock and callers pass its current elapsed-minute value.
function uweCalendarConfig(source) {
  const raw=source?.worldConfig?.calendar || source?.calendar || source || {};
  const minutesPerDay=Math.max(1,Math.floor(Number(raw.minutesPerDay)||1440));
  const minutesPerHour=Math.max(1,Math.floor(Number(raw.minutesPerHour)||60));
  const daysPerYear=Math.max(1,Math.floor(Number(raw.daysPerYear)||365));
  const months=Array.isArray(raw.months)?raw.months.filter(m=>m&&Number.isFinite(Number(m.days))&&Number(m.days)>0).map(m=>({id:String(m.id||m.name||''),name:String(m.name||m.id||'Month'),days:Math.floor(Number(m.days))})):[];
  const seasons=Array.isArray(raw.seasons)?raw.seasons.filter(s=>s&&Number.isFinite(Number(s.startDay))&&Number.isFinite(Number(s.endDay))).map(s=>({id:String(s.id||s.name||''),name:String(s.name||s.id||'Season'),startDay:Math.floor(Number(s.startDay)),endDay:Math.floor(Number(s.endDay))})):[];
  return {minutesPerDay,minutesPerHour,daysPerYear,startYear:Number.isFinite(Number(raw.startYear))?Math.floor(Number(raw.startYear)):1000,months,seasons};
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
function uweNextDailyScheduleMinute(fromMinute,minuteOfDay,source) {
  const c=uweCalendarConfig(source),from=Math.max(0,Math.floor(Number(fromMinute)||0)),slot=Math.max(0,Math.min(c.minutesPerDay-1,Math.floor(Number(minuteOfDay)||0)));
  const dayStart=Math.floor(from/c.minutesPerDay)*c.minutesPerDay,candidate=dayStart+slot;
  return candidate>from?candidate:candidate+c.minutesPerDay;
}
function uweCalendarCatchupMinutes(days,source) {
  const c=uweCalendarConfig(source);
  return Math.max(0,Math.floor(Number(days)||0))*c.minutesPerDay;
}
