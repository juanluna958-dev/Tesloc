// Permite instalar la app y abrirla sin internet. Los datos los maneja Firestore, no esta copia.
var COPIA='tesloc-v1';
var EXTERNOS=['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];
var JSPDF='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(COPIA).then(function(c){return c.addAll(['./','manifest.webmanifest','icon-192.png']).then(function(){return c.add(JSPDF).catch(function(){});});}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==COPIA;}).map(function(n){return caches.delete(n);}));}).then(function(){return self.clients.claim();}));
});
function guardar(req,res){
  if(res.ok||res.type==='opaque'){var copia=res.clone();caches.open(COPIA).then(function(c){c.put(req,copia);});}
  return res;
}
self.addEventListener('fetch',function(e){
  var req=e.request,url=new URL(req.url);
  if(req.method!=='GET')return;
  if(url.origin===self.location.origin){
    // Primero la red, para recibir las actualizaciones.
    e.respondWith(fetch(req).then(function(r){return guardar(req,r);}).catch(function(){
      return caches.match(req).then(function(r){return r||(req.mode==='navigate'?caches.match('./'):Response.error());});}));
  }else if(EXTERNOS.indexOf(url.hostname)>=0){
    e.respondWith(caches.match(req).then(function(r){return r||fetch(req).then(function(n){return guardar(req,n);});}));
  }
});
