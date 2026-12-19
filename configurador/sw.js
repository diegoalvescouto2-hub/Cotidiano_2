addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('configurador-'))await caches.delete(k);
await clients.claim();const cs=await clients.matchAll({type:'window'});await registration.unregister();
cs.forEach(c=>c.navigate(new URL('../#configurador',registration.scope).href).catch(()=>{}))})()));
