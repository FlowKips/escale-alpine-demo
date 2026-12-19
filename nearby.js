(() => {
  const local = {
    fr: {
      title:'Autour du logement', all:'Tout', food:'Où manger', shops:'Courses', transport:'Transports', see:'Sorties', health:'Santé',
      saved:'Favoris', save:'Ajouter aux favoris', remove:'Retirer des favoris', none:'Appuyez sur le cœur d’un lieu pour le retrouver ici.',
      map:'Carte interactive de Bourg-Saint-Maurice', home:'Logement', apartment:'Votre logement', reset:'Recentrer', zoomIn:'Zoom avant',zoomOut:'Zoom arrière',
      rotate:'Faire pivoter', flat:'Afficher le plan 2D', raised:'Afficher les bâtiments en 3D', explore:'Ouvrir la carte',
      hint:'Glissez pour déplacer la carte. Pincez ou tournez avec deux doigts.',
      mouse:'Glissez pour déplacer la carte. Maj + glisser pour pivoter.',
      route:'Itinéraire à pied', more:'Fiche du lieu', back:'Retour à la liste', source:'Depuis le logement', walk:'min à pied', homeRoute:'Rentrer au logement',
      details:'Touchez un repère pour voir le trajet.', from:'Temps de marche estimés depuis le logement.',
      error:'Plan indisponible', retry:'Réessayer', list:'lieux', single:'lieu', loading:'Chargement du quartier…'
    },
    en: {
      title:'Around your stay', all:'All', food:'Food', shops:'Shopping', transport:'Transport', see:'Things to do', health:'Health',
      saved:'Favourites', save:'Add to favourites', remove:'Remove from favourites', none:'Tap the heart next to a place to find it here.',
      map:'Interactive map of Bourg-Saint-Maurice', home:'Home', apartment:'Your apartment',reset:'Recenter',zoomIn:'Zoom in',zoomOut:'Zoom out',
      rotate:'Rotate map', flat:'Show the 2D map', raised:'Show buildings in 3D', explore:'Open map',
      hint:'Drag to pan. Pinch or twist with two fingers.',
      mouse:'Drag to pan. Shift + drag to rotate.',
      route:'Walking directions', more:'Place details', back:'Back to list', source:'From the apartment', walk:'min walk', homeRoute:'Return to apartment',
      details:'Tap a pin for directions.', from:'Estimated walks from your apartment.',
      error:'Map unavailable',retry:'Try again',list:'places',single:'place',loading:'Loading neighbourhood…'
    }
  };
  const art={
    food:'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 3c-3 1-4 5-4 10h4m0-10v18"/>',
    shops:'<path d="M4 8h16l1 13H3L4 8Zm5 2V6a3 3 0 0 1 6 0v4"/>',
    see:'<path d="m2 19 8-15 5 10 3-5 5 10H2Zm5-9 3 2 2-3"/>',
    transport:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14m-11 7-3 3m11-3 3 3M9 14.5h.2m5.6 0h.2"/>',
    parking:'<path d="M9 20V4h5a5 5 0 1 1 0 10H9" stroke-width="2.8"/>',
    health:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
    home:'<path d="m2 11 10-8 10 8M5 9v12h5v-6h4v6h5V9"/>',
    saved:'<path d="M20.5 5.3c-2.7-2.7-6.3-1.6-8.5 1-2.2-2.6-5.8-3.7-8.5-1C-.4 9.2 3.2 14 12 21c8.8-7 12.4-11.8 8.5-15.7Z"/>',
    cafe:'<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V9Zm14 1h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2"/>',
    tourisme:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-3.5v-.2"/>',
    cinema:'<path d="M3 9h18v12H3V9Zm0 0-1-4 18-3 1 4L3 9Zm4-5 3 4m3-5 3 4"/>',
    cross:'<path d="M12 2v20M2 12h20"/><circle cx="12" cy="12" r="7" fill="white"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    rotate:'<path d="M3 11a9 9 0 1 1 3 8M3 5v6h6"/>',
    plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    walk:'<circle cx="13" cy="4" r="1.8"/><path d="m5 13 3-4 4-1 4 5h3m-7-5-2 7 4 2 2 5m-6-7-2 5-4 2"/>'
  };
  const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24">'+(art[key]||'<use href="#'+key+'"/>')+'</svg>';
  const metres = window.Neighbourhood.metre;
  const read = async file => (await fetch('data/'+file+'.json')).json();
  const storage = 'manoa-bourg-favourites';
  let favourites=new Set();
  try { favourites=new Set(JSON.parse(localStorage.getItem(storage))||[]); } catch {}
  let t, language, category='all', active=null, full, mini, host, sidebar, filters, fetching, places, home;
  const allPlaces=()=>category==='all'?places:places.filter(p=>category==='saved'?favourites.has(p.id):p.category===category);
  const resolve=id=>id==='home'?home:places?.find(p=>p.id===id);
  const symbol=p=>p.id.startsWith('cafe')?'cafe':art[p.id]?p.id:p.category;
  const title=p=>p===home?t.home:p.name;
  const hint=p=>p===home?window.guideData.address:p.minutes+' '+t.walk;
  const walkingUrl=p=>'https://www.google.com/maps/dir/?api=1&travelmode=walking&'+
    (p===home?'':'origin='+home.lat+','+home.lng+'&')+'destination='+p.lat+','+p.lng;

  function mount(el,isMini) {
    const control=(name,label,content)=>'<button data-map-action="'+name+'" type="button" aria-label="'+label+'" title="'+label+'">'+content+'</button>';
    el.innerHTML='<canvas aria-label="'+t.map+'" tabindex="0"></canvas><div class="pins"></div>'+
      '<div class="map-tools">'+control('tilt',t.flat,'2D')+control('rotate',t.rotate,icon('rotate'))+
      (isMini?'':control('center',t.reset,icon('cross'))+control('in',t.zoomIn,icon('plus'))+control('out',t.zoomOut,icon('minus')))+'</div>'+
      '<span class="compass" aria-hidden="true">N<svg viewBox="0 0 20 24"><path d="M10 1 18 22 10 18 2 22Z" fill="#192f30"/></svg></span>'+
      '<div class="map-loading" role="status">'+t.loading+'</div>'+
      '<small class="credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://geoservices.ign.fr/bdtopo" target="_blank" rel="noopener">IGN BD TOPO®</a></small>';
    const map=new window.Neighbourhood(el,isMini,drawPins,()=>{
      el.querySelector('.map-loading').innerHTML=t.error+' · <button data-map-action="retry">'+t.retry+'</button>';
    });
    map.pinLayer=el.querySelector('.pins');
    map.pinNodes=new Map();
    map.compass=el.querySelector('.compass');
    el.onclick=e=>{
      const marker=e.target.closest('[data-pin]');
      if (marker) {window.openPlace(marker.dataset.pin);return}
      const control=e.target.closest('[data-map-action]');
      if(!control) {
        if(isMini && e.target===map.canvas && !map.didDrag)window.selectService('map');
        return;
      }
      switch(control.dataset.mapAction){
        case 'center': clearPlace();map.reset();return;
        case 'in': map.moveTo({zoom:Math.min(7,map.zoom*1.45)});return;
        case 'out': map.moveTo({zoom:Math.max(.16,map.zoom/1.45)});return;
        case 'rotate': case 'tilt': {
          const start={angle:map.angle,tilt:map.tilt,zoom:map.zoom,x:map.x,y:map.y};
          if(control.dataset.mapAction==='rotate') map.angle+=Math.PI/6;
          else {
            map.tilt=control.textContent==='2D'?0:.93;
            control.textContent=map.tilt?'2D':'3D';
            control.title=map.tilt?t.flat:t.raised;
            control.setAttribute('aria-label',control.title);
          }
          if(!isMini && active && active!=='home')map.fit(map.route);
          const target={angle:map.angle,tilt:map.tilt,zoom:map.zoom,x:map.x,y:map.y};
          Object.assign(map,start);
          map.moveTo(target);
          return;
        }
        case 'retry': window.renderNearby(language);return;
      }
    };
    return map;
  }

  // Keep markers legible near the station, using fine leader lines for displaced icons.
  function drawPins(map) {
    const {w,h,mini:isMini}=map;
    map.compass.style.transform='rotate('+map.angle+'rad)';
    const used=map.reserved=[[w-24,isMini?52:118,26,isMini?53:120],[26,27,19,25]];
    const drawn=new Set();
    if (!places) return;
    const selected=isMini?null:resolve(active);
    const candidates=selected && selected!==home ? [selected,home] : [home,...(isMini?places:allPlaces())];
    for(const place of candidates) {
      if(drawn.has(place.id))continue;
      const isHome=place===home, important=place===selected||isHome;
      const [x,y]=map.project(place.point);
      if(x<0||y<0||x>w||y>h) continue;
      const r=isHome?21:isMini?16:18;
      const gap=r+3;
      const targetY=y-(isHome?22:14);
      let best,score=Infinity;
      const attempts=important?5:3;
      for(let ring=0;ring<attempts && !best;ring++){
        for(let i=0;i<(ring?12:1);i++){
          const a=Math.PI*i/6;
          const px=x+Math.sin(a)*ring*23,py=targetY-Math.cos(a)*ring*23;
          if(px<gap||px>w-gap||py<gap||py>h-gap-13) continue;
          if(used.some(([u,v,r1,r2])=>Math.abs(u-px)<r1+gap && Math.abs(v-py)<r2+gap))continue;
          const cost=Math.hypot(px-x,py-targetY)+Math.abs(px-x)*.15+(py>y?4:0);
          if(cost<score){score=cost;best=[px,py]}
        }
      }
      if(!best&&!important)continue;
      const [px,py]=best||[x,targetY];
      used.push([px,py,gap,gap]);
      drawn.add(place.id);
      let pin=map.pinNodes.get(place.id);
      if(!pin){
        pin=document.createElement('button');
        pin.type='button';
        pin.dataset.pin=place.id;
        pin.className='map-pin cat-'+place.category;
        pin.innerHTML='<i></i><span>'+icon(symbol(place))+'</span>';
        pin.title=title(place)+' · '+hint(place);
        pin.setAttribute('aria-label',pin.title);
        map.pinNodes.set(place.id,pin);
        map.pinLayer.append(pin);
      }
      pin.position=[px,py];
      pin.classList.toggle('picked',place===selected);
      pin.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0)';
      const stem=pin.firstChild;
      stem.style.width=Math.hypot(x-px,y-py)+'px';
      stem.style.transform='rotate('+Math.atan2(y-py,x-px)+'rad)';
    }
    for(const [id,pin] of map.pinNodes) {
      pin.hidden=!drawn.has(id);
      pin.querySelector('b')?.remove();
    }
    const names={home:t.home,gare:language==='fr'?'Gare SNCF':'Train station', parking:'Parking P1',
      beaufort:language==='fr'?'Coopérative':'Dairy', pharmacie:language==='fr'?'Pharmacie':'Pharmacy', 'cafe-velo':'Café Vélo'};
    const showNames=selected && selected!==home ? [selected.id,'home'] : ['home','gare','parking','pharmacie','beaufort','cafe-velo'];
    let count=0;
    for (const id of showNames) {
      if(!drawn.has(id) || count>=(isMini?3:6)) continue;
      const pin=map.pinNodes.get(id);
      const [x,y]=pin.position;
      const name=names[id]||title(resolve(id));
      map.ctx.font='630 11px "DM Sans", sans-serif';
      const width=map.ctx.measureText(name).width+14;
      const r=id==='home'?22:18;
      for(const [dx,dy] of [[r+width/2+2,0],[-r-width/2-2,0],[0,-r-15],[0,r+15]]) {
        const u=x+dx,v=y+dy;
        if(u-width/2<5||v<14||u+width/2>w-5||v>h-30)continue;
        if(used.some(([a,b,rx,ry])=>(a!==x || b!==y) && Math.abs(a-u)<rx+width/2+2 && Math.abs(b-v)<ry+12))continue;
        const label=document.createElement('b');
        label.textContent=name;label.style.left=(22+dx)+'px';label.style.top=(22+dy)+'px';
        pin.append(label);
        used.push([u,v,width/2+2,13]);
        count++;
        break;
      }
    }
  }

  function fav(p) {
    const on=favourites.has(p.id);
    return '<button class="like" aria-label="'+(on?t.remove:t.save)+' · '+p.name+'" aria-pressed="'+on+'" data-favourite="'+p.id+'">'+icon('saved')+'</button>';
  }
  function showSidebar() {
    const p=resolve(active);
    if(p) {
      sidebar.innerHTML='<article class="place-card cat-'+p.category+'"><div class="place-head">'+
        '<button data-back>'+icon('back')+t.back+'</button>'+(p===home?'':fav(p))+'</div>'+
        '<h3>'+(p===home?t.apartment:p.name)+'</h3>'+
        (p===home?'':'<div class="walk-data">'+icon('walk')+hint(p)+' · '+p.meters+' m</div>')+
        '<p class="location-line">'+icon('pin')+(p===home?window.guideData.address:p.address)+'</p>'+
        '<div class="place-actions"><a class="directions" href="'+walkingUrl(p)+'" target="_blank" rel="noopener">'+icon('route')+(p===home?t.homeRoute:t.route)+icon('diag')+'</a></div>'+
        (p===home?'':'<p class="place-note">'+p[language]+'</p><a class="place-source" href="'+p.url+'" target="_blank" rel="noopener">'+t.more+icon('diag')+'</a><p class="estimate">'+t.from+'</p>')+
        '</article>';
    } else {
      const shown=allPlaces();
      sidebar.innerHTML='<div class="list-top"><strong>'+shown.length+' '+(shown.length===1?t.single:t.list)+'</strong><span>'+t.from+'</span></div>'+
        (shown.length?'<div class="place-list">'+shown.map(p=>
          '<div class="place-row cat-'+p.category+'"><button class="view-place" data-place="'+p.id+'">'+
          '<span class="row-icon">'+icon(symbol(p))+'</span><span><strong>'+p.name+'</strong><small>'+hint(p)+' · '+p.meters+' m</small></span></button>'+fav(p)+'</div>'
        ).join('')+'</div>':'<p class="empty-faves">'+t.none+'</p>');
    }
    sidebar.scrollTop=0;
  }
  function refreshFilters() {
    for(const item of filters.children)item.setAttribute('aria-pressed',String(item.dataset.category===category));
  }
  function clearPlace() {
    active=null;
    full.route=[];
    full.schedule();
    showSidebar();
  }
  function overview() {
    clearPlace();
    if(category==='all' || !allPlaces().length)full.reset();
    else full.fit([home.point,...allPlaces().map(p=>p.point)]);
  }
  function selectPlace(place) {
    active=place.id;
    full.resize();
    full.route=place.path||[];
    if(place===home)full.reset();
    else full.fit(full.route);
    showSidebar();
  }
  window.openPlace = id=>{
    if(!places){window.selectService('map');fetching?.then(()=>{if(places) window.openPlace(id)});return}
    const p=resolve(id);
    if(!p)return;
    if(!allPlaces().includes(p)) {
      category='all';
      refreshFilters();
    }
    window.selectService('map');
    selectPlace(p);
    if(window.innerWidth<=700 && window.innerHeight<750)host.scrollIntoView({block:'start',behavior:'instant'});
  };
  window.showNearby=()=>{
    if(!full)return;
    full.resize();
    if(active) selectPlace(resolve(active));
    else full.schedule();
  };
  function bind() {
    host.innerHTML='<div class="map-heading"><h2>'+t.title+'</h2><button class="home-button" data-apt>'+icon('home')+t.homeRoute+'</button></div>'+
      '<div class="map-filters">'+['all','saved','food','shops','transport','see','health'].map(id=>
       '<button data-category="'+id+'" class="cat-'+id+'">'+(id==='all'?'':icon(id))+t[id]+'</button>').join('')+'</div>'+
      '<div class="explorer"><div class="map-area"><div id="large-map" class="scene"></div><p class="gesture-hint">'+(matchMedia('(pointer:coarse)').matches?t.hint:t.mouse)+'</p></div>'+
      '<section class="poi-info" aria-live="polite"></section></div>';
    sidebar=host.querySelector('.poi-info');
    filters=host.querySelector('.map-filters');
    refreshFilters();
    mini=mount(document.getElementById('mini-map'),true);
    full=mount(document.getElementById('large-map'),false);
    host.onclick=e=>{
      const button=e.target.closest('button');
      if(!button || !places)return;
      const {category:next,place,favourite}=button.dataset;
      if(next){
        category=next;
        refreshFilters();
        overview();
      } else if(place)window.openPlace(place);
      else if(button.hasAttribute('data-back')) overview();
      else if(button.hasAttribute('data-apt'))window.openPlace('home');
      else if(favourite) {
        if(favourites.has(favourite))favourites.delete(favourite);else favourites.add(favourite);
        try{localStorage.setItem(storage,JSON.stringify([...favourites]))}catch{}
        if(category==='saved' && !favourites.has(favourite)) overview();
        else {
          const on=favourites.has(favourite);
          button.setAttribute('aria-pressed',String(on));
          button.setAttribute('aria-label',(on?t.remove:t.save)+' · '+resolve(favourite).name);
        }
      }
    };
  }
  window.renderNearby=lang=>{
    language=lang;t=local[lang];
    full?.destroy();mini?.destroy();
    host=document.getElementById('nearby');
    bind();
    fetching ||= Promise.all([read('places'),read('routes')]).then(([book,routes])=>{
      home={...book.home,category:'home',id:'home',point:[0,0]};
      places=book.places.map(p=>{
        const route=routes[p.id];
        return {...p,point:metres([p.lng,p.lat]),minutes:route.minutes,meters:route.meters,path:route.coordinates.map(metres)};
      }).sort((a,b)=>a.meters-b.meters);
      window.nearbyPlaces=places;
    }).catch(()=>{
      fetching=null;
      sidebar.innerHTML='<button data-reload>'+t.error+' · '+t.retry+'</button>';
      sidebar.firstChild.onclick=()=>window.renderNearby(language);
    });
    fetching.then(()=>{
      if(!places)return;
      mini.schedule();
      showSidebar();
      if(document.body.dataset.activeService==='map')window.showNearby();
    });
  };
})();
