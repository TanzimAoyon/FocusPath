const stages=[
{title:'Find your true direction',short:'Clarify what you really want',emoji:'🧭',time:'8–12 min',desc:'A goal gives your effort direction instead of scattering it.',intro:'Choose one meaningful goal. Connect it to your real desire, strengths, skills, and values—not just what sounds impressive.',steps:[['Name one goal','Write one thing you genuinely want to learn or achieve.'],['Find your why','What makes this goal meaningful to you? Which value or emotion does it connect to?'],['Check your fit','What strengths or skills can help you? What would you like to grow?']],prompt:'My goal and why it matters…'},
{title:'Make the goal clear',short:'Shape a clear vision',emoji:'🎯',time:'8–10 min',desc:'Turn a fuzzy wish into a goal you can use to guide choices.',intro:'Make your goal clear enough to guide your next decision. Your vision can change as you learn more.',steps:[['Describe the result','What would progress look like in observable terms?'],['Set three horizons','Write a short-term milestone, a mid-term milestone, and a long-term outcome for this same goal.'],['Refine the vision','What still feels fuzzy? Write one question you need to answer.']],prompt:'My short-, mid-, and long-term milestones…'},
{title:'Choose the right work',short:'Find the important 20%',emoji:'🪴',time:'10 min',desc:'Focus on the few actions that create meaningful progress.',intro:'Not every task matters equally. Choose a small number of useful actions and keep the rest out of the way.',steps:[['Brain-dump possible tasks','List the actions you think could move your goal forward.'],['Pick the high-impact few','Which small set of tasks is most likely to create progress?'],['Choose today’s top 3','Write three important tasks for the morning. If you have more, keep them in a later list.']],prompt:'The highest-impact tasks for my goal…'},
{title:'Build a focus routine',short:'Use time blocks and energy',emoji:'⏱️',time:'10–15 min',desc:'Match demanding work to high-energy times and lighter work to low-energy times.',intro:'A realistic plan works with your attention and energy. Use time blocks to practise, observe, and adjust.',steps:[['Find your best focus window','When do you usually feel most alert?'],['Plan one time block','Choose one task, a start time, and a realistic duration.'],['Prepare the space','Close unrelated tabs, silence your phone, and decide what “done” means before starting.']],prompt:'My focus window and planned time block…'},
{title:'Remove friction',short:'Make focus easier',emoji:'🧹',time:'8–12 min',desc:'Reduce distractions and unnecessary effort before deep work begins.',intro:'Attention is easier to protect when distractions and small barriers are handled in advance.',steps:[['Audit your routine','Notice where social media, errands, notifications, or switching tasks consume time.'],['Choose one boundary','Set a specific limit or rule for one major distraction.'],['Set up your next session','Put what you need ready and remove one thing that might interrupt you.']],prompt:'The distraction I will reduce and how…'},
{title:'Protect your energy',short:'Work, rest, and recover',emoji:'🌿',time:'8–10 min',desc:'Use breaks, sleep, and recovery to make your routine sustainable.',intro:'Deep focus uses energy. Plan recovery rather than waiting until you feel completely drained.',steps:[['Choose a break rule','Decide when you will step away from a focus block.'],['Protect sleep','Name one small habit that helps you feel fresher and more focused.'],['Plan around energy','Choose a lighter task for low-energy periods instead of forcing demanding work.']],prompt:'My energy and recovery plan…'},
{title:'Review and improve',short:'Learn from each week',emoji:'🔄',time:'10–15 min',desc:'Reflect on results, improve the routine, and make room for flexibility.',intro:'Mastery comes from improving over time. A missed day or a dip in performance is feedback—not proof you have failed.',steps:[['Review the week','What helped? What got in the way? What did you actually finish?'],['Plan one improvement','Choose one specific adjustment for next week.'],['Allow a flexible day','If your routine is slipping, plan a lighter day or recovery and a clear return point.']],prompt:'My weekly lesson and next adjustment…'}
];
const API_URL=(location.protocol==='file:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')
  ?'http://127.0.0.1:3000/api'
  :'/api';
const $=id=>document.getElementById(id);let data=load();let currentStage=0,timerInt=null,timerRemaining=600;let authenticated=false,serverInitialized=false,activeAccount=null;let milestoneActionContext=null,milestoneRequestId=0,cloudSyncQueue=Promise.resolve(),cloudSyncWarningShown=false;
function todayKey(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
data.todos=data.todos||[];data.practices=data.practices||[];data.history=data.history||[];data.focusByHour=data.focusByHour||{};data.pauseCount=data.pauseCount||0;
function fresh(){
 const active=[],history=[];for(let i=0;i<7;i++){let d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);let k=todayKey(d);if(i<6)active.push(k);if(i<5)history.push({type:i%2?'practice':'task',title:i%2?'JavaScript functions practice':'Finish portfolio wireframe',date:k,time:'09:'+String(10+i*5).padStart(2,'0'),xp:i%2?10:15,minutes:[25,40,25,50,25][i]})}
 const now=todayKey();const tomorrow=plusDays(1);
 return{completed:[0,1,2],xp:420,streak:5,lastDone:now,activeDays:active,stageNotes:{0:'I want to build real projects consistently.',1:'Short: finish the prototype. Mid: complete the web course. Long: land a junior developer role.'},stepChecks:{},stageStepNotes:{},profile:{name:'Alex Morgan',handle:'alexfocus',email:'alex.morgan@example.com',bio:'Computer science student building consistent focus habits.',avatar:'🦊'},goals:[{id:'demo-goal-1',title:'Become confident in web development',why:'I want to build useful products and prepare for a junior developer role.',short:'Finish and deploy a small FocusPath prototype this month',mid:'Complete guided web development practice and build an independent project',long:'Create three strong portfolio projects and prepare for a junior developer role',shortProgress:100,midProgress:45,longProgress:18,progress:18,status:'active',targetDate:tomorrow,nextStep:'Finish the dashboard wireframe',log:[{date:now,text:'Reviewed the roadmap and scheduled a 25-minute coding session.',progress:18}],roadmap:{quote:'Small, well-practised steps make a developer’s confidence grow.',shortMilestones:[{title:'First working build',description:'Finish and deploy a small FocusPath prototype.'},{title:'Core coding rhythm',description:'Practice JavaScript concepts several times each week.'},{title:'Independent build',description:'Explain and complete one small project without copying it step-by-step.'}],midMilestone:{description:'Complete guided web development practice and build an independent project'},longMilestone:{description:'Create three strong portfolio projects and prepare for a junior developer role'},tasks:['Finish the dashboard wireframe','Practice JavaScript functions','Review the database schema'] },createdAt:now},{id:'demo-goal-2',title:'Learn to play acoustic guitar',why:'I want to build a musical skill through consistent daily practice and eventually play full songs confidently.',short:'Build clean chord changes and play a short progression steadily',mid:'Play three complete songs and move between common chords without stopping',long:'Perform a short acoustic set confidently with accurate timing and expression',shortProgress:100,midProgress:100,longProgress:100,progress:100,status:'done',targetDate:tomorrow,nextStep:'Review and maintain the routine',completed:[0,1,2,3,4,5,6],log:[{date:now,text:'Completed every roadmap stage and reached the long-term guitar milestone.',progress:100}],roadmap:{quote:'Repetition turns unfamiliar chords into music.',shortMilestones:[{title:'Clean chord control',description:'Change between G, C, D, and Em cleanly for short loops.'},{title:'Steady rhythm',description:'Keep a consistent down-strum rhythm for one complete progression.'},{title:'First short song',description:'Play a simple song slowly from beginning to end.'}],midMilestone:{description:'Play three complete songs and move between common chords without stopping'},longMilestone:{description:'Perform a short acoustic set confidently with accurate timing and expression'},tasks:['Practise chord changes','Record one song rehearsal','Review timing and expression']},createdAt:now}],goalProgressLogs:{},daily:{tasks:[{text:'Finish portfolio wireframe',done:true},{text:'Practice JavaScript array methods',done:false},{text:'Review database schema',done:false}],blockTime:'25',energy:'high',blockNote:'Finish portfolio wireframe'},habits:{social:true,errands:false,sleep:true,break:true},review:{wins:'Built a consistent morning routine.',blocks:'Phone notifications interrupted two study blocks.',energy:'Mornings before 11 am.',next:'Keep the phone out of reach for 25-minute blocks.',restPlan:'Keep Sundays light and resume Monday.'},minutes:'25',sound:'rain',shield:{focusMode:true,dnd:false,ready:true},focusSessions:7,todos:[{id:'demo-task-1',title:'Finish portfolio wireframe',priority:'high',date:now,time:'10:00',duration:25,notes:'Add desktop and mobile versions',reminder:true,done:true,createdAt:now,reminded:false},{id:'demo-task-2',title:'Practice JavaScript array methods',priority:'medium',date:now,time:'14:00',duration:25,notes:'Complete map, filter, and reduce exercises',reminder:true,done:false,createdAt:now,reminded:false},{id:'demo-task-3',title:'Review database schema',priority:'low',date:tomorrow,time:'11:00',duration:40,notes:'Check table relationships and sample queries',reminder:false,done:false,createdAt:now,reminded:false}],practices:[{id:'demo-practice-1',title:'JavaScript functions practice',date:now,time:'16:00',duration:25,plan:'Write five functions and test edge cases.',done:false,createdAt:now},{id:'demo-practice-2',title:'CSS Grid practice',date:tomorrow,time:'09:30',duration:40,plan:'Rebuild the dashboard layout using Grid.',done:false,createdAt:now}],history,pauseCount:2,pauseByHour:{9:1,14:1},focusByHour:{9:3,10:2,14:2,16:1},todoFilter:'today',practiceFilter:'today',lastRewardDate:now}
}
function ensureGoalState(state){
  state.goals=state.goals||[];
  if(state.activeGoalId&&!state.goals.some(goal=>goal.id===state.activeGoalId))state.activeGoalId=null;
  const legacyCompleted=Array.isArray(state.completed)?state.completed.slice():[0,1];
  state.goals.forEach((goal,index)=>{
    if(!Array.isArray(goal.completed)){
      goal.completed=goal.id===state.activeGoalId||(!state.activeGoalId&&index===0)
        ?legacyCompleted
        :[0,1];
    }
    normalizeGoalRoadmap(goal);
    ensureGoalMilestones(goal);
  });
  const defaultGoalId=state.activeGoalId||(state.goals[0]&&state.goals[0].id)||null;
  [...(state.todos||[]),...(state.practices||[])].forEach(item=>{
    if(item.goalId==null)item.goalId=defaultGoalId;
  });
  if(!state.activeGoalId)state.activeGoalId=defaultGoalId;
  state.goals.forEach(goal=>{
    const hadProgress=Number(goal.shortProgress)>0||Number(goal.midProgress)>0||Number(goal.longProgress)>0;
    [...(state.todos||[]),...(state.practices||[])].forEach(item=>{
      if(item.goalId!==goal.id||!item.done||item.goalProgressRecorded) return;
      if(!hadProgress){
        if(goal.shortProgress<100)goal.shortProgress=Math.min(100,goal.shortProgress+12);
        else{
          goal.midProgress=Math.min(100,goal.midProgress+5);
          goal.longProgress=Math.min(100,goal.longProgress+.625);
        }
        goal.progress=goal.longProgress;
      }
      item.goalProgressRecorded=true;
    });
    normalizeGoalRoadmap(goal);
  });
  const active=state.goals.find(goal=>goal.id===state.activeGoalId);
  if(active)state.completed=[...(active.completed||[0,1])];
}
function load(){
  try{
    let raw=localStorage.getItem('focuspathNotesV1');
    if(!raw){
      let demo=fresh();
      ensureGoalState(demo);
      demo.demoSeeded=true;
      localStorage.setItem('focuspathNotesV1',JSON.stringify(demo));
      return demo;
    }
    let saved=JSON.parse(raw);
    if(saved.demoSeeded!==true && (saved.xp||0)===0 && !(saved.todos||[]).length && !(saved.goals||[]).length){
      let demo=fresh();
      demo.demoSeeded=true;
      localStorage.setItem('focuspathNotesV1',JSON.stringify(demo));
      return demo;
    }
    const merged={...fresh(),...saved,demoSeeded:saved.demoSeeded===true};
    delete merged.account;
    ensureGoalState(merged);
    localStorage.setItem('focuspathNotesV1',JSON.stringify(merged));
    return merged;
  }catch(e){
    let demo=fresh();
    demo.demoSeeded=true;
    localStorage.setItem('focuspathNotesV1',JSON.stringify(demo));
    return demo;
  }
}
function accountStorageKey(userId){return 'focuspathNotesV1:user:'+userId}
function emptyAccountState(){
  return{
    completed:[],xp:0,streak:0,lastDone:null,activeDays:[],stageNotes:{},stepChecks:{},stageStepNotes:{},
    profile:{name:'',handle:'',email:'',bio:'',avatar:'👤'},goals:[],activeGoalId:null,goalProgressLogs:{},
    daily:{tasks:[],blockTime:'25',energy:'medium',blockNote:''},
    habits:{social:false,errands:false,sleep:false,break:false},
    review:{wins:'',blocks:'',energy:'',next:'',restPlan:''},
    minutes:'25',sound:'none',shield:{focusMode:false,dnd:false,ready:false},focusSessions:0,
    todos:[],practices:[],history:[],pauseCount:0,pauseByHour:{},focusByHour:{},
    todoFilter:'today',practiceFilter:'today',lastRewardDate:null
  };
}
function normalizeAccountState(state){
  const defaults=emptyAccountState();
  state.goals=Array.isArray(state.goals)?state.goals:[];
  state.todos=Array.isArray(state.todos)?state.todos:[];
  state.practices=Array.isArray(state.practices)?state.practices:[];
  state.history=Array.isArray(state.history)?state.history:[];
  state.activeDays=Array.isArray(state.activeDays)?state.activeDays:[];
  state.completed=Array.isArray(state.completed)?state.completed:[];
  state.profile={...defaults.profile,...(state.profile||{})};
  state.daily={...defaults.daily,...(state.daily||{})};
  state.habits={...defaults.habits,...(state.habits||{})};
  state.review={...defaults.review,...(state.review||{})};
  state.shield={...defaults.shield,...(state.shield||{})};
  state.stageNotes=state.stageNotes||{};
  state.stepChecks=state.stepChecks||{};
  state.stageStepNotes=state.stageStepNotes||{};
  state.goalProgressLogs=state.goalProgressLogs||{};
  state.pauseByHour=state.pauseByHour||{};
  state.focusByHour=state.focusByHour||{};
  state.xp=Number(state.xp)||0;
  state.streak=Number(state.streak)||0;
  state.focusSessions=Number(state.focusSessions)||0;
  state.pauseCount=Number(state.pauseCount)||0;
  ensureGoalState(state);
  return state;
}
function loadAccountState(userId){
  if(!userId)return emptyAccountState();
  try{
    const raw=localStorage.getItem(accountStorageKey(userId));
    if(!raw)return emptyAccountState();
    const saved=JSON.parse(raw);
    const state=normalizeAccountState({...emptyAccountState(),...saved});
    delete state.account;
    return state;
  }catch(error){
    console.error('Could not load this account’s browser cache:',error.message);
    return emptyAccountState();
  }
}
function localStateKey(){
  return activeAccount&&!activeAccount.guest&&activeAccount.userId
    ?accountStorageKey(activeAccount.userId)
    :'focuspathNotesV1';
}
function persist(){localStorage.setItem(localStateKey(),JSON.stringify(data));renderStats();if(!activeAccount?.guest)syncToServer()}
async function authorizedFetch(url,options={}){
  const account=activeAccount;
  if(!account?.accessToken)throw new Error('Sign in again to sync your account data.');
  const request=token=>fetch(url,{...options,headers:{...(options.headers||{}),Authorization:`Bearer ${token}`}});
  let response=await request(account.accessToken);
  if(response.status!==401||!account.refreshToken)return response;
  const refreshResponse=await fetch(API_URL+'/auth/refresh',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({refreshToken:account.refreshToken})
  });
  const refreshed=await refreshResponse.json().catch(()=>({}));
  if(!refreshResponse.ok||!refreshed.session?.access_token)throw new Error(refreshed.error||'Your session expired. Sign in again.');
  if(activeAccount!==account)throw new Error('The active account changed before sync completed.');
  account.accessToken=refreshed.session.access_token;
  account.refreshToken=refreshed.session.refresh_token||account.refreshToken;
  localStorage.setItem('focuspathActiveAccount',JSON.stringify(account));
  response=await request(account.accessToken);
  return response;
}
function syncToServer(){
  const account=activeAccount;
  if(!account?.accessToken)return;
  const snapshot=JSON.stringify(data);
  cloudSyncQueue=cloudSyncQueue.catch(()=>{}).then(async()=>{
    if(activeAccount!==account)return;
    const response=await authorizedFetch(API_URL+'/state',{
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body:snapshot
    });
    if(!response.ok){
      const payload=await response.json().catch(()=>({}));
      throw new Error(payload.error||`Cloud sync failed (${response.status}).`);
    }
    cloudSyncWarningShown=false;
  }).catch(error=>{
    console.error('Cloud sync failed:',error.message);
    if(!cloudSyncWarningShown){
      cloudSyncWarningShown=true;
      showToast('Cloud sync failed. Your changes remain saved on this browser.');
    }
  });
  return cloudSyncQueue;
}
async function loadFromServer(){
  try{
    const res=await authorizedFetch(API_URL+'/state');
    if(!res.ok){
      const payload=await res.json().catch(()=>({}));
      throw new Error(payload.error||`Cloud data could not be loaded (${res.status}).`);
    }
    const serverData=await res.json();
    if(!serverData){
      persist();
      return;
    }
    if(typeof serverData!=='object'||Array.isArray(serverData))throw new Error('Cloud data has an invalid format.');
    data=normalizeAccountState({...emptyAccountState(),...serverData});
    delete data.account;
    localStorage.setItem(localStateKey(),JSON.stringify(data));
    renderAllAppData();
    generateMissingGoalRoadmaps();
  }catch(e){
    console.error('Cloud data load failed:',e.message);
    showToast('Cloud data could not be loaded. Your browser copy is still available.');
  }
}
function showToast(s){let t=$('toast');if(!t)return;t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2100)}

