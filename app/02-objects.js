/* FreePub: Objects on the page: shapes, borders, fills, WordArt paths */
/* ---------- items ---------- */
const TXT={font:'Arimo',size:11,color:'#111111',b:false,i:false,u:false,align:'left'};
function make(type,o={}){
  if(type==='rect'||type==='ellipse'){o={...o,shape:type==='ellipse'?'ellipse':(o.r>0?'rrect':'rect')};type='shape'}
  const base={id:uid(),type};
  const d={
    text:{...TXT,text:'Type your text here',valign:'top',lh:1.2,pad:3,fill:'',stroke:'',sw:1,dash:'solid',rot:0,op:100,shadow:false},
    rect:{fill:'#ffffff',stroke:'#111111',sw:1,dash:'solid',r:0,rot:0,op:100,shadow:false},
    ellipse:{fill:'#ffffff',stroke:'#111111',sw:1,dash:'solid',rot:0,op:100,shadow:false},
    line:{stroke:'#111111',sw:1,dash:'solid',shadow:false},
    shape:{...TXT,shape:'rect',text:'',align:'center',valign:'middle',lh:1.2,pad:6,fill:'#ffffff',stroke:'#111111',sw:1,dash:'solid',r:0,rot:0,op:100,shadow:false,wrap:'none',wd:6},
    image:{src:'',iw:1,ih:1,fit:'contain',ic:null,mask:'',r:0,cmode:'',tint:'#00704f',bri:0,con:0,tkey:'',tol:12,psrc:'',stroke:'',sw:1,dash:'solid',rot:0,op:100,shadow:false,wrap:'square',wd:6},
    table:{...TXT,size:10,rows:4,cols:3,colW:[],cells:[],valign:'middle',lh:1.2,pad:3,fill:'',stroke:'#111111',sw:.75,head:true,headFill:'#dff5ea',headColor:'#111111',rot:0,op:100},
    memo:{text:'',nc:'#fff3a3',auth:'',dt:'',rot:0,op:100},
    chart:{ck:'col',rows:[['Mon',12],['Tue',19],['Wed',8],['Thu',15],['Fri',22]],ctitle:'',showv:true,onec:true,cfont:'Arimo',csz:9,ctc:'#333333',fill:'',stroke:'',sw:1,rot:0,op:100},
    icon:{icon:'star',stroke:'#111111',sw:2,fill:'',rot:0,op:100,shadow:false},
    code:{kind:'qr',value:'https://example.com',color:'#111111',bg:'#ffffff',showText:true,rot:0,op:100},
    field:{...TXT,size:10,kind:'text',name:'',value:'',opts:'Option 1, Option 2, Option 3',opt:'',req:false,fill:'#f1f5ff',stroke:'#7d8aa6',sw:.75,dash:'solid'}
  }[type];
  const it={...base,...d,...o};
  if(type==='shape'&&!o.text&&!o.pm&&o.tin==null)it.tin=1;
  if(type==='table'){
    if(!it.colW.length)it.colW=Array(it.cols).fill(1/it.cols);
    if(!it.cells.length)it.cells=Array.from({length:it.rows},(_,r)=>Array.from({length:it.cols},(_,c)=>r===0&&it.head?'Heading '+(c+1):''));
  }
  if(type==='field'){
    if(it.kind==='sig'){it.fill='';it.stroke='#111111'}
    if(it.kind==='list'&&!it.opts)it.opts='Option 1, Option 2, Option 3';
    if(it.kind==='btn'){if(!it.bact)it.bact='reset';if(!it.blab)it.blab='Clear form';if(!it.fill)it.fill='#e8eef6';if(!it.stroke)it.stroke='#5b6b80';it.align='center'}
    if(it.kind==='radio'){if(!it.name)it.name='Choice';if(!it.opt)it.opt='Option '+(P().items.filter(i=>i.kind==='radio'&&i.name===it.name).length+1)}
    if(!it.name)it.name=uniqueName(FK[it.kind].replace(/[^A-Za-z]/g,''));
  }
  return it;
}
function uniqueName(b){const all=new Set([...doc.pages,...(doc.master?allM():[])].flatMap(p=>p.items.filter(i=>i.type==='field').map(i=>i.name)));let n=1;while(all.has(b+n))n++;return b+n}
const fieldNames=()=>new Set([...doc.pages,...(doc.master?allM():[])].flatMap(p=>p.items.filter(i=>i.type==='field').map(i=>i.name)));
const NAMEREF=['sifn','vmatch','cage','cd2','cpif','cpsrc','dsig'];
/* give copied objects new ids and free names, and point every link between them at the copies.
   Boxes that shared a name still share one. page: a whole page was copied, so option groups always get their own name */
function storySnip(items,mark){const set=new Set(items.map(i=>i.id));for(const c of items){if(c.type!=='text')continue;if(c._sc){delete c._sc;continue}if(mark)c._sc=1;const src=findAny(c.id)?.it;if(!src||src.type!=='text'||src===c)continue;const p=findPrev(c.id);if(!p&&!src.link||p&&set.has(p.it.id))continue;
  let e=src,n=0;while(e.link&&set.has(e.link)&&n++<400){const x=findAny(e.link)?.it;if(!x)break;e=x}if(!p&&!e.link)continue;const hd=storyHead(src),a=storyFrom(src,hd),nx=e.link&&findAny(e.link)?.it,z=nx?storyFrom(nx,hd):null;if(a==null){if(p){c.text='';delete c.fmt}continue}const T=String(hd.text||''),b=z??T.length,F=fmtArr(T,hd.fmt).slice(a,b);let t=T.slice(a,b).replace(/\s+$/,'');F.length=t.length;c.text=t;const f=packFmt(F.map(x=>x||{}),c);if(f)c.fmt=f;else delete c.fmt;if(p)for(const k of['list','lb','lnf','li','fi','ind','sa','sb'])if(hd[k]!=null&&c[k]==null)c[k]=hd[k]}return items}
/* paragraph styles come along when objects are copied into another publication. STSEEN = styles of everything opened or copied so far */
const STSEEN=new Map();
const stySeen=L=>{for(const s of L||[])if(s?.name)STSEEN.set(s.name,clone(s))};
const styIn=its=>{const S=new Set();for(const it of its){const f=o=>{if(o?.style)S.add(o.style);if(o?.pst)S.add(o.pst);if(typeof o?.st==='string')S.add(o.st);if(Array.isArray(o?.fmt))for(const q of o.fmt)if(q[2]?.pst)S.add(q[2].pst)};f(it);if(it.type==='table')for(const k in it.cfm||{})f(it.cfm[k])}return[...S]};
function styBring(its){for(const n of styIn(its))if(STSEEN.has(n)&&!(doc.styles=doc.styles||[]).some(s=>s.name===n))doc.styles.push(clone(STSEEN.get(n)))}
function remapCopies(items,{page=false}={}){styBring(items);storySnip(items);const IM={},GM={},NM=new Map(),have=fieldNames(),taken=new Set(have),RC={},bms=new Set(allBookmarks().map(b=>b.name)),grp=g=>GM[g]||(GM[g]=uid());
  for(const c of items)if(c.type==='field'){taken.add(c.name);if(c.kind==='radio')RC[c.name]=(RC[c.name]||0)+1}
  for(const c of items){const o=c.id;c.id=uid();IM[o]=c.id;if(c.g)c.g=grp(c.g);if(c.gi)c.gi=String(c.gi).split(' ').map(grp).join(' ');if(c.tlim)c.tlim={...c.tlim,g:grp('t'+c.tlim.g)};if(c.bm&&bms.has(c.bm))delete c.bm;
    if(c.type==='field'&&have.has(c.name)&&(c.kind!=='radio'||page||RC[c.name]>1)){if(!NM.has(c.name)){const b=String(c.name||'').replace(/\d+$/,'')||'Field';let n=1;while(taken.has(b+n))n++;taken.add(b+n);NM.set(c.name,b+n)}c.name=NM.get(c.name)}else if(c.type==='field'&&c.kind==='radio'&&have.has(c.name)&&allFields().some(f=>f.kind==='radio'&&f.name===c.name&&f.opt===c.opt)){const o=frmOpt(c.name);if(String(c.tip||'').endsWith(': '+c.opt))c.tip=c.tip.slice(0,-String(c.opt).length)+o;c.opt=o;delete c.value}}
  for(const c of items){if(c.inl){if(IM[c.inl])c.inl=IM[c.inl];else{delete c.inl;if(c.wrap==='inline')c.wrap='none'}}if(c.type==='text'&&c.fmt&&c.fmt.some(f=>f[2].io)){const L=c.fmt.filter(f=>f[2].io&&!IM[f[2].io]).map(f=>f[0]).sort((a,b)=>b-a);for(const f of c.fmt)if(f[2].io&&IM[f[2].io])f[2]={...f[2],io:IM[f[2].io]};for(const i of L)cutChar(c,i)}
    if(c.link){if(IM[c.link])c.link=IM[c.link];else delete c.link}
    for(const k of ['c1','c2'])if(c[k]){if(IM[c[k].id])c[k]={...c[k],id:IM[c[k].id]};else delete c[k]}
    for(const k of NAMEREF)if(c[k]&&NM.has(c[k]))c[k]=NM.get(c[k]);
    if(c.cfx)c.cfx=c.cfx.replace(/\[\s*([^\]]+?)\s*\]/g,(m,n)=>NM.has(n)?'['+NM.get(n)+']':m);
    if(Array.isArray(c.cids))c.cids=c.cids.map(x=>IM[x]||x);
    if(Array.isArray(c.mrows))c.mrows=c.mrows.map(r=>r.map(x=>IM[x]).filter(Boolean)).filter(r=>r.length);
    if(c.mhid){if(IM[c.mhid])c.mhid=IM[c.mhid];else delete c.mhid}}
  return IM}
const remapRdo=(p,IM)=>{if(Array.isArray(p.rdo))p.rdo=p.rdo.map(x=>IM[x]).filter(Boolean)};
function box(it){
  if(it.type==='line')return{x:Math.min(it.x1,it.x2),y:Math.min(it.y1,it.y2),w:Math.abs(it.x2-it.x1),h:Math.abs(it.y2-it.y1)};
  return{x:it.x,y:it.y,w:it.w,h:it.h};
}
function moveBy(it,dx,dy){if(it.type==='line'){it.x1+=dx;it.x2+=dx;it.y1+=dy;it.y2+=dy}else{it.x+=dx;it.y+=dy}}
function union(bs){const x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y));return{x,y,w:Math.max(...bs.map(b=>b.x+b.w))-x,h:Math.max(...bs.map(b=>b.y+b.h))-y}}
const DASHP={dashed:[4,3],dotted:[1,2],sqdot:[1,1],dashdot:[4,3,1,3],long:[8,3],longdot:[8,3,1,3],longdotdot:[8,3,1,3,1,3],dot:[1,3],sysdash:[3,1],sysdd:[3,1,1,1],sysddd:[3,1,1,1,1,1]},
  /* round and square ends stick out by half a line at each end, so the pieces get that much shorter */dashArr=it=>(DASHP[it.dash]||[]).map((v,i)=>it.lcap?i%2?v+1:Math.max(.001,v-1):v).map(v=>v*it.sw);
const capOn=it=>it.lcap&&(it.dash&&it.dash!=='solid'||it.open),capA=it=>capOn(it)?` stroke-linecap="${it.lcap==='round'?'round':'square'}"`:'';
/* sizes of arrowheads: width and length, S M or L */
const AZN={S:0,M:1,L:2},AZOF=(it,w)=>{const z=it['az'+w];return/^[SML]{2}$/.test(z||'')?z:{S:'SS',L:'LL'}[it.ahs]||'MM'},AHS=[['','None'],['arrow','Arrow'],['stealth','Stealth arrow'],['open','Open arrow'],['diamond','Diamond'],['circle','Dot']],AZS=[['SS','Narrow, short'],['SM','Narrow'],['SL','Narrow, long'],['MS','Short'],['MM','Medium'],['ML','Long'],['LS','Wide, short'],['LM','Wide'],['LL','Large']];
/* dash, ends, corners and arrows from the numbers of an old Office line */
const msoLn=(q,line)=>{const o={},d=PDASH[q(0x1CE)|0],c=PCMP[q(0x1CD)|0],e=q(0x1D7),j=q(0x1D6),z=(a,b)=>['S','M','L'][q(a)??1]+['S','M','L'][q(b)??1];if(d&&d!=='solid')o.dash=d;if(c)o.cmp=c;if((e===0||e===1)&&(line||o.dash))o.lcap=e?'square':'round';if(j===0||j===1)o.lnj=j?'miter':'bevel';{const a=PARR[q(0x1D0)|0],b=PARR[q(0x1D1)|0];if(a){o.ah1=a;o.az1=z(0x1D2,0x1D3)}if(b){o.ah2=b;o.az2=z(0x1D4,0x1D5)}}return o};
/* the shadow of the letters: tsh with its own direction, blur and colour in tshd; the shadow of a box with no fill and no line falls from its words too, as in Publisher */
/* a frame round words with nothing behind them: the line and the words both have a shadow */
const frameSh=it=>!!it.shadow&&it.type==='text'&&!!it.stroke&&+it.sw>0&&!it.fill&&!it.grad&&!it.pat&&!it.fpic&&!(it.bart&&it.bart.art)&&!it.bsd&&!it.cmp;
const wordSh=it=>!!it.shadow&&it.type==='text'&&!it.fill&&!it.stroke&&!it.grad&&!it.pat&&!it.fpic&&!(it.bart&&it.bart.art)&&!!String(it.text||'').trim(),
  tshOf=it=>it.tsh?{x:2,y:2,b:0,c:'#000000',o:35,...(it.tshd?shdNum(it.tshd,2):{})}:wordSh(it)||frameSh(it)?shdOf(it):null,tshPic=it=>(tshOf(it)?.b||0)>0&&it.type==='text'&&!it.vert,
  tshCol=S=>S.c+Math.round(S.o*2.55).toString(16).padStart(2,'0'),tshCss=S=>`${S.x}px ${S.y}px ${S.b}px ${tshCol(S)}`,tshP=it=>{const S=tshOf(it);return!S||tshPic(it)?[]:[{dx:S.x,dy:S.y,sh:true,sc:S.c,so:S.o/100}]};
