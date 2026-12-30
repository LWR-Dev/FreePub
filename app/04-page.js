/* FreePub: Drawing the page, undo, snapping, mouse, typing */
/* ---------- render ---------- */
const BL=()=>doc.bl?.sp>0?doc.bl:{sp:12,off:0};
function baseSVG(){const m=MGN(),G=BL().sp,o=m.t+(+BL().off||0);let d='';for(let y=o-Math.floor((o-m.t)/G)*G;y<=doc.h-m.b+.01;y+=G)d+=`M${m.l} ${y.toFixed(2)}H${doc.w-m.r}`;return`<svg class="blg" width="${doc.w}" height="${doc.h}"><path d="${d}" stroke="#e8a33d" stroke-width="calc(var(--u)*1px)" stroke-dasharray="2 2" fill="none" opacity=".75"/></svg>`}
/* redrawing the page while someone fills in must not wipe the red marks on wrong answers */
function renderPage(){const bad=fillMode?[...pg.querySelectorAll('.fl .fbad')].map(e=>[e.dataset.f,e.value,e.title]):[],a0=fillMode&&document.activeElement?.classList?.contains('fi')&&pg.contains(document.activeElement)?document.activeElement:null,L0=a0?[...pg.querySelectorAll('.fl .fi')]:[],at=L0.indexOf(a0),pid=PGID;let so=null;if(a0)try{so=[a0.selectionStart,a0.selectionEnd]}catch(e){}drawPage();if(a0&&pid===P().id){const e=pg.querySelectorAll('.fl .fi')[at];if(e&&e.dataset.f===a0.dataset.f&&e!==document.activeElement){e.focus({preventScroll:true});if(so&&so[0]!=null)try{e.setSelectionRange(...so)}catch(x){}}}let n=0;for(const[f,v,t]of bad)if(v)for(const e of pg.querySelectorAll('.fl .fi'))if(e.dataset.f===f&&e.value===v&&!e.classList.contains('fbad')){e.classList.add('fbad');e.title=t;n++}if(n)fillSync()}
let PGID='';/* the page now on screen */
function drawPage(){PGID=P().id;
  try{ioPlace()}catch(e){console.warn('in line',e)}
  const s=S(),m=MGN();
  pw.style.width=doc.w*s+'px';pw.style.height=doc.h*s+'px';
  pg.style.width=doc.w+'px';pg.style.height=doc.h+'px';pg.style.transform=`scale(${s})`;pg.style.setProperty('--u',1/s);
  pg.className='page'+(tool?' tool':'')+(painter?' paint':'')+(view.bounds&&!fillMode?' bounds':'')+(view.guides&&!fillMode?'':' noguides')+(editMaster?' mstedit':'')+(fillMode?' filling':'')+(view.gridv&&!fillMode?' gridv':'')+(view.tlines&&!fillMode?' tlines':'');pg.style.setProperty('--gs',GRID+'px');
  $('#mbadge').hidden=!editMaster;if(editMaster){const n=doc.pages.filter(pg=>!pg.noMaster&&masterOf(pg)===P()).length;$('#mbname').textContent=`Editing ${mName(editM)}: shows behind ${n===doc.pages.length?'every page':n===1?'1 page':n+' pages'}`}$('#fillbar').hidden=!fillMode;document.body.classList.toggle('filling',fillMode);
  const bgI=!editMaster&&P().bg!=null&&doc.bgimgs?.[P().bg];
  pg.innerHTML=(editMaster?'':pbgHTML(P()))+(bgI?`<img class="pbg" src="${bgI}" alt="">`:'')+(editMaster?'':borderSVG(pageBorder(P()),doc.w,doc.h))+`${view.base?baseSVG():''}<div class="mg" style="left:${m.l}px;top:${m.t}px;right:${m.r}px;bottom:${m.b}px"></div><div class="mst">${!editMaster&&!P().noMaster?masterOf(P()).items.map(it=>itemHTML(it)).join(''):''}</div>${editMaster?'':spanHTML(cur,P())}<div class="items">${P().items.map(it=>itemHTML(it)).join('')}</div><div class="gl">${doc.guides.v.map((x,i)=>`<div class="g v" data-a="v" data-i="${i}" style="left:${x}px"></div>`).join('')}${doc.guides.h.map((y,i)=>`<div class="g h" data-a="h" data-i="${i}" style="top:${y}px"></div>`).join('')}</div><div class="ov"></div>`;
  /* Chrome says goodbye to a box that is redrawn while someone types in it; Firefox and Safari do not */
  if(editing&&!editing.tx.isConnected)finishEdit();
  if(wrapEdit&&!fillMode)pg.insertAdjacentHTML('beforeend',wrapEditSVG());
  if(view.tabn&&!fillMode&&!editMaster)pg.insertAdjacentHTML('beforeend',`<div class="tabn" aria-hidden="true">${tabList(P()).map((it,i)=>`<b style="left:${it.x-6}px;top:${it.y-6}px">${i+1}</b>`).join('')}</div>`);
  if(fillMode){pg.insertAdjacentHTML('beforeend',fillLayer());const ro=new Set([...(P().noMaster?[]:masterOf(P()).items),...P().items].filter(i=>i.type==='field'&&i.ro).map(i=>i.name));if(ro.size)pg.querySelectorAll('.fl .fi').forEach(e=>{if(ro.has(e.dataset.f)){e.disabled=true;e.title='Read only'}});try{fillShow()}catch(e){}}
  try{fillList()}catch(e){console.warn('question list',e)}
  pw.querySelector('.face')?.remove();pw.style.margin='';pg.classList.remove('spL','spR');
  const F=mate();
  if(F){const fp=F.pg,W=doc.w*s;pg.classList.add(F.left?'spL':'spR');pw.style.margin=F.left?`auto 0 auto ${W}px`:`auto ${W}px auto 0`;
    pw.insertAdjacentHTML('afterbegin',`<button class="face" ${F.m?`data-act="editm:${F.j}" title="${esc(mName(F.j))}. Click to work on it." aria-label="Go to ${esc(mName(F.j))}"`:`data-pg="${F.j}" title="Page ${F.j+1}. Click to work on it." aria-label="Go to page ${F.j+1}"`} style="left:${F.left?-W:W}px;width:${W}px;height:${doc.h*s}px"><div class="tp" style="width:${doc.w}px;height:${doc.h}px;transform:scale(${s})">${F.m?'':thPage(fp)}${pageInner(fp,F.j)}${pgsLines(F.m?cur:F.j)}</div></button>`);ensureFonts(fp.items)}
  ensureFonts([...P().items,...allM().flatMap(m=>m.items)]);renderSel();
}
/* margins and guides of the page beside the one being worked on */
function pgsLines(i){if(!view.guides||fillMode)return'';const m=MGN(i),L=(a,v)=>`<div class="g ${a} pgsg" style="${a==='v'?'left':'top'}:${+v}px"></div>`;return`<div style="--u:${1/S()}"><div class="mg" style="left:${m.l}px;top:${m.t}px;right:${m.r}px;bottom:${m.b}px"></div>${doc.guides.v.map(v=>L('v',v)).join('')}${doc.guides.h.map(v=>L('h',v)).join('')}</div>`}
function markOverflow(){if(!editing)return;const t=editing.tx,el=t.closest('.it');if(el&&editing.r==null)el.classList.toggle('over',t.scrollHeight>el.clientHeight+1||!!t.dataset.cols&&t.scrollWidth>el.clientWidth+1)}
function ensureFonts(items){try{kitNeed(items)}catch(e){}if(!document.fonts)return;for(const it of items)if('font' in it){const f=cssFont(it);try{if(!document.fonts.check(f))document.fonts.load(f)}catch(e){}}}
let fontT;document.fonts?.addEventListener('loadingdone',()=>{clearTimeout(fontT);fontT=setTimeout(()=>{if(doc&&!drag&&!editing){renderPage();renderThumbs(true);pvAgain()}},60)});
function itemEl(id){return pg.querySelector(`.items [data-id="${id}"]`)}
function updItem(it){const el=itemEl(it.id);if(!el)return;const own=e=>e&&(e.dataset?.fx===it.id||e.classList?.contains('rqs'));while(own(el.previousElementSibling)&&el.previousElementSibling.dataset.fx)el.previousElementSibling.remove();while(own(el.nextElementSibling))el.nextElementSibling.remove();el.outerHTML=itemHTML(it)}
/* where the whole picture lies, seen from the corner of its frame; a flipped picture lies the other way round */
const icIn=(it,c=it.ic)=>({x:it.flh?it.w-c.x-c.w:c.x,y:it.flv?it.h-c.y-c.h:c.y,w:c.w,h:c.h});
/* cropping: dx, dy = how far the mouse went. Ctrl does both sides, Shift keeps the shape of the frame */
function cropPull(it,o,mode,k,dx,dy,both,keep){const t=(o.rot||0)*Math.PI/180,C=Math.cos(t),Q=Math.sin(t);[dx,dy]=[dx*C+dy*Q,dy*C-dx*Q];const I=icIn(o);let x0=0,y0=0,x1=o.w,y1=o.h;
  if(mode==='pan'){I.x+=dx;I.y+=dy}
  else if(mode==='crop'){const near=7/S(),sn=(v,g)=>Math.abs(v-g)<near?g:v,L=I.x,R=I.x+I.w,T=I.y,B=I.y+I.h,W=k.includes('w'),E=k.includes('e'),N=k.includes('n'),D=k.includes('s');
    if(keep&&k.length>1){const r=o.w/o.h;let g=((W?-dx:dx)+(N?-dy:dy)*r)/2;g=Math.max(g,8-o.w,(8-o.h)*r)*1;const h=g/r;if(W)x0-=g;else x1+=g;if(N)y0-=h;else y1+=h;if(both){if(W)x1+=g;else x0-=g;if(N)y1+=h;else y0-=h}}
    else{if(W){x0=sn(dx,L);if(both)x1=o.w-x0}if(E){x1=sn(o.w+dx,R);if(both)x0=o.w-x1}if(N){y0=sn(dy,T);if(both)y1=o.h-y0}if(D){y1=sn(o.h+dy,B);if(both)y0=o.h-y1}}
    if(both){if(x1-x0<8){x0=o.w/2-4;x1=o.w/2+4}if(y1-y0<8){y0=o.h/2-4;y1=o.h/2+4}}
    if(W)x0=Math.min(x0,x1-4,Math.max(R-4,0));if(E)x1=Math.max(x1,x0+4,Math.min(L+4,o.w));if(N)y0=Math.min(y0,y1-4,Math.max(B-4,0));if(D)y1=Math.max(y1,y0+4,Math.min(T+4,o.h))}
  else{const r=I.h/I.w,W=k.includes('w'),N=k.includes('n'),w=Math.max(8,W?I.w-dx:I.w+dx),h=w*r;if(W)I.x+=I.w-w;if(N)I.y+=I.h-h;I.w=w;I.h=h}
  const w=x1-x0,h=y1-y0,mx=(x0+x1-o.w)/2,my=(y0+y1-o.h)/2;Object.assign(it,{x:o.x+o.w/2+mx*C-my*Q-w/2,y:o.y+o.h/2+mx*Q+my*C-h/2,w,h});it.ic=icIn(it,{x:I.x-x0,y:I.y-y0,w:I.w,h:I.h})}
