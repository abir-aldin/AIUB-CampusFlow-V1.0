/* CampusFlow UI and persistent routine management. No backend required. */
const CF_KEY='aiub-campusflow-v1';
const dayNames={SU:'Sunday',M:'Monday',T:'Tuesday',W:'Wednesday',R:'Thursday',F:'Friday',S:'Saturday'};
const dayOrder=Object.keys(dayNames);
const clone=x=>JSON.parse(JSON.stringify(x));
let storageFailed=false;
let state={drafts:[],active:null,directory:[],theme:'light',commute:{travelMinutes:null,travelCost:null,singleTrip:true,safetyBuffer:10,manualEntryVersion:1}};
try{
  const data=JSON.parse(localStorage.getItem(CF_KEY)||'null');
  if(data&&typeof data==='object'){
    const savedCommute={...(data.commute||{})};

    // Migrate older round-trip values to the current single-trip format once.
    if(savedCommute.singleTrip!==true){
      if(savedCommute.travelMinutes!==null&&savedCommute.travelMinutes!==undefined&&Number.isFinite(Number(savedCommute.travelMinutes))){
        savedCommute.travelMinutes=Math.max(0,Number(savedCommute.travelMinutes)/2);
      }
      if(savedCommute.travelCost!==null&&savedCommute.travelCost!==undefined&&Number.isFinite(Number(savedCommute.travelCost))){
        savedCommute.travelCost=Math.max(0,Number(savedCommute.travelCost)/2);
      }
    }

    // Keep the user's saved time/cost, but discard obsolete live-Google route metadata.
    const commute={
      travelMinutes:savedCommute.travelMinutes===null||savedCommute.travelMinutes===undefined||savedCommute.travelMinutes===''?null:(Number.isFinite(Number(savedCommute.travelMinutes))?Math.max(0,Number(savedCommute.travelMinutes)):null),
      travelCost:savedCommute.travelCost===null||savedCommute.travelCost===undefined||savedCommute.travelCost===''?null:(Number.isFinite(Number(savedCommute.travelCost))?Math.max(0,Number(savedCommute.travelCost)):null),
      singleTrip:true,
      safetyBuffer:10,
      manualEntryVersion:1
    };

    state={
      ...state,
      ...data,
      drafts:Array.isArray(data.drafts)?data.drafts:[],
      active:data.active||null,
      directory:Array.isArray(data.directory)?data.directory:[],
      commute
    };
    try{localStorage.setItem(CF_KEY,JSON.stringify(state));}catch(e){storageFailed=true;}
  }
}catch(e){storageFailed=true;}


let currentPage='home',offeringName='',editing=null,editorSchedule=[],editorOptions=[],roomSelection='',toastTimer;
let toastActionHandler=null,dialogResolver=null,dialogPreviousFocus=null;

// Accessible in-app notification with optional Undo/action button.
function notify(text,action=null){
  const toast=$('toast');
  toast.replaceChildren();
  const message=document.createElement('span');
  message.className='cf-toast-message';
  message.textContent=String(text??'');
  toast.appendChild(message);
  toastActionHandler=null;
  if(action&&typeof action.onClick==='function'){
    const button=document.createElement('button');
    button.type='button';
    button.className='cf-toast-action';
    button.textContent=action.label||'Undo';
    button.onclick=()=>{
      const handler=toastActionHandler;
      hideToast();
      if(handler)handler();
    };
    toastActionHandler=action.onClick;
    toast.appendChild(button);
  }
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(hideToast,action?8000:4200);
}
function hideToast(){
  const toast=$('toast');
  if(toast)toast.classList.remove('show');
  toastActionHandler=null;
  clearTimeout(toastTimer);
}

