(function(){
'use strict';
const $=s=>document.querySelector(s);
const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const today=()=>iso(new Date());
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
const weekStart=s=>{const d=parse(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)};
const monthFirst=s=>s.slice(0,8)+'01';
const monthLast=s=>{const d=parse(s);return iso(new Date(d.getFullYear(),d.getMonth()+1,0))};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const DOWL=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const fmtShort=s=>{const d=parse(s);return DOW[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]+(d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():'')};
const fmtLong=s=>{const d=parse(s);return DOWL[d.getDay()]+', '+d.getDate()+' '+MONL[d.getMonth()]+' '+d.getFullYear()};
const fmtRange=(a,b)=>{const A=parse(a),B=parse(b);return A.getMonth()===B.getMonth()?A.getDate()+' – '+B.getDate()+' '+MON[B.getMonth()]+' '+B.getFullYear():A.getDate()+' '+MON[A.getMonth()]+' – '+B.getDate()+' '+MON[B.getMonth()]+' '+B.getFullYear()};
const uid=()=>((window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/[^a-zA-Z0-9-]/g,'');
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const num=v=>{v=String(v==null?'':v).trim();if(v==='')return null;const n=Number(v);return isFinite(n)&&n>=0?Math.round(n):null};

/* ---------- Age ---------- */
const AGE_OPTS=[[0,'Newborn'],[6,'6 mo'],[12,'1 yr'],[18,'18 mo'],[24,'2 yrs'],[30,'2.5 yrs'],[36,'3 yrs'],[42,'3.5 yrs'],[48,'4 yrs'],[54,'4.5 yrs'],[60,'5 yrs'],[72,'6 yrs']];
const ageMonths=(dob,ds)=>{const a=parse(dob),b=parse(ds);let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;return m};
const fmtAge=m=>{if(m<0)return 'not born yet';if(m<24)return m+' mo';const y=Math.floor(m/12),r=m%12;return y+' yrs'+(r?' '+r+' mo':'')};
const ageLbl=m=>{const o=AGE_OPTS.find(x=>x[0]===m);return o?o[1]:fmtAge(m)};
const ageRangeText=it=>{const f=it.ageFrom,t=it.ageTo;if(f==null&&t==null)return 'Any age';if(f!=null&&t!=null)return ageLbl(f)+' to '+ageLbl(t);return f!=null?ageLbl(f)+' and up':'Up to '+ageLbl(t)};

/* ---------- Defaults ---------- */
const TYPES=[
  {k:'gross',n:'Gross motor',c:0},{k:'fine',n:'Fine motor',c:1},{k:'sensory',n:'Sensory',c:2},
  {k:'creative',n:'Creative and art',c:3},{k:'thinking',n:'Thinking and problem solving',c:4},
  {k:'language',n:'Language and books',c:5},{k:'social',n:'Social and emotional',c:6},
  {k:'pretend',n:'Pretend play',c:7},{k:'practical',n:'Practical life',c:8}
];
const DEFAULT_SETTINGS={child:{name:'Ilisha',dob:'2024-04-15'},dobConfirmed:false,types:TYPES,seeded:false};
const INDEP=[['independent','Independent','She plays alone once it is set up'],['semi','Semi-independent','You stay nearby and step in now and then'],['dependent','Dependent','You take part throughout']];
const ENERGY=[['calm','Calm'],['active','Active']];
const WHERE=[['indoor','Indoor'],['outdoor','Outdoor'],['either','Either']];
const MESS=[['none','No mess'],['some','Some mess'],['lots','A lot of mess']];
const lbl=(list,k)=>{const o=list.find(x=>x[0]===k);return o?o[1]:''};

/* Starter activities: editable, deleted or restored from Settings */
const STARTERS=[
 {k:'pillow',name:'Pillow obstacle course',types:['gross','pretend'],indep:'semi',energy:'active',where:'indoor',mess:'none',ageFrom:24,ageTo:72,setup:3,play:15,materials:'Cushions, blankets, a laundry basket',instructions:'Line up cushions to climb over, a blanket to crawl under and a basket to step into. Walk through it once with her, then let her lead.\nTip: change the course every few days to keep it fresh.'},
 {k:'tape',name:'Tape roads with toy cars',types:['pretend','fine'],indep:'independent',energy:'calm',where:'indoor',mess:'none',ageFrom:24,ageTo:72,setup:5,play:20,materials:'Painter\'s tape, toy cars',instructions:'Stick strips of tape on the floor as roads, with a few junctions and a parking spot. Hand over the cars and step back.'},
 {k:'wash',name:'Water washing station',types:['sensory','practical'],indep:'independent',energy:'calm',where:'either',mess:'some',ageFrom:18,ageTo:60,setup:3,play:20,materials:'Tub, soapy water, sponge, small toys, towel',instructions:'Put a towel under the tub. Fill it with a little warm soapy water and let her wash the toys.\nTip: use about 1 litre of water to keep the spill small.'},
 {k:'muffin',name:'Muffin tin sorting',types:['fine','thinking'],indep:'semi',energy:'calm',where:'indoor',mess:'none',ageFrom:18,ageTo:48,setup:2,play:10,materials:'Muffin tin, pom poms or large buttons, tongs or a spoon',instructions:'Mix pom poms in a bowl. Show her how to sort one colour into each cup with the tongs.\nSafety: use pom poms too large to swallow and stay close.'},
 {k:'window',name:'Window drawing',types:['creative','fine'],indep:'semi',energy:'calm',where:'indoor',mess:'some',ageFrom:24,ageTo:60,setup:1,play:10,materials:'Washable markers, damp cloth',instructions:'Let her draw on a window or glass door with washable markers. Wipe clean with a damp cloth afterwards.'},
 {k:'stickers',name:'Sticker pages',types:['fine','creative'],indep:'independent',energy:'calm',where:'indoor',mess:'none',ageFrom:18,ageTo:60,setup:1,play:10,materials:'Sticker sheets, paper',instructions:'Give her a sheet of paper and a few stickers on a tray. Good for winding down in the evening.'},
 {k:'drycook',name:'Dry "cooking" with oats',types:['sensory','pretend','practical'],indep:'semi',energy:'calm',where:'either',mess:'lots',ageFrom:24,ageTo:60,setup:3,play:15,materials:'Oats or rice, bowls, spoons, a tray or sheet',instructions:'Spread a sheet on the floor. Put oats in bowls with spoons and cups and let her "cook".\nTip: keep the tray under her so most of the oats stay on the sheet.'},
 {k:'dance',name:'Freeze dance',types:['gross','social'],indep:'dependent',energy:'active',where:'indoor',mess:'none',ageFrom:18,ageTo:72,setup:0,play:10,materials:'Music',instructions:'Play music and dance together. Pause the music and both freeze like statues. Restart and repeat.'},
 {k:'book',name:'Picture book and rhymes',types:['language','social'],indep:'dependent',energy:'calm',where:'indoor',mess:'none',ageFrom:12,ageTo:72,setup:0,play:10,materials:'Picture books',instructions:'Sit close, let her choose the book, and ask what she can see on each page. Finish with a favourite rhyme.'},
 {k:'spray',name:'Spray bottle water play',types:['sensory','fine'],indep:'independent',energy:'active',where:'outdoor',mess:'some',ageFrom:24,ageTo:60,setup:1,play:15,materials:'Spray bottle, water, chalk or paper targets',instructions:'Draw chalk shapes on the ground or stick paper to a fence and let her spray them.'},
 {k:'kitchen',name:'Helping wash vegetables',types:['practical'],indep:'dependent',energy:'calm',where:'indoor',mess:'some',ageFrom:24,ageTo:72,setup:5,play:15,materials:'Bowl of water, washed-safe vegetables, towel',instructions:'Stand her at a stable step by the sink. She scrubs the vegetables in a bowl while you chop.'},
 {k:'dough',name:'Playdough shapes',types:['fine','creative','sensory'],indep:'semi',energy:'calm',where:'indoor',mess:'some',ageFrom:24,ageTo:72,setup:5,play:20,materials:'Playdough, rolling pin, cookie cutters',instructions:'Roll, squash and cut out shapes. Make a snake together, then let her take over.'},
 {k:'hunt',name:'Garden treasure hunt',types:['thinking','gross'],indep:'dependent',energy:'active',where:'outdoor',mess:'none',ageFrom:42,ageTo:72,setup:10,play:20,materials:'Small objects to hide, a basket, picture clues',instructions:'Hide five objects around the garden. Show a picture clue for each one and let her find it. A stretch activity for a child nearing 4.'}
];

/* ---------- State + local storage ----------
   Everything lives on this device (IndexedDB). Each record carries _u (time of last change)
   and deletions leave a small marker in `deleted`, so two devices can be merged safely. */
let S={items:{},days:{},settings:null,deleted:{}};
let mode='loading',seeding=false,sheet=null;
const LS_DATA='activity-planner.data.v1',LS_UI='activity-planner.ui.v1',LS_SYNC='activity-planner.sync.v1';

let idbP=null;
const idbOpen=()=>idbP||(idbP=new Promise((res,rej)=>{
  if(!window.indexedDB){rej(new Error('no idb'));return}
  const r=indexedDB.open('activity-planner',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('kv');
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
}));
const idbGet=k=>idbOpen().then(d=>new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
const idbSet=(k,v)=>idbOpen().then(d=>new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)}));

const snapshot=()=>({v:1,items:S.items,days:S.days,settings:S.settings,deleted:S.deleted});
let pT=0;
function flushLocal(){clearTimeout(pT);pT=0;const snap=snapshot();idbSet('data',snap).catch(()=>lsSet(LS_DATA,JSON.stringify(snap)))}
function persistLocal(){clearTimeout(pT);pT=setTimeout(flushLocal,250)}
async function loadStored(){
  let d=null;
  try{d=await idbGet('data')}catch(e){}
  if(!d){try{d=JSON.parse(lsGet(LS_DATA)||'null')}catch(e){}}
  return d;
}

const settings=()=>Object.assign({},DEFAULT_SETTINGS,S.settings||{});
const types=()=>settings().types||TYPES;
const typeByKey=k=>types().find(t=>t.k===k);
const child=()=>settings().child||DEFAULT_SETTINGS.child;
const cname=()=>child().name||'your child';
const dayEntries=d=>(S.days[d]&&S.days[d].entries)||[];
const itemOf=e=>S.items[e.itemId];
const dname=e=>(S.items[e.itemId]&&S.items[e.itemId].name)||e.name;
const byName=(a,b)=>a.name.localeCompare(b.name);
const itemList=()=>Object.keys(S.items).map(id=>Object.assign({id},S.items[id]));
const typesOf=it=>((it&&it.types)||[]).map(typeByKey).filter(Boolean);
const tcol=it=>{const t=typesOf(it)[0];return t?'var(--t'+(t.c%9)+')':'var(--surface-2)'};
function ageStatus(it,ds){
  if(!it||(it.ageFrom==null&&it.ageTo==null))return 'ok';
  const m=ageMonths(child().dob,ds);
  if(it.ageFrom!=null&&m<it.ageFrom)return 'above';
  if(it.ageTo!=null&&m>it.ageTo)return 'below';
  return 'ok';
}

let ui={tab:'schedule',view:'week',cursor:today(),f:{types:[],indep:'',energy:''},q:'',qAll:false,fOpen:false,
  a:{q:'',types:[],indep:'',energy:'',where:'',mess:'',age:'any',setup:'any',play:'any'},aOpen:false,mBefore:3,mAfter:3};
let pendingScroll=null;
const scrollToCursorMonth=()=>{if(ui.view==='month'&&ui.tab==='schedule')pendingScroll='m-'+ui.cursor.slice(0,7)};
try{const u=JSON.parse(lsGet(LS_UI)||'null');if(u){['tab','view','fOpen','aOpen'].forEach(k=>{if(u[k]!==undefined)ui[k]=u[k]});if(u.f)ui.f=Object.assign(ui.f,u.f);if(u.a)ui.a=Object.assign(ui.a,u.a)}}catch(e){}
const saveUI=()=>lsSet(LS_UI,JSON.stringify({tab:ui.tab,view:ui.view,fOpen:ui.fOpen,aOpen:ui.aOpen,f:ui.f,a:ui.a}));

const ready=()=>mode==='local';

/* Every change goes through write(): stamp it, save it here, then queue a Drive sync.
   opt.seed stamps 0 so that real edits made on another device always win over starter data. */
function write(col,id,data,opt){
  const u=(opt&&opt.seed)?0:Date.now();
  if(col==='settings'){S.settings=data?Object.assign({},data,{_u:u}):null}
  else{
    const path=col+'/'+id,m=Object.assign({},S[col]);
    if(data===null){delete m[id];S.deleted=Object.assign({},S.deleted,{[path]:u})}
    else{
      m[id]=Object.assign({},data,{_u:u});
      if(S.deleted[path]!==undefined){const dd=Object.assign({},S.deleted);delete dd[path];S.deleted=dd}
    }
    S[col]=m;
  }
  persistLocal();scheduleRender();queueSync();
  return Promise.resolve();
}
const setDay=(d,entries)=>write('days',d,entries.length?{date:d,entries}:null);
const saveSettings=(patch,opt)=>write('settings','main',Object.assign({},settings(),patch),opt);

/* ---------- Merge two copies of the data (this device + Drive) ----------
   For every item / day the newest change wins, and a deletion counts as a change. */
function merge(a,b){
  b=b||{items:{},days:{},settings:null,deleted:{}};
  const ad=a.deleted||{},bd=b.deleted||{};
  const out={v:1,items:{},days:{},settings:null,deleted:{}};
  let upload=false;
  ['items','days'].forEach(col=>{
    const A=a[col]||{},B=b[col]||{},keys=new Set(Object.keys(A).concat(Object.keys(B)));
    Object.keys(ad).concat(Object.keys(bd)).forEach(p=>{if(p.indexOf(col+'/')===0)keys.add(p.slice(col.length+1))});
    keys.forEach(id=>{
      const path=col+'/'+id,c=[];
      if(A[id])c.push({u:A[id]._u||0,rec:A[id],live:1});
      if(B[id])c.push({u:B[id]._u||0,rec:B[id],live:1});
      if(ad[path]!==undefined)c.push({u:ad[path],live:0});
      if(bd[path]!==undefined)c.push({u:bd[path],live:0});
      c.sort((x,y)=>y.u-x.u||y.live-x.live);
      const w=c[0];
      if(w.live)out[col][id]=w.rec;else out.deleted[path]=w.u;
      const remoteHas=w.live?(B[id]&&(B[id]._u||0)===w.u):(bd[path]===w.u);
      if(!remoteHas)upload=true;
    });
  });
  const ua=a.settings?(a.settings._u||0):-1,ub=b.settings?(b.settings._u||0):-1;
  if(ua>=ub){out.settings=a.settings||null;if(ua>ub)upload=true}else out.settings=b.settings;
  return{state:out,upload};
}
function applyState(st){
  S.items=st.items;S.days=st.days;S.settings=st.settings;S.deleted=st.deleted;
  persistLocal();scheduleRender();
}

/* ---------- Google Drive backup ----------
   Uses the hidden "app data" area of the person's own Drive: one JSON file that only this app can open. */
const CFG=window.APP_CONFIG||{};
const CLIENT_ID=String(CFG.googleClientId||'').trim();
const SCOPE='https://www.googleapis.com/auth/drive.appdata';
const FILE_NAME='activity-planner-data.json';
let sy={};try{sy=JSON.parse(lsGet(LS_SYNC)||'{}')||{}}catch(e){sy={}}
const saveSy=()=>lsSet(LS_SYNC,JSON.stringify(sy));
let sync={state:CLIENT_ID?'idle':'unconfigured',msg:''};
let token=null,tokenExp=0,tokClient=null,syncing=false,syncAgain=false,syncTimer=0,gisP=null;
function setSync(state,msg){sync={state,msg:msg||''};scheduleRender()}

function loadGIS(){
  if(window.google&&google.accounts&&google.accounts.oauth2)return Promise.resolve();
  if(!gisP)gisP=new Promise((res,rej)=>{
    const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;
    s.onload=()=>res();s.onerror=()=>{gisP=null;rej(Object.assign(new Error("Can't reach Google (are you offline?)"),{offline:true}))};
    document.head.appendChild(s);
  });
  return gisP;
}
function getToken(interactive){
  if(token&&Date.now()<tokenExp-60000)return Promise.resolve(token);
  return loadGIS().then(()=>new Promise((res,rej)=>{
    if(!tokClient)tokClient=google.accounts.oauth2.initTokenClient({client_id:CLIENT_ID,scope:SCOPE,callback:()=>{}});
    tokClient.callback=r=>{
      if(r&&r.access_token){token=r.access_token;tokenExp=Date.now()+(Number(r.expires_in)||3600)*1000;res(token)}
      else rej(Object.assign(new Error('Sign in needed'),{auth:true,code:r&&r.error}));
    };
    tokClient.error_callback=e=>rej(Object.assign(new Error('Sign in needed'),{auth:true,code:e&&e.type}));
    try{tokClient.requestAccessToken({prompt:interactive?'':'none'})}catch(e){rej(Object.assign(new Error('Sign in needed'),{auth:true}))}
  }));
}
async function gfetch(url,opt,retried){
  const t=await getToken(false);
  const r=await fetch(url,Object.assign({},opt,{headers:Object.assign({},opt&&opt.headers,{Authorization:'Bearer '+t})}));
  if(r.status===401&&!retried){token=null;return gfetch(url,opt,true)}
  if(!r.ok){let m='';try{m=(await r.json()).error.message}catch(e){}const er=new Error(m||('Google Drive said '+r.status));er.status=r.status;throw er}
  return r;
}
async function findFile(){
  const q=encodeURIComponent("name='"+FILE_NAME+"'");
  const r=await gfetch('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&orderBy=createdTime&pageSize=10&fields=files(id,name)&q='+q);
  const j=await r.json();return j.files&&j.files[0]?j.files[0].id:null;
}
async function downloadRemote(id){
  try{const r=await gfetch('https://www.googleapis.com/drive/v3/files/'+id+'?alt=media');return await r.json()}
  catch(e){if(e.status===404)return undefined;throw e}
}
async function uploadRemote(id,state){
  const body=JSON.stringify(state);
  if(id){
    await gfetch('https://www.googleapis.com/upload/drive/v3/files/'+id+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body});
    return id;
  }
  const bd='apbound'+Date.now();
  const meta=JSON.stringify({name:FILE_NAME,parents:['appDataFolder'],mimeType:'application/json'});
  const multi='--'+bd+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+meta+'\r\n--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+body+'\r\n--'+bd+'--';
  const r=await gfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:multi});
  return (await r.json()).id;
}
async function syncNow(interactive){
  if(!CLIENT_ID)return;
  if(!interactive&&!sy.on)return;
  if(syncing){syncAgain=true;return}
  syncing=true;setSync('syncing');
  try{
    await getToken(!!interactive);
    let id=sy.fileId||null,remote=null;
    if(id){remote=await downloadRemote(id);if(remote===undefined){id=null;remote=null}}
    if(!id){id=await findFile();if(id){remote=await downloadRemote(id);if(remote===undefined){id=null;remote=null}}}
    const m=merge(snapshot(),remote);
    applyState(merge(snapshot(),m.state).state);   /* keeps anything typed while we were talking to Drive */
    if(!id||m.upload)id=await uploadRemote(id,m.state);
    sy.on=true;sy.fileId=id;sy.last=Date.now();saveSy();
    setSync('ok');
  }catch(e){
    if(e&&e.auth)setSync('signin');
    else setSync('error',(e&&e.message)||'Something went wrong');
  }finally{
    syncing=false;
    if(syncAgain){syncAgain=false;queueSync()}
  }
}
function queueSync(){
  if(!CLIENT_ID||!sy.on)return;
  clearTimeout(syncTimer);
  syncTimer=setTimeout(()=>{if(navigator.onLine!==false)syncNow(false)},4000);
}
function disconnectDrive(){
  try{if(token&&window.google&&google.accounts&&google.accounts.oauth2)google.accounts.oauth2.revoke(token,()=>{})}catch(e){}
  token=null;tokenExp=0;sy={};saveSy();setSync('idle');toast('Disconnected. Your data stays on this device.');
}
const syncTime=()=>sy.last?new Date(sy.last).toLocaleString([], {day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';
function statusInfo(){
  if(!CLIENT_ID||!sy.on)return{t:'Saved on this device',c:'var(--info)',attn:false};
  switch(sync.state){
    case'syncing':return{t:'Syncing…',c:'var(--info)',attn:false};
    case'signin':return{t:'Tap to sign in to Drive',c:'var(--danger)',attn:true};
    case'error':return{t:'Backup problem. Tap to retry',c:'var(--danger)',attn:true};
    case'ok':return{t:'Backed up to Drive',c:'var(--ok)',attn:false};
    default:return{t:sy.last?'Backed up to Drive':'Waiting to back up',c:'var(--info)',attn:false};
  }
}

/* ---------- Start up ---------- */
async function boot(){
  render();
  const d=await loadStored();
  if(d)S={items:d.items||{},days:d.days||{},settings:d.settings||null,deleted:d.deleted||{}};
  mode='local';scrollToCursorMonth();render();
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  if(sy.on&&CLIENT_ID)syncNow(false);
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden'){if(pT)flushLocal()}
  else if(sy.on&&CLIENT_ID&&(!sy.last||Date.now()-sy.last>60000))syncNow(false);
});
window.addEventListener('pagehide',()=>{if(pT)flushLocal()});
window.addEventListener('online',()=>{if(sy.on)queueSync()});

/* First run: add the editable starter activities once */
const mkStarter=s=>({name:s.name,types:s.types,indep:s.indep,energy:s.energy,where:s.where,mess:s.mess,ageFrom:s.ageFrom,ageTo:s.ageTo,setup:s.setup,play:s.play,materials:s.materials,instructions:s.instructions,link:'',images:[],starter:true});
function maybeSeed(){
  if(seeding||!ready()||(S.settings&&S.settings.seeded))return;
  seeding=true;
  saveSettings({seeded:true},{seed:true});
  STARTERS.forEach(s=>{if(!S.items['st-'+s.k]&&S.deleted['items/st-'+s.k]===undefined)write('items','st-'+s.k,mkStarter(s),{seed:true})});
}
function restoreStarters(){
  let n=0;STARTERS.forEach(s=>{if(!S.items['st-'+s.k]){n++;write('items','st-'+s.k,mkStarter(s))}});
  toast(n?'Restored '+n+' starter activit'+(n===1?'y':'ies'):'All starter activities are already there');
}

/* ---------- Rendering ---------- */
let raf=0;
function scheduleRender(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render();if(sheet)renderSheet()})}
function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true},3200)}