function renderSel(snaps=[],marq=null){
  const ov=pg.querySelector('.ov');if(!ov)return;
  const s=S(),hs=9/s,its=selItems();let h='';
  const HC={nw:'nwse',se:'nwse',ne:'nesw',sw:'nesw',n:'ns',s:'ns',e:'ew',w:'ew',p1:'move',p2:'move'};
  const H=(k,x,y)=>`<div class="h" data-h="${k}" style="left:${x-hs/2}px;top:${y-hs/2}px;width:${hs}px;height:${hs}px;cursor:${HC[k.replace('g-','')]}-resize"></div>`;
  const edOn=editing&&its.length===1&&its[0].id===editing.id,one=its.length===1&&(!editing||edOn)&&!cropping&&!wrapEdit;
  if(cropping&&(sel.length!==1||sel[0]!==cropping||!find(cropping)))cropping=null;
  if(cropping){const it=find(cropping);if(it&&it.ic){const I=icIn(it),W=it.w,Z=it.h,CU=['ns','nesw','ew','nwse'],KA={n:0,ne:45,e:90,se:135,s:180,sw:225,w:270,nw:315},cu=k=>CU[Math.round((KA[k]+(it.rot||0))/45)%4],P1=[['nw',0,0],['n',W/2,0],['ne',W,0],['e',W,Z/2],['se',W,Z],['s',W/2,Z],['sw',0,Z],['w',0,Z/2]],u=1/s;
    h+=`<div class="crw" style="left:${it.x}px;top:${it.y}px;width:${W}px;height:${Z}px;${it.rot?`transform:rotate(${it.rot}deg)`:''}"><div class="ghost" style="left:${I.x}px;top:${I.y}px;width:${I.w}px;height:${I.h}px"><img src="${esc(it.psrc||it.src)}" alt=""${it.flh||it.flv?` style="transform:scale(${it.flh?-1:1},${it.flv?-1:1})"`:''}></div><div class="sel" style="left:0;top:0;width:${W}px;height:${Z}px"></div>`;
    for(const[k,x,y,fx,fy]of[['nw',I.x,I.y,0,0],['ne',I.x+I.w,I.y,W,0],['se',I.x+I.w,I.y+I.h,W,Z],['sw',I.x,I.y+I.h,0,Z]]){const o=Math.abs(x-fx)<14*u&&Math.abs(y-fy)<14*u?9*u:0;h+=`<div class="h ci" data-h="i-${k}" style="left:${x-hs/2+(k[1]==='w'?-o:o)}px;top:${y-hs/2+(k[0]==='n'?-o:o)}px;width:${hs}px;height:${hs}px;cursor:${cu(k)}-resize"></div>`}
    for(const[k,x,y]of P1){const c=k.length>1,a=c?16*u:k==='n'||k==='s'?18*u:9*u,b=c?16*u:k==='n'||k==='s'?9*u:18*u,q=3*u;h+=`<div class="h cr cr-${k}" data-h="c-${k}" style="left:${k.includes('w')?x-q:k.includes('e')?x+q-a:x-a/2}px;top:${k.includes('n')?y-q:k.includes('s')?y+q-b:y-b/2}px;width:${a}px;height:${b}px;cursor:${cu(k)}-resize"></div>`}
    h+='</div>'}}
  for(const it of its){
    const b=box(it);if(it.type==='line'&&one)continue;
    h+=`<div class="sel${its.length>1?' multi':''}${it.lock?' lock':''}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;${it.rot?`transform:rotate(${it.rot}deg)`:''}">`;
    if(one&&!it.lock&&(edOn||it.type==='table')){const t=7/s,o=5/s,M=(x,y,w,q)=>`<div class="mv" data-mv="1" style="left:${x}px;top:${y}px;width:${w}px;height:${q}px"></div>`;h+=M(-o,-o,b.w+2*o,t)+M(-o,b.h+o-t,b.w+2*o,t)+M(-o,-o,t,b.h+2*o)+M(b.w+o-t,-o,t,b.h+2*o);
      if(it.type==='table'){const u=6/s;let x=0;it.colW.slice(0,-1).forEach((f,i)=>{x+=f*b.w;h+=`<div class="tl c" data-tl="c,${i}" style="left:${x-u/2}px;top:0;width:${u}px;height:${b.h}px"></div>`});let y=0;rowHs(it).forEach((v,i)=>{y+=v;if(i<it.rows-1)h+=`<div class="tl r" data-tl="r,${i}" style="top:${y-u/2}px;left:0;height:${u}px;width:${b.w}px"></div>`});h+=pickBars(it,s)}}
    if(one&&!it.lock){/* a small object: the handles sit just outside it, so the middle stays free to drag and double-click */const ox=b.w*s<27?hs*.6:0,oy=b.h*s<27?hs*.6:0,X=b.w+ox,Y=b.h+oy,ns=b.w*s+(ox?10:0)>=18,ew=b.h*s+(oy?10:0)>=18;h+=H('nw',-ox,-oy)+(ns?H('n',b.w/2,-oy):'')+H('ne',X,-oy)+(ew?H('e',X,b.h/2):'')+H('se',X,Y)+(ns?H('s',b.w/2,Y):'')+H('sw',-ox,Y)+(ew?H('w',-ox,b.h/2):'');
      if(it.type!=='field')h+=`<div class="rs" style="left:${b.w/2}px;top:${-hs*2.2}px;height:${hs*2.2}px"></div><div class="h rh" data-h="rot" title="Rotate (Shift for 15° steps)" style="left:${b.w/2-hs/2}px;top:${-hs*2.8}px;width:${hs}px;height:${hs}px"></div>`}
    if(one&&!it.lock&&!editing&&it.type==='shape')adjSpots(it).forEach(([x,y],i)=>h+=`<div class="h yh" data-h="a-${i}" title="Drag to change the shape" style="left:${x-hs/2}px;top:${y-hs/2}px;width:${hs}px;height:${hs}px"></div>`);
    if(one&&!editing)h+=swapBtn(it,s);
    if(it.lock)h+=`<span class="lk" style="font-size:${10/s}px" title="Locked">${ic('lockd')}</span>`;
    h+='</div>';
  }
  if(its.length>1)h+=grpHandles(H,hs);
  if(one&&its[0].type==='line'&&!its[0].lock){const it=its[0];h+=H('p1',it.x1,it.y1)+H('p2',it.x2,it.y2);elmSpots(it).forEach(([x,y],i)=>h+=`<div class="h yh" data-h="m-${i}" title="Drag to move the bend" style="left:${x-hs/2}px;top:${y-hs/2}px;width:${hs}px;height:${hs}px"></div>`)}
  if(typeof drag!=='undefined'&&drag&&(drag.h==='p1'||drag.h==='p2'))for(const t of P().items){if(t.type==='line'||t.w==null||t.hide||t.id===drag.id)continue;for(let q=0;q<4;q++){const[x,y]=siteOf(t,q),r=3/s;h+=`<div class="csite" style="left:${x-r}px;top:${y-r}px;width:${2*r}px;height:${2*r}px"></div>`}}
  for(const g of snaps)h+=g.a==='eqx'?`<div class="eqg x" style="left:${g.p1}px;top:${g.o}px;width:${Math.max(0,g.p2-g.p1)}px;height:${1/s}px"></div>`:g.a==='eqy'?`<div class="eqg y" style="top:${g.p1}px;left:${g.o}px;height:${Math.max(0,g.p2-g.p1)}px;width:${1/s}px"></div>`:g.a==='v'?`<div class="snap" style="left:${g.v-.5/s}px;top:0;width:${1/s}px;height:${doc.h}px"></div>`:`<div class="snap" style="top:${g.v-.5/s}px;left:0;height:${1/s}px;width:${doc.w}px"></div>`;
  if(marq)h+=`<div class="marq" style="left:${marq.x}px;top:${marq.y}px;width:${marq.w}px;height:${marq.h}px"></div>`;
  ov.innerHTML=h;drawRulers();
}
const PKS=new Set();/* pages picked together in the page list */
const SECF=new Set();/* sections folded away in the page list */
let THS='',THT=0;const thPage=p=>pbgHTML(p)+(p.bg!=null&&doc.bgimgs?.[p.bg]?`<img class="pbg" src="${doc.bgimgs[p.bg]}" alt="">`:'');
const thIn=(p,i)=>thPage(p)+pageInner(p,i).replace(/<button\b.*?<\/button>/gs,'').replace(/ class="csel"/g,'');
/* long publications: redraw only this page's small picture now and the rest when things are quiet */
function renderThumbs(full){const sg=JSON.stringify([doc.id,doc.w,doc.h,[...SECF],doc.pages.map(p=>[p.id,p.name,p.sec])]),T=$('#thumbs');clearTimeout(THT);THT=0;
  if(full!==true&&doc.pages.length>5&&sg===THS){for(const b of T.querySelectorAll('.th')){const i=+b.dataset.pg,on=i===cur;b.classList.toggle('on',on);if(on){const h=thIn(doc.pages[i],i);if(THC.get(b)!==h){b.firstChild.innerHTML=h;THC.set(b,h)}}}thLater();return}
  THS=sg;thAll()}
function thLater(){clearTimeout(THT);THT=setTimeout(()=>{THT=0;if(!doc)return;if(drag||editing)return thLater();thSlice(0)},700)}
/* the other small pages, a few at a time and only the ones that look different */
const THC=new WeakMap();function thSlice(i){THT=0;if(!doc)return;if(drag||editing)return thLater();const t0=performance.now(),B=$('#thumbs').querySelectorAll('.th');while(i<B.length){const b=B[i++],p=doc.pages[+b.dataset.pg];if(!p)return renderThumbs(true);const h=thIn(p,+b.dataset.pg);if(THC.get(b)!==h){b.firstChild.innerHTML=h;THC.set(b,h)}if(performance.now()-t0>12)break}if(i<B.length)THT=setTimeout(()=>thSlice(i),16)}
function thAll(){const SC=doc.pages.map((p,i)=>i===0||!!p.sec),hasS=doc.pages.some((p,i)=>i&&p.sec);let sn=0,shut=false;const secH=(p,i)=>{if(!hasS||!SC[i])return'';sn++;shut=SECF.has(p.id);let e=i+1;while(e<SC.length&&!SC[e])e++;return`<button class="sech" data-act="secfold:${p.id}" aria-expanded="${!shut}" title="${shut?'Show':'Hide'} the pages of this section">${ic(shut?'secr':'secd')}<span>${esc(p.sec?.name||'Section '+sn)}</span><i>${e-i}</i></button>`};
  const k=100/doc.w,hf=document.activeElement?.closest?.('#thumbs'),big=doc.pages.length>30,far=i=>big&&Math.abs(i-cur)>8,OLD=new Map(),TD=new Map();
  if(big)for(const b of $('#thumbs').querySelectorAll('.th'))OLD.set(b.dataset.pid,[b.firstChild,THC.get(b)]);/* long publications keep the small pictures they have */
  $('#thumbs').innerHTML=doc.pages.map((p,i)=>{const H=secH(p,i);return H+(hasS&&shut?'':`<button class="th${i===cur?' on':''}" data-pg="${i}" data-pid="${esc(p.id)}" draggable="true" aria-label="Page ${i+1}" style="width:${doc.w*k+4}px;height:${doc.h*k+4}px"><div class="tp" style="width:${doc.w}px;height:${doc.h}px;transform:scale(${k})">${far(i)?'':(h=>(TD.set(i,h),h))(thIn(p,i))}</div></button><span class="tn"${p.name?` title="${esc(p.name)}"`:''}>${i+1}${p.name?' · '+esc(p.name.length>14?p.name.slice(0,13)+'…':p.name):''}</span>`)}).join('');for(const b of $('#thumbs').querySelectorAll('.th'))if(TD.has(+b.dataset.pg))THC.set(b,TD.get(+b.dataset.pg));if(big){for(const b of $('#thumbs').querySelectorAll('.th')){const o=OLD.get(b.dataset.pid);if(o&&far(+b.dataset.pg)){OLD.delete(b.dataset.pid);o[0].style.cssText=b.firstChild.style.cssText;b.firstChild.replaceWith(o[0]);if(o[1])THC.set(b,o[1])}}clearTimeout(THT);THT=setTimeout(()=>thSlice(0),30)}if(PKS.size)pgMark();if(hf)$('#thumbs .th.on')?.focus();
}
/* the words of a box, also while you type in it */
const stTxt=o=>String((editing&&editing.id===o.id&&editing.r==null&&editing.tx?.innerText)??o.text??'');{let q=0;document.addEventListener('input',()=>{if(!editing||q)return;q=1;requestAnimationFrame(()=>{q=0;if(editing)status()})})}
function status(){
  {const v=$('#top-ver');if(v&&!v.textContent)v.textContent='v'+APP_VERSION}
  $('#st-page').textContent=editMaster?'Master page':`Page ${cur+1} of ${doc.pages.length}${P().name?': '+P().name:''}`;
  {const z=$('#st-size'),q=selItems();if(z){if(q.length===1&&q[0].w!=null){const o=q[0];z.textContent=`↖ ${mm(o.x-(doc.zp?.x||0))}, ${mm(o.y-(doc.zp?.y||0))}  ↔ ${mm(o.w)} × ${mm(o.h)} ${uL()}`+(o.type==='text'&&stTxt(o)?`  ·  ${(n=>n+(n===1?' word':' words'))((stTxt(o).match(/\S+/g)||[]).length)}`:'')}else if(q.length===1&&q[0].x1!=null){const o=q[0];z.textContent=`Line ${mm(Math.hypot(o.x2-o.x1,o.y2-o.y1))} ${uL()}`}else z.textContent=''}}
  measUpd();$('#st-one').classList.toggle('on',!view.spread);$('#st-two').classList.toggle('on',!!view.spread);$('#st-zoom').textContent=Math.round(zoom*100)+'%';$('#zoom').value=Math.round(zoom*100);
  const its=selItems();
  $('#st-hint').textContent=fillMode?'Click a box and type. Tab goes to the next box.':wrapEdit&&PTE?'Editing points: drag a point, or the line to add one. Right-click for more. Esc when done.':cropping?'Cropping: drag the black marks to crop (Ctrl does both sides), drag the picture to move it, drag its round corners to resize it. Esc or Enter when done.':picking?'Click a colour in the picture to make it see-through.':painter?(painter.w||painter.cell?`Drag over the ${painter.w?'words':'cells'} to change.${painterSticky?'':' Double-click Format painter to keep it on.'} Esc cancels.`:painterSticky?'Format painter is on: click objects to copy the format onto them. Esc to stop.':'Click an object to copy the format onto it. Double-click Format painter to keep it on. Esc cancels.'):tool?`Drag on the page to draw: ${tool.startsWith('field:')?FK[tool.slice(6)]:tool.startsWith('shape:')?SHAPES[tool.slice(6)][0]:NAMES[tool]}. Shift keeps it even. Esc cancels.`:editing?(editing.r!=null?'Typing in a table. Tab goes to the next cell. Esc to finish.':'Typing. Click outside or press Esc to finish. Drag the edge to move the box.'):its.length?`${its.length===1?NAMES[its[0].type]:its.length+' objects'} selected. Drag to move, Alt turns off snapping, ${its.length>1||!/^(text|table|shape)$/.test(its[0].type)?({field:'type to change its name',image:'double-click for the picture tools',line:'double-click to change how it looks'}[its.length===1&&its[0].type]||'arrow keys nudge'):SET.click1===false?'double-click to type':'click in the words to type'}.`:'Click an object to select it. Drag from a ruler to add a guide.';
}
function renderAll(){renderPage();renderThumbs();renderProps();syncRibbon();status();$('#docname').value=doc.name}
let saveT;
/* links to a page number move with the page */
let PLK=null;
function eachHref(f){for(const L of[...doc.pages,...allM()])for(const it of L.items){if(it.cfm)for(const k in it.cfm){const q=it.cfm[k];if(q.fmt?.some(x=>x[2].lk)){const F=q.fmt.map(([a,b,o])=>{if(!o.lk)return[a,b,o];const h=f(o.lk);if(h)return[a,b,{...o,lk:h}];const{lk,...z}=o;if(z.c===LKC){delete z.c;delete z.u}return[a,b,z]}).filter(x=>Object.keys(x[2]).length);it.cfm[k]={...q,fmt:F}}}if(it.href){const h=f(it.href);if(h!==it.href)it.href=h}if(Array.isArray(it.fmt)&&it.fmt.some(x=>x[2].lk))it.fmt=it.fmt.map(x=>{if(!x[2].lk)return x;const h=f(x[2].lk);if(h===x[2].lk)return x;const o={...x[2],lk:h};if(!h){delete o.lk;if(o.c===LKC){delete o.c;delete o.u}}return[x[0],x[1],o]}).filter(x=>Object.keys(x[2]).length)}}
function followPages(){if(!doc)return;for(const p of doc.pages)if(!p.id)p.id=uid();const ids=doc.pages.map(p=>p.id),was=PLK;PLK={id:doc.id,ids};if(!was||was.id!==doc.id||was.ids.join()===ids.join()||!ids.some(i=>was.ids.includes(i)))return;let lost=0;
  eachHref(h=>{const m=/^#page=(\d+)$/.exec(h);if(!m)return h;const id=was.ids[m[1]-1];if(!id)return h;const n=ids.indexOf(id);if(n<0){lost++;return''}return'#page='+(n+1)});if(lost)toast(lost===1?'A link went to that page, so it was taken off':`${lost} links went to that page, so they were taken off`)}
function changed(){paneSoon();try{const L=selItems();for(const i of L)tidyItem(i);tame({w:doc.w,h:doc.h,pages:[{items:L}]})}catch(e){}try{followPages()}catch(e){console.warn('links',e)}try{ioTidy()}catch(e){console.warn('tidy',e)}try{glueAll()}catch(e){}try{spanMark()}catch(e){}renderAll();try{tblGrow()}catch(e){console.warn('rows',e)}clearTimeout(saveT);saveT=setTimeout(spSave,400)}
/* finish any save still waiting, before another publication takes over */
function flushWork(){if(saveT){clearTimeout(saveT);saveT=0;persist()}if(fillSaveT){clearTimeout(fillSaveT);fillStore()}}
/* SEEN: when this tab last read or wrote each publication. A newer one was written by another tab: keep that one in Earlier versions */
const SEEN={};let LASTSAVE=Promise.resolve(),askedKeep=false,saidFull=false;
function askKeep(){if(askedKeep||IN_CLAUDE)return;askedKeep=true;try{navigator.storage?.persisted?.().then(y=>y||navigator.storage.persist()).catch(()=>{})}catch(e){}}
let DOCSWAP=0;/* above 0 while another page stands in for the publication (pictures of a part) */
/* big publications (many pictures) do not fit in localStorage. Their words and layout do: this small copy points to the pictures
   in the library and is written at once, so closing the tab or a power cut never loses the latest words. It goes when the library has them */
const SPB=3e6,SPK='formstudio.slim.';let SPBIG=false,SPPIC=new Map(),SPSAME=null,SPHAVE=new Set(),SPHID='',SPLAST=0,SPIN=-1e9,SPT0=0,SPDUE=null,SPSL=null,SPDB=null;
for(const e of['keydown','input','pointerdown','wheel'])document.addEventListener(e,()=>{SPIN=performance.now()},{capture:true,passive:true});
const spBusy=()=>!!drag||performance.now()-SPIN<700,spPic=v=>v.length>=4000&&v.startsWith('data:');
function spKey(v){let h=0x811c9dc5,g=5381;const n=v.length,z=Math.max(0,n-1500);for(let i=0;i<z;i+=5){const c=v.charCodeAt(i);h=Math.imul(h^c,16777619);g=Math.imul(g,33)+c|0}for(let i=z;i<n;i++){const c=v.charCodeAt(i);h=Math.imul(h^c,16777619);g=Math.imul(g,33)+c|0}return n.toString(36)+'.'+(h>>>0).toString(36)+'.'+(g>>>0).toString(36)}
/* the publication as text with its pictures taken out: t has a mark for each, L the pictures, k their names */
function spParts(d){const L=[],k=[],N=new Map();let odd=false;const t=JSON.stringify(d,(_,v)=>{if(typeof v!=='string')return v;if(!spPic(v)){if(v.includes('\u0001#'))odd=true;return v}
  let q=N.get(v)||SPPIC.get(v);if(!q)q={k:spKey(v),ok:/^[\x20\x21\x23-\x5b\x5d-\x7e]*$/.test(v)};N.set(v,q);L.push(v);k.push(q.k);return'\u0001#'});SPPIC=N;return odd?null:{t,L,k}}
const SPM='"\\u0001#"';
function spWhole(o){const a=o.t.split(SPM),b=[a[0]];for(let i=0;i<o.L.length;i++){const v=o.L[i];if(SPPIC.get(v)?.ok)b.push('"',v,'"');else b.push(JSON.stringify(v));b.push(a[i+1])}return b.join('')}
/* true when the small copy is enough to get everything back */
function spSlim(o,t){try{if(SPHID!==doc.id||!spMine(doc.id,SEEN[doc.id])||!o.k.every(x=>SPHAVE.has(x)))return false;localStorage.setItem(SPK+doc.id,JSON.stringify({id:doc.id,name:doc.name||'Untitled',t,k:o.k})+'\n'+o.t);SPSL={id:doc.id,t};return true}catch(e){spDrop(doc.id);return false}}
function spDrop(id){if(SPSL?.id===id)SPSL=null;try{localStorage.removeItem(SPK+id)}catch(e){}}
const spKeys=(P=SPK)=>{const o=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(P))o.push(k)}}catch(e){}return o};
/* after a crash: put the latest words together with the pictures in the library */
const spTry={};
async function spBack(){for(const key of spKeys())try{const s=localStorage.getItem(key),c=s.indexOf('\n'),h=JSON.parse(s.slice(0,c)),r=await LIB.get(h.id);
    if(r&&h.t>r.updated){const M=new Map();JSON.stringify(JSON.parse(r.data),(_,v)=>{if(typeof v==='string'&&spPic(v))M.set(spKey(v),v);return v});const a=s.slice(c+1).split(SPM);
      if(a.length===h.k.length+1&&h.k.every(k=>M.has(k))){const data=a.map((x,i)=>i?JSON.stringify(M.get(h.k[i-1]))+x:x).join('');if(JSON.parse(data).pages){const n={...r,name:h.name,updated:h.t,data};try{if(!await LIB.spSwap(n,r.updated)&&(await LIB.get(h.id))?.updated<h.t){SPLOST[h.id]=n;if(!spTry[key]){spTry[key]=1;await spBack();return}continue}}catch(e){SPLOST[h.id]=n;continue}}}}
    if(localStorage.getItem(key)===s)localStorage.removeItem(key)}catch(e){console.warn('back',e)}}