// Reusable custom alert/confirmation dialog; no native alert()/confirm().
function ensureDialogRoot(){
  let root=$('cfDialogRoot');
  if(root)return root;
  root=document.createElement('div');
  root.id='cfDialogRoot';
  root.className='cf-dialog-root hidden';
  root.innerHTML=`
    <div class="cf-dialog-backdrop" data-cf-dialog-close></div>
    <section class="cf-dialog" role="alertdialog" aria-modal="true" aria-labelledby="cfDialogTitle" aria-describedby="cfDialogMessage">
      <div class="cf-dialog-icon" aria-hidden="true">!</div>
      <h2 id="cfDialogTitle">CampusFlow</h2>
      <p id="cfDialogMessage"></p>
      <div class="cf-dialog-actions">
        <button type="button" class="cf-dialog-cancel" id="cfDialogCancel">Cancel</button>
        <button type="button" class="primary cf-dialog-ok" id="cfDialogOK">Continue</button>
      </div>
    </section>`;
  document.body.appendChild(root);
  root.addEventListener('click',e=>{
    if(e.target.hasAttribute('data-cf-dialog-close'))finishDialog(false);
  });
  root.querySelector('#cfDialogCancel').addEventListener('click',()=>finishDialog(false));
  root.querySelector('#cfDialogOK').addEventListener('click',()=>finishDialog(true));
  return root;
}
function finishDialog(result){
  const root=$('cfDialogRoot');
  if(!root||!dialogResolver)return;
  root.classList.add('hidden');
  document.body.classList.remove('cf-dialog-open');
  const resolve=dialogResolver;
  dialogResolver=null;
  resolve(result);
  if(dialogPreviousFocus?.isConnected)dialogPreviousFocus.focus();
}
function cfDialog(message,{title='CampusFlow',confirm=false,confirmText='Continue',cancelText='Cancel',tone='info'}={}){
  const root=ensureDialogRoot();
  if(dialogResolver)finishDialog(false);
  dialogPreviousFocus=document.activeElement;
  root.querySelector('#cfDialogTitle').textContent=title;
  root.querySelector('#cfDialogMessage').textContent=String(message??'');
  root.querySelector('.cf-dialog-icon').textContent=tone==='danger'?'!':tone==='success'?'✓':'i';
  root.querySelector('.cf-dialog-icon').dataset.tone=tone;
  root.querySelector('#cfDialogCancel').textContent=cancelText;
  root.querySelector('#cfDialogCancel').classList.toggle('hidden',!confirm);
  root.querySelector('#cfDialogOK').textContent=confirmText;
  root.classList.remove('hidden');
  document.body.classList.add('cf-dialog-open');
  requestAnimationFrame(()=>root.querySelector('#cfDialogOK').focus());
  return new Promise(resolve=>{dialogResolver=resolve;});
}
function cfAlert(message,options={}){
  return cfDialog(message,{...options,confirm:false,confirmText:options.confirmText||'Got it'});
}
function cfConfirm(message,options={}){
  return cfDialog(message,{...options,confirm:true,confirmText:options.confirmText||'Confirm'});
}
window.cfAlert=cfAlert;
window.cfConfirm=cfConfirm;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&dialogResolver){e.preventDefault();finishDialog(false);}
});
function persist(){
  try{
    const serialized=JSON.stringify(state);
    localStorage.setItem(CF_KEY,serialized);
    if(localStorage.getItem(CF_KEY)!==serialized)throw new Error('LocalStorage verification failed');
    storageFailed=false;
    return true;
  }catch(e){
    storageFailed=true;
    notify('This browser could not save CampusFlow data. Use the normal browser window (not private mode) and allow site storage.');
    return false;
  }
}
function savedNotice(text){if(persist())notify(text);}
function offeringLoaded(filename){offeringName=filename;}
function go(page){currentPage=page;document.querySelectorAll('.cf-page').forEach(el=>el.classList.toggle('hidden',el.id!==page+'Page'));document.querySelectorAll('.bottom-nav button').forEach(b=>{const on=b.dataset.go===page;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});refresh();syncForegroundRefresh();window.scrollTo(0,0);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go);});
const THEME_MODE_KEY='aiub-campusflow-theme-mode-v1';
function getSystemTheme(){
  try{
    return window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
  }catch(e){
    return 'light';
  }
}
let themeMode='system';
try{
  const savedThemeMode=localStorage.getItem(THEME_MODE_KEY);
  if(savedThemeMode==='light'||savedThemeMode==='dark'){
    themeMode=savedThemeMode;
  }else if(state.theme==='dark'){
    // Keep a legacy manually selected dark theme when upgrading from an older version.
    themeMode='dark';
  }
}catch(e){
  storageFailed=true;
}
function setTheme(theme){
  state.theme=theme;
  document.documentElement.dataset.theme=theme;
  const toggle=$('themeToggle');
  if(toggle){
    toggle.textContent=theme==='dark'?'☀ Light':'☾ Dark';
    toggle.setAttribute('aria-pressed',String(theme==='dark'));
    toggle.title=theme==='dark'?'Switch to light mode':'Switch to dark mode';
  }
}
function applyPreferredTheme(){
  setTheme(themeMode==='system'?getSystemTheme():themeMode);
}
$('themeToggle').onclick=()=>{
  const next=state.theme==='dark'?'light':'dark';
  themeMode=next;
  try{
    localStorage.setItem(THEME_MODE_KEY,next);
  }catch(e){
    storageFailed=true;
  }
  setTheme(next);
  persist();
};
applyPreferredTheme();

