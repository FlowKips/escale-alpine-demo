(() => {
  const copy = {
    fr: {
      search: 'Rechercher dans le livret', placeholder: 'Wi-Fi, accès, chauffage…', close: 'Fermer',
      quick: 'Accès rapides', none: 'Aucun résultat. Essayez un autre mot, comme « portail » ou « chauffage ».', count: n => n + (n > 1 ? ' résultats' : ' résultat'),
      lodging: 'Logement', apartment: 'Dans l’appartement', questions: 'Questions à l’arrivée', nearby: 'À proximité', amenities: 'Services',
      steps: 'Mon arrivée', landing: 'Palier gauche', address: 'Adresse du logement', times: 'Horaires d’arrivée et de départ',
      report: 'Signaler une information', problem: 'Quel est le problème ?', send: 'Simuler le signalement',
      reportDemo: 'Dans cette démonstration, le formulaire simule un signalement. Votre texte reste dans cette fenêtre.',
      sent: 'Simulation terminée. Votre texte a été effacé et aucun signalement n’a été transmis.', invalid: 'Décrivez le problème pour tester le formulaire.',
      stepSearch: ['résidence façade rouge bois adresse place gare arrivée immeuble', 'portail galerie code gauche grille après 21h30 fermeture', 'porte grise vitrée galerie escalier gauche', 'palier appartement premier étage porte gauche escalier', 'boîte à clés code réservation messagerie remise de clés appartement']
    },
    en: {
      search: 'Search the guide', placeholder: 'Wi-Fi, access, heating…', close: 'Close', quick: 'Quick links',
      none: 'No results. Try another word, such as “gate” or “heating”.', count: n => n + (n === 1 ? ' result' : ' results'),
      lodging: 'Residence', apartment: 'Inside the apartment', questions: 'Arrival questions', nearby: 'Nearby', amenities: 'Services',
      steps: 'My arrival', landing: 'Left landing', address: 'Apartment address', times: 'Check-in and check-out times',
      report: 'Report an issue', problem: 'What needs correcting?', send: 'Simulate report',
      reportDemo: 'This demo simulates an issue report. Your text stays in this window.',
      sent: 'Simulation complete. Your text was cleared and no report was sent.', invalid: 'Describe the issue to test the form.',
      stepSearch: ['residence red building facade wood station square address place gare', 'gate left door arcade gallery code 9:30 pm gate closed', 'grey glass door stairs staircase left arcade', 'left landing apartment first floor door stairs', 'key box lockbox code booking messages collect keys apartment']
    }
  };
  const labels = () => document.documentElement.lang.startsWith('en') ? copy.en : copy.fr;
  const shapes = {
    flag: '<path d="M5 21V4m0 1c5-4 9 3 14-1v9c-5 4-9-3-14 1"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>'
  };
  const glyph = name => '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + shapes[name] + '</svg>';
  const all = selector => [...document.querySelectorAll(selector)];
  const node = (tag, cls, value) => {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    if (value) item.textContent = value;
    return item;
  };
  function text(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('svg,.gt-flag,output,[data-wifi="password"],input,textarea,script,style').forEach(child => child.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  }
  function focusOn(el) {
    if (!el) return;
    if (!el.matches('button,a,summary,[tabindex]')) el.tabIndex = -1;
    el.focus({preventScroll: true});
    el.scrollIntoView({block: 'center', behavior: 'instant'});
  }
  const normalized = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/wi[\s\-‐‑–]*fi/g, 'wifi').replace(/œ/g, 'oe').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  function indexGuide() {
    const t = labels();
    const items = [];
    function add(category, title, words, go) {
      if (title) items.push({category, title, label: normalized(title), body: normalized(category + ' ' + words), go});
    }
    const root = document.querySelector('#pratique');
    root?.querySelectorAll('[data-service]').forEach(tab => {
      const key = tab.dataset.service;
      if (key === 'arrival') return;
      if (key === 'map') {
        add(t.amenities, text(tab), t.nearby + ' 3D', () => window.selectService('map'));
        return;
      }
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      const title = text(tab);
      add(t.amenities, title, text(panel), () => { window.selectService(key); focusOn(panel?.querySelector('h3') ?? tab); });
    });
    for (const place of window.nearbyPlaces || []) {
      add(t.nearby, place.name, place.address + ' ' + place[document.documentElement.lang], () => window.openPlace(place.id));
    }
    const data = window.guideData || {};
    const address = document.querySelector('.address');
    add(t.lodging, t.address, [data.name, data.address, text(address)].join(' '), () => { window.selectService('arrival', false); focusOn(address); });
    const facts = document.querySelector('.essentials');
    add(t.lodging, t.times, text(facts), () => { window.selectService('arrival', false); focusOn(facts); });
    const cards = all('#cards .card');
    const sections = [0,1,2,2,3];
    sections.forEach((section, slide) => {
      const card = cards[section];
      if (!card) return;
      const title = slide === 3 ? t.landing : text(card.querySelector('.card-title'));
      const words = [text(card), (document.documentElement.lang === 'en' && data.instructionsEn?.[slide]) || data.instructions?.[slide] || t.stepSearch[slide]].join(' ');
      add(t.steps, title, words, () => {
        window.selectService('arrival', false);
        window.openStep(section);
        if (slide === 3) document.querySelector('.arrival-walk [data-slide="3"]')?.click();
      });
    });
    for (const [selector, category] of [['.apartment details', t.apartment], ['#questions details', t.questions]]) {
      all(selector).forEach(detail => {
        const summary = detail.querySelector('summary');
        const title = text(summary?.querySelector('strong') ?? summary);
        add(category, title, text(detail), () => {
          window.selectService('arrival', false);
          detail.open = true;
          focusOn(summary);
        });
      });
    }
    const stay = document.querySelector('#dates-toggle');
    if (stay) add(t.lodging, text(stay), text(document.querySelector('#stay')), () => {
      window.selectService('arrival',false);
      if (stay.getAttribute('aria-expanded') !== 'true') stay.click();
      focusOn(document.querySelector('#stay input'));
    });
    const offline = document.querySelector('#offline-guide');
    if (offline && !offline.hidden) add(t.lodging, text(offline), t === copy.en ? 'offline save phone download' : 'hors ligne enregistrer télécharger téléphone', () => focusOn(offline));
    const common = document.querySelector('[data-common],#common-info,#guide-common');
    if (common && (data.common || data.commonEn)) add(t.lodging, text(common.querySelector('h2,h3')) || t.amenities, text(common), () => { window.selectService('arrival', false); focusOn(common); });
    return items;
  }

  function dialogShell(title) {
    const t = labels();
    const previous = document.activeElement;
    const dialog = node('dialog', 'gt-dialog');
    const head = node('div', 'gt-head');
    const heading = node('h2', '', title);
    heading.id = 'guide-tool-title';
    dialog.setAttribute('aria-labelledby', heading.id);
    const close = node('button', 'gt-close');
    close.type = 'button';
    close.setAttribute('aria-label', t.close);
    close.innerHTML = glyph('close');
    close.onclick = () => dialog.close();
    head.append(heading, close);
    const body = node('div', 'gt-body');
    dialog.append(head, body);
    document.body.append(dialog);
    let next;
    dialog.addEventListener('close', () => {
      dialog.remove();
      if (next) next();
      else if (previous?.isConnected) previous.focus({preventScroll: true});
    }, {once: true});
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    return {dialog, body, open: () => dialog.showModal(), choose: fn => { next = fn; dialog.close(); }};
  }

  window.openGuideSearch = () => {
    if (document.querySelector('.gt-dialog[open]')) return;
    const t = labels();
    const shell = dialogShell(t.search);
    const label = node('label', 'gt-search-input');
    label.innerHTML = glyph('search');
    const field = node('input');
    field.type = 'search';
    field.autocomplete = 'off';
    field.setAttribute('aria-label', t.search);
    field.placeholder = t.placeholder;
    label.append(field);
    const status = node('div', 'gt-hits');
    status.setAttribute('role','status');
    const list = node('div','gt-results');
    shell.body.append(label, status, list);
    const index = indexGuide();
    let matches;
    function update() {
      const query = normalized(field.value);
      const tokens = query.split(' ').filter(Boolean);
      matches = !tokens.length ? index : index.map(item => {
        const target = item.label + ' ' + item.body;
        if (!tokens.every(token => target.includes(token))) return null;
        const score = (item.label === query ? 6 : 0) + tokens.filter(token => item.label.includes(token)).length;
        return {item, score};
      }).filter(Boolean).sort((a,b) => b.score - a.score).map(hit => hit.item);
      list.replaceChildren();
      status.textContent = !query ? t.quick : matches.length ? t.count(matches.length) : t.none;
      matches.forEach(item => {
        const result = node('button','gt-result');
        result.type = 'button';
        const words = node('span');
        words.append(node('small','',item.category), node('strong','',item.title));
        result.append(words);
        result.insertAdjacentHTML('beforeend',glyph('arrow'));
        result.onclick = () => shell.choose(item.go);
        list.append(result);
      });
    }
    field.oninput = update;
    shell.dialog.addEventListener('keydown', event => {
      if (event.isComposing) return;
      const rows = [...list.children];
      if (!rows.length) return;
      const i = rows.indexOf(document.activeElement);
      if (event.key === 'Enter' && document.activeElement === field) {
        event.preventDefault(); rows[0].click();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (event.key === 'ArrowUp' && i <= 0) field.focus();
        else rows[Math.min(rows.length - 1, i + (event.key === 'ArrowDown' ? 1 : -1))].focus();
      }
    });
    update();
    shell.open();
    field.focus();
  };

  function report(section) {
    if (document.querySelector('.gt-dialog[open]')) return;
    const t = labels();
    const shell = dialogShell(t.report);
    const sectionLabel = node('p', 'gt-section', section);
    shell.body.append(sectionLabel);
    shell.body.append(node('p', 'gt-info', t.reportDemo));
    const form = node('form', 'gt-report-form');
    const label = node('label', '', t.problem);
    const field = node('textarea');
    field.id = 'gt-feedback';
    field.required = true;
    field.maxLength = 2000;
    field.rows = 4;
    label.htmlFor = field.id;
    const submit = node('button', 'gt-submit', t.send);
    submit.type = 'submit';
    const status = node('p', 'gt-info');
    status.setAttribute('role','status');
    form.append(label,field,submit,status);
    shell.body.append(form);
    form.onsubmit = event => {
      event.preventDefault();
      if (!field.value.trim()) { status.textContent = t.invalid; field.focus(); return; }
      field.value = '';
      form.replaceChildren(status);
      status.textContent = t.sent;
      status.tabIndex = -1;
      status.focus();
    };
    shell.open();
    field.focus();
  }

  function flag(host, section, compact = false, group = section) {
    if (!host || !section) return;
    const t = labels();
    let button = host.querySelector(':scope > .gt-flag');
    if (!button) {
      button = node('button', 'gt-flag' + (compact ? ' gt-compact' : ''));
      button.type = 'button';
      button.innerHTML = glyph('flag') + '<span></span>';
      host.append(button);
    }
    const caption = t.report + ' · ' + section;
    button.title = caption;
    button.setAttribute('aria-label', caption);
    if (button.lastElementChild.textContent !== t.report) button.lastElementChild.textContent = t.report;
    button.onclick = () => report(section);
  }

  function attach() {
    const t = labels();
    const stepGroups = ['Arrivée · La résidence','Arrivée · La galerie','Arrivée · Le premier étage','Arrivée · Les clés'];
    all('#cards .card').forEach(card => {
      let wrap = card.parentElement;
      if (!wrap.classList.contains('gt-card-wrap')) {
        wrap = node('div', 'gt-card-wrap');
        card.before(wrap);
        wrap.append(card);
      }
      flag(wrap, t.steps + ' · ' + text(card.querySelector('.card-title')), true, stepGroups[Number(card.dataset.step)]);
    });
    all('.service-panel').forEach(panel => {
      const group = {wifi:'Wi-Fi',parking:'Parking',contact:'Contact',departure:'Départ'}[panel.id.replace('service-panel-', '')];
      flag(panel.querySelector('.service-information'), text(panel.querySelector('h3')), false, group);
    });
    const groups = [
      ['.apartment details', ['Chauffage', 'Tri des déchets']],
      ['#questions details', ['FAQ · Portail fermé','FAQ · Boîte à clés']]
    ];
    groups.forEach(([selector, sections]) => all(selector).forEach((detail, i) => {
      const summary = detail.querySelector('summary');
      flag(detail, text(summary?.querySelector('strong') ?? summary), false, sections[i]);
    }));
    const common = document.querySelector('[data-common]');
    if (common && !common.hidden) flag(common, text(common.querySelector('h2,h3')), false, 'Le mot de votre hôte');
    const walk = document.querySelector('.arrival-walk .arrival-content');
    if (walk) {
      const slide = Number(document.querySelector('.arrival-walk [aria-current]')?.dataset.slide);
      flag(walk, text(walk.querySelector('.arrival-step')) + ' · ' + text(walk.querySelector('h2')), false, stepGroups[[0,1,2,2,3][slide]]);
    }
    const hero = document.querySelector('footer > div');
    flag(hero,t.address + ' · ' + t.times,false,'Adresse et horaires');
  }

  let observer;
  window.attachGuideTools = () => {
    attach();
    if (observer) return;
    observer = new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes].some(el => el.nodeType === 1 &&
        (el.matches('.arrival-layout,.arrival-content,.card,.service-panel,details') || el.querySelector('.arrival-content,.service-panel,.card'))))) attach();
    });
    observer.observe(document.body,{childList:true,subtree:true});
  };
})();
