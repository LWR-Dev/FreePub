/* FreePub: Two tabs, backups, no internet, new versions, many files at once */
/* ---------- safe work: two tabs, backups, no internet, new versions ---------- */
/* one publication, one tab: two tabs would save over each other */
const TABID=uid();let BC=null,gaveUp=null,twoBusy=false;try{BC=new BroadcastChannel('freepub')}catch(e){}
const inUse=()=>docOpen&&$('#home').hidden;
function tabSay(k,o={}){try{BC?.postMessage({k,tab:TABID,...o})}catch(e){}}
function claimDoc(){if(inUse())tabSay('open',{id:doc.id})}
if(BC)BC.onmessage=async({data:m})=>{if(!m||typeof m!=='object'||m.tab===TABID)return;
  if(m.k==='open'){if(inUse()&&doc.id===m.id)tabSay('here',{id:m.id,to:m.tab,busy:fillMode&&fillFile&&Object.keys(fillData).length>0})}
  else if(m.k==='here'){if(m.to===TABID&&inUse()&&doc.id===m.id&&!twoBusy)askTwo(!!m.busy)}
  else if(m.k==='take'){if(!inUse()||doc.id!==m.id)return;const n=doc.name;finishEdit();flushWork();persist();docOpen=false;try{await LASTSAVE}catch(e){}if($('#dlg').open)$('#dlg').close();tabSay('gave',{id:m.id});await showHome();
    dialog(`<h2>Moved to your other tab</h2><p>You are now working on <b>${esc(n)}</b> in another FreePub tab. Everything from here was saved first.</p><div class="acts"><button class="pri" data-act="close">OK</button></div>`)}
  else if(m.k==='gave'){if(gaveUp)gaveUp()}
  else if(m.k==='wiped'){if(m.w)WIPED();else if(docOpen)flushWork();setTimeout(()=>location.reload(),m.w?50:1500)}};
/* the tab that asks must not save: the other tab has the newest work */
function askTwo(busy){twoBusy=true;clearTimeout(saveT);saveT=0;dialog(`<h2>Already open in another tab</h2><p><b>${esc(doc.name)}</b> is open in another FreePub tab or window. ${busy?'A form is being filled in there, so finish there first, or work on a copy.':'Working in both would mix up your changes. Pick one.'}</p><div class="acts"><button data-act="close">Go back</button><button data-act="twocopy" title="Starts a separate copy here. The other tab is not touched">Work on a copy</button>${busy?'':'<button class="pri" data-act="twotake" title="Saves your work in the other tab, then carries on here">Carry on here</button>'}</div>`);
  const d=$('#dlg');d.addEventListener('close',()=>{const was=twoBusy;twoBusy=false;if(was)showHome()},{once:true})}
Object.assign(ACT,{
  async twotake(){twoBusy=false;$('#dlg').close();const id=doc.id,mine=FROMFILE===id;await new Promise(ok=>{const t=setTimeout(ok,4000);gaveUp=()=>{clearTimeout(t);ok()};tabSay('take',{id})});gaveUp=null;if(mine){if(docOpen&&doc.id===id)persist();return toast('Carry on here. The other tab has let go.')}
    let r=null;try{await spBack();r=spGot(await LIB.get(id))}catch(e){}if(!docOpen||doc.id!==id)return;if(r&&r.data!==JSON.stringify(doc)){clearTimeout(saveT);saveT=0;SEEN[id]=r.updated;openDoc(JSON.parse(r.data))}toast('Carry on here. The other tab has let go.')},
  twocopy(){twoBusy=false;$('#dlg').close();clearTimeout(saveT);saveT=0;const d=clone(doc);d.id=uid();d.name=(d.name||'Untitled')+' (copy)';openDoc(d);toast('This is a separate copy')}
});

/* backups: one zip file with everything FreePub keeps in this browser */
const BKLS=['formstudio.dict','formstudio.blocks'],lsJ=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch(e){return f}};
const U8=s=>new TextEncoder().encode(s),UN8=u=>new TextDecoder().decode(u);
async function zipPart(name,data){const d=typeof data==='string'?U8(data):data instanceof Uint8Array?data:new Uint8Array(data),o={name,data:d};
  try{const z=new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());if(z.length<d.length*.95)return{name,z,n:d.length,crc:crc32(d)}}catch(e){}return o}
