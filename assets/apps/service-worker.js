/* Only explicitly approved public JSON and static assets are eligible. Never cache HTML navigations. */
const PREFIX='dx.'+DX_APP.slug+'.public.';
const CACHE=PREFIX+DX_APP.version;
const MAX=48, TTL=7*86400000;
const scope=new URL(DX_APP.scope);
const approved=new Set(DX_APP.assets.map(url=>new URL(url,scope).href));
function eligible(url){return url.origin===scope.origin && (!url.search) && (approved.has(url.href)||/^\/wp-json\/dx-buses\/v1\/profile\/[a-zA-Z0-9]{1,6}$/.test(url.pathname)&&DX_APP.slug==='transit');}
function safe(response){return response.ok && response.type!=='opaque' && !/private|no-store/i.test(response.headers.get('Cache-Control')||'') && !/text\/html/i.test(response.headers.get('Content-Type')||'');}
async function put(cache,request,response,offline=false){if(!(safe(response)||offline&&response.ok))return;const headers=new Headers(response.headers);headers.set('X-DX-Cached-At',String(Date.now()));const copy=new Response(await response.clone().arrayBuffer(),{status:response.status,headers});await cache.put(request,copy);const keys=await cache.keys();for(const key of keys.slice(0,Math.max(0,keys.length-MAX)))await cache.delete(key);}
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await Promise.all(DX_APP.assets.map(async url=>{try{const response=await fetch(url,{credentials:'omit',cache:'reload'});await put(cache,url,response,url.endsWith('/offline.html'));}catch{}}));})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const names=(await caches.keys()).filter(name=>name.startsWith(PREFIX));for(const name of names.slice(0,-2))if(name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='UPDATE_NOW')self.skipWaiting();if(event.data?.type==='CLEAR_OFFLINE')event.waitUntil(caches.delete(CACHE));});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==scope.origin)return;
 if(request.mode==='navigate'){
  if(!url.pathname.startsWith(scope.pathname))return;
  event.respondWith(fetch(request).then(response=>{if(response.status>=500)throw new Error('Server unavailable');return response}).catch(async()=>{const fallback=await (await caches.open(CACHE)).match(scope.href+'offline.html');return fallback||new Response('Offline. Reconnect to continue.',{status:503,headers:{'Content-Type':'text/plain'}});}));return;
 }
 if(!eligible(url)||request.headers.has('Authorization'))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(new Request(request,{credentials:'omit'}));if(response.ok)await put(cache,request,response);return response;}catch{const stored=await cache.match(request);if(stored&&Date.now()-Number(stored.headers.get('X-DX-Cached-At')||0)<TTL){const headers=new Headers(stored.headers);headers.set('X-DX-Offline','true');return new Response(await stored.arrayBuffer(),{status:200,headers});}throw new Error('No eligible offline content');}})());
});