const embD=it=>Math.max(.5,Math.min(2,(+it.size||12)*.03)),embCss=it=>{const d=embD(it),a=[],S=tshOf(it);if(S&&!tshPic(it))a.push(tshCss(S));if(it.temb==='emboss')a.push(`${-d}px ${-d}px 0 #ffffff`,`${d}px ${d}px 0 #00000073`);else if(it.temb==='engrave')a.push(`${-d}px ${-d}px 0 #00000073`,`${d}px ${d}px 0 #ffffff`);return a.length?`text-shadow:${a.join(',')};`:''};
const embPasses=it=>{const d=embD(it);return it.temb==='emboss'?[{dx:-d,dy:-d,sh:true,sc:'#ffffff',so:1},{dx:d,dy:d,sh:true,so:.45}]:it.temb==='engrave'?[{dx:-d,dy:-d,sh:true,so:.45},{dx:d,dy:d,sh:true,sc:'#ffffff',so:1}]:[]};
const fontCss=it=>`font-family:${tyFont(it.font,it.ty).css};${tyCss(it.ty)}font-size:${it.size}px;color:${it.color};font-weight:${it.b?700:400};font-style:${it.i?'italic':'normal'};text-decoration:${ulDec(it.u)};${it.rtl?'direction:rtl;':''}text-align:${it.align==='distribute'?'justify;text-align-last:justify':it.align};line-height:${+it.lhx>0?it.lhx+'px':it.lh||1.2};${it.tol?`-webkit-text-stroke:${+it.tow||1}px ${it.tol};`:''}${embCss(it)}${tgrCss(it)}`;
/* a border on some sides only: bsd holds the letters of the sides that have a line */
const SIDES=[['t','Top'],['b','Bottom'],['l','Left'],['r','Right']],sidesOf=it=>it.stroke&&typeof it.bsd==='string'&&/^[tblr]{1,3}$/.test(it.bsd)&&(it.type==='text'||it.type==='image'&&!it.mask||it.type==='shape'&&it.shape==='rect')?it.bsd:'';
const sideLn=(q,w,h)=>({t:[0,0,w,0],b:[0,h,w,h],l:[0,0,0,h],r:[w,0,w,h]})[q];
/* double, triple, thick and thin borders: parts are [middle, width] as shares of the whole weight, + = outside */
const CMPB={double:[[1/3,1/3],[-1/3,1/3]],triple:[[5/12,1/6],[0,1/3],[-5/12,1/6]],thickthin:[[.2,.6],[-.4,.2]],thinthick:[[.4,.2],[-.2,.6]]};
const cmpK=it=>it.cmp&&CMPB[it.cmp]&&it.stroke&&+it.sw>0&&!sidesOf(it)&&(it.type==='text'||it.type==='image'&&!it.mask&&!(it.r>0)||it.type==='shape'&&!SHAPES[it.shape]?.[2])?CMPB[it.cmp]:null;
/* the same for a border on some sides only: [middle in from the edge, width] */
const cmpS=it=>it.cmp&&CMPB[it.cmp]&&it.stroke&&+it.sw>=1&&it.type!=='shape'&&sidesOf(it)?CMPB[it.cmp].map(([m,w])=>[(.5-m)*it.sw,Math.max(.1,w*it.sw)]):null;
/* a closed outline moved out by d (in when it is less than 0) */
function offRing(R,d,sg){const P=R.filter((p,i)=>{const q=R[(i+1)%R.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.01}),n=P.length;if(n<3||!d)return R;return P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n];let ux=p[0]-a[0],uy=p[1]-a[1],vx=b[0]-p[0],vy=b[1]-p[1];const lu=Math.hypot(ux,uy),lv=Math.hypot(vx,vy);ux/=lu;uy/=lu;vx/=lv;vy/=lv;let nx=uy+vy,ny=-ux-vx;const l=Math.hypot(nx,ny);if(l<.05)return[p[0]+uy*d*sg,p[1]-ux*d*sg];nx/=l;ny/=l;const k=Math.max(.35,nx*uy-ny*ux);return[p[0]+nx*d*sg/k,p[1]+ny*d*sg/k]})}
function cmpRings(it){const C=cmpK(it);if(!C)return[];const W=it.type==='shape'?+it.sw:Math.min(+it.sw,it.w/2,it.h/2),q=W/2,R=it.type==='shape'?ringsOf(it):[[[q,q],[it.w-q,q],[it.w-q,it.h-q],[q,it.h-q]]];let ar=0;R.forEach(r=>{let a=0;r.forEach((p,i)=>{const n=r[(i+1)%r.length];a+=p[0]*n[1]-n[0]*p[1]});if(Math.abs(a)>Math.abs(ar))ar=a});const sg=ar<0?-1:1;return C.map(([o,w])=>({w:Math.max(.1,w*W),d:ringsD(R.map(r=>offRing(r,o*W,sg)))}))}
/* dashed borders on screen: the same dashes as in the PDF */
const dashImg=it=>{const D=dashArr(it),w=+it.w,h=+it.h,s=Math.min(+it.sw||1,w/2,h/2),CK=cmpK(it),SC=cmpS(it);if(!CK&&!SC&&!(s>1&&sidesOf(it))&&!D.length&&!(s%1)||it.r>0||!(w>0&&h>0)||it.type==='ellipse'||it.type==='field'&&/^(radio|btn)$/.test(it.kind))return'';const S=sidesOf(it),q=s/2,A=` fill='none' stroke='${/^#[0-9a-f]{3,8}$/i.test(it.stroke)?it.stroke:'#111111'}' stroke-width='${s}' stroke-dasharray='${D.join(' ')||'none'}'`,sides={t:`M0 ${q}H${w}`,b:`M0 ${h-q}H${w}`,l:`M${q} 0V${h}`,r:`M${w-q} 0V${h}`},d=S?[...S].map(k=>sides[k]).join(''):`M${q} ${h-q}V${q}H${w-q}V${h-q}Z`;
  return`border-image:url(data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w*8}' height='${h*8}' viewBox='0 0 ${w} ${h}'>${CK?cmpRings(it).map(q=>`<path d='${q.d}'${A.replace(/stroke-width='[^']*'/,`stroke-width='${q.w}'`)}/>`).join(''):SC?SC.flatMap(([m,z])=>[...S].map(k=>`<path d='${{t:`M0 ${m}H${w}`,b:`M0 ${h-m}H${w}`,l:`M${m} 0V${h}`,r:`M${w-m} 0V${h}`}[k]}'${A.replace(/stroke-width='[^']*'/,`stroke-width='${z}'`)}/>`)).join(''):`<path d='${d}'${A}/>`}</svg>`).replace(/'/g,'%27')}) ${Math.max(1,Math.floor(s))*8} / ${Math.max(1,Math.floor(s))}px;`};
const bord=it=>it.stroke?bord0(it)+dashImg(it):'';
const bord0=it=>it.stroke?sidesOf(it)?`border:${it.sw}px ${{dotted:'dotted',sqdot:'dotted',solid:'solid'}[it.dash||'solid']||'dashed'};border-color:${['t','r','b','l'].map(q=>sidesOf(it).includes(q)?it.stroke:'transparent').join(' ')};background-clip:border-box;`:`border:${it.sw}px ${{dotted:'dotted',sqdot:'dotted',solid:'solid'}[it.dash||'solid']||'dashed'} ${it.stroke};`:'';
const VA={top:'flex-start',middle:'center',bottom:'flex-end'};
/* ---------- shape geometry ---------- */
const TAU=Math.PI*2;
const ell=(cx,cy,rx,ry,n=96,a0=0,a1=TAU)=>{const o=[];const full=Math.abs(a1-a0-TAU)<1e-9;for(let i=0;i<(full?n:n+1);i++){const a=a0+(a1-a0)*i/n;o.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return o};
/* the edge of a cloud: eleven arcs, as in Office */
const CLOUD=(()=>{let x=3900,y=14370;const o=[];for(const[a,b,s,v]of[[6753,9190,-11429249,7426832],[5333,7267,-8646143,5396714],[4365,5945,-8748475,5983381],[4857,6595,-7859164,7034504],[5333,7273,-4722533,6541615],[6775,9220,-2776035,7816140],[5785,7867,37501,6842000],[6752,9215,1347096,6910353],[7720,10543,3974558,4542661],[4360,5918,-16496525,8804134],[4345,5945,-14809710,9151131]]){const at=d=>{const t=d/60000*Math.PI/180,k=Math.floor((t+Math.PI)/TAU),u=t-k*TAU;return Math.atan2(a*Math.sin(u),b*Math.cos(u))+k*TAU},t0=at(s),t1=at(s+v),cx=x-a*Math.cos(t0),cy=y-b*Math.sin(t0);for(let i=0;i<16;i++){const t=t0+(t1-t0)*i/16;o.push([Math.max(0,Math.min(1,(cx+a*Math.cos(t))/43200)),Math.max(0,Math.min(1,(cy+b*Math.sin(t))/43200))])}x=cx+a*Math.cos(t1);y=cy+b*Math.sin(t1)}return o})();
const fitBox=(pts,w,h)=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),sx=w/((Math.max(...xs)-x0)||1),sy=h/((Math.max(...ys)-y0)||1);return pts.map(([x,y])=>[(x-x0)*sx,(y-y0)*sy])};
const NP=(pts,w,h)=>pts.map(([x,y])=>[x*w,y*h]);
const star=(n,ir,w,h)=>fitBox(Array.from({length:n*2},(_,i)=>{const a=-Math.PI/2+Math.PI*i/n,r=i%2?ir:1;return[Math.cos(a)*r,Math.sin(a)*r]}),w,h);
const regp=(n,w,h)=>fitBox(Array.from({length:n},(_,i)=>{const a=-Math.PI/2+TAU*i/n;return[Math.cos(a),Math.sin(a)]}),w,h);
function rrectPts(w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));if(!r)return[[0,0],[w,0],[w,h],[0,h]];const o=[],q=Math.PI/2;
  for(const[cx,cy,a] of [[w-r,r,-q],[w-r,h-r,0],[r,h-r,q],[r,r,2*q]])for(let i=0;i<=12;i++){const t=a+q*i/12;o.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}return o}