function allVers(){return VDB().then(db=>new Promise((ok,no)=>{const q=db.transaction('v').objectStore('v').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>no(q.error)}))}
async function makeBackup(withFonts=true,say=()=>{}){finishEdit();flushWork();try{await LASTSAVE}catch(e){}
  await spBack();const docs=(await LIB.all()).map(spGot),tpls=await myTpls(),vers=await allVers().catch(()=>[]),fonts=withFonts?await LIB.fontAll().catch(()=>[]):[],set=clone(SET);delete set.lastbackup;if(set.gh)delete set.gh.token;
  const files=[],info={app:'freepub-backup',v:1,made:Date.now(),version:APP_VERSION,settings:set,dict:lsJ(BKLS[0],[]),blocks:lsJ(BKLS[1],[]),pics:BRANDIMG,docs:[],templates:[],versions:[],fonts:[],fills:{}};
  const total=docs.length+tpls.length+vers.length+fonts.length;let n=0;const add=async(name,data)=>{files.push(await zipPart(name,data));if(++n%5===0)say(n,total)};
  for(const[i,r]of docs.entries()){const f=`publications/${i+1}.json`;info.docs.push({f,id:r.id,name:r.name,updated:r.updated});await add(f,r.data);const a=lsJ('formstudio.fill.'+r.id,null);if(a)info.fills[r.id]=a}
  for(const[i,t]of tpls.entries()){const f=`templates/${i+1}.json`;info.templates.push({f,id:t.id,name:t.name,t:t.t});await add(f,t.data)}
  const have=new Set(docs.map(r=>r.id));for(const[i,v]of vers.entries()){if(!have.has(v.id))continue;const f=`earlier/${i+1}.json`;info.versions.push({f,id:v.id,name:v.name,t:v.t});await add(f,v.data)}
  for(const[i,x]of fonts.entries()){const f=`fonts/${i+1}.ttf`;info.fonts.push({f,family:x.family,v:x.v});await add(f,x.data)}
  files.unshift(await zipPart('backup.json',JSON.stringify(info)),await zipPart('README.txt','This is a FreePub backup.\r\nTo bring it back: open FreePub, then Settings, Backups, "Bring back a backup".\r\n'));
  const zip=makeZip(files);
  /* read it back before trusting it */
  const chk=await unzipAll(await zip.arrayBuffer());if(chk.length!==files.length||JSON.parse(UN8(chk[0].data)).docs.length!==docs.length||chk.some((x,i)=>x.data.length!==(files[i].n??files[i].data.length)))throw new Error('backup check failed');
  return{zip,info}}
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const okId=s=>typeof s==='string'&&/^[\w.-]{1,80}$/.test(s)?s:uid();
function okDoc(txt){try{const d=JSON.parse(txt);if(!d||!Array.isArray(d.pages)||!d.pages.length||!d.pages.every(p=>p&&Array.isArray(p.items))||!(d.w>0)||!(d.h>0))return null;return migrate(d)}catch(e){return null}}
let BKIN=null;
async function askRestore(all){const m=new Map(all.map(x=>[x.name,x.data]));let o=null;try{o=JSON.parse(UN8(m.get('backup.json')))}catch(e){}
  if(o?.app!=='freepub-backup'||!Array.isArray(o.docs))return dialog(`<h2>That backup can't be read</h2><p>The file may be damaged or only partly copied. Try another copy of it.</p><div class="acts"><button class="pri" data-act="close">OK</button></div>`);
  if(+o.v>1)return dialog(`<h2>This backup is from a newer FreePub</h2><p>Reload this page to get the newest version, then try again.</p><div class="acts"><button class="pri" data-act="close">OK</button></div>`);
  if(docOpen)flushWork();try{await LASTSAVE}catch(e){}
  const mine=new Map((await LIB.all().catch(()=>[])).map(r=>[r.id,r])),docs=[],bad=[];let same=0,clash=0;
  for(const r of o.docs){const d=m.has(r.f)?okDoc(UN8(m.get(r.f))):null;if(!d){bad.push(String(r.name||'Untitled'));continue}const id=d.id=okId(r.id),h=mine.get(id);let s='new';
    if(h){s='clash';try{if(docKey(migrate(JSON.parse(h.data)))===docKey(d))s='same'}catch(e){}}if(s==='same')same++;if(s==='clash')clash++;docs.push({id,name:String(r.name||d.name||'Untitled'),updated:+r.updated||Date.now(),d,s})}
  BKIN={o,m,docs,bad};const fresh=docs.length-same-clash;
  dialog(`<h2>Bring back a backup</h2><p>Made ${esc(new Date(+o.made||0).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}))}. It holds ${plural(docs.length,'publication')}${Array.isArray(o.templates)&&o.templates.length?`, ${plural(o.templates.length,'template')}`:''}${Array.isArray(o.fonts)&&o.fonts.length?`, ${plural(o.fonts.length,'font file')}`:''}.</p>
    <p>${fresh?`<b>${fresh}</b> ${fresh===1?'is':'are'} not on this computer and will be added. `:''}${same?`${same} ${same===1?'is':'are'} here already. `:''}Nothing on this computer is deleted.</p>
    ${clash?`<fieldset style="border:1px solid var(--ln);border-radius:8px;padding:8px 12px"><legend>${clash===1?'1 publication here is':clash+' publications here are'} different from the backup</legend>${[['both','Keep both. The backup one is added as a copy'],['mine','Keep the one on this computer'],['back','Use the one from the backup. The one here goes to Earlier versions']].map(([k,l],i)=>`<label class="ck" style="display:flex;gap:6px;align-items:center;padding:4px 0"><input type="radio" name="bkmode" value="${k}"${i?'':' checked'}> ${l}</label>`).join('')}</fieldset>`:''}
    ${bad.length?`<p class="tip">Could not read: ${esc(bad.slice(0,5).join(', '))}</p>`:''}<div class="acts"><button data-act="close">Cancel</button><button class="pri" data-act="restorego">Bring it back</button></div>`,true)}
