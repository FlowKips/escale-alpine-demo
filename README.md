# Livret voyageur ManoaHome

Démonstrateur mobile bilingue de Bourg-Saint-Maurice. Le guide est servi à la racine du projet Vercel et via `/guide/bourg` sur ManoaHome. L’ancre `#carte` ouvre la carte directement. Le parcours d’arrivée reprend les cinq photos du guide.

**Ce dépôt et son contenu sont publics.** Le Wi-Fi, le code du portail, l’hôte et plusieurs consignes sont fictifs. L’appel et le signalement sont simulés sur l’appareil. Aucun code d’accès réel ne doit être ajouté aux fichiers publics.

## Lancer le guide

Exécuter `python3 -m http.server 3000` à la racine, puis ouvrir [localhost](http://localhost:3000). Sur Vercel, choisir le préréglage **Other** et servir la racine sans compilation. Le chemin `/bourg` est réécrit vers `/index.html`. Le projet principal ManoaHome redirige en interne les requêtes `/guide/…` vers ce projet. Le lien historique `/?g=bourg` fonctionne aussi.

## Fonctionnement

- La page d’accueil affiche une mini-carte. Un glissement horizontal la fait tourner. Dans l’onglet Carte, glisser pour se déplacer et utiliser deux doigts pour zoomer ou pivoter. À la souris, maintenir Maj en glissant pour tourner. Les commandes à l’écran permettent aussi de zoomer et de basculer en 2D.
- Sur HTTPS ou localhost, sélectionner **Enregistrer hors ligne**, puis rouvrir le même lien sur le même appareil. Le fond de carte, les parcours à pied et les photos sont inclus. Les services externes de navigation et les fiches liées nécessitent une connexion.
- Les dates, la progression d’arrivée et de départ, la langue et les favoris sont conservés dans le navigateur.
- `data/bourg.json` contient les informations du logement, `data/places.json` les lieux bilingues et leurs sources, `data/routes.json` les trajets piétons estimés. Les minutes de marche et itinéraires ne tiennent pas compte des fermetures temporaires.
- Le moteur de `basemap.js` dessine une projection orthographique avec des bâtiments en volume sur un plan horizontal. Sur 2 972 bâtiments, 2 351 hauteurs sont rapprochées spatialement des données IGN, 7 proviennent des hauteurs ou niveaux OpenStreetMap et 614 sont estimées. Cette maquette ne représente pas les pentes du terrain.

## Sources et licences

Le fichier [bourg-map.json](data/bourg-map.json) contient un extrait adapté de [© contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright), sous [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), enrichi de [données IGN BD TOPO®](https://geoservices.ign.fr/bdtopo) sous [Licence Ouverte](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). Les tracés de [routes.json](data/routes.json) ont été calculés avec OSRM via routing.openstreetmap.de sur les données OpenStreetMap. Les deux fichiers adaptés sont diffusés sous ODbL 1.0. Les adresses proviennent aussi de la Base Adresse Nationale, des fiches officielles des Arcs et de l’Annuaire des entreprises.

Le logo et le panorama sont issus de ManoaHome. Les polices DM Sans et Newsreader sont sous licence OFL, jointe dans `assets`. Les crédits de la photographie du thermostat figurent sous l’image.
