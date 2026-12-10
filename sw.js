// 座標ナビ：オフライン用キャッシュ
// ページを更新したら VERSION の数字を上げる
const VERSION='zahyo-navi-v3';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// 電波があれば最新を取りに行き、なければ保存済みを使う
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(VERSION);
    try{
      const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),3000);
      const res=await fetch(req,{signal:ctl.signal});clearTimeout(t);
      if(res.ok)cache.put(req,res.clone());
      return res;
    }catch(_){
      return (await cache.match(req,{ignoreSearch:true}))||(await cache.match('./index.html'))||Response.error();
    }
  })());
});
