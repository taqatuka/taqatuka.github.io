const shell='taqa-shell-v1',library='taqa-books-v1',site='https://taqa.topshell512.chatgpt.site'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(shell)
 await c.addAll(['/index.html','/taqa-192.png','/taqa-512.png','/taqa-180.png','/manifest.webmanifest'])
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET')return
 const own=u.origin===location.origin,feed=u.origin===site&&u.pathname==='/truyen.js'
 const img=u.origin===site&&r.destination==='image'
 if(!own&&!feed&&!img)return
 e.respondWith((async()=>{
 const c=await caches.open(shell),key=own&&r.mode==='navigate'?'/index.html':r
 if(img){
 const book=await caches.open(library),hit=await book.match(r)
 if(hit)return hit
 if(!/^\/cover[01]\.png$/.test(u.pathname))return fetch(r)
 }
 try{
 const result=await fetch(r)
 if(result.ok||result.type==='opaque'){
 if(feed||img||own&&r.mode==='navigate')await c.put(key,result.clone()).catch(()=>{})
 return result
 }
 return await c.match(key)||result
 }catch{return await c.match(key)||Response.error()}
 })())
})

self.addEventListener('message',event=>{
 if(event.data==='taqa-push-ready')event.ports[0]?.postMessage(true)
})
self.addEventListener('push',event=>{
 let data={}
 try{data=event.data.json()}catch{}
 const path=data.kind==='admin'?'https://taqa.topshell512.chatgpt.site/admin#review':'https://taqatuka.github.io/#thong-bao'
 event.waitUntil(self.registration.showNotification('Taqa · Truyện Việt',{
 body:data.body||'Bạn có thông báo mới.',icon:'/taqa-192.png',data:{path}
 }))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 const target=event.notification.data?.path
 const url=target==='https://taqa.topshell512.chatgpt.site/admin#review'?target:'https://taqatuka.github.io/#thong-bao'
 event.waitUntil(self.clients.openWindow(url))
})
