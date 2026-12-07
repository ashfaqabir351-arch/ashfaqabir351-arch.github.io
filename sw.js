const V="hsc-v13",SHELL=["./","index.html","manifest.json","icon-192.png","icon-512.png"],
EXTRA=["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap"];
const HOME=new URL("./",self.location).pathname;
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(async c=>{await c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})));await c.add(new Request("config.js",{cache:"reload"})).catch(()=>{});await Promise.all(EXTRA.map(u=>c.add(new Request(u,{mode:"no-cors"})).catch(()=>{})))}).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const save=(r,res)=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res};
async function refresh(){const c=await caches.open(V);await Promise.all(SHELL.concat(["config.js"]).map(u=>fetch(new Request(u,{cache:"reload"})).then(r=>{if(r.ok)return c.put(u,r)}).catch(()=>{})))}
self.addEventListener("message",e=>{const t=e.data&&e.data.type;if(t==="SKIP")self.skipWaiting();if(t==="REFRESH")e.waitUntil(refresh().then(()=>e.source&&e.source.postMessage({type:"REFRESHED"})))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.hostname.startsWith("generativelanguage")||u.searchParams.has("cb"))return;
const own=u.origin===self.location.origin;
if(r.mode==="navigate"&&own&&(u.pathname===HOME||u.pathname===HOME+"index.html")){e.respondWith(caches.match("index.html").then(hit=>hit||fetch("index.html").then(res=>save("index.html",res)).catch(()=>caches.match("./"))));return}
if(own&&/\/(index\.html|manifest\.json|config\.js|icon-\d+\.png)$/.test(u.pathname)){e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>save(r,res))));return}
e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{const net=fetch(r).then(res=>save(r,res)).catch(()=>hit);return hit||net}))});
