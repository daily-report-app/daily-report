var C="daily-report-v120";
var ASSETS=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png","./favicon-32.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(C).then(function(c){return c.addAll(ASSETS)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  var u; try{ u=new URL(e.request.url); }catch(err){ return; }
  /* days, photos and the images themselves live on the server: never serve those from this cache */
  if(u.origin!==self.location.origin) return;
  if(e.request.mode==="navigate"){
    e.respondWith(fetch(e.request).then(function(res){
      var copy=res.clone(); caches.open(C).then(function(c){c.put("./index.html",copy)}); return res;
    }).catch(function(){return caches.match("./index.html")}));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(r){
    return r||fetch(e.request).then(function(res){
      if(res&&res.ok){ var copy=res.clone(); caches.open(C).then(function(c){c.put(e.request,copy)}); }
      return res;
    }).catch(function(){return caches.match("./index.html")});
  }))});
