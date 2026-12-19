(() => {
  const languageText = {
    fr: {
      title: 'Mon séjour', add: 'Ajouter mes dates', edit: 'Modifier les dates', arrival: 'Date d’arrivée',
      departure: 'Date de départ', save: 'Enregistrer', cancel: 'Annuler', remove: 'Effacer les dates',
      invalid: 'Choisissez un départ après la date d’arrivée.', device: 'Dates conservées sur cet appareil.',
      future: 'Avant votre arrivée', today: 'Vous arrivez aujourd’hui', during: 'Pendant votre séjour',
      last: 'Votre départ aujourd’hui', past: 'Votre séjour est terminé', route: 'Itinéraire', walk: 'Parcours d’arrivée',
      wifi: 'Wi-Fi', equipment: 'Équipements', keys: 'Rendre les clés', contact: 'Contacter l’hôte'
    },
    en: {
      title: 'My stay', add: 'Add my dates', edit: 'Edit dates', arrival: 'Check-in date',
      departure: 'Check-out date', save: 'Save dates', cancel: 'Cancel', remove: 'Clear dates',
      invalid: 'Choose a check-out date after check-in.', device: 'Dates are saved on this device.',
      future: 'Before you arrive', today: 'You arrive today', during: 'During your stay',
      last: 'Checking out today', past: 'Your stay has ended', route: 'Directions', walk: 'Arrival guide',
      wifi: 'Wi-Fi', equipment: 'Amenities', keys: 'Return the keys', contact: 'Contact your host'
    }
  };
  const timeZone = 'Europe/Paris';
  const dateParts = new Intl.DateTimeFormat('en-CA', {timeZone, year:'numeric', month:'2-digit', day:'2-digit'});
  const volatileDates = new Map();
  const storageKey = () => 'escale-stay-dates:' + (window.guideData?.id || 'bourg-gare-15');
  const validDay = date => {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(date + 'T12:00:00Z');
    return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
  };
  function readDates() {
    const key = storageKey();
    let data = volatileDates.get(key);
    if (!volatileDates.has(key)) {
      try { data = JSON.parse(localStorage.getItem(key)); } catch {}
    }
    return validDay(data?.arrival) && validDay(data?.departure) && data.departure > data.arrival ? data : null;
  }
  function saveDates(dates) {
    const key = storageKey();
    volatileDates.set(key, dates);
    try {
      if (dates) localStorage.setItem(key, JSON.stringify(dates));
      else localStorage.removeItem(key);
      volatileDates.delete(key);
    } catch {}
  }
  function localDay() {
    const parts = Object.fromEntries(dateParts.formatToParts().map(part => [part.type, part.value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }
  function phase(dates) {
    const now = localDay();
    if (now < dates.arrival) return 'future';
    if (now === dates.arrival) return window.getArrivalStatus?.().completed ? 'during' : 'today';
    if (now < dates.departure) return 'during';
    if (now === dates.departure) return 'last';
    return 'past';
  }
  const shortcuts = {future:['route','walk'], today:['walk','route'], during:['wifi','equipment'], last:['keys'], past:['contact']};
  const calendar = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h3m4 0h3"/></svg>';
  function renderStay(language) {
    const host = document.getElementById('stay');
    if (!host) return;
    const t = languageText[language] || languageText.fr;
    const dates = readDates();
    const current = dates && phase(dates);
    const format = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
    const period = dates ? format.formatRange(new Date(dates.arrival + 'T12:00:00Z'), new Date(dates.departure + 'T12:00:00Z')) : '';
    host.innerHTML = '<div class="stay-bar"><div class="stay-status">' + calendar + '<div><strong>' +
      (current ? t[current] : t.title) + '</strong>' + (dates ? '<span>' + period + '</span>' : '') + '</div></div>' +
      '<button class="stay-edit" type="button" aria-controls="stay-dates" aria-expanded="false">' + (dates ? t.edit : t.add) + '</button>' +
      (current ? '<div class="stay-actions"></div>' : '') + '</div>' +
      '<form id="stay-dates" hidden><div class="stay-inputs"><label>' + t.arrival + '<input required type="date" name="arrival"></label>' +
      '<label>' + t.departure + '<input required type="date" name="departure"></label></div>' +
      '<p>' + t.device + '</p><div class="stay-form-actions"><button type="submit">' + t.save + '</button>' +
      '<button type="button" class="stay-cancel">' + t.cancel + '</button>' +
      (dates ? '<button type="button" class="stay-clear">' + t.remove + '</button>' : '') + '</div></form>';
    const datesToggle = document.getElementById('dates-toggle');
    datesToggle.setAttribute('aria-expanded', 'false');
    const edit = host.querySelector('.stay-edit');
    const form = host.querySelector('form');
    const arrival = form.elements.arrival;
    const departure = form.elements.departure;
    function toggle(open) {
      form.hidden = !open;
      edit.setAttribute('aria-expanded', String(open));
      datesToggle.setAttribute('aria-expanded',String(open));
      if (open) {
        arrival.value = dates?.arrival || '';
        departure.value = dates?.departure || '';
        departure.setCustomValidity('');
        arrival.focus();
      } else (dates ? edit : datesToggle).focus();
    }
    function finish(newDates) {
      saveDates(newDates);
      renderStay(language);
      (newDates ? host.querySelector('.stay-edit') : datesToggle).focus();
    }
    edit.onclick = () => toggle(form.hidden);
    host.querySelector('.stay-cancel').onclick = () => toggle(false);
    if (dates) host.querySelector('.stay-clear').onclick = () => finish(null);
    form.onkeydown = event => { if (event.key === 'Escape') toggle(false); };
    form.oninput = () => departure.setCustomValidity('');
    form.onsubmit = event => {
      event.preventDefault();
      if (departure.value <= arrival.value) {
        departure.setCustomValidity(t.invalid);
        departure.reportValidity();
        return;
      }
      finish({arrival:arrival.value, departure:departure.value});
    };
    for (const action of shortcuts[current] || []) {
      const isMap = action === 'route';
      const link = document.createElement(isMap ? 'a' : 'button');
      if (isMap) {
        link.href = document.querySelector('.hero .address').href;
        link.target = '_blank';
        link.rel = 'noopener';
      } else {
        link.type = 'button';
        link.onclick = () => {
          if (action === 'walk') return window.openArrival();
          if (action === 'equipment') {
            window.selectService('arrival', false);
            const apartment = document.querySelector('.apartment');
            if (apartment) {
              apartment.querySelector('summary')?.focus({preventScroll:true});
              apartment.scrollIntoView({block:'start', behavior:'instant'});
            }
            return;
          }
          const target = action === 'keys' ? 'departure' : action;
          window.selectService(target);
          document.querySelector('#service-tab-' + target)?.focus({preventScroll:true});
        };
      }
      link.textContent = t[action];
      host.querySelector('.stay-actions').append(link);
    }
    host.dataset.day = localDay();
  }
  document.addEventListener('visibilitychange', () => {
    const host = document.getElementById('stay');
    if (document.visibilityState === 'visible' && host && host.querySelector('form')?.hidden && host.dataset.day !== localDay()) {
      renderStay(document.documentElement.lang);
    }
  });
  window.addEventListener('arrivalfinished', () => {
    const dates = readDates();
    if (dates?.arrival === localDay() && document.querySelector('#stay-dates')?.hidden) {
      renderStay(document.documentElement.lang);
    }
  });
  window.renderStay = renderStay;
})();
