// Assistant du site : réponses guidées, sans IA. Chaque réponse reprend les données du site (catalogue, coordonnées),
// jamais un prix écrit en dur. Les mentions « [À VALIDER] » s'affichent en jaune sur le site de test et bloquent
// la mise en production (npm run check -- --prod), comme partout ailleurs.
// Mots-clés : en minuscules, sans accents. Un mot simple est comparé au début des mots de la question (« livr » trouve
// « livraison ») ; une expression de plusieurs mots est cherchée telle quelle. Suffixe « ! » = mot décisif (compte double).

import { SITE } from './site';
import { byId, MODELS, TILES_PER_M2, TVA, ttc, eur } from './catalogue';
import { rich } from '../lib/text';
import { u } from '../lib/url';

export type BotLink = { label: string; href: string };
export type BotIntent = { id: string; chip: string; keys: string[]; html: string; links: BotLink[]; next: string[] };

const t = byId('tuile'); const c = byId('cone'); const a = byId('angle'); const f = byId('faitiere'); const pd = byId('pied');
const both = (ht: number) => `${eur(ttc(ht))} TTC (${eur(ht)} HT)`;
const tier = t.tier!;
// Prix de la paillote Bora complète : le même que sur les pages paillotes (où il est écrit en clair). À changer aux deux endroits.
const BORA_HT = 565;
const tel = `<a href="tel:${SITE.telIntl}">${SITE.tel}</a>`;
const model = (id: string) => MODELS.find((m) => m.id === id)!;
const kit = (id: string) => { const m = model(id); return `${m.tiles} tuiles standard et ${m.cones} cône de faîtage`; };
const link = (label: string, path: string): BotLink => ({ label, href: u(path) });
const p = (...parts: string[]) => parts.map((s) => `<p>${rich(s)}</p>`).join('');

