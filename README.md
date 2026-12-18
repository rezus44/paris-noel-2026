# Paris Noël 2026

Carnet web V1.1.8 (26–31 décembre 2026). GitHub Pages, branche main, racine.  
Application installable et hors ligne après chargement complet. Les liens externes nécessitent Internet. Les notes du logement et la checklist sont conservées sur chaque appareil, sans synchronisation.

Les horaires et budgets sont indicatifs. La sélection complémentaire de restaurants est issue du carnet V1.2 et de vérifications d'annuaires le 18/12/2026. Vérifier les horaires des fêtes. Le site est public : ne pas déposer d'adresse privée, de billets ou de codes.

Pour une prochaine mise à jour, incrémenter CACHE dans sw.js et régénérer FILES si les assets changent.

## Cartographie
Fond interactif OpenStreetMap (© contributeurs OpenStreetMap, https://www.openstreetmap.org/copyright), avec Leaflet 1.6.0 (licence BSD-2, incluse dans assets/leaflet/LICENSE.txt). Tuiles chargées uniquement lors de l’affichage en ligne, sans téléchargement hors ligne. Les images historiques restent incluses dans le cache hors connexion.

Les tracés piétons sont issus du calcul d’itinéraires du 18/12/2026 (Mapbox Directions), avec contrôles des adresses et corrections coordonnées pour plusieurs repères. Les liaisons métro bleues sont schématiques, pas des voies ferroviaires. Les horaires et distances du programme initial restent indicatifs.

Repères corrigés : coordonnées de Trocadéro, Bir-Hakeim, Mairie de Clichy et secteur Luxembourg d’après les données OSM (Mapcarta) ; Bon Marché d’après la localisation de 24 rue de Sèvres ; adresse DÉLIT vérifiée auprès du restaurant ; position du marché indicative au niveau de l’accès Tuileries rue de Rivoli.

## Informations privées du logement

Les champs « Mon logement » sont stockés uniquement dans le `localStorage` de l’appareil (`paris-local-logement-v2`). L’ancienne adresse et les anciens horaires sont repris localement, sans aucun transfert. Aucune adresse saisie n’est incluse dans un lien cartographique, requête réseau ou fichier du dépôt. Les liens GPS pointent exclusivement vers la station Mairie de Clichy. La copie de l’adresse est une action explicite utilisant le presse-papiers de l’appareil (éventuelle synchronisation système). Le bouton d’effacement ne touche qu’aux notes du logement ; elles ne sont pas chiffrées par l’application.