/* saving a big publication takes a moment: do it when the hands are still */
function spSave(){if(!SPT0)SPT0=Date.now();if(SPBIG&&spBusy()&&Date.now()-SPT0<8000){saveT=setTimeout(spSave,250);return}saveT=0;persist(true)}
async function spIdle(){for(let i=0;i<32;i++){await new Promise(r=>setTimeout(r,i?250:900));if(!spBusy())return}}
/* the library already has this publication and its pictures */
function spKnow(d,n){SPBIG=n>SPB;try{if(SPBIG&&!SPLOST[d.id]&&localStorage.getItem(SPN+d.id)==null)localStorage.setItem(SPN+d.id,SEEN[d.id])}catch(e){}const q=SPBIG&&spParts(d);if(q){SPHAVE=new Set(q.k);SPHID=d.id}}
/* a new picture in a big publication is not in the library yet: the browser asks before it closes */
addEventListener('beforeunload',e=>{if(SPBIG&&docOpen){keepTyping();flushWork();if(SPDUE&&doc.id===SPDUE.id)e.preventDefault()}if(SPWT.size)e.preventDefault()});
const SPN='formstudio.sv.',spNote=(r,t=r.updated)=>{const k=SPN+r.id;try{if(t&&(r.data?.length??0)>SPB)localStorage.setItem(k,t);else localStorage.removeItem(k)}catch(e){try{localStorage.removeItem(k)}catch(x){}}},spMine=(id,t)=>{try{return!!t&&localStorage.getItem(SPN+id)===String(t)}catch(e){return false}};
/* a save that did not work: the copy from before is still the one in the library */
function spFail(r,seen){if(SEEN[r.id]===r.updated)SEEN[r.id]=seen;try{if(localStorage.getItem(SPN+r.id)===String(r.updated))spNote(r,r.was?seen:0)}catch(e){}}
/* the words brought back, when there was no room to put them in the library */
const SPLOST={},spGot=r=>r&&SPLOST[r.id]?.updated>r.updated?SPLOST[r.id]:r;
/* big ones on their way into the library */
const SPWT=new Set();
function spLeave(){if(SPDB)for(const w of SPWT)if(w!==SPDUE)try{const x=SPDB.transaction('docs','readwrite');x.objectStore('docs').put(w);x.commit?.()}catch(e){}
  if(SPDUE&&SPDB&&docOpen&&doc.id===SPDUE.id)try{const x=SPDB.transaction('docs','readwrite');x.objectStore('docs').put(SPDUE);x.commit?.()}catch(e){}}
function persist(soft){if(!docOpen)return;if(DOCSWAP){clearTimeout(saveT);saveT=setTimeout(()=>{saveT=0;persist()},400);return}askKeep();SPT0=0;const t=Date.now();let data,Q=SPBIG?spParts(doc):null;if(Q){if(soft===true&&SPSAME&&spMine(doc.id,SEEN[doc.id])&&SPSAME.id===doc.id&&SPSAME.t===Q.t&&SPSAME.L.length===Q.L.length&&SPSAME.L.every((v,i)=>v===Q.L[i]))return spDrop(doc.id);data=spWhole(Q)}else data=JSON.stringify(doc);
  SPBIG=data.length>SPB;if(SPBIG&&!Q)Q=spParts(doc);SPSAME=null;SPLAST=t;const slim=SPBIG&&Q&&spSlim(Q,t);if(!Q)SPHID='';else if(SPHID===doc.id)SPHAVE=new Set(Q.k.filter(x=>SPHAVE.has(x)));verMaybe(data);
  /* big publications do not fit in localStorage: drop the old copy there so it can never come back instead of the newer one in the library */
  try{if(SPBIG)localStorage.removeItem('formstudio.doc.v1');else localStorage.setItem('formstudio.doc.v1',data)}catch(e){try{localStorage.removeItem('formstudio.doc.v1')}catch(e2){}}
  try{localStorage.setItem('formstudio.last',JSON.stringify({id:doc.id,t}))}catch(e){}
  const prev=SEEN[doc.id]||0;SEEN[doc.id]=t;
  const rec={id:doc.id,name:doc.name||'Untitled',updated:t,data};SPDUE=slim?null:rec;if(!slim&&SPBIG){for(const x of SPWT)if(x.id===rec.id)SPWT.delete(x);SPWT.add(rec)}
  LASTSAVE=LIB.save(rec,prev).then(o=>{SPWT.delete(rec);if(SPLOST[rec.id]?.updated<=t)delete SPLOST[rec.id];if(SPDUE===rec)SPDUE=null;if(SPSL?.id===rec.id&&SPSL.t<=t)spDrop(rec.id);if(Q&&SPLAST===t){SPHAVE=new Set(Q.k);SPHID=rec.id;SPSAME={id:rec.id,t:Q.t,L:Q.L}}$('#saved').dataset.s=1;$('#saved').textContent='Saved on this computer';if(o)return verPut(o.id,o.name,o.data)},e=>{spFail(rec,prev);delete $('#saved').dataset.s;$('#saved').textContent='Not saved here. Use Save to keep a copy.';
    if(e?.name==='QuotaExceededError'&&!saidFull&&!$('#dlg').open){saidFull=true;dialog(`<h2>This computer is out of room</h2><p>FreePub could not keep your latest changes here. Save a copy now, then delete publications you no longer need from the start page.</p><div class="acts"><button data-act="close">Later</button><button class="pri" data-act="save">Save a copy</button></div>`)}})}
/* a message with one button */
function toastDo(t,l,f){toast(t);const el=$('#toast'),b=document.createElement('button');b.type='button';b.textContent=l;b.addEventListener('click',()=>{el.classList.remove('on','ask');f()});b.addEventListener('mousedown',e=>e.preventDefault());el.append(' ',b);el.classList.add('ask');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on','ask'),9000)}
function toast(t){const el=$('#toast');el.classList.remove('ask');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600)}