async function doRestore(mode){const{o,m,docs}=BKIN,R={add:0,fail:0},map={};BKIN=null;const swap=[];
  const tryIt=async f=>{try{await f();return true}catch(e){R.fail++;return false}};
  for(const r of docs){if(r.s==='same'){map[r.id]=r.id;continue}if(r.s==='clash'&&mode==='mine')continue;
    await tryIt(async()=>{let{id,name,d,updated}=r;
      if(r.s==='clash'&&mode==='both'){id=okId(r.id+'-b'+Math.round(updated));if(await LIB.get(id))return;name+=' (from backup)';d.id=id;d.name=name}
      else if(r.s==='clash'){const h=await LIB.get(id);if(h)await verPut(id,h.name,h.data);updated=Date.now();swap.push(id)}
      const rec={id,name,updated,data:JSON.stringify(d)};await LIB.put(rec);map[r.id]=id;R.add++;if(swap.includes(id)&&docOpen&&doc.id===id)SEEN[id]=updated})}
  const hv=new Set((await allVers().catch(()=>[])).map(v=>v.k));
  for(const v of Array.isArray(o.versions)?o.versions:[]){if(map[v.id]!==v.id||!m.has(v.f)||!(+v.t>0))continue;const k=v.id+':'+String(Math.round(+v.t)).padStart(15,'0');if(hv.has(k))continue;const d=okDoc(UN8(m.get(v.f)));if(!d)continue;d.id=v.id;
    await tryIt(async()=>{const db=await VDB();await new Promise((ok,no)=>{const tx=db.transaction('v','readwrite');tx.objectStore('v').put({k,id:v.id,t:Math.round(+v.t),name:String(v.name||''),data:JSON.stringify(d)});tx.oncomplete=ok;tx.onerror=tx.onabort=()=>no(tx.error)})})}
  const tp=await myTpls();for(const t of Array.isArray(o.templates)?o.templates:[]){const d=m.has(t.f)?okDoc(UN8(m.get(t.f))):null;if(!d){R.fail++;continue}delete d.id;const id=okId(t.id),h=tp.find(x=>x.id===id),data=JSON.stringify(d);let name=String(t.name||'My template');
    if(h){if(mode==='mine')continue;let sm=false;try{const a=migrate(JSON.parse(h.data));delete a.id;sm=JSON.stringify(a)===data}catch(e){}if(sm)continue;name+=' (from backup)';if(tp.some(x=>x.name===name))continue}
    await tryIt(()=>tplDo('put',{id:h?uid():id,name,t:+t.t||Date.now(),data}))}
  const fl=(Array.isArray(o.fonts)?o.fonts:[]).filter(x=>m.has(x.f)&&!(FONTS[x.family]?.user&&FONTS[x.family].v.includes(x.v)));if(fl.length)await tryIt(async()=>{const r=await importFontBuffers(fl.map(x=>{const u=m.get(x.f);return[x.family,u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength)]}));R.fail+=r.bad.length});
  /* settings: what this computer already has wins, the backup fills the gaps */
  const s=o.settings&&typeof o.settings==='object'?o.settings:{},inf=s.info;delete s.info;delete s.lastbackup;delete s['__proto__'];cleanTree(s,'');okSet(s);if(s.gh)delete s.gh.token;
  for(const[k,v]of Object.entries(s))if(!(k in SET))SET[k]=v;if(inf&&typeof inf==='object'&&!SET.info)SET.info=Object.fromEntries(Object.entries(inf).filter(([,v])=>typeof v==='string'));saveSet();
  try{const a=userDict(),w=(Array.isArray(o.dict)?o.dict:[]).filter(x=>typeof x==='string');localStorage.setItem(BKLS[0],JSON.stringify([...new Set([...a,...w])]));w.forEach(x=>SPELL?.add(x));LSC.clear()}catch(e){}
  try{const a=myBlocks(),hn=new Set(a.map(b=>b.name+JSON.stringify(b.items)));for(const b of Array.isArray(o.blocks)?o.blocks:[]){if(!b||!Array.isArray(b.items))continue;const c={name:String(b.name||'My block'),items:cleanTree(b.items,'items')};if(!hn.has(c.name+JSON.stringify(c.items)))a.push(c)}localStorage.setItem(BKLS[1],JSON.stringify(a))}catch(e){R.fail++}
  for(const k of ['logo','letterhead'])if(okImg(String(o.pics?.[k]||''))&&!BRANDIMG[k])BRANDIMG[k]=o.pics[k];kv.set('brandimg',BRANDIMG).catch(()=>{});
  for(const[id,a]of Object.entries(o.fills||{})){const to=map[id];if(to===id&&a?.d&&typeof a.d==='object'&&!localStorage.getItem('formstudio.fill.'+id))try{localStorage.setItem('formstudio.fill.'+id,JSON.stringify({t:+a.t||Date.now(),d:a.d}))}catch(e){}}
  applyTheme();applyBrand();
  if(docOpen&&swap.includes(doc.id)){const r=await LIB.get(doc.id);clearTimeout(saveT);saveT=0;openDoc(JSON.parse(r.data))}
  return R}