let editingGoalId=null;
function makeId(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
async function addGoal(){
  const title=$('newGoalTitle').value.trim(), why=$('newGoalWhy').value.trim();
  if(!title){showToast('Give your goal a name first.');$('newGoalTitle').focus();return}
  data.goals=data.goals||[];
  const g={id:makeId(),title,why,short:'',mid:'',long:'',shortProgress:0,midProgress:0,longProgress:0,progress:0,completed:[0,1],status:'active',targetDate:'',nextStep:'',log:[],roadmap:null,createdAt:todayKey()};
  ensureGoalMilestones(g);
  data.goals.unshift(g);
  data.activeGoalId=g.id;
  persist();
  $('newGoalTitle').value='';
  $('newGoalWhy').value='';
  renderGoals();
  showToast('Creating your AI roadmap…');
  const generated=await generateGoalRoadmap(g);
  showToast(generated?'AI roadmap created for this goal 🌱':'Goal saved locally. AI service is unavailable.');
}
function updateGoal(id,key,value){
  const g=(data.goals||[]).find(x=>x.id===id);if(!g)return;
  if(key==='status'&&value==='done'&&!(Number(g.shortProgress)>=100&&Number(g.midProgress)>=100&&Number(g.longProgress)>=100)){
    showToast('A goal is achieved when all three milestones reach 100%.');
    renderGoals();
    return;
  }
  g[key]=value;persist();if(key==='status')renderGoals();
}
function addGoalLog(id){
  const g=(data.goals||[]).find(x=>x.id===id);if(!g)return;
  const box=$('goal-log-input-'+id),note=box.value.trim();if(!note){showToast('Write a quick progress note first.');return}
  g.log=g.log||[];g.log.unshift({date:todayKey(),text:note,progress:Number(g.progress)||0});
  box.value='';persist();renderGoals();showToast('Progress update saved ✓');
}
function deleteGoal(id){
  if(!confirm('Delete this goal and its progress history? This cannot be undone.'))return;
  data.goals=(data.goals||[]).filter(g=>g.id!==id);persist();renderGoals();showToast('Goal deleted.');
}
function milestoneDetails(goal,type){
  const completed=goal.status==='done'||(goal.completed||[]).length>=7;
  const progress=Math.min(100,Math.max(0,Number(goal[type+'Progress'])||0));
  const locked=!completed&&(type==='mid'?Number(goal.shortProgress)<100:type==='long'?Number(goal.midProgress)<40:false);
  const details={
    short:{title:'Short-term milestone',icon:'🌱',description:goal.short,unlock:'Available now'},
    mid:{title:'Mid-term milestone',icon:'🌿',description:goal.mid,unlock:'Unlocks when short-term progress reaches 100%'},
    long:{title:'Long-term milestone',icon:'🌳',description:goal.long,unlock:'Unlocks when mid-term progress reaches 40%'}
  }[type];
  return {...details,type,progress,locked};
}
function milestoneCardHTML(goal,type){
  const milestone=milestoneDetails(goal,type);
  const goalId=escapeHTML(goal.id);
  const activation=`openMilestoneDialog('${goalId}','${type}')`;
  return `<div class="horizon milestone-card ${milestone.locked?'milestone-locked':''}" role="button" tabindex="${milestone.locked?'-1':'0'}" aria-disabled="${milestone.locked}" aria-label="${milestone.locked?'Locked: ':'Select '}${escapeHTML(milestone.title)}" onclick="${activation}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${activation}}">
    <div class="milestone-card-head"><h4>${milestone.icon} ${escapeHTML(milestone.title)}</h4><span>${milestone.locked?'🔒 Locked':'Select milestone →'}</span></div>
    <small>${milestone.locked?milestone.unlock:type==='long'?'Your long-term target progresses slowly alongside mid-term work.':type==='mid'?'Work toward this after completing the short-term milestone.':'Progress through focused tasks and practice sessions.'}</small>
    <div class="milestone-readonly">${escapeHTML(milestone.description||'Milestone details are being prepared.')}</div>
    <div class="milestone-progress"><div class="progressbar"><span style="width:${milestone.progress}%"></span></div><strong>${Math.round(milestone.progress)}%</strong></div>
  </div>`;
}
function openMilestoneDialog(goalId,type){
  const goal=(data.goals||[]).find(item=>item.id===goalId);
  if(!goal)return;
  const milestone=milestoneDetails(goal,type);
  if(milestone.locked){showToast(milestone.unlock+'.');return}
  milestoneActionContext={goalId:goal.id,type,title:milestone.title,description:milestone.description,progress:milestone.progress,suggestions:null,error:null,loading:false,added:{task:[],practice:[]}};
  $('milestoneModalKicker').textContent=goal.title;
  $('milestoneModalTitle').textContent=milestone.title;
  $('milestoneModalDescription').textContent=milestone.description||'Milestone details are being prepared.';
  $('milestoneModalBar').style.width=milestone.progress+'%';
  $('milestoneModalPercent').textContent=Math.round(milestone.progress)+'% complete';
  $('milestoneModal').style.display='flex';
  $('milestoneModalStatus').textContent='Preparing goal-specific tasks and practice sessions…';
  loadMilestoneSuggestions(milestoneRequestId+1,goal,milestone);
}
function closeMilestoneDialog(){
  $('milestoneModal').style.display='none';
  clearMilestoneActionContext();
}
function clearMilestoneActionContext(){
  milestoneActionContext=null;
  renderMilestoneActionSuggestions('task');
  renderMilestoneActionSuggestions('practice');
}
async function loadMilestoneSuggestions(requestId,goal,milestone){
  milestoneRequestId=requestId;
  const context=milestoneActionContext;
  if(!context)return;
  context.loading=true;
  const status=$('milestoneModalStatus');
  try{
    const response=await fetch(`${API_URL}/ai/milestone-actions`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({goalTitle:goal.title,goalWhy:goal.why||'',milestoneType:milestone.type,milestoneTitle:milestone.title,milestoneDescription:milestone.description||'',progress:milestone.progress})
    });
    const payload=await response.json().catch(()=>({}));
    if(milestoneActionContext!==context||milestoneRequestId!==requestId)return;
    if(!response.ok){
      const message=payload.error||`Suggestion request failed (${response.status}).`;
      const details=typeof payload.details==='string'?payload.details.trim():'';
      throw new Error(details?`${message} ${details}`:message);
    }
    const tasks=Array.isArray(payload?.tasks)?payload.tasks:[];
    const practices=Array.isArray(payload?.practices)?payload.practices:[];
    const normalize=(items,kind)=>items.map(item=>{
      if(!item||typeof item!=='object'||Array.isArray(item))return null;
      const title=String(item.title??'').trim();
      const rawDescription=kind==='task'
        ?item.details??item.description??item.plan??''
        :item.plan??item.description??item.details??'';
      const description=String(rawDescription).trim();
      if(!title||!description)return null;
      const rawPriority=String(item.priority||'').toLowerCase();
      const priority=['high','medium','low'].includes(rawPriority)?rawPriority:'medium';
      const duration=[10,15,25,40,50,60,90].includes(Number(item.duration))?Number(item.duration):25;
      return {title,description,priority,duration};
    }).filter(Boolean).slice(0,2);
    const suggestions={tasks:normalize(tasks,'task'),practices:normalize(practices,'practice')};
    if(!suggestions.tasks.length||!suggestions.practices.length)throw new Error('The AI response did not include both task and practice suggestions. Try again or create your own.');
    context.suggestions=suggestions;
    context.error=null;
  }catch(error){
    context.error=error.message||'Could not load AI suggestions.';
  }finally{
    if(milestoneActionContext===context&&milestoneRequestId===requestId){
      context.loading=false;
      if(status)status.textContent=context.error?`AI suggestions unavailable: ${context.error}`:'AI suggestions are ready for this milestone.';
      renderMilestoneActionSuggestions('task');
      renderMilestoneActionSuggestions('practice');
    }
  }
}
function openMilestoneAction(kind){
  if(!milestoneActionContext)return;
  $('milestoneModal').style.display='none';
  showView(kind==='task'?'todos':'practice');
  renderMilestoneActionSuggestions(kind);
}
function retryMilestoneSuggestions(){
  const context=milestoneActionContext;
  const goal=(data.goals||[]).find(item=>item.id===context?.goalId);
  if(!context||!goal)return;
  const milestone=milestoneDetails(goal,context.type);
  context.loading=true;context.error=null;context.suggestions=null;
  renderMilestoneActionSuggestions('task');renderMilestoneActionSuggestions('practice');
  loadMilestoneSuggestions(milestoneRequestId+1,goal,milestone);
}
function renderMilestoneActionSuggestions(kind){
  const panel=$(kind==='task'?'todoMilestoneSuggestions':'practiceMilestoneSuggestions');
  if(!panel)return;
  const context=milestoneActionContext;
  if(!context){panel.hidden=true;panel.innerHTML='';return}
  panel.hidden=false;
  const noun=kind==='task'?'tasks':'practice sessions';
  let content='';
  if(context.loading)content='<p class="muted" role="status">Creating suggestions for your milestone and progress…</p>';
  else if(context.error)content=`<p class="milestone-suggestion-error" role="alert">AI suggestions unavailable: ${escapeHTML(context.error)} You can still create your own ${noun} below. <button class="small-link" type="button" onclick="retryMilestoneSuggestions()">Try again</button></p>`;
  else if(context.suggestions){
    const items=context.suggestions[kind==='task'?'tasks':'practices'];
    content=items.map((item,index)=>{
      const added=context.added[kind][index];
      return `<article class="milestone-suggestion"><div><h4>${escapeHTML(item.title)}</h4><p>${escapeHTML(item.description)}</p><div class="milestone-suggestion-meta"><span>${item.duration} min</span><span class="priority ${item.priority}">${item.priority}</span></div></div><button class="btn ${added?'secondary':''}" type="button" ${added?'disabled':''} onclick="addMilestoneSuggestion('${kind}',${index})">${added?'Added ✓':kind==='task'?'Add task':'Add session'}</button></article>`;
    }).join('');
  }
  panel.innerHTML=`<div class="milestone-suggestion-heading"><div><strong>For ${escapeHTML(context.title)}</strong><small>${Math.round(context.progress)}% complete · AI suggestions based on this milestone</small></div><button class="small-link" type="button" onclick="clearMilestoneActionContext()">Clear milestone</button></div>${content}`;
}
function addMilestoneSuggestion(kind,index){
  const context=milestoneActionContext;
  const suggestion=context?.suggestions?.[kind==='task'?'tasks':'practices']?.[index];
  if(!context||!suggestion||context.added[kind][index])return;
  const goal=(data.goals||[]).find(item=>item.id===context.goalId);
  if(!goal){showToast('This goal is no longer available.');return}
  const common={id:makeId(),title:suggestion.title,priority:suggestion.priority,duration:suggestion.duration,done:false,createdAt:todayKey(),goalId:goal.id,milestoneType:context.type,milestoneTitle:context.title};
  if(kind==='task'){
    const task={...common,date:todayKey(),time:'',notes:suggestion.description,reminder:false,reminded:false};
    data.todos.unshift(task);
    context.added.task[index]=true;
    persist();renderTodos();scheduleReminder(task);
  }else{
    data.practices.unshift({...common,date:todayKey(),time:'',plan:suggestion.description});
    context.added.practice[index]=true;
    persist();renderPractices();
  }
  renderMilestoneActionSuggestions(kind);
  showToast(kind==='task'?'Milestone task added to your To-do list.':'Milestone practice session added.');
}
function renderGoals(){
  const goals=data.goals||[];goals.forEach(goal=>{ensureGoalMilestones(goal);normalizeGoalRoadmap(goal)});$('goalCount').textContent=goals.length+' goal'+(goals.length===1?'':'s');
  if(!goals.length){$('goalList').innerHTML='<div class="empty-state"><strong>No goals yet.</strong><br>Create your first goal above. Then describe what you want to achieve soon, in the medium term, and in the long term.</div>';return}
  $('goalList').innerHTML=goals.map((g,idx)=>`
  <article class="goal-card">
    <div class="goal-top"><div><div class="eyebrow">GOAL ${goals.length-idx}</div><h3>${escapeHTML(g.title)}</h3><div class="muted" style="margin-top:6px">${escapeHTML(g.why||'')}</div>${g.roadmapNeedsGeneration?`<small class="muted">${g.roadmapGenerationFailed?'AI roadmap unavailable; showing goal-specific starter milestones.':'Preparing personalized milestones…'}</small>`:''}</div><span class="goal-status">${g.status==='done'?'✓ Achieved':g.status==='paused'?'Ⅱ Paused':'● In progress'}</span></div>
    <div class="milestone-list">${['short','mid','long'].map(type=>milestoneCardHTML(g,type)).join('')}</div>
    <div class="goal-fields">
      <div class="field"><label>Target date (optional)</label><input type="date" value="${escapeHTML(g.targetDate||'')}" onchange="updateGoal('${g.id}','targetDate',this.value)"></div>
      <div class="field"><label>Status</label><select onchange="updateGoal('${g.id}','status',this.value)"><option value="active" ${g.status==='active'?'selected':''}>In progress</option><option value="paused" ${g.status==='paused'?'selected':''}>Paused / rethinking</option><option value="done" ${g.status==='done'?'selected':''}>Achieved</option></select></div>
      <div class="field wide"><label>Next concrete action</label><input value="${escapeHTML(g.nextStep||'')}" oninput="updateGoal('${g.id}','nextStep',this.value)" placeholder="The next small action I will take…"></div>
    </div>
    <div class="field"><label>Progress journal</label><textarea id="goal-log-input-${g.id}" placeholder="What did you do, learn, or overcome? Add a dated progress update."></textarea><button class="btn secondary" onclick="addGoalLog('${g.id}')">＋ Save progress update</button></div>
    <div><strong style="font-size:13px">Progress history (${(g.log||[]).length})</strong>${(g.log||[]).length?(g.log||[]).map(item=>`<div class="log-entry"><strong>${escapeHTML(item.date)}</strong> · ${escapeHTML(item.text)} <span class="muted">(${Number(item.progress)||0}% progress at the time)</span></div>`).join(''):'<div class="muted" style="margin-top:7px">Your dated progress notes will appear here.</div>'}</div>
    <div class="goal-actions"><button class="btn" onclick="openGoalRoadmap('${g.id}')">Open this goal roadmap</button><button class="btn ghost" onclick="deleteGoal('${g.id}')">Delete goal</button></div>
  </article>`).join('');
}