/* ---------- rulers ---------- */
let RTAB='left',RDRAG=null;
const tPad=it=>(it.pad||0)+(it.stroke?it.sw||0:0);
function rulerText(){const id=editing&&editing.r==null?editing.id:sel.length===1?sel[0]:null;const it=id&&find(id);return it&&it.type==='text'&&!it.rot&&!it.vert&&!it.warp&&(+it.ncol||1)===1?it:null}
/* what the ruler shows: the paragraph with the cursor while typing, else the box */
function rulerPar(it){const pk=paraPick(60000);if(!pk||pk.id!==it.id)return{li:+it.li||0,fi:+it.fi||0,ri:+it.ri||0,tabs:it.tabs||[],pk:null};let F=it.fmt;if(editing){const w=walkRich(editing.tx,true);F=packFmt(w.st,it)}return{...paraGet({...it,fmt:F},pk.a),pk}}
function rulerTabDown(e){const it=rulerText();if(!it)return false;const RP=rulerPar(it);const pr=pg.getBoundingClientRect(),s=S(),pd=tPad(it),xp=(e.clientX-pr.left)/s-it.x-pd,W=it.w-2*pd,near=(v,px=5)=>Math.abs(xp-v)*s<px;
  const{li,fi,ri}=RP,ry=e.clientY-$('#rt').getBoundingClientRect().top;let d=null;
  const ti=RP.tabs.findIndex(t=>+t.p>=0&&near(+t.p));
  if(ti>=0)d={k:'tab',i:ti,v:+RP.tabs[ti].p};else if(ry<10&&near(li+fi))d={k:'fi',v:fi};else if(ry>=10&&near(li))d={k:'li',v:li};else if(near(W-ri))d={k:'ri',v:ri};
  else if(editing&&xp>0&&xp<W)d={k:'tab',i:-1,v:e.altKey?xp:Math.round(xp/(UN()==='in'?4.5:PT_MM))*(UN()==='in'?4.5:PT_MM),a:RTAB};else return false;
  d.it=it.id;RDRAG=d;const S0=e.clientX;
  const mv=ev=>{const x2=(ev.clientX-pr.left)/s-it.x-pd,cl=v=>Math.max(0,Math.min(W-6,v)),G=v=>ev.altKey?v:Math.round(v/(UN()==='in'?4.5:PT_MM))*(UN()==='in'?4.5:PT_MM);
    if(d.k==='tab')d.v=cl(G(x2));else if(d.k==='li')d.v=cl(G(x2));else if(d.k==='fi')d.v=Math.max(-li,Math.min(W-li-6,G(x2-li)));else if(d.k==='ri')d.v=cl(G(W-x2));d.out=d.k==='tab'&&ev.clientY-$('#rt').getBoundingClientRect().bottom>25;mouse={x:it.x+pd+(d.k==='ri'?W-d.v:d.k==='fi'?li+d.v:d.v),y:0};drawRulers()};
  const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);RDRAG=null;const wasEd=!!editing;if(wasEd)finishEdit();saveState();
    if(d.k==='tab'){const t=RP.tabs.slice();if(d.i>=0){if(d.out)t.splice(d.i,1);else t[d.i]={...t[d.i],p:d.v}}else if(!d.out)t.push({p:d.v,a:d.a,l:''});t.sort((a,b)=>(+a.p<0?1e9:+a.p)-(+b.p<0?1e9:+b.p));if(RP.pk)paraSet(it,RP.pk.a,RP.pk.b,{tabs:t});else if(t.length)it.tabs=t;else delete it.tabs}
    else{const v=Math.round(d.v*100)/100;if(RP.pk)paraSet(it,RP.pk.a,RP.pk.b,{[d.k]:v});else if(v)it[d.k]=v;else delete it[d.k]}
    changed();if(wasEd){startEdit(it);if(editing&&RP.pk)restoreSel(editing.tx,...RP.pk.s)}else if(RP.pk)lastCaret={id:it.id,a:RP.pk.s[0],b:RP.pk.s[1],t:Date.now()};toast(d.k==='tab'?(d.out?'Tab stop removed':'Tab stop set. Drag it off the ruler to remove it'):'Indent changed')};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);e.preventDefault();e.stopPropagation();drawRulers();return true}
function drawRulers(){
  const show=view.rulers;
  for(const c of [$('#rt'),$('#rl')])c.style.visibility=show?'':'hidden';
  if(!show)return;
  const pr=pg.getBoundingClientRect(),s=S(),dpr=devicePixelRatio||1,th=document.documentElement.dataset.ui||document.documentElement.dataset.theme;
  const dark=th==='dark'||(th!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches),ink=dark?'#9aa7a0':'#4b5550',ac='#00a86b';
  const its=selItems(),sb=its.length?union(its.map(rotBox)):null;
  for(const [c,hor] of [[$('#rt'),true],[$('#rl'),false]]){
    const r=c.getBoundingClientRect(),W=r.width,H=r.height;
    c.width=W*dpr;c.height=H*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);x.clearRect(0,0,W,H);
    const o=hor?pr.left-r.left:pr.top-r.top,oz=o+(hor?(doc.zp?.x||0):(doc.zp?.y||0))*s,len=hor?W:H,lim=(hor?doc.w:doc.h);
    x.fillStyle=dark?'#232c28':'#ffffff';
    hor?x.fillRect(o,0,lim*s,H):x.fillRect(0,o,W,lim*s);
    if(sb){x.fillStyle='#00a86b40';hor?x.fillRect(o+sb.x*s,0,sb.w*s,H):x.fillRect(0,o+sb.y*s,W,sb.h*s)}
    const U_=UN(),RU={mm:[PT_MM,10,5,i=>i/10],cm:[PT_MM,10,5,i=>i/10],in:[9,8,4,i=>i/8],pt:[6,12,6,i=>i*6]}[U_],step=RU[0]*s,minor=step<3?(U_==='in'?2:5):1;
    x.strokeStyle=ink;x.fillStyle=ink;x.font='10px "Schibsted Grotesk", sans-serif';x.lineWidth=1;x.beginPath();
    const a=Math.floor(-oz/step),b=Math.ceil((len-oz)/step);
    const labEvery=step*RU[1]<30?RU[1]*5:RU[1];
    for(let i=a;i<=b;i++){
      if(i%minor)continue;
      const p=Math.round(oz+i*step)+.5,t=i%RU[1]===0?10:i%RU[2]===0?6:3;
      if(hor){x.moveTo(p,20);x.lineTo(p,20-t)}else{x.moveTo(20,p);x.lineTo(20-t,p)}
      if(i%labEvery===0&&i!==0){const lb=String(RU[3](i));if(hor)x.fillText(lb,p+2,9);else{x.save();x.translate(9,p+2);x.rotate(Math.PI/2);x.fillText(lb,0,0);x.restore()}}
    }
    x.stroke();
    if(hor){const T=rulerText();if(T){const pd=tPad(T),bx=o+(T.x+pd)*s,ex=o+(T.x+T.w-pd)*s,mk=RDRAG&&RDRAG.it===T.id?RDRAG:null,RP=rulerPar(T),li=mk&&mk.k==='li'?mk.v:RP.li,fi=mk&&mk.k==='fi'?mk.v:RP.fi,ri=mk&&mk.k==='ri'?mk.v:RP.ri;
      x.fillStyle=dark?'#ffffff14':'#00a86b18';x.fillRect(bx,0,ex-bx,20);x.fillStyle=ac;x.strokeStyle=ac;
      const tri=(px,up)=>{x.beginPath();if(up){x.moveTo(px-4,20);x.lineTo(px+4,20);x.lineTo(px,15)}else{x.moveTo(px-4,0);x.lineTo(px+4,0);x.lineTo(px,5)}x.closePath();x.fill()};
      tri(bx+(li+fi)*s,false);tri(bx+li*s,true);tri(ex-ri*s,true);
      const TB=RP.tabs.map((t,i)=>mk&&mk.k==='tab'&&mk.i===i?{...t,p:mk.v}:t);if(mk&&mk.k==='tab'&&mk.i<0)TB.push({p:mk.v,a:mk.a});
      x.lineWidth=2;for(const t of TB){if(+t.p<0)continue;const px=Math.round(bx+t.p*s)+.5;x.beginPath();x.moveTo(px,11);x.lineTo(px,18);if(t.a==='center'){x.moveTo(px-4,18);x.lineTo(px+4,18)}else if(t.a==='right'){x.moveTo(px,18);x.lineTo(px-5,18)}else if(t.a==='decimal'){x.moveTo(px-4,18);x.lineTo(px+4,18);x.moveTo(px+3,13);x.lineTo(px+3,15)}else{x.moveTo(px,18);x.lineTo(px+5,18)}x.stroke()}x.lineWidth=1}}
    if(mouse){x.strokeStyle=ac;x.beginPath();const p=o+(hor?mouse.x:mouse.y)*s;hor?(x.moveTo(p,0),x.lineTo(p,20)):(x.moveTo(0,p),x.lineTo(20,p));x.stroke()}
  }
}

