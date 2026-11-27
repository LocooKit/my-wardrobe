/// <reference lib="webworker" />
import {precacheAndRoute,createHandlerBoundToURL} from 'workbox-precaching';
import {registerRoute,NavigationRoute} from 'workbox-routing';
import {openDB} from 'idb';
declare const self:ServiceWorkerGlobalScope & {__WB_MANIFEST:any};
precacheAndRoute(self.__WB_MANIFEST);
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{const u=new URL(event.request.url);if(event.request.method==='POST'&&u.pathname.endsWith('/receive'))event.respondWith((async()=>{const form=await event.request.formData();const d=await openDB('my-wardrobe',1,{upgrade(db){db.createObjectStore('state');db.createObjectStore('inbox',{autoIncrement:true})}});const tx=d.transaction('inbox','readwrite');for(const b of form.getAll('photos'))if(b instanceof Blob&&b.type.startsWith('image/'))await tx.store.add(b);await tx.done;return Response.redirect(new URL('./?received=1',self.registration.scope).href,303)})())});
