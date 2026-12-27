// Calcul et mise en forme d'une commande, côté serveur. Les prix viennent toujours du catalogue, jamais du navigateur.
import { PRODUCTS, TVA, unitPrice } from '../../src/data/catalogue';
import { fraisDePort } from '../../src/data/livraison';

export class Refus extends Error { constructor(public code: number, msg: string) { super(msg); } }
export const eur = (n: number) => n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
const cts = (ht: number) => Math.round(ht * (1 + TVA) * 100);

export function preparer(input: any) {
  const c = input?.customer && typeof input.customer === 'object' ? input.customer : {};
  const g = (k: string, max = 120) => String(c[k] ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (g('site_web')) throw new Refus(400, 'demande refusée');
  const pro = input?.client === 'pro';
  for (const k of ['prenom', 'nom', 'email', 'telephone', 'adresse', 'cp', 'ville']) if (!g(k)) throw new Refus(422, 'un champ obligatoire est vide');
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(g('email'))) throw new Refus(422, 'adresse e-mail invalide');
  if (c.cgv !== '1') throw new Refus(422, 'conditions générales de vente non acceptées');
  if (pro && (!g('societe') || !/^\d{14}$/.test(g('siret').replace(/\s/g, '')))) throw new Refus(422, 'raison sociale ou SIRET invalide');
  if (!Array.isArray(input?.lines) || !input.lines.length || input.lines.length > 20) throw new Refus(400, 'panier vide');

  const quantites = new Map<string, number>();
  for (const l of input.lines) {
    const p = PRODUCTS.find((x) => x.id === l?.id);
    if (!p || p.unitHT == null || p.soon || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 999) throw new Refus(422, 'ligne de panier invalide');
    quantites.set(p.id, (quantites.get(p.id) ?? 0) + l.qty);
  }
  const lignes = [...quantites].map(([id, qty]) => { const p = PRODUCTS.find((x) => x.id === id)!; const ht = unitPrice(p, qty); return { id, qty, nom: p.cartName, ht, cts: cts(ht) }; });
  const port = fraisDePort(g('cp'), lignes);
  if (!port) throw new Refus(422, 'livraison sur devis pour cette destination ou cette quantité');
  const portCts = cts(port.ht);
  const totalCts = lignes.reduce((s, l) => s + l.cts * l.qty, 0) + portCts;
  // Le client a vu un total : s'il a changé entre-temps (prix mis à jour), on le lui signale au lieu de facturer un autre montant.
  if (Number.isFinite(input.totalVu) && Math.round(input.totalVu * 100) !== totalCts) throw new Refus(409, 'les prix ont été mis à jour, rechargez la page');
  const totalHT = lignes.reduce((s, l) => s + l.ht * l.qty, 0) + port.ht;

  const recap = [
    ...lignes.map((l) => `- ${l.qty} x ${l.nom} : ${eur((l.cts * l.qty) / 100)} TTC (${eur(l.ht)} HT l'unité)`),
    `- Livraison (${port.palettes} palette${port.palettes > 1 ? 's' : ''}, ${g('cp')}) : ${eur(portCts / 100)} TTC`,
    '',
    `Total HT : ${eur(totalHT)}`,
    `TVA 20 % : ${eur(totalCts / 100 - totalHT)}`,
    `Total TTC : ${eur(totalCts / 100)}`,
    '',
    `Client : ${pro ? 'professionnel' : 'particulier'}`,
    ...(pro ? [`Société : ${g('societe')} - SIRET ${g('siret')}${g('tva') ? ` - TVA ${g('tva')}` : ''}${g('reference') ? ` - Réf. ${g('reference')}` : ''}`] : []),
    `${g('prenom')} ${g('nom')} - ${g('email')} - ${g('telephone')}`,
    `Livraison : ${g('adresse')}, ${g('cp')} ${g('ville')}`,
    ...(g('precisions') ? [`Précisions : ${g('precisions', 450)}`] : []),
  ].join('\n');
  const num = `C${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  return { num, pro, email: g('email'), paiement: c.paiement === 'virement' ? 'virement' as const : 'carte' as const, lignes, portCts, palettes: port.palettes, totalCts, recap };
}

/** Informations légales jointes à chaque confirmation (support durable). */
export const infosLegales = (site: string) => `Droit de rétractation (particuliers) : 14 jours après la réception, sans motif. Pour l'exercer en ligne : ${site}/retractation/
Les frais de retour sont à votre charge.
Conditions générales de vente : ${site}/cgv/

SEREPI - La paillote en chaume
14 rue de Péronne, 78500 Sartrouville
06 37 10 94 63 - serepi@outlook.fr`;
