// Keeps everything in this browser (IndexedDB). Nothing is sent to a server.
{
const open=new Promise((ok,no)=>{const r=indexedDB.open('vehicle-papers',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('pics')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
open.catch(()=>{});
const run=async(mode,names,f)=>{const db=await open;return new Promise((ok,no)=>{const t=db.transaction(names,mode),out=f(t);t.oncomplete=()=>ok(out&&'result'in out?out.result:undefined);t.onerror=t.onabort=()=>no(t.error)})};
const all=async s=>{const db=await open;return new Promise((ok,no)=>{const o={},t=db.transaction(s),r=t.objectStore(s).openCursor();r.onsuccess=()=>{const c=r.result;if(c){o[c.key]=c.value;c.continue()}};t.oncomplete=()=>ok(o);t.onerror=()=>no(t.error)})};
const bus='BroadcastChannel'in window?new BroadcastChannel('vehicle-papers'):null;let subs=[];
const tell=()=>subs.forEach(f=>f()),changed=()=>{tell();bus?.postMessage(1)};if(bus)bus.onmessage=tell;
const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v});
const col=s=>({doc:id=>({get:async()=>snap(id,await run('readonly',[s],t=>t.objectStore(s).get(id))),set:async d=>{await run('readwrite',[s],t=>{t.objectStore(s).put(d,id)});if(s==='docs')changed()},delete:async()=>{await run('readwrite',[s],t=>{t.objectStore(s).delete(id)});if(s==='docs')changed()}}),
 onSnapshot(ok,no){const f=()=>all(s).then(o=>ok({docs:Object.entries(o).map(([k,v])=>snap(k,v))}),no);subs.push(f);f()}});
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),ID=/^[\w-]{1,60}$/,str=(x,n)=>String(x??'').slice(0,n);
window.store={docs:col('docs'),pics:col('pics'),
 save({filename,data}){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:filename.endsWith('.ics')?'text/calendar':'application/json'}));a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)},
 async backup(){return JSON.stringify({app:'vehicle-papers',v:1,docs:await all('docs'),pics:await all('pics')})},
 async restore(text){const b=JSON.parse(text);if(b?.app!=='vehicle-papers'||b.v!==1||!obj(b.docs)||!obj(b.pics))throw Error('not a backup');
  const docs=[],pics=[];
  for(const[k,x]of Object.entries(b.docs)){if(!ID.test(k)||!obj(x))throw Error('bad entry');
   if(x.t==='v')docs.push([k,{t:'v',at:Number(x.at)||0,kind:['car','bike','me'].includes(x.kind)?x.kind:'car',name:str(x.name,60),a:str(x.a,30),b:str(x.b,12)}]);
   else if(x.t==='p')docs.push([k,{t:'p',v:str(x.v,60),type:str(x.type,20),other:str(x.other,60),date:/^\d{4}-\d\d-\d\d$/.test(x.date)?x.date:'',note:str(x.note,200),pics:(Array.isArray(x.pics)?x.pics:[]).filter(q=>obj(q)&&ID.test(q.id)).map(q=>({id:q.id,l:str(q.l,60)}))}])}
  for(const[k,x]of Object.entries(b.pics)){if(!ID.test(k)||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x?.img))throw Error('bad picture');pics.push([k,{p:str(x.p,60),img:x.img}])}
  await run('readwrite',['docs','pics'],t=>{docs.forEach(([k,x])=>t.objectStore('docs').put(x,k));pics.forEach(([k,x])=>t.objectStore('pics').put(x,k))});changed();return docs.filter(d=>d[1].t==='v').length}};
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
