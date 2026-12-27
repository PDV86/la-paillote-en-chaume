// Flux produits pour ChatGPT (Business Hub > Produits > adresse du flux). Format : developers.openai.com/commerce/specs/feed
// Généré depuis le catalogue : un changement de prix sur le site se retrouve ici. Prix TTC, transport non inclus (calculé au panier ; Bora sur devis).
// Les pièces « bientôt disponible » ou sans prix n'y figurent pas. Images JPEG obligatoires : public/images/flux/.
import { SITE } from '../data/site';
import { PRODUCTS, ttc } from '../data/catalogue';
import { plain } from '../lib/text';

const eur = (n: number) => `${n.toFixed(2)} EUR`;
const fr = (n: number) => n.toFixed(2).replace('.', ',') + ' €';
const SALE = 'Vente à distance, livraison France entière, Corse comprise ; transport en sus, calculé au panier pour les tuiles et confirmé sur devis pour la paillote.';
const common = {
  brand: 'La paillote en chaume',
  seller_name: 'La Paillote en Chaume',
  condition: 'new',
  target_countries: '["FR"]',
  store_country: 'FR',
  accepts_returns: 'true',
  return_deadline_in_days: '14',
  return_policy: `${SITE.url}/livraison/`,
  is_eligible_search: 'true',
};

const rows: Record<string, string>[] = [
  ...PRODUCTS.filter((p) => p.unitHT != null && !p.soon && p.image).map((p) => ({
    item_id: `serepi-${p.id}`,
    title: `${p.name} - ${p.spec}`,
    description: plain([
      p.intro,
      p.usage,
      p.tier ? `Prix dégressif : ${fr(ttc(p.tier.unitHT))} TTC l’unité à partir de ${p.tier.min}.` : '',
      SALE,
      'Visuel : image de synthèse.',
    ].filter(Boolean).join(' ')),
    url: `${SITE.url}/tuiles-de-chaume/${p.slug}/`,
    image_url: `${SITE.url}/images/flux/${p.image}.jpg`,
    availability: 'in_stock',
    price: eur(ttc(p.unitHT!)),
    ...common,
  })),
  {
    item_id: 'serepi-bora',
    title: 'Paillote Bora - parasol en chaume naturel Ø 2 m, en kit',
    description: `Paillote en chaume naturel de 2 m de diamètre à monter soi-même, aussi appelée parasol en chaume ou parasol en paille. Structure acier, mât en pin Ø 100 mm traité autoclave classe 4, 8 tuiles de chaume standard et 1 cône de faîtage. Le chaume se remplace sans changer la structure. Fournie sur demande. ${SALE}`,
    url: `${SITE.url}/paillotes-en-chaume/bora/`,
    image_url: `${SITE.url}/images/flux/paillote-bora-piscine.jpg`,
    availability: 'unknown', // fournie sur demande : pas de stock annoncé
    price: eur(ttc(570)), // même prix que la page Bora
    ...common,
  },
];

const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;
export const GET = () => {
  const cols = Object.keys(rows[0]);
  return new Response([cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c] ?? '')).join(','))].join('\n') + '\n', {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
};
