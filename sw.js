/* Lets FreePub open without internet.
   Online: always asks the site first, so everyone gets the newest version. Offline or very slow: uses the kept copy. */
const KEEP='freepub-site-v1';
let deadTill=0;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('freepub-site-')&&k!==KEEP)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url),home=new URL(self.registration.scope);
  if(r.method!=='GET'||r.cache==='no-store'||r.cache==='only-if-cached'||r.headers.has('range')||u.origin!==home.origin||!u.pathname.startsWith(home.pathname))return;
  const rest=u.pathname.slice(home.pathname.length);
  if(r.mode==='navigate'){if(rest===''||rest==='index.html')e.respondWith(siteFirst(e,new Request(home.href,{cache:'no-cache'}),home.href));return}
  if(/^(fonts|brandfonts\d*)\//.test(rest))e.respondWith(keptFirst(e,r));
  else e.respondWith(siteFirst(e,r,r.url));
});
const good=r=>r.ok&&r.type==='basic'&&!r.redirected;
async function siteFirst(e,req,key){
  const c=await caches.open(KEEP),kept=await c.match(key);
  if(kept&&Date.now()<deadTill)return kept;
  const live=fetch(req).then(async r=>{
    if(!good(r))return r;
    if(e.request.mode!=='navigate'){await c.put(key,r.clone()).catch(()=>{});return r}
    const keep=withParts(c,r.clone(),home()).then(async ok=>{if(ok)await c.put(key,r.clone()).catch(()=>{});return ok}),copy=r.clone();
    if(!kept){e.waitUntil(keep.catch(()=>{}));return copy}
    return await keep?copy:kept.clone()});
  e.waitUntil(live.catch(()=>{}));
  if(!kept)return live;
  let t;
  try{const r=await Promise.race([live,new Promise((_,no)=>{t=setTimeout(()=>no(new Error('slow')),4000)})]);return r.status>=500?kept:r}
  catch(x){deadTill=Date.now()+30000;return kept}
  finally{clearTimeout(t)}
}
const home=()=>self.registration.scope;
/* a page is only kept once every part it needs is kept too, so the kept copy always works.
   If the site is missing a part (an upload that is not finished), the last good copy opens instead */
async function withParts(c,r,at){try{const t=await r.text(),L=[...t.matchAll(/(?:src|href)="(app\/[^"]+)"/g)].map(m=>new URL(m[1],at).href);
  await Promise.all(L.map(async u=>{if(await c.match(u))return;const q=await fetch(u,{cache:'no-cache'});if(!good(q))throw 0;await c.put(u,q)}));return true}catch(x){return false}}
async function keptFirst(e,req){
  const c=await caches.open(KEEP),kept=await c.match(req.url);if(kept)return kept;
  const r=await fetch(req);if(good(r))e.waitUntil(c.put(req.url,r.clone()).catch(()=>{}));return r;
}
