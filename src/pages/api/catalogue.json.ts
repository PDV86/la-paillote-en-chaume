// Catalogue des prix au format JSON. À l'ouverture de la boutique, l'API de commande (src/boutique-en-attente/commande.php) s'en sert pour recalculer les prix côté serveur.
import { PRODUCTS, TVA, SHIPPING } from '../../data/catalogue';
export const GET = () =>
  new Response(JSON.stringify({ tva: TVA, shippingReady: SHIPPING.ready, products: PRODUCTS.filter((p) => p.unitHT != null && !p.soon).map((p) => ({ id: p.id, name: p.cartName, unitHT: p.unitHT, tier: p.tier ?? null })) }, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
