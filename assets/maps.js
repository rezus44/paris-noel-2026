/* Paris Noël 2026 – live maps. Tiles requested only on demand; no tile prefetch or offline tile caching. */
(() => {
  'use strict';
  const shells=Array.from(document.querySelectorAll('.geo-shell[data-map]'));
  if(!shells.length)return;
  const objects=new Map();
  const dataURL=new URL('./assets/maps-data.json',document.baseURI);
  let mapDataPromise;
  const tileURL='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const legends={walk:'#258068',metro:'#2766b1'};
  const data=()=>mapDataPromise||(mapDataPromise=fetch(dataURL).then(r=>{if(!r.ok)throw Error('map data');return r.json();}).catch(e=>{mapDataPromise=null;throw e;}));
  function setStatus(s,text){s.querySelector('.geo-status').textContent=text;}
  function setView(s,state,text){
    const live=state==='live'||state==='loading';
    s.dataset.state=state;
    s.querySelector('.geo-live').hidden=!live;
    s.querySelector('.geo-fallback').hidden=live;
    s.querySelector('.geo-caption').hidden=state!=='live';
    s.querySelector('.geo-reset').hidden=state!=='live';
    const sw=s.querySelector('.geo-switch');sw.textContent=live?'Plan de secours':'Carte interactive';sw.setAttribute('aria-pressed',String(live));
    setStatus(s,text);
  }
  function stop(s){
    const rec=objects.get(s);if(!rec)return;
    rec.cancelled=true;
    clearTimeout(rec.timeout);
    if(rec.map)rec.map.remove();
    objects.delete(s);
  }
  function backup(s,text='Plan de secours · hors connexion.'){
    stop(s);setView(s,'backup',text);
  }
  function makePopup(p){
    const el=document.createElement('div'),h=document.createElement('h4'),a=document.createElement('a');
    h.textContent=p.name;el.append(h);
    if(p.addr){const address=document.createElement('p');address.textContent=p.addr;el.append(address);}
    if(p.href){a.href=p.href;a.textContent='Ouvrir cette journée';}
    else{a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.addr||p.name);a.target='_blank';a.rel='noopener';a.textContent='Localiser dans Google Maps';}
    a.className='geo-popup-link';el.append(a);return el;
  }
  function marker(p,map){
    const type=['ref','metro','food','shop','day'].includes(p.type)?p.type:'visit';
    const div=document.createElement('div');div.className='geo-pin-label is-'+type;
    div.textContent=String(p.n);
    if(p.color&&/^#[a-fA-F0-9]{6}$/.test(p.color))div.style.backgroundColor=p.color;
    const icon=L.divIcon({className:'geo-pin',html:div.outerHTML,iconSize:[28,28],iconAnchor:[14,14],popupAnchor:[0,-13]});
    const m=L.marker([p.lat,p.lon],{icon,title:p.name,alt:p.name,keyboard:true,riseOnHover:true}).addTo(map);
    m.bindPopup(makePopup(p));m.bindTooltip(p.name,{direction:'top',offset:[0,-12]});return m;
  }
  function recenter(rec){if(rec&&rec.map&&rec.bounds&&rec.bounds.isValid()){rec.map.invalidateSize(false);rec.map.fitBounds(rec.bounds,{padding:[24,24],maxZoom:17,animate:false});}}
  async function activate(s,force=false){
    if(objects.has(s)||s.dataset.manual==='true'&&!force||!s.isConnected)return;
    if(typeof navigator.onLine==='boolean'&&!navigator.onLine){backup(s,'Plan de secours · connexion absente.');return;}
    if(!window.L){backup(s,'Plan de secours · carte interactive indisponible.');return;}
    const rec={cancelled:false,loaded:false,errors:0};objects.set(s,rec);
    try{
      const all=await data();
      if(rec.cancelled||objects.get(s)!==rec)return;
      const d=all[s.dataset.map];if(!d||!d.points||!d.points.length)throw Error('missing map');
      if(!s.getClientRects().length){stop(s);return;}
      setView(s,'loading','Chargement du fond de carte…');
      const el=s.querySelector('.geo-live');
      const map=rec.map=L.map(el,{scrollWheelZoom:false,zoomControl:true,attributionControl:true,maxZoom:19,minZoom:11,preferCanvas:false});
      const b=rec.bounds=L.latLngBounds([]);
      const tiles=L.tileLayer(tileURL,{maxZoom:19,keepBuffer:1,updateWhenIdle:true,updateWhenZooming:false,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});
      map.attributionControl.setPrefix('<a href="https://leafletjs.com/" target="_blank" rel="noopener">Leaflet</a>');
      tiles.on('tileload',()=>{
        if(rec.cancelled||rec.loaded)return;
        rec.loaded=true;clearTimeout(rec.timeout);
        setView(s,'live','Carte interactive · pincez ou utilisez + / −.');
      });
      tiles.on('tileerror',()=>{
        if(rec.cancelled)return;
        if(++rec.errors>=4&&!rec.loaded)backup(s,'Fond de carte inaccessible · plan de secours.');
      });
      for(const path of d.paths||[]){
        if(!path.coords?.length)continue;
        const metro=path.kind==='metro',color=path.kind==='day'?path.color:(metro?legends.metro:legends.walk);
        const line=L.polyline(path.coords,{color,weight:metro?3.5:5,opacity:metro?.78:.86,dashArray:metro?'9 8':null,lineCap:'round',lineJoin:'round',interactive:metro&&!!path.label}).addTo(map);
        if(metro&&path.label)line.bindTooltip(path.label+' (liaison indicative)');
        b.extend(line.getBounds());
      }
      for(const p of d.points){
        if(!Number.isFinite(p.lat)||!Number.isFinite(p.lon))continue;
        marker(p,map);b.extend([p.lat,p.lon]);
      }
      recenter(rec);tiles.addTo(map);
      rec.timeout=setTimeout(()=>{if(!rec.loaded&&!rec.cancelled)backup(s,'Fond de carte inaccessible · plan de secours.');},8500);
    }catch(e){if(!rec.cancelled)backup(s,'Carte interactive indisponible · plan de secours.');}
  }
  for(const s of shells){
    s.querySelector('.geo-switch').addEventListener('click',()=>{
      if(s.dataset.state==='live'||s.dataset.state==='loading'){s.dataset.manual='true';backup(s,'Plan de secours sélectionné.');}
      else{s.dataset.manual='false';activate(s,true);}
    });
    s.querySelector('.geo-reset').addEventListener('click',()=>recenter(objects.get(s)));
  }
  // Start only maps actually visible on screen, not all the hidden days.
  const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting&&entry.target.dataset.manual!=='true')activate(entry.target);
    }
  },{root:null,rootMargin:'0px',threshold:.08}):null;
  if(observer)shells.forEach(s=>observer.observe(s));
  const refresh=()=>{
    for(const s of shells){
      if(!s.getClientRects().length){
        if(objects.has(s)){stop(s);setView(s,'backup','Carte interactive disponible avec Internet.');}
        continue;
      }
      if(!observer){const r=s.getBoundingClientRect();if(r.bottom>0&&r.top<window.innerHeight)activate(s);}
    }
  };
  window.addEventListener('hashchange',()=>requestAnimationFrame(refresh));
  document.addEventListener('toggle',()=>requestAnimationFrame(refresh),true);
  window.addEventListener('offline',()=>{for(const s of Array.from(objects.keys()))backup(s,'Connexion absente · plan de secours.');});
  window.addEventListener('online',()=>{for(const s of shells){const r=s.getBoundingClientRect();if(s.dataset.manual!=='true'&&r.width>0&&r.bottom>0&&r.top<window.innerHeight)activate(s);}});
  if(!observer){window.addEventListener('scroll',refresh,{passive:true});window.addEventListener('resize',refresh);}
  refresh();
})();