/* ---------- history ---------- */
let histL=[],futL=[],ACTL=null;
function undoLabel(){if(ACTL&&Date.now()-ACTL.at<4000)return ACTL.t;if(drag)return{move:'Move',resize:'Resize',group:'Resize together',tline:'Table line',rotate:'Rotate',draw:'Draw',crop:'Crop'}[drag.mode]||'Drag';if(editing)return'Typing';return'Change'}
/* undo copies share their pictures: long strings are kept once and pointed to */
let poolIx=new Map(),poolL=[];const clearPool=()=>{poolIx=new Map();poolL=[]};
const snap=()=>JSON.stringify({doc,cur},(k,v)=>{if(typeof v!=='string'||v.length<4000)return v;let i=poolIx.get(v);if(i==null){i=poolL.push(v)-1;poolIx.set(v,i)}return'\u0001#'+i});
const unsnap=t=>JSON.parse(t,(k,v)=>typeof v==='string'&&v.charCodeAt(0)===1&&/^\u0001#\d+$/.test(v)?poolL[+v.slice(2)]:v);
function saveState(){try{tblNote()}catch(e){}hist.push(snap());histL.push(undoLabel());ACTL=null;if(hist.length>80){hist.shift();histL.shift()}fut=[];futL=[]}
function restore(...a){TBN=null;const x=tblRestore(...a);if(tsel){const t=find(tsel.id);if(!t||t.type!=='table'||Math.max(tsel.r0,tsel.r1)>=t.rows||Math.max(tsel.c0,tsel.c1)>=t.cols){tsel=null;renderSel();syncRibbon()}}return x}
function tblRestore(s){const o=unsnap(s),had=new Set(P().items.map(i=>i.id)),pid=P().id;doc=o.doc;cur=Math.min(o.cur,doc.pages.length-1);sel=sel.filter(id=>find(id));if(!sel.length&&P().id===pid){const b=P().items.filter(i=>!had.has(i.id)&&!i.lock&&!i.hide);if(b.length&&b.length<=30)sel=b.map(i=>i.id)}PLK=null;if(PTE&&wrapEdit&&find(wrapEdit)?.shape!=='custom'){PTE=false;wrapEdit=null}mlSync();changed();if(tab==='Mailings')setTab(tab)}
/* steps that changed nothing are left out of the list */
function undoTidy(){let n=snap();for(let i=hist.length-1;i>=0;i--)if(hist[i]===n){hist.splice(i,1);histL.splice(i,1)}else n=hist[i]}
function undo(){if(editing)return typeUndo(true);{const n=snap();while(hist.length&&hist[hist.length-1]===n){hist.pop();histL.pop()}}if(!hist.length)return toast('Nothing to undo');fut.push(snap());futL.push(histL.pop()||'Change');restore(hist.pop())}
function redo(){if(editing)return typeUndo(false);if(!fut.length)return;hist.push(snap());histL.push(futL.pop()||'Change');restore(fut.pop())}

/* ---------- snapping ---------- */
function targets(excl){
  const xs=[],ys=[],m=MGN();
  if(view.snapG){xs.push(0,m.l,doc.w/2,doc.w-m.r,doc.w);ys.push(0,m.t,doc.h/2,doc.h-m.b,doc.h);if(view.guides){xs.push(...doc.guides.v);ys.push(...doc.guides.h)}}
  if(view.snapO)for(const it of P().items){if(excl.includes(it.id)||it.hide)continue;const b=rotBox(it);xs.push(b.x,b.x+b.w/2,b.x+b.w);ys.push(b.y,b.y+b.h/2,b.y+b.h)}
  const F=mate();if(F){const dx=F.left?-doc.w:doc.w,mm_=MGN(F.j);if(view.snapG)xs.push(dx,dx+mm_.l,dx+doc.w/2,dx+doc.w-mm_.r,dx+doc.w);if(view.snapO)for(const it of F.pg.items){if(it.hide||offPage(it))continue;const b=rotBox(it);xs.push(dx+b.x,dx+b.x+b.w/2,dx+b.x+b.w);ys.push(b.y,b.y+b.h/2,b.y+b.h)}}
  return{xs,ys};
}
function snap1(vals,ts){
  let best=null;const thr=7/S();
  for(const v of vals)for(const t of ts){const d=t-v;if(Math.abs(d)<thr&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,at:t}}
  if(!best&&view.snapR){const st=UN()==='in'?4.5:UN()==='pt'?6:PT_MM,v=vals[0],t=Math.round(v/st)*st;if(!view.grid)best={d:t-v,at:null}}
  if(!best&&view.grid){const v=vals[0],t=Math.round(v/GRID)*GRID;best={d:t-v,at:null}}
  return best||{d:0,at:null};
}
function eqSpace(U,excl){/* Publisher-style equal spacing: snap so gaps match neighbours */
  if(!view.snapO)return null;const thr=7/S(),O=P().items.filter(i=>!excl.includes(i.id)&&!i.hide&&!offPage(i)).map(box);
  const ax=(X,Y,W,H)=>{const band=O.filter(b=>b[Y]<U[Y]+U[H]&&b[Y]+b[H]>U[Y]),r=b=>b[X]+b[W],mid=U[Y]+U[H]/2;
    const lefts=band.filter(b=>r(b)<=U[X]+thr).sort((a,b)=>r(b)-r(a)),rights=band.filter(b=>b[X]>=r(U)-thr).sort((a,b)=>a[X]-b[X]);const Ln=lefts[0],Rn=rights[0];
    const nb=(b,dir)=>O.filter(o=>o!==b&&o[Y]<b[Y]+b[H]&&o[Y]+o[H]>b[Y]&&(dir<0?r(o)<=b[X]+.5:o[X]>=r(b)-.5)).sort((a,c)=>dir<0?r(c)-r(a):a[X]-c[X])[0];
    const C=[];if(Ln){const LL=nb(Ln,-1);if(LL&&Ln[X]-r(LL)>0)C.push({t:r(Ln)+Ln[X]-r(LL),m:[[r(LL),Ln[X]],[r(Ln),null]]})}
    if(Rn){const RR=nb(Rn,1);if(RR&&RR[X]-r(Rn)>0)C.push({t:Rn[X]-(RR[X]-r(Rn))-U[W],m:[[r(Rn),RR[X]],[null,Rn[X]]]})}
    if(Ln&&Rn&&Rn[X]-r(Ln)>U[W])C.push({t:(r(Ln)+Rn[X]-U[W])/2,m:[[r(Ln),null],[null,Rn[X]]]});
    let bst=null;for(const c of C){const d=c.t-U[X];if(Math.abs(d)<thr&&(!bst||Math.abs(d)<Math.abs(bst.d)))bst={d,c,mid}}return bst};
  const bx=ax('x','y','w','h'),by=ax('y','x','h','w');if(!bx&&!by)return null;
  const mk=(r,k)=>{if(!r)return[];const t=U[k==='x'?'x':'y']+r.d,sz=k==='x'?U.w:U.h;return r.c.m.map(([a,b])=>({a:'eq'+k,p1:a??t+sz,p2:b??t,o:r.mid}))};
  return{dx:bx?bx.d:0,dy:by?by.d:0,g:[...mk(bx,'x'),...mk(by,'y')]}}
function snapPt(p,excl,noSnap){if(noSnap)return{p,g:[]};const T=targets(excl),a=snap1([p.x],T.xs),b=snap1([p.y],T.ys);const g=[];if(a.at!=null)g.push({a:'v',v:a.at});if(b.at!=null)g.push({a:'h',v:b.at});return{p:{x:p.x+a.d,y:p.y+b.d},g}}

/* a side pulled past the other one: the object is turned over, as in Publisher. Gives the mirrored start box and handle */
function objFlip(it,o,k,w,h,ctrl){const N={k,w,h,dx:0,dy:0};if(!['shape','image','text','icon'].includes(it.type))return N;const f=/shape|image/.test(it.type),set=(q,on)=>{if(f){if(on!==!!o[q])it[q]=on;else if(o[q]==null)delete it[q];else it[q]=o[q]}};let X=w<0,Y=h<0;if(ctrl)X=Y=false;if(X){N.w=-w;N.dx=k.includes('e')?-o.w:o.w;N.k=N.k.replace(/[ew]/,c=>c==='e'?'w':'e')}if(Y){N.h=-h;N.dy=k.includes('s')?-o.h:o.h;N.k=N.k.replace(/[ns]/,c=>c==='s'?'n':'s')}set('flh',!!o.flh!==X);set('flv',!!o.flv!==Y);return N}
/* ---------- pointer ---------- */
function pos(e){const r=pg.getBoundingClientRect(),s=S();return{x:(e.clientX-r.left)/s,y:(e.clientY-r.top)/s}}
pg.addEventListener('pointerdown',e=>{
  if(e.button!==0||PIN?.d)return;
  if(editing){if(e.target.closest('[contenteditable=true],[contenteditable=plaintext-only]'))return;finishEdit()}
  if(tapDown(e))return;
  const p=pos(e);
  if(tool){const s=snapPt(p,[],e.altKey);drag={mode:'draw',start:s.p,p:s.p};e.preventDefault();return}
  if(picking){const it=find(picking);picking=null;pg.classList.remove('pick');if(it)pickColour(it,p);status();e.preventDefault();return}
  const h=e.target.closest('.h[data-h]'),g=e.target.closest('.g');
  if(cropping){const it=find(cropping);
    if(it&&h&&h.dataset.h.startsWith('c-')){drag={mode:'crop',h:h.dataset.h.slice(2),start:p,orig:clone(it),id:it.id};e.preventDefault();return}
    if(it&&h&&h.dataset.h.startsWith('i-')){drag={mode:'cropimg',h:h.dataset.h.slice(2),start:p,orig:clone(it),id:it.id};e.preventDefault();return}
    const el0=e.target.closest('.it');if(it&&el0&&el0.dataset.id===it.id){drag={mode:'pan',start:p,orig:clone(it),id:it.id};e.preventDefault();return}
    cropping=null;renderAll();setTab(tab);
  }
  if(h&&h.dataset.h.startsWith('g-')){const G=GRP();if(!G)return;drag={mode:'group',h:h.dataset.h,start:p,U:G.U,orig:[...G.L,...(h.dataset.h==='g-rot'?[]:follow())].map(clone)}}
  else if(e.target.closest('[data-tk]')&&selItems()[0]?.type==='table'){const it=selItems()[0],[ax,i]=e.target.closest('[data-tk]').dataset.tk.split(',');drag={mode:'tpick',ax,i:+i,j:+i,id:it.id};pickSpan(it.id,ax,+i,+i)}
  else if(h&&h.dataset.h.startsWith('m-')){const it=selItems()[0];drag={mode:'elm',h:h.dataset.h,j:+h.dataset.h.slice(2),start:p,orig:clone(it),id:it.id}}
  else if(h&&h.dataset.h.startsWith('a-')){const it=selItems()[0];drag={mode:'adj',h:h.dataset.h,j:+h.dataset.h.slice(2),start:p,orig:clone(it),id:it.id}}
  else if(h){const it=selItems()[0];drag={mode:h.dataset.h==='rot'?'rotate':'resize',h:h.dataset.h,start:p,orig:clone(it),id:it.id}}
  else if(e.target.closest('[data-tl]')&&selItems()[0]?.type==='table'){const it=selItems()[0],[ax,i]=e.target.closest('[data-tl]').dataset.tl.split(',');drag={mode:'tline',ax,i:+i,start:p,orig:clone(it),id:it.id,F:cellFields(it)}}
  else if(e.target.closest('[data-mv]')&&sel.length){tsel=null;drag={mode:'move',start:p,orig:selItems().map(clone),moved:false,fol:follow()}}
  else if(g){drag={mode:'guide',a:g.dataset.a,i:+g.dataset.i,start:p,at:doc.guides[g.dataset.a][+g.dataset.i]}}
  else{
    const el=e.target.closest('.it');
    if(el&&painter){const it=find(el.dataset.id),td=e.target.closest('td[data-r]');if(!it)return;if(painter.w&&(it.type==='table'&&td||wordy(it)&&!it.warp&&!it.toc)){sel=[it.id];startEdit(it,...(td&&it.type==='table'?[+td.dataset.r,+td.dataset.c]:[]));caretTo(e);renderProps();e.preventDefault();dragWords();return}if(painter.cell&&it.type==='table'&&td){sel=[it.id];const cl={r:+td.dataset.r,c:+td.dataset.c};drag={mode:'cells',id:it.id,...cl,start:p,moved:false,paint:painter.cell};tsel={id:it.id,r0:cl.r,c0:cl.c,r1:cl.r,c1:cl.c};paintCells(it);e.preventDefault();return}applyFormat(it);e.preventDefault();return}
    if(el&&e.shiftKey&&!e.ctrlKey&&!e.metaKey&&tsel?.id===el.dataset.id&&sel.length===1&&sel[0]===tsel.id){const it=find(tsel.id),td=e.target.closest('td[data-r]');if(it?.type==='table'&&td){tsel={...tsel,r1:+td.dataset.r,c1:+td.dataset.c};drag={mode:'cells',id:it.id,r:tsel.r0,c:tsel.c0,start:p,moved:true};paintCells(it);renderSel();renderProps();syncRibbon();status();e.preventDefault();return}}
    if(el&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&SET.click1!==false){const it=find(el.dataset.id),td=e.target.closest('td[data-r]');if(it?.type==='table'&&td&&(groupIds(it.id).length===1||sel.length===1&&sel[0]===it.id)&&!edgeHit(itemEl(it.id)||el,e)){sel=[it.id];const cl={r:+td.dataset.r,c:+td.dataset.c};drag={mode:'cells',id:it.id,...cl,start:p,moved:false};tsel={id:it.id,r0:cl.r,c0:cl.c,r1:cl.r,c1:cl.c};paintCells(it);renderSel();renderProps();syncRibbon();status();e.preventDefault();return}}
    if(el){const id=el.dataset.id,was=[...sel],grp=(e.ctrlKey||e.metaKey)?[id]:groupIds(id);if(e.shiftKey){sel=sel.includes(id)?sel.filter(x=>!grp.includes(x)):[...new Set([...sel,...grp])]}let sub=null;if(!e.shiftKey&&sel.includes(id)&&grp.length>1&&sel.length===grp.length&&grp.every(x=>sel.includes(x)))sub=id;else if(!e.shiftKey&&!sel.includes(id))sel=grp;
      if(find(id)?.type==='table'&&!e.shiftKey)tsel=null;drag={mode:'move',start:p,orig:selItems().map(clone),moved:false,sub,was,cid:e.ctrlKey||e.metaKey?id:null,fol:follow(),click:!e.shiftKey&&!e.ctrlKey&&!e.metaKey?id:null}}
    else{if(!e.shiftKey)sel=[];drag={mode:'marq',start:p}}
    renderSel();renderProps();syncRibbon();status();
  }
  e.preventDefault();
});
window.addEventListener('pointermove',e=>{
  if(pg.isConnected){const p=pos(e);mouse=(p.x>=-20&&p.y>=-20&&p.x<=doc.w+20&&p.y<=doc.h+20)?p:null;if(mouse)$('#st-pos').textContent=`${mm(p.x)}, ${mm(p.y)} ${uL()}`}
  if(!drag){if(view.rulers)drawRulers();return}
  const p=pos(e),noSnap=e.altKey;
  if(drag.mode==='move'){
    let dx=p.x-drag.start.x,dy=p.y-drag.start.y;
    if(!drag.moved&&Math.hypot(dx,dy)*S()<3)return;
    if(!drag.moved&&!drag.copied&&(e.ctrlKey||e.metaKey)&&!drag.orig.some(o=>o.lock)){saveState();drag.saved=true;const cl=clone(drag.orig);remapCopies(cl);P().items.push(...cl);drag.orig=cl.map(clone);sel=cl.map(c=>c.id);drag.copied=true;renderPage();toast('Copying: let go to place the copy')}
    if(drag.orig.every(held)){if(!drag.warned){toast('Locked. Unlock it in the Format panel to move it.');drag.warned=true}return}
    if(!drag.moved){if(!drag.copied)saveState();drag.moved=true;pg.classList.add('sdrag');for(const o of drag.orig)pw.querySelector(`.face [data-id="${o.id}"]`)?.remove()}
    if(e.shiftKey){if(Math.abs(dx)>Math.abs(dy))dy=0;else dx=0}
    const U=union(drag.orig.map(rotBox));let g=[];
    if(!noSnap){const T=targets(sel),a=snap1([U.x+dx,U.x+dx+U.w/2,U.x+dx+U.w],T.xs),b=snap1([U.y+dy,U.y+dy+U.h/2,U.y+dy+U.h],T.ys);if(e.shiftKey)Object.assign(dx?b:a,{d:0,at:null});const objK=e.shiftKey?dx?'y':'x':'';dx+=a.d;dy+=b.d;if(a.at!=null)g.push({a:'v',v:a.at});if(b.at!=null)g.push({a:'h',v:b.at});if(a.at==null||b.at==null){const E=eqSpace({x:U.x+dx,y:U.y+dy,w:U.w,h:U.h},sel);if(E){if(objK){E['d'+objK]=0;E.g=E.g.filter(q=>q.a!=='eq'+objK)}if(a.at==null)dx+=E.dx;if(b.at==null)dy+=E.dy;g.push(...E.g.filter(q=>q.a==='eqx'?a.at==null:b.at==null))}}}
    for(const o of drag.orig){if(held(o))continue;const it=find(o.id);Object.assign(it,clone(o));moveBy(it,dx,dy);updItem(it)}
    if(!drag.copied)for(const o of drag.fol||[]){const it=find(o.id);if(!it)continue;Object.assign(it,clone(o));moveBy(it,dx,dy);updItem(it)}
    {const MV=new Set(drag.orig.map(o=>o.id));for(const L of P().items){if(L.type!=='line'||!(L.c1||L.c2))continue;if(MV.has(L.id)){for(const n of [1,2])if(L['c'+n]&&!MV.has(L['c'+n].id))delete L['c'+n];continue}let ch=false;for(const n of [1,2]){const c=L['c'+n];if(!c||!MV.has(c.id))continue;const t=find(c.id);if(!t)continue;const[x,y]=siteOf(t,c.s);L['x'+n]=x;L['y'+n]=y;ch=true}if(ch){if(L.c1&&L.c2){delete L.elm;delete L.elv}updItem(L)}}}
    renderSel(g);
  }else if(drag.mode==='group'){if(!drag.saved&&Math.hypot(p.x-drag.start.x,p.y-drag.start.y)*S()<2)return;grpDrag(e,p);
  }else if(drag.mode==='tpick'){pickMove(p);
  }else if(drag.mode==='cells'){
    const it=find(drag.id),td=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest('td[data-r]')).find(x=>x&&x.closest('.it')?.dataset.id===drag.id);if(!it||!td)return;const r=+td.dataset.r,c=+td.dataset.c;if(!drag.moved&&r===drag.r&&c===drag.c)return;drag.moved=true;tsel={id:it.id,r0:drag.r,c0:drag.c,r1:r,c1:c};paintCells(it);
  }else if(drag.mode==='tline'){
    const o=drag.orig,row=drag.ax==='r',lo=q=>{if(!o.rot)return row?q.y:q.x;const v=inIt(o,q);return row?o.y+v[1]*o.h:o.x+v[0]*o.w},P0=lo(p),S0=lo(drag.start);if(!drag.saved){if(Math.abs(P0-S0)*S()<2)return;saveState();drag.saved=true}
    const it=find(drag.id),L=row?rowHs(o):o.colW.map(f=>f*o.w),i=drag.i,at=(row?o.y:o.x)+L.slice(0,i+1).reduce((a,b)=>a+b,0);let d=P0-S0,g=[];if(!noSnap&&!o.rot){const T=targets([it.id]),s=snap1([at+d],row?T.ys:T.xs);d+=s.d;if(s.at!=null)g.push({a:row?'h':'v',v:s.at})}
    d=Math.max(6-L[i],d);if(e.shiftKey&&i<L.length-1){d=Math.min(L[i+1]-6,d);L[i+1]-=d}L[i]+=d;const t=L.reduce((a,b)=>a+b,0);if(row){it.h=t;it.rowH=L.map(x=>x/t)}else{it.w=t;it.colW=L.map(x=>x/t)}if(o.rot){it.x=o.x;it.y=o.y;stay(it,o.w,o.h)}putFields(it,drag.F);updItem(it);for(const f of drag.F)updItem(f.it);renderSel(g);
  }else if(drag.mode==='resize'){
    if(!drag.saved){saveState();drag.saved=true;const t0=find(drag.id);if(t0?.type==='table'&&!t0.rot)drag.F=cellFields(t0)}
    const it=find(drag.id),o=drag.orig,k=drag.h;let g=[];
    if(k==='p1'||k==='p2'){
      const n=k==='p1'?1:2,other={x:o[k==='p1'?'x2':'x1'],y:o[k==='p1'?'y2':'y1']};
      let q=p;if(e.shiftKey)q=constrain(other,p);else{const s=snapPt(p,[it.id],noSnap);q=s.p;g=s.g}
      q=straighten(other,q);{const G=nearSite(q,it.id);if(G){q={x:G.x,y:G.y};it['c'+n]={id:G.id,s:G.s}}else delete it['c'+n]}it['x'+n]=q.x;it['y'+n]=q.y;
    }else if(o.rot){
      const r=o.rot*Math.PI/180,c=Math.cos(r),sn=Math.sin(r),ddx=p.x-drag.start.x,ddy=p.y-drag.start.y,lx=ddx*c+ddy*sn,ly=-ddx*sn+ddy*c;
      let x=0,y=0,w=o.w,h=o.h;
      if(k.includes('e'))w=o.w+lx;if(k.includes('w')){x=lx;w=o.w-lx}if(k.includes('s'))h=o.h+ly;if(k.includes('n')){y=ly;h=o.h-ly}
      const F_=objFlip(it,o,k,w,h,e.ctrlKey||e.metaKey);{const k=F_.k;w=F_.w;h=F_.h;if(F_.dx)x=k.includes('w')?o.w-w:0;if(F_.dy)y=k.includes('n')?o.h-h:0;
      if(k.length===2&&((it.lockar??it.type==='image')!==e.shiftKey)){const q=o.w/o.h;if(w/o.w>h/o.h)h=w/q;else w=h*q;if(k.includes('w'))x=o.w-w;if(k.includes('n'))y=o.h-h}
      if(w<4){if(k.includes('w'))x=o.w-4;w=4}if(h<4){if(k.includes('n'))y=o.h-4;h=4}
      if(e.ctrlKey||e.metaKey){w=Math.max(4,2*w-o.w);h=Math.max(4,2*h-o.h);x=(o.w-w)/2;y=(o.h-h)/2}x+=F_.dx;y+=F_.dy}
      const scx=x+w/2-o.w/2,scy=y+h/2-o.h/2;
      Object.assign(it,{x:o.x+o.w/2+scx*c-scy*sn-w/2,y:o.y+o.h/2+scx*sn+scy*c-h/2,w,h});
    }else{
      let{x,y,w,h}=o;const dx=p.x-drag.start.x,dy=p.y-drag.start.y,T=noSnap?{xs:[],ys:[]}:targets([it.id]);
      if(k.includes('e')){w=o.w+dx;const s=snap1([x+w],T.xs);w+=s.d;if(s.at!=null)g.push({a:'v',v:s.at})}
      if(k.includes('w')){x=o.x+dx;const s=snap1([x],T.xs);x+=s.d;w=o.x+o.w-x;if(s.at!=null)g.push({a:'v',v:s.at})}
      if(k.includes('s')){h=o.h+dy;const s=snap1([y+h],T.ys);h+=s.d;if(s.at!=null)g.push({a:'h',v:s.at})}
      if(k.includes('n')){y=o.y+dy;const s=snap1([y],T.ys);y+=s.d;h=o.y+o.h-y;if(s.at!=null)g.push({a:'h',v:s.at})}
      const F_=objFlip(it,o,k,w,h,e.ctrlKey||e.metaKey),o0=o;{const k=F_.k;w=F_.w;h=F_.h;const o={...o0,x:o0.x+F_.dx,y:o0.y+F_.dy};if(F_.dx)x=k.includes('w')?o.x+o.w-w:o.x;if(F_.dy)y=k.includes('n')?o.y+o.h-h:o.y;
      if(k.length===2&&((it.lockar??it.type==='image')!==e.shiftKey)){const r=o.w/o.h;if(w/o.w>h/o.h)h=w/r;else w=h*r;if(k.includes('w'))x=o.x+o.w-w;if(k.includes('n'))y=o.y+o.h-h;g=[]}
      if(w<4){if(k.includes('w'))x=o.x+o.w-4;w=4}if(h<4){if(k.includes('n'))y=o.y+o.h-4;h=4}
      Object.assign(it,e.ctrlKey||e.metaKey?(g=[],fromMiddle(o,{w,h})):{x,y,w,h})}
    }
    if(it.type==='image'&&o.fit==='contain'&&o.src&&o.iw>0&&o.ih>0&&Math.abs(o.w/o.h/(o.iw/o.ih)-1)<.02)it.fit=Math.abs(it.w/it.h/(o.w/o.h)-1)>.003?'fill':'contain';
    if(it.type==='image'&&it.fit==='crop'&&o.ic){const sx=it.w/o.w,sy=it.h/o.h;it.ic={x:o.ic.x*sx,y:o.ic.y*sy,w:o.ic.w*sx,h:o.ic.h*sy}}
    if(drag.F){putFields(it,drag.F);for(const f of drag.F)updItem(f.it)}
    updItem(it);if(it.type!=='line')objConn([it.id]);renderSel(g);
  }else if(drag.mode==='crop'||drag.mode==='cropimg'||drag.mode==='pan'){
    if(!drag.saved){saveState();drag.saved=true}
    const it=find(drag.id),o=drag.orig,k=drag.h;if(!it)return;cropPull(it,o,drag.mode,k,p.x-drag.start.x,p.y-drag.start.y,e.ctrlKey||e.metaKey,e.shiftKey);
    updItem(it);renderSel();
  }else if(drag.mode==='elm'){const it=find(drag.id);if(!it)return;if(!drag.saved){if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)*S()<2)return;saveState();drag.saved=true}Object.assign(it,{elm:drag.orig.elm,elv:drag.orig.elv});for(const k of['elm','elv'])if(it[k]==null)delete it[k];elmPull(it,drag.j,p.x,p.y);updItem(it);renderSel();$('#st-hint').textContent='Moving the bend';
  }else if(drag.mode==='adj'){const it=find(drag.id);if(!it||!ADJ[it.shape])return;
    if(!drag.saved){if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)*S()<2)return;saveState();drag.saved=true;if(!it.adj&&ADJ[it.shape].up)ADJ[it.shape].up(it)}
    const cx=it.x+it.w/2,cy=it.y+it.h/2,a=-(it.rot||0)*Math.PI/180,dx=p.x-cx,dy=p.y-cy;
    adjPull(it,drag.j,dx*Math.cos(a)-dy*Math.sin(a)+it.w/2,dx*Math.sin(a)+dy*Math.cos(a)+it.h/2);updItem(it);renderSel();$('#st-hint').textContent='Changing the shape';
  }else if(drag.mode==='rotate'){
    if(!drag.saved){saveState();drag.saved=true}
    const it=find(drag.id),b=box(it),cx=b.x+b.w/2,cy=b.y+b.h/2;let a=Math.atan2(p.y-cy,p.x-cx)*180/Math.PI+90;
    a=((a%360)+360)%360;if(e.shiftKey)a=Math.round(a/15)*15;else for(const t of [0,90,180,270,360])if(Math.abs(a-t)<4)a=t;
    it.rot=Math.round(a%360*10)/10;updItem(it);objConn([it.id]);renderSel();$('#st-hint').textContent=`Rotation ${it.rot}°`;
  }else if(drag.mode==='draw'){
    const s=snapPt(p,[],noSnap);let q=s.p;
    if(tool==='line'){q=e.shiftKey?constrain(drag.start,q):LINEK?nearSite(q)||q:straighten(drag.start,q)}
    drag.p=q;const a=drag.start;
    renderSel(s.g,tool==='line'?null:drawRect(a,q,e));
    if(tool==='line'){const ov=pg.querySelector('.ov');ov.insertAdjacentHTML('beforeend',itemHTML({id:'tmp',type:'line',x1:a.x,y1:a.y,x2:q.x,y2:q.y,stroke:'#00a86b',sw:1,dash:'solid',...(LINEKS[LINEK]||{})}))}
  }else if(drag.mode==='marq'){
    const a=drag.start;drag.r={x:Math.min(a.x,p.x),y:Math.min(a.y,p.y),w:Math.abs(p.x-a.x),h:Math.abs(p.y-a.y)};renderSel([],drag.r);
  }else if(drag.mode==='guide'){
    if(!drag.saved){if(Math.abs(drag.a==='v'?p.x-drag.start.x:p.y-drag.start.y)*S()<2)return;saveState();drag.saved=true}const st=UN()==='in'?4.5:UN()==='pt'?1:PT_MM/2,v=Math.round(((drag.a==='v'?p.x:p.y)+(drag.start?drag.at-(drag.a==='v'?drag.start.x:drag.start.y):0))/st)*st;
    doc.guides[drag.a][drag.i]=v;
    const el=pg.querySelector(`.g[data-a="${drag.a}"][data-i="${drag.i}"]`);if(el)el.style[drag.a==='v'?'left':'top']=v+'px';
    $('#st-hint').textContent=`Guide at ${mm(v)} ${uL()}. Drag off the page to remove.`;
  }
});
window.addEventListener('pointerup',e=>{
  if(!drag)return;const d=drag;drag=null;
  if(d.mode==='draw'){
    const a=d.start,q=d.p;let it;
    if(tool==='line'){const far=Math.hypot(q.x-a.x,q.y-a.y)>4;it=make('line',{x1:a.x,y1:a.y,x2:far?q.x:a.x+150,y2:far?q.y:a.y,...(LINEKS[LINEK]||{})});if(LINEK){for(const n of[1,2]){const G=nearSite({x:it['x'+n],y:it['y'+n]},it.id);if(G){it['c'+n]={id:G.id,s:G.s};it['x'+n]=G.x;it['y'+n]=G.y}}if(it.c1&&it.c2&&it.c1.id===it.c2.id)delete it.c2}LINEK=''}
    else{let b=drawRect(a,q,e);
      const [type,kind]=tool.split(':');
      if(b.w<5&&b.h<5){const def=type==='field'?{check:[12,12],radio:[12,12],multi:[240,60],sig:[200,30]}[kind]||[180,20]:type==='text'?[180,40]:[100,70];b={x:a.x,y:a.y,w:def[0],h:def[1]}}
      it=make(type,{...b,...(kind?(type==='shape'?{shape:kind}:{kind}):{})});}
    if(doc.defs?.[it.type])Object.assign(it,clone(doc.defs[it.type]));
    if(it.type==='field'&&!editMaster){const t0=tool;tool=null;const f=smartField(it,Math.abs(q.x-a.x)<5&&Math.abs(q.y-a.y)<5,pos(e));if(!f)return;tool=t0}
    saveState();P().items.push(it);sel=[it.id];const was=tool;tool=null;spreadDrop({orig:[it]});if(TOOLK&&TOOLK===was){tool=was;sel=[];changed();setTab(tab);return}changed();setTab(tab);addTab(it);
    if(was==='text')startEdit(it);
  }else if(d.mode==='marq'){
    if(d.r&&d.r.w>2){const r=d.r;const ids=[...new Set((L=>L.filter(i=>groupIds(i.id).every(x=>L.some(q=>q.id===x)||find(x)?.hide)))(P().items.filter(it=>{const b=rotBox(it);return !it.hide&&b.x>=r.x&&b.y>=r.y&&b.x+b.w<=r.x+r.w&&b.y+b.h<=r.y+r.h})).map(i=>i.id))];sel=e.shiftKey?[...new Set([...sel,...ids])]:ids}
    renderSel();renderProps();syncRibbon();status();
  }else if(d.mode==='guide'){if(!d.saved)return;
    let v=doc.guides[d.a][d.i];{const F=d.a==='v'&&mate();if(F&&(F.left?v<0&&v>=-doc.w:v>doc.w&&v<=2*doc.w))v=doc.guides.v[d.i]=v+(F.left?doc.w:-doc.w)}const lim=d.a==='v'?doc.w:doc.h;
    if(v<0||v>lim){doc.guides[d.a].splice(d.i,1);toast('Guide removed')}
    changed();
  }else if(d.mode==='crop'||d.mode==='cropimg'||d.mode==='pan'){if(d.saved)changed()
  }else if(d.mode==='cells'){const it=find(d.id);if(!it)return;if(d.paint)paintCells2(it,d.paint);else if(d.moved){renderAll();setTab(tab)}else{startEdit(it,d.r,d.c);caretTo(e)}
  }else if(d.mode==='tpick'){const it=find(d.id);if(!it)return;renderAll();setTab(tab)
  }else if(d.mode==='group'){if(d.saved){spreadDrop(d);changed()}else renderSel()
  }else if(d.mode==='tline'){if(d.saved)changed();else renderSel()
  }else if(d.mode==='move'||d.mode==='resize'||d.mode==='rotate'){if(d.cid&&!d.moved&&!d.saved&&!e.shiftKey&&d.was.length){/* Ctrl and a click adds one more object, or takes it out, as Shift does */const G=groupIds(d.cid);if(!(G.length>1&&d.was.every(x=>G.includes(x)))&&!(d.was.length===1&&d.was[0]===d.cid)){sel=d.was.includes(d.cid)?d.was.filter(x=>!G.includes(x)):[...new Set([...d.was,...G])];renderAll();setTab(tab);return}}const ci=d.click&&!d.moved&&!d.saved&&!d.sub&&sel.length===1&&sel[0]===d.click&&SET.click1!==false&&find(d.click);if(ci&&ci.type==='text'&&!ci.warp&&!ci.toc&&(!findPrev(ci.id)||storyFrom(ci)>0)&&!boxEdge(ci,e)){startEdit(ci);if(ci.text!=='Type your text here')caretTo(e);return}if(d.moved||d.saved){spreadDrop(d);changed()}else if(d.click&&!d.sub&&sel.length>1&&d.was.includes(d.click)){sel=groupIds(d.click);renderAll();setTab(tab)}else if(d.sub){sel=[d.sub];renderSel();renderProps();syncRibbon();status()}else renderSel()}
});
/* the box being drawn: Shift keeps a shape square, Ctrl draws from the middle */
function drawRect(a,q,e){let dx=q.x-a.x,dy=q.y-a.y;if(e.shiftKey&&/^shape/.test(tool||'')||/^field:(check|radio)$/.test(tool||'')){const m=Math.max(Math.abs(dx),Math.abs(dy));dx=dx<0?-m:m;dy=dy<0?-m:m}const c=e.ctrlKey||e.metaKey;return{x:c?a.x-Math.abs(dx):Math.min(a.x,a.x+dx),y:c?a.y-Math.abs(dy):Math.min(a.y,a.y+dy),w:Math.abs(dx)*(c?2:1),h:Math.abs(dy)*(c?2:1)}}
function constrain(a,p){const dx=p.x-a.x,dy=p.y-a.y,ang=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*(Math.PI/4),l=Math.hypot(dx,dy);return{x:a.x+Math.cos(ang)*l,y:a.y+Math.sin(ang)*l}}
function straighten(a,p){const dx=p.x-a.x,dy=p.y-a.y,ang=Math.abs(Math.atan2(dy,dx)*180/Math.PI);if(ang<4||ang>176)return{x:p.x,y:a.y};if(Math.abs(ang-90)<4)return{x:a.x,y:p.y};return p}