Object.assign(ACT,{
  async backup(){if(!docOpen&&!(await LIB.tx('readonly',s=>s.getAllKeys()).catch(()=>[])).length&&!(await myTpls()).length)return toast('Nothing to back up yet');const nf=Object.values(FONTS).filter(F=>F.user&&!F.kit).length;
    dialog(`<h2>Back up everything</h2><p>Makes one file with all your publications, templates, earlier versions and settings from this computer. Put it somewhere safe, like your network drive.</p>${nf?`<label class="ck" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="bk-fonts" checked> Include the ${plural(nf,'font')} I added</label>`:''}<p class="tip">The file can hold answers people typed into forms, so keep it private. Your GitHub sign-in and unlocked college branding are left out.</p><div class="acts"><button data-act="close">Cancel</button><button class="pri" data-act="backupgo">Make the backup file</button></div>`)},
  async backupgo(){const wf=$('#bk-fonts')?$('#bk-fonts').checked:true;$('#dlg').close();toast('Making your backup…');
    try{const{zip,info}=await makeBackup(wf,(a,b)=>toast(`Making your backup… ${a} of ${b}`)),t=new Date(),nm=`FreePub backup ${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}.zip`;
      if(await offer(nm,zip,'zip')){SET.lastbackup=Date.now();saveSet();if(!$('#home').hidden)showHome();toast(`Backup made: ${plural(info.docs.length,'publication')}. Look for “${nm}” in your Downloads`)}}
    catch(e){console.error(e);dialog(`<h2>The backup could not be made</h2><p>Nothing was lost. Close other tabs and try again. If it keeps failing, use Save on your most important publications.</p><div class="acts"><button class="pri" data-act="close">OK</button></div>`)}},
  restorepick(){$('#fback').click()},
  async restorego(){if(!BKIN)return;const mode=document.querySelector('#dlg [name=bkmode]:checked')?.value||'both';$('#dlg').close();toast('Bringing your work back…');
    try{const r=await doRestore(mode);await showHome();dialog(`<h2>${r.fail?'Most of your work is back':'Your work is back'}</h2><p>${r.add?`${plural(r.add,'publication')} added. Find ${r.add===1?'it':'them'} under Recent.`:'Your publications were already here.'}${r.fail?` ${plural(r.fail,'thing')} could not be brought back. This computer may be out of room.`:''}</p>${BRANDPACK?'':'<p class="tip">If your college has locked branding, type the passphrase again in Settings, College brand.</p>'}<div class="acts"><button class="pri" data-act="close">OK</button></div>`)}
    catch(e){console.error(e);dialog(`<h2>Something went wrong</h2><p>What was on this computer is still here. Try the backup again.</p><div class="acts"><button class="pri" data-act="close">OK</button></div>`)}}
});
/* shared computers: nothing of a person stays behind */
const fillKeys=()=>{const o=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('formstudio.fill.'))o.push(k)}return o};
const clearSt=(open,st)=>open().then(db=>new Promise((ok,no)=>{const tx=db.transaction(st,'readwrite');tx.objectStore(st).clear();tx.oncomplete=()=>ok(true);tx.onerror=tx.onabort=()=>no(tx.error)}));
/* once a visit: old answers and earlier versions of publications that are gone */
async function sweepOld(){let ids;try{ids=new Set(await LIB.tx('readonly',s=>s.getAllKeys()))}catch(e){return}if(docOpen)ids.add(doc.id);const day=864e5,now=Date.now();
  for(const k of fillKeys()){const a=lsJ(k,null),t=+a?.t||0;if(SET.noans||now-t>30*day||!ids.has(k.slice(16))&&now-t>day)try{localStorage.removeItem(k)}catch(e){}}
  try{const db=await VDB(),tx=db.transaction('v','readwrite'),st=tx.objectStore('v'),q=st.getAllKeys();q.onsuccess=()=>{for(const k of q.result){const i=String(k).lastIndexOf(':');if(!ids.has(k.slice(0,i))&&now-+k.slice(i+1)>day)st.delete(k)}};await new Promise(ok=>{tx.oncomplete=tx.onerror=tx.onabort=ok})}catch(e){}}
