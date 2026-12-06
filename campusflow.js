/* CampusFlow UI and persistent routine management. No backend required. */
const CF_KEY='aiub-campusflow-v1';
const dayNames={SU:'Sunday',M:'Monday',T:'Tuesday',W:'Wednesday',R:'Thursday',F:'Friday',S:'Saturday'};
const dayOrder=Object.keys(dayNames);
const clone=x=>JSON.parse(JSON.stringify(x));
let storageFailed=false;
let state={drafts:[],active:null,directory:[],theme:'light',commute:{travelMinutes:120,travelCost:150,baselineDays:5,termWeeks:16}};
try{const data=JSON.parse(localStorage.getItem(CF_KEY)||'null');if(data&&Array.isArray(data.drafts)){state={...state,...data,commute:{...state.commute,...data.commute}};}}catch(e){storageFailed=true;}
let currentPage='home',offeringName='',editing=null,editorSchedule=[],editorOptions=[],roomSelection='',toastTimer;
function notify(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4200);}
function persist(){try{localStorage.setItem(CF_KEY,JSON.stringify(state));storageFailed=false;return true;}catch(e){storageFailed=true;notify('Browser storage unavailable or full. Changes are available until you close this page.');return false;}}
function savedNotice(text){if(persist())notify(text);}
function offeringLoaded(filename){offeringName=filename;}
function go(page){currentPage=page;document.querySelectorAll('.cf-page').forEach(el=>el.classList.toggle('hidden',el.id!==page+'Page'));document.querySelectorAll('.bottom-nav button').forEach(b=>{const on=b.dataset.go===page;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});refresh();window.scrollTo(0,0);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go);});
function setTheme(theme){state.theme=theme;document.documentElement.dataset.theme=theme;$('themeToggle').textContent=theme==='dark'?'☀ Light':'☾ Dark';}
$('themeToggle').onclick=()=>{setTheme(state.theme==='dark'?'light':'dark');persist();};setTheme(state.theme);
$('preferredDays').innerHTML=dayOrder.map(d=>`<label><input type="checkbox" value="${d}"> ${dayNames[d].slice(0,3)}</label>`).join('');
function uid(){return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);}
function saveGeneratedSchedule(schedule,n){
  const catalog=Object.fromEntries(schedule.map(r=>[courseGroupKey(r),clone(groups[courseGroupKey(r)]||[r])]));
  const draft={id:uid(),name:`Schedule ${n} · ${state.drafts.length+1}`,schedule:clone(schedule),catalog,source:offeringName||'Course offering',created:Date.now()};
  state.drafts.push(draft);savedNotice('Draft saved. Choose your registered sections.');go('routine');openEditor(draft,false);
}
function flatMeetings(schedule){return schedule.flatMap(r=>(r.meetings?.length?r.meetings:[r]).flatMap(m=>{const t=timeRange(m.time);return normalizeDayTokens(m.days).filter(d=>dayOrder.includes(d)).map(day=>({...r,...m,day,start:t?.[0]??null,end:t?.[1]??null}));})).sort((a,b)=>dayOrder.indexOf(a.day)-dayOrder.indexOf(b.day)||(a.start??Infinity)-(b.start??Infinity));}
function currentContext(schedule,now=new Date()){
  // Academic campus time is Dhaka, regardless of device timezone.
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Dhaka',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
  const day=dayOrder.find(d=>dayNames[d]===parts.weekday),minute=Number(parts.hour)*60+Number(parts.minute);
  const all=flatMeetings(schedule).filter(m=>m.start!==null&&m.end!==null);
  const today=all.filter(m=>m.day===day);
  const current=today.find(m=>m.start<=minute&&m.end>minute);
  const nextToday=today.find(m=>m.start>minute);
  let next=nextToday,offset=0;
  if(!next){for(let i=1;i<=7;i++){const d=dayOrder[(dayOrder.indexOf(day)+i)%7];next=all.find(m=>m.day===d);if(next){offset=i;break;}}}
  const previousToday=[...today].reverse().find(m=>m.end<=minute)||null;
  // If today's first class has not started yet, use the most recent class
  // from the previous teaching day (including the previous week).
  let previous=previousToday;
  if(!previous){
    const todayIndex=dayOrder.indexOf(day);
    for(let i=1;i<=7;i++){
      const priorDay=dayOrder[(todayIndex-i+7)%7];
      const priorMeetings=all.filter(m=>m.day===priorDay).sort((a,b)=>(a.start??-Infinity)-(b.start??-Infinity));
      if(priorMeetings.length){previous=priorMeetings[priorMeetings.length-1];break;}
    }
  }
  return {day,minute,today,current,next,nextToday,offset,previous,previousToday};
}