/* ---------- ruler guides ---------- */
for(const id of ['#rt','#rl'])$(id).addEventListener('contextmenu',e=>e.preventDefault());
for(const [id,a] of [['#rt','h'],['#rl','v']])$(id).addEventListener('pointerdown',e=>{
  if(e.shiftKey||e.button===2){e.preventDefault();const k=a==='h'?'x':'y';saveState();doc.zp={x:0,y:0,...(doc.zp||{})};const mv=ev=>{const q=pos(ev);doc.zp[k]=Math.round(Math.max(0,Math.min(k==='x'?doc.w:doc.h,q[k]))*100)/100;drawRulers();status()};mv(e);const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!doc.zp.x&&!doc.zp.y)delete doc.zp;changed();toast('Ruler zero moved. View tab, Reset zero puts it back')};addEventListener('pointermove',mv);addEventListener('pointerup',up);return}
  if(id==='#rt'&&rulerTabDown(e))return;
  if(!view.guides){view.guides=true}
  saveState();const p=pos(e);doc.guides[a].push(a==='h'?p.y:p.x);renderPage();drag={mode:'guide',a,i:doc.guides[a].length-1,saved:true};e.preventDefault();
});

/* ---------- text editing ---------- */
function showField(f){const hd=f.closest('.pfh');if(hd){let q=hd;while(q&&q.tagName!=='H4')q=q.previousElementSibling;if(q)propToggle(q)}}
pg.addEventListener('dblclick',e=>{
  if(sel.length===1&&!editing){const o=find(sel[0]);if(o&&!o.lock&&o.type!=='line'&&boxEdge(o,e))return ACT.fmtobj()}
  const el=e.target.closest('.it');if(!el||el.closest('.mst')){if(!editMaster&&!fillMode&&!tool&&!editing&&!P().noMaster){const M=masterOf(P()),q=pos(e),t=[...M.items].reverse().find(i=>{const b=box(i);return!i.hide&&!i.lock&&q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h&&b.w*b.h<doc.w*doc.h*.5});if(t){editMaster=true;editM=Math.max(0,allM().indexOf(M));sel=[t.id];renderAll();setTab(tab);if(t.type==='text')startEdit(t);toast('This is on the master page, so it shows on every page. Click Done when finished.')}}return}const it=find(el.dataset.id);if(!it)return;
  if(editing&&(editing.id===it.id||editing.at===it.id))return;
  if(it.type==='text'||it.type==='shape'&&typeable(it))startEdit(it);
  else if(it.type==='table'){const td=e.target.closest('td');if(td)startEdit(it,+td.dataset.r,+td.dataset.c)}
  else if(it.type==='image'&&!it.src)ACT.picture('replace');
  else if(it.type==='image')setTab('Picture Format');
  else if(it.type==='line')ACT.fmtobj();
  else if(it.type==='memo')ACT.memoedit();
  else if(it.type==='chart')ACT.chartdata();
  else if(it.type==='code')codeFocus();
  else if(it.type==='field'){const f=$('#props [data-k="name"]');if(f){showField(f);f.focus();f.select()}}
});
/* ---------- typing in linked boxes: the words before this box are kept but not shown ---------- */
/* where the words of a linked box start in the whole story; null = the words do not reach it, or it holds fields */
function storyFrom(it,hd=storyHead(it)){if(it===hd)return 0;const m=storyMap(hd,it);const e=m&&m[m.length-1];return e&&e[0]===it?e[1]:null}
/* the boxes of a story in order, each with the place where its words start, up to box stop or letter c */
function storyMap(hd,stop,c=1/0){if(hd.warp||hd.vert||hd.toc)return null;const s=storyInfo(hd,findAny(hd.id)?.pi??cur,screenMeasure);if(s.t!==String(hd.text??''))return null;const out=[[hd,0]];let q=hd,t=s.t,f=s.f,nx=null,off=0,n=0;
  while(q!==stop&&q.link&&n++<400){const g=findAny(q.link);if(!g||g.it.warp||g.it.vert||out.some(x=>x[0]===g.it))break;const src={...q,...(nx||{}),text:t,fmt:f},L=layoutText(src,screenMeasure(src),wrapObstacles(q,findAny(q.id)?.list||P().items));if(L.restOff==null)break;off+=L.restOff;if(off>c)break;f=shiftF(f,L.restOff);t=t.slice(L.restOff);nx=L.nx;q=g.it;out.push([q,off])}return out}
