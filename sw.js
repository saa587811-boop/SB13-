'use strict';
const CACHE='ghost-bus-nyx-ai-shell-v2';
const SHELL=[
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/ghost-bus-nyx-ai.svg?v=3',
  '/v3.css?v=3',
  '/v3.js?v=3',
  '/v4.css?v=6',
  '/v4.js?v=5',
  '/v12.css?v=16',
  '/v2027.css?v=2',
  '/security-shield.js?v=2',
  '/ghost-bus-nyx-ai-suite.js?v=2',
  '/supabase-config.js',
  '/supabase-auth.js',
  '/nyx-core.js',
  '/world-music.js'
];
self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(SHELL))
      .then(()=>self.skipWaiting())
  );
});
self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||url.pathname.startsWith('/media/'))return;
  if(request.mode==='navigate'){
    event.respondWith(
      fetch(request).then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE).then(cache=>cache.put('/index.html',copy));
        }
        return response;
      }).catch(()=>caches.match('/index.html'))
    );
    return;
  }
  event.respondWith(
    caches.match(request).then(cached=>cached||fetch(request).then(response=>{
      if(response.ok){
        const copy=response.clone();
        caches.open(CACHE).then(cache=>cache.put(request,copy));
      }
      return response;
    }))
  );
});
