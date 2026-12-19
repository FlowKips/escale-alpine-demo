(() => {

  const tabs = ['arrival', 'map', 'wifi', 'parking', 'contact', 'departure'];
  const drawings = {
    arrival: '<path d="m3 11 9-7 9 7m-2-1v10h-5v-6h-4v6H5V10"/>',
    map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    wifi: '<path d="M2 8.7a16 16 0 0 1 20 0M5.5 12.3a11 11 0 0 1 13 0M9 15.8a5.6 5.6 0 0 1 6 0"/><circle cx="12" cy="19" r="1"/>',
    parking: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M10 17V7.5h2.5a3 3 0 0 1 0 6H10"/>',
    contact: '<path d="M20.5 11.5c0 4.7-3.8 7.8-8.5 7.8-1 0-2.2-.2-3.1-.5L4 20l1.2-4.1a7.1 7.1 0 0 1-1.7-4.4c0-4.3 3.8-7.5 8.5-7.5s8.5 3.2 8.5 7.5Z"/><path d="M8 11.7h.1m3.9 0h.1m3.9 0h.1"/>',
    departure: '<path d="M11 20H5V4h6m-1 8h11m-4-4 4 4-4 4"/>',
    phone: '<path d="M7.4 3.2 4.7 4a2 2 0 0 0-1.3 2.3c1.4 7.3 7 12.9 14.3 14.3a2 2 0 0 0 2.3-1.3l.8-2.7-4.9-2.3-1.8 2a14 14 0 0 1-6.4-6.4l2-1.8-2.3-4.9Z"/>',
    pin: '<path d="M19.2 9.3c0 5-7.2 11.6-7.2 11.6S4.8 14.3 4.8 9.3a7.2 7.2 0 1 1 14.4 0Z"/><circle cx="12" cy="9.3" r="2.4"/>',
    external: '<path d="M13 5h6v6m0-6-9 9M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>'
  };
  const labels = {
    fr: {
      tabs: ['Arrivée', 'Carte', 'Wi-Fi', 'Parking', 'Contact', 'Départ'], region: 'Services du logement', ssid: 'Nom du réseau (SSID)', password: 'Mot de passe', missing: 'À renseigner',
      copy: 'Copier', copyField: {ssid: 'Copier le nom du réseau', password: 'Copier le mot de passe'},
      copied: 'Copié', manual: 'Copie automatique indisponible. Maintenez le doigt sur le texte pour le copier.',
      showParking: 'Voir sur la carte', progress: 'Remise des clés', done: 'Tout est coché. Bon retour !',
      headings: {wifi: 'Identifiants de démonstration', parking: 'Accès au parking', contact: 'Messagerie de réservation', departure: 'Avant de partir'},
      demoHost: 'Hôte de démonstration',
      hours: 'Tous les jours de 8 h à 20 h, heure locale',
      call: 'Simuler un appel', hangup: 'Terminer la simulation',
      calling: 'Appel simulé en cours avec Camille.', ended: 'Simulation terminée.',
      keyReturn: 'Remise des clés · Exemple de démonstration',
      steps: ['Fermez la porte de l’appartement à clé.', 'Déposez les clés dans la boîte à côté de la porte.', 'Refermez la boîte et brouillez les chiffres de la molette.'],
      doorPhoto: 'Photo du guide montrant la porte en bois de l’appartement.',
      wifi: ['Se connecter au Wi-Fi'],
      parking: ['Stationner près du logement', 'Parking public P1 – Gare Hôtel de Ville'],
      maps: 'Itinéraire vers le P1', parkingInfo: 'Stationnement · Ville de Bourg-Saint-Maurice',
      contact: ['Contacter votre hôte', 'Ouvrez votre réservation sur la plateforme utilisée pour votre séjour, puis la conversation avec l’hôte. Vous y recevrez le code de la boîte à clés.'],
      departure: ['Départ au plus tard à 10 h', 'Consultez la messagerie de votre réservation pour savoir où remettre les clés.']
    },
    en: {
      tabs: ['Arrival', 'Map', 'Wi-Fi', 'Parking', 'Contact', 'Check-out'], region: 'Apartment services', ssid: 'Network name (SSID)', password: 'Password', missing: 'Not provided',
      copy: 'Copy', copyField: {ssid: 'Copy network name', password: 'Copy password'},
      copied: 'Copied', manual: 'Copying is unavailable. Press and hold the text to copy it.',
      showParking: 'View on map', progress: 'Returning the keys', done: 'All done. Have a safe trip home!',
      headings: {wifi: 'Demo network details', parking: 'Getting to the car park', contact: 'Booking messages', departure: 'Before you leave'},
      demoHost: 'Demo host',
      hours: 'Daily from 8 am to 8 pm, local time',
      call: 'Simulate a call', hangup: 'End simulation',
      calling: 'Simulated call with Camille in progress.', ended: 'Simulation ended.',
      keyReturn: 'Returning the keys · Demo instructions',
      steps: ['Lock the apartment door.', 'Put the keys in the lockbox next to the door.', 'Close the lockbox and scramble the combination dials.'],
      doorPhoto: 'Photo from the arrival guide showing the wooden apartment door.',
      wifi: ['Connect to Wi-Fi'],
      parking: ['Park near the apartment', 'P1 – Gare Hôtel de Ville public car park'],
      maps: 'Directions to P1', parkingInfo: 'Parking information · Town of Bourg-Saint-Maurice',
      contact: ['Contact your host', 'Open your reservation on the platform you booked with, then open the conversation with your host. This is where you’ll receive the key box code.'],
      departure: ['Check out by 10 am', 'Check your booking messages for instructions on returning the keys.']
    }
  };
  const parkingUrl = 'https://www.google.com/maps/dir/?api=1&destination=131+avenue+Mar%C3%A9chal+Leclerc%2C+73700+Bourg-Saint-Maurice';
  const parkingInfoUrl = 'https://www.bourgsaintmaurice.fr/pratique/mobilite/parkings-1';
  const icon = key => '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">' + drawings[key] + '</svg>';
  let selected = 'arrival';

  function populateCredentials(root, t) {
    for (const field of root.querySelectorAll('[data-wifi]')) {
      const key = field.dataset.wifi;
      const value = window.guideData[key];
      field.textContent = value ?? t.missing;
      if (value == null) {
        field.classList.add('wifi-empty');
        continue;
      }
      const action = document.createElement('dd');
      action.className = 'wifi-action';
      action.innerHTML = `<button type="button" aria-label="${t.copyField[key]}">${icon('copy')}<span>${t.copy}</span></button>`;
      field.after(action);
      const button = action.querySelector('button');
      const feedback = root.querySelector('.wifi-feedback');
      let timeout;
      button.onclick = async () => {
        feedback.textContent = '';
        try {
          await navigator.clipboard.writeText(value);
          button.innerHTML = icon('check') + '<span>' + t.copied + '</span>';
          feedback.classList.add('sr-only');
          feedback.textContent = t[key] + ' · ' + t.copied;
          clearTimeout(timeout);
          timeout = setTimeout(() => {
            button.innerHTML = icon('copy') + '<span>' + t.copy + '</span>';
          }, 2200);
        } catch {
          feedback.classList.remove('sr-only');
          feedback.textContent = t.manual;
          window.getSelection()?.selectAllChildren(field);
        }
      };
    }
  }

  let checklist;
  function updateChecklist(root) {
    const key = 'manoa-checkout:' + window.guideData.id;
    let stay = null;
    try { stay = localStorage.getItem('escale-stay-dates:' + window.guideData.id); } catch {}
    if (!checklist || checklist.stay !== stay) {
      checklist = {stay, steps: []};
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved?.stay === stay && Array.isArray(saved.steps)) checklist = saved;
      } catch {}
    }
    const list = root.querySelector('.key-return');
    const boxes = [...list.querySelectorAll('input')];
    const t = labels[document.documentElement.lang] || labels.fr;
    function display() {
      const count = boxes.filter(box => box.checked).length;
      list.querySelector('progress').value = count;
      list.querySelector('output').textContent = count === boxes.length ? t.done : count + ' / ' + boxes.length;
    }
    boxes.forEach((box, i) => { box.checked = checklist.steps[i] === true; });
    display();
    list.onchange = () => {
      checklist.steps = boxes.map(box => box.checked);
      try { localStorage.setItem(key, JSON.stringify(checklist)); } catch {}
      display();
    };
  }

  function renderServices(language) {
    const root = document.querySelector('#pratique #services');
    if (!root) return;
    document.body.dataset.activeService = selected;
    const arrival = document.getElementById('arrivee');
    const t = language === 'en' ? labels.en : labels.fr;
    root.innerHTML = `<div class="service-tabs" role="tablist" aria-label="${t.region}">${tabs.map((key,i) =>
      `<button id="service-tab-${key}" type="button" role="tab" data-service="${key}" aria-controls="service-panel-${key}" aria-selected="${key === selected}" tabindex="${key === selected ? 0 : -1}">${icon(key)}<span>${t.tabs[i]}</span></button>`
    ).join('')}</div>` + tabs.map(key => {
      if (key === 'arrival') {
        return `<div class="arrival-service-panel" role="tabpanel" id="service-panel-arrival" aria-labelledby="service-tab-arrival" tabindex="0" ${key === selected ? '' : 'hidden'}></div>`;
      }
      if (key === 'map') {
        return `<div role="tabpanel" id="service-panel-map" aria-labelledby="service-tab-map" tabindex="0" ${key === selected ? '' : 'hidden'}><section id="nearby"></section></div>`;
      }
      const [title, body] = t[key];
      return `<div class="service-panel" role="tabpanel" aria-labelledby="service-tab-${key}" tabindex="0" id="service-panel-${key}" ${key === selected ? '' : 'hidden'}>
        <div class="service-masthead service-masthead-${key}"><div class="service-symbol">${icon(key)}</div><h3>${title}</h3></div>
        <div class="service-content"><div class="service-information">${key === 'contact' ? `
          <div class="host-card">
            <div class="host-identity"><span class="host-initials" aria-hidden="true">CM</span><div><span class="host-role">${t.demoHost}</span><strong>Camille Martin</strong></div></div>
            <p>${t.hours}</p>
            <button type="button" class="host-call" data-call>${icon('phone')}<span>${t.call}</span></button>
            <p class="call-status" role="status"></p>
          </div>` : ''}<h4>${t.headings[key]}</h4>
        ${key === 'wifi' ? `<dl class="wifi-credentials"><div><dt>${t.ssid}</dt><dd data-wifi="ssid"></dd></div><div><dt>${t.password}</dt><dd data-wifi="password"></dd></div></dl><p class="wifi-feedback" role="status"></p>` : `<p>${body}</p>`}
        ${key === 'parking' ? `<address>${icon('pin')}<span>131 avenue Maréchal Leclerc<br>73700 Bourg-Saint-Maurice</span></address><div class="service-map-links"><a href="${parkingUrl}" target="_blank" rel="noopener">${t.maps} ${icon('external')}</a><button type="button" data-map-parking>${icon('map')}${t.showParking}</button><a href="${parkingInfoUrl}" target="_blank" rel="noopener">${t.parkingInfo} ${icon('external')}</a></div>` : ''}
        ${key === 'departure' ? `<div class="key-return"><h4>${t.keyReturn}</h4>
          <div class="return-progress"><progress aria-label="${t.progress}" max="${t.steps.length}" value="0"></progress><output></output></div>
          <div class="key-return-body"><ol>${t.steps.map(step => '<li><label><input type="checkbox"><span>' + step + '</span></label></li>').join('')}</ol>
          <img  alt="${t.doorPhoto}" width="768" height="1024"></div></div>` : ''}
        </div></div>
      </div>`;
    }).join('');
    root.querySelector('.key-return-body img').src=window.guideData.photos[4];
    if (window.guideData.address !== '15 place de la Gare, 73700 Bourg-Saint-Maurice') {
      const parking=root.querySelector('#service-panel-parking .service-information');
      const en=language==='en';
      parking.querySelector('p').textContent=en?'Find parking near the residence.':'Trouver un stationnement près du logement.';
      parking.querySelector('address span').textContent=window.guideData.address;
      const link=parking.querySelector('a');
      link.textContent=en?'See nearby parking':'Voir les parkings à proximité';
      link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Parking '+window.guideData.address);
      parking.querySelector('a:last-child:not(:first-child)')?.remove();
      parking.querySelector('[data-map-parking]').remove();
    }
    if (arrival) document.getElementById('service-panel-arrival').append(arrival);
    populateCredentials(root, t);
    updateChecklist(root);
    root.onclick = event => {
      const tab = event.target.closest('[data-service]');
      if (tab) selectService(tab.dataset.service, true);
      if (event.target.closest('[data-map-parking]')) window.openPlace('parking');
      const call = event.target.closest('[data-call]');
      if (call) {
        const active = call.dataset.active !== 'true';
        call.dataset.active = String(active);
        call.querySelector('span').textContent = active ? t.hangup : t.call;
        call.nextElementSibling.textContent = active ? t.calling : t.ended;
      }
    };
    root.onkeydown = event => {
      const tab = event.target.closest('[role="tab"]');
      if (!tab) return;
      const index = tabs.indexOf(tab.dataset.service);
      const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectService(tabs[next], true);
      document.getElementById('service-tab-' + tabs[next]).focus({ preventScroll: true });
    };
  }

  function selectService(key, scrollToPanel = true) {
    if (!tabs.includes(key)) return;
    selected = key;
    document.body.dataset.activeService = selected;
    const root = document.querySelector('#pratique #services');
    if (!root) return;
    for (const tab of root.querySelectorAll('[data-service]')) {
      const active = tab.dataset.service === key;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
    if (scrollToPanel) window.scrollTo({ top: 0, behavior: 'instant' });
    if (key === 'departure') updateChecklist(root);
    if (key === 'map') window.showNearby?.();
  }

  window.renderServices = renderServices;
  window.selectService = selectService;

})();
