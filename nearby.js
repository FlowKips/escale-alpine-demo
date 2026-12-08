(() => {
  const routes = [
    {icon: 'basket', minutes: 4},
    {icon: 'cup', minutes: 6},
    {icon: 'cable', minutes: 8}
  ];
  const text = {
    fr: {
      title: 'À proximité', note: 'Dans ces exemples, les commerces, les trajets et les durées sont fictifs.',
      walking: 'min à pied', route: 'Trajet d’exemple',
      items: [
        ['Courses du soir', 'Épicerie de la Traverse', 'Partir de la résidence, place de la Gare.', 'Suivre le passage couvert jusqu’à la petite place.', 'L’épicerie, sous l’auvent à droite, sert des plats à emporter jusqu’à 22 h 30.'],
        ['Petit-déjeuner', 'Café des Mélèzes', 'Partir de la résidence, place de la Gare.', 'Traverser la place, puis prendre la première rue piétonne.', 'Le café, face à la fontaine, sert le petit-déjeuner dès 7 h 30.'],
        ['Rejoindre le funiculaire', 'Gare de départ', 'Partir de la résidence, place de la Gare.', 'Rejoindre la gare et suivre la liaison piétonne.', 'Terminer le trajet à l’entrée du funiculaire.']
      ]
    },
    en: {
      title: 'Nearby', note: 'Demo examples with fictional shops, walking routes and times.',
      walking: 'min walk', route: 'Sample walk',
      items: [
        ['Evening groceries', 'Épicerie de la Traverse', 'Start at the residence on place de la Gare.', 'Follow the covered passage to the small square.', 'The grocery shop on the right, under the awning, serves takeaway meals until 10:30 pm.'],
        ['Breakfast', 'Café des Mélèzes', 'Start at the residence on place de la Gare.', 'Cross the square and take the first pedestrian street.', 'The café opposite the fountain serves breakfast from 7:30 am.'],
        ['Walk to the funicular', 'Departure station', 'Start at the residence on place de la Gare.', 'Head to the railway station and follow the pedestrian connection.', 'Finish at the entrance to the funicular.']
      ]
    }
  };
  const path = {
    basket: '<path d="M3 9h18l-2 11H5L3 9Zm4 0 4-6m6 6-4-6M9 12v5m6-5v5"/>',
    cup: '<path d="M3 8h13v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8Zm13 1h2a3 3 0 0 1 0 6h-2M3 21h15M6 3v2m4-3v3"/>',
    cable: '<path d="m2 9 20-6M12 6v3m-6 2 11-2 3 7-14 3-2-5 2-3Zm1 1 1 3 9-2-1-2m-5 1 .6 2M4 22l18-5"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>'
  };
  const icon = id => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">' + path[id] + '</svg>';
  window.renderNearby = (language = document.documentElement.lang) => {
    const host = document.getElementById('nearby');
    if (!host) return;
    const t = language.toLowerCase().startsWith('en') ? text.en : text.fr;
    const previous = host.querySelector('details[open]')?.dataset.route;
    host.setAttribute('aria-labelledby', 'nearby-heading');
    const cards = routes.map(({icon: symbol, minutes}, i) => {
      const [title, place, ...steps] = t.items[i];
      if(window.guideData?.address !== '15 place de la Gare, 73700 Bourg-Saint-Maurice'){
        steps[0] = language==='en'?'Start at the residence.':'Partir de la résidence.';
      }
      return '<details class="nearby-card" name="nearby-walks" data-route="' + i + '"' + (previous === String(i) ? ' open' : '') + '>' +
        '<summary><span class="nearby-symbol">' + icon(symbol) + '</span><span class="nearby-item"><strong>' + title + '</strong><span>' + minutes + ' ' + t.walking + '</span></span>' + icon('chevron') + '</summary>' +
        '<div class="nearby-route"><h3>' + place + '</h3><span>' + t.route + '</span><ol>' + steps.map(step => '<li>' + step + '</li>').join('') + '</ol></div></details>';
    }).join('');
    host.innerHTML = '<div class="nearby-header"><h2 id="nearby-heading">' + t.title + '</h2><p>' + t.note + '</p></div><div class="nearby-grid">' + cards + '</div>';
  };
})();
