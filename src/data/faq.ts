// Questions fréquentes. Chaque réponse commence par la réponse directe (lisible telle quelle
// par Google et par les assistants IA), puis précise. Sources : site actuel, notices SEREPI, décisions de Thomas.

export type QA = readonly [string, string];

export const FAQ_COMMANDE: QA[] = [
  ['Puis-je commander une paillote complète en ligne ?', 'Pas pour le moment. La paillote Bora se commande sur demande : envoyez une demande de devis, nous établissons un prix et un délai. La Moorea sera de nouveau proposée prochainement. Les tuiles de chaume, cônes de faîtage, tuiles d’angle et faîtières se commandent en ligne et sont expédiés sous 8 jours.'],
  ['Le prix de la tuile est-il plus bas à partir de 12 tuiles ?', 'Oui. La tuile de chaume standard est à 21 € HT (25,20 € TTC) l’unité en dessous de 12 tuiles, puis à 19,50 € HT à partir de 12 tuiles, pour toutes les tuiles de la commande.'],
  ['Les professionnels voient-ils les prix hors taxes ?', 'Oui. Le sélecteur « Pro » en haut de page affiche tous les prix hors taxes. La commande professionnelle demande la raison sociale et le numéro SIRET, et la facture fait apparaître la TVA. Pour équiper un site, nous établissons un devis dédié, sans minimum de quantité.'],
  ['Comment puis-je payer ?', 'Par carte bancaire, sur une page sécurisée, ou par virement : les coordonnées bancaires vous sont données à la commande, expédiée après réception du virement.'],
  ['Livrez-vous partout en France ?', 'Oui, France entière, Corse comprise. Les commandes sont expédiées sous 8 jours, sur palette filmée ; le délai de transport dépend ensuite de la destination, et le panier calcule le prix de la livraison avec votre code postal.'],
];

export const FAQ_CHAUME: QA[] = [
  ['Vendez-vous des tuiles pour une paillote d’une autre marque ?', 'Oui. Nos tuiles sont très adaptables : elles conviennent à presque tous les modèles de paillotes, y compris la plupart de ceux vendus par d’autres marques : elles se posent sur la structure existante, par crochets en nylon, clous ou agrafes. En cas de doute, envoyez-nous une photo de votre paillote : nous vous indiquons les pièces et la quantité.'],
  ['Combien de tuiles faut-il pour une paillote Bora ?', 'Une paillote Bora de 2 m de diamètre demande 8 tuiles de chaume standard et 1 cône de faîtage.'],
  ['Combien de temps dure le chaume ?', 'De 7 à 10 ans selon le climat. Comptez plutôt 10 ans dans les régions ensoleillées ou les endroits abrités, et plutôt 7 ans en climat tempéré et humide. Démonter les tuiles pendant l’hiver prolonge leur durée de vie.'],
  ['Puis-je remplacer seulement le chaume ?', 'Oui. La structure de la paillote dure : seule la couverture se remplace. Tuiles, cônes de faîtage et tuiles d’angle sont vendus à l’unité et expédiés sous 8 jours.'],
  ['Le chaume demande-t-il un entretien ?', 'Non, la couverture en tuiles de roseau ne demande pas d’entretien. Pour la faire durer plus longtemps, vous pouvez démonter les tuiles en hiver et les remettre au printemps.'],
  ['Quelle pente pour un toit en tuiles de chaume ?', 'Une pente comprise entre 30° et 40° par rapport au sol. C’est elle qui garantit le meilleur écoulement de l’eau et donc l’étanchéité de la couverture.'],
  ['Comment se fixent les tuiles de chaume ?', 'Chaque tuile porte en partie haute des crochets en nylon qui s’accrochent à la structure. Les tuiles peuvent aussi être clouées ou agrafées sur une charpente en bois. Les rangées se posent du bas vers le haut et se recouvrent ; un cône de faîtage coiffe le sommet.'],
  ['De quoi est fait le chaume SEREPI ?', 'De roseau d’Afrique du Sud, de la variété Thamnochortus : une tige rigide, solide et pleine. Les tiges sont liées entre elles par une capsule en polyuréthane renforcée d’une maille nylon, ce qui donne des panneaux souples, appelés tuiles, qui épousent la forme du toit.'],
];

export const FAQ_PAILLOTE: QA[] = [
  ['Puis-je monter la paillote moi-même ?', 'Oui. Les paillotes SEREPI sont conçues pour être montées et démontées sans professionnel. Chaque modèle a sa notice de montage.'],
  ['En quoi est faite la structure des paillotes ?', 'La structure est en acier pour la Bora, en aluminium anodisé pour la Moorea, sur un mât central en pin traité autoclave classe 4 de forte section. Le chaume se fixe dessus par crochets en nylon.'],
  ['Réalisez-vous des toitures de chaumières ?', 'Non. SEREPI fournit des paillotes en chaume à monter soi-même et les tuiles de chaume pour renouveler la couverture d’une paillote.'],
  ['Fabriquez-vous des paillotes sur mesure ?', 'Pas pour le moment. Les pergolas, kiosques et bars sur mesure ne sont pas proposés ; nous fournissons en revanche les tuiles de chaume pour couvrir votre propre structure, pergola comprise.'],
];

export const FAQ_ALL: QA[] = [...FAQ_COMMANDE, ...FAQ_CHAUME, ...FAQ_PAILLOTE];