function render(){
  maybeSeed();
  const a=document.activeElement;const fid=a&&a.id&&$('#app').contains(a)?a.id:null;
  let ss=null,se=null;try{if(fid){ss=a.selectionStart;se=a.selectionEnd}}catch(e){}
  let body;
  if(!ready())body='<div class="loading">Loading your activities…</div>';
  else body=(ui.tab==='schedule'?scheduleFilters():ui.tab==='items'?itemsControls():'')+({schedule:vSchedule,items:vItems,settings:vSettings}[ui.tab]||vSchedule)();
  $('#app').innerHTML=header()+'<main class="wrap" id="main">'+body+'</main>';
  setStickyH();
  if(fid){const n=document.getElementById(fid);if(n){n.focus({preventScroll:true});try{if(ss!=null)n.setSelectionRange(ss,se)}catch(e){}}}
  if(pendingScroll){const el=document.getElementById(pendingScroll);if(el){el.scrollIntoView({block:'start'});pendingScroll=null}}
  saveUI();
}
function setStickyH(){const t=$('.top');if(t)document.documentElement.style.setProperty('--sticky-h',t.offsetHeight+'px')}
window.addEventListener('resize',setStickyH);

function header(){
  const st=statusInfo();
  const tabs=[['schedule','Schedule'],['items','Activities'],['settings','Settings']];
  return `<header class="top"><div class="wrap top-in"><h1 class="brand"><span class="logo" aria-hidden="true"><i style="background:var(--t2)"></i><i style="background:var(--t3)"></i><i style="background:var(--t5)"></i></span>Activity Planner</h1><button class="status${st.attn?' attn':''}" data-act="status" style="--sdot:${st.c}">${h(st.t)}</button></div>
  <nav class="wrap tabs" role="tablist" aria-label="Sections">${tabs.map(t=>`<button class="tab" role="tab" data-act="tab" data-v="${t[0]}" aria-selected="${ui.tab===t[0]}">${t[1]}</button>`).join('')}</nav>${pageControls()}</header>`;
}
function pageControls(){
  if(!ready())return'';
  const c=ui.tab==='schedule'?scheduleControls():'';
  return c?`<div class="wrap controls">${c}</div>`:'';
}

