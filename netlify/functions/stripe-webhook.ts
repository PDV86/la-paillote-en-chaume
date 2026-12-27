// POST /api/stripe-webhook : appelé par Stripe quand un paiement aboutit. Vérifie la signature, puis prévient SEREPI et le client.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { infosLegales, eur } from '../lib/commande';
import { envoyer, SEREPI } from '../lib/mail';

export function signatureValide(corps: string, entete: string, secret: string, maintenant = Date.now() / 1000) {
  const paires = entete.split(',').map((x) => x.split('=') as [string, string]);
  const t = paires.find(([k]) => k === 't')?.[1];
  if (!t || Math.abs(maintenant - Number(t)) > 300 || !Number.isFinite(Number(t))) return false;
  const attendu = Buffer.from(createHmac('sha256', secret).update(`${t}.${corps}`).digest('hex'));
  return paires.some(([k, v]) => { if (k !== 'v1' || !v) return false; const b = Buffer.from(v); return b.length === attendu.length && timingSafeEqual(b, attendu); });
}

export default async (req: Request) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response('non configuré', { status: 503 });
  const corps = await req.text();
  if (!signatureValide(corps, req.headers.get('stripe-signature') || '', secret)) return new Response('signature invalide', { status: 400 });
  const ev = JSON.parse(corps);
  const s = ev.data?.object;
  if (ev.type !== 'checkout.session.completed' || s?.payment_status !== 'paid' || !s.metadata?.commande) return new Response('ignoré');
  const site = (process.env.URL || 'https://www.la-paillote-en-chaume.com').replace(/\/$/, '');
  const num = s.metadata.commande;
  const recap = Object.keys(s.metadata).filter((k) => k.startsWith('l_')).sort().map((k) => s.metadata[k]).join('\n');
  const mail = s.customer_details?.email || s.customer_email;
  try {
    await envoyer({ to: SEREPI(), subject: `Commande ${num} - PAYÉE par carte`, text: `Commande ${num} payée : ${eur(s.amount_total / 100)}. À expédier sous 8 jours.\n\n${recap}`, replyTo: mail });
    await envoyer({ to: mail, subject: `Votre commande SEREPI ${num}`, replyTo: SEREPI(), text: `Bonjour,\n\nMerci pour votre commande ${num}. Votre paiement de ${eur(s.amount_total / 100)} est bien reçu, elle est expédiée sous 8 jours.\n\n${recap}\n\n${infosLegales(site)}` });
  } catch (e) { console.error('webhook mail', num, e); return new Response('mail non envoyé', { status: 500 }); } // Stripe réessaie
  return new Response('ok');
};
export const config = { path: '/api/stripe-webhook', method: 'POST' };
