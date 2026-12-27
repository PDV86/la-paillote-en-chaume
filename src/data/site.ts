// Coordonnées et réglages généraux. Toute valeur entre crochets « à valider » / « à compléter »
// s'affiche en jaune sur le site de test et bloque la mise en production (npm run check -- --prod).

/** Boutique en ligne (panier, commande, paiement). false : les prix restent affichés et la commande passe par une demande de devis.
 *  Pages : panier, commande, commande-confirmee, cgv, retractation. Serveur : netlify/functions/. Livraison : src/data/livraison.ts. */
export const SHOP = true;

export const SITE = {
  url: 'https://www.la-paillote-en-chaume.com',
  name: 'La paillote en chaume',
  company: 'SEREPI',
  brand: 'SEREPI - La paillote en chaume',
  tagline: 'Paillotes et tuiles de chaume naturel',
  since: 'depuis 2008',
  // Même numéro que la fiche Google Business Profile « La Paillote en Chaume » (cohérence NAP).
  tel: '06 37 10 94 63',
  telIntl: '+33637109463',
  email: 'info@la-paillote-en-chaume.com',
  // Entreprise sans adresse affichée (livraison uniquement), comme sur la fiche Google.
  area: 'Livraison France entière, Corse comprise',
  ogImage: '/images/og-la-paillote-en-chaume.jpg',
  logo: '/images/logo-serepi.png',
  googleProfile: '', // lien de la fiche Google, à renseigner quand elle sera vérifiée
  // Mesure d'audience Umami (sans cookie). Compte Umami : serepi@outlook.fr (données dans l'UE). Id vide = aucun script chargé.
  umami: { id: '3db6657c-dc25-46fc-b5a3-d738d0bd3982', src: 'https://cloud.umami.is/script.js' },
  // Copie anonyme des mêmes mesures vers notre base Cloudflare, lue par Claude. Vide = rien n'est copié.
  collecte: 'https://mesure-audience.wandering-poetry-b31f.workers.dev/collecte',
  tva: 0.2,
  shipDelay: 'expédiées sous 8 jours',
  legal: {
    form: 'société à responsabilité limitée au capital de 7 622,45 €',
    siren: '330 726 795',
    rcs: 'Versailles',
    tvaNumber: 'FR86 330726795',
    address: '14 rue de Péronne, 78500 Sartrouville',
    director: 'Bruno de Changy, gérant',
    // Obligatoire pour vendre aux particuliers : adhésion de SEREPI à un médiateur (Pépites de Vin est chez CM2C, l'adhésion n'est pas partagée).
    mediator: '[À COMPLÉTER : nom, adresse et site du médiateur de la consommation]',
    host: 'Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis',
  },
} as const;

export const NAV = [
  { label: 'Tuiles de chaume', path: '/tuiles-de-chaume/' },
  { label: 'Renouveler son chaume', path: '/renouvellement-chaume/' },
  { label: 'Paillotes et parasols', path: '/paillotes-en-chaume/' },
  { label: 'Professionnels', path: '/professionnels/' },
  { label: 'Réalisations', path: '/realisations/' },
  { label: 'Conseils', path: '/conseils/' },
] as const;

export const FOOTER_LINKS = [
  { label: 'Tuiles de chaume', path: '/tuiles-de-chaume/' },
  { label: 'Calculateur de tuiles', path: '/calculateur-tuiles-de-chaume/' },
  { label: 'Renouveler son chaume', path: '/renouvellement-chaume/' },
  { label: 'Parasol en chaume', path: '/parasol-en-chaume/' },
  { label: 'Paillote Bora', path: '/paillotes-en-chaume/bora/' },
  { label: 'Paillote Moorea', path: '/paillotes-en-chaume/moorea/' },
  { label: 'Anciens modèles', path: '/paillotes-en-chaume/anciens-modeles/' },
  { label: 'Chaume pour pergola', path: '/chaume-pour-pergola/' },
  { label: 'Professionnels', path: '/professionnels/' },
  { label: 'Réalisations', path: '/realisations/' },
  { label: 'Conseils et guides', path: '/conseils/' },
  { label: 'Notices de montage', path: '/notices-de-montage/' },
  { label: 'Livraison', path: '/livraison/' },
  { label: 'Questions fréquentes', path: '/faq/' },
  { label: 'À propos de SEREPI', path: '/a-propos/' },
  { label: 'Contact', path: '/contact/' },
] as const;

/** Références clients. */
export const REFS = ['Bois Masson', 'Lou Pignada', 'Cigoland', 'New Beach', 'Les Pierres Couchées', 'Alsafun', 'Garbiso'];