const arrowR=(w,h)=>{const hl=Math.min(w*.5,h);return[[0,.25*h],[w-hl,.25*h],[w-hl,0],[w,h/2],[w-hl,h],[w-hl,.75*h],[0,.75*h]]};
const SHAPES={
  rect:['Rectangle',(w,h)=>[[[0,0],[w,0],[w,h],[0,h]]]],
  rrect:['Rounded rectangle',(w,h,it)=>[rrectPts(w,h,it&&it.r!=null&&it.r>0?it.r:Math.min(w,h)*.15)]],
  ellipse:['Oval',(w,h)=>[ell(w/2,h/2,w/2,h/2)]],
  triangle:['Triangle',(w,h)=>[[[w/2,0],[w,h],[0,h]]]],
  rtriangle:['Right triangle',(w,h)=>[[[0,0],[w,h],[0,h]]]],
  diamond:['Diamond',(w,h)=>[[[w/2,0],[w,h/2],[w/2,h],[0,h/2]]]],
  parallelogram:['Parallelogram',(w,h)=>{const k=Math.min(w*.25,h*.5);return[[[k,0],[w,0],[w-k,h],[0,h]]]}],
  trapezoid:['Trapezoid',(w,h)=>{const k=Math.min(w*.25,h*.5);return[[[k,0],[w-k,0],[w,h],[0,h]]]}],
  pentagon:['Pentagon',(w,h)=>[regp(5,w,h)]],
  hexagon:['Hexagon',(w,h)=>{const k=Math.min(w*.25,h*.5);return[[[k,0],[w-k,0],[w,h/2],[w-k,h],[k,h],[0,h/2]]]}],
  octagon:['Octagon',(w,h)=>{const k=Math.min(w,h)*.29;return[[[k,0],[w-k,0],[w,k],[w,h-k],[w-k,h],[k,h],[0,h-k],[0,k]]]}],
  plus:['Cross',(w,h)=>{const a=w*.33,b=h*.33;return[[[a,0],[w-a,0],[w-a,b],[w,b],[w,h-b],[w-a,h-b],[w-a,h],[a,h],[a,h-b],[0,h-b],[0,b],[a,b]]]}],
  frame:['Frame',(w,h)=>{const t=Math.min(w,h)*.12;return[[[0,0],[w,0],[w,h],[0,h]],[[t,t],[t,h-t],[w-t,h-t],[w-t,t]]]}],
  donut:['Donut',(w,h)=>[ell(w/2,h/2,w/2,h/2),ell(w/2,h/2,w*.3,h*.3).reverse()]],
  star4:['4-point star',(w,h)=>[star(4,.38,w,h)]],
  star5:['5-point star',(w,h)=>[star(5,.4,w,h)]],
  star6:['6-point star',(w,h)=>[star(6,.55,w,h)]],
  star8:['8-point star',(w,h)=>[star(8,.65,w,h)]],
  seal:['Seal',(w,h)=>[star(24,.85,w,h)]],
  arrowR:['Right arrow',(w,h)=>[arrowR(w,h)]],
  arrowL:['Left arrow',(w,h)=>[arrowR(w,h).map(([x,y])=>[w-x,y])]],
  arrowU:['Up arrow',(w,h)=>[arrowR(h,w).map(([x,y])=>[y,h-x])]],
  arrowD:['Down arrow',(w,h)=>[arrowR(h,w).map(([x,y])=>[y,x])]],
  arrowLR:['Left-right arrow',(w,h)=>{const k=Math.min(w*.3,h);return[[[0,h/2],[k,0],[k,.25*h],[w-k,.25*h],[w-k,0],[w,h/2],[w-k,h],[w-k,.75*h],[k,.75*h],[k,h]]]}],
  chevron:['Chevron',(w,h)=>{const k=Math.min(w*.4,h*.5);return[[[0,0],[w-k,0],[w,h/2],[w-k,h],[0,h],[k,h/2]]]}],
  homeplate:['Pentagon arrow',(w,h)=>{const k=Math.min(w*.4,h*.5);return[[[0,0],[w-k,0],[w,h/2],[w-k,h],[0,h]]]}],
  callout:['Speech bubble',(w,h)=>[NP([[0,0],[1,0],[1,.75],[.42,.75],[.22,1],[.27,.75],[0,.75]],w,h)]],
  ocallout:['Oval speech bubble',(w,h)=>{const pts=[];for(let i=0;i<96;i++){const a=TAU*i/96,deg=a*180/Math.PI;if(deg>100&&deg<128){if(!pts.tip){pts.push([w*.18,h]);pts.tip=1}continue}pts.push([w/2+w/2*Math.cos(a),h*.4+h*.4*Math.sin(a)])}return[pts.slice()]}],
  heart:['Heart',(w,h)=>[fitBox(Array.from({length:120},(_,i)=>{const t=TAU*i/120;return[16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]}),w,h)]],
  lightning:['Lightning bolt',(w,h)=>[NP([[.38,0],[.66,0],[.52,.34],[.78,.34],[.26,1],[.4,.5],[.16,.5]],w,h)]],
  moon:['Moon',(w,h)=>[[...ell(w,h/2,w,h/2,48,Math.PI/2,Math.PI*1.5),...ell(w,h/2,w*.45,h/2,48,Math.PI*1.5,Math.PI/2)]]],
  cloud:['Cloud',(w,h)=>[CLOUD.map(([x,y])=>[x*w,y*h])]],
  wave:['Wave',(w,h)=>{const top=[],bot=[];for(let i=0;i<=40;i++){const x=w*i/40;top.push([x,h*.12+h*.12*Math.sin(TAU*i/40)]);bot.push([x,h*.88+h*.12*Math.sin(TAU*i/40)])}return[[...top,...bot.reverse()]]}],
  tear:['Teardrop',(w,h)=>[[[w,0],...ell(w/2,h/2,w/2,h/2,72,0,Math.PI*1.5)]]],
  star12:['12-point star',(w,h)=>[star(12,.7,w,h)]],
  star16:['16-point star',(w,h)=>[star(16,.75,w,h)]],
  arrowUD:['Up-down arrow',(w,h)=>[NP([[.5,0],[1,.25],[.7,.25],[.7,.75],[1,.75],[.5,1],[0,.75],[.3,.75],[.3,.25],[0,.25]],w,h)]],
  quadarrow:['Four-way arrow',(w,h)=>[NP([[.5,0],[.65,.15],[.57,.15],[.57,.43],[.85,.43],[.85,.35],[1,.5],[.85,.65],[.85,.57],[.57,.57],[.57,.85],[.65,.85],[.5,1],[.35,.85],[.43,.85],[.43,.57],[.15,.57],[.15,.65],[0,.5],[.15,.35],[.15,.43],[.43,.43],[.43,.15],[.35,.15]],w,h)]],
  notchR:['Notched right arrow',(w,h)=>[NP([[0,.25],[.7,.25],[.7,0],[1,.5],[.7,1],[.7,.75],[0,.75],[.15,.5]],w,h)]],
  fold:['Folded corner',(w,h)=>[NP([[0,0],[1,0],[1,.8],[.8,1],[0,1]],w,h)]],
  snip:['Snipped corners',(w,h)=>[NP([[.12,0],[.88,0],[1,.12],[1,.88],[.88,1],[.12,1],[0,.88],[0,.12]],w,h)]],
  plaque:['Plaque',(w,h)=>{const r=Math.min(w,h)*.15,pts=[];const q=(cx,cy,a0)=>{for(let i=0;i<=8;i++){const a=a0+Math.PI/2*i/8;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}};q(0,0,0);pts.reverse();const A=pts.slice();pts.length=0;q(w,0,Math.PI/2);const B=pts.slice().reverse();pts.length=0;q(w,h,Math.PI);const C=pts.slice().reverse();pts.length=0;q(0,h,Math.PI*1.5);const D=pts.slice().reverse();return[[...A,...B,...C,...D]]}],
  fterm:['Flowchart: start or end',(w,h)=>[rrectPts(w,h,Math.min(w,h)/2)]],
  fdoc:['Flowchart: document',(w,h)=>{const b=[];for(let i=0;i<=24;i++){const x=w*(1-i/24);b.push([x,h*.85+h*.1*Math.sin(TAU*(1-i/24))])}return[[[0,0],[w,0],...b]]}],
  fmanual:['Flowchart: manual input',(w,h)=>[NP([[0,.2],[1,0],[1,1],[0,1]],w,h)]],
  fprep:['Flowchart: preparation',(w,h)=>[NP([[.15,0],[.85,0],[1,.5],[.85,1],[.15,1],[0,.5]],w,h)]],
  foff:['Flowchart: off-page link',(w,h)=>[NP([[0,0],[1,0],[1,.75],[.5,1],[0,.75]],w,h)]],
  fdelay:['Flowchart: delay',(w,h)=>[[[0,0],[w/2,0],...ell(w/2,h/2,w/2,h/2,36,-Math.PI/2,Math.PI/2),[0,h]]]]
};
/* more of Publisher's ready-made shapes. A third part draws what lies on top: f = how much lighter (+) or darker (-), o = a line only. 'open' = no line round the outside, only the lines on top */
{const Q=Math.PI/2,ss=(w,h)=>Math.min(w,h),mx=(R,w)=>R.map(r=>Array.isArray(r)?r.map(([x,y])=>[w-x,y]):{...r,r:r.r.map(([x,y])=>[w-x,y])}),my=(R,h)=>R.map(r=>Array.isArray(r)?r.map(([x,y])=>[x,h-y]):{...r,r:r.r.map(([x,y])=>[x,h-y])}),tr=R=>R.map(r=>Array.isArray(r)?r.map(([x,y])=>[y,x]):{...r,r:r.r.map(([x,y])=>[y,x])});
  const mirX=k=>[(w,h,it)=>mx(SHAPES[k][1](w,h,it),w),SHAPES[k][2]&&((w,h,it)=>mx(SHAPES[k][2](w,h,it),w)),SHAPES[k][3]],mirY=k=>[(w,h,it)=>my(SHAPES[k][1](w,h,it),h),SHAPES[k][2]&&((w,h,it)=>my(SHAPES[k][2](w,h,it),h)),SHAPES[k][3]],turn=k=>[(w,h,it)=>tr(SHAPES[k][1](h,w,it)),SHAPES[k][2]&&((w,h,it)=>tr(SHAPES[k][2](h,w,it))),SHAPES[k][3]];
  const D=(name,k,f,x,open)=>{SHAPES[k]=[name,f,x,open]},M=(name,k,from,how)=>{const[a,b,c]=how(from);SHAPES[k]=[name,a,b,c]};
  const ln=(...p)=>({r:p,o:1}),sh=(f,r)=>({f,r}),n01=(f,w,h)=>f.map(p=>NP(p,w,h));
  /* rectangles with cut or round corners */
  D('One corner cut','snip1',(w,h)=>{const d=ss(w,h)/6;return[[[0,0],[w-d,0],[w,d],[w,h],[0,h]]]});
  D('Two top corners cut','snip2',(w,h)=>{const d=ss(w,h)/6;return[[[d,0],[w-d,0],[w,d],[w,h],[0,h],[0,d]]]});
  D('Opposite corners cut','snipd',(w,h)=>{const d=ss(w,h)/6;return[[[0,0],[w-d,0],[w,d],[w,h],[d,h],[0,h-d]]]});
  D('One round and one cut corner','snipr',(w,h)=>{const d=ss(w,h)/6;return[[...ell(d,d,d,d,12,2*Q,3*Q),[w-d,0],[w,d],[w,h],[0,h]]]});
  D('One round corner','round1',(w,h)=>{const d=ss(w,h)/6;return[[[0,0],...ell(w-d,d,d,d,12,-Q,0),[w,h],[0,h]]]});
  D('Two round top corners','round2',(w,h)=>{const d=ss(w,h)/6;return[[...ell(d,d,d,d,12,2*Q,3*Q),...ell(w-d,d,d,d,12,-Q,0),[w,h],[0,h]]]});
  D('Opposite round corners','roundd',(w,h)=>{const d=ss(w,h)/6;return[[...ell(d,d,d,d,12,2*Q,3*Q),[w,0],...ell(w-d,h-d,d,d,12,0,Q),[0,h]]]});
  /* basic shapes */
  D('Heptagon','heptagon',(w,h)=>[regp(7,w,h)]);
  D('Decagon','decagon',(w,h)=>[fitBox(Array.from({length:10},(_,i)=>[Math.cos(TAU*i/10),Math.sin(TAU*i/10)]),w,h)]);
  D('Dodecagon','dodecagon',(w,h)=>[fitBox(Array.from({length:12},(_,i)=>[Math.cos(TAU*(i+.5)/12),Math.sin(TAU*(i+.5)/12)]),w,h)]);
  D('Pie','pie',(w,h)=>[[[w/2,h/2],...ell(w/2,h/2,w/2,h/2,72,0,3*Q)]]);
  D('Chord','chord',(w,h)=>[ell(w/2,h/2,w/2,h/2,72,Q/2,3*Q)]);
  D('Half frame','hframe',(w,h)=>{const d=ss(w,h)/3;return[[[0,0],[w,0],[w-d*w/h,d],[d,d],[d,h-d*h/w],[0,h]]]});
  D('L-shape','lshape',(w,h)=>{const a=ss(w,h)/2;return[[[0,0],[a,0],[a,h-a],[w,h-a],[w,h],[0,h]]]});
  D('Diagonal stripe','dstripe',(w,h)=>[[[0,h/2],[w/2,0],[w,0],[0,h]]]);
  D('Can','can',(w,h)=>{const r=ss(w,h)/8;return[[...ell(w/2,r,w/2,r,32,2*Q,4*Q),...ell(w/2,h-r,w/2,r,32,0,2*Q)]]},(w,h)=>[sh(.4,ell(w/2,ss(w,h)/8,w/2,ss(w,h)/8,64))]);
  D('Cube','cube',(w,h)=>{const d=ss(w,h)/4;return[[[0,d],[d,0],[w,0],[w,h-d],[w-d,h],[0,h]]]},(w,h)=>{const d=ss(w,h)/4;return[sh(.2,[[0,d],[d,0],[w,0],[w-d,d]]),sh(-.2,[[w-d,d],[w,0],[w,h-d],[w-d,h]])]});
  D('Bevel','bevel',(w,h)=>[[[0,0],[w,0],[w,h],[0,h]]],(w,h)=>{const d=ss(w,h)/8;return[sh(.2,[[0,0],[w,0],[w-d,d],[d,d]]),sh(.4,[[0,0],[d,d],[d,h-d],[0,h]]),sh(-.2,[[0,h],[d,h-d],[w-d,h-d],[w,h]]),sh(-.4,[[w,0],[w,h],[w-d,h-d],[w-d,d]])]});
  D('No entry sign','nosign',(w,h)=>{const k=ss(w,h)*.1875,rx=w/2-k,ry=h/2-k,a=Math.asin(Math.min(.9,k/2/Math.min(rx,ry)));return[ell(w/2,h/2,w/2,h/2),ell(w/2,h/2,rx,ry,40,Q/2+a,2.5*Q-a).reverse(),ell(w/2,h/2,rx,ry,40,2.5*Q+a,4.5*Q-a).reverse()]});
  D('Block arc','blockarc',(w,h)=>{const k=ss(w,h)/4;return[[...ell(w/2,h/2,w/2,h/2,48,2*Q,4*Q),...ell(w/2,h/2,w/2-k,h/2-k,48,2*Q,4*Q).reverse()]]});
  D('Smiley face','smiley',(w,h)=>[ell(w/2,h/2,w/2,h/2)],(w,h)=>[sh(-.2,ell(w*.34,h*.35,w*.052,h*.052,24)),sh(-.2,ell(w*.66,h*.35,w*.052,h*.052,24)),{r:Array.from({length:21},(_,i)=>{const t=i/20;return[w*(.23+.54*t),h*(.72+.36*t*(1-t)*.52)]}),o:1}]);
  D('Lightning bolt','bolt',(w,h)=>[NP([[.3922,0],[.5954,.2815],[.5116,.3147],[.7675,.5559],[.6837,.5962],[1,1],[.4635,.6905],[.5658,.6475],[.2325,.4493],[.3519,.3881],[0,.1801]],w,h)]);
  {const ac=(w,h)=>ell(w/2,h/2,w/2,h/2,24,-Q,0);D('Arc','arc',(w,h)=>[[...ac(w,h),[w/2,h/2]]],(w,h)=>[ln(...ac(w,h))],true)}
  D('Sun','sun',(w,h)=>[ell(w/2,h/2,w/4,h/4,48),...Array.from({length:8},(_,i)=>{const a=TAU*i/8,p=(r,b)=>[w/2+w*r*Math.cos(b),h/2+h*r*Math.sin(b)];return[p(.5,a),p(.36,a+.3),p(.36,a-.3)]})]);
  D('Double brackets','brackets',(w,h)=>[rrectPts(w,h,ss(w,h)/6)],(w,h)=>{const d=ss(w,h)/6;return[ln(...ell(d,h-d,d,d,12,Q,2*Q),...ell(d,d,d,d,12,2*Q,3*Q)),ln(...ell(w-d,d,d,d,12,-Q,0),...ell(w-d,h-d,d,d,12,0,Q))]},true);
  const lb=(w,h)=>{const r=Math.min(h/2,ss(w,h)/12);return[...ell(w,h-r,w,r,16,Q,2*Q),...ell(w,r,w,r,16,2*Q,3*Q)]},lc=(w,h,z)=>{const r=Math.min(h/4,(z||ss(w,h))/12);return[...ell(w,h-r,w/2,r,12,Q,2*Q),...ell(0,h/2+r,w/2,r,12,0,-Q),...ell(0,h/2-r,w/2,r,12,Q,0),...ell(w,r,w/2,r,12,2*Q,3*Q)]};
  D('Left bracket','bracketL',(w,h)=>[lb(w,h)],(w,h)=>[ln(...lb(w,h))],true);M('Right bracket','bracketR','bracketL',mirX);
  D('Left brace','braceL',(w,h)=>[lc(w,h)],(w,h)=>[ln(...lc(w,h))],true);M('Right brace','braceR','braceL',mirX);
  const bp=(w,h)=>{const b=Math.min(w/4,ss(w,h)/6),L=lc(b,h,ss(w,h)*2);return[L,L.map(([x,y])=>[w-x,y])]};
  D('Double braces','braces',(w,h)=>{const[a,b]=bp(w,h);return[[...a,...b.slice().reverse()]]},(w,h)=>bp(w,h).map(r=>ln(...r)),true);
  D('Gear','gear',(w,h)=>{const o=[],n=9;for(let i=0;i<n;i++){const a=TAU*i/n-Q,s=TAU/n;for(const[r,q]of[[.4,-.32],[.5,-.17],[.5,.17],[.4,.32]])o.push([Math.cos(a+s*q)*r,Math.sin(a+s*q)*r])}return[fitBox(o,w,h)]});
  /* arrows */
  D('Striped right arrow','stripeR',(w,h)=>{const s=ss(w,h),x=s*5/32,k=Math.min(s/2,w*.6);return[[[0,h/4],[s/32,h/4],[s/32,h*.75],[0,h*.75]],[[s/16,h/4],[s/8,h/4],[s/8,h*.75],[s/16,h*.75]],[[x,h/4],[w-k,h/4],[w-k,0],[w,h/2],[w-k,h],[w-k,h*.75],[x,h*.75]]]});
  D('Bent arrow','bentR',(w,h)=>{const a=ss(w,h)/4,t=a/2,b=a*1.75,c=b-a;return[[[0,h],...ell(b,t+b,b,b,16,2*Q,3*Q),[w-a,t],[w-a,0],[w,a],[w-a,2*a],[w-a,t+a],...ell(a+c,t+a+c,c,c,16,2*Q,3*Q).reverse(),[a,h]]]});
  D('U-turn arrow','uturn',(w,h)=>{const a=ss(w,h)/4,t=a/2,b=a*1.75,c=b-a,R=w-t,y=h*.75;return[[[0,h],...ell(b,b,b,b,16,2*Q,3*Q),...ell(R-b,b,b,b,16,-Q,0),[R,y-a],[w,y-a],[w-a,y],[w-2*a,y-a],[R-a,y-a],...ell(R-a-c,a+c,c,c,16,-Q,0).reverse(),...ell(a+c,a+c,c,c,16,2*Q,3*Q).reverse(),[a,h]]]});
  D('Left-up arrow','leftup',(w,h)=>{const a=ss(w,h)/4,t=a/2;return[[[0,h-a],[a,h-2*a],[a,h-a-t],[w-a-t,h-a-t],[w-a-t,a],[w-2*a,a],[w-a,0],[w,a],[w-a+t,a],[w-a+t,h-a+t],[a,h-a+t],[a,h]]]});
  D('Bent-up arrow','bentup',(w,h)=>{const a=ss(w,h)/4,t=a/2;return[[[0,h-a],[w-a-t,h-a],[w-a-t,a],[w-2*a,a],[w-a,0],[w,a],[w-a+t,a],[w-a+t,h],[0,h]]]});
  D('Left-right-up arrow','lrup',(w,h)=>{const a=ss(w,h)/4,t=a/2,m=w/2;return[[[0,h-a],[a,h-2*a],[a,h-a-t],[m-t,h-a-t],[m-t,a],[m-a,a],[m,0],[m+a,a],[m+t,a],[m+t,h-a-t],[w-a,h-a-t],[w-a,h-2*a],[w,h-a],[w-a,h],[w-a,h-a+t],[a,h-a+t],[a,h]]]});
  const cv=(w,h)=>{const s=ss(w,h),t=s/4,a=s/2,k=Math.min(s/4,w*.9),g=(a-t)/2,r=(h-g-t)/2,E=(d,p,q)=>ell(w,r+d,w,r,24,p,q),e=Math.acos(Math.min(1,k/w)),z=Math.asin(Math.min(1,t/2/r));return{r,t,k,a,E,e,z}};
  D('Curved right arrow','curveR',(w,h)=>{const{r,t,k,a,E,e,z}=cv(w,h),y=2*r+t/2;return[[...E(0,3*Q,2*Q),...E(t,2*Q,2*Q-e),[w-k,y+a/2],[w,y],[w-k,y-a/2],...E(0,2*Q-e,2*Q-z),...E(t,2*Q+z,3*Q)]]},(w,h)=>{const{t,E,z}=cv(w,h);return[sh(-.2,[...E(0,3*Q,2*Q),...E(t,2*Q,3*Q)])]});
  M('Curved left arrow','curveL','curveR',mirX);M('Curved down arrow','curveD','curveR',turn);M('Curved up arrow','curveU','curveD',mirY);
  D('Circular arrow','circarrow',(w,h)=>{const k=ss(w,h)/8,X=w/2,Y=h/2,rx=w/2-k,ry=h/2-k,A=-.35,p=(r,a)=>[X+(rx+r)*Math.cos(a),Y+(ry+r)*Math.sin(a)];return[[...ell(X,Y,rx+k/2,ry+k/2,48,-2*Q,A),p(k,A),p(0,A+.38),p(-k,A),...ell(X,Y,rx-k/2,ry-k/2,48,-2*Q,A).reverse()]]});
  D('Right arrow box','boxR',(w,h)=>{const a=ss(w,h)/4,t=a/2,b=Math.min(w*.65,w-a),m=h/2;return[[[0,0],[b,0],[b,m-t],[w-a,m-t],[w-a,m-a],[w,m],[w-a,m+a],[w-a,m+t],[b,m+t],[b,h],[0,h]]]});
  M('Left arrow box','boxL','boxR',mirX);M('Down arrow box','boxD','boxR',turn);M('Up arrow box','boxU','boxD',mirY);
  D('Left-right arrow box','boxLR',(w,h)=>{const a=ss(w,h)/4,t=a/2,b=Math.min(w*.26,w/2-1),c=Math.max(a,b),m=h/2;return[[[0,m],[a,m-a],[a,m-t],[c,m-t],[c,0],[w-c,0],[w-c,m-t],[w-a,m-t],[w-a,m-a],[w,m],[w-a,m+a],[w-a,m+t],[w-c,m+t],[w-c,h],[c,h],[c,m+t],[a,m+t],[a,m+a]]]});
  M('Up-down arrow box','boxUD','boxLR',turn);
  /* sums */
  D('Minus','minus',(w,h)=>[NP([[.13,.38],[.87,.38],[.87,.62],[.13,.62]],w,h)]);
  D('Multiply','times',(w,h)=>{const s=ss(w,h),t=s*.1176,L=Math.hypot(w,h)*.25983,c=w/Math.hypot(w,h),n=h/Math.hypot(w,h),p=(u,v,q)=>[w/2+u*c*q-v*n,h/2+u*n+v*c*q],X=w/2,Y=h/2;return[[p(-L,t,1),p(-L,-t,1),[X,Y-t/c],p(-L,t,-1),p(-L,-t,-1),[X+t/n,Y],p(L,-t,1),p(L,t,1),[X,Y+t/c],p(L,-t,-1),p(L,t,-1),[X-t/n,Y]]]});
  D('Divide','divide',(w,h)=>{const r=ss(w,h)*.115;return[NP([[.13,.38],[.87,.38],[.87,.62],[.13,.62]],w,h),ell(w/2,h*.2,r,r,32),ell(w/2,h*.8,r,r,32)]});
  D('Equal','equals',(w,h)=>n01([[[.13,.21],[.87,.21],[.87,.44],[.13,.44]],[[.13,.56],[.87,.56],[.87,.79],[.13,.79]]],w,h));
  /* flowchart */
  D('Flowchart: predefined process','fpre',(w,h)=>[[[0,0],[w,0],[w,h],[0,h]]],(w,h)=>[ln([w/8,0],[w/8,h]),ln([w*7/8,0],[w*7/8,h])]);
  D('Flowchart: internal storage','fintern',(w,h)=>[[[0,0],[w,0],[w,h],[0,h]]],(w,h)=>[ln([w/8,0],[w/8,h]),ln([0,h/8],[w,h/8])]);
  const wv=(x0,x1,y,w,h,a)=>Array.from({length:25},(_,i)=>{const t=1-i/24;return[x0+(x1-x0)*t,y+a*Math.sin(TAU*t)]});
  D('Flowchart: many documents','fdocs',(w,h)=>{const a=w*.069,b=h*.084;return[[[2*a,0],[w,0],[w,h*.75],[w-a,h*.765],[w-a,h*.835],[w-2*a,h*.85],...wv(0,w-2*a,h*.86,w,h,h*.09).slice(1),[0,2*b],[a,2*b],[a,b],[2*a,b]]]},(w,h)=>{const a=w*.069,b=h*.084;return[ln([a,2*b],[w-2*a,2*b],[w-2*a,h*.85]),ln([2*a,b],[w-a,b],[w-a,h*.765])]});
  D('Flowchart: manual operation','fmanop',(w,h)=>[NP([[0,0],[1,0],[.8,1],[.2,1]],w,h)]);
  D('Flowchart: card','fcard',(w,h)=>[NP([[0,.2],[.2,0],[1,0],[1,1],[0,1]],w,h)]);
  D('Flowchart: punched tape','ftape',(w,h)=>{const t=wv(0,w,h*.1,w,h,h*.1),b=wv(0,w,h*.9,w,h,h*.1);return[[...t.reverse(),...b]]});
  D('Flowchart: summing junction','fsum',(w,h)=>[ell(w/2,h/2,w/2,h/2)],(w,h)=>{const c=Math.SQRT1_2/2;return[ln([w*(.5-c),h*(.5-c)],[w*(.5+c),h*(.5+c)]),ln([w*(.5+c),h*(.5-c)],[w*(.5-c),h*(.5+c)])]});
  D('Flowchart: or','forr',(w,h)=>[ell(w/2,h/2,w/2,h/2)],(w,h)=>[ln([w/2,0],[w/2,h]),ln([0,h/2],[w,h/2])]);
  D('Flowchart: collate','fcollate',(w,h)=>n01([[[0,0],[1,0],[.5,.5]],[[.5,.5],[1,1],[0,1]]],w,h));
  D('Flowchart: sort','fsort',(w,h)=>[NP([[.5,0],[1,.5],[.5,1],[0,.5]],w,h)],(w,h)=>[ln([0,h/2],[w,h/2])]);
  D('Flowchart: merge','fmerge',(w,h)=>[NP([[0,0],[1,0],[.5,1]],w,h)]);
  D('Flowchart: stored data','fstored',(w,h)=>[[...ell(w/6,h/2,w/6,h/2,32,Q,3*Q),...ell(w,h/2,w/6,h/2,32,Q,3*Q).reverse()]]);
  D('Flowchart: tape storage','fseq',(w,h)=>[[...ell(w/2,h/2,w/2,h/2,72,Q,Q+TAU*.875),[w,h*.854],[w,h]]]);
  D('Flowchart: disk','fdisk',(w,h)=>[[...ell(w/2,h/6,w/2,h/6,32,2*Q,4*Q),...ell(w/2,h*5/6,w/2,h/6,32,0,2*Q)]],(w,h)=>[ln(...ell(w/2,h/6,w/2,h/6,32,0,2*Q))]);
  D('Flowchart: direct storage','fdrum',(w,h)=>[[...ell(w/6,h/2,w/6,h/2,32,Q,3*Q),...ell(w*5/6,h/2,w/6,h/2,32,-Q,Q)]],(w,h)=>[ln(...ell(w*5/6,h/2,w/6,h/2,32,Q,3*Q))]);
  D('Flowchart: display','fdisplay',(w,h)=>[[[0,h/2],[w/6,0],...ell(w*5/6,h/2,w/6,h/2,32,-Q,Q),[w/6,h]]]);
  /* stars and banners */
  D('Explosion','boom1',(w,h)=>[fitBox([[.5,.27],[.67,0],[.655,.245],[.843,.2],[.77,.335],[1,.38],[.79,.5],[.985,.64],[.745,.61],[.78,.84],[.61,.665],[.535,1],[.45,.69],[.315,.895],[.31,.66],[.055,.83],[.21,.56],[0,.51],[.18,.4],[.02,.21],[.29,.31],[.33,.12]],w,h)]);
  D('Large explosion','boom2',(w,h)=>[fitBox([[.53,.2],[.68,0],[.69,.23],[.83,.11],[.78,.26],[1,.2],[.86,.36],[.98,.43],[.84,.5],[.91,.63],[.77,.6],[.79,.75],[.66,.68],[.655,.83],[.555,.74],[.51,.9],[.44,.78],[.33,1],[.32,.8],[.17,.87],[.23,.7],[.03,.72],[.16,.58],[0,.5],[.17,.45],[.05,.3],[.25,.35],[.22,.16],[.37,.29],[.42,.08]],w,h)]);
  D('7-point star','star7',(w,h)=>[star(7,.692,w,h)]);D('10-point star','star10',(w,h)=>[star(10,.85,w,h)]);D('32-point star','star32',(w,h)=>[star(32,.85,w,h)]);
  D('Ribbon down','ribbonD',(w,h)=>{const d=h/6,m=(h-d)/2;return[[[0,0],[w*.375,0],[w*.375,d],[w*.625,d],[w*.625,0],[w,0],[w*.875,m],[w,h-d],[w*.75,h-d],[w*.75,h],[w/4,h],[w/4,h-d],[0,h-d],[w/8,m]]]},(w,h)=>{const d=h/6;return[sh(-.2,[[w/4,d],[w*.375,0],[w*.375,d]]),sh(-.2,[[w*.75,d],[w*.625,0],[w*.625,d]]),ln([w/4,d],[w/4,h-d]),ln([w*.75,d],[w*.75,h-d])]});
  M('Ribbon up','ribbonU','ribbonD',mirY);
  const sag=(R,w,h)=>{const g=h*.18,f=p=>{const x=p[0]/w;return[p[0],p[1]*(1-.18)+g*4*x*(1-x)]},den=(r,shut)=>{const o=[];r.forEach((p,i)=>{const q=r[i+1]||(shut?r[0]:null);o.push(p);if(q)for(let j=1;j<8;j++)o.push([p[0]+(q[0]-p[0])*j/8,p[1]+(q[1]-p[1])*j/8])});return o};return R.map(r=>Array.isArray(r)?den(r,1).map(f):{...r,r:den(r.r,!r.o).map(f)})};
  D('Curved ribbon down','cribbonD',(w,h)=>sag(SHAPES.ribbonD[1](w,h),w,h),(w,h)=>sag(SHAPES.ribbonD[2](w,h),w,h));M('Curved ribbon up','cribbonU','cribbonD',mirY);
  D('Vertical scroll','scrollV',(w,h)=>{const c=ss(w,h)/8,q=c/2;return[[[c+q,0],...ell(w-q,q,q,q,16,-Q,Q),[w-c,c],...ell(w-c-q,h-q,q,q,16,0,Q),...ell(q,h-q,q,q,16,Q,3*Q),[c,h-c],...ell(c+q,q,q,q,16,2*Q,3*Q)]]},(w,h)=>{const c=ss(w,h)/8,q=c/2;return[sh(-.2,[...ell(c+q,q,q,q,16,0,Q),...ell(c+q,c*.75,q/2,q/2,16,Q,3*Q),[c+q,q]]),sh(-.2,[[q,h-c],...ell(q,h-q,q,q,16,0,Q),...ell(q,h-c*.75+0,q/2,q/2,16,Q,3*Q).map(([x,y])=>[x,y])]),ln([c+q,c],[w-c,c]),ln(...ell(c+q,q,q,q,16,-Q,Q)),ln([c,h-c],[c,h-q],...ell(q,h-q,q,q,16,0,Q))]});
  M('Horizontal scroll','scrollH','scrollV',turn);
  D('Double wave','wave2',(w,h)=>{const T=[],B=[];for(let i=0;i<=48;i++){const x=w*i/48,y=h*.0625*Math.sin(2*TAU*i/48);T.push([x,h*.0625+y]);B.push([x,h*.9375+y])}return[[...T,...B.reverse()]]});
  /* callouts */
  D('Rounded speech bubble','rcallout',(w,h)=>{const H=h*.75,r=ss(w,H)/6;return[[...ell(r,r,r,r,12,2*Q,3*Q),...ell(w-r,r,r,r,12,-Q,0),...ell(w-r,H-r,r,r,12,0,Q),[w*.42,H],[w*.22,h],[w*.27,H],...ell(r,H-r,r,r,12,Q,2*Q)]]});
  D('Thought bubble','thought',(w,h)=>{const s=ss(w,h);return[...SHAPES.cloud[1](w,h*.78),ell(w*.25,h*.83,s*.07,s*.055,32),ell(w*.17,h*.92,s*.045,s*.038,24),ell(w*.11,h*.98,s*.025,s*.02,20)]});
  D('Line callout','lcallout',(w,h)=>[NP([[.3,0],[1,0],[1,.7],[.3,.7]],w,h)],(w,h)=>[ln([w*.3,h*.18],[0,h])]);
  D('Bent line callout','lcallout2',(w,h)=>[NP([[.3,0],[1,0],[1,.7],[.3,.7]],w,h)],(w,h)=>[ln([w*.3,h*.18],[w*.15,h*.18],[0,h])]);
  /* two older shapes get their inner lines */
  SHAPES.fold[2]=(w,h)=>[sh(-.2,[[w,h*.8],[w*.8,h],[w*.84,h*.84]])];
}
/* what lies on top of a ready-made shape */
function topsOf(it){if(it.type==='shape'&&it.shape==='custom'&&it.tps)return it.tps.map(q=>({...q,r:q.r.map(([x,y])=>[(it.flh?1-x:x)*it.w,(it.flv?1-y:y)*it.h])}));const f=it.type==='shape'&&it.shape!=='custom'&&SHAPES[it.shape]?.[2];if(!f)return[];return f(it.w,it.h,it).map(q=>({...q,r:q.r.map(([x,y])=>[it.flh?it.w-x:x,it.flv?it.h-y:y])}))}
/* sharp corners for square things, round ones for the rest, on the page and in the PDF */
const joinDef=it=>/^(rect|frame|hframe|lshape|fpre|fintern)$/.test(it.shape)?'miter':'round',joinOf=it=>/^(miter|round|bevel)$/.test(it.lnj||'')?it.lnj:joinDef(it);
const topD=q=>'M'+q.r.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+(q.o?'':'Z'),noEdge=it=>it.type==='shape'&&!!(it.shape==='custom'?it.neo:SHAPES[it.shape]?.[3]);
const topsSVG=it=>topsOf(it).map(q=>`<path d="${topD(q)}" fill="${q.o||!it.fill&&!it.pat?'none':q.f<0?'#000':'#fff'}" fill-opacity="${q.o?0:Math.abs(q.f)*fopOf(it)}" stroke="${esc(sidesOf(it)?'none':it.stroke||'none')}" stroke-width="${it.sw}" stroke-dasharray="${dashArr(it).join(' ')}" stroke-linejoin="${joinOf(it)}" stroke-miterlimit="8"${capA(it)}/>`).join('');
const SHAPE_KEYS=Object.keys(SHAPES);
/* yellow handles: numbers that change a ready-made shape. The same numbers, and the same sums, as in Office:
   o = Office name, d = usual numbers, i = numbers that match how an older FreePub shape looks, r = outline, t = lines on top, h = where the handles are, l = limits, n = which numbers each handle moves, g = which are angles, up = first turn the older shape into this one */