/* ---- Filters ---- */
const chipBtn=(act,v,label,on,extra)=>`<button class="fchip" data-act="${act}" data-v="${h(v)}" aria-pressed="${on}" ${extra||''}>${label}</button>`;
const typeChip=(act,t,on)=>`<button class="fchip" data-act="${act}" data-v="${t.k}" aria-pressed="${on}" style="--mc:var(--t${t.c%9})"><span class="sw"></span>${h(t.n)}</button>`;
const singleRow=(label,act,list,cur,anyLabel)=>`<div class="frow"><span class="lbl flabel">${label}</span>${chipBtn(act,'',anyLabel||'Any',!cur)}${list.map(o=>chipBtn(act,o[0],h(o[1]),cur===o[0])).join('')}</div>`;

function scheduleControls(){
  const c=ui.cursor,cm=parse(monthFirst(c));
  const label=ui.view==='day'?fmtLong(c):ui.view==='week'?fmtRange(weekStart(c),addDays(weekStart(c),6)):ui.view==='month'?MONL[cm.getMonth()]+' '+cm.getFullYear():String(parse(c).getFullYear());
  const views=['day','week','month','year'].map(v=>`<button data-act="view" data-v="${v}" aria-pressed="${ui.view===v}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('');
  return `<section class="toolbar"><div class="nav"><div class="seg" aria-label="Calendar view">${views}</div>
      <button class="icon-btn" data-act="prev" aria-label="Previous">‹</button><button class="btn sm" data-act="today">Today</button><button class="icon-btn" data-act="next" aria-label="Next">›</button>
      <h2 class="range-label">${h(label)}</h2></div></section>`;
}
function scheduleFilters(){
  const f=ui.f,n=f.types.length+(f.indep?1:0)+(f.energy?1:0);
  const panel=ui.fOpen?`<div class="frow"><span class="lbl flabel">Type</span>${types().map(t=>typeChip('f-type',t,f.types.includes(t.k))).join('')}${f.types.length?'<button class="linkbtn" data-act="f-clear">Clear</button>':''}</div>`
    +singleRow('Help needed','f-indep',INDEP,f.indep)+singleRow('Energy','f-energy',ENERGY,f.energy):'';
  return `<section class="filters" aria-label="Filters">${panel}<div class="search"><input type="search" id="q" class="input" placeholder="Search a scheduled activity" value="${h(ui.q)}" aria-label="Search a scheduled activity"><label class="check"><input type="checkbox" id="qall" ${ui.qAll?'checked':''}> All dates</label><button class="btn sm" data-act="toggle-filters" aria-expanded="${ui.fOpen}">${ui.fOpen?'Hide filters':'Filters'+(n?' · '+n+' on':'')}</button></div></section>`;
}
function itemsControls(){
  const a=ui.a,all=itemList(),shown=filteredItems().length;
  const n=a.types.length+['indep','energy','where','mess'].filter(k=>a[k]).length+(a.age!=='any'?1:0)+(a.setup!=='any'?1:0)+(a.play!=='any'?1:0);
  const panel=ui.aOpen?`<div class="frow"><span class="lbl flabel">Type</span>${types().map(t=>typeChip('a-type',t,a.types.includes(t.k))).join('')}</div>`
    +singleRow('Help needed','a-indep',INDEP,a.indep)+singleRow('Energy','a-energy',ENERGY,a.energy)+singleRow('Where','a-where',WHERE,a.where)+singleRow('Mess','a-mess',MESS,a.mess)
    +`<div class="frow"><span class="lbl flabel">Age</span>${chipBtn('a-age','any','Any',a.age==='any')}${chipBtn('a-age','now','Suits '+h(cname())+' now',a.age==='now')}${chipBtn('a-age','stretch','Stretch (for older)',a.age==='stretch')}</div>`
    +`<div class="frow"><span class="lbl flabel">Set-up</span>${chipBtn('a-setup','any','Any',a.setup==='any')}${chipBtn('a-setup','5','5 min or less',a.setup==='5')}${chipBtn('a-setup','10','10 min or less',a.setup==='10')}</div>`
    +`<div class="frow"><span class="lbl flabel">Play time</span>${chipBtn('a-play','any','Any',a.play==='any')}${chipBtn('a-play','10','10 min or more',a.play==='10')}${chipBtn('a-play','20','20 min or more',a.play==='20')}</div>`
    +(n?'<div class="frow"><button class="linkbtn" data-act="a-clear">Clear all filters</button></div>':''):'';
  return `<div class="inline-add"><button class="btn primary" data-act="new-item">+ New activity</button></div>
    <section class="filters" aria-label="Filters">${panel}<div class="search"><input type="search" id="a-q" class="input" placeholder="Search activities" value="${h(a.q)}" aria-label="Search activities"><span class="hint">${shown===all.length?all.length:shown+' of '+all.length} activit${all.length===1?'y':'ies'}</span><button class="btn sm" data-act="toggle-afilters" aria-expanded="${ui.aOpen}">${ui.aOpen?'Hide filters':'Filters'+(n?' · '+n+' on':'')}</button></div></section>`;
}

/* ---- Shared entry bits ---- */
const typePills=it=>typesOf(it).map(t=>`<span class="pill" style="--mc:var(--t${t.c%9})">${h(t.n)}</span>`).join('');
function metaLine(it){
  if(!it)return'';
  const p=[];
  if(it.indep)p.push(lbl(INDEP,it.indep));
  if(it.energy)p.push(lbl(ENERGY,it.energy));
  if(it.where)p.push(lbl(WHERE,it.where));
  if(it.mess)p.push(lbl(MESS,it.mess));
  if(it.setup!=null&&it.setup!=='')p.push('Set-up '+it.setup+' min');
  if(it.play!=null&&it.play!=='')p.push('Play '+it.play+' min');
  return p.join(' · ');
}
const stretchPill=(it,d)=>{const s=ageStatus(it,d);return s==='above'?'<span class="pill warn">Above age</span>':s==='below'?'<span class="pill warn">Below age</span>':''};
function entryOk(e){
  const f=ui.f,it=itemOf(e);
  if(f.types.length&&!(it&&(it.types||[]).some(k=>f.types.includes(k))))return false;
  if(f.indep&&!(it&&it.indep===f.indep))return false;
  if(f.energy&&!(it&&it.energy===f.energy))return false;
  return true;
}
const qNorm=()=>ui.q.trim().toLowerCase();
const isHit=e=>{const q=qNorm();return !!q&&dname(e).toLowerCase().includes(q)};

/* ---- Schedule ---- */
function monthKeys(){const a=parse(monthFirst(ui.cursor)),out=[];for(let i=-ui.mBefore;i<=ui.mAfter;i++)out.push(iso(new Date(a.getFullYear(),a.getMonth()+i,1)));return out}
function viewRange(){const c=ui.cursor;if(ui.view==='day')return[c,c];if(ui.view==='week'){const a=weekStart(c);return[a,addDays(a,6)]}if(ui.view==='year'){const y=parse(c).getFullYear();return[y+'-01-01',y+'-12-31']}const ks=monthKeys();return[ks[0],monthLast(ks[ks.length-1])]}
function datesBetween(a,b){const out=[];for(let d=a;d<=b;d=addDays(d,1))out.push(d);return out}
function vSchedule(){
  const r=viewRange();
  const body=ui.view==='day'?vDay(r[0]):ui.view==='week'?vWeek(r[0]):ui.view==='year'?vYear():vMonth();
  return dobNotice()+results(r)+body;
}
function dobNotice(){
  if(settings().dobConfirmed)return'';
  return `<div class="notice"><span>${h(cname())}'s date of birth is an estimate (about ${h(fmtAge(ageMonths(child().dob,today())))} old). Check it so age suggestions are right.</span><button class="btn sm" data-act="goto-settings">Open Settings</button></div>`;
}
function results(r){
  const q=ui.q.trim();if(!q)return'';
  const dates=ui.qAll?Object.keys(S.days).sort().reverse():datesBetween(r[0],r[1]);
  const rows=[];dates.forEach(d=>dayEntries(d).forEach(e=>{if(isHit(e)&&entryOk(e))rows.push([d,e])}));
  rows.sort((x,y)=>ui.qAll?(x[0]<y[0]?1:x[0]>y[0]?-1:0):(x[0]<y[0]?-1:x[0]>y[0]?1:0));
  const scope=ui.qAll?'across all dates':'in this view';
  return `<section class="results" aria-live="polite"><h3>“${h(q)}” · ${rows.length} time${rows.length===1?'':'s'} ${scope}</h3>${rows.length?`<ul class="res-list">${rows.map(x=>{const d=x[0],e=x[1];
    return `<li><button class="res-row" data-act="goto-day" data-date="${d}"><span class="res-date">${h(fmtShort(d))}</span><span>${h(dname(e))}${e.note?` <span class="hint">· ${h(e.note)}</span>`:''}</span></button></li>`}).join('')}</ul>`:`<p class="empty">Not found ${scope}${ui.qAll?'':'. Tick “All dates” to look further back'}.</p>`}</section>`;
}
function entryRow(d,e){
  const it=itemOf(e);
  return `<li><button class="entry${isHit(e)?' hit':''}" data-act="edit-entry" data-date="${d}" data-id="${e.id}"><span class="entry-top"><span>${h(dname(e))}</span>${typePills(it)}${stretchPill(it,d)}</span>${it&&metaLine(it)?`<span class="meta">${h(metaLine(it))}</span>`:''}${e.note?`<span class="entry-note">${h(e.note)}</span>`:''}</button></li>`;
}
function vDay(d){
  const es=dayEntries(d).filter(entryOk);
  const total=es.reduce((s,e)=>s+((itemOf(e)&&Number(itemOf(e).play))||0),0);
  return `<section class="daybox"><div class="day-head"><div><b>${h(fmtLong(d))}</b><small>${h(cname())} is ${h(fmtAge(ageMonths(child().dob,d)))}${total?' · about '+total+' min of play planned':''}</small></div><button class="btn sm primary" data-act="add" data-date="${d}">+ Add</button></div>${es.length?`<ul class="entries">${es.map(e=>entryRow(d,e)).join('')}</ul>`:'<p class="empty">Nothing planned yet. Tap Add to pick from your activities.</p>'}</section>`;
}
function chip(d,e){
  const it=itemOf(e),st=ageStatus(it,d);
  return `<button class="chip-entry${st!=='ok'?' stretch':''}${isHit(e)?' hit':''}" style="--mc:${tcol(it)}" data-act="edit-entry" data-date="${d}" data-id="${e.id}" title="${h(it?metaLine(it):'')}"><span class="nm">${h(dname(e))}</span>${e.note?'<span class="note-mark" aria-label="has a note">✎</span>':''}</button>`;
}
function typeLegend(){return `<div class="legend">${types().map(t=>`<span><i class="sq" style="--mc:var(--t${t.c%9})"></i>${h(t.n)}</span>`).join('')}<span>Dashed outline = outside ${h(cname())}'s age range</span></div>`}
function vWeek(a){
  const t=today();
  return typeLegend()+`<div class="week">${datesBetween(a,addDays(a,6)).map((d,i)=>{
    const es=dayEntries(d).filter(entryOk),dd=parse(d);
    return `<article class="daycard${d===t?' today':''}"><button class="dc-head" data-act="goto-day" data-date="${d}" aria-label="Open ${fmtLong(d)}">${DOW[dd.getDay()]} <b>${dd.getDate()}</b>${i===0||dd.getDate()===1?' '+MON[dd.getMonth()]:''}</button>${es.length?`<div class="wk-items">${es.map(e=>chip(d,e)).join('')}</div>`:'<p class="empty" style="padding:2px">Nothing planned</p>'}<button class="add-mini" data-act="add" data-date="${d}">+ Add</button></article>`;
  }).join('')}</div>`;
}
function vMonth(){
  const ks=monthKeys(),cur=monthFirst(ui.cursor);
  return typeLegend()+`<button class="add-mini more-btn" data-act="more-months" data-v="before">Show 3 earlier months</button>`
    +ks.map(a=>{const d=parse(a);return `<section class="mblock${a===cur?' current':''}" id="m-${a.slice(0,7)}"><h3 class="mtitle">${MONL[d.getMonth()]} ${d.getFullYear()}</h3>${monthGrid(a)}</section>`}).join('')
    +`<button class="add-mini more-btn" data-act="more-months" data-v="after">Show 3 later months</button>`;
}
function monthGrid(a){
  const first=parse(a),lead=(first.getDay()+6)%7,last=parse(monthLast(a)).getDate(),t=today();
  let cells='';for(let i=0;i<lead;i++)cells+='<div class="mcell blank" aria-hidden="true"></div>';
  for(let n=1;n<=last;n++){
    const d=a.slice(0,8)+pad(n),es=dayEntries(d).filter(entryOk);
    cells+=`<button class="mcell${d===t?' today':''}${es.some(isHit)?' has-hit':''}" data-act="goto-day" data-date="${d}" aria-label="${fmtLong(d)}, ${es.length} planned"><span class="mnum">${n}</span><span class="mitems">${es.slice(0,3).map(e=>`<span class="mitem" style="--mc:${tcol(itemOf(e))}"><span class="sw"></span><span class="nm">${h(dname(e))}</span></span>`).join('')}</span>${es.length>3?`<span class="mmore">+${es.length-3} more</span>`:''}<span class="mcount">${es.slice(0,10).map(e=>`<i style="--mc:${tcol(itemOf(e))}"></i>`).join('')}</span></button>`;
  }
  return `<div class="month">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<div class="dow">${x}</div>`).join('')}${cells}</div>`;
}
function vYear(){
  const y=parse(ui.cursor).getFullYear();
  return `<div class="legend"><span>Darker day = more activities planned. Tap a day to open it, or a month to see its calendar.</span></div><div class="year">${MONL.map((nm,m)=>{
    const a=y+'-'+pad(m+1)+'-01';
    return `<section class="ymonth"><button class="ytitle" data-act="goto-month" data-date="${a}">${nm}</button>${yGrid(a)}</section>`;
  }).join('')}</div>`;
}
function yGrid(a){
  const first=parse(a),lead=(first.getDay()+6)%7,last=parse(monthLast(a)).getDate(),t=today();
  let c=['M','T','W','T','F','S','S'].map(x=>`<div class="ydow">${x}</div>`).join('');
  for(let i=0;i<lead;i++)c+='<span class="ycell blank"></span>';
  for(let n=1;n<=last;n++){
    const d=a.slice(0,8)+pad(n),k=dayEntries(d).filter(entryOk).length;
    c+=`<button class="ycell${k?' l'+Math.min(k,3):''}${d===t?' today':''}" data-act="goto-day" data-date="${d}" aria-label="${fmtLong(d)}, ${k} planned">${n}</button>`;
  }
  return `<div class="ygrid">${c}</div>`;
}

/* ---- Activities ---- */
function filteredItems(){
  const a=ui.a,q=a.q.trim().toLowerCase(),t=today();
  return itemList().filter(it=>{
    if(q&&!it.name.toLowerCase().includes(q))return false;
    if(a.types.length&&!(it.types||[]).some(k=>a.types.includes(k)))return false;
    if(a.indep&&it.indep!==a.indep)return false;
    if(a.energy&&it.energy!==a.energy)return false;
    if(a.where&&it.where!==a.where&&it.where!=='either')return false;
    if(a.mess&&it.mess!==a.mess)return false;
    if(a.age==='now'&&ageStatus(it,t)!=='ok')return false;
    if(a.age==='stretch'&&ageStatus(it,t)!=='above')return false;
    if(a.setup!=='any'&&!(it.setup!=null&&it.setup!==''&&Number(it.setup)<=Number(a.setup)))return false;
    if(a.play!=='any'&&!(it.play!=null&&it.play!==''&&Number(it.play)>=Number(a.play)))return false;
    return true;
  }).sort(byName);
}
function vItems(){
  const all=itemList(),list=filteredItems();
  if(!all.length)return `<div class="empty-state"><h3>No activities yet</h3><p>Tap “New activity” to save the first one, or schedule a new activity from the calendar and it will appear here.</p></div>`;
  if(!list.length)return `<div class="empty-state"><h3>Nothing matches</h3><p>Try clearing a filter or searching for a different word.</p></div>`;
  return `<div class="item-grid">${list.map(it=>`<button class="item-card" data-act="open-item" data-id="${it.id}"><span class="ic-name">${h(it.name)}</span><span class="tags">${typePills(it)}</span><span class="meta">${h([ageRangeText(it),it.indep?lbl(INDEP,it.indep):'',it.energy?lbl(ENERGY,it.energy):''].filter(Boolean).join(' · '))}</span>${metaLine(it)?`<span class="meta">${h([it.setup!=null&&it.setup!==''?'Set-up '+it.setup+' min':'',it.play!=null&&it.play!==''?'Play '+it.play+' min':'',it.where?lbl(WHERE,it.where):'',it.mess?lbl(MESS,it.mess):''].filter(Boolean).join(' · '))}</span>`:''}${it.instructions&&it.instructions.trim()?`<p class="rec-snip">${h(it.instructions)}</p>`:'<span class="meta">No instructions yet</span>'}</button>`).join('')}</div>`;
}

/* ---- Settings ---- */
function driveCard(){
  let body;
  if(!CLIENT_ID)body='<p class="hint">Not switched on yet. It needs a one-time Google sign-in key (see SETUP.md). Until then your data is saved on this device only.</p>';
  else if(!sy.on)body='<p class="hint">Keeps one private copy of your activities in your own Google Drive, so your phone and laptop show the same thing. The file is hidden from your Drive file list and only this app can open it.</p><div class="tools"><button class="btn primary" data-act="sync-connect">Connect Google Drive</button></div>';
  else{
    const msg=sync.state==='signin'?'Drive needs you to sign in again. Tap Sync now.':sync.state==='error'?'The last backup failed: '+sync.msg:sync.state==='syncing'?'Syncing…':sy.last?'Last backed up '+syncTime()+'.':'Waiting for the first backup.';
    body=`<p class="hint">${h(msg)}</p><p class="hint">Changes back up a few seconds after you make them. Connect on another device to bring your activities across.</p><div class="tools"><button class="btn" data-act="sync-now">Sync now</button><button class="btn danger" data-act="sync-off">Disconnect</button></div>`;
  }
  return `<section class="card"><h3>Google Drive backup</h3>${body}</section>`;
}
function vSettings(){
  const s=settings(),c=child(),age=fmtAge(ageMonths(c.dob,today()));
  return `<div class="page-head"><h2 style="font:500 26px var(--font-display);margin:0">Settings</h2></div>
  <section class="card"><h3>Child</h3><div class="row2"><div class="field"><label class="lbl" for="c-name">Name</label><input class="input" id="c-name" value="${h(c.name)}"></div><div class="field"><label class="lbl" for="c-dob">Date of birth</label><input class="input" type="date" id="c-dob" value="${h(c.dob)}" max="${today()}"></div></div>
    <p class="hint">${h(c.name)} is ${h(age)} today. Suggestions and the “above age” marker use this date.</p></section>
  ${driveCard()}
  <section class="card"><h3>Activity types</h3><p class="hint">Rename, add or remove types. Activities keep working if you remove a type, it just stops showing.</p>
    ${types().map(t=>`<div class="type-row"><span class="sw" style="--mc:var(--t${t.c%9})"></span><input class="input" data-ty="${h(t.k)}" aria-label="Type name" value="${h(t.n)}"><button class="btn sm danger" data-act="type-del" data-k="${h(t.k)}">Remove</button></div>`).join('')}
    <div class="inline-add"><input class="input" id="new-type" placeholder="Add a type, e.g. Music" aria-label="New type name"><button class="btn" data-act="type-add">Add type</button></div></section>
  <section class="card"><h3>Starter activities</h3><p class="hint">The app comes with about a dozen editable starter activities. Restore any you deleted.</p><div class="tools"><button class="btn" data-act="restore-starters">Restore starter activities</button></div></section>
  <section class="card"><h3>Backup file</h3><p class="hint">Save a copy of all activities, plans and settings to a file, or load one back. Use this to bring your data over from the earlier Claude version.</p><div class="tools"><button class="btn" data-act="export">Export backup</button><label class="btn" for="import-file">Import backup</label><input type="file" id="import-file" accept=".json,application/json" hidden></div><p class="hint">${Object.keys(S.items).length} activities · ${Object.keys(S.days).length} planned days</p></section>`;
}

/* ---------- Sheets ---------- */
function openSheet(o){sheet=o;renderSheet()}
function closeSheet(){sheet=null;renderSheet()}
function blankDraft(name){return{name:name||'',types:[],indep:'',energy:'',where:'',mess:'',ageFrom:null,ageTo:null,setup:'',play:'',materials:'',instructions:'',link:'',images:[]}}
function draftFrom(it){return Object.assign(blankDraft(),clone(it),{setup:it.setup==null?'':it.setup,play:it.play==null?'':it.play,images:(it.images||[]).slice()})}
function renderSheet(){
  const root=$('#sheet');
  if(!sheet){root.innerHTML='';return}
  const a=document.activeElement;const fid=a&&a.id&&root.contains(a)?a.id:null;
  let ss=null,se=null;try{if(fid){ss=a.selectionStart;se=a.selectionEnd}}catch(e){}
  const old=root.querySelector('.sh-body');const st=old?old.scrollTop:0;
  const b=sheetBody();
  root.innerHTML=`<div class="sheet-wrap"><div class="backdrop" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${h(b.title)}"><div class="sh-head"><h2>${h(b.title)}</h2><button class="icon-btn" data-act="close" aria-label="Close">×</button></div><div class="sh-body">${b.body}</div><div class="sh-foot">${b.foot}</div></div></div>`;
  const nb=root.querySelector('.sh-body');if(nb)nb.scrollTop=st;
  if(fid){const n=document.getElementById(fid);if(n){n.focus({preventScroll:true});try{if(ss!=null)n.setSelectionRange(ss,se)}catch(e){}}}
}
function sheetBody(){
  switch(sheet.type){
    case'add':return addSheet();
    case'entry':return entrySheet();
    case'item':return sheet.mode==='edit'?itemForm():itemView();
    case'import':return importSheet();
  }
  return{title:'',body:'',foot:''};
}

