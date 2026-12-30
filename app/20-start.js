/* FreePub: Starts FreePub */
if(FPBAD('20-start').length)throw new Error('FreePub: some files are missing or old');
/* ---------- start ---------- */
let saved=null,savedTxt='';try{savedTxt=localStorage.getItem('formstudio.doc.v1')||'';saved=JSON.parse(savedTxt||'null')}catch(e){}
doc=blank();doc=saved&&saved.pages?migrate(saved):sample();docOpen=!!(saved&&saved.pages);
let BOOTED=null;LIB.db().then(d=>{SPDB=d}).catch(()=>{});
/* the library holds the newest copy: use it when the quick copy in localStorage is missing or older */
{const boot=doc;let last=null;try{last=JSON.parse(localStorage.getItem('formstudio.last')||'null')}catch(e){}
  const id=last?.id||(docOpen?doc.id:null);if(id)BOOTED=spBack().then(()=>smpHome).then(()=>LIB.get(id)).then(r=>{r=spGot(r);if(doc!==boot||hist.length)return;
    if(!r){if(docOpen&&doc.id===id)persist();return}
    if(docOpen&&doc.id===id)SEEN[id]=Math.max(r.updated,last?.t||0);if(r.data===savedTxt)return;if(docOpen&&doc.id===id&&last&&last.t>r.updated)return persist();
    doc=migrate(JSON.parse(r.data));SEEN[id]=r.updated;docOpen=true;cur=0;sel=[];spKnow(doc,r.data.length);renderAll();requestAnimationFrame(fit);if(!$('#home').hidden)showHome()}).catch(()=>{})}
applyTheme();applyBrand();document.body.classList.toggle('touch',!!SET.touch);
$('#ffont').addEventListener('change',async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;toast('Adding fonts…');const list=[];for(const f of fs)list.push([f.name,await f.arrayBuffer()]);const r=await importFontBuffers(list);toast(r.added.length?`Added: ${r.added.join(', ')}`:'Those files could not be used as fonts');if(r.bad.length&&r.added.length)toast(`Added ${r.added.join(', ')}. Could not use: ${r.bad.join(', ')}`)});
kv.get('brandpack').then(o=>{if(o){BRANDPACK=o;applyBrand();kitInit();if(!$('#home').hidden)showHome()}}).catch(()=>{});kv.get('brandimg').then(o=>{if(o)BRANDIMG=o}).catch(()=>{});
if(!IN_CLAUDE)fetch('branding.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>{if(o?.app==='form-studio-branding'){LOCKEDPACK=o;setTimeout(packTell,2500)}}).catch(()=>{});
$('#fpack').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{let o;if(/\.zip$/i.test(f.name)){const L=await unzipAll(await f.arrayBuffer()),q=L.find(x=>/(^|\/)branding\.json$/.test(x.name));if(!q)throw 0;o=JSON.parse(new TextDecoder().decode(q.data));KITFILES={};for(const x of L){const m=/(?:^|\/)(brandfonts\d*\/[\w.-]+)$/.exec(x.name);if(m)KITFILES[m[1]]=x.data}}else o=JSON.parse(await f.text());if(o.app!=='form-studio-branding')throw 0;LOCKEDPACK=o;openSettings('brand');toast('Now type the passphrase and press Unlock')}catch(err){toast("That isn't a FreePub branding file")}});
$('#fbrand').addEventListener('change',async e=>{const f=e.target.files[0],k=e.target.dataset.k;e.target.value='';if(!f)return;try{const r=await brandImageFrom(f);BRANDIMG[k]=r.src;await kv.set('brandimg',BRANDIMG).catch(()=>{});openSettings('brand')}catch(err){toast('That file could not be used')}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.key==='f'||e.key==='h')&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.isContentEditable&&!$('#dlg').open){e.preventDefault();ACT.find()}});
LIB.fontAll().then(rs=>Promise.all(rs.map(r=>registerUserFont(r.family,r.v,r.data)))).then(rs=>{if(rs.length)fontsChanged()}).catch(()=>{});
if(!IN_CLAUDE)fetch('config.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(async c=>{if(!c)return;CFG=c;applyBrand();
  for(const f of c.fonts||[])for(const[v,u]of Object.entries(f.files||{})){try{const r=await fetch(u);if(r.ok)await registerUserFont(f.family,v,await r.arrayBuffer())}catch(e){}}
  if(c.fonts?.length)fontsChanged();if(!$('#home').hidden)showHome()}).catch(()=>{});
setTab('Home');renderAll();requestAnimationFrame(fit);Promise.all([showHome(),BOOTED]).then(()=>{let k=null;try{k=sessionStorage.getItem('formstudio.resume');sessionStorage.removeItem('formstudio.resume')}catch(e){}if(k&&docOpen&&doc.id===k&&!$('#home').hidden)ACT.homeback()}).catch(()=>{}).then(()=>$('#boot')?.remove());setTimeout(()=>$('#boot')?.remove(),8000);
setTimeout(()=>loadScript('lib/hyph.min.js').then(()=>{if(docOpen)lateDraw()}).catch(()=>{}),1200);
document.fonts?.ready.then(lateDraw);
/* installed app: open .pub/.pdf files double-clicked in File Explorer */
if('launchQueue' in window)try{window.launchQueue.setConsumer(async lp=>{for(const h of lp.files||[]){try{const f=await h.getFile();await openAny(f);break}catch(e){console.warn(e)}}})}catch(e){}
/* FreePub shown inside another site could be used to trick people into clicks: cover it and offer the real page */
try{if(window.top!==window.self&&!IN_CLAUDE){const d=document.createElement('div');d.id='framed';d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#fff;color:#111;display:grid;place-content:center;gap:12px;text-align:center;font:18px Arial,sans-serif;padding:20px';const a=document.createElement('a');a.href=location.href;a.target='_top';a.textContent='Open FreePub';a.style.cssText='color:#005fcc;font-weight:700';d.append('FreePub works in its own page, not inside another one.',a);document.documentElement.append(d);document.body.inert=true}}catch(e){}
FPRUN['20-start']='1.627.0';