setTimeout(()=>sweepOld().then(smpSweep),9000);
const WIPED=()=>{docOpen=false;clearTimeout(saveT);saveT=0;clearTimeout(fillSaveT);fillSaveT=0;fillData={};SPWT.clear()};
Object.assign(ACT,{
  async wipe(){const n=(await LIB.tx('readonly',s=>s.getAllKeys()).catch(()=>[])).length,t=(await myTpls()).length;
    dialog(`<h2>Remove my work from this computer</h2><p>Use this when you are done on a computer other people use. It cannot be undone.</p>
    <label class="ck" style="display:flex;gap:6px;align-items:flex-start;padding:4px 0"><input type="checkbox" id="wp-w" checked> <span>My work: ${plural(n,'publication')}, ${plural(t,'template')}, earlier versions, building blocks and typed answers</span></label>
    <label class="ck" style="display:flex;gap:6px;align-items:flex-start;padding:4px 0"><input type="checkbox" id="wp-s"> <span>My settings: business information, added fonts, unlocked college branding, GitHub key and my spelling words</span></label>
    <p class="tip">Files you saved or downloaded are not touched. Look in the Downloads folder too.</p><div class="acts"><button data-act="close">Cancel</button><button data-act="backup">Back up first</button><button class="pri" data-act="wipego">Remove</button></div>`)},
  async wipego(){const w=$('#wp-w').checked,s=$('#wp-s').checked;if(!w&&!s)return toast('Tick what to remove');$('#dlg').close();finishEdit();
    if(w)WIPED();else flushWork();try{await LASTSAVE}catch(e){}tabSay('wiped',{w});await new Promise(r=>setTimeout(r,500));let bad=0;const go=async f=>{try{await f()}catch(e){bad++;console.warn(e)}};
    if(w){await go(()=>LIB.tx('readwrite',s=>s.clear()));await go(()=>clearSt(VDB,'v'));await go(smpClear);await go(()=>clearSt(TDB,'t'));for(const k of [...fillKeys(),...spKeys(),...spKeys(SPN),'formstudio.sv','formstudio.doc.v1','formstudio.last','formstudio.blocks'])localStorage.removeItem(k);try{sessionStorage.removeItem('formstudio.resume')}catch(e){}hist.length=fut.length=0}
    if(s){await go(()=>LIB.tx('readwrite',s=>s.clear(),'fonts'));await go(()=>LIB.tx('readwrite',s=>s.clear(),'kv'));for(const k of ['formstudio.settings','formstudio.dict'])localStorage.removeItem(k)}
    dialog(`<h2>${bad?'Not everything could be removed':'Removed from this computer'}</h2><p>${bad?'Close other FreePub tabs and try again.':w&&s?'Your work and settings are gone from this browser.':w?'Your work is gone from this browser.':'Your settings are gone from this browser.'}</p><div class="acts"><button class="pri" data-act="close">OK</button></div>`);
    $('#dlg').addEventListener('close',()=>location.reload(),{once:true})}
});
$('#fback').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;toast('Reading the backup…');let a=null;try{a=await unzipAll(await f.arrayBuffer())}catch(x){}if(a&&!a.some(x=>x.name==='backup.json'))return dialog(`<h2>That isn't a FreePub backup</h2><p>Pick the file called “FreePub backup” and a date.</p><div class="acts"><button class="pri" data-act="close">OK</button></div>`);askRestore(a||[])});