const ADJ={};
{const Q=Math.PI/2,ss=Math.min,R1=(lo,hi)=>[lo,Math.max(lo,hi)],ln=(...p)=>({r:p,o:1}),sh=(f,r)=>({f,r}),A=(k,o,d,x)=>ADJ[k]={o,d,...x};
  /* corners */
  const cut=(q,x,y,sx,sy)=>q.c==='r'?ell(x+sx*q.d,y+sy*q.d,q.d,q.d,12,q.a,q.a+Q):q.f?[[x+sx*q.d,y],[x,y+sy*q.d]]:[[x,y+sy*q.d],[x+sx*q.d,y]],
    crn=(w,h,L)=>{const s=ss(w,h),P=[[0,0,1,1,2*Q,0],[w,0,-1,1,3*Q,1],[w,h,-1,-1,0,0],[0,h,1,-1,Q,1]];return[L.flatMap(([c,a],i)=>{const[x,y,sx,sy,an,f]=P[i];return a>0?cut({c,d:s*a,a:an,f},x,y,sx,sy):[[x,y]]})]},half=()=>[0,.5];
  A('snip1','snip1Rect',[1/6],{r:(w,h,a)=>crn(w,h,[['s',0],['s',a[0]],['s',0],['s',0]]),h:(w,h,a)=>[[w-ss(w,h)*a[0],0]],l:()=>[half()]});
  A('snip2','snip2SameRect',[1/6,0],{r:(w,h,a)=>crn(w,h,[['s',a[0]],['s',a[0]],['s',a[1]],['s',a[1]]]),h:(w,h,a)=>[[w-ss(w,h)*a[0],0],[w-ss(w,h)*a[1],h]],l:()=>[half(),half()]});
  A('snipd','snip2DiagRect',[0,1/6],{r:(w,h,a)=>crn(w,h,[['s',a[0]],['s',a[1]],['s',a[0]],['s',a[1]]]),h:(w,h,a)=>[[ss(w,h)*a[0],0],[w-ss(w,h)*a[1],0]],l:()=>[half(),half()]});
  A('snipr','snipRoundRect',[1/6,1/6],{r:(w,h,a)=>crn(w,h,[['r',a[0]],['s',a[1]],['s',0],['s',0]]),h:(w,h,a)=>[[ss(w,h)*a[0],0],[w-ss(w,h)*a[1],0]],l:()=>[half(),half()]});
  A('round1','round1Rect',[1/6],{r:(w,h,a)=>crn(w,h,[['r',0],['r',a[0]],['r',0],['r',0]]),h:(w,h,a)=>[[w-ss(w,h)*a[0],0]],l:()=>[half()]});
  A('round2','round2SameRect',[1/6,0],{r:(w,h,a)=>crn(w,h,[['r',a[0]],['r',a[0]],['r',a[1]],['r',a[1]]]),h:(w,h,a)=>[[w-ss(w,h)*a[0],0],[w-ss(w,h)*a[1],h]],l:()=>[half(),half()]});
  A('roundd','round2DiagRect',[1/6,0],{r:(w,h,a)=>crn(w,h,[['r',a[0]],['r',a[1]],['r',a[0]],['r',a[1]]]),h:(w,h,a)=>[[ss(w,h)*a[0],0],[w-ss(w,h)*a[1],0]],l:()=>[half(),half()]});
  A('plaque','plaque',[1/6],{i:()=>[.15],r:(w,h,a)=>{const d=ss(w,h)*a[0];return[[...ell(0,0,d,d,10,0,Q).reverse(),...ell(w,0,d,d,10,Q,2*Q).reverse(),...ell(w,h,d,d,10,2*Q,3*Q).reverse(),...ell(0,h,d,d,10,3*Q,4*Q).reverse()]]},h:(w,h,a)=>[[ss(w,h)*a[0],0]],l:()=>[half()]});
  A('brackets','bracketPair',[1/6],{r:(w,h,a)=>[rrectPts(w,h,ss(w,h)*a[0])],t:(w,h,a)=>{const d=ss(w,h)*a[0];return[ln(...ell(d,h-d,d,d,12,Q,2*Q),...ell(d,d,d,d,12,2*Q,3*Q)),ln(...ell(w-d,d,d,d,12,-Q,0),...ell(w-d,h-d,d,d,12,0,Q))]},h:(w,h,a)=>[[0,ss(w,h)*a[0]]],l:()=>[half()]});
  /* basic shapes */
  A('triangle','triangle',[.5],{r:(w,h,a)=>[[[w*a[0],0],[w,h],[0,h]]],h:(w,h,a)=>[[w*a[0],0]],l:()=>[[0,1]]});
  const k4=(w,h)=>[ss(w*.25,h*.5)/ss(w,h)];
  A('parallelogram','parallelogram',[.25],{i:k4,r:(w,h,a)=>{const k=ss(w,h)*a[0];return[[[k,0],[w,0],[w-k,h],[0,h]]]},h:(w,h,a)=>[[ss(w,h)*a[0],0]],l:(w,h)=>[[0,w/ss(w,h)]]});
  A('trapezoid','trapezoid',[.25],{i:k4,r:(w,h,a)=>{const k=ss(w,h)*a[0];return[[[k,0],[w-k,0],[w,h],[0,h]]]},h:(w,h,a)=>[[ss(w,h)*a[0],0]],l:(w,h)=>[[0,w/2/ss(w,h)]]});
  A('hexagon','hexagon',[.25],{i:k4,r:(w,h,a)=>{const k=ss(w,h)*a[0];return[[[k,0],[w-k,0],[w,h/2],[w-k,h],[k,h],[0,h/2]]]},h:(w,h,a)=>[[ss(w,h)*a[0],0]],l:(w,h)=>[[0,w/2/ss(w,h)]]});
  A('octagon','octagon',[.29289],{i:()=>[.29],r:(w,h,a)=>{const k=ss(w,h)*a[0];return[[[k,0],[w-k,0],[w,k],[w,h-k],[w-k,h],[k,h],[0,h-k],[0,k]]]},h:(w,h,a)=>[[ss(w,h)*a[0],0]],l:()=>[half()]});
  A('plus','plus',[.25],{i:()=>[.33],r:(w,h,s)=>{const a=ss(w,h)*s[0],b=a;return[[[a,0],[w-a,0],[w-a,b],[w,b],[w,h-b],[w-a,h-b],[w-a,h],[a,h],[a,h-b],[0,h-b],[0,b],[a,b]]]},h:(w,h,a)=>[[ss(w,h)*a[0],0]],l:()=>[half()]});
  A('frame','frame',[.125],{i:()=>[.12],r:(w,h,a)=>{const t=ss(w,h)*a[0];return[[[0,0],[w,0],[w,h],[0,h]],[[t,t],[t,h-t],[w-t,h-t],[w-t,t]]]},h:(w,h,a)=>[[ss(w,h)*a[0],h/2]],l:()=>[[0,.49]]});
  A('donut','donut',[.25],{i:()=>[.2],r:(w,h,a)=>{const t=ss(w,h)*a[0];return[ell(w/2,h/2,w/2,h/2),ell(w/2,h/2,w/2-t,h/2-t).reverse()]},h:(w,h,a)=>[[ss(w,h)*a[0],h/2]],l:()=>[[0,.49]]});
  A('nosign','noSmoking',[.1875],{r:(w,h,s)=>{const k=ss(w,h)*s[0],rx=w/2-k,ry=h/2-k,a=Math.asin(ss(.95,k/2/ss(rx,ry)));return[ell(w/2,h/2,w/2,h/2),ell(w/2,h/2,rx,ry,40,Q/2+a,2.5*Q-a).reverse(),ell(w/2,h/2,rx,ry,40,2.5*Q+a,4.5*Q-a).reverse()]},h:(w,h,a)=>[[ss(w,h)*a[0],h/2]],l:()=>[[.01,.3]]});
  A('hframe','halfFrame',[1/3,1/3],{r:(w,h,a)=>{const x=ss(w,h)*a[1],y=ss(w,h)*a[0];return[[[0,0],[w,0],[w-y*w/h,y],[x,y],[x,h-x*h/w],[0,h]]]},h:(w,h,a)=>[[w-ss(w,h)*a[0]*w/h,ss(w,h)*a[0]],[ss(w,h)*a[1],h-ss(w,h)*a[1]*h/w]],l:(w,h,a)=>[R1(0,(h-h*ss(w,h)*a[1]/w)/ss(w,h)),R1(0,w/ss(w,h)*.98)]});
  A('lshape','corner',[.5,.5],{r:(w,h,s)=>{const a=ss(w,h)*s[1],b=ss(w,h)*s[0];return[[[0,0],[a,0],[a,h-b],[w,h-b],[w,h],[0,h]]]},h:(w,h,a)=>[[w,h-ss(w,h)*a[0]],[ss(w,h)*a[1],0]],l:(w,h)=>[[0,h/ss(w,h)],[0,w/ss(w,h)]]});
  A('dstripe','diagStripe',[.5],{r:(w,h,a)=>[[[0,h*a[0]],[w*a[0],0],[w,0],[0,h]]],h:(w,h,a)=>[[w*a[0],0]],l:()=>[[0,.98]]});
  A('can','can',[.25],{r:(w,h,a)=>{const r=ss(w,h)*a[0]/2;return[[...ell(w/2,r,w/2,r,32,2*Q,4*Q),...ell(w/2,h-r,w/2,r,32,0,2*Q)]]},t:(w,h,a)=>{const r=ss(w,h)*a[0]/2;return[sh(.4,ell(w/2,r,w/2,r,64))]},h:(w,h,a)=>[[w/2,ss(w,h)*a[0]]],l:(w,h)=>[[0,.5*h/ss(w,h)]]});
  A('cube','cube',[.25],{r:(w,h,a)=>{const d=ss(w,h)*a[0];return[[[0,d],[d,0],[w,0],[w,h-d],[w-d,h],[0,h]]]},t:(w,h,a)=>{const d=ss(w,h)*a[0];return[sh(.2,[[0,d],[d,0],[w,0],[w-d,d]]),sh(-.2,[[w-d,d],[w,0],[w,h-d],[w-d,h]])]},h:(w,h,a)=>[[0,ss(w,h)*a[0]]],l:()=>[[0,1]]});
  A('bevel','bevel',[.125],{r:(w,h)=>[[[0,0],[w,0],[w,h],[0,h]]],t:(w,h,a)=>{const d=ss(w,h)*a[0];return[sh(.2,[[0,0],[w,0],[w-d,d],[d,d]]),sh(.4,[[0,0],[d,d],[d,h-d],[0,h]]),sh(-.2,[[0,h],[d,h-d],[w-d,h-d],[w,h]]),sh(-.4,[[w,0],[w,h],[w-d,h-d],[w-d,d]])]},h:(w,h,a)=>[[ss(w,h)*a[0],h/2]],l:()=>[half()]});
  A('fold','foldedCorner',[1/6],{i:()=>[.2],r:(w,h,a)=>{const d=ss(w,h)*a[0];return[[[0,0],[w,0],[w,h-d],[w-d,h],[0,h]]]},t:(w,h,a)=>{const d=ss(w,h)*a[0];return[sh(-.2,[[w,h-d],[w-d,h],[w-d*.8,h-d*.8]])]},h:(w,h,a)=>[[w-ss(w,h)*a[0],h]],l:()=>[half()]});
  A('smiley','smileyFace',[.04653],{r:(w,h)=>[ell(w/2,h/2,w/2,h/2)],t:(w,h,a)=>{const y=h*.7646,d=h*a[0];return[...SHAPES.smiley[2](w,h).slice(0,2),{r:Array.from({length:21},(_,i)=>{const t=i/20;return[w*(.23+.54*t),(y-d)+2*t*(1-t)*4*d]}),o:1}]},h:(w,h,a)=>[[w/2,h*(.7646+a[0])]],l:()=>[[-.04653,.04653]]});
  A('sun','sun',[.25],{r:(w,h,a)=>{const g=.5-a[0],g5=.5-g*.92389,g6=.5-g*.38269,g7=g*.70709,x=.5-g7,b=g5*.75,c=g6*.75,e=b+.03662,f=c+.03662,k=c+.125,o=.14644,D=(X,Y)=>[X,Y],m=p=>p.map(([X,Y])=>D(1-X,Y)),v=p=>p.map(([X,Y])=>D(X,1-Y)),L=[[0,.5],[b,k],[b,1-k]],T=[[.5,0],[1-k,b],[k,b]],C=[[o,o],[f,e],[e,f]];return[ell(w/2,h/2,w*g,h*g,64),...[L,m(L),T,v(T),C,m(C),v(C),m(v(C))].map(p=>NP(p,w,h))]},h:(w,h,a)=>[[w*a[0],h/2]],l:()=>[[.125,.46875]]});
  const lb=(w,h,a)=>{const r=ss(h/2,ss(w,h)*a[0]);return[...ell(w,h-r,w,r,16,Q,2*Q),...ell(w,r,w,r,16,2*Q,3*Q)]},lc=(w,h,a)=>{const m=h*a[1],r=ss(m/2,(h-m)/2,ss(w,h)*a[0]);return[...ell(w,h-r,w/2,r,12,Q,2*Q),...ell(0,m+r,w/2,r,12,0,-Q),...ell(0,m-r,w/2,r,12,Q,0),...ell(w,r,w/2,r,12,2*Q,3*Q)]};
  A('bracketL','leftBracket',[1/12],{r:(w,h,a)=>[lb(w,h,a)],t:(w,h,a)=>[ln(...lb(w,h,a))],h:(w,h,a)=>[[0,ss(h/2,ss(w,h)*a[0])]],l:(w,h)=>[[0,h/2/ss(w,h)]]});
  A('braceL','leftBrace',[1/12,.5],{r:(w,h,a)=>[lc(w,h,a)],t:(w,h,a)=>[ln(...lc(w,h,a))],h:(w,h,a)=>[[w/2,ss(w,h)*a[0]],[0,h*a[1]]],l:(w,h,a)=>[R1(0,ss(a[1],1-a[1])/2*h/ss(w,h)),[0,1]]});
  /* angles: 0 = right, clockwise */
  const an=(w,h,d)=>{const r=d*Math.PI/180;return Math.atan2(w*Math.sin(r),h*Math.cos(r))},ar=(w,h,a,b,n=72)=>{let p=an(w,h,a),q=an(w,h,b);while(q<=p+1e-6)q+=TAU;return ell(w/2,h/2,w/2,h/2,n,p,q)},at=(w,h,d,k=1)=>{const t=an(w,h,d);return[w/2+w/2*k*Math.cos(t),h/2+h/2*k*Math.sin(t)]},full=()=>[[0,360],[0,360]],two=(w,h,a)=>[at(w,h,a[0]),at(w,h,a[1])];
  A('pie','pie',[0,270],{g:[1,1],r:(w,h,a)=>[[[w/2,h/2],...ar(w,h,a[0],a[1])]],h:two,l:full});
  A('chord','chord',[45,270],{g:[1,1],r:(w,h,a)=>[ar(w,h,a[0],a[1])],h:two,l:full});
  A('arc','arc',[270,0],{g:[1,1],r:(w,h,a)=>[[...ar(w,h,a[0],a[1]),[w/2,h/2]]],t:(w,h,a)=>[ln(...ar(w,h,a[0],a[1]))],h:two,l:full});
  A('blockarc','blockArc',[180,0,.25],{g:[1,1],r:(w,h,a)=>{const k=ss(w,h)*a[2],o=ar(w,h,a[0],a[1]);let p=an(w-2*k,h-2*k,a[0]),q=an(w-2*k,h-2*k,a[1]);while(q<=p+1e-6)q+=TAU;return[[...o,...ell(w/2,h/2,w/2-k,h/2-k,72,p,q).reverse()]]},h:(w,h,a)=>{const k=ss(w,h)*a[2],t=an(w-2*k,h-2*k,a[1]);return[at(w,h,a[0]),[w/2+(w/2-k)*Math.cos(t),h/2+(h/2-k)*Math.sin(t)]]},n:[[0],[1,2]],l:()=>[[0,360],[0,360],[.01,.49]]});
  /* stars: how deep the points are */
  for(const[k,n,o,d,i]of[['star4',4,'star4',.125,.19],['star5',5,'star5',.19098,.2],['star6',6,'star6',.28868,.275],['star7',7,'star7',.34601],['star8',8,'star8',.375,.325],['star10',10,'star10',.42533],['star12',12,'star12',.375,.35],['star16',16,'star16',.375,.375],['seal',24,'star24',.375,.425],['star32',32,'star32',.375]])A(k,o,[d],{...(i?{i:()=>[i]}:{}),r:(w,h,a)=>[star(n,Math.max(.01,a[0]*2),w,h)],h:(w,h,a)=>[star(n,Math.max(.01,a[0]*2),w,h)[1]],l:()=>[half()]});
  /* arrows */
  const hd=(w,h)=>[.5,ss(w*.5,h)/ss(w,h)],hy=(h,a)=>h/2*(1-a),two2=(w,h,a)=>[[0,hy(h,a[0])],[w-ss(w,h)*a[1],0]],lim=(w,h)=>[[0,1],[0,w/ss(w,h)]];
  A('arrowR','rightArrow',[.5,.5],{i:hd,r:(w,h,a)=>{const x=w-ss(w,h)*a[1],y=hy(h,a[0]);return[[[0,y],[x,y],[x,0],[w,h/2],[x,h],[x,h-y],[0,h-y]]]},h:two2,l:lim});
  A('notchR','notchedRightArrow',[.5,.5],{i:(w,h)=>[.5,w*.3/ss(w,h)],r:(w,h,a)=>{const d=ss(w,h)*a[1],x=w-d,y=hy(h,a[0]);return[[[0,y],[x,y],[x,0],[w,h/2],[x,h],[x,h-y],[0,h-y],[a[0]*d,h/2]]]},h:two2,l:lim});
  A('stripeR','stripedRightArrow',[.5,.5],{r:(w,h,a)=>{const s=ss(w,h),x=s*5/32,k=w-s*a[1],y=hy(h,a[0]);return[[[0,y],[s/32,y],[s/32,h-y],[0,h-y]],[[s/16,y],[s/8,y],[s/8,h-y],[s/16,h-y]],[[x,y],[k,y],[k,0],[w,h/2],[k,h],[k,h-y],[x,h-y]]]},h:(w,h,a)=>[[ss(w,h)*5/32,hy(h,a[0])],[w-ss(w,h)*a[1],0]],l:(w,h)=>[[0,1],[0,.84375*w/ss(w,h)]]});
  A('arrowLR','leftRightArrow',[.5,.5],{i:(w,h)=>[.5,ss(w*.3,h)/ss(w,h)],r:(w,h,a)=>{const k=ss(w,h)*a[1],y=hy(h,a[0]);return[[[0,h/2],[k,0],[k,y],[w-k,y],[w-k,0],[w,h/2],[w-k,h],[w-k,h-y],[k,h-y],[k,h]]]},h:(w,h,a)=>[[w/2,hy(h,a[0])],[ss(w,h)*a[1],0]],l:(w,h)=>[[0,1],[0,w/2/ss(w,h)]]});
  A('homeplate','homePlate',[.5],{i:(w,h)=>[ss(w*.4,h*.5)/ss(w,h)],r:(w,h,a)=>{const k=w-ss(w,h)*a[0];return[[[0,0],[k,0],[w,h/2],[k,h],[0,h]]]},h:(w,h,a)=>[[w-ss(w,h)*a[0],0]],l:(w,h)=>[[0,w/ss(w,h)]]});
  A('chevron','chevron',[.5],{i:(w,h)=>[ss(w*.4,h*.5)/ss(w,h)],r:(w,h,a)=>{const d=ss(w,h)*a[0],k=w-d;return[[[0,0],[k,0],[w,h/2],[k,h],[0,h],[d,h/2]]]},h:(w,h,a)=>[[w-ss(w,h)*a[0],0]],l:(w,h)=>[[0,w/ss(w,h)]]});
  const a3=(w,h,a)=>{const s=ss(w,h);return{t:s*ss(a[0],2*a[1])/2,a:s*a[1],k:s*a[2]}};
  A('quadarrow','quadArrow',[.225,.225,.225],{i:(w,h)=>[.14,.15,.15],r:(w,h,q)=>{const{t,a,k}=a3(w,h,q),X=w/2,Y=h/2;return[[[0,Y],[k,Y-a],[k,Y-t],[X-t,Y-t],[X-t,k],[X-a,k],[X,0],[X+a,k],[X+t,k],[X+t,Y-t],[w-k,Y-t],[w-k,Y-a],[w,Y],[w-k,Y+a],[w-k,Y+t],[X+t,Y+t],[X+t,h-k],[X+a,h-k],[X,h],[X-a,h-k],[X-t,h-k],[X-t,Y+t],[k,Y+t],[k,Y+a]]]},h:(w,h,q)=>{const{t,a,k}=a3(w,h,q);return[[w/2-t,(k+h/2-t)/2],[w/2+a,k]]},n:[[0],[1,2]],l:(w,h,a)=>[R1(0,2*a[1]),half(),R1(0,(1-2*a[1])/2)]});
  A('lrup','leftRightUpArrow',[.25,.25,.25],{r:(w,h,q)=>{const{t,a,k}=a3(w,h,q),m=w/2;return[[[0,h-a],[k,h-2*a],[k,h-a-t],[m-t,h-a-t],[m-t,k],[m-a,k],[m,0],[m+a,k],[m+t,k],[m+t,h-a-t],[w-k,h-a-t],[w-k,h-2*a],[w,h-a],[w-k,h],[w-k,h-a+t],[k,h-a+t],[k,h]]]},h:(w,h,q)=>{const{t,a,k}=a3(w,h,q);return[[w/2-t,(k+h-a-t)/2],[w/2+a,k]]},n:[[0],[1,2]],l:(w,h,a)=>[R1(0,2*a[1]),half(),R1(0,(1-2*a[1])/2)]});
  A('leftup','leftUpArrow',[.25,.25,.25],{r:(w,h,q)=>{const{t,a,k}=a3(w,h,q);return[[[0,h-a],[k,h-2*a],[k,h-a-t],[w-a-t,h-a-t],[w-a-t,k],[w-2*a,k],[w-a,0],[w,k],[w-a+t,k],[w-a+t,h-a+t],[k,h-a+t],[k,h]]]},h:(w,h,q)=>{const{t,a,k}=a3(w,h,q);return[[w-a-t,(k+h-a-t)/2],[w-2*a,k]]},n:[[0],[1,2]],l:(w,h,a)=>[R1(0,2*a[1]),half(),R1(0,1-2*a[1])]});
  A('bentup','bentUpArrow',[.25,.25,.25],{r:(w,h,q)=>{const s=ss(w,h),t=s*q[0]/2,a=s*q[1],k=s*q[2];return[[[0,h-2*t],[w-a-t,h-2*t],[w-a-t,k],[w-2*a,k],[w-a,0],[w,k],[w-a+t,k],[w-a+t,h],[0,h]]]},h:(w,h,q)=>[[0,h-ss(w,h)*q[0]],[w-2*ss(w,h)*q[1],ss(w,h)*q[2]]],n:[[0],[1,2]],l:(w,h,a)=>[R1(0,2*a[1]),half(),half()]});
  A('bentR','bentArrow',[.25,.25,.25,.4375],{r:(w,h,q)=>{const s=ss(w,h),a=s*q[0],e=s*q[1],t=e-a/2,k=s*q[2],b=ss(s*q[3],w-k,h-t),c=Math.max(0,b-a);return[[[0,h],...ell(b,t+b,b,b,16,2*Q,3*Q),[w-k,t],[w-k,0],[w,e],[w-k,2*e],[w-k,t+a],...ell(a+c,t+a+c,c,c,16,2*Q,3*Q).reverse(),[a,h]]]},h:(w,h,q)=>{const s=ss(w,h);return[[s*q[0],h],[w-s*q[2],2*s*q[1]],[s*q[3],s*(q[1]-q[0]/2)]]},n:[[0],[2,1],[3]],l:(w,h,a)=>[R1(0,2*a[1]),half(),half(),R1(0,ss(w-ss(w,h)*a[2],h-ss(w,h)*(a[1]-a[0]/2))/ss(w,h))]});
  A('uturn','uturnArrow',[.25,.25,.25,.4375,.75],{r:(w,h,q)=>{const s=ss(w,h),a=s*q[0],e=s*q[1],t=e-a/2,k=s*q[2],y=h*q[4],R=w-t,b=ss(s*q[3],R/2,Math.max(0,y-k)),c=Math.max(0,b-a);return[[[0,h],...ell(b,b,b,b,16,2*Q,3*Q),...ell(R-b,b,b,b,16,-Q,0),[R,y-k],[w,y-k],[w-e,y],[w-2*e,y-k],[R-a,y-k],...ell(R-a-c,a+c,c,c,16,-Q,0).reverse(),...ell(a+c,a+c,c,c,16,2*Q,3*Q).reverse(),[a,h]]]},h:(w,h,q)=>{const s=ss(w,h);return[[s*q[0],h],[w-2*s*q[1],h*q[4]-s*q[2]],[s*q[3],0],[w,h*q[4]]]},n:[[0],[1,2],[3],[4]],l:(w,h,a)=>[R1(0,2*a[1]),[0,.25*w/ss(w,h)],half(),R1(0,w/2/ss(w,h)),[ss(1,ss(w,h)*a[2]/h),1]]});
  const cv=(w,h,q)=>{const s=ss(w,h),t=s*ss(q[0],q[1]),a=s*q[1],k=ss(s*q[2],w*.95),g=Math.max(0,(a-t)/2),r=Math.max(1,(h-g-t)/2),E=(d,p,z)=>ell(w,r+d,w,r,24,p,z),e=Math.acos(ss(1,k/w)),z=Math.asin(ss(1,t/2/r));return{r,t,k,a,E,e,z}};
  A('curveR','curvedRightArrow',[.25,.5,.25],{r:(w,h,q)=>{const{r,t,k,a,E,e,z}=cv(w,h,q),y=2*r+t/2;return[[...E(0,3*Q,2*Q),...E(t,2*Q,2*Q-e),[w-k,y+a/2],[w,y],[w-k,y-a/2],...E(0,2*Q-e,2*Q-z),...E(t,2*Q+z,3*Q)]]},t:(w,h,q)=>{const{t,E}=cv(w,h,q);return[sh(-.2,[...E(0,3*Q,2*Q),...E(t,2*Q,3*Q)])]},h:(w,h,q)=>{const{r,t,k,a}=cv(w,h,q);return[[w,t],[w-k,2*r+t/2-a/2]]},n:[[0],[2,1]],l:(w,h,a)=>[R1(0,a[1]),[0,.5*h/ss(w,h)],[0,.95*w/ss(w,h)]]});
  A('boxR','rightArrowCallout',[.25,.25,.25,.64977],{r:(w,h,q)=>{const{t,a,k}=a3(w,h,q),b=ss(w*q[3],w-k),m=h/2;return[[[0,0],[b,0],[b,m-t],[w-k,m-t],[w-k,m-a],[w,m],[w-k,m+a],[w-k,m+t],[b,m+t],[b,h],[0,h]]]},h:(w,h,q)=>{const{t,a,k}=a3(w,h,q);return[[(ss(w*q[3],w-k)+w-k)/2,h/2-t],[w-k,h/2-a],[w*q[3],0]]},n:[[0],[2,1],[3]],l:(w,h,a)=>[R1(0,2*a[1]),[0,h/2/ss(w,h)],[0,.98*w/ss(w,h)],R1(0,1-a[2]*ss(w,h)/w)]});
  A('boxLR','leftRightArrowCallout',[.25,.25,.25,.48123],{r:(w,h,q)=>{const{t,a,k}=a3(w,h,q),c=Math.max(k,w/2*(1-q[3])),m=h/2;return[[[0,m],[k,m-a],[k,m-t],[c,m-t],[c,0],[w-c,0],[w-c,m-t],[w-k,m-t],[w-k,m-a],[w,m],[w-k,m+a],[w-k,m+t],[w-c,m+t],[w-c,h],[c,h],[c,m+t],[k,m+t],[k,m+a]]]},h:(w,h,q)=>{const{t,a,k}=a3(w,h,q);return[[(k+Math.max(k,w/2*(1-q[3])))/2,h/2-t],[k,h/2-a],[w/2*(1-q[3]),0]]},n:[[0],[2,1],[3]],l:(w,h,a)=>[R1(0,2*a[1]),[0,h/2/ss(w,h)],[0,.49*w/ss(w,h)],R1(0,1-2*a[2]*ss(w,h)/w)]});
  /* sums */
  A('minus','mathMinus',[.2352],{r:(w,h,a)=>[NP([[.13255,.5-a[0]/2],[.86745,.5-a[0]/2],[.86745,.5+a[0]/2],[.13255,.5+a[0]/2]],w,h)],h:(w,h,a)=>[[w*.13255,h*(.5-a[0]/2)]],l:()=>[[0,1]]});
  A('times','mathMultiply',[.2352],{r:(w,h,a)=>{const t=ss(w,h)*a[0]/2,H=Math.hypot(w,h),L=H*.25983,c=w/H,n=h/H,p=(u,v,q)=>[w/2+u*c*q-v*n,h/2+u*n+v*c*q],X=w/2,Y=h/2;return[[p(-L,t,1),p(-L,-t,1),[X,Y-t/c],p(-L,t,-1),p(-L,-t,-1),[X+t/n,Y],p(L,-t,1),p(L,t,1),[X,Y+t/c],p(L,-t,-1),p(L,t,-1),[X-t/n,Y]]]},h:(w,h,a)=>[[w/2,h/2-ss(w,h)*a[0]/2/(w/Math.hypot(w,h))]],l:()=>[[0,.51965]]});
  A('equals','mathEqual',[.2352,.1176],{r:(w,h,a)=>{const y=a[1]/2,b=y+a[0];return[NP([[.13255,.5-b],[.86745,.5-b],[.86745,.5-y],[.13255,.5-y]],w,h),NP([[.13255,.5+y],[.86745,.5+y],[.86745,.5+b],[.13255,.5+b]],w,h)]},h:(w,h,a)=>[[w*.13255,h*(.5-a[1]/2-a[0])],[w*.86745,h*(.5-a[1]/2)]],l:(w,h,a)=>[R1(0,ss(.36745,(1-a[1])/2)),R1(0,1-2*a[0])]});
  /* banners */
  A('ribbonD','ribbon',[1/6,.5],{r:(w,h,a)=>{const d=h*a[0],m=(h-d)/2,l=w*(.5-a[1]/2),f=l+w/8;return[[[0,0],[f,0],[f,d],[w-f,d],[w-f,0],[w,0],[w*.875,m],[w,h-d],[w-l,h-d],[w-l,h],[l,h],[l,h-d],[0,h-d],[w/8,m]]]},t:(w,h,a)=>{const d=h*a[0],l=w*(.5-a[1]/2),f=l+w/8;return[sh(-.2,[[l,d],[f,0],[f,d]]),sh(-.2,[[w-l,d],[w-f,0],[w-f,d]]),ln([l,d],[l,h-d]),ln([w-l,d],[w-l,h-d])]},h:(w,h,a)=>[[w/2,h*a[0]],[w*(.5-a[1]/2),h]],l:()=>[[0,1/3],[.25,.75]]});
  /* speech bubbles: the tip can go anywhere. The older ones kept it inside their box */
  const lift=(k,x)=>it=>{it.h*=k;it.adj=[x-.5,1/k-.5]},far=()=>[[-20,20],[-20,20]],tip=(w,h,a)=>[[w*(.5+a[0]),h*(.5+a[1])]],bub=k=>(w,h,a)=>bubble(k,.5+a[0],.5+a[1],w,h).map(r=>NP(r,w,h));
  A('callout','wedgeRectCallout',[-.20833,.625],{up:lift(.75,.22),r:bub(''),h:tip,n:[[0,1]],l:far});
  A('rcallout','wedgeRoundRectCallout',[-.20833,.625,1/6],{up:it=>{lift(.75,.22)(it);it.adj[2]=1/6},r:bub('r'),h:tip,n:[[0,1]],l:()=>[...far(),half()]});
  A('ocallout','wedgeEllipseCallout',[-.20833,.625],{up:lift(.8,.18),r:bub('o'),h:tip,n:[[0,1]],l:far});
  A('thought','cloudCallout',[-.20833,.625],{up:lift(.78,.11),r:(w,h,a)=>{const s=ss(w,h),x=w*a[0],y=h*a[1],D=Math.hypot(x,y)||1,t=Math.atan2(y*w,x*h),e=[w/2*Math.cos(t),h/2*Math.sin(t)],o=SHAPES.cloud[1](w,h);for(const[k,r]of[[.25,.083],[.62,.055],[1,.028]])o.push(ell(w/2+e[0]+(x-e[0])*k,h/2+e[1]+(y-e[1])*k,s*r,s*r,28));return o},h:tip,n:[[0,1]],l:far});
  const box4=(w,h)=>[[[0,0],[w,0],[w,h],[0,h]]],pt=(w,h,a,i)=>[w*a[i+1],h*a[i]],wide=n=>()=>Array(n).fill([-20,20]);
  A('lcallout','borderCallout1',[.1875,-.08333,1.125,-.38333],{up:it=>{const w=it.w,h=it.h;it.x+=w*.3;it.w=w*.7;it.h=h*.7;it.adj=[.18/.7,0,1/.7,-.3/.7]},r:box4,t:(w,h,a)=>[ln(pt(w,h,a,0),pt(w,h,a,2))],h:(w,h,a)=>[pt(w,h,a,0),pt(w,h,a,2)],n:[[1,0],[3,2]],l:wide(4)});
  A('lcallout2','borderCallout2',[.1875,-.08333,.1875,-.16667,1.125,-.46667],{up:it=>{const w=it.w,h=it.h;it.x+=w*.3;it.w=w*.7;it.h=h*.7;it.adj=[.18/.7,0,.18/.7,-.15/.7,1/.7,-.3/.7]},r:box4,t:(w,h,a)=>[ln(pt(w,h,a,0),pt(w,h,a,2),pt(w,h,a,4))],h:(w,h,a)=>[0,2,4].map(i=>pt(w,h,a,i)),n:[[1,0],[3,2],[5,4]],l:wide(6)});
  /* the same shapes looking the other way */
  const mx=(P,w)=>P.map(([x,y])=>[w-x,y]),my=(P,w,h)=>P.map(([x,y])=>[x,h-y]),tr=P=>P.map(([x,y])=>[y,x]),
    V=(k,o,from,f,sw)=>{const B=ADJ[from],g=(w,h)=>sw?[h,w]:[w,h],T=p=>p.map(q=>({...q,r:q.r}));ADJ[k]={...B,o,...(B.i?{i:(w,h)=>B.i(...g(w,h))}:{}),r:(w,h,a)=>B.r(...g(w,h),a).map(r=>f(r,w,h)),...(B.t?{t:(w,h,a)=>B.t(...g(w,h),a).map(q=>({...q,r:f(q.r,w,h)}))}:{}),h:(w,h,a)=>f(B.h(...g(w,h),a),w,h),l:(w,h,a)=>B.l(...g(w,h),a)}};
  V('arrowL','leftArrow','arrowR',mx);V('arrowD','downArrow','arrowR',tr,1);V('arrowU','upArrow','arrowD',my);V('arrowUD','upDownArrow','arrowLR',tr,1);ADJ.arrowUD.i=(w,h)=>[.4,h*.25/ss(w,h)];
  V('bracketR','rightBracket','bracketL',mx);V('braceR','rightBrace','braceL',mx);V('curveL','curvedLeftArrow','curveR',mx);V('curveD','curvedDownArrow','curveR',tr,1);V('curveU','curvedUpArrow','curveD',my);
  V('boxL','leftArrowCallout','boxR',mx);V('boxD','downArrowCallout','boxR',tr,1);V('boxU','upArrowCallout','boxD',my);V('boxUD','upDownArrowCallout','boxLR',tr,1);V('ribbonU','ribbon2','ribbonD',my);
  A('rrect','roundRect',[.15],{own:1,r:(w,h,a)=>[rrectPts(w,h,ss(w,h)*a[0])],h:(w,h,a)=>[[ss(w,h)*a[0],0]],l:()=>[[.002,.5]]});
  /* a shape with its own numbers is drawn from them */
  for(const k in ADJ)if(!ADJ[k].own){const S=SHAPES[k],f=S[1],t=S[2];S[1]=(w,h,it)=>{const a=adjOf(it,k);return a?ADJ[k].r(w,h,a):f(w,h,it)};if(ADJ[k].t)S[2]=(w,h,it)=>{const a=adjOf(it,k);return a?ADJ[k].t(w,h,a):t?t(w,h,it):[]};else if(t)S[2]=(w,h,it)=>adjOf(it,k)?[]:t(w,h,it)}
}
/* the numbers of a shape, kept inside their limits; null = as it was first drawn */
function adjOf(it,k=it?.shape){const B=ADJ[k];if(!B||!it||(it.type==='image'?it.mask:it.type==='shape'&&it.shape)!==k||!Array.isArray(it.adj)||it.adj.length!==B.d.length)return null;return adjFit(B,it.w,it.h,it.adj)}
function adjFit(B,w,h,a){a=a.map((v,i)=>isFinite(+v)?+v:B.d[i]);for(let n=0;n<2;n++){const L=B.l(Math.max(1,w),Math.max(1,h),a);a=a.map((v,i)=>L[i]?Math.max(L[i][0],Math.min(L[i][1],v)):v)}return a}
/* where the yellow handles are, on the object */
function adjSpots(it){const B=it.type==='shape'&&ADJ[it.shape];if(!B||it.w<2||it.h<2)return[];if(!B.own&&!it.adj&&B.up){const c={...it};B.up(c);return adjSpots(c).map(([x,y])=>[x+c.x-it.x,y+c.y-it.y])}const a=B.own?[Math.min(.5,(it.r>0?it.r:Math.min(it.w,it.h)*.15)/Math.min(it.w,it.h))]:adjOf(it)||(B.i?B.i(it.w,it.h):B.d);return B.h(it.w,it.h,a).map(([x,y])=>[it.flh?it.w-x:x,it.flv?it.h-y:y])}
/* pull handle j to the point x,y of the object: finds the numbers that put it nearest */
function adjPull(it,j,x,y){const B=ADJ[it.shape];if(!B)return;if(it.flh)x=it.w-x;if(it.flv)y=it.h-y;const w=it.w,h=it.h;let a=B.own?[(it.r>0?it.r:Math.min(w,h)*.15)/Math.min(w,h)]:adjOf(it)||(B.i?B.i(w,h):B.d.slice());const N=B.n?.[j]||[j],far=b=>{const p=B.h(w,h,b)[j];return Math.hypot(p[0]-x,p[1]-y)};
  for(let t=0;t<(N.length>1?3:1);t++)for(const i of N){let[lo,hi]=B.l(w,h,a)[i];const at=v=>{const b=a.slice();b[i]=v;return far(b)};let best=a[i],bd=at(best);for(let z=0;z<4;z++){const n=z?20:80,s=(hi-lo)/n;let m=best;for(let q=0;q<=n;q++){const v=lo+s*q,d=at(v);if(d<bd-1e-9){bd=d;m=v}}best=m;lo=Math.max(lo,m-s);hi=Math.min(hi,m+s);if(hi-lo<1e-6)break}a[i]=best}
  a=adjFit(B,w,h,a).map(v=>Math.round(v*1e5)/1e5);if(B.own)it.r=Math.max(.1,Math.round(a[0]*Math.min(w,h)*100)/100);else it.adj=a}