// Room-code rules supplied by the user:
// - A leading digit identifies a numbered Annex (e.g. 3201 -> Annex 3).
// - Annex 9 has a lift; all other numbered Annex buildings use stairs only.
// - Leading DS or DN codes both belong to Building D (e.g. DS3201 / DN4102).
// - Other leading words identify their named building (e.g. D3201 -> Building D).
// - The first digit among the final three digits is the floor (3201 -> Floor 2).
function inferRoomLocation(room){
  const raw=String(room??'').trim();
  if(!raw)return null;
  const digits=(raw.match(/\d/g)||[]).join('');
  const first=raw[0];
  let building='',isAnnex=false,hasLift=true;
  if(/^\d/.test(first)){
    building=`Annex ${first}`;
    isAnnex=true;
    hasLift=first==='9';
  }else{
    const firstWord=(raw.match(/^[A-Za-z]+(?:[-'][A-Za-z]+)*/) || [])[0] || raw.split(/\s+/)[0];
    if(!firstWord)return null;
    const normalizedWord=firstWord.toUpperCase();
    // DS and DN are room-code prefixes for the same D Building.
    building=(normalizedWord==='DS'||normalizedWord==='DN')?'Building D':`Building ${firstWord}`;
  }
  const floorDigit=digits.length>=3?digits.slice(-3,-2):null;
  return {room:raw,building,isAnnex,hasLift,floor:floorDigit===null?null:Number(floorDigit),floorLabel:floorDigit===null?'Floor not detected':`Floor ${floorDigit}`};
}

function buildWalkingRoute(fromMeeting,toMeeting){
  const destination=inferRoomLocation(toMeeting?.room);
  const origin=inferRoomLocation(fromMeeting?.room);
  const steps=[];
  if(!toMeeting?.room){
    return {origin,destination,steps:['The next class room number is not available in the course offering.'],available:false};
  }
  if(!destination){
    return {origin,destination,steps:['The destination room format could not be read. Check the room number in the course offering.'],available:false};
  }
  const sameBuilding=!!origin&&origin.building.toLowerCase()===destination.building.toLowerCase();
  const floorInstruction=(location,verb='reach')=>{
    const floor=location.floor!==null?location.floorLabel.toLowerCase():'the required floor (confirm using floor signs)';
    if(location.hasLift){
      const liftName=location.isAnnex?'Annex 9':location.building;
      return `At ${location.building}, use the lift in ${liftName} to ${verb} ${floor}.`;
    }
    return `At ${location.building}, use the stairs to ${verb} ${floor}. This Annex has no lift.`;
  };
  if(!origin){
    steps.push(`Starting point is not available from the previous class. Head to ${destination.building}.`);
    if(destination.floor!==null){
      steps.push(floorInstruction(destination));
    }else if(destination.hasLift){
      steps.push(`Use the lift in ${destination.building} after confirming the destination floor from the floor signs.`);
    }else{
      steps.push(`This Annex has no lift. Use the stairs and confirm the destination floor from the floor signs.`);
    }
  }else if(sameBuilding){
    steps.push(`You are already in the same building: ${destination.building}.`);
    if(destination.floor!==null&&origin.floor===destination.floor){
      steps.push(`You are already on ${destination.floorLabel.toLowerCase()}. Proceed to Room ${destination.room}.`);
    }else{
      steps.push(floorInstruction(destination));
    }
  }else{
    if(origin.isAnnex&&origin.hasLift){
      steps.push('From Annex 9, use the lift to go down to the ground level before leaving the building.');
    }else if(origin.isAnnex){
      steps.push(`From ${origin.building}, use the stairs to go down to the ground level. This Annex has no lift.`);
    }else{
      steps.push(`Leave ${origin.building} from your current floor and head towards the campus walkway.`);
    }
    steps.push(`Walk from ${origin.building} to ${destination.building}. Follow the campus building signs.`);
    if(destination.floor!==null){
      steps.push(floorInstruction(destination));
    }else if(destination.hasLift){
      steps.push(`Enter ${destination.building} and use the lift after confirming the destination floor from the floor signs.`);
    }else{
      steps.push(`This Annex has no lift. Use the stairs and confirm the destination floor from the floor signs.`);
    }
  }
  if(destination.floor===null){
    steps.push('The floor could not be inferred because the room number has fewer than three digits. Check the floor signage before proceeding.');
  }
  if(!steps.some(x=>x.includes(`Room ${destination.room}`)))steps.push(`Find Room ${destination.room} on ${destination.floorLabel.toLowerCase()}.`);
  return {origin,destination,steps,available:true,sameBuilding};
}
function metric(label,value,small=''){return `<div class="metric"><small>${esc(label)}</small><strong>${esc(value)}</strong>${small?`<span>${esc(small)}</span>`:''}</div>`;}
function timeText(m){return m.start===null?'Time not listed':`${formatTimeValue(m.start)} – ${formatTimeValue(m.end)}`;}
function classCard(m){return `<div class="class-line"><div><strong>${esc(m.code)} · ${esc(m.course)}</strong><small>${esc(timeText(m))} · Section ${esc(m.section||'-')} ${m.type?'· '+esc(m.type):''}</small></div><button class="room-link" data-room="${esc(m.room||'')}" ${m.room?'':'disabled'}>Room ${esc(m.room||'not listed')} ↗</button></div>`;}
function routineStats(schedule){return {days:campusDays(schedule),gap:scheduleGap(schedule).total,courses:schedule.length};}
function renderDashboard(){
  const a=state.active;
  if(!a){$('dashboard').innerHTML=`<section class="card empty"><h2>No final routine yet</h2><p>Generate a schedule, save a draft, edit the sections you registered for, then activate it.</p><button data-go="planner" class="primary">Open planner</button> <button data-go="routine">My saved drafts (${state.drafts.length})</button></section>`;return;}
  const stats=routineStats(a.schedule),c=currentContext(a.schedule),m=state.commute;
  const sample=/sample|demo/i.test(a.source);
  let gapText='No free gap between classes right now.';
  if(c.current)gapText='You have a class in progress. Check the next class when it ends.';
  else if(c.previousToday&&c.nextToday){const left=c.nextToday.start-c.minute;gapText=`${left} min until your next class. ${left<15?'Head to the next classroom.':left<30?'Review notes or take a short break.':left<60?'Have a snack or review lecture material.':'Consider a library or study space; check availability locally.'}`;}
  else if(c.nextToday)gapText=`${c.nextToday.start-c.minute} min until your first class today. Plan your arrival.`;
  else gapText='No more classes today. Review the next scheduled campus day.';
  let departure='';if(c.today.length){const start=c.today[0].start;const dep=start-Math.ceil(m.travelMinutes/2);departure=`Estimated departure: ${formatTimeValue((dep+1440)%1440)}${dep<0?' (previous day)':''}. Assumes half the round-trip travel time each way.`;}
  $('dashboard').innerHTML=`<section class="card"><div class="section-heading"><div><span class="eyebrow">ACTIVE FINAL ROUTINE${sample?' · SAMPLE':''}</span><h2>${esc(a.name)}</h2></div><button data-go="routine">Manage</button></div><div class="metric-grid">${metric('Campus days',stats.days+' / week')}${metric('Weekly commute',Math.round(stats.days*m.travelMinutes)+' min')}${metric('Weekly class gaps',stats.gap+' min')}${metric('Courses',stats.courses)}</div></section><section class="card"><span class="eyebrow">DHAKA TIME · ${esc(dayNames[c.day]||'')}</span><h2>${c.current?'Class in progress':'Next class'}</h2>${c.current?classCard(c.current):''}${c.next?`<p class="hint">${c.offset?dayNames[c.next.day]:'Today'} · ${c.current?'Up next':'Upcoming'}</p>${classCard(c.next)}`:'<p>No upcoming class found.</p>'}<p class="hint">${esc(departure)}</p><h3>Today's classes</h3>${c.today.length?c.today.map(classCard).join(''):'<p class="hint">No classes today.</p>'}</section><section class="card"><span class="eyebrow">SMART GAP ASSISTANT</span><h2>Make free time useful</h2><p>${esc(gapText)}</p><small class="hint">Recommendations are time-based; study-space occupancy is not live.</small></section>`;
}
function renderRoutines(){
  $('savedList').innerHTML=`<section class="card"><div class="section-heading"><h2>Saved drafts (${state.drafts.length})</h2><button data-go="planner">New schedule</button></div>${state.drafts.length?state.drafts.map(d=>`<div class="draft-row"><div><strong>${esc(d.name)}</strong><small>${campusDays(d.schedule)} days · ${scheduleGap(d.schedule).total} min gap · ${esc(d.source)}</small></div><div class="button-row"><button data-edit="${esc(d.id)}">Edit & finalize</button><button data-view="${esc(d.id)}">Weekly</button><button data-delete="${esc(d.id)}" class="danger-btn">Delete</button></div></div>`).join(''):'<p class="hint">Your generated schedules will appear here.</p>'}</section>`;
  const a=state.active;
  $('activeRoutine').innerHTML=a?`<section class="card"><span class="eyebrow">ACTIVE FINAL ROUTINE</span><h2>${esc(a.name)}</h2><p class="hint">${esc(a.source)} · Exact registered sections</p><div class="button-row"><button id="editActive" class="primary">Edit registered sections</button><button id="viewActive">Weekly table / PNG</button><button id="clearActive" class="danger-btn">Deactivate</button></div><div class="final-table">${buildWeeklyTable(a.schedule,true)}</div></section>`:'<section class="card empty"><h2>Final routine</h2><p>No active final routine. Choose a saved draft to begin.</p></section>';
  if(a){$('editActive').onclick=()=>openEditor(a,true);$('viewActive').onclick=()=>openWeeklyModal(a.schedule,'Final routine',true);$('clearActive').onclick=()=>{if(confirm('Deactivate your final routine? Saved drafts will remain.')){state.active=null;closeEditor();savedNotice('Routine deactivated.');refresh();}};}
  $('savedList').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEditor(state.drafts.find(d=>d.id===b.dataset.edit),false));
  $('savedList').querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const d=state.drafts.find(d=>d.id===b.dataset.view);openWeeklyModal(d.schedule,d.name,true);});
  $('savedList').querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('Delete this draft? Your active final routine is independent.')){state.drafts=state.drafts.filter(d=>d.id!==b.dataset.delete);if(editing?.id===b.dataset.delete&&!editing.active)closeEditor();savedNotice('Draft deleted.');refresh();}});
}
function optionKey(r){return JSON.stringify([r.classId||'',r.section||'',sectionSlot(r),r.meetings?.map(m=>m.room)||[r.room]]);}
function openEditor(d,active){
  editing={id:d.id,active,source:d.source,catalog:clone(d.catalog||{}),name:d.name};editorSchedule=clone(d.schedule);
  editorOptions=d.schedule.map(r=>{const arr=clone(d.catalog?.[courseGroupKey(r)]||[r]);if(!arr.some(x=>x.section===r.section&&x.classId===r.classId))arr.unshift(clone(r));return arr;});
  $('editor').classList.remove('hidden');renderEditor();$('editor').scrollIntoView({behavior:'smooth',block:'start'});
}
function closeEditor(){editing=null;editorSchedule=[];editorOptions=[];$('editor').classList.add('hidden');$('editor').innerHTML='';}
function conflictsIn(schedule){const issues=[];schedule.forEach((r,i)=>{if(!validSection(r))issues.push(`${r.code} [${r.section}]: incomplete or overlapping meeting data.`);for(let j=0;j<i;j++){if(validSection(r)&&validSection(schedule[j])&&conflict(r,schedule[j]))issues.push(`${r.code} [${r.section}] clashes with ${schedule[j].code} [${schedule[j].section}].`);}});return issues;}
function renderEditor(){
  if(!editing)return;
  const issues=conflictsIn(editorSchedule);
  $('editor').innerHTML=`<div class="section-heading"><div><span class="eyebrow">REGISTRATION EDITOR</span><h2>${editing.active?'Edit active routine':'Finalize saved draft'}</h2></div><button id="cancelEdit">Close</button></div><label class="field">Routine name<input id="routineName" value="${esc(editing.name)}" maxlength="80"></label><p class="hint">Select the section you actually registered for. All meetings, times, rooms and faculty are copied from the saved course offering. Closed sections are included because registration may already be complete.</p>${editorSchedule.map((r,i)=>{
    const opts=editorOptions[i],selectedIndex=opts.findIndex(o=>optionKey(o)===optionKey(r)),fallback=opts.findIndex(o=>o.section===r.section&&o.classId===r.classId);
    return `<div class="edit-course"><strong>${esc(r.code)} · ${esc(r.course)}</strong><label class="field">Registered section<select data-section-index="${i}">${opts.map((o,k)=>`<option value="${k}" ${k===(selectedIndex>=0?selectedIndex:fallback)?'selected':''}>${esc(o.section||'-')} · ${esc(o.status)} · ${esc(o.classId||'')} · ${esc(o.room||'Room not listed')}</option>`).join('')}</select></label>${(r.meetings?.length?r.meetings:[r]).map((m,j)=>`<div class="meeting-edit"><span>${esc(m.days)} · ${esc(displayTime(m.time))} ${esc(m.type||'')}</span><small>Faculty: ${esc(m.faculty||'Not listed')}</small><label class="field">Room (manual override if needed)<input data-room-course="${i}" data-room-meeting="${j}" value="${esc(m.room||'')}" placeholder="Room not listed"></label></div>`).join('')}</div>`;}).join('')}<div id="editorIssues" role="status">${issues.length?`<div class="warning"><strong>Cannot finalize until conflicts are resolved</strong><ul>${issues.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'<p class="success-note">✓ No schedule conflicts detected.</p>'}</div><div class="button-row"><button id="finalize" class="primary" ${issues.length?'disabled':''}>Save as active final routine</button><button id="previewEdit">Preview weekly table</button></div>`;
  $('routineName').oninput=e=>editing.name=e.target.value;
  $('cancelEdit').onclick=closeEditor;
  $('editor').querySelectorAll('[data-section-index]').forEach(el=>el.onchange=()=>{editorSchedule[Number(el.dataset.sectionIndex)]=clone(editorOptions[Number(el.dataset.sectionIndex)][Number(el.value)]);renderEditor();});
  $('editor').querySelectorAll('[data-room-course]').forEach(el=>el.oninput=()=>{const r=editorSchedule[Number(el.dataset.roomCourse)],j=Number(el.dataset.roomMeeting);if(r.meetings?.length){r.meetings[j].room=el.value.trim();if(j===0)r.room=r.meetings[0].room;}else r.room=el.value.trim();});
  $('previewEdit').onclick=()=>openWeeklyModal(editorSchedule,'Routine preview',true);
  $('finalize').onclick=()=>{if(conflictsIn(editorSchedule).length)return;state.active={id:editing.id,name:editing.name.trim()||'Final routine',source:editing.source,catalog:clone(editing.catalog),schedule:clone(editorSchedule),updated:Date.now()};closeEditor();$('commuteRoutine').value='';roomSelection='';savedNotice('Final routine saved. Dashboard and navigation updated.');refresh();};
}
function roomList(){return [...new Set([...state.directory.map(r=>r.room),...(state.active?flatMeetings(state.active.schedule).map(m=>m.room):[])].filter(Boolean))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));}
function routePoint(label,meeting,location){
  if(!meeting)return `<div class="route-point"><small>${esc(label)}</small><strong>Not available</strong><span>No class location was found.</span></div>`;
  return `<div class="route-point"><small>${esc(label)}</small><strong>Room ${esc(meeting.room||'not listed')}</strong><span>${esc(location?.building||'Building not detected')} · ${esc(location?.floorLabel||'Floor not detected')}</span><span>${esc(meeting.code||'')} ${esc(meeting.course||'')} · Section ${esc(meeting.section||'-')}</span></div>`;
}
function renderNavigation(){
  const a=state.active,c=a?currentContext(a.schedule):null;
  const source=c?(c.current||c.previous):null;
  const destination=c?.next||null;
  let routeHtml='';
  if(!a){
    routeHtml='<h2>No destination yet</h2><p>Activate your registered routine first.</p><button data-go="routine">My routines</button>';
  }else if(!destination){
    routeHtml=`<h2>No upcoming class found</h2>${c?.current?classCard(c.current):'<p class="hint">There is no next class in the active routine.</p>'}`;
  }else{
    const route=buildWalkingRoute(source,destination);
    routeHtml=`<div class="route-points">${routePoint(c.current?'CURRENT CLASS / START':source?'PREVIOUS CLASS / START':'STARTING POINT',source,route.origin)}<div class="route-arrow" aria-hidden="true">→</div>${routePoint('NEXT CLASS DESTINATION',destination,route.destination)}</div><div class="route-destination-meta"><span class="eyebrow">NEXT CLASS</span><h2>${esc(destination.course||destination.code||'Next class')}</h2>${classCard(destination)}<small class="hint">${esc(dayNames[destination.day]||'')} · ${c.offset?`${c.offset} day(s) ahead`:'Today'} · ${esc(a.source)}</small></div><div class="walking-steps"><h3>Walking directions</h3><ol>${route.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></div><p class="hint">Building and floor are inferred automatically from your room-number format. Building-to-building walking directions are general; follow on-campus signs for the exact path.</p>`;
  }
  $('nextNavigation').innerHTML=`<section class="card navigation-route-card"><span class="eyebrow">PREVIOUS CLASS-BASED WALKING DIRECTORY</span>${routeHtml}</section>`;
  const rooms=roomList();if(!rooms.includes(roomSelection))roomSelection=destination?.room||source?.room||rooms[0]||'';
  $('roomSelect').innerHTML=`<option value="">Choose a room</option>${rooms.map(r=>`<option value="${esc(r)}" ${r===roomSelection?'selected':''}>${esc(r)}</option>`).join('')}`;
  showRoom(roomSelection);
}
function showRoom(room){
  roomSelection=room;
  const inferred=inferRoomLocation(room);
  const legacy=state.directory.find(r=>r.room===room);
  $('roomDetails').innerHTML=room?`<div class="room-card auto-room-card"><h3>Room ${esc(room)}</h3><div class="room-location-grid"><div><small>BUILDING</small><strong>${esc(inferred?.building||legacy?.building||'Not detected')}</strong></div><div><small>FLOOR</small><strong>${esc(inferred?.floorLabel||legacy?.floor||'Not detected')}</strong></div><div><small>BUILDING TYPE</small><strong>${inferred?(inferred.isAnnex?(inferred.hasLift?'Annex · Lift available':'Annex · Stairs only'):'Named building · Lift assumed'):'Needs room-code review'}</strong></div></div><p class="hint">${inferred?'Automatically detected from the room number. No manual building or floor setup is needed.':'The room code does not match the automatic detection rule. Please verify the room number.'}</p>${legacy?.directions?`<p>${esc(legacy.directions)}</p>`:''}</div>`:'<p class="hint">Choose a room from your active final routine.</p>';
}
$('roomSelect').onchange=e=>showRoom(e.target.value);
document.addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b&&b.dataset.room){roomSelection=b.dataset.room;go('navigate');}});
function renderCommute(){
  const sel=$('commuteRoutine'),prev=sel.value;sel.innerHTML=`<option value="">Choose a routine</option>${state.active?'<option value="active">Active final routine</option>':''}${state.drafts.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}`;
  sel.value=[...sel.options].some(o=>o.value===prev)&&prev?prev:state.active?'active':state.drafts[0]?.id||'';updateCommute();
}
function updateCommute(){const d=$('commuteRoutine').value==='active'?state.active:state.drafts.find(r=>r.id===$('commuteRoutine').value);if(!d){$('commuteResults').innerHTML='<p class="hint">Save a draft or final routine to compare.</p>';return;}const m=state.commute,days=campusDays(d.schedule),saved=m.baselineDays-days;const fmt=x=>Number(x.toFixed(2)).toLocaleString('en-US');$('commuteResults').innerHTML=`<h3>${esc(d.name)}</h3><div class="metric-grid">${metric('Routine campus days',days+' / week')}${metric('Weekly travel',fmt(days*m.travelMinutes/60)+' h')}${metric('Weekly travel cost','৳'+fmt(days*m.travelCost))}${metric('Weekly time saved',fmt(saved*m.travelMinutes/60)+' h')}${metric('Weekly cost saved','৳'+fmt(saved*m.travelCost))}${metric('Term time saved',fmt(saved*m.travelMinutes*m.termWeeks/60)+' h')}${metric('Term cost saved','৳'+fmt(saved*m.travelCost*m.termWeeks))}</div>`;}
for(const key of Object.keys(state.commute)){const el=$(key);el.value=state.commute[key];el.addEventListener('change',()=>{const v=Number(el.value);const min=Number(el.min||0),max=el.max?Number(el.max):1000000;state.commute[key]=Math.max(min,Math.min(max,Number.isFinite(v)?v:min));el.value=state.commute[key];persist();updateCommute();renderDashboard();});}
$('commuteRoutine').onchange=updateCommute;
function refresh(){renderDashboard();renderRoutines();renderNavigation();renderCommute();}
// Fictional data: identical structure to an upload; no official courses/rooms implied.
const DEMO_CSV=`Course Code,Course Name,Section,Class ID,Type,Day,Time,Faculty,Room,Status,Count
DEMO101,Programming,A,D101A,Lecture,SU T,09:00 - 10:30,Demo A,3201,Open,12
DEMO101,Programming,B,D101B,Lecture,M W,09:00 - 10:30,Demo B,4102,Open,18
DEMO102,Mathematics,A,D102A,Lecture,SU T,10:45 - 12:15,Demo C,3202,Open,14
DEMO102,Mathematics,B,D102B,Lecture,M W,10:45 - 12:15,Demo D,4103,Open,16
DEMO103,Networks,A,D103A,Lecture,SU T,13:00 - 14:30,Demo E,3301,Open,15
DEMO103,Networks,A,D103A,Lab,R,09:00 - 11:00,Demo E,Lab 1,Open,15
DEMO103,Networks,B,D103B,Lecture,M W,13:00 - 14:30,Demo F,4301,Open,20
DEMO103,Networks,B,D103B,Lab,W,14:45 - 16:45,Demo F,Lab 2,Open,20
DEMO104,Communication,A,D104A,Lecture,R,12:00 - 13:30,Demo G,2201,Open,10
DEMO104,Communication,B,D104B,Lecture,SU T,14:45 - 16:15,Demo H,3302,Open,11
DEMO101,Programming,C,D101C,Lecture,SU T,10:45 - 12:15,Demo I,5101,Closed,30`;
$('demoLoad').onclick=()=>{installCourseData(parseCSV(DEMO_CSV),'Fictional sample course offering');notify('Sample loaded. All courses and room numbers are fictional.');};
refresh();if(storageFailed)notify('Browser storage could not be read.');
setInterval(()=>{if(currentPage==='home')renderDashboard();if(currentPage==='navigate'&&document.activeElement?.id!=='roomSelect')renderNavigation();},60000);

// Expose read-only navigation helpers for diagnostics and testing.
window.CampusFlowNavigation={inferRoomLocation,buildWalkingRoute,currentContext};