/* Add activities to a day */
function addSheet(){
  const s=sheet,q=s.q.trim().toLowerCase();
  const items=itemList().filter(it=>(s.all||ageStatus(it,s.date)==='ok')&&(!q||it.name.toLowerCase().includes(q))).sort(byName);
  const exact=itemList().some(it=>it.name.toLowerCase()===q)||s.news.some(n=>n.toLowerCase()===q);
  const rows=items.map(it=>{const sel=s.sel.includes(it.id),stt=ageStatus(it,s.date);
    return `<button class="pick${sel?' sel':''}" data-act="add-pick" data-id="${it.id}" aria-pressed="${sel}"><span>${h(it.name)}</span><small>${stt==='above'?'Above age · ':stt==='below'?'Below age · ':''}${h(typesOf(it).map(t=>t.n).slice(0,2).join(', '))}</small></button>`}).join('');
  const create=q&&!exact?`<button class="pick new" data-act="add-create">+ Create “${h(s.q.trim())}” as a new activity</button>`:'';
  const chips=s.sel.map(id=>S.items[id]?`<button class="sel-chip" data-act="add-rm" data-id="${id}">${h(S.items[id].name)} <span aria-hidden="true">×</span></button>`:'').join('')+s.news.map((n,i)=>`<button class="sel-chip" data-act="add-rm-new" data-i="${i}">${h(n)} (new) <span aria-hidden="true">×</span></button>`).join('');
  const count=s.sel.length+s.news.length;
  return{title:'Add activities · '+fmtShort(s.date),
    body:`<div class="field"><label class="lbl" for="add-q">Search or type a new activity</label><input class="input" id="add-q" placeholder="e.g. Playdough shapes" value="${h(s.q)}" autocomplete="off"></div>
    <label class="check"><input type="checkbox" id="add-all" ${s.all?'checked':''}> Show all ages</label>
    <p class="hint">${s.all?'Showing every activity.':`Showing activities that suit ${h(cname())} (${h(fmtAge(ageMonths(child().dob,s.date)))}) and ones with no age set.`}</p>
    <div class="picker" role="group" aria-label="Activities">${rows||''}${create}${!rows&&!create?'<p class="empty">No matching activities. Type a name to create one.</p>':''}</div>
    ${chips?`<div class="chips-wrap" aria-label="Selected">${chips}</div>`:'<p class="hint">Tap activities to select several, then add them together.</p>'}`,
    foot:`<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="add-confirm" ${count?'':'disabled'}>Add${count?' '+count:''}</button>`};
}
function addConfirm(){
  const s=sheet,d=s.date,entries=dayEntries(d).slice();
  s.sel.forEach(id=>{if(S.items[id])entries.push({id:uid(),itemId:id,name:S.items[id].name,note:''})});
  s.news.forEach(n=>{const id=uid();write('items',id,Object.assign(blankDraft(n),{setup:null,play:null}));entries.push({id:uid(),itemId:id,name:n,note:''})});
  const c=s.sel.length+s.news.length;
  setDay(d,entries);
  closeSheet();toast(c+' added to '+fmtShort(d)+(s.news.length?'. New ones are saved in Activities.':''));
}

