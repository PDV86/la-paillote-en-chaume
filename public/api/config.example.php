<?php
// Copier en config.php sur l'hébergement (jamais dans le dépôt) puis remplir.
return [
  'mail_to'        => 'serepi@outlook.fr',                // boîte qui reçoit les demandes de devis
  'mail_from'      => 'info@la-paillote-en-chaume.com',   // expéditeur : une adresse du domaine, sinon Outlook refuse le mail (constat du 21/12/2026)
  'site_url'       => 'https://www.la-paillote-en-chaume.com',
  'stripe_secret'  => '',                                 // sk_live_… (laisser vide : paiement par carte désactivé)
  'rib'            => '',                                 // titulaire, IBAN, BIC : à renseigner à l'ouverture de la boutique
  // Frais de port HT selon le code postal et le nombre de pièces. Retourner null tant que la grille n'est pas arrêtée.
  'frais_port'     => function (string $cp, int $nbPieces): ?float { return null; },
];