/* the numbers as Office writes them, and back */
const adjAv=it=>{const B=ADJ[it.shape],a=adjOf(it);return a&&!B.own?a.map((v,i)=>`<a:gd name="adj${a.length>1?i+1:''}" fmla="val ${Math.round(B.g?.[i]?(v%360)*6e4:v*1e5)}"/>`).join(''):''};
function adjFrom(k,L){const B=ADJ[k];if(!B||B.own)return null;const a=B.d.slice();let any=false;for(const[n,v]of L){const i=/^adj(\d*)$/.exec(n);if(!i||!isFinite(v))continue;const j=(+i[1]||1)-1;if(j<a.length){a[j]=B.g?.[j]?((v/6e4)%360+360)%360:v/1e5;any=true}}return any||B.i||B.up?a.map(v=>Math.round(v*1e5)/1e5):null}
function ringsOf(it){const rs=ringsOf0(it);if(it.type!=='shape'||!(it.flh||it.flv))return rs;return rs.map(r=>r.map(([x,y])=>[it.flh?it.w-x:x,it.flv?it.h-y:y]))}
function ringsOf0(it){
  if(it.type==='shape'){if(it.shape==='custom')return it.pts.map(r=>NP(r,it.w,it.h));return(SHAPES[it.shape]||SHAPES.rect)[1](it.w,it.h,it)}
  if(it.type==='ellipse')return SHAPES.ellipse[1](it.w,it.h);
  if(it.type==='rect')return it.r>0?SHAPES.rrect[1](it.w,it.h,it):SHAPES.rect[1](it.w,it.h);
  if(it.type==='image'&&it.mask)return(SHAPES[it.mask]||SHAPES.rect)[1](it.w,it.h,it);
  return SHAPES.rect[1](it.w,it.h);
}
const ringsD=rs=>rs.map(r=>'M'+r.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'Z').join('');
const shapeD=it=>it.open?ringsOf(it).map(r=>'M'+r.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')).join(''):ringsD(ringsOf(it));
/* page borders (BorderArt-style) */
const BART=[['line','Single line'],['double','Double line'],['thickthin','Thick and thin'],['dash','Dashes'],['dots','Dots'],['squares','Squares'],['diamonds','Diamonds'],['stars','Stars'],['hearts','Hearts'],['seals','Sunbursts'],['clouds','Clouds'],['crosses','Crosses'],['triple','Triple line'],['thinthick','Thin and thick'],['dashdot','Dash and dot'],['corners','Line with corners'],['checks','Checks'],['zigzag','Zigzag'],['scallop','Scallops'],['rope','Rope'],['triangles','Triangles'],['arrows','Arrows'],['hexagons','Hexagons'],['rings','Rings'],['frames','Open squares'],['plaques','Plaques'],['moons','Moons'],['suns','Suns'],['sparkles','Sparkles'],['drops','Drops'],['bolts','Lightning'],['stardot','Stars and dots'],['diadot','Diamonds and dots'],['heartdot','Hearts and dots'],['sqdia','Squares and diamonds'],['ringdot','Rings and dots']];
const BSYM={dots:'ellipse',squares:'rect',diamonds:'diamond',stars:'star5',hearts:'heart',seals:'seal',clouds:'cloud',crosses:'plus',triangles:'triangle',arrows:'chevron',hexagons:'hexagon',rings:'donut',frames:'frame',plaques:'plaque',moons:'moon',suns:'star12',sparkles:'star4',drops:'tear',bolts:'lightning',stardot:'star5',diadot:'diamond',heartdot:'heart',sqdia:'rect',ringdot:'donut'},BSYM2={stardot:'ellipse',diadot:'ellipse',heartdot:'ellipse',sqdia:'diamond',ringdot:'ellipse'},BTURN=new Set(['arrows','triangles']);
function borderD(B,w,h){if(!B||!B.art)return'';const z=Math.max(2,+B.size||14),i=Math.max(0,+(B.inset??24)),x0=i,y0=i,x1=w-i,y1=h-i,R=[];
  const bar=(ax,ay,bx,by)=>R.push([[ax,ay],[bx,ay],[bx,by],[ax,by]]);
  const frame=(d,t)=>{bar(x0+d,y0+d,x1-d,y0+d+t);bar(x0+d,y1-d-t,x1-d,y1-d);bar(x0+d,y0+d,x0+d+t,y1-d);bar(x1-d-t,y0+d,x1-d,y1-d)};
  if(B.art==='line')frame(0,z/6);else if(B.art==='double'){frame(0,z/9);frame(z/3,z/9)}else if(B.art==='thickthin'){frame(0,z/3.5);frame(z/2.2,z/12)}
  else if(B.art==='triple'){frame(0,z/14);frame(z/5,z/14);frame(z/2.5,z/14)}else if(B.art==='thinthick'){frame(0,z/12);frame(z/5,z/3.5)}
  else if(B.art==='corners'){const t=z/10,m=z/2;bar(x0+z,y0+m-t/2,x1-z,y0+m+t/2);bar(x0+z,y1-m-t/2,x1-z,y1-m+t/2);bar(x0+m-t/2,y0+z,x0+m+t/2,y1-z);bar(x1-m-t/2,y0+z,x1-m+t/2,y1-z);for(const[a,b]of[[x0+m,y0+m],[x1-m,y0+m],[x0+m,y1-m],[x1-m,y1-m]])R.push([[a,b-m],[a+m,b],[a,b+m],[a-m,b]])}
  else if(['checks','zigzag','scallop','rope','dashdot'].includes(B.art)){const side=(len,P)=>{const k=B.art,u=k==='checks'?z*.6:k==='dashdot'?z*1.5:k==='rope'?z*.55:z*.8,n=Math.max(2,Math.round(len/u)),q=len/n;for(let i=0;i<n;i++){const a=i*q;if(k==='checks'){const c=i%2,h=z*.3;R.push([[a,c*h],[a+q,c*h],[a+q,(c+1)*h],[a,(c+1)*h]].map(P))}else if(k==='zigzag')R.push([[a,0],[a+q,0],[a+q/2,z*.7]].map(P));else if(k==='scallop')R.push([...Array(11)].map((_,j)=>[a+q/2-q/2*Math.cos(Math.PI*j/10),q*.55*Math.sin(Math.PI*j/10)]).map(P));else if(k==='rope')R.push([[a+q*.3,0],[a+q*.95,0],[a+q*.7,z*.45],[a+q*.05,z*.45]].map(P));else{R.push([[a,0],[a+q*.55,0],[a+q*.55,z/6],[a,z/6]].map(P));R.push([[a+q*.72,0],[a+q*.72+z/6,0],[a+q*.72+z/6,z/6],[a+q*.72,z/6]].map(P))}}};
    const fl=f=>p=>f(p);side(x1-x0,fl(([a,b])=>[x0+a,y0+b]));side(x1-x0,fl(([a,b])=>[x1-a,y1-b]));side(y1-y0,fl(([a,b])=>[x1-b,y0+a]));side(y1-y0,fl(([a,b])=>[x0+b,y1-a]));
    /* all pieces must run the same way round or crossings cut holes */
    for(const q of R){let A=0;for(let i=0;i<q.length;i++){const p=q[i],o=q[(i+1)%q.length];A+=p[0]*o[1]-o[0]*p[1]}if(A<0)q.reverse()}}
  else if(B.art==='dash'){const t=z/6,L=z*.9,G=z*.5;for(const[ax,ay,bx,by]of[[x0,y0,x1,y0],[x0,y1-t,x1,y1-t]]){const n=Math.max(1,Math.round((bx-ax+G)/(L+G))),st=(bx-ax-n*L)/Math.max(1,n-1);for(let k=0;k<n;k++){const a=ax+k*(L+st);bar(a,ay,a+L,ay+t)}}
    for(const xx of[x0,x1-t]){const n=Math.max(1,Math.round((y1-y0+G)/(L+G))),st=(y1-y0-n*L)/Math.max(1,n-1);for(let k=0;k<n;k++){const a=y0+k*(L+st);bar(xx,a,xx+t,a+L)}}}
  else{const sh=SHAPES[BSYM[B.art]];if(!sh)return'';const sz=z*.82,base=sh[1](sz,sz),s2=BSYM2[B.art],z2=sz*(B.art==='sqdia'?.9:.42),b2=s2?SHAPES[s2][1](z2,z2):null,turn=BTURN.has(B.art),put=(cx,cy,k=0,rt=0)=>{const alt=b2&&k%2,b_=alt?b2:base,q=alt?z2:sz,a=turn?rt*Math.PI/2:0,co=Math.round(Math.cos(a)),si=Math.round(Math.sin(a));for(const r of b_)R.push(r.map(([px,py])=>{const u=px-q/2,v=py-q/2;return[cx+u*co-v*si,cy+u*si+v*co]}))};
    const cx0=x0+z/2,cy0=y0+z/2,cx1=x1-z/2,cy1=y1-z/2,ev=v=>s2?Math.max(2,2*Math.round(v/2)):v,nx=ev(Math.max(1,Math.round((cx1-cx0)/(z*(s2?1:1.2))))),ny=ev(Math.max(1,Math.round((cy1-cy0)/(z*(s2?1:1.2)))));
    for(let k=0;k<=nx;k++){const x=cx0+(cx1-cx0)*k/nx;put(x,cy0,k,0);put(x,cy1,k,2)}for(let k=1;k<ny;k++){const y=cy0+(cy1-cy0)*k/ny;put(cx0,y,k,3);put(cx1,y,k,1)}}
  return ringsD(R)}
const gStop=([p,c,a])=>`<stop offset="${+p}" stop-color="${esc(c)}"${a<1?` stop-opacity="${+a}"`:''}/>`;
const gStops=it=>Array.isArray(it.gs)&&it.gs.length>1&&it.gs.every(q=>Array.isArray(q)&&q[0]>=0&&q[0]<=1&&/^#[0-9a-f]{6}$/i.test(q[1])&&(q[2]==null||q[2]>=0&&q[2]<=1))?it.gs:[[0,it.fill],[1,it.g2||'#ffffff']];
const stopAt=(S,t)=>{for(let i=1;i<S.length;i++)if(t<=S[i][0]||i===S.length-1){const a=S[i-1],b=S[i];return lerpHex(a[1],b[1],Math.max(0,Math.min(1,(t-a[0])/((b[0]-a[0])||1))))}return S[0][1]},gradCol=(it,t)=>stopAt(gStops(it),t);
/* square rings (from a corner or from the centre, as Office draws them): four triangles that meet in the middle point, each a straight gradient */
const isSq=it=>it?.grad==='r'&&!!it.gsq&&!(it.gsq===2&&it.type==='shape'&&it.shape==='ellipse');
function sqTris(cx,cy,w,h,o=0){return[[0,0,0,h,0,cy],[w,0,w,h,w,cy],[0,0,w,0,cx,0],[0,h,w,h,cx,h]].map(([ax,ay,bx,by,ex,ey])=>{const q=1+o,X=v=>cx+(v-cx)*q,Y=v=>cy+(v-cy)*q;return{p:[[cx,cy],[X(ax),Y(ay)],[X(bx),Y(by)]],e:[ex,ey]}}).filter(T=>Math.abs(T.e[0]-cx)+Math.abs(T.e[1]-cy)>1e-6)}
function sqBody(id,cx,cy,w,h,S){const f=v=>Math.round(v*1e3)/1e3,F=sqTris(cx,cy,w,h,.06);return F.map((T,i)=>`<linearGradient id="${id}q${i}" gradientUnits="userSpaceOnUse" x1="${f(cx)}" y1="${f(cy)}" x2="${f(T.e[0])}" y2="${f(T.e[1])}">${S.map(gStop).join('')}</linearGradient><path d="M${T.p.map(q=>q.map(f).join(' ')).join('L')}Z" fill="url(#${id}q${i})" shape-rendering="crispEdges"/>`).join('')}
const sqURL=(S,C)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" preserveAspectRatio="none">${sqBody('g',gPct(C.gx)*100,gPct(C.gy)*100,100,100,S)}</svg>`).replace(/[()']/g,c=>'%'+c.charCodeAt(0).toString(16))}")`.replace(/"/g,'');
const gCss=(d,S,A,C)=>d==='r'&&C?.gsq?`${sqURL(S,C)} 0 0/100% 100% no-repeat`:d==='r'?`radial-gradient(farthest-corner${C&&(C.gx!=null||C.gy!=null)?` at ${gPct(C.gx)*100}% ${gPct(C.gy)*100}%`:''},${S.map(([p,c])=>`${c} ${p*100}%`).join(',')})`:`linear-gradient(${d==='h'?'90deg':d==='d'?'to bottom right':d==='a'?((+A||0)+90)%360+'deg':'180deg'},${S.map(([p,c])=>`${c} ${p*100}%`).join(',')})`;
/* where a gradient starts and ends, in points from the object's corner; 0 degrees = left to right, 90 = top to bottom */
const gAng=it=>((Math.round(+it.ga||0)%360)+360)%360,gLine=it=>{const w=it.w||1,h=it.h||1;if(it.grad==='h')return[0,0,w,0];if(it.grad==='d'){const k=2/(1/(w*w)+1/(h*h));return[0,0,k/w,k/h]}if(it.grad==='a'){const a=gAng(it)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),l=(Math.abs(w*c)+Math.abs(h*s))/2;return[w/2-c*l,h/2-s*l,w/2+c*l,h/2+s*l]}return[0,0,0,h]},gPct=v=>v==null||!isFinite(v)?.5:Math.max(0,Math.min(100,+v))/100,gRad=it=>{const x=gPct(it.gx),y=gPct(it.gy);const k=it.gsq===2?1:Math.SQRT2;return[x*it.w,y*it.h,k*Math.max(x,1-x)*it.w,k*Math.max(y,1-y)*it.h]},gCol=q=>q[2]<1?`rgba(${parseInt(q[1].slice(1,3),16)},${parseInt(q[1].slice(3,5),16)},${parseInt(q[1].slice(5,7),16)},${Math.max(0,+q[2])})`:q[1];
const tgrOf=it=>(it.type==='text'||it.type==='shape')&&it.tgr&&typeof it.tgr==='object'&&Array.isArray(it.tgr.s)?{d:['h','d'].includes(it.tgr.d)?it.tgr.d:'v',s:gStops({gs:it.tgr.s,fill:it.color||'#111111',g2:it.color||'#111111'})}:null;
const tgrCss=it=>{const g=tgrOf(it);return g?`background:${gCss(g.d,g.s)};-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;caret-color:#111;text-decoration-color:${it.color};${tshOf(it)&&!tshPic(it)?`text-shadow:none;filter:drop-shadow(${tshCss(tshOf(it))});`:''}`:''};
const bartOf=it=>it.bart&&typeof it.bart==='object'&&it.bart.art?{art:it.bart.art,size:Math.max(3,Math.min(60,+it.bart.size||12)),color:/^#[0-9a-f]{6}$/i.test(it.bart.color||'')?it.bart.color:'#111111',inset:0}:null;
const bartSVG=it=>{const B=bartOf(it);return B?`<svg class="pborder" style="z-index:1" width="${it.w}" height="${it.h}" viewBox="0 0 ${it.w} ${it.h}"><path d="${borderD(B,it.w,it.h)}" fill="${B.color}"/></svg>`:''};
const edgeW=it=>(it.ew||0)+(it.stroke&&it.type==='text'?it.sw:0)+(it.type==='text'&&bartOf(it)?bartOf(it).size:0);
/* see-through fills and picture or texture fills */
const fopOf=it=>it.fop==null||it.fop===''?1:Math.max(0,Math.min(1,+it.fop/100||0)),fCol=(it,c)=>{const o=fopOf(it);if(o>=1||!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c||''))return c;const x=c.length===4?'#'+[...c.slice(1)].map(q=>q+q).join(''):c;return x+Math.round(o*255).toString(16).padStart(2,'0')};
const fpicOk=it=>typeof it.fpic==='string'&&/^data:image\/(png|jpe?g|webp);base64,[\w+/=]+$/.test(it.fpic);
const fpicSVG=(it,d)=>{if(!fpicOk(it))return'';const o=fopOf(it),z=Math.max(8,+it.fpz||72),id='fp_'+esc(it.id),D=d||`M0 0H${it.w}V${it.h}H0Z`;return`<svg class="pborder" width="${it.w}" height="${it.h}" viewBox="0 0 ${it.w} ${it.h}" style="z-index:0"><defs>${it.fpm==='tile'?`<pattern id="${id}" width="${z}" height="${z}" patternUnits="userSpaceOnUse"><image href="${it.fpic}" width="${z}" height="${z}" preserveAspectRatio="none"/></pattern>`:`<pattern id="${id}" width="${it.w}" height="${it.h}" patternUnits="userSpaceOnUse"><image href="${it.fpic}" width="${it.w}" height="${it.h}" preserveAspectRatio="${it.fpm==='cover'?'xMidYMid slice':'none'}"/></pattern>`}</defs><path d="${D}" fill="url(#${id})" fill-opacity="${o}" fill-rule="nonzero"/></svg>`};
const pageBorder=(pg,d=doc)=>pg&&pg!==d.master&&d.border?.art&&!pg.noBorder?d.border:null;
/* pattern fills */
const PATS=[['','None'],['dots','Dots'],['stripes','Stripes across'],['vstripes','Stripes down'],['diag','Diagonal stripes'],['grid','Grid'],['checks','Checks'],['cross','Diagonal grid']];
/* the 48 patterns of Publisher and Office: eight rows of eight dots each, one letter pair a row */
const PATB={pct5:['5%','8000000008000000'],pct10:['10%','8000080080000800'],pct20:['20%','8800220088002200'],pct25:['25%','8822882288228822'],pct30:['30%','aa44aa11aa44aa11'],pct40:['40%','aa55aa51aa55aa15'],pct50:['50%','aa55aa55aa55aa55'],pct60:['60%','ee55bb55ee55bb55'],pct70:['70%','77dd77dd77dd77dd'],pct75:['75%','77ffddff77ffddff'],pct80:['80%','ffeffffeffeffffe'],pct90:['90%','fffffff7ffffff7f'],ltDnDiag:['Light downward diagonal','8844221188442211'],ltUpDiag:['Light upward diagonal','1122448811224488'],dkDnDiag:['Dark downward diagonal','cc663399cc663399'],dkUpDiag:['Dark upward diagonal','3366cc993366cc99'],wdDnDiag:['Wide downward diagonal','c1e070381c0e0783'],wdUpDiag:['Wide upward diagonal','c183070e1c3870e0'],ltVert:['Light vertical','8888888888888888'],ltHorz:['Light horizontal','ff000000ff000000'],narVert:['Narrow vertical','aaaaaaaaaaaaaaaa'],narHorz:['Narrow horizontal','ff00ff00ff00ff00'],dkVert:['Dark vertical','cccccccccccccccc'],dkHorz:['Dark horizontal','ffff0000ffff0000'],dashDnDiag:['Dashed downward diagonal','0000884422110000'],dashUpDiag:['Dashed upward diagonal','0000112244880000'],dashHorz:['Dashed horizontal','f00000000f000000'],dashVert:['Dashed vertical','8080808008080808'],smConfetti:['Small confetti','8010022001084004'],lgConfetti:['Large confetti','b130031bd8c00c8d'],zigZag:['Zig zag','8142241881422418'],wave:['Wave','001825c0001825c0'],diagBrick:['Diagonal brick','0102040818244281'],horzBrick:['Horizontal brick','ff808080ff080808'],weave:['Weave','8854224588142251'],plaid:['Plaid','aa55aa55f0f0f0f0'],divot:['Divot','0010081000800180'],dotGrid:['Dotted grid','aa00800080008000'],dotDmnd:['Dotted diamond','8000220008002200'],shingle:['Shingle','038448300c020101'],trellis:['Trellis','ff66ff99ff66ff99'],sphere:['Sphere','7798f8f877898f8f'],smGrid:['Small grid','ff888888ff888888'],lgGrid:['Large grid','ff80808080808080'],smCheck:['Small checker board','9966669999666699'],lgCheck:['Large checker board','f0f0f0f00f0f0f0f'],openDmnd:['Outlined diamond','8244281028448201'],solidDmnd:['Solid diamond','10387cfe7c381000'],
  horz:['Lines across','ff00000000000000',1],vert:['Lines down','8080808080808080',1],cross:['Crossed lines','ff80808080808080',1],dnDiag:['Lines falling','8040201008040201',1],upDiag:['Lines rising','0102040810204080',1],diagCross:['Crossed diagonal lines','8142241818244281',1]};
const patB=k=>k!=='cross'&&Object.hasOwn(PATB,k)?PATB[k]:null,patRows=b=>b.match(/../g).map(x=>parseInt(x,16)),PATK=new Map();
/* the dots that touch become one outline, so no hairlines show between them */
function patTrace(b,w,h,g){const B=patRows(b),u=g/8,C=Math.ceil(w/u-1e-6),R=Math.ceil(h/u-1e-6);if(!(C>0&&R>0))return'';const N=C+1,O=new Uint8Array(N*(R+1)),on=(x,y)=>x>=0&&y>=0&&x<C&&y<R&&(B[y&7]>>(7-(x&7))&1),X=v=>Math.round(Math.min(w,v*u)*1e3)/1e3,Y=v=>Math.round(Math.min(h,v*u)*1e3)/1e3,D=[1,N,-1,-N],S=[];
  for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(on(x,y)){const i=y*N+x;if(!on(x,y-1))O[i]|=1;if(!on(x+1,y))O[i+1]|=2;if(!on(x,y+1))O[i+N+1]|=4;if(!on(x-1,y))O[i+N]|=8}
  for(let s=0;s<O.length;s++)while(O[s]){let i=s,d=[0,1,2,3].find(k=>O[s]>>k&1);const d0=d;S.push('M'+X(i%N)+' '+Y(i/N|0));for(;;){do{O[i]&=~(1<<d);i+=D[d]}while(O[i]>>d&1&&!(O[i]>>((d+1)&3)&1));const n=[1,3,0].map(t=>(d+t)&3).find(k=>O[i]>>k&1);if(n==null||i===s&&d0!==d&&!(O[i]))break;S.push(d&1?'V'+Y(i/N|0):'H'+X(i%N));d=n}S.push('Z')}
  return S.join('')}
/* which pattern a small picture of eight by eight dots is: [name, swapped] */
function patFind(px){const T=patFind.t||(patFind.t=(()=>{const M=new Map();for(const q of[0,1])for(const[k,[,b]]of Object.entries(PATB)){const A=patRows(b);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const s=A.map((_,i)=>{const v=A[(i+y)&7],z=(v<<x|v>>(8-x))&255;return(q?255-z:z).toString(16).padStart(2,'0')}).join('');if(!M.has(s))M.set(s,[k,!!q])}}return M})());let s='';for(let i=0;i<64;i+=8)s+=parseInt(px.slice(i,i+8).map(v=>v?1:0).join(''),2).toString(16).padStart(2,'0');return T.get(s)||null}
async function patOfPic(u){try{const m=await loadImg(u);if(m.width!==8||m.height!==8)return null;const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,8,8);x.drawImage(m,0,0);const d=x.getImageData(0,0,8,8).data;return patFind(Array.from({length:64},(_,i)=>d[i*4]+d[i*4+1]+d[i*4+2]<383))}catch(e){return null}}
const patPut=(o,n,fg,bg)=>Object.assign(o,{pat:n[0]==='cross'?'lgGrid':n[0],pz:6,pc:n[1]?bg:fg,fill:n[1]?fg:bg});
const patSVG=it=>it.pat&&!fpicOk(it)?`<svg class="pborder" width="${it.w}" height="${it.h}" viewBox="0 0 ${it.w} ${it.h}" style="z-index:0">${patPath(it)}</svg>`:'';
/* a pattern on a large area is one block of 8 by 8 pieces, set down again and again */
const patBig=(it,lim=6e4)=>{const b=patB(it.pat),z=Math.max(2,+it.pz||6);if(!b||it.w*it.h*64/(z*z)<lim)return null;const B=patRows(b[1]);if(B.every(v=>v===0||v===255)||B.every(v=>v===B[0]))return null;const W=z*8,L=[];for(let y=0;y<it.h;y+=W)for(let x=0;x<it.w;x+=W)L.push([x,y]);return{W,L,d:patternD(it.pat,W,W,z)}};
const patPath=(it,at='')=>{const B=patBig(it),f=`fill="${esc(patCol(it))}" ${at}`;if(!B)return`<path d="${patternD(it.pat,it.w,it.h,it.pz)}" ${f}/>`;const id='pt_'+esc(it.id);return`<g ${f}><path id="${id}" d="${B.d}"/>${B.L.slice(1).map(([x,y])=>`<use href="#${id}" x="${x}" y="${y}"/>`).join('')}</g>`};
const KINDN={text:'text box',image:'picture',shape:'shape',line:'line',table:'table',chart:'chart',code:'code',field:'answer box'};
function patPdf(p,it,H,op){const B=patBig(it,1e4),L=PDFLib,color=hexRgb(patCol(it));if(!B)return p.drawSvgPath(patternD(it.pat,it.w,it.h,it.pz),{x:it.x,y:H-it.y,color,opacity:op});let x=0,y=0;const F=v=>String(Math.round(v*1e3)/1e3),s=B.d.replace(/M([\d.]+) ([\d.]+)|H([\d.]+)|V([\d.]+)|Z/g,(m,a,b,h,v)=>{if(a!=null){x=+a;y=+b;return F(x)+' '+F(-y)+' m\n'}if(h!=null)x=+h;else if(v!=null)y=+v;else return'h\n';return F(x)+' '+F(-y)+' l\n'})+'f',c=p.doc.context,ref=c.register(c.flateStream(s,{Type:'XObject',Subtype:'Form',BBox:[0,-B.W,B.W,0],Resources:{}})),nm=p.node.newXObject('Pat',ref),gs=op<1?p.maybeEmbedGraphicsState({opacity:op}):null;
  p.pushOperators(L.pushGraphicsState(),...(gs?[L.setGraphicsState(gs)]:[]),L.setFillingColor(color),L.concatTransformationMatrix(1,0,0,1,it.x,H-it.y));for(const[a,b]of B.L)p.pushOperators(L.pushGraphicsState(),L.concatTransformationMatrix(1,0,0,1,a,-b),L.drawObject(nm),L.popGraphicsState());p.pushOperators(L.popGraphicsState())}