const INTENTS: BotIntent[] = [
  {
    id: 'commande', chip: 'Suivre ma commande',
    keys: ['ma commande', 'la commande', 'de commande', 'suivi!', 'suivre', 'facture!', 'confirmation', 'reference', 'expedie', 'colis', 'ou en est', 'recu mon', 'bien recu'],
    html: p(
      'Après votre commande, vous recevez un e-mail avec votre référence. Les commandes sont expédiées sous 8 jours, sur palette filmée ; pour un règlement par virement, l’expédition suit la réception du virement.',
      'Nous vous prévenons par e-mail du départ de votre commande, et la facture vous est envoyée à l’expédition.',
      `Une question sur une commande en cours, un virement ou une facture ? Appelez le ${tel} ou écrivez-nous avec votre référence de commande.`,
    ),
    links: [link('Nous écrire', '/contact/')], next: ['livraison', 'paiement'],
  },
  {
    id: 'etranger', chip: 'Livraison hors de France',
    keys: ['belgique!', 'suisse!', 'luxembourg!', 'espagne!', 'italie!', 'allemagne!', 'etranger!', 'international', 'europe', 'pays', 'hors de france', 'dom', 'outre'],
    html: p(
      'La commande en ligne est livrée en France, Corse comprise. Nous livrons aussi dans les autres pays, sur devis : indiquez le pays et le code postal dans une demande, nous vous répondons avec le prix du transport et le délai. [À VALIDER : pays livrés]',
    ),
    links: [link('Demander un devis', '/devis/'), link('Livraison', '/livraison/')], next: ['livraison', 'prix'],
  },
  {
    id: 'livraison', chip: 'Livraison et délais',
    keys: ['livr!', 'port', 'frais', 'transport', 'delai!', 'expedition', 'quand', 'recevoir', 'palette', 'corse', 'combien de temps', 'sous combien'],
    html: p(
      'Les tuiles, cônes de faîtage et tuiles d’angle sont expédiés sous 8 jours, sur palette filmée, partout en France, Corse comprise. Le délai de transport s’ajoute selon la destination. [À VALIDER : délai de transport et transporteur]',
      'Les frais de port dépendent de la zone de livraison et du nombre de tuiles. [À VALIDER : grille de frais de port par zone]',
      'La paillote Bora complète est livrée sous une semaine environ, avec un délai confirmé sur le devis.',
    ),
    links: [link('Livraison et retours', '/livraison/'), link('Demander un devis', '/devis/')], next: ['etranger', 'paiement'],
  },
  {
    id: 'structure', chip: 'Structure seule',
    keys: ['structure seule', 'sans chaume', 'sans le chaume', 'sans mat', 'sans le mat', 'armature!', 'que la structure', 'uniquement la structure'],
    html: p(
      'Oui, la structure de la paillote Bora se vend seule, sans le chaume ni le mât. Son prix est établi sur demande : décrivez votre besoin dans une demande de devis. [À VALIDER : prix de la structure seule, autour de 300 € HT]',
    ),
    links: [link('Demander un devis', '/devis/'), link('La paillote Bora', '/paillotes-en-chaume/bora/')], next: ['paillote'],
  },
  {
    id: 'pied', chip: 'Pied en acier',
    keys: ['pied!', 'socle!', 'platine', 'sans creuser', 'pas creuser', 'un trou', 'dalle', 'terrasse beton', 'beton', 'sceller', 'fondation'],
    html: p(
      `SEREPI vend un pied en acier pour la paillote Bora : ${both(pd.unitHT!)}. Sa platine de 40 × 40 cm se fixe sur une dalle ou une terrasse, et le mât de 100 mm s’emboîte dans le fourreau : pas de trou à creuser.`,
      'Sans pied, le mât se scelle au béton dans un trou de fondation. Pour une Moorea (mât de 120 mm), le pied se commande sur demande.',
    ),
    links: [link('Le pied de paillote', '/tuiles-de-chaume/pied-de-paillote/'), link('La paillote Bora', '/paillotes-en-chaume/bora/')], next: ['paillote', 'fixation'],
  },
  {
    id: 'modeles', chip: 'Anciens modèles',
    keys: ['acapulco!', 'santa cruz', 'ipanema!', 'laurencia!', 'noumea!', 'tonga!', 'bahia!', 'nocibe!', 'miami!', 'ancien', 'modele', 'plus fabrique', 'encore'],
    html: p(
      'Acapulco, bar Santa Cruz, pergolas Bahia, Laurencia, Ipanema et Nocibe, kiosques Noumea et Tonga : ces modèles ne sont plus fabriqués, mais leur chaume se renouvelle. La structure reste en place, seules les tuiles se changent.',
      'La page des anciens modèles donne les dimensions, la notice et les pièces de chacun. Un doute sur votre modèle ? Envoyez-nous une photo, nous l’identifions.',
    ),
    links: [link('Anciens modèles', '/paillotes-en-chaume/anciens-modeles/'), link('Faire identifier ma paillote', '/devis/?projet=identifier')], next: ['quantite', 'paillote'],
  },
  {
    id: 'fixation', chip: 'Pose et fixation',
    keys: ['fixer', 'fixation!', 'crochet!', 'pose', 'poser', 'monter', 'montage', 'clips', 'clipser', 'attache', 'agrafe', 'clou', 'notice!', 'installer', 'installation', 'accrocher', 'fournis'],
    html: p(
      'Oui, les crochets sont fournis : chaque tuile porte en partie haute 6 crochets en nylon, qui se clipsent sur les cercles de la structure. Sur une charpente en bois, les tuiles peuvent aussi être clouées ou agrafées.',
      'Pour votre propre structure : prévoyez une tige de 8 mm de diamètre pour accrocher les tuiles, et 30 cm entre deux rangées.',
      'Les rangées se posent du bas vers le haut et se recouvrent ; un cône de faîtage coiffe le sommet. Pente conseillée : 30° à 40°. Aucune compétence particulière n’est nécessaire.',
    ),
    links: [link('Guide de pose', '/conseils/poser-des-tuiles-de-chaume/'), link('Notices de montage', '/notices-de-montage/')], next: ['quantite', 'structure-perso'],
  },
  {
    id: 'quantite', chip: 'Combien de tuiles ?',
    keys: ['combien de tuiles', 'quantite!', 'nombre', 'surface', 'm2', 'calcul', 'calculer', 'combien il faut', 'combien faut', 'combien de cartons', 'diametre'],
    html: p(
      `Par modèle : Bora (Ø 2 m), ${kit('bora')} ; Moorea (Ø 2,80 m), ${kit('moorea')} ; Acapulco (Ø 3,80 m), ${kit('acapulco')}.`,
      `Pour un autre toit, comptez environ ${TILES_PER_M2} tuiles par m² de toiture, mesurée dans la pente et non au sol.`,
      'Écrivez-moi une surface, par exemple « 10 m2 », ou le nom de votre modèle : je fais le compte et le prix.',
    ),
    links: [link('Calculateur de tuiles', '/calculateur-tuiles-de-chaume/'), link('Faire identifier ma paillote', '/devis/?projet=identifier')], next: ['prix', 'modeles'],
  },
  {
    id: 'prix', chip: 'Prix des tuiles',
    keys: ['prix!', 'tarif!', 'cout', 'coute', 'cher', 'euro', 'degressif', 'remise', 'reduction', 'promo'],
    html: p(
      `La tuile de chaume standard (${t.spec.split(' · ')[0]}) coûte ${both(t.unitHT!)} l’unité, puis ${both(tier.unitHT)} à partir de ${tier.min} tuiles, pour toutes les tuiles de la commande.`,
      `Cône de faîtage Ø 85 cm : ${both(c.unitHT!)}. Tuile d’angle : ${both(a.unitHT!)}. Faîtière en V : ${both(f.unitHT!)}.`,
      'Les frais de port s’ajoutent, selon la destination. [À VALIDER : grille de frais de port]',
    ),
    links: [link('Voir les tuiles', '/tuiles-de-chaume/'), link('Calculateur de tuiles', '/calculateur-tuiles-de-chaume/')], next: ['quantite', 'livraison'],
  },
  {
    id: 'structure-perso', chip: 'Couvrir ma structure',
    keys: ['pergola!', 'abri', 'tonnelle!', 'gazebo!', 'kiosque', 'ma structure', 'ma propre', 'construire', 'construit', 'fabrique moi', 'pente', 'cabane', 'chalet', 'bar'],
    html: p(
      'Oui, nous fournissons les tuiles de chaume pour couvrir votre propre structure, pergola comprise, si la charpente offre une pente suffisante : idéalement 30° à 40°. Un toit plat ne convient pas.',
      'Sur un toit rectangulaire ou à pans, les arêtes et le faîtage font varier le compte : envoyez-nous une photo et les dimensions, nous vous répondons avec la liste des pièces et le prix.',
    ),
    links: [link('Chaume pour pergola', '/chaume-pour-pergola/'), link('Envoyer une photo', '/devis/?projet=identifier')], next: ['fixation', 'quantite'],
  },
  {
    id: 'autre-marque', chip: 'Paillote d’une autre marque',
    keys: ['autre marque', 'compatible!', 'compatibilite', 'adapt', 'concurrent', 'autre fabricant', 'pas de chez vous', 'identifier', 'reconnaitre', 'photo'],
    html: p(
      'Oui. Nos tuiles conviennent à presque tous les modèles de paillotes, y compris la plupart de ceux vendus par d’autres marques : elles se posent sur la structure existante, par crochets en nylon, clous ou agrafes.',
      'En cas de doute, envoyez-nous une photo de votre paillote : nous vous indiquons les pièces et la quantité.',
    ),
    links: [link('Faire identifier ma paillote', '/devis/?projet=identifier'), link('Renouveler son chaume', '/renouvellement-chaume/')], next: ['quantite', 'fixation'],
  },
  {
    id: 'renouveler', chip: 'Renouveler mon chaume',
    keys: ['renouvel', 'remplacer', 'remplacement', 'changer', 'refaire', 'abime', 'use', 'vieux', 'vieilli', 'toiture', 'toit', 'recouvrir', 'recouvrement'],
    html: p(
      'La structure d’une paillote dure : seule la couverture se change. On retire les anciennes tuiles et le cône, puis on pose les neuves, rangée par rangée.',
      `Pour une Bora : ${kit('bora')}, soit ${both(model('bora').tiles! * t.unitHT! + c.unitHT!)}, hors frais de port. Pour un autre modèle, donnez-moi son nom ou la surface du toit.`,
    ),
    links: [link('Renouveler son chaume', '/renouvellement-chaume/'), link('Calculateur de tuiles', '/calculateur-tuiles-de-chaume/')], next: ['quantite', 'autre-marque'],
  },
  {
    id: 'paillote', chip: 'Acheter une paillote',
    keys: ['paillote', 'bora!', 'moorea!', 'parasol', 'acheter', 'complete', 'neuve', 'sur mesure', 'carre'],
    html: p(
      `La Bora (Ø 2 m) est le modèle fabriqué aujourd’hui : ${both(BORA_HT)}, hors livraison. Elle se commande sur demande : nous vous confirmons le prix du transport, pour une livraison sous une semaine environ.`,
      'La Moorea (Ø 2,80 m) n’est pas disponible en paillote complète pour le moment ; ses tuiles de rechange sont en vente. Nous ne fabriquons pas de paillotes sur mesure.',
    ),
    links: [link('La paillote Bora', '/paillotes-en-chaume/bora/'), link('Commander ou demander un devis', '/devis/')], next: ['modeles', 'structure'],
  },
  {
    id: 'commander', chip: 'Comment commander ?',
    keys: ['commander!', 'passer commande', 'passer une commande', 'acheter des tuiles', 'en ligne', 'panier'],
    html: p(
      'Les tuiles de chaume, cônes de faîtage, tuiles d’angle et faîtières se commandent en ligne, à l’unité : ajoutez-les au panier, indiquez l’adresse de livraison puis réglez par carte ou par virement.',
      `La paillote Bora complète (${both(BORA_HT)}, hors livraison) se commande sur demande : envoyez une demande ou appelez-nous, nous vous confirmons le prix du transport et le délai.`,
    ),
    links: [link('Voir les tuiles', '/tuiles-de-chaume/'), link('Demander un devis', '/devis/')], next: ['prix', 'paiement'],
  },
  {
    id: 'paiement', chip: 'Paiement',
    keys: ['payer', 'paiement!', 'carte', 'virement!', 'rib', 'iban', 'cb', 'reglement', 'regler', 'plusieurs fois'],
    html: p(
      'Vous pouvez régler par carte bancaire sur une page sécurisée, ou par virement. [À VALIDER : prestataire de paiement]',
      'Pour un virement, les coordonnées bancaires vous sont envoyées par e-mail avec la référence de la commande ; celle-ci est expédiée sous 8 jours après réception du virement.',
    ),
    links: [link('Voir les tuiles', '/tuiles-de-chaume/')], next: ['commande', 'livraison'],
  },
  {
    id: 'pro', chip: 'Professionnels',
    keys: ['professionnel!', 'pro', 'camping!', 'ht', 'hors taxe', 'siret', 'entreprise', 'collectivite', 'mairie', 'hotel', 'plage', 'volume', 'societe'],
    html: p(
      'Le sélecteur « Pro », en haut de page, affiche tous les prix hors taxes. La commande professionnelle demande la raison sociale et le SIRET, et la facture fait apparaître la TVA.',
      'Les tuiles de remplacement se commandent en ligne quelle que soit la quantité. Pour équiper un site (camping, plage, parc), nous établissons un devis selon le volume.',
    ),
    links: [link('Espace professionnels', '/professionnels/'), link('Devis professionnel', '/devis/?profil=pro')], next: ['prix', 'livraison'],
  },
  {
    id: 'duree', chip: 'Durée de vie et entretien',
    keys: ['duree!', 'vie', 'entretien!', 'dure', 'hiver', 'pluie', 'etanche', 'tenir', 'tient', 'demonter', 'moisi', 'vent'],
    html: p(
      'Le chaume dure de 8 à 12 ans selon le climat : davantage dans les régions ensoleillées ou les endroits abrités, plutôt 6 à 12 ans en climat tempéré et humide.',
      'Il ne demande pas d’entretien. Pour le faire durer, vous pouvez démonter les tuiles en hiver et les remettre au printemps.',
    ),
    links: [link('Durée de vie et entretien', '/conseils/duree-de-vie-entretien-chaume/')], next: ['renouveler', 'matiere'],
  },
  {
    id: 'matiere', chip: 'Le chaume',
    keys: ['matiere', 'roseau', 'naturel', 'synthetique', 'afrique', 'dimension', 'taille', 'epaisseur', 'compose', 'quoi est fait', 'mesure'],
    html: p(
      `Du vrai chaume, pas une imitation : des tiges de roseau Thamnochortus d’Afrique du Sud, liées par une capsule en polyuréthane renforcée d’une maille nylon. La tuile standard mesure ${t.spec.replace(' · ép.', ', pour une épaisseur de')}.`,
    ),
    links: [link('Le chaume naturel', '/conseils/chaume-naturel-roseau-afrique-du-sud/'), link('Naturel ou synthétique ?', '/conseils/chaume-naturel-ou-synthetique/')], next: ['duree', 'prix'],
  },
  {
    id: 'retours', chip: 'Retours',
    keys: ['retour!', 'retractation', 'rembours', 'echange', 'renvoyer', 'abime a la livraison', 'casse', 'endommage'],
    html: p(
      'Les particuliers disposent de 14 jours après la réception pour exercer leur droit de rétractation. [À VALIDER : conditions de retour et frais à la charge du client]',
      `À la livraison, vérifiez l’état de la palette en présence du livreur et notez toute réserve sur le bon de livraison. En cas de problème, appelez le ${tel}.`,
    ),
    links: [link('Livraison et retours', '/livraison/'), link('Nous écrire', '/contact/')], next: ['commande'],
  },
  {
    id: 'contact', chip: 'Parler à quelqu’un',
    keys: ['contact!', 'telephone!', 'appeler', 'joindre', 'mail', 'humain', 'conseiller', 'rappel', 'rappeler', 'horaire', 'quelqu', 'personne', 'devis!'],
    html: p(
      `Par téléphone : ${tel}. Vous pouvez aussi envoyer une demande, avec une photo de votre paillote si besoin : nous répondons avec un prix et un délai.`,
    ),
    links: [link('Demande de devis', '/devis/'), link('Contact', '/contact/')], next: ['prix', 'livraison'],
  },
];

/** Données servies à /chatbot.json, chargées à la première ouverture de l'assistant. */
export const CHATBOT = {
  hello: p('Bonjour. Je réponds aux questions courantes sur les tuiles de chaume et les paillotes SEREPI. Choisissez un sujet ou écrivez votre question.'),
  start: ['prix', 'quantite', 'livraison', 'fixation', 'modeles', 'commande'],
  fallback: p(`Je n’ai pas de réponse toute prête à cette question. Le plus simple : appelez le ${tel}, ou envoyez une demande avec une photo de votre paillote.`),
  fallbackLinks: [link('Demande de devis', '/devis/'), link('Questions fréquentes', '/faq/')],
  fallbackNext: ['prix', 'quantite', 'livraison', 'contact'],
  tva: TVA,
  perM2: TILES_PER_M2,
  tile: { unitHT: t.unitHT!, tierMin: tier.min, tierHT: tier.unitHT },
  coneHT: c.unitHT!,
  models: MODELS.map((m) => ({ id: m.id, name: m.name, diam: m.diam, tiles: m.tiles, cones: m.cones })),
  links: { calc: u('/calculateur-tuiles-de-chaume/'), devis: u('/devis/?projet=identifier') },
  intents: INTENTS,
};