function renderStats(){$('xpTop').textContent=data.xp;$('streakTop').textContent=data.streak;const goal=activeGoal();if(goal)normalizeGoalRoadmap(goal);const completed=(goal?.completed||data.completed||[]).length;$('doneStat').textContent=completed+'/7';$('streakStat').textContent=data.streak+' 🔥';$('minutesStat').textContent=(data.minutes||'10')+' min';$('roadmapCount').textContent=completed+'/7 done';$('roadmapBar').style.width=(completed/7*100)+'%';$('weekBar').style.width=(Math.min(7,new Set(data.activeDays||[]).size)/7*100)+'%';$('weekSummary').textContent=(data.activeDays||[]).length?'You have logged '+new Set(data.activeDays).size+' active days. Keep it realistic.':'Your week starts with one focused session.';renderWeek();renderGoalHome()}
function renderWeek(){let host=$('weekDots');host.innerHTML='';let now=new Date(),day=now.getDay(),monday=new Date(now);monday.setDate(now.getDate()+(day===0?-6:1-day));let labels=['M','T','W','T','F','S','S'];for(let i=0;i<7;i++){let d=new Date(monday);d.setDate(monday.getDate()+i);let k=todayKey(d),on=(data.activeDays||[]).includes(k);host.innerHTML+=`<div class="day"><div class="dot ${on?'on':''}">${on?'✓':d.getDate()}</div>${labels[i]}</div>`}}
function isStageUnlocked(index,goal){
  if(!goal)return index<=2;
  if(goal.status==='done'||(goal.completed||[]).length>=7)return true;
  const short=Number(goal.shortProgress)||0,mid=Number(goal.midProgress)||0;
  if(index<=1)return true;
  if(index===2)return short>=100;
  if(index===3)return mid>=40;
  if(index===4||index===5)return mid>=50;
  if(index===6)return mid>=60;
  return false;
}
function activeGoal(){
  return (data.goals||[]).find(g=>g.id===data.activeGoalId)||data.goals?.[0];
}