const patSwatch=(k,f='#1f2933',b='#fff',w=36,h=24)=>`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${patB(k)?'shape-rendering="crispEdges"':''} style="stroke:none;fill:none"><rect width="${w}" height="${h}" style="fill:${esc(b)}"/><path d="${patternD(k,w,h,8)}" style="fill:${esc(f)}"/></svg>`;
const patGrid=(it,n)=>{const f=it?patCol(it):'#1f2933',b=it?.fill||'#ffffff',B=(k,l)=>`<button data-act="patset:${k}" title="${esc(l)}" aria-label="${esc(l)}" style="width:auto;height:auto;padding:2px;line-height:0;background:none${(it?.pat||'')===k?';outline:2px solid var(--ac)':''}">${patSwatch(k,f,b)}</button>`,G=`display:grid;grid-template-columns:repeat(${n},auto);gap:2px;justify-content:start;grid-column:1/-1`;return`<div style="${G}">${Object.entries(PATB).filter(q=>!q[1][2]).map(([k,q])=>B(k,q[0])).join('')}</div><div style="${G};margin-top:6px">${PATS.slice(1).map(([k,l])=>B(k,l+' (large)')).join('')}</div>`};
function patternD(k,w,h,g){const pb=patB(k);if(pb){const z=Math.max(2,+g||6),key=[k,w,h,z].join();let d=PATK.get(key);if(d==null){d=patTrace(pb[1],w,h,z);if(PATK.size>60)PATK.clear();PATK.set(key,d)}return d}g=Math.max(3,+g||8);const R=[],bar=(a,b,c,d)=>R.push([[a,b],[c,b],[c,d],[a,d]]),t=g*.28;
  if(k==='dots'){const r=g*.17;let row=0;for(let y=g/2;y<h+g;y+=g*.866,row++)for(let x=(row%2?g:g/2);x<w+g;x+=g)R.push(Array.from({length:10},(_,i)=>[x+r*Math.cos(i*Math.PI/5),y+r*Math.sin(i*Math.PI/5)]))}
  else if(k==='stripes')for(let y=0;y<h;y+=g)bar(0,y,w,y+t);
  else if(k==='vstripes')for(let x=0;x<w;x+=g)bar(x,0,x+t,h);
  else if(k==='grid'){const q=g*.1;for(let y=0;y<h;y+=g)bar(0,y,w,y+q);for(let x=0;x<w;x+=g)bar(x,0,x+q,h)}
  else if(k==='checks'){const c=g/2;for(let y=0,r=0;y<h;y+=c,r++)for(let x=(r%2)*c;x<w;x+=2*c)bar(x,y,Math.min(w,x+c),Math.min(h,y+c))}
  else if(k==='diag'||k==='cross'){const q=k==='cross'?g*.1:t*.8;for(let x=-h;x<w;x+=g)R.push([[x,0],[x+q,0],[x+q+h,h],[x+h,h]]);if(k==='cross')for(let x=0;x<w+h;x+=g)R.push([[x,0],[x+q,0],[x+q-h,h],[x-h,h]])}
  return ringsD(R)}