// While the user has not manually selected a theme, follow OS/browser theme changes.
try{
  const colorSchemeQuery=window.matchMedia('(prefers-color-scheme: dark)');
  const onSystemThemeChange=()=>{
    if(themeMode==='system')applyPreferredTheme();
  };
  if(colorSchemeQuery.addEventListener){
    colorSchemeQuery.addEventListener('change',onSystemThemeChange);
  }else if(colorSchemeQuery.addListener){
    colorSchemeQuery.addListener(onSystemThemeChange);
  }
}catch(e){}
$('preferredDays').innerHTML=dayOrder.map(d=>`<label><input type="checkbox" value="${d}"> ${dayNames[d].slice(0,3)}</label>`).join('');
function uid(){return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);}
function saveGeneratedSchedule(schedule,n){
  const catalog=Object.fromEntries(schedule.map(r=>[courseGroupKey(r),clone(groups[courseGroupKey(r)]||[r])]));
  const eligibleCatalog=Object.fromEntries(schedule.map(r=>{
    const key=courseGroupKey(r);
    const eligible=typeof eligibleSectionsForGroup==='function'
      ? eligibleSectionsForGroup(key)
      : (groups[key]||[]).filter(section=>isOpen(section)&&validSection(section));
    return [key,clone(eligible)];
  }));
  const draft={id:uid(),name:`Schedule ${n} · ${state.drafts.length+1}`,schedule:clone(schedule),catalog,eligibleCatalog,source:offeringName||'Course offering',created:Date.now()};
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
  if(!a){
    $('dashboard').innerHTML=`<section class="card empty"><h2>No final routine yet</h2><p>Generate a schedule, save a draft, edit the sections you registered for, then activate it.</p><button data-go="planner" class="primary">Open planner</button> <button data-go="routine">My saved drafts (${state.drafts.length})</button></section>`;
    return;
  }

  const stats=routineStats(a.schedule);
  const c=currentContext(a.schedule);
  const m=state.commute;
  const sample=/sample|demo/i.test(a.source);
  const hasNext=!!c.next;
  const minutesUntilNext=hasNext ? Math.max(0,(c.next.start-c.minute)+(c.offset*1440)) : null;

  const countdownText=(minutes)=>{
    if(minutes===null)return 'No upcoming class';
    if(minutes<=0)return 'Starting now';
    const days=Math.floor(minutes/1440);
    const hours=Math.floor((minutes%1440)/60);
    const mins=minutes%60;
    if(days)return `${days}d ${hours}h ${mins}m`;
    if(hours)return `${hours}h ${mins}m`;
    return `${mins} min`;
  };

  let departureHtml='<strong class="departure-value">No upcoming class</strong>';
  if(hasNext){
    const routeMinutes=Number(m.travelMinutes);
    const oneWay=Number.isFinite(routeMinutes)&&routeMinutes>0?Math.ceil(routeMinutes)+COMMUTE_BUFFER_MINUTES:null;
    const departureIn=oneWay===null?null:minutesUntilNext-oneWay;
    const rawDeparture=oneWay===null?c.next.start:c.next.start-oneWay;
    const departureDayOffset=c.offset+Math.floor(rawDeparture/1440);
    const departureMinute=((rawDeparture%1440)+1440)%1440;
    const departureDay=dayNames[dayOrder[(dayOrder.indexOf(c.day)+departureDayOffset+14)%7]];
    const departureTime=formatTimeValue(departureMinute);
    const statusText=oneWay===null?'Enter your commute time in Commute':departureIn>0
      ? `Leave in ${countdownText(departureIn)}`
      : minutesUntilNext<=0 ? 'Class is starting now' : 'Leave now';
    const dayText=departureDayOffset===0?'Today':departureDayOffset===1?'Tomorrow':departureDay;
    departureHtml=`
      <span class="departure-status">${esc(statusText)}</span>
      <strong class="departure-value">${esc(oneWay===null?'—':departureTime)}</strong>
      <span class="departure-meta">${oneWay===null?'Enter single-trip travel time on the Commute page':`${esc(dayText)} · ${Math.ceil(routeMinutes)} min travel + ${COMMUTE_BUFFER_MINUTES} min safety buffer`}</span>`;
  }

  let currentClassHtml='';
  if(c.current){
    const duration=Math.max(1,c.current.end-c.current.start);
    const elapsed=Math.max(0,Math.min(duration,c.minute-c.current.start));
    const progress=Math.round((elapsed/duration)*100);
    const remaining=Math.max(0,c.current.end-c.minute);
    currentClassHtml=`
      <div class="dashboard-current-class">
        <div class="dashboard-card-heading">
          <span class="eyebrow">CLASS IN PROGRESS</span>
          <span class="dashboard-live-indicator"><i></i> LIVE</span>
        </div>
        ${classCard(c.current)}
        <div class="class-progress-meta">
          <span>${progress}% completed</span>
          <strong>${countdownText(remaining)} left</strong>
        </div>
        <div class="class-progress-track" role="progressbar"
             aria-label="Current class progress" aria-valuemin="0"
             aria-valuemax="100" aria-valuenow="${progress}">
          <span style="width:${progress}%"></span>
        </div>
      </div>`;
  }

  const nextClassHtml=hasNext?`
    <div class="dashboard-next-class">
      <div class="dashboard-card-heading">
        <span class="eyebrow">${c.offset===0?'NEXT CLASS TODAY':`UPCOMING · ${esc(dayNames[c.next.day]||'')}`}</span>
        <strong class="next-countdown">${esc(countdownText(minutesUntilNext))}</strong>
      </div>
      ${classCard(c.next)}
    </div>`:'<p class="hint">No upcoming class found in your active routine.</p>';

  const todayHtml=c.today.length?c.today.map(classCard).join(''):'<p class="hint">No classes today.</p>';

  $('dashboard').innerHTML=`
    <section class="card dashboard-overview-card">
      <div class="section-heading">
        <div>
          <span class="eyebrow">ACTIVE FINAL ROUTINE${sample?' · SAMPLE':''}</span>
          <h2>${esc(a.name)}</h2>
        </div>
        <button data-go="routine">Manage</button>
      </div>
      <div class="metric-grid">
        ${metric('Campus days',stats.days+' / week')}
        ${metric('Weekly commute',Number.isFinite(Number(m.travelMinutes))&&Number(m.travelMinutes)>0?Math.round(stats.days*2*Number(m.travelMinutes))+' min':'Not calculated')}
        ${metric('Weekly class gaps',stats.gap+' min')}
        ${metric('Courses',stats.courses)}
      </div>
    </section>

    <section class="card dashboard-timing-card">
      <div class="dashboard-card-heading">
        <div><span class="eyebrow">CAMPUS CLOCK · DHAKA</span><h2>${esc(dayNames[c.day]||'')}</h2></div>
      </div>
      <div class="dashboard-departure">
        <span class="eyebrow">WHEN TO LEAVE</span>
        ${departureHtml}
      </div>
      ${currentClassHtml}
      <div class="dashboard-next-wrap">${nextClassHtml}</div>
      <h3>Today's classes</h3>
      ${todayHtml}
    </section>`;
}
function renderRoutines(){
  $('savedList').innerHTML=`
    <section class="card">
      <div class="section-heading">
        <h2>Saved drafts (${state.drafts.length})</h2>
        <button data-go="planner">New schedule</button>
      </div>
      <p class="hint">Open a draft's Weekly view to see all eligible sections that share the same class days and times. Finalize only the section you actually registered for.</p>
      ${state.drafts.length?state.drafts.map(d=>`
        <div class="draft-row">
          <div>
            <strong>${esc(d.name)}</strong>
            <small>${campusDays(d.schedule)} days · ${scheduleGap(d.schedule).total} min gap · ${esc(d.source)}</small>
          </div>
          <div class="button-row">
            <button data-edit="${esc(d.id)}">Edit &amp; finalize</button>
            <button data-view="${esc(d.id)}">Weekly</button>
            <button data-delete="${esc(d.id)}" class="danger-btn">Delete</button>
          </div>
        </div>`).join(''):'<p class="hint">Your generated schedules will appear here.</p>'}
    </section>`;

  const a=state.active;
  $('activeRoutine').innerHTML=a?`
    <section class="card">
      <span class="eyebrow">ACTIVE FINAL ROUTINE</span>
      <h2>${esc(a.name)}</h2>
      <p class="hint">${esc(a.source)} · Exact registered sections</p>
      <div class="button-row">
        <button id="editActive" class="primary">Edit registered sections</button>
        <button id="viewActive">Weekly table / PNG</button>
        <button id="clearActive" class="danger-btn">Deactivate</button>
      </div>
      <div class="final-table">${buildWeeklyTable(a.schedule,true)}</div>
    </section>`:
    '<section class="card empty"><h2>Final routine</h2><p>No active final routine. Choose a saved draft to begin.</p></section>';

  if(a){
    $('editActive').onclick=()=>openEditor(a,true);
    $('viewActive').onclick=()=>openWeeklyModal(a.schedule,'Final routine',true);
    $('clearActive').onclick=async()=>{
      const confirmed=await cfConfirm('Deactivate your final routine? Saved drafts will remain.',{title:'Deactivate final routine',confirmText:'Deactivate',tone:'danger'});
      if(!confirmed)return;
      const previous=clone(state.active);
      state.active=null;
      closeEditor();
      persist();
      refresh();
      notify('Final routine deactivated.',{label:'Undo',onClick:()=>{
        if(state.active)return notify('A final routine is already active.');
        state.active=previous;
        persist();
        refresh();
        notify('Final routine restored.');
      }});
    };
  }

  $('savedList').querySelectorAll('[data-edit]').forEach(b=>
    b.onclick=()=>openEditor(state.drafts.find(d=>d.id===b.dataset.edit),false)
  );
  $('savedList').querySelectorAll('[data-view]').forEach(b=>
    b.onclick=()=>{
      const d=state.drafts.find(d=>d.id===b.dataset.view);
      if(d)openWeeklyModal(d.schedule,d.name,false,d.eligibleCatalog||d.catalog||null);
    }
  );
  $('savedList').querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{
    const id=b.dataset.delete;
    const index=state.drafts.findIndex(d=>d.id===id);
    if(index<0)return;
    const draft=state.drafts[index];
    const confirmed=await cfConfirm('Delete this draft? Your active final routine is independent.',{title:'Delete saved draft',confirmText:'Delete draft',tone:'danger'});
    if(!confirmed)return;
    state.drafts=state.drafts.filter(d=>d.id!==id);
    if(editing?.id===id&&!editing.active)closeEditor();
    persist();
    refresh();
    notify('Draft deleted.',{label:'Undo',onClick:()=>{
      if(state.drafts.some(d=>d.id===id))return notify('This draft is already restored.');
      state.drafts.splice(Math.min(index,state.drafts.length),0,draft);
      persist();
      refresh();
      notify('Draft restored.');
    }});
  });
}
function optionKey(r){return JSON.stringify([r.classId||'',r.section||'',sectionSlot(r),r.meetings?.map(m=>m.room)||[r.room]]);}
function openEditor(d,active){
  editing={id:d.id,active,source:d.source,catalog:clone(d.catalog||{}),eligibleCatalog:clone(d.eligibleCatalog||{}),name:d.name};editorSchedule=clone(d.schedule);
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
    const slot=sectionSlot(r);
    const eligible=editing.eligibleCatalog?.[courseGroupKey(r)]||opts.filter(o=>isOpen(o)&&validSection(o));
    const sameTime=eligible.filter(o=>sectionSlot(o)===slot);
    const sameTimeHtml=sameTime.length>1
      ? `<div class="same-time-alternatives"><strong>Other eligible sections with the same day and time:</strong><ul>${sameTime.map(o=>`<li>Section <b>${esc(o.section||'-')}</b> · Count ${esc(o.count??'-')} · Room ${esc(o.room||o.meetings?.[0]?.room||'Not listed')} · ${esc(o.faculty||o.meetings?.[0]?.faculty||'Faculty not listed')}</li>`).join('')}</ul></div>`
      : '';
    return `<div class="edit-course"><strong>${esc(r.code)} · ${esc(r.course)}</strong><label class="field">Registered section<select data-section-index="${i}">${opts.map((o,k)=>`<option value="${k}" ${k===(selectedIndex>=0?selectedIndex:fallback)?'selected':''}>${esc(o.section||'-')} · ${esc(o.status)} · ${esc(o.classId||'')} · ${esc(o.room||'Room not listed')}</option>`).join('')}</select></label>${sameTimeHtml}${(r.meetings?.length?r.meetings:[r]).map((m,j)=>`<div class="meeting-edit"><span>${esc(m.days)} · ${esc(displayTime(m.time))} ${esc(m.type||'')}</span><small>Faculty: ${esc(m.faculty||'Not listed')}</small><label class="field">Room (manual override if needed)<input data-room-course="${i}" data-room-meeting="${j}" value="${esc(m.room||'')}" placeholder="Room not listed"></label></div>`).join('')}</div>`;}).join('')}<div id="editorIssues" role="status">${issues.length?`<div class="warning"><strong>Cannot finalize until conflicts are resolved</strong><ul>${issues.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'<p class="success-note">✓ No schedule conflicts detected.</p>'}</div><div class="button-row"><button id="finalize" class="primary" ${issues.length?'disabled':''}>Save as active final routine</button><button id="previewEdit">Preview weekly table</button></div>`;
  $('routineName').oninput=e=>editing.name=e.target.value;
  $('cancelEdit').onclick=closeEditor;
  $('editor').querySelectorAll('[data-section-index]').forEach(el=>el.onchange=()=>{editorSchedule[Number(el.dataset.sectionIndex)]=clone(editorOptions[Number(el.dataset.sectionIndex)][Number(el.value)]);renderEditor();});
  $('editor').querySelectorAll('[data-room-course]').forEach(el=>el.oninput=()=>{const r=editorSchedule[Number(el.dataset.roomCourse)],j=Number(el.dataset.roomMeeting);if(r.meetings?.length){r.meetings[j].room=el.value.trim();if(j===0)r.room=r.meetings[0].room;}else r.room=el.value.trim();});
  $('previewEdit').onclick=()=>openWeeklyModal(editorSchedule,'Routine preview',true);
  $('finalize').onclick=()=>{if(conflictsIn(editorSchedule).length)return;state.active={id:editing.id,name:editing.name.trim()||'Final routine',source:editing.source,catalog:clone(editing.catalog),eligibleCatalog:clone(editing.eligibleCatalog||{}),schedule:clone(editorSchedule),updated:Date.now()};closeEditor();$('commuteRoutine').value='';roomSelection='';savedNotice('Final routine saved. Dashboard and navigation updated.');refresh();};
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
const COMMUTE_BUFFER_MINUTES=10;
function renderCommute(){
  const sel=$('commuteRoutine'),prev=sel.value;
  sel.innerHTML=`<option value="">Choose a routine</option>${state.active?'<option value="active">Active final routine</option>':''}${state.drafts.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}`;
  sel.value=[...sel.options].some(o=>o.value===prev)&&prev?prev:state.active?'active':state.drafts[0]?.id||'';

  const travelInput=$('travelMinutes');
  const costInput=$('travelCost');
  if(document.activeElement!==travelInput) travelInput.value=state.commute.travelMinutes??'';
  if(document.activeElement!==costInput) costInput.value=state.commute.travelCost??'';

  const status=$('commuteSaveStatus');
  if(status){
    const hasSaved=state.commute.travelMinutes!==null||state.commute.travelCost!==null;
    status.textContent=storageFailed
      ? 'Browser storage is unavailable. Your entries may not survive refresh.'
      : hasSaved?'Your commute details are saved on this device.':'Enter your details; they will save automatically on this device.';
  }
  updateCommute();
}
let commuteSaveTimeout=null;
let commuteSettingsDirty=false;

function readManualCommuteInputs(){
  const travelRaw=$('travelMinutes').value.trim();
  const costRaw=$('travelCost').value.trim();
  const travelValue=travelRaw===''?null:Number(travelRaw);
  const costValue=costRaw===''?null:Number(costRaw);

  state.commute={
    travelMinutes:travelValue===null?null:(Number.isFinite(travelValue)?Math.max(0,travelValue):null),
    travelCost:costValue===null?null:(Number.isFinite(costValue)?Math.max(0,costValue):null),
    singleTrip:true,
    safetyBuffer:COMMUTE_BUFFER_MINUTES,
    manualEntryVersion:1
  };
}

function setCommuteSaveStatus(message){
  const status=$('commuteSaveStatus');
  if(status)status.textContent=message;
}

function flushCommuteSettings(renderAfterSave=true){
  if(commuteSaveTimeout!==null){
    clearTimeout(commuteSaveTimeout);
    commuteSaveTimeout=null;
  }
  if(!commuteSettingsDirty)return true;

  readManualCommuteInputs();
  const saved=persist();
  commuteSettingsDirty=false;
  setCommuteSaveStatus(saved?'Saved on this device ✓':'Could not save. Check browser site-storage settings.');

  // Avoid expensive hidden-page rendering while the app is backgrounded.
  if(renderAfterSave&&!document.hidden){
    if(currentPage==='commute')updateCommute();
    if(currentPage==='home')renderDashboard();
  }
  return saved;
}

function queueCommuteSettingsSave(){
  readManualCommuteInputs();
  commuteSettingsDirty=true;
  setCommuteSaveStatus('Saving on this device…');

  // Results update while the user is on the Commute page; persistence is batched.
  if(currentPage==='commute')updateCommute();

  if(commuteSaveTimeout!==null)clearTimeout(commuteSaveTimeout);
  commuteSaveTimeout=setTimeout(()=>flushCommuteSettings(true),350);
}

function updateCommute(){
  const routineValue=$('commuteRoutine').value;
  const d=routineValue==='active'?state.active:state.drafts.find(r=>r.id===routineValue);
  const trip=Number(state.commute.travelMinutes);
  const cost=Number(state.commute.travelCost);
  const hasTrip=state.commute.travelMinutes!==null&&state.commute.travelMinutes!==undefined&&Number.isFinite(trip)&&trip>0;
  const hasCost=state.commute.travelCost!==null&&state.commute.travelCost!==undefined&&Number.isFinite(cost)&&cost>=0;

  if(!hasTrip){
    $('commuteResults').innerHTML='<div class="commute-empty-state"><strong>Enter your single-trip travel time</strong><span>Your Home Page departure time and weekly commute estimate will be calculated after you enter your usual one-way travel time.</span></div>';
    return;
  }
  if(!d){
    $('commuteResults').innerHTML='<div class="commute-empty-state"><strong>Choose a routine to see your weekly estimate</strong><span>Your one-way commute time is saved. Select an active routine or save a draft to calculate weekly travel.</span></div>';
    return;
  }

  const days=campusDays(d.schedule);
  const weeklyTravelMinutes=Math.round(days*2*trip);
  const weeklyCost=hasCost?days*2*cost:null;
  const dailyTravelMinutes=Math.round(2*trip);
  const money=value=>'৳'+Number(value).toLocaleString('en-BD',{maximumFractionDigits:2});
  $('commuteResults').innerHTML=`
    <h3 class="commute-summary-title">${esc(d.name)}</h3>
    <div class="metric-grid manual-commute-metrics">
      ${metric('Campus days',days+' / week')}
      ${metric('Weekly travel time',weeklyTravelMinutes+' min')}
      ${metric('Weekly travel cost',hasCost?money(weeklyCost):'Not entered')}
    </div>
    <div class="commute-breakdown">
      <p><strong>Single-trip travel:</strong> ${esc(String(trip))} min</p>
      <p><strong>Single-trip cost:</strong> ${hasCost?esc(money(cost)):'Not entered'}</p>
      <p><strong>Daily return journey:</strong> ${dailyTravelMinutes} min${hasCost?' · '+esc(money(cost*2)):''}</p>
      <p><strong>Home Page safety buffer:</strong> ${COMMUTE_BUFFER_MINUTES} min per departure</p>
    </div>`;
}
$('travelMinutes').addEventListener('input',queueCommuteSettingsSave);
$('travelCost').addEventListener('input',queueCommuteSettingsSave);
$('travelMinutes').addEventListener('change',()=>flushCommuteSettings(true));
$('travelCost').addEventListener('change',()=>flushCommuteSettings(true));
$('travelMinutes').addEventListener('blur',()=>flushCommuteSettings(true));
$('travelCost').addEventListener('blur',()=>flushCommuteSettings(true));
$('commuteRoutine').onchange=updateCommute;
// Shared with app.js: the scheduler's Balanced ranking reads the user's manual one-way commute time.
window.CF_getCommuteTravelMinutes=function(){
  const value=Number(state.commute?.travelMinutes);
  return Number.isFinite(value)&&value>0?value:0;
};


// Mobile browsers may background or discard a tab quickly; commit the current input values first.
function saveCommuteBeforeLeaving(){
  // Input events already update in-memory state; only flush if a value changed.
  if(commuteSettingsDirty)flushCommuteSettings(false);
}
window.addEventListener('pagehide',saveCommuteBeforeLeaving);

function refresh(){
  renderDashboard();
  renderRoutines();
  renderNavigation();
  renderCommute();
}
let campusFlowInitialised=false;
function initializeCampusFlow(){
  try{
    refresh();
    campusFlowInitialised=true;
    syncForegroundRefresh();
    if(storageFailed)notify('Browser storage is unavailable. Changes may not survive refresh.');
  }catch(error){
    console.error('CampusFlow initial render failed:',error);
    notify('Some dashboard information could not load. Tap Home to retry and check the browser console.');
  }
}
// Wait until every page element and script is ready before the first dashboard render.
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',initializeCampusFlow,{once:true});
}else{
  requestAnimationFrame(initializeCampusFlow);
}
// Foreground-only refresh: no recurring timer runs while the PWA is hidden or on another page.
let foregroundRefreshTimeout=null;
function stopForegroundRefresh(){
  if(foregroundRefreshTimeout!==null){
    clearTimeout(foregroundRefreshTimeout);
    foregroundRefreshTimeout=null;
  }
}
function refreshForegroundView(){
  if(document.hidden||!campusFlowInitialised)return;
  try{
    if(currentPage==='home')renderDashboard();
    else if(currentPage==='navigate'&&document.activeElement?.id!=='roomSelect')renderNavigation();
  }catch(error){
    console.error('CampusFlow foreground refresh failed:',error);
  }
  syncForegroundRefresh();
}
function syncForegroundRefresh(){
  stopForegroundRefresh();
  if(!document.hidden&&campusFlowInitialised&&(currentPage==='home'||currentPage==='navigate')){
    foregroundRefreshTimeout=setTimeout(refreshForegroundView,60000);
  }
}

// Mobile browsers may restore pages from memory without a full reload.
window.addEventListener('pageshow',()=>{
  if(campusFlowInitialised){
    try{
      if(currentPage==='home')renderDashboard();
      else if(currentPage==='navigate')renderNavigation();
      else if(currentPage==='commute')renderCommute();
    }catch(error){console.error('CampusFlow pageshow refresh failed:',error);}
    syncForegroundRefresh();
  }else{
    initializeCampusFlow();
  }
});

document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    stopForegroundRefresh();
    saveCommuteBeforeLeaving();
    return;
  }
  if(campusFlowInitialised){
    try{
      if(currentPage==='home')renderDashboard();
      else if(currentPage==='navigate')renderNavigation();
      else if(currentPage==='commute')renderCommute();
    }catch(error){console.error('CampusFlow visibility refresh failed:',error);}
    syncForegroundRefresh();
  }
});

// Expose read-only navigation helpers for diagnostics and testing.
window.CampusFlowNavigation={inferRoomLocation,buildWalkingRoute,currentContext};