function ensureGoalMilestones(goal){
  if(!goal)return;
  goal.roadmap=goal.roadmap&&typeof goal.roadmap==='object'?goal.roadmap:{};
  const hasGeneratedRoadmap=!!(
    goal.roadmap.shortMilestones?.some(milestone=>milestone?.description) &&
    goal.roadmap.midMilestone?.description &&
    goal.roadmap.longMilestone?.description
  );
  goal.roadmapNeedsGeneration=!hasGeneratedRoadmap;
  const short=goal.roadmap.shortMilestones?.[0]?.description||goal.short;
  const mid=goal.roadmap.midMilestone?.description||goal.mid;
  const long=goal.roadmap.longMilestone?.description||goal.long;
  goal.short=short||`Complete an initial focused practice session toward “${goal.title}” and record what you can do.`;
  goal.mid=mid||`Practise “${goal.title}” consistently and apply the skill in increasingly independent tasks.`;
  goal.long=long||`Reach the goal you set: “${goal.title}”.`;
  goal.roadmap.shortMilestones=Array.isArray(goal.roadmap.shortMilestones)&&goal.roadmap.shortMilestones.length
    ?goal.roadmap.shortMilestones
    :[{title:'First practice outcome',description:goal.short}];
  goal.roadmap.midMilestone=goal.roadmap.midMilestone||{title:'Build independence',description:goal.mid};
  goal.roadmap.longMilestone=goal.roadmap.longMilestone||{title:'Reach the goal',description:goal.long};
  goal.shortProgress=Math.max(0,Math.min(100,Number(goal.shortProgress)||0));
  goal.midProgress=Math.max(0,Math.min(100,Number(goal.midProgress)||0));
  goal.longProgress=Math.max(0,Math.min(100,Number(goal.longProgress)||0));
  goal.progress=goal.longProgress;
}

const roadmapRequests=new Set();
async function generateGoalRoadmap(goal){
  if(!goal||!goal.roadmapNeedsGeneration||roadmapRequests.has(goal.id))return false;
  roadmapRequests.add(goal.id);
  goal.roadmapGenerating=true;
  try{
    const response=await fetch(API_URL+'/ai/roadmap',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({title:goal.title,why:goal.why||''})
    });
    if(!response.ok)throw new Error('AI roadmap service returned '+response.status);
    const roadmap=await response.json();
    goal.roadmap=roadmap;
    goal.short=roadmap.shortMilestones?.[0]?.description||goal.short;
    goal.mid=roadmap.midMilestone?.description||goal.mid;
    goal.long=roadmap.longMilestone?.description||goal.long;
    goal.nextStep=roadmap.tasks?.[0]||goal.nextStep;
    goal.roadmapNeedsGeneration=false;
    goal.roadmapGenerationFailed=false;
    ensureGoalMilestones(goal);
    persist();
    renderGoals();
    renderRoadmaps();
    return true;
  }catch(e){
    goal.roadmapGenerationFailed=true;
    persist();
    renderGoals();
    return false;
  }finally{
    goal.roadmapGenerating=false;
    roadmapRequests.delete(goal.id);
  }
}

function generateMissingGoalRoadmaps(){
  const pending=(data.goals||[]).filter(goal=>goal.roadmapNeedsGeneration&&!roadmapRequests.has(goal.id));
  if(!pending.length)return;
  Promise.all(pending.map(goal=>generateGoalRoadmap(goal))).then(results=>{
    if(results.some(result=>!result)){
      showToast('AI roadmaps are unavailable right now; goal-specific starter milestones are shown.');
    }
  });
}

function normalizeGoalRoadmap(goal){
  if(!goal)return;
  const isCompletedGoal=(Number(goal.shortProgress)||0)>=100&&
    (Number(goal.midProgress)||0)>=100&&(Number(goal.longProgress)||0)>=100;
  if(isCompletedGoal){
    goal.status='done';
    goal.shortProgress=100;
    goal.midProgress=100;
    goal.longProgress=100;
    goal.progress=100;
    goal.completed=[0,1,2,3,4,5,6];
  }else{
    if(goal.status==='done')goal.status='active';
    const short=Number(goal.shortProgress)||0;
    const mid=Number(goal.midProgress)||0;
    const original=(goal.completed||[]).filter(index=>Number.isInteger(index)&&index>=0&&index<=6);
    const completed=original.length?original:[0,1];
    if(short<100)completed.splice(completed.indexOf(2),completed.includes(2)?1:0);
    if(mid<40)completed.splice(completed.indexOf(3),completed.includes(3)?1:0);
    if(mid<50){[4,5].forEach(index=>{if(completed.includes(index))completed.splice(completed.indexOf(index),1)})}
    if(mid<60&&completed.includes(6))completed.splice(completed.indexOf(6),1);
    goal.completed=[...new Set(completed)].sort((a,b)=>a-b);
  }
}

function refreshGoalProgress(goal){
  if(!goal)return [];
  ensureGoalMilestones(goal);
  const previousShort=Number(goal.previousShortProgress)||0;
  const previousMid=Number(goal.previousMidProgress)||0;
  const unlocks=[];
  if(previousShort<100&&goal.shortProgress>=100)unlocks.push(2);
  if(previousMid<40&&goal.midProgress>=40)unlocks.push(3);
  if(previousMid<50&&goal.midProgress>=50)unlocks.push(4,5);
  if(previousMid<60&&goal.midProgress>=60)unlocks.push(6);
  delete goal.previousShortProgress;
  delete goal.previousMidProgress;
  normalizeGoalRoadmap(goal);
  return unlocks;
}
function roadmapHTML(full){const goal=activeGoal();return stages.map((s,i)=>{const completedForView=goal?.completed||[];let done=completedForView.includes(i);let unlocked=isStageUnlocked(i,goal);let firstOpen=stages.findIndex((x,j)=>isStageUnlocked(j,goal)&&!completedForView.includes(j));let current=firstOpen===i;let state=done?'done':!unlocked?'locked':current?'current':'';return `<div class="stage ${state}"><button class="node" ${unlocked?'':'disabled'} onclick="openStage(${i})" aria-label="Open ${s.title}">${s.emoji}</button><div class="stage-info"><div class="stage-title">${s.title}</div><div class="stage-desc">${s.desc}</div><div class="stage-meta">${done?'✓ Completed':!unlocked?'🔒 Locked by milestone progress':current?'▶ Next suggested · '+s.time:'○ Available · '+s.time}</div></div></div>`}).join('')}
function renderRoadmaps(){$('homeRoadmap').innerHTML=roadmapHTML(false);$('fullRoadmap').innerHTML=roadmapHTML(true)}

function openGoalRoadmap(id){
  data.activeGoalId=id;
  const goal=(data.goals||[]).find(g=>g.id===id);
  if(goal){
    normalizeGoalRoadmap(goal);
    data.completed=[...(goal.completed||[0,1])];
  }
  persist();
  renderRoadmaps();
  showView('roadmap');
  showToast('Opened: '+(goal?.title||'Goal roadmap'));
}

function renderGoalHome(){
  const goal=activeGoal();
  const quoteEl=document.querySelector('.quote');
  const heroText=$('heroText');
  const note=document.querySelector('.sidebar-note');
  if(!goal){
    if(quoteEl)quoteEl.innerHTML='<b>Start with your goal</b>Your focus journey begins with what matters to you.';
    if(heroText)heroText.textContent='Create your first goal to build a personalized roadmap.';
    if(note)note.innerHTML='<strong>🌱 Your focus journey</strong>Choose a goal to create a path that fits you.';
    return;
  }
  const quote=goal.roadmap?.quote;
  if(quoteEl&&quote){
    quoteEl.innerHTML=`<b>For your goal: ${escapeHTML(goal.title)}</b>“${escapeHTML(quote)}”`;
  }
  if(heroText){
    heroText.textContent=`${goal.nextStep?'Next: '+goal.nextStep+'. ':''}${goal.mid?'Your mid-term milestone: '+goal.mid:''}`;
  }
  if(note){
    note.innerHTML=`<strong>🌱 ${escapeHTML(goal.title)}</strong>${escapeHTML(goal.roadmap?.quote||goal.nextStep||'Make the next useful step small and specific.')}`;
  }
}

function showAchievement(stageName,description){
  let modal=$('achievementModal');
  if(!modal)return;
  $('achievementTitle').textContent='Stage unlocked';
  $('achievementName').textContent=stageName;
  $('achievementDesc').textContent=description;
  modal.style.display='flex';
  playAchievementTone();
}

function updateActiveGoalProgress(amount,goalId,milestoneType){
  const goal=(data.goals||[]).find(g=>g.id===(goalId||data.activeGoalId))||activeGoal();
  if(!goal)return;
  ensureGoalMilestones(goal);
  goal.previousShortProgress=goal.shortProgress;
  goal.previousMidProgress=goal.midProgress;
  goal.goalXP=(Number(goal.goalXP)||0)+(Number(amount)||0);
  if(milestoneType==='short'){
    goal.shortProgress=Math.min(100,goal.shortProgress+12);
  }else if(milestoneType==='mid'){
    if(goal.shortProgress<100){goal.shortProgress=Math.min(100,goal.shortProgress+12)}
    else{
      goal.midProgress=Math.min(100,goal.midProgress+5);
      goal.longProgress=Math.min(100,goal.longProgress+.625);
    }
  }else if(milestoneType==='long'){
    if(goal.midProgress>=40)goal.longProgress=Math.min(100,goal.longProgress+.625);
  }else if(goal.shortProgress<100){
    goal.shortProgress=Math.min(100,goal.shortProgress+12);
  }else{
    goal.midProgress=Math.min(100,goal.midProgress+5);
    goal.longProgress=Math.min(100,goal.longProgress+.625);
  }
  goal.progress=goal.longProgress;
  const unlocks=refreshGoalProgress(goal)||[];
  persist();
  renderStats();
  renderRoadmaps();
  if($('view-goals')?.classList.contains('active'))renderGoals();
  if(milestoneActionContext?.goalId===goal.id&&milestoneActionContext.type===milestoneType){
    milestoneActionContext.progress=Number(goal[milestoneType+'Progress'])||0;
    renderMilestoneActionSuggestions('task');
    renderMilestoneActionSuggestions('practice');
  }
  if(unlocks.length){
    const index=unlocks[0];
    showAchievement(stages[index].title,stages[index].desc);
  }
}

function closeAchievement(){
  const modal=$('achievementModal');
  if(modal)modal.style.display='none';
  showView('roadmap');
}

function playAchievementTone(){
  try{
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return;
    const c=new C();
    [523,659,784].forEach((frequency,index)=>{
      const o=c.createOscillator(),g=c.createGain();
      o.type='sine';o.frequency.value=frequency;o.connect(g);g.connect(c.destination);
      g.gain.setValueAtTime(0.0001,c.currentTime+index*.12);
      g.gain.exponentialRampToValueAtTime(.18,c.currentTime+index*.12+.02);
      g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+index*.12+.25);
      o.start(c.currentTime+index*.12);o.stop(c.currentTime+index*.12+.28);
    });
  }catch(e){}
}
function showView(v){localStorage.setItem('focuspathActiveView',v);document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));$('view-'+v)?.classList.add('active');document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===v));let titles={home:'Small steps. Clear direction.',roadmap:'Your path, one stage at a time.',goals:'Your goals, milestones, and progress.',todos:'Plan and prioritise tasks.',practice:'Practice sessions.',profile:'Your progress profile.',daily:'Focus on what matters today.',lesson:'Your next small win.'};$('pageTitle').textContent=titles[v]||'Your focus journey';renderGoalHome();if(v==='roadmap')renderRoadmaps();if(v==='daily')renderDaily();if(v==='goals')renderGoals();if(v==='todos')renderTodos();if(v==='practice')renderPractices();if(v==='profile'){renderProfileData();renderProfile('week')}window.scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('.nav button').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
function openNextLesson(){const goal=activeGoal(),completed=goal?.completed||data.completed||[];let i=stages.findIndex((s,j)=>isStageUnlocked(j,goal)&&!completed.includes(j));if(i<0){showToast('All available stages completed. Continue your mid-term practice.');showView('roadmap');return}openStage(i)}
function openStage(i){const goal=activeGoal();if(!isStageUnlocked(i,goal)){showToast('This step unlocks as your milestone progress grows.');return}currentStage=i;renderLesson();showView('lesson')}

