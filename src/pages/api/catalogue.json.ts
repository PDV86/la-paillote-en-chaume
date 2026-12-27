// Catalogue des prix au format JSON (consultation). La commande relit directement src/data/catalogue.ts côté serveur.
import { PRODUCTS, TVA } from '../../data/catalogue';
export const GET = () =>
  new Response(JSON.stringify({ tva: TVA, products: PRODUCTS.filter((p) => p.unitHT != null && !p.soon).map((p) => ({ id: p.id, name: p.cartName, unitHT: p.unitHT, tier: p.tier ?? null })) }, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