/* Scheduled entry */
function entrySheet(){
  const s=sheet,it=S.items[s.itemId],e=dayEntries(s.date).find(x=>x.id===s.id);
  if(!e)return{title:'Activity',body:'<p class="empty">This entry no longer exists.</p>',foot:'<button class="btn" data-act="close">Close</button>'};
  return{title:dname(e),
    body:`${it?`<div class="tags">${typePills(it)}${stretchPill(it,s.date)}</div><p class="meta">${h(metaLine(it)||'No tags yet')}</p>`:'<p class="hint">This activity is no longer in your Activities list.</p>'}
    <div class="field"><label class="lbl" for="e-note">Note</label><textarea class="input" id="e-note" data-f="note" style="min-height:76px" placeholder="How it went, what to prepare">${h(s.draft.note)}</textarea></div>
    <div class="field"><label class="lbl" for="e-date">Day</label><input class="input" type="date" id="e-date" data-f="date" value="${h(s.draft.date)}"></div>`,
    foot:`<button class="btn danger left ${s.del?'armed':''}" data-act="entry-del">${s.del?'Tap again to remove':'Remove'}</button>${it?'<button class="btn" data-act="entry-open">Open activity</button>':''}<button class="btn primary" data-act="entry-save">Save</button>`};
}
function entrySave(){
  const s=sheet,d=s.date,nd=s.draft.date||d;
  let es=dayEntries(d).slice();const i=es.findIndex(x=>x.id===s.id);if(i<0){closeSheet();return}
  const e=Object.assign({},es[i],{note:(s.draft.note||'').trim()});
  if(nd===d){es[i]=e;setDay(d,es)}
  else{es.splice(i,1);setDay(d,es);setDay(nd,dayEntries(nd).concat([e]))}
  closeSheet();toast('Saved');
}
function entryDel(){
  if(!sheet.del){sheet.del=true;renderSheet();return}
  const d=sheet.date;setDay(d,dayEntries(d).filter(x=>x.id!==sheet.id));
  closeSheet();toast('Removed');
}