function stageToolData(){data.stageTools=data.stageTools||{};return data.stageTools[currentStage]||(data.stageTools[currentStage]={})}
function saveStageTool(key,value){let t=stageToolData();t[key]=value;persist()}
function fieldValue(key){return escapeHTML((stageToolData()[key]||''))}
function renderStageTools(){
 const t=stageToolData();
 const input=(key,label,placeholder,type='text')=>`<div class="field"><label>${label}</label><input type="${type}" value="${fieldValue(key)}" placeholder="${placeholder}" onchange="saveStageTool('${key}',this.value)"></div>`;
 const area=(key,label,placeholder)=>`<div class="field"><label>${label}</label><textarea oninput="saveStageTool('${key}',this.value)" placeholder="${placeholder}">${fieldValue(key)}</textarea></div>`;
 const select=(key,label,opts)=>`<div class="field"><label>${label}</label><select onchange="saveStageTool('${key}',this.value)">${opts.map(o=>`<option value="${o[0]}" ${String(t[key]||o[0])===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>`;
 if(currentStage===0)return `<div class="stage-tool"><h3>🧭 Define your goal</h3><p class="muted">Save a real goal and why it matters. You can also add it to your Goals tracker.</p>${input('goalTitle','My goal','What do I genuinely want to achieve?')}${area('goalWhy','Why it matters','Connect it to your values, strengths, and real desire.')}<button class="btn" onclick="createGoalFromStage()">Save to Goals tracker</button></div>`;
 if(currentStage===1){
  const goal=(data.goals||[]).find(g=>g.id===data.activeGoalId)||data.goals?.[0];
  if(goal)ensureGoalMilestones(goal);
  const milestones=goal?`<div class="milestone-list">${['short','mid','long'].map(type=>milestoneCardHTML(goal,type)).join('')}</div>`:'<div class="empty-state">Create or open a goal to receive goal-specific milestones.</div>';
  return `<div class="stage-tool"><h3>🎯 Three horizons for the same goal</h3><p class="muted">Choose an unlocked milestone to get task and practice ideas tailored to its stage and your progress.</p>${milestones}</div>`;
 }
 if(currentStage===2)return `<div class="stage-tool"><h3>🪴 Choose high-impact work</h3><p class="muted">Add possible actions, then select up to three priorities for today. Use the full To-do section for your complete task list.</p>${input('taskIdea','Possible action','One action that could move my goal forward')}${select('taskPriority','Priority',[['high','High — important now'],['medium','Medium — useful'],['low','Low — optional']])}<button class="btn" onclick="addStageTask()">Add action to To-do list</button><div class="field">${area('impactReason','Why is this high-impact?','Which small amount of work could create most progress?')}</div><button class="btn secondary" onclick="showView('todos')">Open full To-do list →</button></div>`;
 if(currentStage===3)return `<div class="stage-tool"><h3>⏱️ Schedule a real focus block</h3><p class="muted">Choose a task, start time, and duration. The timer will count down, let you pause/resume, and alert you when time is up.</p><div class="field"><label>Task to focus on</label><select id="roadmapTaskSelect">${(data.todos||[]).filter(x=>!x.done).map(x=>`<option value="${x.id}">${escapeHTML(x.title)}</option>`).join('')}<option value="custom">Use the task written below</option></select></div>${input('focusTask','Task name','What will I work on?')}${input('focusStart','Planned start time','', 'time')}${select('focusDuration','Focus duration',[['10','10 minutes'],['15','15 minutes'],['25','25 minutes'],['40','40 minutes'],['50','50 minutes'],['60','60 minutes'],['90','90 minutes']])}${select('energyLevel','Current energy',[['high','High — demanding work'],['medium','Medium — steady progress'],['low','Low — light work or rest']])}<button class="btn" onclick="startRoadmapBlock()">Start focus block ⏱</button><button class="btn secondary" onclick="showView('daily')">Open focus timer →</button></div>`;
 if(currentStage===4)return `<div class="stage-tool"><h3>🧹 Make distractions harder</h3><p class="muted">Choose a boundary you can actually follow. These settings are saved as your plan; they do not control other apps automatically.</p>${select('distractionType','Main distraction',[['social','Social media'],['notifications','Notifications'],['switching','Task switching'],['tabs','Unrelated tabs or websites']])}${select('phoneLocation','Phone position',[['away','Phone in another room or far away'],['near','Phone stays nearby']])}${area('distractionBoundary','My specific boundary','e.g. No social apps during my 25-minute focus block.')}${input('prepAction','One setup action','e.g. Put phone in another room')}<label class="habit"><input type="checkbox" ${t.boundaryDone?'checked':''} onchange="saveStageTool('boundaryDone',this.checked)"><span>I’ve prepared my environment<small>Confirmation only; this does not block apps.</small></span></label><button class="btn" onclick="lockInForToday()">Let’s Lock In</button><button class="btn secondary" onclick="openFocusShield()">Open Focus Shield setup</button></div>`;
 if(currentStage===5)return `<div class="stage-tool"><h3>🌿 Protect energy and recovery</h3><p class="muted">Create a sustainable work/rest plan rather than pushing until you burn out.</p>${select('breakRule','Break rule',[['5','5-minute break after each 25-minute block'],['10','10-minute break after each 50-minute block'],['custom','Take a break when focus drops']])}${select('energyWindow','Best focus window',[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening'],['varies','It varies']])}${area('sleepHabit','One sleep-supporting habit','A small habit that helps me feel rested…')}${area('lowEnergyPlan','Low-energy plan','What lighter task or recovery will I choose?')}<button class="btn" onclick="saveEnergyPlan()">Save energy plan</button></div>`;
 return `<div class="stage-tool"><h3>🔄 Weekly review and next improvement</h3><p class="muted">Review what happened, choose one adjustment, and make a realistic plan for returning after a difficult day.</p>${area('weekWins','What went well?','Wins, finished tasks, or useful progress…')}${area('weekBlocks','What got in the way?','Distractions, pauses, or unrealistic plans…')}${area('weekChange','One change for next week','A specific improvement I will try…')}${area('flexDay','Flexible / recovery plan','If I lose momentum, I will…')}<button class="btn" onclick="saveStageReview()">Save weekly review</button><button class="btn secondary" onclick="showView('profile')">View progress charts →</button></div>`;
}
function renderLesson(){let s=stages[currentStage],goal=activeGoal(),completed=goal?.completed||data.completed||[];$('lessonKicker').textContent='STAGE '+(currentStage+1)+' OF 7 · '+s.time.toUpperCase();$('lessonEmoji').textContent=s.emoji;$('lessonTitle').textContent=s.title;$('lessonIntro').textContent=s.intro;$('reflection').value=data.stageNotes[currentStage]||'';$('lessonSteps').innerHTML=renderStageTools();$('reflection').oninput=()=>{data.stageNotes[currentStage]=$('reflection').value;persist()};$('stepCount').textContent='Use the tools above';$('completeBtn').textContent=completed.includes(currentStage)?'Stage completed ✓':'Complete stage ✓';$('completeBtn').disabled=completed.includes(currentStage)||!isStageUnlocked(currentStage,goal);const reflectionField=$('reflection')?.closest('.field');if(reflectionField)reflectionField.style.display=currentStage===0?'none':''}
function toggleStep(i,j,v){data.stepChecks[i+'-'+j]=v;persist();renderLesson()}
function saveStageStepNote(key,value){data.stageStepNotes=data.stageStepNotes||{};data.stageStepNotes[key]=value;persist()}
function createGoalFromStage(){let t=stageToolData(),title=(t.goalTitle||'').trim();if(!title){showToast('Write a goal name first.');return}data.goals=data.goals||[];let g={id:makeId(),title,why:t.goalWhy||'',short:'',mid:'',long:'',shortProgress:0,midProgress:0,longProgress:0,progress:0,completed:[0,1],status:'active',targetDate:'',nextStep:'',log:[],createdAt:todayKey()};ensureGoalMilestones(g);data.goals.unshift(g);data.activeGoalId=g.id;t.linkedGoalId=g.id;persist();renderGoals();generateGoalRoadmap(g);showToast('Goal saved to your Goals tracker 🎯')}
function saveHorizonsToGoal(){let t=stageToolData();if(!t.shortHorizon&&!t.midHorizon&&!t.longHorizon){showToast('Write at least one milestone first.');return}let g=(data.goals||[]).find(x=>x.id===t.linkedGoalId)||data.goals?.[0];if(!g){let title=(t.goalTitle||'').trim()||prompt('Name the goal these horizons belong to:');if(!title)return;g={id:makeId(),title,why:'',short:'',mid:'',long:'',progress:0,status:'active',targetDate:'',nextStep:'',log:[],createdAt:todayKey()};data.goals.unshift(g);t.linkedGoalId=g.id}g.short=t.shortHorizon||g.short;g.mid=t.midHorizon||g.mid;g.long=t.longHorizon||g.long;g.resultMeasure=t.resultMeasure||'';g.visionQuestion=t.visionQuestion||'';persist();showToast('Three horizons saved to your goal ✓')}
function addStageTask(){let t=stageToolData(),title=(t.taskIdea||'').trim();if(!title){showToast('Write an action first.');return}let contextGoal=(data.goals||[]).find(g=>g.id===milestoneActionContext?.goalId),goal=contextGoal||activeGoal();data.todos=data.todos||[];data.todos.unshift({id:makeId(),title,priority:t.taskPriority||'medium',date:todayKey(),time:'',duration:25,notes:'Added from Roadmap: Choose the right work',reminder:false,done:false,goalId:goal?.id||null,...milestoneMetadata(goal?.id),createdAt:todayKey()});t.taskIdea='';persist();renderLesson();showToast('Action added to your To-do list ✓')}
function startRoadmapBlock(){let t=stageToolData(),sel=$('roadmapTaskSelect'),id=sel?.value;let task=(data.todos||[]).find(x=>x.id===id);let title=(t.focusTask||'').trim()||(task&&task.title);if(!title){showToast('Enter a task name or choose a To-do task.');return}let duration=Number(t.focusDuration||25);$('blockTime').value=String(duration);$('blockNote').value=title;data.daily.blockTime=String(duration);data.daily.blockNote=title;window.selectedFocusTaskId=task?task.id:null;window.selectedFocusType='focus';timerRemaining=duration*60;persist();showView('daily');startFocus()}
function openFocusShield(){showView('daily');setTimeout(()=>document.querySelector('.side-tip')?.scrollIntoView({behavior:'smooth',block:'center'}),100)}
function lockInForToday(){saveStageTool('lockedIn',true);showToast('Focus boundary saved. Today’s tasks are open.');showView('todos');}
function saveEnergyPlan(){let t=stageToolData();data.energyPlan={breakRule:t.breakRule,energyWindow:t.energyWindow,sleepHabit:t.sleepHabit,lowEnergyPlan:t.lowEnergyPlan};persist();showToast('Energy and recovery plan saved 🌿')}
function saveStageReview(){let t=stageToolData();data.review={...(data.review||{}),wins:t.weekWins||'',blocks:t.weekBlocks||'',next:t.weekChange||'',rest:t.flexDay||'',savedAt:todayKey()};persist();showToast('Weekly review saved ✓')}

function completeLesson(){
  const goal=activeGoal();
  const completed=goal?.completed||data.completed||[];
  if(completed.includes(currentStage))return;
  if(!isStageUnlocked(currentStage,goal)){showToast('This stage unlocks when your milestone progress reaches its target.');return}
  let now=todayKey(),last=data.lastDone;
  if(last!==now){
    if(last){
      let prev=new Date(last+'T12:00:00'),cur=new Date(now+'T12:00:00'),diff=Math.round((cur-prev)/86400000);
      data.streak=diff===1?data.streak+1:1;
    }else data.streak=1;
    data.lastDone=now;
  }
  completed.push(currentStage);
  const updatedCompleted=[...new Set(completed)].sort((a,b)=>a-b);
  data.completed=updatedCompleted;
  data.xp+=20;
  data.activeDays=[...new Set([...(data.activeDays||[]),now])];
  if(goal){
    goal.completed=updatedCompleted;
  }
  persist();
  renderRoadmaps();
  const nextIndex=stages.findIndex((stage,index)=>isStageUnlocked(index,goal)&&!goal?.completed?.includes(index));
  const nextStage=stages[nextIndex];
  showToast('Stage complete! +20 XP 🌟');
  if(nextStage && nextIndex<7){
    showAchievement(nextStage.title,nextStage.desc);
  }
}
function renderDaily(){let d=data.daily||fresh().daily;syncShield();$('blockTime').value=d.blockTime||'10';$('energy').value=d.energy||'high';$('blockNote').value=d.blockNote||'';renderTasks();document.querySelectorAll('[data-habit]').forEach(c=>c.checked=!!data.habits[c.dataset.habit]);resetTimer()}
function renderTasks(){let ts=data.daily.tasks||[];$('taskList').innerHTML=ts.map((t,i)=>`<label class="task-item"><input type="checkbox" ${t.done?'checked':''} onchange="toggleTask(${i},this.checked)"><span style="${t.done?'text-decoration:line-through;color:#92a095':''}">${escapeHTML(t.text)}</span><button class="remove" onclick="removeTask(${i})" aria-label="Remove task">×</button></label>`).join('');$('taskCount').textContent=ts.filter(t=>t.done).length+'/'+Math.min(3,ts.length)+' complete'}function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function addTask(){let input=$('taskInput'),txt=input.value.trim();if(!txt)return;if(data.daily.tasks.length>=3){showToast('Your daily top 3 stays focused. Add more tasks in the To-do section.');return}data.daily.tasks.push({text:txt,done:false});input.value='';saveDaily();renderTasks()}function toggleTask(i,v){data.daily.tasks[i].done=v;saveDaily();renderTasks()}function removeTask(i){data.daily.tasks.splice(i,1);saveDaily();renderTasks()}function saveDaily(){data.daily={...data.daily,blockTime:$('blockTime').value,energy:$('energy').value,blockNote:$('blockNote').value};persist()}function saveHabits(){document.querySelectorAll('[data-habit]').forEach(c=>data.habits[c.dataset.habit]=c.checked);persist()}
let wakeLock=null,audioCtx=null,noiseNode=null,focusPaused=false;
function resetTimer(){if(timerInt){clearInterval(timerInt);timerInt=null}stopAmbient();timerRemaining=Number($('blockTime')?.value||10)*60;showTimer();$('timerMessage').textContent='Choose a task and duration, then start. FocusPath will count down and sound an alarm when the block ends.';$('focusOverlay').style.display='none';focusPaused=false}
function formatTime(){return String(Math.floor(timerRemaining/60)).padStart(2,'0')+':'+String(timerRemaining%60).padStart(2,'0')}
function showTimer(){$('timerDisplay').textContent=formatTime();$('overlayTimer').textContent=formatTime()}
function saveSound(){data.sound=$('focusSound').value;persist();if(timerInt&&!focusPaused){stopAmbient();startAmbient()}}
function saveShield(){data.shield=data.shield||{};document.querySelectorAll('[data-shield]').forEach(c=>data.shield[c.dataset.shield]=c.checked);persist()}
function syncShield(){document.querySelectorAll('[data-shield]').forEach(c=>c.checked=!!(data.shield||{})[c.dataset.shield]);$('focusSound').value=data.sound||'silence'}
function startAmbient(){let mode=$('focusSound').value;if(mode==='silence')return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();let buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate),ch=buffer.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(mode==='rain'?.22:mode==='forest'?.10:.035);noiseNode=audioCtx.createBufferSource();noiseNode.buffer=buffer;noiseNode.loop=true;let filter=audioCtx.createBiquadFilter();filter.type=mode==='rain'?'lowpass':mode==='forest'?'lowpass':'bandpass';filter.frequency.value=mode==='rain'?1200:mode==='forest'?750:mode==='classroom'?900:1000;let gain=audioCtx.createGain();gain.gain.value=mode==='rain'?.14:mode==='forest'?.09:.045;noiseNode.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);noiseNode.start()}catch(e){$('timerMessage').textContent='Your browser could not start ambient audio; timer will still work.'}}
function stopAmbient(){try{if(noiseNode){noiseNode.stop();noiseNode.disconnect();noiseNode=null}}catch(e){}}
async function acquireWakeLock(){try{if('wakeLock'in navigator)wakeLock=await navigator.wakeLock.request('screen')}catch(e){}}
async function startFocus(){if(timerInt){toggleFocusPause();return}if(timerRemaining<=0)resetTimer();data.currentSessionStartedAt=Date.now();data.currentSessionTaskId=window.selectedFocusTaskId||null;const task=(data.todos||[]).find(x=>x.id===data.currentSessionTaskId),practice=(data.practices||[]).find(x=>x.id===data.currentSessionTaskId);data.currentSessionGoalId=task?.goalId||practice?.goalId||activeGoal()?.id||null;data.currentSessionMilestoneType=task?.milestoneType||practice?.milestoneType||null;data.currentSessionGoalProgressRecorded=false;data.currentSessionType=window.selectedFocusType||'focus';data.currentSessionInterrupted=false;persist();focusPaused=false;$('focusOverlay').style.display='flex';$('overlayTask').textContent=$('blockNote').value.trim()||'One thing at a time.';$('overlayMessage').textContent='Stay with one task until the timer ends. Your phone-wide restrictions must be enabled in Android settings.';$('overlayPause').textContent='Pause session';$('timerMessage').textContent='Focus session running. Full-screen timer is active.';try{if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()}catch(e){}await acquireWakeLock();startAmbient();timerInt=setInterval(()=>{timerRemaining--;showTimer();if(timerRemaining<=0){finishFocus()}},1000)}
function toggleFocusPause(){if(!timerInt)return;clearInterval(timerInt);timerInt=null;focusPaused=true;stopAmbient();$('overlayPause').textContent='Resume session';$('overlayMessage').textContent='Paused. Resume when you are ready.';$('timerMessage').textContent='Session paused.';if(wakeLock){wakeLock.release();wakeLock=null}}
async function resumeFocus(){if(!focusPaused)return;focusPaused=false;$('overlayPause').textContent='Pause session';$('overlayMessage').textContent='One task. One block. Keep going.';await acquireWakeLock();startAmbient();timerInt=setInterval(()=>{timerRemaining--;showTimer();if(timerRemaining<=0)finishFocus()},1000)}
function toggleFocusPause(){if(focusPaused){resumeFocus();return}if(timerInt){clearInterval(timerInt);timerInt=null;focusPaused=true;data.currentSessionInterrupted=true;data.pauseCount=(data.pauseCount||0)+1;let h=new Date().getHours();data.pauseByHour=data.pauseByHour||{};data.pauseByHour[h]=(data.pauseByHour[h]||0)+1;persist();stopAmbient();$('overlayPause').textContent='Resume session';$('overlayMessage').textContent='Paused. Resume when you are ready.';$('timerMessage').textContent='Session paused.';if(wakeLock){wakeLock.release();wakeLock=null}}}

function playEndAlarm(){try{let C=window.AudioContext||window.webkitAudioContext;if(!C)return;let c=new C();[0,0.28,0.56].forEach((delay)=>{let o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=880;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(0.0001,c.currentTime+delay);g.gain.exponentialRampToValueAtTime(0.22,c.currentTime+delay+0.03);g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+delay+0.2);o.start(c.currentTime+delay);o.stop(c.currentTime+delay+0.22)});setTimeout(()=>c.close(),1200)}catch(e){}}

