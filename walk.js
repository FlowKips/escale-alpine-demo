(() => {
  const sectionStarts = [0, 1, 2, 4];
  const sections = [1, 2, 3, 3, 4];
  const photos = ['step1', 'step2', 'step3', 'step3-palier', 'step4'];
  const storeKey = window.requestedGuideId==='bourg'?'escale-alpine.place-de-la-gare.arrival.v1':'escale-alpine.arrival.'+window.requestedGuideId;

  const copy = {
    fr: {
      label: 'Mon arrivée', step: 'Étape', of: 'sur', photo: 'Photo', close: 'Fermer le parcours',
      next: ['Vers la galerie', 'Vers la porte grise', 'Vers le palier', 'Vers la boîte à clés'],
      enlarge: 'Agrandir la photo', returnPhoto: 'Revenir à l’étape', back: 'Photo précédente', finish: 'J’ai récupéré les clés', map: 'Ouvrir l’itinéraire',
      late: 'Vous arrivez après 21 h 30 ?', lateBody: 'Le portail est fermé. L’accès se fait par la porte de gauche. Le code affiché ici est fictif.',
      reveal: 'Afficher le code fictif', hide: 'Masquer le code fictif',
      key: 'Votre code personnel', keyBody: 'Utilisez le code de la boîte à clés reçu dans la messagerie de votre plateforme de réservation.',
      slides: [
        ['Rejoignez la résidence', 'Rendez-vous au 15 place de la Gare, 73700 Bourg-Saint-Maurice. Repérez la façade rouge et bois sur la place.', 'Façade de la résidence, place de la Gare'],
        ['Entrez dans la galerie', 'Depuis la place, franchissez le portail pour entrer dans la galerie.', 'Entrée de la galerie au niveau de la place'],
        ['Prenez la porte grise', 'Dans la galerie, empruntez la porte grise sur votre gauche pour rejoindre l’escalier.', 'Porte grise vitrée sur la gauche dans la galerie'],
        ['Montez au premier étage', 'Montez d’un étage. Sur le palier, passez la porte de gauche pour rejoindre l’entrée de l’appartement.', 'Vue de l’escalier et de la porte du palier gauche'],
        ['Récupérez vos clés', 'Après la porte palière, l’entrée de l’appartement est sur votre gauche. La boîte à clés est à côté de la porte.', 'Porte de l’appartement et emplacement de la boîte à clés']
      ]
    },
    en: {
      label: 'My arrival', step: 'Step', of: 'of', photo: 'Photo', close: 'Close arrival guide',
      next: ['To the arcade', 'To the grey door', 'To the landing', 'To the key box'],
      enlarge: 'Enlarge photo', returnPhoto: 'Back to this step', back: 'Previous photo', finish: 'I’ve collected the keys', map: 'Get directions',
      late: 'Arriving after 9:30 pm?', lateBody: 'The gate is closed. Entry is through the door on the left. The code shown here is fictional.',
      reveal: 'Show demo code', hide: 'Hide demo code',
      key: 'Your personal code', keyBody: 'Use the key box code sent to you through the messaging service of your booking platform.',
      slides: [
        ['Find the residence', 'Go to 15 place de la Gare, 73700 Bourg-Saint-Maurice. Look for the red building with a wooden roof on the square.', 'Front of the residence on place de la Gare'],
        ['Enter the arcade', 'From the square, go through the gate into the arcade.', 'Entrance to the arcade on the square'],
        ['Take the grey door', 'Inside the arcade, take the grey door on your left to reach the staircase.', 'Grey glass door on the left inside the arcade'],
        ['Go up one floor', 'Go up to the first floor. Take the door on the left landing to reach the apartment entrance.', 'Stairs and door on the left landing'],
        ['Collect your keys', 'Once through the landing door, the apartment is on your left. The key box is beside the apartment door.', 'Apartment door and location of the key box']
      ]
    }
  };

  const paths = {
    expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    key: '<circle cx="8" cy="8" r="4.5"/><path d="m11.5 11.5 8 8h2v-3h-3v-3h-2"/>',
    route: '<path d="m3 10 18-7-7 18-3-8-8-3Z"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    gallery: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.3"/><path d="m4 17 5-5 4 4 3-3 5 5"/>',
    trail: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h5"/>'
  };
  const svg = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
  const last = photos.length - 1;
  let progress = {started: false, completed: false, slide: 0};
  let modal;
  let photoDialog;
  let photoToken;
  let slide = 0;
  let t;
  let opener;
  let savedOverflow;
  let finishedByGuest = false;

  function readProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(storeKey));
      if (value && value.started === true && Number.isInteger(value.slide) && value.slide >= 0 && value.slide <= last)
        progress = {started: true, completed: value.completed === true, slide: value.slide};
    } catch { /* The guide also works when the browser disables storage. */ }
  }

  function saveProgress(completed = progress.completed) {
    if (progress.started && progress.slide === slide && progress.completed === completed) return;
    progress = {started: true, completed, slide};
    try { localStorage.setItem(storeKey, JSON.stringify(progress)); } catch {}
    window.dispatchEvent(new CustomEvent('arrivalchange', {detail: {...progress}}));
  }

  function jump(next) {
    if (next === slide || next < 0 || next > last) return;
    slide = next;
    saveProgress();
    render();
  }

  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      jump(slide + (event.key === 'ArrowRight' ? 1 : -1));
    }
    if (event.key !== 'Tab') return;
    const buttons = [...modal.querySelectorAll('button:not(:disabled), a[href]')];
    const first = buttons[0];
    const lastButton = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      lastButton.focus();
    } else if (!event.shiftKey && document.activeElement === lastButton) {
      event.preventDefault();
      first.focus();
    }
  }

  function createModal() {
    modal = document.createElement('dialog');
    modal.className = 'arrival-walk';
    modal.setAttribute('aria-labelledby', 'arrival-viewer-name');
    document.body.append(modal);
    modal.addEventListener('keydown', onKey);
    modal.addEventListener('close', () => {
      if (modal.open) return;
      document.body.style.overflow = savedOverflow;
      opener?.focus({preventScroll: true});
      if (finishedByGuest) {
        finishedByGuest = false;
        window.dispatchEvent(new CustomEvent('arrivalfinished', {detail: {...progress}}));
      }
    });
    let touch;
    modal.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 && !event.target.closest('button,a') ? event.touches[0] : null;
    }, {passive: true});
    modal.addEventListener('touchcancel', () => { touch = null; });
    modal.addEventListener('touchend', event => {
      if (!touch) return;
      const end = [...event.changedTouches].find(item => item.identifier === touch.identifier);
      if (end) {
        const dx = end.clientX - touch.clientX;
        const dy = end.clientY - touch.clientY;
        if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) jump(slide + (dx < 0 ? 1 : -1));
      }
      touch = null;
    }, {passive: true});
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
    });
  }

  function openPhoto() {
    const opener = modal.querySelector('.arrival-expand');
    const [title, , alt] = t.slides[slide];
    photoDialog = document.createElement('dialog');
    photoDialog.className = 'arrival-lightbox';
    photoDialog.setAttribute('aria-labelledby', 'arrival-lightbox-title');
    photoDialog.innerHTML = '<div class="arrival-lightbox-layout"><div class="arrival-lightbox-top"><span id="arrival-lightbox-title">' +
      t.photo + ' ' + (slide + 1) + ' / 5 · ' + title + '</span><button type="button" class="arrival-close" aria-label="' + t.returnPhoto + '">' + svg('close') +
      '</button></div><img class="arrival-expanded-photo" src="' + assetUrl(slide) + '" alt="' + alt +
      '"><button type="button" class="arrival-return">' + svg('back') + t.returnPhoto + '</button></div>';
    document.body.append(photoDialog);
    photoDialog.showModal();
    photoToken = {kind: 'arrivalPhoto', slide, id: Date.now()};
    try { history.pushState({...history.state, arrivalPhotoId: photoToken.id}, ''); } catch { photoToken = null; }
    const enlarged = photoDialog;
    const dismiss = () => {
      if (!enlarged.open) return;
      enlarged.close();
      if (photoToken && history.state?.arrivalPhotoId === photoToken.id) history.back();
    };
    enlarged.querySelectorAll('button').forEach(button => { button.onclick = dismiss; });
    enlarged.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
    enlarged.addEventListener('close', () => {
      enlarged.remove();
      photoDialog = null;
      photoToken = null;
      if (opener.isConnected) opener.focus({preventScroll: true});
    }, {once: true});
    enlarged.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const buttons = enlarged.querySelectorAll('button');
      if (event.shiftKey && document.activeElement === buttons[0]) {
        event.preventDefault();
        buttons[1].focus();
      } else if (!event.shiftKey && document.activeElement === buttons[1]) {
        event.preventDefault();
        buttons[0].focus();
      }
    });
  }

  window.addEventListener('popstate', () => {
    if (photoDialog?.open && photoToken && history.state?.arrivalPhotoId !== photoToken.id) photoDialog.close();
  });

  function detail() {
    if (slide === 0) return '<a class="arrival-map" href="' + window.guideDirections + '" target="_blank" rel="noopener noreferrer">' + svg('route') + t.map + ' ↗</a>';
    if (slide !== 1 && slide !== last) return '';
    const late = slide === 1;
    return '<aside class="arrival-note"><strong>' + svg(late ? 'clock' : 'key') + (late ? t.late : t.key) + '</strong><p>' + (late ? t.lateBody : t.keyBody) + '</p>' +
      (late ? '<button class="arrival-code-toggle" type="button" aria-expanded="false" aria-controls="arrival-gate-code">' + t.reveal + '</button><output id="arrival-gate-code" hidden></output>' : '') + '</aside>';
  }

  function assetUrl(slide) {
    return window.guideData.photos[slide];
  }

  function render() {
    const [title, body, alt] = t.slides[slide];
    const stepLabel = t.step + ' ' + sections[slide] + ' ' + t.of + ' 4';
    const src = assetUrl(slide);
    if (slide < last) {
      const nextPhoto = new Image();
      nextPhoto.src = assetUrl(slide + 1);
    }
    const bars = t.slides.map(([name], i) => '<button type="button" data-slide="' + i + '" aria-label="' + t.photo + ' ' + (i + 1) + ' · ' + name + '"' +
      (i === slide ? ' aria-current="step"' : '') + ' class="' + (i <= slide ? 'reached' : '') + '"><span></span></button>').join('');
    modal.innerHTML =
      '<div class="arrival-layout"><div class="arrival-top"><span id="arrival-viewer-name">' + svg('trail') + t.label + '</span>' +
      '<button type="button" class="arrival-close" aria-label="' + t.close + '">' + svg('close') + '</button></div>' +
      '<div class="arrival-progress" role="group" aria-label="' + t.label + '">' + bars + '</div>' +
      '<div class="arrival-scroll"><div class="arrival-media" style="--arrival-photo:url(' + src + ')"><img class="arrival-photo" src="' + src + '" alt="' + alt + '">' +
      '<span class="arrival-count" aria-label="' + t.photo + ' ' + (slide + 1) + ' ' + t.of + ' 5">' + svg('gallery') + t.photo + ' ' + (slide + 1) + ' / 5</span>' +
      '<button class="arrival-expand" type="button" aria-label="' + t.enlarge + ' · ' + alt + '">' + svg('expand') + '</button></div>' +
      '<section class="arrival-content"><div class="arrival-step">' + stepLabel + '</div>' +
      '<h2 id="arrival-walk-title" tabindex="-1" aria-label="' + stepLabel + ' · ' + title + '">' + title + '</h2><p class="arrival-instruction">' + body + '</p>' + detail() + '</section></div>' +
      '<div class="arrival-buttons"><button type="button" class="arrival-back" aria-label="' + t.back + '"' + (slide === 0 ? ' disabled' : '') + '>' + svg('back') + '</button>' +
      '<button type="button" class="arrival-next">' + (slide === last ? t.finish + svg('check') : t.next[slide] + svg('next')) + '</button></div></div>';
    const guide = window.guideData;
    const fallback = slide === 0 && guide.address !== '15 place de la Gare, 73700 Bourg-Saint-Maurice'
      ? (document.documentElement.lang === 'en' ? 'Go to ' : 'Rendez-vous au ') + guide.address + '.'
      : body;
    const localized = document.documentElement.lang === 'en' ? guide.instructionsEn?.[slide] : '';
    modal.querySelector('.arrival-instruction').textContent = localized || guide.instructions[slide] || fallback;
    if (slide === 1) modal.querySelector('output').textContent = guide.gateCode || (document.documentElement.lang === 'en' ? 'Not provided' : 'À renseigner');
    modal.querySelector('.arrival-expand').onclick = openPhoto;
    modal.querySelector('.arrival-photo').onclick = openPhoto;
    modal.querySelector('.arrival-close').onclick = () => modal.close();
    modal.querySelector('.arrival-back').onclick = () => jump(slide - 1);
    modal.querySelector('.arrival-next').onclick = () => {
      if (slide < last) return jump(slide + 1);
      finishedByGuest = true;
      saveProgress(true);
      modal.close();
    };
    modal.querySelectorAll('[data-slide]').forEach(button => { button.onclick = () => jump(Number(button.dataset.slide)); });
    if (slide === 1) {
      const toggle = modal.querySelector('.arrival-code-toggle');
      const output = modal.querySelector('output');
      toggle.onclick = () => {
        output.hidden = !output.hidden;
        toggle.setAttribute('aria-expanded', String(!output.hidden));
        toggle.textContent = output.hidden ? t.reveal : t.hide;
      };
    }
    modal.querySelector('h2').focus({preventScroll: true});
  }

  function openViewer(next, remember = true) {
    readProgress();
    slide = next;
    t = document.documentElement.lang.toLowerCase().startsWith('en') ? copy.en : copy.fr;
    if (!modal) createModal();
    if (!modal.open) {
      opener = document.activeElement;
      savedOverflow = document.body.style.overflow;
      modal.showModal();
      document.body.style.overflow = 'hidden';
    }
    if (remember) saveProgress();
    render();
  }

  readProgress();
  window.getArrivalStatus = () => ({...progress});
  window.openStep = (section = 0) => openViewer(sectionStarts[section] ?? 0);
  window.openGate = () => {
    openViewer(1, false);
    const toggle = modal.querySelector('.arrival-code-toggle');
    toggle.click();
    toggle.focus({preventScroll: true});
    modal.querySelector('.arrival-note').scrollIntoView({block: 'nearest', behavior: 'instant'});
  };
  window.openArrival = () => {
    readProgress();
    openViewer(progress.completed ? 0 : progress.slide);
  };
  window.addEventListener('storage', event => {
    if (event.key === storeKey && !modal?.open) {
      if (event.newValue === null) progress = {started: false, completed: false, slide: 0};
      else readProgress();
      window.dispatchEvent(new CustomEvent('arrivalchange', {detail: {...progress}}));
    }
  });
})();