/* no internet: keep the whole program on this computer after the first visit */
const ONSITE=!IN_CLAUDE&&/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator&&'caches' in window;
const SITEKEEP='freepub-site-v1';let offState=ONSITE?'wait':'no';
const siteFiles=()=>{const small=innerWidth<=700||navigator.connection?.saveData,L=['./',...[...document.querySelectorAll('script[src^="app/"],link[href^="app/"]')].map(e=>e.getAttribute('src')||e.getAttribute('href')),'manifest.webmanifest','icons/icon.svg','icons/favicon-32.png',...['pdf-lib.min.js','fontkit.umd.min.js','polygon-clipping.umd.min.js','qrcode.js','JsBarcode.all.min.js','icons.json','hyph.min.js','bidi.min.js','nspell.min.js','dict/en-GB.aff','dict/en-GB.dic','thesaurus.json','xlsx.mini.min.js','xlsx.full.min.js','pdfjs.min.js','pdfjs.worker.min.js','EMFJS.bundle.min.js','WMFJS.bundle.min.js','pubreader.js?v='+PUBV,'pubreader.wasm?v='+PUBV].map(f=>'lib/'+f)];
  for(const[k,o]of Object.entries(FONTS))if(!o.user&&(!small||/^(Arimo|Carlito|Tinos)$/.test(k)))for(const v of o.v)L.push(`fonts/${o.f}-${v}.ttf`);return L};
async function keepSite(){if(!ONSITE)return;try{await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});const c=await caches.open(SITEKEEP),fresh=localStorage.getItem('formstudio.kept')!==APP_VERSION,L=siteFiles(),want=new Set(L.map(f=>new URL(f,location.href).href)),extra=f=>/^(icons\/|manifest\.)/.test(f);let bad=0;
    for(const f of L){const u=new URL(f,location.href).href;if((!fresh||/^fonts\//.test(f))&&await c.match(u))continue;try{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw 0;await c.put(u,r)}catch(e){if(!extra(f)||!navigator.onLine)bad++;if(!navigator.onLine)break}}
    for(const f of ['branding.json','config.json'])if(fresh)try{const r=await fetch(f,{cache:'no-cache'});if(r.ok)await c.put(new URL(f,location.href).href,r)}catch(e){}
    if(bad){offState='part';return}
    for(const q of await c.keys())if(/\/(lib|app)\//.test(q.url)&&!want.has(q.url))await c.delete(q);
    localStorage.setItem('formstudio.kept',APP_VERSION);offState='yes'}catch(e){offState='part'}}
addEventListener('offline',()=>toast(offState==='yes'?'No internet. Keep working, everything still saves here':'No internet. Your work still saves on this computer'));

/* tell people who leave FreePub open that there is a newer version */
const newerVer=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0);return false};
let verT=0;
async function verCheck(){if(!ONSITE||!navigator.onLine||Date.now()-verT<10*60000)return;verT=Date.now();
  try{const h=await fetch('./',{method:'HEAD',cache:'no-store'}),tag=h.headers.get('etag')||h.headers.get('last-modified')||'';if(!h.ok)return;let k=lsJ('formstudio.sitever',null);
    if(!tag||k?.tag!==tag){const t=await(await fetch('./',{cache:'no-store'})).text(),v=t.slice(0,6000).match(/name="freepub-version" content="([\d.]+)"/)?.[1];if(!v)return;k={tag,v};localStorage.setItem('formstudio.sitever',JSON.stringify(k))}
    if(newerVer(k.v,APP_VERSION))showNew(k.v)}catch(e){}}
