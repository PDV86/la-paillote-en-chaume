# la-paillote-en-chaume.com - nouveau site (Astro)

Site de SEREPI - La paillote en chaume : boutique de tuiles de chaume (particuliers TTC / professionnels HT),
paillotes Bora et Moorea, renouvellement du chaume, guides, devis. Site statique Astro + TypeScript,
construit pour le référencement Google (SEO) et les moteurs IA (GEO), sur le modèle de pepitesdevin-site.

**Version de test** : https://pdv86.github.io/la-paillote-en-chaume/ (branche `main`) et https://pdv86.github.io/la-paillote-en-chaume/bis/
(branche `version-bis`), publiées automatiquement (`.github/workflows/pages.yml`). Non indexées, formulaires simulés.
Les mentions en jaune « à valider » / « à compléter » restent à trancher avant la mise en ligne.

**Boutique en ligne (branche `boutique-en-ligne`, 27/12/2026)** : `SHOP = true` dans `src/data/site.ts`. Panier, livraison calculée par
département, commande par carte (Stripe) ou virement, CGV, rétractation en ligne. La paillote Bora reste sur devis (mât de 3 m hors gabarit palette).
- Tarifs de livraison et palettisation : `src/data/livraison.ts` (même calcul dans le navigateur et sur le serveur).
- Taxe gasoil, à mettre à jour chaque mois : `src/data/taxe-gasoil.json`, avec `npm run gasoil -- fixer 16,5 2027-02 "Mail de Geoffrey du ..."`. Le taux donné par Geoffrey fait foi. `npm run gasoil -- calcul <indice CNR>` donne le taux selon la formule de la grille DHL, pour contrôle.
- Serveur : `netlify/functions/` (`/api/commande`, `/api/stripe-webhook`, `/api/retractation`).
- Variables à poser dans Netlify, jamais dans le dépôt : `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (événement `checkout.session.completed`),
  `SMTP_PASS` (boîte info@ du domaine chez OVH ; `SMTP_HOST` et `SMTP_USER` facultatifs), `IBAN`, `BIC`, `MAIL_TO` (facultatif).
- Avant publication : médiateur de la consommation (`SITE.legal.mediator`, bloque `check --prod`), accord du transporteur pour livrer les particuliers,
  test complet en mode test Stripe (paiement, échec, remboursement, mails).

## Commandes
- `npm install` puis `npm run build` → `dist/` prêt à déposer (sitemap, robots, llms.txt, `.htaccess`, renvois des anciennes pages).
- `npm run check` → contrôles SEO sur `dist/` (un seul H1, title et meta, canonical, alt, liens internes, JSON-LD).
- `npm run check -- --prod` → échoue tant qu’il reste des mentions à valider.
- Version de test en local : `PREVIEW=1 BASE_PATH=/la-paillote-en-chaume npm run build`.

## Où est quoi
- `src/data/catalogue.ts` - produits et prix HT (tuile 22,50 € (27 € TTC) / 19 € dès 12, cône 65 €, tuile d’angle 30 € (36 € TTC), pied acier 95 €), modèles, frais de port.
  Source unique : pages, panier, `api/catalogue.json` (prix recalculés par le serveur) et `llms.txt`.
- `src/data/site.ts` - coordonnées (même téléphone que la fiche Google), mentions légales, menus, références clients.
- `src/data/faq.ts`, `src/data/guides.ts`, `src/data/realisations.ts` - FAQ, guides, mur de réalisations.
- `src/lib/seo.ts` - JSON-LD : Organization/OnlineStore, WebSite, BreadcrumbList, Product + Offer (prix dégressif,
  expédition, retours 14 jours), FAQPage, HowTo, Article, ItemList.
- `src/scripts/shop.ts` - affichage TTC/HT, panier, calculateur, visionneuse, formulaires.
- `public/_redirects` - anciennes pages `.htm` → nouvelles adresses (301). `scripts/build-htaccess.mjs` en tire `.htaccess`.
- `public/api/` - `devis.php` (demande par e-mail avec photos) ; réglages dans `config.php` (non versionné, modèle `config.example.php`).
  `mail_from` doit être une adresse du domaine : Outlook refuse les mails signés par le serveur d'hébergement (constat du 21/12/2026).
- `public/images/` - photos SEREPI en WebP (480 à 2000 px).

## Mise en ligne (à faire le moment venu)
1. Plus aucune mention à valider (siège : Sartrouville, décidé le 21/12/2026). Reste à trancher le prix de la tuile.
2. `npm run build` sans `PREVIEW` ni `BASE_PATH`, puis `npm run check -- --prod`.
3. Déposer `dist/` chez l’hébergeur (Apache/PHP, ex. Hostinger comme Pépites de Vin) ; créer `api/config.php`.
4. Copier le dossier `pics/` de l’ancien site (notices PDF) à la racine : leurs adresses ne changent pas.
5. Search Console : soumettre `sitemap.xml`, vérifier les redirections des anciennes pages `.htm`.
6. Remplir le formulaire de devis avec une demande marquée TEST et vérifier qu'elle arrive dans la boîte de réception de serepi@outlook.fr.
