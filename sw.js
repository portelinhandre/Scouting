/* Funciona sem rede: pede sempre a versão nova e só usa a guardada se a rede falhar ou demorar mais de 6 segundos. */
const C='scouting-3',BASE=['./','visual.js?v=57cf0f82','visual.css?v=ae78d84a','exportar.js?v=22a5dc35','plano.js?v=79ced1af','manifest.json','observador.html','observador.css?v=50a954b2','observador-regras.js?v=8dfe1e23','observador-textos.js?v=94ee119e','observador-nomeacoes.js?v=2d21d81c','observador.js?v=f8d82ce2',...['dados','nacional','feminino','femjovem','sub23','sub19','sub19b','sub17','sub17b','sub15','sub15b','cores','campos','amarelos'].map(x=>x+'.json')];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(BASE.map(u=>c.add(new Request(u,{cache:'no-cache'})).catch(()=>0)))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith('scouting-')&&k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),nosso=u.origin===location.origin,letra=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(r.method!=='GET'||!nosso&&!letra)return;
 e.respondWith((async()=>{const c=await caches.open(C),g=await c.match(r,{ignoreVary:true}),rede=fetch(r,nosso?{cache:'no-cache'}:undefined).then(x=>{if(x.ok||x.type==='opaque')e.waitUntil(c.put(r,x.clone()));return x});
  if(!g)return rede;if(letra||/\/emblemas\//.test(u.pathname)){rede.catch(()=>0);return g}
  return Promise.race([rede.catch(()=>g),new Promise(ok=>setTimeout(ok,6000,g))])})())});