function finishFocus(){
 if(timerInt){clearInterval(timerInt);timerInt=null}
 focusPaused=false;stopAmbient();
 if(wakeLock){wakeLock.release();wakeLock=null}
 if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
 $('focusOverlay').style.display='none';
 $('timerMessage').textContent='Session complete! Take a short break and record what you achieved.';
 const k=todayKey(),hour=new Date().getHours(),sessionXp=data.currentSessionInterrupted?5:10;
 data.activeDays=[...new Set([...(data.activeDays||[]),k])];
 data.focusSessions=(data.focusSessions||0)+1;data.xp=(data.xp||0)+sessionXp;
 data.focusByHour=data.focusByHour||{};data.focusByHour[hour]=(data.focusByHour[hour]||0)+1;
 data.history=data.history||[];
 data.history.unshift({type:data.currentSessionType||'focus',title:$('overlayTask').textContent,date:k,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),xp:sessionXp,minutes:Math.round((Date.now()-(data.currentSessionStartedAt||Date.now()))/60000),taskId:data.currentSessionTaskId||null,goalId:data.currentSessionGoalId||null});
 if(data.currentSessionTaskId){
   const task=data.todos.find(x=>x.id===data.currentSessionTaskId);
   if(task&&!task.done)completeTodo(task.id,true);
   const practice=data.practices.find(x=>x.id===data.currentSessionTaskId);
   if(practice&&!practice.done){
     practice.done=true;practice.completedAt=k;practice.xpAwarded=true;practice.goalProgressRecorded=true;data.xp+=sessionXp;
     data.history.unshift({type:'practice',title:practice.title,date:k,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),xp:sessionXp,minutes:practice.duration,goalId:practice.goalId||null});
     updateActiveGoalProgress(sessionXp,practice.goalId||data.currentSessionGoalId,practice.milestoneType);
     data.currentSessionGoalProgressRecorded=true;
   }
 }
 if(!data.currentSessionGoalProgressRecorded){
   updateActiveGoalProgress(sessionXp,data.currentSessionGoalId,data.currentSessionMilestoneType);
 }
 rewardDailyActivity();persist();renderStats();playEndAlarm();
 showToast('Session complete! '+(sessionXp===5?'Reduced XP for interruptions':'+'+sessionXp+' XP')+' 🌟');
 if('Notification'in window&&Notification.permission==='granted')new Notification('FocusPath: Session complete 🌟',{body:'Great job showing up for your goal. Take a short break!'});
 if(document.getElementById('view-todos').classList.contains('active'))renderTodos();
 if(document.getElementById('view-practice').classList.contains('active'))renderPractices()
}
function endFocusEarly(){if(timerInt){clearInterval(timerInt);timerInt=null}if(breakTimerInt){clearInterval(breakTimerInt);breakTimerInt=null}focusPaused=false;stopAmbient();data.currentSessionInterrupted=true;data.pauseCount=(data.pauseCount||0)+1;data.pauseByHour=data.pauseByHour||{};let h=new Date().getHours();data.pauseByHour[h]=(data.pauseByHour[h]||0)+1;if(wakeLock){wakeLock.release();wakeLock=null}if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});$('focusOverlay').style.display='none';$('timerMessage').textContent='Session ended early. No XP was awarded; the interruption was recorded.';persist();showToast('Session ended. No XP for this unfinished session.')}
let breakTimerInt=null,breakRemaining=300;
function formatBreakTime(){return String(Math.floor(breakRemaining/60)).padStart(2,'0')+':'+String(breakRemaining%60).padStart(2,'0')}
function startBreakTimer(){
 if(breakTimerInt){clearInterval(breakTimerInt);breakTimerInt=null}
 if(timerInt){clearInterval(timerInt);timerInt=null}
 focusPaused=true;
 data.currentSessionInterrupted=true;
 data.breakMinutes=(data.breakMinutes||0);
 const breakRule=data.energyPlan?.breakRule;
 breakRemaining=breakRule==='10'?600:300;
 $('overlayTimer').textContent=formatBreakTime();
 $('overlayMessage').textContent='Break timer running. Return when the timer ends.';
 breakTimerInt=setInterval(()=>{
   breakRemaining--;
   $('overlayTimer').textContent=formatBreakTime();
   if(breakRemaining<=0){
     clearInterval(breakTimerInt);breakTimerInt=null;
     data.breakMinutes=(data.breakMinutes||0)+(breakRule==='10'?10:5);
     data.breakHistory=data.breakHistory||[];
     data.breakHistory.unshift({date:todayKey(),minutes:breakRule==='10'?10:5});
     persist();
     playEndAlarm();
     showToast('Break complete — return to your focus block');
     $('overlayTimer').textContent=formatTime();
     $('overlayMessage').textContent='Break complete. Resume your focus block when ready.';
   }
 },1000);
}

function dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function plusDays(n){let d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return dateKey(d)}
function makeId(){return 'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function milestoneMetadata(goalId){const context=milestoneActionContext;return context?.goalId===goalId?{milestoneType:context.type,milestoneTitle:context.title}:{}}
function createTodo(){let title=$('todoTitle').value.trim();if(!title){showToast('Add a task name first.');return}let contextGoal=(data.goals||[]).find(g=>g.id===milestoneActionContext?.goalId),goal=contextGoal||activeGoal();let t={id:makeId(),title,priority:$('todoPriority').value,date:$('todoDate').value||todayKey(),time:$('todoTime').value||'',duration:Number($('todoDuration').value),notes:$('todoNotes').value.trim(),reminder:$('todoReminder').checked,done:false,createdAt:todayKey(),reminded:false,goalId:goal?.id||null,...milestoneMetadata(goal?.id)};data.todos.unshift(t);persist();$('todoTitle').value='';$('todoNotes').value='';renderTodos();scheduleReminder(t);showToast('Task saved. Choose a time block when you are ready.')}
function applyPracticePreset(){
  const preset=$('practicePreset')?.value;
  if(preset==='high'){
    $('practiceTitle').value='High-priority skill practice';
    $('practicePlan').value='Solve a demanding task without looking for the answer, then explain the result.';
    $('practiceDuration').value='50';
  }else if(preset==='medium'){
    $('practiceTitle').value='Medium-priority guided practice';
    $('practicePlan').value='Complete focused examples, identify mistakes, and repeat one example without help.';
    $('practiceDuration').value='25';
  }else if(preset==='low'){
    $('practiceTitle').value='Light review session';
    $('practicePlan').value='Review notes, watch a short example, and summarise what you understood.';
    $('practiceDuration').value='15';
  }
}
function createPractice(){let title=$('practiceTitle').value.trim();if(!title){showToast('Name your practice session first.');return}let contextGoal=(data.goals||[]).find(g=>g.id===milestoneActionContext?.goalId),goal=contextGoal||activeGoal();let p={id:makeId(),title,date:$('practiceDate').value||todayKey(),time:$('practiceTime').value||'',duration:Number($('practiceDuration').value),priority:$('practicePreset')?.value||'medium',plan:$('practicePlan').value.trim(),done:false,createdAt:todayKey(),goalId:goal?.id||null,...milestoneMetadata(goal?.id)};data.practices.unshift(p);persist();$('practiceTitle').value='';$('practicePlan').value='';if($('practicePreset'))$('practicePreset').value='';renderPractices();showToast('Practice session saved 🎓')}
function withinFilter(date,filter){let today=todayKey(),tomorrow=plusDays(1);if(filter==='all')return true;if(filter==='history')return false;if(filter==='today')return date===today;if(filter==='tomorrow')return date===tomorrow;let d=new Date((date||today)+'T12:00:00'),start=new Date(today+'T12:00:00');if(filter==='week'){let day=(start.getDay()+6)%7;start.setDate(start.getDate()-day);let end=new Date(start);end.setDate(end.getDate()+7);return d>=start&&d<end}if(filter==='nextweek'){let day=(start.getDay()+6)%7;start.setDate(start.getDate()-day+7);let end=new Date(start);end.setDate(end.getDate()+7);return d>=start&&d<end}return true}
function setTodoFilter(f,b){data.todoFilter=f;document.querySelectorAll('#view-todos .filter-row button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderTodos()}
function renderTodos(){let f=data.todoFilter||'today',list=(data.todos||[]).filter(t=>f==='history'?t.done:!t.done&&withinFilter(t.date,f));$('todoCount').textContent=(data.todos||[]).filter(t=>!t.done).length+' open';$('todoList').innerHTML=list.length?list.map(t=>`<article class="task-card ${t.done?'done':''}"><div class="task-card-top"><input type="checkbox" ${t.done?'checked':''} onchange="toggleTodo('${t.id}',this.checked)" aria-label="Complete task"><div class="task-card-title">${escapeHTML(t.title)}${t.notes?`<div class="muted" style="font-weight:400;margin-top:5px">${escapeHTML(t.notes)}</div>`:''}</div><span class="priority ${t.priority}">${t.priority}</span></div><div class="task-meta"><span>📅 ${escapeHTML(t.date||'No date')}</span><span>🕒 ${escapeHTML(t.time||'Any time')}</span><span>⏱ ${t.duration} min</span>${t.done?'<span>✓ Completed</span>':''}</div><div class="task-buttons">${!t.done?`<button class="btn" onclick="startTodoBlock('${t.id}')">Start time block</button>`:''}<button class="btn secondary" onclick="calendarEvent('${t.id}')">Add to calendar</button>${!t.done?`<button class="btn ghost" onclick="scheduleReminderById('${t.id}')">Set reminder</button>`:''}<button class="btn ghost" onclick="deleteTodo('${t.id}')">Delete</button></div></article>`).join(''):'<div class="empty-state">No tasks in this view. Add a task or choose another date range.</div>'}
function toggleTodo(id,done){let t=data.todos.find(x=>x.id===id);if(!t)return;if(done)completeTodo(id,false);else{t.done=false;t.completedAt=null;persist();renderTodos()}}
function completeTodo(id,fromSession){let t=data.todos.find(x=>x.id===id);if(!t||t.done)return;t.done=true;t.completedAt=todayKey();t.xpAwarded=true;t.goalProgressRecorded=true;data.xp=(data.xp||0)+15;data.history=data.history||[];data.history.unshift({type:'task',title:t.title,date:todayKey(),time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),xp:15,minutes:t.duration,goalId:t.goalId||null,milestoneType:t.milestoneType||null});updateActiveGoalProgress(15,t.goalId,t.milestoneType);if(fromSession)data.currentSessionGoalProgressRecorded=true;rewardDailyActivity();persist();if(!fromSession)showToast('Task completed! +15 XP 🌟');renderTodos();renderStats();if('Notification'in window&&Notification.permission==='granted')new Notification('Task completed! +15 XP 🌟',{body:t.title})}
function deleteTodo(id){data.todos=data.todos.filter(t=>t.id!==id);persist();renderTodos()}
function startTodoBlock(id){let t=data.todos.find(x=>x.id===id);if(!t)return;window.selectedFocusTaskId=id;window.selectedFocusType='task';$('blockTime').value=String(t.duration);$('blockNote').value=t.title;data.daily.blockTime=String(t.duration);data.daily.blockNote=t.title;persist();timerRemaining=t.duration*60;showTimer();showView('daily');startFocus()}
function scheduleReminder(t){if(!t.reminder)return;if(!('Notification'in window)){showToast('This browser does not support notifications.');return}if(Notification.permission==='granted'){showToast('Reminder permission is on. Keep FocusPath open for scheduled reminders.');return}Notification.requestPermission().then(p=>showToast(p==='granted'?'Notifications enabled. Keep this page open for reminders.':'Notifications were not allowed.'))}
function scheduleReminderById(id){let t=data.todos.find(x=>x.id===id);if(!t)return;t.reminder=true;scheduleReminder(t);persist()}
function calendarEvent(id){let t=data.todos.find(x=>x.id===id);if(!t)return;let start=new Date((t.date||todayKey())+'T'+(t.time||'09:00')+':00');let end=new Date(start.getTime()+t.duration*60000);function stamp(d){return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'T'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+'00'}let esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\\n/g,'\\\\n').replace(/,/g,'\\\\,').replace(/;/g,'\\\\;');let ics='BEGIN:VCALENDAR\\r\\nVERSION:2.0\\r\\nPRODID:-//FocusPath//Task//EN\\r\\nBEGIN:VEVENT\\r\\nUID:'+t.id+'@focuspath\\r\\nDTSTAMP:'+stamp(new Date())+'\\r\\nDTSTART:'+stamp(start)+'\\r\\nDTEND:'+stamp(end)+'\\r\\nSUMMARY:'+esc(t.title)+'\\r\\nDESCRIPTION:'+esc(t.notes||'FocusPath task')+'\\r\\nBEGIN:VALARM\\r\\nTRIGGER:-PT10M\\r\\nACTION:DISPLAY\\r\\nDESCRIPTION:FocusPath task reminder\\r\\nEND:VALARM\\r\\nEND:VEVENT\\r\\nEND:VCALENDAR';let blob=new Blob([ics],{type:'text/calendar;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='FocusPath-'+t.title.replace(/[^a-z0-9]+/gi,'-')+'.ics';a.click();URL.revokeObjectURL(a.href);showToast('Calendar event downloaded. Import/open it in Google Calendar.')}
function setPracticeFilter(f,b){data.practiceFilter=f;document.querySelectorAll('#view-practice .filter-row button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderPractices()}
function renderPractices(){let f=data.practiceFilter||'today',list=(data.practices||[]).filter(p=>f==='successful'?p.done:f==='all'?true:withinFilter(p.date,f));$('practiceList').innerHTML=list.length?list.map(p=>`<article class="session-card"><div class="task-card-top"><div class="task-card-title">${escapeHTML(p.title)}</div><span class="priority ${p.done?'low':(p.priority||'medium')}">${p.done?'Completed':(p.priority||'planned')}</span></div><div class="task-meta"><span>📅 ${escapeHTML(p.date)}</span><span>🕒 ${escapeHTML(p.time||'Any time')}</span><span>⏱ ${p.duration} min</span></div><p class="muted">${escapeHTML(p.plan||'No practice notes added.')}</p><div class="task-buttons">${!p.done?`<button class="btn" onclick="startPracticeBlock('${p.id}')">Start practice</button>`:''}<button class="btn secondary" onclick="calendarPractice('${p.id}')">Add to calendar</button>${!p.done?`<button class="btn ghost" onclick="completePractice('${p.id}')">Mark completed</button>`:''}</div></article>`).join(''):'<div class="empty-state">No practice sessions in this view.</div>'}
function startPracticeBlock(id){let p=data.practices.find(x=>x.id===id);if(!p)return;window.selectedFocusTaskId=id;window.selectedFocusType='practice';$('blockTime').value=String(p.duration);$('blockNote').value=p.title;data.daily.blockTime=String(p.duration);data.daily.blockNote=p.title;persist();timerRemaining=p.duration*60;showTimer();showView('daily');startFocus()}
function completePractice(id){let p=data.practices.find(x=>x.id===id);if(!p||p.done)return;p.done=true;p.completedAt=todayKey();p.xpAwarded=true;p.goalProgressRecorded=true;data.xp=(data.xp||0)+10;data.history=data.history||[];data.history.unshift({type:'practice',title:p.title,date:todayKey(),time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),xp:10,minutes:p.duration,goalId:p.goalId||null,milestoneType:p.milestoneType||null});updateActiveGoalProgress(10,p.goalId,p.milestoneType);rewardDailyActivity();persist();renderPractices();renderStats();showToast('Practice complete! +10 XP 🌟')}
function calendarPractice(id){let p=data.practices.find(x=>x.id===id);if(!p)return;let fake={...p,notes:p.plan||''};data.todos.push(fake);calendarEvent(fake.id);data.todos=data.todos.filter(x=>x.id!==fake.id)}
function rewardDailyActivity(){let k=todayKey();data.activeDays=[...new Set([...(data.activeDays||[]),k])];if(data.lastRewardDate!==k){data.streak=(data.lastRewardDate&&Math.round((new Date(k+'T12:00:00')-new Date(data.lastRewardDate+'T12:00:00'))/86400000)===1)?(data.streak||0)+1:1;data.lastRewardDate=k;data.xp=(data.xp||0)+5}}
function renderProfileData(){
 data.profile=data.profile||{name:'Alex Morgan',handle:'alexfocus',email:'alex.morgan@example.com',bio:'Computer science student building consistent focus habits.',avatar:'🦊'};
 if($('profileAvatar'))$('profileAvatar').textContent=data.profile.avatar||'🦊';
 if($('profileName'))$('profileName').textContent=activeAccount?.name||data.profile.name||'Alex Morgan';
 if($('profileHandle'))$('profileHandle').textContent='@'+(data.profile.handle||'alexfocus');
 if($('profileBio'))$('profileBio').textContent=data.profile.bio||'';
}
function setupProfileAccount(){
 const card=$('accountFooter');
 if(!card)return;
 $('view-profile').append(card);
}
function renderAccountDetails(){
 const account=activeAccount||{};
 const guest=!!account.guest;
 $('accountCardTitle').textContent=guest?'👤 Guest mode':'👤 Account';
 $('accountCardDescription').textContent=guest?'Progress is saved only in this browser.':'Account details for your signed-in profile.';
 $('accountNameLabel').textContent=guest?'Access mode':'Account name';
 $('accountEmailLabel').textContent=guest?'Data storage':'Email';
 $('accountExitButton').textContent=guest?'Exit guest mode':'Sign out';
 $('accountNameDisplay').textContent=guest?'Guest':account.name||'';
 $('accountEmailDisplay').textContent=guest?'This browser only':account.email||'';
}
let profileDraft=null;
function editProfile(){
 data.profile=data.profile||{name:'Alex Morgan',handle:'alexfocus',email:'',bio:'',avatar:'🦊'};
 profileDraft={avatar:data.profile.avatar||'🦊'};
 $('profileHandleInput').value=data.profile.handle||'';
 $('profileBioInput').value=data.profile.bio||'';
 $('profileEditor').hidden=false;
 $('profileEditActions').hidden=true;
 document.querySelectorAll('#avatarOptions .avatar-option').forEach(button=>{
   const selected=button.dataset.avatar===profileDraft.avatar;
   button.classList.toggle('active',selected);
   button.setAttribute('aria-pressed',String(selected));
 });
}
function selectAvatar(button){
 if(!profileDraft||!button.dataset.avatar)return;
 profileDraft.avatar=button.dataset.avatar;
 document.querySelectorAll('#avatarOptions .avatar-option').forEach(option=>{
   const selected=option===button;
   option.classList.toggle('active',selected);
   option.setAttribute('aria-pressed',String(selected));
 });
}
function saveProfile(){
 if(!profileDraft)return;
 const handle=$('profileHandleInput').value.trim();
 if(!handle){showToast('Choose a username before saving.');return}
 data.profile.handle=handle;
 data.profile.bio=$('profileBioInput').value.trim();
 data.profile.avatar=profileDraft.avatar;
 profileDraft=null;
 $('profileEditor').hidden=true;
 $('profileEditActions').hidden=false;
 renderProfileData();
 persist();
 showToast('Profile saved.');
}
function cancelProfileEdit(){
 profileDraft=null;
 $('profileEditor').hidden=true;
 $('profileEditActions').hidden=false;
 renderProfileData();
}
function setAuthMode(mode){
 const signup=mode==='signup';
 $('loginForm').hidden=signup;
 $('signupForm').hidden=!signup;
 $('authTitle').textContent=signup?'Create your account':'Welcome back';
 $('authDescription').textContent=signup?'Create a profile to begin your focus journey.':'Sign in to continue to your goals and progress.';
 $('authSwitchText').textContent=signup?'Already have an account?':'New to FocusPath?';
 $('authSwitchButton').textContent=signup?'Sign in':'Create an account';
 $('authSwitchButton').onclick=()=>setAuthMode(signup?'login':'signup');
 $('authMessage').textContent='';
}
function renderAllAppData(){
 renderStats();renderRoadmaps();renderGoals();renderDaily();renderTodos();renderPractices();renderProfileData();renderAccountDetails();
 if($('reviewWins'))loadReview();
}
function enterApp(account){
 authenticated=true;
 activeAccount=account;
 localStorage.setItem('focuspathActiveAccount',JSON.stringify(account));
 data=account.guest?load():loadAccountState(account.userId);
 if(!account.guest){
   data.profile=data.profile||{};
   data.profile.name=account.name||data.profile.name||'';
   data.profile.email=account.email||data.profile.email||'';
   if(account.userId)localStorage.setItem(accountStorageKey(account.userId),JSON.stringify(data));
 }
 $('authGate').hidden=true;
 $('appShell').style.display='';
 $('authPassword').value='';
 $('signupPassword').value='';
 renderAllAppData();
 const savedView=localStorage.getItem('focuspathActiveView');if(savedView&&$('view-'+savedView))showView(savedView);
 if(!account.guest&&!serverInitialized){
   serverInitialized=true;
   generateMissingGoalRoadmaps();
   loadFromServer();
 }
}
function continueAsGuest(){
 enterApp({name:'Guest',email:'',guest:true});
}
function authErrorMessage(error){
 const message=error?.message||'Authentication request failed.';
 return /^(failed to fetch|fetch failed)$/i.test(message)
   ?'Cannot reach authentication. Start the backend; if it is running, verify SUPABASE_URL in Backend/.env and restart it.'
   :message;
}
async function signUpAccount(){
  const name=$('signupName').value.trim(),email=$('signupEmail').value.trim(),password=$('signupPassword').value;
  $('authMessage').textContent='';
  try{
    const response=await fetch(API_URL+'/auth/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,password})});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Account creation failed');
    if(!result.session){
      $('authEmail').value=email;
      $('signupPassword').value='';
      setAuthMode('login');
      $('authMessage').textContent='Account created. Sign in to continue.';
      return;
    }
    enterApp({name,email,userId:result.user?.id||null,accessToken:result.session.access_token,refreshToken:result.session.refresh_token});
  }catch(error){$('authMessage').textContent=authErrorMessage(error)}
}
async function loginAccount(){
  const email=$('authEmail').value.trim(),password=$('authPassword').value;
  $('authMessage').textContent='';
  try{
    const response=await fetch(API_URL+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Sign in failed');
    if(!result.session)throw new Error('Sign in did not return an active session.');
    const name=result.user?.user_metadata?.name||email.split('@')[0];
    enterApp({name,email,userId:result.user?.id||null,accessToken:result.session.access_token,refreshToken:result.session.refresh_token});
  }catch(error){$('authMessage').textContent=authErrorMessage(error)}
}
async function logoutAccount(){
  let logoutError='';
  if(!activeAccount?.guest){
    try{
      await cloudSyncQueue;
      const response=await authorizedFetch(API_URL+'/auth/logout',{method:'POST'});
      if(!response.ok){
        const payload=await response.json().catch(()=>({}));
        throw new Error(payload.error||'The server could not end the session.');
      }
    }catch(error){logoutError=error.message}
  }
  authenticated=false;
  activeAccount=null;
  serverInitialized=false;
  localStorage.removeItem('focuspathActiveAccount');localStorage.removeItem('focuspathActiveView');
  $('appShell').style.display='none';
  $('authGate').hidden=false;
  $('authEmail').value='';
  $('authPassword').value='';
  setAuthMode('login');
  $('authMessage').textContent=logoutError?'Signed out on this device. '+logoutError:'You have signed out.';
}
function renderProfile(period='week',btn){if(btn){document.querySelectorAll('#view-profile .filter-row button').forEach(x=>x.classList.remove('active'));btn.classList.add('active')}let tasks=(data.todos||[]).filter(t=>t.done).length,practices=(data.practices||[]).filter(p=>p.done).length;$('profileXP').textContent=data.xp||0;$('profileStreak').textContent=(data.streak||0)+' 🔥';$('profileTasks').textContent=tasks;$('profileSessions').textContent=(data.focusSessions||0)+practices;let n=period==='month'?30:7,labels=[],values=[];for(let i=n-1;i>=0;i--){let d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);let k=dateKey(d);labels.push(period==='month'?String(d.getDate()):['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]);values.push((data.history||[]).filter(h=>h.date===k).length)}drawBars('activityChart',labels,values);let hours=Array.from({length:24},(_,h)=>Number((data.focusByHour||{})[h]||0));drawBars('hourChart',hours.map((h,i)=>i%3===0?(i+':00'):''),hours);$('focusQuality').innerHTML=`<div class="metric-grid"><div class="metric"><b>${data.pauseCount||0}</b><span>Pauses recorded</span></div><div class="metric"><b>${(data.history||[]).reduce((a,h)=>a+(h.minutes||0),0)}m</b><span>Completed minutes (estimated)</span></div><div class="metric"><b>${Object.values(data.focusByHour||{}).reduce((a,b)=>a+b,0)}</b><span>Timed sessions by hour</span></div><div class="metric"><b>${Object.values(data.pauseByHour||{}).reduce((a,b)=>a+b,0)}</b><span>Pauses by hour</span></div></div><p class="muted">A pause is only recorded when you press Pause inside FocusPath. The web app cannot know if you were distracted in another app or detect activity while closed.</p>`;$('historyList').innerHTML=(data.history||[]).length?(data.history||[]).slice(0,50).map(h=>`<div class="log-entry"><strong>${escapeHTML(h.date)}</strong> ${escapeHTML(h.time||'')} · ${escapeHTML(h.type)}: ${escapeHTML(h.title)} · ${h.minutes||0} min · +${h.xp||0} XP</div>`).join(''):'<div class="empty-state">Your completed tasks and sessions will appear here.</div>'}
function drawBars(id,labels,values){let c=$(id);if(!c)return;let ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);let max=Math.max(1,...values),left=34,bottom=h-32,plotH=h-52,barW=Math.max(4,(w-left-15)/values.length*.62),gap=(w-left-15)/values.length;ctx.strokeStyle='#dce8db';ctx.fillStyle='#718178';ctx.font='12px sans-serif';for(let i=0;i<4;i++){let y=bottom-plotH*i/3;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-8,y);ctx.stroke();ctx.fillText(String(Math.round(max*i/3)),3,y+4)}values.forEach((v,i)=>{let bh=v/max*plotH,x=left+i*gap+(gap-barW)/2;ctx.fillStyle='#58b368';ctx.fillRect(x,bottom-bh,barW,bh);if(labels[i]){ctx.fillStyle='#718178';ctx.font='10px sans-serif';ctx.fillText(labels[i],x-2,bottom+17)}})}
function requestNotifications(){if(!('Notification'in window)){showToast('This browser does not support notifications.');return}Notification.requestPermission().then(p=>showToast(p==='granted'?'Notifications enabled.':'Notification permission not granted.'))}

function loadReview(){let r=data.review||{};['reviewWins','reviewBlocks','reviewEnergy','reviewNext','restPlan'].forEach(id=>$(id).value=r[id]||'')}function saveReview(){data.review={};['reviewWins','reviewBlocks','reviewEnergy','reviewNext','restPlan'].forEach(id=>data.review[id]=$(id).value);persist();$('reviewSaved').textContent='Saved ✓';showToast('Weekly review saved. One improvement is enough.')}setupProfileAccount();setAuthMode('login');renderProfileData();renderStats();renderRoadmaps();renderGoals();renderDaily();renderTodos();renderPractices();
$('todoDate').value=todayKey();$('practiceDate').value=todayKey();
setInterval(()=>{if(!authenticated)return;let now=new Date(),key=todayKey(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');(data.todos||[]).forEach(t=>{if(!t.done&&t.reminder&&!t.reminded&&t.date===key&&t.time&&t.time===hm&&'Notification'in window&&Notification.permission==='granted'){new Notification('FocusPath reminder',{body:t.title});t.reminded=true;persist()}})},30000);
try{const savedAccount=JSON.parse(localStorage.getItem('focuspathActiveAccount')||'null');if(savedAccount&&(savedAccount.guest||savedAccount.accessToken))enterApp(savedAccount)}catch(e){}