const patCol=it=>{if(it.pc)return it.pc;const h=String(it.fill||'#ffffff').replace('#','').padEnd(6,'f'),[r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0);return(.299*r+.587*g+.114*b)/255>.6?'#555555':'#ffffff'};
/* WordArt warps: text set along a path, shared by screen and PDF */
const WARPS=[['','None (normal text)'],['arch','Arch up'],['archdown','Arch down'],['circle','Circle'],['button','Button, three lines'],['wave','Wave'],['slant','Slant up']];
function warpPts(k,w,h,S){const m=Math.max(2,S*.08),N=240,P=[];for(let i=0;i<=N;i++){const t=i/N;let x,y;
    if(k==='arch'){x=w/2-(w/2-m)*Math.cos(Math.PI*t);const lo=h-m-S*.25;y=lo-(lo-S)*Math.sin(Math.PI*t)}
    else if(k==='archdown'){x=w/2-(w/2-m)*Math.cos(Math.PI*t);const hi=S;y=hi+(h-m-S*.25-hi)*Math.sin(Math.PI*t)}
    else if(k==='circle'){const a=Math.PI+2*Math.PI*t,rx=Math.max(4,w/2-S*.95),ry=Math.max(4,h/2-S*.95);x=w/2+rx*Math.cos(a);y=h/2+ry*Math.sin(a)}
    else if(k==='wave'){x=m+(w-2*m)*t;const A=Math.max(0,(h-S*1.3)/2)*.7;y=h/2+S*.35+A*Math.sin(2*Math.PI*t)}
    else{x=m+(w-2*m)*t;const lo=h-m-S*.25;y=lo-(lo-S)*t}
    P.push([x,y])}return P}
