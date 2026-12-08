# L’Escale Alpine

Démonstrateur public du livret voyageur d’un appartement à Bourg-Saint-Maurice, en français et en anglais. Le parcours d’arrivée reprend les cinq photos du guide. Le Wi-Fi et le code du portail sont fictifs. Le formulaire de signalement simule l’envoi dans le navigateur.

## Ouvrir le livret

Depuis la racine du projet, lancer `python3 -m http.server 3000` et ouvrir `http://localhost:3000`. Sur Vercel, utiliser le préréglage **Other** et servir la racine sans commande de compilation. Le lien du livret est `/?g=bourg`.

## Fonctionnement hors ligne

Ouvrir le livret en HTTPS ou sur localhost, puis sélectionner **Enregistrer hors ligne**. Une fois la copie disponible, le même lien permet de relire les étapes et les photos sur cet appareil.

## Données

Le document `data/bourg.json` contient les données de démonstration. Chaque fichier de ce projet est destiné à être public.