/* Activity: view + edit */
function openItem(id){openSheet({type:'item',id,mode:'view',draft:null,del:false,schedDate:ui.cursor})}
function itemView(){
  const s=sheet,it=S.items[s.id];
  if(!it)return{title:'Activity',body:'<p class="empty">This activity no longer exists.</p>',foot:'<button class="btn" data-act="close">Close</button>'};
  const facts=[['Type',typesOf(it).map(t=>t.n).join(', ')||'Not set'],['Help needed',it.indep?lbl(INDEP,it.indep):'Not set'],['Energy',it.energy?lbl(ENERGY,it.energy):'Not set'],['Where',it.where?lbl(WHERE,it.where):'Not set'],['Mess',it.mess?lbl(MESS,it.mess):'Not set'],['Age',ageRangeText(it)],['Set-up time',it.setup!=null&&it.setup!==''?it.setup+' min':'Not set'],['Play time',it.play!=null&&it.play!==''?it.play+' min':'Not set'],['Materials',it.materials||'Not set']];
  const link=it.link&&/^https?:\/\//i.test(it.link)?`<a href="${h(it.link)}" target="_blank" rel="noopener">${h(it.link)}</a>`:it.link?h(it.link):'';
  return{title:it.name,
    body:`<div class="tags">${typePills(it)}${stretchPill(it,today())}</div>
    <dl class="facts">${facts.map(f=>`<dt>${f[0]}</dt><dd>${h(f[1])}</dd>`).join('')}${link?`<dt>Link</dt><dd>${link}</dd>`:''}</dl>
    <div class="field"><span class="lbl">Instructions</span>${it.instructions&&it.instructions.trim()?`<p class="instr">${h(it.instructions)}</p>`:'<p class="hint">No instructions yet. Tap Edit to add text or photos.</p>'}</div>
    ${(it.images||[]).length?`<div class="imgs">${it.images.map(u=>`<div class="im"><img src="${h(u)}" alt="Instruction photo"></div>`).join('')}</div>`:''}
    <div class="field"><span class="lbl">Schedule it</span><div class="sched"><input class="input" type="date" id="i-date" data-f="schedDate" value="${h(s.schedDate)}" aria-label="Day to schedule"><button class="btn primary" data-act="item-sched">Add to this day</button></div></div>`,
    foot:`<button class="btn" data-act="close">Close</button><button class="btn primary" data-act="item-edit">Edit</button>`};
}
const seg=(f,list,cur)=>`<div class="seg" role="group">${list.map(o=>`<button type="button" data-act="d-set" data-f="${f}" data-v="${o[0]}" aria-pressed="${cur===o[0]}">${h(o[1])}</button>`).join('')}</div>`;
const ageSel=(f,cur,anyLbl)=>`<select class="input" data-f="${f}" id="d-${f}" aria-label="${f==='ageFrom'?'From age':'To age'}"><option value="">${anyLbl}</option>${AGE_OPTS.map(o=>`<option value="${o[0]}" ${cur===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>`;
function itemForm(){
  const d=sheet.draft;
  return{title:sheet.id?'Edit activity':'New activity',
    body:`<div class="field"><label class="lbl" for="d-name">Name</label><input class="input" id="d-name" data-f="name" value="${h(d.name)}" placeholder="e.g. Sticker pages"></div>
    <div class="field"><span class="lbl">Type (pick any)</span><div class="chips-wrap">${types().map(t=>typeChip('d-type',t,d.types.includes(t.k))).join('')}</div></div>
    <div class="field"><span class="lbl">Help needed</span>${seg('indep',INDEP,d.indep)}<p class="hint">${d.indep?h(INDEP.find(o=>o[0]===d.indep)[2]):'Independent, semi-independent or dependent.'}</p></div>
    <div class="field"><span class="lbl">Energy</span>${seg('energy',ENERGY,d.energy)}</div>
    <div class="field"><span class="lbl">Where</span>${seg('where',WHERE,d.where)}</div>
    <div class="field"><span class="lbl">Mess</span>${seg('mess',MESS,d.mess)}</div>
    <div class="row2"><div class="field"><label class="lbl" for="d-ageFrom">Age from</label>${ageSel('ageFrom',d.ageFrom,'Any')}</div><div class="field"><label class="lbl" for="d-ageTo">Age up to</label>${ageSel('ageTo',d.ageTo,'Any')}</div></div>
    <div class="row2"><div class="field"><label class="lbl" for="d-setup">Set-up time (min)</label><input class="input" id="d-setup" data-f="setup" type="number" min="0" inputmode="numeric" value="${h(d.setup)}" placeholder="e.g. 5"></div><div class="field"><label class="lbl" for="d-play">Play time (min)</label><input class="input" id="d-play" data-f="play" type="number" min="0" inputmode="numeric" value="${h(d.play)}" placeholder="e.g. 10"></div></div>
    <div class="field"><label class="lbl" for="d-materials">Materials needed</label><input class="input" id="d-materials" data-f="materials" value="${h(d.materials)}" placeholder="e.g. Cushions, blanket"></div>
    <div class="field"><label class="lbl" for="d-instructions">Instructions</label><textarea class="input" id="d-instructions" data-f="instructions" placeholder="How to set it up and play">${h(d.instructions)}</textarea></div>
    <div class="field"><label class="lbl" for="d-link">Source link (optional)</label><input class="input" id="d-link" data-f="link" value="${h(d.link)}" placeholder="https://"></div>
    <div class="field"><span class="lbl">Photos</span>${d.images.length?`<div class="imgs">${d.images.map((u,i)=>`<div class="im"><img src="${h(u)}" alt="Instruction photo ${i+1}"><button class="rm" data-act="d-img-rm" data-i="${i}" aria-label="Remove photo ${i+1}">×</button></div>`).join('')}</div>`:''}<div class="tools"><label class="btn sm" for="d-imgs">Add photos</label><input type="file" id="d-imgs" accept="image/*" multiple hidden></div></div>`,
    foot:`${sheet.id?`<button class="btn danger left ${sheet.del?'armed':''}" data-act="item-del">${sheet.del?'Tap again to delete':'Delete'}</button>`:''}<button class="btn" data-act="${sheet.id?'item-cancel':'close'}">Cancel</button><button class="btn primary" data-act="item-save">Save</button>`};
}
function itemSave(){
  const d=sheet.draft,name=d.name.trim();
  if(!name){toast('Give the activity a name first');const n=$('#d-name');if(n)n.focus();return}
  const doc={name,types:d.types.slice(),indep:d.indep,energy:d.energy,where:d.where,mess:d.mess,ageFrom:d.ageFrom,ageTo:d.ageTo,setup:num(d.setup),play:num(d.play),materials:d.materials.trim(),instructions:d.instructions.trim(),link:d.link.trim(),images:d.images.slice()};
  const old=sheet.id&&S.items[sheet.id];if(old&&old.starter)doc.starter=true;
  const id=sheet.id||uid();
  write('items',id,doc);
  openSheet({type:'item',id,mode:'view',draft:null,del:false,schedDate:ui.cursor});toast('Saved');
}
function resizeImage(file){
  return new Promise((res,rej)=>{
    const fr=new FileReader();
    fr.onerror=()=>rej();
    fr.onload=()=>{const im=new Image();im.onerror=()=>rej();im.onload=()=>{
      const sc=Math.min(1,640/Math.max(im.width,im.height)),w=Math.round(im.width*sc),hh=Math.round(im.height*sc);
      const c=document.createElement('canvas');c.width=w;c.height=hh;c.getContext('2d').drawImage(im,0,0,w,hh);res(c.toDataURL('image/jpeg',.6))};im.src=fr.result};
    fr.readAsDataURL(file);
  });
}
async function addImages(files){
  const d=sheet.draft;
  for(const f of Array.from(files)){
    if(d.images.length>=4){toast('You can add up to 4 photos');break}
    try{const u=await resizeImage(f);d.images.push(u)}catch(e){toast("Couldn't read that photo")}
  }
  renderSheet();
}

/* Import */
function importSheet(){
  const d=sheet.data,ni=Object.keys(d.items||{}).length,nd=Object.keys(d.days||{}).length;
  return{title:'Import backup',body:`<p>This backup has <b>${ni}</b> activities and <b>${nd}</b> planned days.</p><p class="hint">Importing adds them to what you have now. Activities and days with the same ID are replaced by the backup version.</p>`,
    foot:`<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="import-confirm">Import</button>`};
}
function importConfirm(){
  const d=sheet.data;closeSheet();
  try{
    Object.keys(d.items||{}).forEach(id=>{const r=Object.assign({},d.items[id]);delete r._u;write('items',id,r)});
    Object.keys(d.days||{}).forEach(k=>{const r=Object.assign({},d.days[k]);delete r._u;write('days',k,r)});
    if(d.settings){const r=Object.assign({},d.settings);delete r._u;write('settings','main',Object.assign({},settings(),r,{seeded:true}))}
    toast('Backup imported');
  }catch(e){toast('The import stopped part way. Try again.')}
}
function exportBackup(){
  const data=JSON.stringify({app:'activity-planner',version:1,exportedAt:new Date().toISOString(),items:S.items,days:S.days,settings:S.settings},null,1);
  const u=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  const a=document.createElement('a');a.href=u;a.download='activity-planner-backup-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),3000);toast('Backup saved');
}

/* ---------- Events ---------- */
function shiftCursor(dir){
  const c=parse(ui.cursor);
  if(ui.view==='day')c.setDate(c.getDate()+dir);
  else if(ui.view==='week')c.setDate(c.getDate()+7*dir);
  else if(ui.view==='month')c.setMonth(c.getMonth()+dir,1);
  else c.setFullYear(c.getFullYear()+dir);
  ui.cursor=iso(c);
}
const toggle=(arr,v)=>arr.includes(v)?arr.filter(x=>x!==v):arr.concat([v]);
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el)return;
  const act=el.dataset.act,v=el.dataset.v,d=el.dataset.date,id=el.dataset.id;
  let sheetOnly=false;
  switch(act){
    case'tab':ui.tab=v;window.scrollTo(0,0);break;
    case'goto-settings':ui.tab='settings';break;
    case'status':{const st=statusInfo();if(CLIENT_ID&&sy.on&&st.attn){syncNow(true);return}ui.tab='settings';window.scrollTo(0,0);break}
    case'sync-connect':case'sync-now':syncNow(true);return;
    case'sync-off':disconnectDrive();return;
    case'view':ui.view=v;ui.mBefore=3;ui.mAfter=3;scrollToCursorMonth();break;
    case'prev':shiftCursor(-1);ui.mBefore=3;ui.mAfter=3;scrollToCursorMonth();break;
    case'next':shiftCursor(1);ui.mBefore=3;ui.mAfter=3;scrollToCursorMonth();break;
    case'today':ui.cursor=today();ui.mBefore=3;ui.mAfter=3;scrollToCursorMonth();break;
    case'toggle-filters':ui.fOpen=!ui.fOpen;break;
    case'toggle-afilters':ui.aOpen=!ui.aOpen;break;
    case'f-type':ui.f.types=toggle(ui.f.types,v);break;
    case'f-indep':ui.f.indep=v;break;
    case'f-energy':ui.f.energy=v;break;
    case'f-clear':ui.f.types=[];break;
    case'a-type':ui.a.types=toggle(ui.a.types,v);break;
    case'a-indep':case'a-energy':case'a-where':case'a-mess':ui.a[act.slice(2)]=v;break;
    case'a-age':case'a-setup':case'a-play':ui.a[act.slice(2)]=v;break;
    case'a-clear':ui.a=Object.assign(ui.a,{types:[],indep:'',energy:'',where:'',mess:'',age:'any',setup:'any',play:'any'});break;
    case'goto-day':ui.cursor=d;ui.view='day';window.scrollTo(0,0);break;
    case'goto-month':ui.cursor=d;ui.view='month';ui.mBefore=3;ui.mAfter=3;scrollToCursorMonth();break;
    case'more-months':if(v==='before')ui.mBefore+=3;else ui.mAfter+=3;break;
    case'add':openSheet({type:'add',date:d||ui.cursor,sel:[],news:[],q:'',all:false});return;
    case'edit-entry':{const en=dayEntries(d).find(x=>x.id===id);openSheet({type:'entry',date:d,id,itemId:en?en.itemId:null,draft:{note:en?en.note||'':'',date:d},del:false});return}
    case'open-item':openItem(id);return;
    case'new-item':openSheet({type:'item',id:null,mode:'edit',draft:blankDraft(),del:false});return;
    case'close':closeSheet();return;
    case'type-add':{const n=$('#new-type'),name=n&&n.value.trim();if(!name)return;const ts=types().slice();ts.push({k:'t'+Date.now().toString(36),n:name,c:ts.length%9});saveSettings({types:ts});break}
    case'type-del':{if(el.dataset.armed!=='1'){el.dataset.armed='1';el.textContent='Tap again';el.classList.add('armed');setTimeout(()=>{if(el.isConnected){el.dataset.armed='';el.textContent='Remove';el.classList.remove('armed')}},3000);return}
      saveSettings({types:types().filter(t=>t.k!==el.dataset.k)});break}
    case'restore-starters':restoreStarters();return;
    case'export':exportBackup();return;
    /* sheet actions */
    case'add-pick':sheet.sel=toggle(sheet.sel,id);sheetOnly=true;break;
    case'add-rm':sheet.sel=sheet.sel.filter(x=>x!==id);sheetOnly=true;break;
    case'add-rm-new':sheet.news.splice(Number(el.dataset.i),1);sheetOnly=true;break;
    case'add-create':sheet.news.push(sheet.q.trim());sheet.q='';sheetOnly=true;break;
    case'add-confirm':addConfirm();return;
    case'entry-save':entrySave();return;
    case'entry-del':entryDel();return;
    case'entry-open':{const iid=sheet.itemId;openItem(iid);return}
    case'item-edit':sheet.mode='edit';sheet.draft=draftFrom(S.items[sheet.id]);sheetOnly=true;break;
    case'item-cancel':sheet.mode='view';sheet.draft=null;sheet.del=false;sheetOnly=true;break;
    case'item-save':itemSave();return;
    case'item-del':if(!sheet.del){sheet.del=true;renderSheet();return}write('items',sheet.id,null);closeSheet();toast('Deleted. Days it was planned on keep its name.');return;
    case'item-sched':{const date=sheet.schedDate||ui.cursor,it=S.items[sheet.id];if(!it)return;setDay(date,dayEntries(date).concat([{id:uid(),itemId:sheet.id,name:it.name,note:''}]));closeSheet();toast('Added to '+fmtShort(date));return}
    case'd-set':{const f=el.dataset.f;sheet.draft[f]=sheet.draft[f]===v?'':v;sheetOnly=true;break}
    case'd-type':sheet.draft.types=toggle(sheet.draft.types,v);sheetOnly=true;break;
    case'd-img-rm':sheet.draft.images.splice(Number(el.dataset.i),1);sheetOnly=true;break;
    case'import-confirm':importConfirm();return;
  }
  if(sheetOnly){renderSheet();return}
  render();
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='q'){ui.q=t.value;render();return}
  if(t.id==='a-q'){ui.a.q=t.value;render();return}
  if(t.id==='add-q'&&sheet){sheet.q=t.value;renderSheet();return}
  if(t.dataset&&t.dataset.f&&sheet&&sheet.draft&&t.tagName!=='SELECT'&&t.type!=='date')sheet.draft[t.dataset.f]=t.value;
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='qall'){ui.qAll=t.checked;render();return}
  if(t.id==='add-all'&&sheet){sheet.all=t.checked;renderSheet();return}
  if(t.dataset&&t.dataset.f==='schedDate'&&sheet){sheet.schedDate=t.value;return}
  if(t.dataset&&t.dataset.f&&sheet&&sheet.draft){
    const f=t.dataset.f;
    if(f==='ageFrom'||f==='ageTo')sheet.draft[f]=t.value===''?null:Number(t.value);
    else sheet.draft[f]=t.value;
    return;
  }
  if(t.id==='d-imgs'&&sheet){addImages(t.files);t.value='';return}
  if(t.id==='c-name'){saveSettings({child:Object.assign({},child(),{name:t.value.trim()||'Ilisha'})});return}
  if(t.id==='c-dob'){if(t.value){saveSettings({child:Object.assign({},child(),{dob:t.value}),dobConfirmed:true});toast('Date of birth saved')}return}
  if(t.dataset&&t.dataset.ty){const ts=types().map(x=>x.k===t.dataset.ty?Object.assign({},x,{n:t.value.trim()||x.n}):x);saveSettings({types:ts});return}
  if(t.id==='import-file'){
    const f=t.files&&t.files[0];t.value='';if(!f)return;
    f.text().then(txt=>{const d=JSON.parse(txt);if(!d||(!d.items&&!d.days))throw 0;openSheet({type:'import',data:d})}).catch(()=>toast("That file isn't an Activity Planner backup"));
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sheet){closeSheet();return}
  if(e.key==='Enter'&&sheet&&sheet.type==='add'&&e.target.id==='add-q'){e.preventDefault();const q=sheet.q.trim();if(!q)return;
    const exact=itemList().find(it=>it.name.toLowerCase()===q.toLowerCase());
    if(exact){if(!sheet.sel.includes(exact.id))sheet.sel.push(exact.id);sheet.q='';renderSheet()}
    else if(!sheet.news.some(n=>n.toLowerCase()===q.toLowerCase())){sheet.news.push(q);sheet.q='';renderSheet()}}
});
window.__ap={merge,snapshot,get S(){return S}};   /* handy for testing */
boot();
})();