/* the box of the story that shows letter c */
function storyBox(hd,c){const m=storyMap(hd,null,c);return m?m[m.length-1][0]:hd}
function storyHide(tx,n){const w=document.createTreeWalker(tx,NodeFilter.SHOW_TEXT);let t,left=n;while((t=w.nextNode())){if(left<t.nodeValue.length)break;left-=t.nodeValue.length}const root=tx.querySelector(':scope>div')||tx,H=(a,b,o)=>{const R=document.createRange();R.setStart(a,0);b?R.setEnd(b,o):R.setEnd(a,a.childNodes.length);if(R.collapsed)return;const s=document.createElement('span');s.className='sthid';s.appendChild(R.extractContents());a.insertBefore(s,a.firstChild)};
  if(!t)return;const E=t.parentElement.closest('.epar');if(E){for(let q=E.previousElementSibling;q;q=q.previousElementSibling)q.style.display='none';if(left>0){H(E,t,left);E.style.textIndent='0';delete E.dataset.emk}E.style.marginTop='0'}else H(root,t,left)}
/* go on typing at letter c of the story, in the box that shows it (or in box b) */
function storyGo(hdId,c,b,e){finishEdit();const hd=findAny(hdId);if(!hd)return;b=b||storyBox(hd.it,c);const f=findAny(b.id);if(!f)return;if(!P().items.includes(b)){if(!editFor(f.list)){editMaster=false;cur=f.pi}renderAll()}sel=[b.id];startEdit(b);if(editing){restoreSel(editing.tx,c,e??c);editing.tx.scrollTop=0}}
function storyWire(tx){
  const caret=()=>{const s=getSelection();if(!s.rangeCount||!s.isCollapsed)return null;const o=selOffsetsIn(tx);if(!o)return null;let q=s.getRangeAt(0).getClientRects()[0];if(!q){const g=document.createRange(),n=s.focusNode;if(n?.nodeType===3&&s.focusOffset>0){g.setStart(n,s.focusOffset-1);g.setEnd(n,s.focusOffset);const L=g.getClientRects();q=L[L.length-1]}}return{c:o[0],q}};
  /* the cursor went out of this box: go on in the box where it is now */
  const look=()=>{if(COMPOSE||!editing||editing.tx!==tx)return;const k=caret();if(!k)return;const E=editing,w=tx.getBoundingClientRect();if(k.c>=E.from&&(!k.q||k.q.bottom<=w.bottom+1&&tx.scrollTop<1&&(!tx.dataset.cols||k.q.left<=w.right&&tx.scrollLeft<1)))return;const hd=findAny(E.id)?.it;if(!hd)return;const el=E.at;commitEdit();const b=storyBox(hd,k.c);if(b.id===el)return;storyGo(E.id,k.c,b)};
  let q=0;const soon=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(look)};
  /* the boxes after this one show the words as they are being typed */
  let lt=0;const flow=()=>{if(COMPOSE||!editing||editing.tx!==tx||drag)return;const hd=findAny(editing.id)?.it,L=[];let q=P().items.find(i=>i.id===editing.at)||hd,n=0;while(q?.link&&n++<60){q=findAny(q.link)?.it;if(q&&P().items.includes(q))L.push(q)}if(!hd||!L.length)return;const t0=hd.text,f0=hd.fmt,h0=L.map(i=>i.h),R=epRead(),F=packFmt(R.st.slice(0,R.t.length),hd);try{hd.text=R.t;if(F)hd.fmt=F;else delete hd.fmt;for(const i of L)updItem(i)}catch(e){console.warn('flow',e)}finally{hd.text=t0;if(f0)hd.fmt=f0;else delete hd.fmt;L.forEach((i,k)=>i.h=h0[k])}};
  tx.addEventListener('input',()=>{soon();clearTimeout(lt);lt=setTimeout(flow,120)});
  tx.addEventListener('beforeinput',ev=>{if(!editing||!editing.from||!/^delete.*Backward$/.test(ev.inputType)||!getSelection().isCollapsed)return;const o=selOffsetsIn(tx);if(!o||o[0]>editing.from)return;ev.preventDefault();ev.stopImmediatePropagation();backOut(o[0])},true);
  const backOut=(c,wd)=>{const id=editing.id,p=findPrev(editing.at);if(!p)return;storyGo(id,c,p.it);setTimeout(()=>{if(editing){if(wd)getSelection().modify('extend','backward','word');document.execCommand('delete')}})};
  tx.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&!ev.altKey&&!ev.shiftKey&&ev.key.toLowerCase()==='a'&&editing?.from){ev.preventDefault();ev.stopImmediatePropagation();const f=findAny(editing.id);if(f)storyGo(editing.id,0,f.it,epRead().t.length);return}if(ev.key==='Backspace'&&editing?.from&&!ev.altKey&&!ev.metaKey&&getSelection().isCollapsed){const o=selOffsetsIn(tx);if(o&&o[0]<=editing.from){ev.preventDefault();ev.stopImmediatePropagation();backOut(o[0],ev.ctrlKey)}return}if(!/^Arrow|^Page|^Home$|^End$/.test(ev.key))return;const k=!ev.shiftKey&&caret(),E=editing;if(!E)return;
    if(k&&E.from&&!ev.altKey&&!ev.metaKey){const w=tx.getBoundingClientRect(),pad=parseFloat(tx.style.paddingTop)||0,z=tx.offsetHeight?w.height/tx.offsetHeight:1,up=ev.key==='ArrowUp'&&!ev.ctrlKey&&(k.c<=E.from||k.q&&k.q.top-w.top-pad*z<k.q.height*.7);if(up||ev.key==='ArrowLeft'&&k.c<=E.from){const p=findPrev(E.at);if(p){ev.preventDefault();ev.stopImmediatePropagation();storyGo(E.id,Math.max(0,E.from-1),p.it);if(!up&&ev.ctrlKey&&editing)getSelection().modify('move','backward','word');return}}}
    if(k&&ev.key==='ArrowDown'&&!ev.ctrlKey){const c0=k.c;setTimeout(()=>{const n=editing&&editing.tx===tx&&caret();if(n&&n.c===c0){const b=P().items.find(i=>i.id===editing.at)||findAny(editing.at)?.it,x=b?.link&&findAny(b.link)?.it,hd=findAny(editing.id)?.it,o=x&&hd&&storyFrom(x,hd);if(o>0)storyGo(editing.id,o,x)}else soon()})}else soon()},true)}
