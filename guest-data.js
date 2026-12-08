(() => {
  const id = new URLSearchParams(location.search).get('g') || 'bourg';
  window.requestedGuideId = id;
  window.isGuideSnapshot = false;
  window.guideReady = (async () => {
    if (id !== 'bourg') throw new Error('Ce livret est introuvable.');
    const response = await fetch('data/bourg.json', {cache:'no-store'});
    if (!response.ok) throw new Error(response.status === 404 ? 'Ce livret est introuvable.' : 'Le livret est momentanément indisponible.');
    return response.json();
  })().then(data => {
    window.guideData = data;
    window.guideDirections = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(data.address);
    return data;
  }).catch(error => {
    const message = document.querySelector('#guide-loading');
    message.textContent = error.message.startsWith('Ce livret') ? error.message : 'Impossible de charger ce livret. Vérifiez votre connexion, puis réessayez.';
    const retry = document.createElement('button');
    retry.textContent = 'Réessayer';
    retry.onclick = () => location.reload();
    message.append(' ', retry);
    return null;
  });
})();
