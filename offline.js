(() => {
  const messages = {
    fr: {
      ready: 'Enregistrer hors ligne',
      saving: 'Enregistrement en cours…',
      saved: 'Disponible hors ligne',
      refresh: 'Actualiser la copie sur cet appareil',
      complete: 'Le livret est disponible hors ligne sur cet appareil. Rouvrez ce même lien pour le consulter.',
      standalone: 'Fichier disponible hors ligne',
      unavailable: 'Hors ligne indisponible sur ce navigateur',
      unsupported: 'Pour enregistrer ce livret, ouvrez son lien HTTPS dans Safari, Chrome, Edge ou Firefox.',
      failed: 'Échec de l’enregistrement · Réessayer',
      older: 'Copie précédente disponible · Réessayer',
      detail: 'Vérifiez votre connexion et l’espace disponible sur cet appareil.'
    },
    en: {
      ready: 'Save for offline use',
      saving: 'Saving guide…',
      saved: 'Available offline',
      refresh: 'Update the copy on this device',
      complete: 'The guide is available offline on this device. Reopen this same link to read it.',
      standalone: 'File available offline',
      unavailable: 'Offline saving unavailable here',
      unsupported: 'To save this guide, open its HTTPS link in Safari, Chrome, Edge or Firefox.',
      failed: 'Couldn’t save guide · Try again',
      older: 'Previous copy available · Try again',
      detail: 'Check your connection and free storage on this device.'
    }
  };
  const workerURL = /^https?:$/.test(location.protocol) && !window.isGuideSnapshot
    ? new URL('sw.js', document.currentScript?.src || location.href).href : null;
  let language = 'fr';
  let phase = 'ready';
  let priorCopy = false;
  let checking = false;
  let checked = false;

  function display() {
    const button = document.getElementById('offline-guide');
    if (!button) return;
    const t = messages[language];
    const label = button.querySelector('span') || button;
    label.textContent = t[phase];
    button.disabled = phase === 'saving' || phase === 'standalone';
    button.title = phase === 'saved' ? t.complete + ' ' + t.refresh : phase === 'unavailable' ? t.unsupported :
      ['failed', 'older'].includes(phase) ? t.detail : '';
    button.setAttribute('aria-live', 'polite');
    button.setAttribute('aria-busy', String(phase === 'saving'));
    if (phase === 'saved') button.setAttribute('aria-label', t.saved + '. ' + t.refresh);
    else button.removeAttribute('aria-label');
  }

  function send(worker, type) {
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      const timeout = setTimeout(() => {
        channel.port1.close();
        reject(new Error('Offline save timed out'));
      }, 120000);
      channel.port1.onmessage = ({ data }) => {
        clearTimeout(timeout);
        channel.port1.close();
        if (data?.ok) resolve(data);
        else reject(new Error('Offline operation failed'));
      };
      worker.postMessage({ type }, [channel.port2]);
    });
  }

  async function checkCopy() {
    checking = true;
    try {
      const registration = await navigator.serviceWorker.getRegistration(location.href);
      if (registration?.active?.scriptURL === workerURL) {
        const status = await send(registration.active, 'guide-status');
        if (phase === 'ready') {
          priorCopy = status.saved;
          if (priorCopy) phase = 'saved';
          display();
        }
      }
    } catch { /* The save button can still attempt a fresh registration. */ }
    finally { checked = true; checking = false; }
  }

  window.setupOffline = (lang = document.documentElement.lang) => {
    language = lang === 'en' ? 'en' : 'fr';
    if (location.protocol === 'file:' || window.isGuideSnapshot) phase = 'standalone';
    else if (!window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) phase = 'unavailable';
    const button = document.getElementById('offline-guide');
    if (button) button.onclick = () => window.saveGuideOffline();
    display();
    if (!checked && !checking && phase === 'ready') checkCopy();
  };

  window.saveGuideOffline = async () => {
    if (phase === 'unavailable') {
      window.alert(messages[language].unsupported);
      return false;
    }
    if (phase === 'standalone') return true;
    if (phase === 'saving') return false;
    phase = 'saving';
    display();
    try {
      await navigator.serviceWorker.register(workerURL, { updateViaCache: 'none' });
      const registration = await navigator.serviceWorker.ready;
      if (registration.active.scriptURL !== workerURL) throw new Error('Different scope');
      await send(registration.active, 'save-guide');
      priorCopy = true;
      phase = 'saved';
      return true;
    } catch {
      phase = priorCopy ? 'older' : 'failed';
      return false;
    } finally { display(); }
  };
})();