/* where the first letter of a box stands on the screen */
function inkY(el){const w=document.createTreeWalker(el,4);let n;while(n=w.nextNode()){const i=n.data.search(/[\p{L}\p{N}]/u);if(i<0||n.parentElement.closest('.pil,.dcap'))continue;const g=document.createRange();g.setStart(n,i);g.setEnd(n,i+1);const q=g.getBoundingClientRect();if(q.height)return[n.data[i],q.top+q.height/2]}return null}
function typDrop(tx,at,it,from){const n=Math.max(0,Math.min(6,Math.round(+at.dc||0))),t=String(it.text??''),D=tx.firstElementChild;if(at.type!=='text'||from||n<2||!D||at.warp||!/^[\p{L}\p{N}]/u.test(t))return;const z=+it.size,l=+it.lhx>0?+it.lhx:z*(it.lh||1.2),S=(n-1)*l/.7+z,b=fmet(FT(it.font).css),c=fmet(FT((fmtSegs(it.fmt,0,1)[0]?.[2]||{}).f??it.font).css),y=(n-1)*l+(l-(b.A+b.D)*z)/2+b.A*z,H=(c.A+c.D)*S,m=y-c.A*S;tx.classList.add('typdc');for(const[k,v]of[['s',S],['h',H],['t',m],['b',n*l-.5-H-m],['r',z*.25]])D.style.setProperty('--dc'+k,v.toFixed(2)+'px')}
let SIXF=null;const sixCut=()=>{if(SIXF==null){const d=document.createElement('div');d.style.cssText='position:absolute;left:0;top:0;visibility:hidden;font:10px sans-serif;line-height:10.5px';d.innerHTML='a<br>a<br>a<br>a';document.body.append(d);const h=()=>d.getBoundingClientRect().height,a=h();d.style.zoom=10;SIXF=a<41&&h()>410;d.remove()}return SIXF};
  function sixFine(tx,at){if(at.vert||at.warp||tx.style.position!=='absolute'||tx.style.transform||!sixCut())return;Object.assign(tx.style,{inset:'0 auto auto 0',boxSizing:'border-box',width:'1000%',height:'1000%',zoom:10,transform:'scale(.1)',transformOrigin:'0 0'})}
  function typCols(tx,at){const n=Math.min(6,Math.round(+at.ncol||1)),D=tx.firstElementChild;if(at.type!=='text'||at.vert||at.warp||!(n>1)||!D||D.nodeName!=='DIV')return;const P=padsOf(at,(at.pad||0)+edgeW(at)),q=+at.xs>0?at.xs/100:1;tx.style.overflow='hidden';tx.dataset.cols=n;Object.assign(D.style,{flex:'none',height:Math.max(10,at.h-P[0]-P[2]+.4)+'px',columnCount:n,columnGap:+(at.cg??12)/q+'px',columnFill:'auto',orphans:1,widows:1})}
function startEdit(it,r,c){let at=it,from=0;STH=null;if(r==null&&it.type==='text'){const hd=storyHead(it),s1=hd===it&&sel.length===1&&sel[0]!==it.id&&P().items.find(i=>i.id===sel[0]),pl=hd!==it?it:s1&&s1.type==='text'&&storyHead(s1)===it?s1:null;if(pl){const o=storyFrom(pl,hd);if(o>0){at=pl;from=o;it=hd;STH={id:hd.id,at:pl.id}}}}
  if(at===it&&r==null&&it.type==='text'){const hd=storyHead(it);if(hd!==it){const f=findAny(hd.id);if(f){if(!editFor(f.list)){editMaster=false;cur=f.pi}renderAll();it=hd}}}
  sel=[at.id];
  const el=itemEl(at.id);if(!el)return;
  const tx=r==null?el.querySelector('.tx'):el.querySelector(`td[data-r="${r}"][data-c="${c}"] .tx`);if(!tx)return;
  const ink0=at!==it||it.rot||it.vert||it.warp?null:inkY(tx);const need0=r!=null?cellNeed(it,r,c):0;editing={id:it.id,at:at.id,from,r,c,tx,need:need0,t0:r!=null?String(it.cells[r][c]??''):''};if(r!=null&&+it.cfm?.[r+','+c]?.pt>0)tx.style.paddingTop=+it.cfm[r+','+c].pt+'px';if(r!=null){tx.classList.remove('lay');tx.parentNode.classList.add('ed');const F=cellFmtOf(it,r,c),t=String(it.cells[r][c]??''),CV=it.rtl?null:cellView(it,r,c,t);if(CV&&epOn(CV))tx.innerHTML=`<div>${epHTML(CV,t,F)}</div>`;else if(F)tx.innerHTML=richHTML(t,F,cellStyle(it,r,c));else tx.textContent=t}if(r==null){if(it.type==='shape'&&!it.text&&!it.pm)it.tin=1;tx.classList.remove('lay');const PD=padsOf(at,(at.pad||0)+edgeW(at));Object.assign(tx.style,{position:'absolute',inset:'0',padding:PD.map(v=>v+'px').join(' '),whiteSpace:'pre-wrap',overflow:at.link?'auto':'hidden',display:'flex',flexDirection:'column',justifyContent:VA[at.valign]||'flex-start'});if(wordy(it))tx.innerHTML=`<div>${epOn(it)?epHTML(it,String(it.text??''),it.fmt):tabHTML(it.fmt?.length?richHTML(it.text,it.fmt,it):esc(it.text),String(it.text??''),0,tabStopsOf(it,String(it.text??''),it.fmt))}</div>`;else tx.textContent=it.text;if(it.type==='text'&&+it.xs>0&&+it.xs!==100){const q=it.xs/100,D=tx.firstElementChild;if(D){D.style.width=100/q+'%';D.style.transformOrigin='0 0';D.style.transform=`scaleX(${q})`}}if(wordy(it))tx.addEventListener('keydown',ev=>{if(ev.key==='Tab'&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey&&!ev.shiftKey){ev.preventDefault();document.execCommand('insertText',false,'\t');return}if(ev.key==='Tab'&&ev.shiftKey&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey){ev.preventDefault();const{t,o:[a,b]}=epRead();if(a===b&&t[a-1]==='\t')document.execCommand('delete');return}if((ev.ctrlKey||ev.metaKey)&&!ev.shiftKey&&/^[biu]$/i.test(ev.key)){ev.preventDefault();ev.stopPropagation();rangeFormat(ev.key.toLowerCase())}})}
  if(r==null){sixFine(tx,at);typCols(tx,at);typDrop(tx,at,it,from)}if(from)storyHide(tx,from);
  if(ink0&&!tx.classList.contains('typdc')){const b=inkY(tx),q=r==null?tx.firstElementChild:tx,d=b&&b[0]===ink0[0]?(ink0[1]-b[1])/(el.getBoundingClientRect().height/el.offsetHeight||1):0;if(q&&Math.abs(d)>.15&&Math.abs(d)<(it.h||0)){q.style.position='relative';q.style.top=d.toFixed(2)+'px'}}
  if(r!=null){tx.addEventListener('keydown',cellKey);paintCells(it)}
  if(r!=null)tx.addEventListener('keydown',ev=>{if(!(ev.ctrlKey||ev.metaKey)||ev.altKey)return;const K=ev.key.toLowerCase(),go=f=>{ev.preventDefault();ev.stopPropagation();f()};if(!ev.shiftKey&&/^[biu]$/.test(K))return go(()=>rangeFormat(K));if(ev.code==='Equal')return go(()=>rangeFormat('v',ev.shiftKey?'sup':'sub'));if(!ev.shiftKey&&K==='k')return go(ACT.hyperlink)});
  tx.spellcheck=true;window.LISTMS=undefined;
  tx.contentEditable='plaintext-only';if(tx.contentEditable!=='plaintext-only')tx.contentEditable='true';
  tx.addEventListener('blur',finishEdit,{once:true});
  if(r==null&&(at.link||from))storyWire(tx);
  if(tx.querySelector('.epar'))epWire(tx);else undoWire(tx);
  tx.addEventListener('input',markOverflow);tx.addEventListener('input',autoCorrect);tx.addEventListener('input',autoList);
  tx.focus();const rg=document.createRange();rg.selectNodeContents(tx);const s=getSelection();s.removeAllRanges();s.addRange(rg);
  renderSel();renderProps();status();
}
/* web and email addresses in words */
const ADRE=/(?:https?:\/\/|www\.)[^\s<>"“”«»]+|[A-Z0-9._%+'-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[A-Z]{2,}/gi;
function addrs(t){const o=[];for(const m of String(t||'').matchAll(ADRE)){let w=m[0].replace(/[.,;:!?'’]+$/,'');while(/\)$/.test(w)&&!w.includes('('))w=w.slice(0,-1);const web=/^(https?:|www\.)/i.test(w);if(web&&!/^(?:https?:\/\/)?[^\s\/@]+\.[a-z0-9]{2,}/i.test(w)&&!/^https?:\/\/localhost/i.test(w))continue;o.push({a:m.index,b:m.index+w.length,w,u:web?(/^https?:/i.test(w)?w:'https://'+w):'mailto:'+w})}return o}
function autoLink(it,old){if(SET.aclink===false||it.type!=='text'&&it.type!=='shape'||it.href||it.warp)return;const had=new Set(addrs(old).map(x=>x.w));for(const x of addrs(it.text)){if(had.has(x.w)||(it.fmt||[]).some(f=>f[2].lk&&f[0]<x.b&&f[1]>x.a))continue;putLink(it,x.a,x.b,x.u)}}
function ordSup(it,old){if(SET.autocorrect===false||SET.acord===false)return;const re=/\b(\d+)(st|nd|rd|th)\b/gi,had=new Set(String(old||'').match(re)||[]);let m,hit=false;const t=it.text||'';
  while((m=re.exec(t))){if(had.has(m[0]))continue;const n=+m[1],sf=n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th';if(sf!==m[2].toLowerCase())continue;const a=m.index+m[1].length,b=a+2;if(styleAt(it,a).v)continue;fmtRange(it,a,b,'v','sup');hit=true}return hit}
const PHT='Type your text here';/* a new box left without words is empty; the hint shows on screen only */
function finishEdit(){
  if(!editing)return;const E=editing;editing=null;if(typeof PEND!=='undefined')PEND=null;writeEdit(E,E.ch===E.tx.innerHTML);if(E.w0!=null)try{frmFollow(E)}catch(e){console.warn('follow',e)}{const q=E.r==null&&find(E.id);if(q&&q.type==='text'&&!q.warp){if(q.text===PHT){q.text='';delete q.fmt;q.ph=1}else if(q.text)delete q.ph}}changed();const it=E.r!=null&&find(E.id);if(it?.type==='table'&&String(it.cells[E.r]?.[E.c]??'')!==E.t0){const w=it.y+it.h;if(growCell(it,E.r,E.c,E.need)){changed();roomOffer(it,w)}}}
/* put the typed words in the publication, typing goes on */
function commitEdit(){if(!editing||editing.ch===editing.tx.innerHTML)return;writeEdit(editing);if(editing)editing.ch=editing.tx.innerHTML}
/* keep the words being typed as well: a copy of the publication gets them, so typing and Undo do not notice */
let keepT=0;
function keepTyping(){clearTimeout(keepT);keepT=0;const E=editing;if(!E||!docOpen||DOCSWAP)return;const h=E.tx.innerHTML;if(h===E.ch||h===E.kp)return;E.kp=h;
  const K=[doc,lastEditSel,lastCaret,lastCellSel];try{doc=SPBIG?cloneS(doc):clone(doc);writeEdit({...E,quiet:1});clearTimeout(saveT);saveT=0;const Q=SPBIG&&(Date.now()-SPLAST<60000||spBusy())?spParts(doc):null;if(!Q||!spSlim(Q,Date.now()))persist()}catch(e){console.warn('keep',e)}finally{[doc,lastEditSel,lastCaret,lastCellSel]=K}}
document.addEventListener('input',()=>{if(editing&&!keepT)keepT=setTimeout(keepTyping,4000)});
addEventListener('pagehide',()=>{keepTyping();flushWork();spLeave()});document.addEventListener('visibilitychange',()=>{if(document.hidden){keepTyping();flushWork()}});
function writeEdit(E,skip){const{id,r,c,tx}=E;
  const it=find(id);let v,nf=null;
  if(it&&r==null&&wordy(it)){const w=walkRich(tx,true);v=w.text.replace(/\n$/,'');for(let i=0;i<w.st.length;i++)if(w.st[i]?.io){w.st[i]=w.text[i]==='\uFFFC'?{io:w.st[i].io}:{...w.st[i],io:''}}nf=packFmt(w.st.slice(0,v.length),it)||false;const so=selOffsetsIn(tx);if(so&&so[0]<so[1])lastEditSel={id,a:so[0],b:so[1],t:Date.now()};else if(so){lastCaret={id,a:so[0],b:so[1],t:Date.now()};if(lastEditSel?.id===id)lastEditSel=null}}
  else if(it&&r!=null){const w=walkRich(tx,true),Z=cellStyle(it,r,c);v=w.text.replace(/\n$/,'');nf=onlyCellK(packFmt(w.st.slice(0,v.length).map(o=>o&&Z.u&&!o.u?{...o,u:Z.u}:o),Z))||false;const so=selOffsetsIn(tx);if(so&&so[0]<so[1])lastCellSel={id,r,c,a:so[0],b:so[1],t:Date.now()}}
  else v=tx.innerText.replace(/\n$/,'');
  if(it){const old=r==null?it.text:it.cells[r][c],FK=f=>JSON.stringify((f||[]).map(([a,b,o])=>[a,b,Object.keys(o).sort().map(k=>[k,o[k]])])),fch=nf!==null&&FK(nf)!==FK(r==null?it.fmt:cellFmtOf(it,r,c));if(!skip&&(old!==v||fch)){if(!E.quiet)saveState();E.w0??=old;if(r==null){it.text=v;if(nf!==null){if(nf)it.fmt=nf;else delete it.fmt}if(it.type==='text'&&it.rtl==null&&rtlish(v)&&!rtlish(old))setRtl(it,true);if(old!==v){ordSup(it,old);autoLink(it,old)}}else{it.cells[r][c]=v;{const K=r+','+c,f=it.cfm?.[K]?.f;if(f&&v){const A=fmtArr(v,nf||null);for(const o of A)if(!o.f)o.f=f;nf=onlyCellK(packFmt(A,cellStyle(it,r,c)));delete it.cfm[K].f}}setCellFmt(it,r,c,nf||null);if(old!==v)autoLink(cellIt(it,r,c),old)}}}
}
FPRUN['04-page']='1.627.0';