function showNew(v){const b=$('#newver');if(!b.hidden)return;b.innerHTML=`<span>FreePub ${esc(v)} is ready.</span><button data-act="updnow">Update now</button><button data-act="updlater" aria-label="Not now" title="Not now">✕</button>`;b.hidden=false}
Object.assign(ACT,{
  async updnow(){if(fillMode&&fillFile)return toast('Save the form you are filling in first, then update');finishEdit();flushWork();try{await LASTSAVE}catch(e){}if(inUse())try{sessionStorage.setItem('formstudio.resume',doc.id)}catch(e){}location.reload()},
  updlater(){$('#newver').hidden=true}
});
if(ONSITE){setTimeout(keepSite,6000);setTimeout(verCheck,12000);setInterval(verCheck,30*60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)verCheck()})}

/* ---------- convert many old Publisher files in one go ---------- */
let CM=null;
Object.assign(ACT,{
  convmany(){CM=null;dialog(`<h2>Convert many files</h2><p>Pick many Publisher, Word, PowerPoint or PDF files, or a whole folder. From a folder, PDFs are left alone. FreePub turns each one into a PDF that opens again here for editing, and gives you them all in one zip.</p>
    <div class="btns"><button data-act="convpick">Choose files…</button><button data-act="convdir">Choose a folder…</button></div><p id="cm-n" role="status"><b>No files chosen yet.</b></p>
    <label class="ck" style="display:flex;gap:6px;align-items:center;padding:3px 0"><input type="checkbox" id="cm-f" checked> Make forms fillable (empty boxes, lines and small squares)</label><label class="ck" style="display:flex;gap:6px;align-items:center;padding:3px 0"><input type="checkbox" id="cm-r" checked> Also put them on my start page</label>
    <p class="tip">Your files are not changed. Look through each PDF before you use it.</p><div class="acts"><button data-act="close">Cancel</button><button class="pri" id="cm-go" data-act="convgo" disabled>Convert</button></div>`)},
  convpick(){$('#fmany').click()},convdir(){$('#fmanyd').click()},
  convstop(){if(CM)CM.stop=true;const b=document.querySelector('#dlg [data-act=convstop]');if(b){b.disabled=true;b.textContent='Stopping…'}},
  async convgo(){const files=CM?.files;if(!files?.length)return;const fill=$('#cm-f').checked,keep=$('#cm-r').checked,job=CM={files,stop:false,rows:[]};
    if(docOpen){finishEdit();flushWork()}
    dialog(`<h2>Converting</h2><p id="cm-t" role="status">Getting ready…</p><progress id="cm-p" max="${files.length}" value="0" style="width:100%"></progress><p class="tip">Keep this tab open.</p><div class="acts"><button data-act="convstop">Stop</button></div>`);
    let out=[],size=0,part=1;const used=new Set(),made=[];const hold=e=>e.preventDefault();$('#dlg').addEventListener('cancel',hold);
    const send=async last=>{if(!out.length)return;if(last)out.push({name:'List of files.csv',data:U8('\ufeff'+[['File','Result','Pages','Answer boxes','Look at'],...job.rows.map(r=>[r.path,r.ok?'Converted':'Not converted',r.pages||'',r.fields||'',r.look.join('; ')])].map(r=>r.map(csvCell).join(',')).join('\r\n'))});await offer(`Converted publications${part>1||!last?' '+part:''}.zip`,makeZip(out),'zip');part++;out=[];size=0};
    try{for(const[i,f]of files.entries()){if(job.stop)break;const path=f.webkitRelativePath||f.name,row={path,ok:false,look:[]};job.rows.push(row);$('#cm-t').textContent=`${i+1} of ${files.length}: ${f.name}`;$('#cm-p').value=i;await new Promise(r=>setTimeout(r));
      try{const pb=/\.pub$/i.test(f.name),{doc:d,skipped}=pb?await pubLoad(await f.arrayBuffer(),f.name.replace(/\.pub$/i,'')):{doc:{...await readAnyDoc(f),id:uid()}},formy=!/\.pdf$/i.test(f.name)&&pubFormy(d);openDoc(d,{fresh:true});row.id=doc.id;
        if(fill&&formy)ACT.autofieldsgo0({all:true,sq:true,opt:true,ln:true});
        await new Promise(r=>setTimeout(r));const b=await buildPDF({embed:true});if(!b)throw new Error('pdf');
        let nm=path.replace(/\.(pub|docx|docm|dotx|doc|dot|rtf|odt|ott|pptx|ppsx|potx|pptm|ppt|pps|odp|odg|pdf)$/i,'').replace(/[\\:*?"<>|]+/g,'-').split('/').filter(s=>s&&s!=='..'&&s!=='.').join('/'),n=nm,k=2;while(used.has(n.toLowerCase()))n=nm+' ('+k++ +')';used.add(n.toLowerCase());
        out.push({name:n+'.pdf',data:b});size+=b.length;row.ok=true;row.pages=doc.pages.length;row.fields=doc.pages.reduce((a,p)=>a+p.items.filter(x=>x.type==='field').length,0);
        const miss=[...new Set(doc.pages.flatMap(p=>p.items).map(x=>x.font).filter(x=>x&&!FONTS[x]))];if(miss.length)row.look.push('Look-alike fonts used for '+miss.join(', '));if(skipped)row.look.push(plural(skipped,'picture')+' could not be read');
        const o=doc.pages.flatMap(p=>p.items).filter(x=>x.type==='text'&&!x.link&&textOver(x)).length;if(o)row.look.push(plural(o,'text box').replace('boxs','boxes')+' with words that do not fit');
        clearTimeout(saveT);saveT=0;if(keep){persist();await LASTSAVE;made.push(doc.id)}else{docOpen=false;try{await LASTSAVE}catch(e){}await LIB.del(doc.id).catch(()=>{});await verDel(doc.id)}
        if(size>250e6)await send(false)
      }catch(e){console.warn('convert',f.name,e);row.look.push(/unsupported/.test(e?.message)?'Not a Publisher file FreePub can read':'Something in this file could not be read');if(row.id&&!row.ok){clearTimeout(saveT);saveT=0;docOpen=false;await LIB.del(row.id).catch(()=>{});await verDel(row.id)}}}
    await send(true)}finally{$('#dlg').removeEventListener('cancel',hold)}
    docOpen=false;try{localStorage.removeItem('formstudio.doc.v1');localStorage.removeItem('formstudio.last')}catch(e){}
    const R=job.rows,ok=R.filter(r=>r.ok).length,bad=R.length-ok;CM=null;$('#dlg').close();await showHome();
    dialog(`<h2>${job.stop?'Stopped':'Done'}</h2><p><b>${ok}</b> of ${plural(files.length,'file')} converted${bad?`, ${bad} could not be`:''}. ${ok?'Look for the zip in your Downloads. It has a list of files to check.':''}</p><div class="flist">${R.map(r=>`<div class="fr"><span style="font-size:14px">${r.ok?'✓':'✕'} ${esc(r.path)}</span><small>${r.ok?plural(r.pages,'page')+(r.fields?', '+r.fields+' answer box'+(r.fields>1?'es':''):''):''}${r.look.length?(r.ok?'. ':'')+esc(r.look.join('. ')):''}</small>${r.ok&&keep?`<button data-act="convopen:${esc(r.id)}">Open</button>`:''}</div>`).join('')}</div><div class="acts"><button class="pri" data-act="close">OK</button></div>`,true)},
  convopen(id){$('#dlg').close();ACT.openrec(id)}
});
/* a cell that starts like a sum could run in Excel: keep it as words */
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return/[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function textOver(it){try{return!!fitLayout({...it,text:sub(it.text,0,doc.pages.length)},screenMeasure(it),[]).L.over}catch(e){return false}}
for(const id of ['#fmany','#fmanyd'])$(id).addEventListener('change',e=>{const L=[...e.target.files],fs=L.filter(f=>(id==='#fmany'?/\.(pub|docx|docm|dotx|doc|dot|rtf|odt|ott|pptx|ppsx|potx|pptm|ppt|pps|odp|odg|pdf)$/i:/\.(pub|docx|docm|dotx|doc|dot|rtf|odt|ott|pptx|ppsx|potx|pptm|ppt|pps|odp|odg)$/i).test(f.name)&&!/^[.~]/.test(f.name)).sort((a,b)=>(a.webkitRelativePath||a.name).localeCompare(b.webkitRelativePath||b.name));e.target.value='';if(!$('#cm-n'))return;CM={files:fs};$('#cm-n').innerHTML=fs.length?`<b>${plural(fs.length,'file')} ready.</b>`:'<b>No files FreePub can convert there.</b>';$('#cm-go').disabled=!fs.length});
FPRUN['18-safe-work']='1.627.0';