/* the pieces words are cut into to stand along a line, from left to right: letters with their accents, Hindi words whole, Arabic letters that join together */
const RTLX=/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;let GSEG=null;
function warpUnits(t){if(!/[^\u0000-\u02ff\u0370-\u058f\u1e00-\u2bff]/.test(t))return[...t];
  if(!GSEG&&typeof Intl!=='undefined'&&Intl.Segmenter)GSEG=new Intl.Segmenter('en',{granularity:'grapheme'});const gr=x=>GSEG?[...GSEG.segment(x)].map(q=>q.segment):[...x],L=t.split(/( +)/).filter(Boolean),R=L.map(w=>RTLX.test(w));
  const one=(w,r)=>{if(r){const m=w.match(/[0-9\u0660-\u0669\u06f0-\u06f9]+(?:[.,:\/][0-9\u0660-\u0669\u06f0-\u06f9]+)*|[^0-9\u0660-\u0669\u06f0-\u06f9]+/g)||[];return m.flatMap(x=>/^[0-9\u0660-\u0669\u06f0-\u06f9]/.test(x)?[x]:/[\u0600-\u08ff\ufb50-\ufdff\ufe70-\ufefc]/.test(x)?x.match(/[^\u0621-\u0625\u0627\u0629\u062f-\u0632\u0648\u0649\u0671-\u0673\u0675-\u0677\u0688-\u0699\u06c0\u06c3-\u06cb\u06cd\u06cf\u06d2\u06d3\u06d5]*[\u0621-\u0625\u0627\u0629\u062f-\u0632\u0648\u0649\u0671-\u0673\u0675-\u0677\u0688-\u0699\u06c0\u06c3-\u06cb\u06cd\u06cf\u06d2\u06d3\u06d5]?[\u064b-\u065f\u0670]*/g).filter(Boolean):gr(x)).reverse()}
    return/[\u0900-\u0dff\u1000-\u109f\u1780-\u17ff]/.test(w)?[w]:gr(w)};
  /* right-to-left words change places with their neighbours; numbers after them go along */
  const O=[];for(let i=0;i<L.length;i++){if(!R[i]){O.push(...one(L[i],false));continue}let j=i,k=i;while(++k<L.length)if(R[k]||/^[\d\u0660-\u0669\u06f0-\u06f9.,:\/%-]+$/.test(L[k]))j=k;else if(L[k].trim())break;for(let q=j;q>=i;q--)O.push(...(R[q]?one(L[q],true):[L[q]]));i=j}return O}
/* where line i of n stands: arches lie inside each other, a button has a line above, lines across the middle and a line below */
function warpLine(k,w,h,S,i,n){const m=Math.max(2,S*.08),g=S*1.12,N=160,P=[];
  if(k==='button'){const rx=w/2-m-S*.75,top=h/2-S*.95,bot=h/2-m-S*.05,mid=n>2?n-2:1;if(i&&(i<n-1||n<3)){const y=h/2+S*.35+(i-1-(mid-1)/2)*g,x=Math.max(2,(rx-S*.2)*Math.sqrt(Math.max(.05,1-((Math.abs(i-1-(mid-1)/2)*g+S*.4)/Math.max(1,top-S*.2))**2)));return[[w/2-x,y],[w/2+x,y]]}
    for(let j=0;j<=N;j++){const a=Math.PI*(.04+.92*j/N);P.push(i?[w/2-(rx+S*.7)*Math.cos(a),h/2+Math.max(2,bot-S*.2)*Math.sin(a)]:[w/2-rx*Math.cos(a),h/2-Math.max(2,top)*Math.sin(a)])}return P}
  const up=k==='arch',d=up?i:n-1-i,rx=Math.max(1,w/2-m-(up?S*.75:0)-d*g),lo=h-m-S*.25,ry=Math.max(1,lo-S-d*g);for(let j=0;j<=N;j++){const a=Math.PI*j/N;P.push([w/2-rx*Math.cos(a),up?lo-ry*Math.sin(a):S+ry*Math.sin(a)])}return P}
function warpLines(it,L,unitW){const n=L.length,D=L.map(t=>{const chars=warpUnits(t),u=chars.map((c,i)=>{const x=chars[i+1];return unitW(c)+(x&&c.trim()&&x.trim()&&!RTLX.test(c+x)?unitW(c+x)-unitW(c)-unitW(x):0)});return{chars,u,U:u.reduce((a,b)=>a+b,0)||1}}),k=it.warp,
    len=P=>{const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return c},fits=S=>D.every((d,i)=>len(warpLine(k,it.w,it.h,S,i,n)).at(-1)*(k==='archdown'?Math.max(.3,1-.75*S*Math.PI/Math.max(1,len(warpLine(k,it.w,it.h,S,i,n)).at(-1))):.97)>=d.U*S);
  let lo=1,hi=k==='button'?it.h/(Math.max(3,n)*1.15):it.h/(n*1.12+(k==='arch'?.6:2.3));for(let i=0;i<18;i++){const S=(lo+hi)/2;if(fits(S))lo=S;else hi=S}
  const S=lo,G=[];D.forEach((d,li)=>{const P=warpLine(k,it.w,it.h,S,li,n),c=len(P),T=c.at(-1);let sx=(T-d.U*S)/2;d.chars.forEach((ch,i)=>{const a=d.u[i]*S,z=Math.max(0,Math.min(T,sx+a/2));let j=1;while(j<c.length-1&&c[j]<z)j++;const f=(z-c[j-1])/((c[j]-c[j-1])||1),ang=Math.atan2(P[j][1]-P[j-1][1],P[j][0]-P[j-1][0]),x=P[j-1][0]+(P[j][0]-P[j-1][0])*f,y=P[j-1][1]+(P[j][1]-P[j-1][1])*f;G.push({ch,x:x-Math.cos(ang)*a/2,y:y-Math.sin(ang)*a/2,ang});sx+=a})});return{S,G}}
function warpLayout(it,text,unitW){if(it.warp==='button'||it.warp==='arch'||it.warp==='archdown'){const L=String(text??'').split('\n').map(q=>q.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,8);if(!L.length)return null;if(L.length>1||it.warp==='button')return warpLines(it,L,unitW)}const t=String(text??'').replace(/\s*\n\s*/g,' ').trim();if(!t)return null;const chars=warpUnits(t),u=chars.map((c,i)=>{const n=chars[i+1];return unitW(c)+(n&&c.trim()&&n.trim()&&!RTLX.test(c+n)?unitW(c+n)-unitW(c)-unitW(n):0)}),U=u.reduce((a,b)=>a+b,0)||1,k=it.warp,w=it.w,h=it.h;
  const Smax=k==='circle'?Math.min(w,h)*.2:k==='wave'?h*.45:h*.55;let S=Math.min(Smax,it.size*3),P,cum,L;
  for(let n=0;n<6;n++){P=warpPts(k,w,h,S);cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));L=cum.at(-1);const want=Math.min(Smax,L*(k==='circle'?.98:.96)/U);if(Math.abs(want-S)<.05)break;S=want}
  const at=sx=>{sx=Math.max(0,Math.min(L,sx));let j=1;while(j<cum.length-1&&cum[j]<sx)j++;const f=(sx-cum[j-1])/((cum[j]-cum[j-1])||1);const x=P[j-1][0]+(P[j][0]-P[j-1][0])*f,y=P[j-1][1]+(P[j][1]-P[j-1][1])*f;return[x,y,Math.atan2(P[j][1]-P[j-1][1],P[j][0]-P[j-1][0])]};
  let sx=k==='circle'?0:(L-U*S)/2;const G=[];chars.forEach((ch,i)=>{const a=u[i]*S,[mx,my,ang]=at(sx+a/2);G.push({ch,x:mx-Math.cos(ang)*a/2,y:my-Math.sin(ang)*a/2,ang});sx+=a});return{S,G}}
function warpHTML(it,text){const css=FT(it.font).css,fm=fmet(css);setMF(cssFont({...it,size:100}));const W=warpLayout(it,text,ch=>mctx.measureText(ch).width/100);if(!W)return'';const o=(fm.A-fm.D)*W.S/2,GR=tgrOf(it);if(GR){const id='tg'+uid(),f=v=>v.map(n=>n.toFixed(2)).join(' ');return`<svg width="${it.w}" height="${it.h}" style="position:absolute;left:0;top:0;overflow:visible" role="img" aria-label="${esc(text)}"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${GR.d==='v'?0:1}" y2="${GR.d==='h'?0:1}" gradientTransform="scale(${it.w} ${it.h})">${GR.s.map(([p,c])=>`<stop offset="${p}" stop-color="${esc(c)}"/>`).join('')}</linearGradient></defs>${W.G.map(g=>g.ch.trim()?`<text x="${g.x.toFixed(2)}" y="${g.y.toFixed(2)}" ${[...g.ch].length>1?`transform="rotate(${(g.ang*180/Math.PI).toFixed(2)} ${g.x.toFixed(2)} ${g.y.toFixed(2)})"`:`rotate="${(g.ang*180/Math.PI).toFixed(2)}"`} style="font-size:${W.S}px;fill:url(#${id});-webkit-text-fill-color:initial${it.tol?`;stroke:${esc(it.tol)};stroke-width:${+it.tow||1}`:''}">${esc(g.ch)}</text>`:'').join('')}</svg>`}
  return W.G.map(g=>`<span style="left:${g.x}px;top:${g.y-o}px;font-size:${W.S}px;line-height:0;transform:rotate(${g.ang}rad);transform-origin:0 ${o}px">${esc(g.ch)}</span>`).join('')}
const borderSVG=(B,w,h)=>B?`<svg class="pborder" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${borderD(B,w,h)}" fill="${esc(B.color||'#111111')}"/></svg>`:'';
function worldRings(it){const rs=ringsOf(it),r=(it.rot||0)*Math.PI/180,c=Math.cos(r),s=Math.sin(r),cx=it.w/2,cy=it.h/2;return rs.map(ring=>ring.map(([x,y])=>{const dx=x-cx,dy=y-cy;return[it.x+cx+dx*c-dy*s,it.y+cy+dx*s+dy*c]}))}
/* where a link on an object can be clicked: turned objects by their real edges, thin lines a little wider */
function linkBox(it){const b=rotBox(it);if(it.type!=='line')return b;const px=Math.max(0,(8-b.w)/2),py=Math.max(0,(8-b.h)/2);return{x:b.x-px,y:b.y-py,w:b.w+2*px,h:b.h+2*py}}
function rotBox(it){if(it.type==='line'||!it.rot)return box(it);const pts=worldRings({...it,type:'shape',shape:'rect'}).flat();const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}}
const shapeIcon=k=>{const rs=SHAPES[k][1](20,20),tp=(SHAPES[k][2]?.(20,20)||[]).map(q=>`<path d="${topD(q)}" fill="${q.o?'none':'currentColor'}" fill-opacity="${q.f<0?.3:.08}" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>`).join('');return`<svg viewBox="-2 -2 24 24" width="24" height="24"><path d="${ringsD(rs)}" fill="currentColor" fill-opacity=".18" stroke="${SHAPES[k][3]?'none':'currentColor'}" stroke-width="1.3" stroke-linejoin="round"/>${tp}</svg>`};
FPRUN['02-objects']='1.627.0';
