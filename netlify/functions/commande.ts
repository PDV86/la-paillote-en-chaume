// POST /api/commande : recalcule le panier, puis ouvre le paiement Stripe (carte) ou enregistre une commande à régler par virement.
import { preparer, infosLegales, eur, Refus } from '../lib/commande';
import { envoyer, SEREPI } from '../lib/mail';
const json = (code: number, o: object) => new Response(JSON.stringify(o), { status: code, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export default async (req: Request) => {
  const site = (process.env.URL || 'https://www.la-paillote-en-chaume.com').replace(/\/$/, '');
  try {
    const brut = await req.text();
    if (brut.length > 20000) throw new Refus(413, 'demande trop longue');
    let input; try { input = JSON.parse(brut); } catch { throw new Refus(400, 'demande illisible'); }
    const k = preparer(input);

    if (k.paiement === 'virement') {
      const iban = process.env.IBAN, bic = process.env.BIC;
      if (!iban || !bic) throw new Refus(503, 'virement indisponible pour le moment');
      const rib = `Titulaire : SEREPI\nIBAN : ${iban}\nBIC : ${bic}\nMontant : ${eur(k.totalCts / 100)}\nRéférence à indiquer : ${k.num}`;
      await envoyer({ to: SEREPI(), subject: `Commande ${k.num} - virement attendu`, text: `Commande ${k.num}, à expédier après réception du virement.\n\n${k.recap}`, replyTo: k.email });
      let confirme = true;
      try {
        await envoyer({ to: k.email, subject: `Votre commande SEREPI ${k.num}`, replyTo: SEREPI(), text: `Bonjour,\n\nMerci pour votre commande ${k.num}.\n\n${k.recap}\n\nRèglement par virement :\n${rib}\n\nLa commande est expédiée sous 8 jours après réception du virement.\n\n${infosLegales(site)}` });
      } catch (e) { confirme = false; console.error('mail client', k.num, e); }
      return json(200, { virement: { num: k.num, iban, bic, total: eur(k.totalCts / 100), confirme } });
    }

    const cle = process.env.STRIPE_SECRET_KEY;
    if (!cle) throw new Refus(503, 'paiement par carte indisponible pour le moment');
    const f = new URLSearchParams({
      mode: 'payment', locale: 'fr', 'payment_method_types[0]': 'card', customer_email: k.email, client_reference_id: k.num,
      success_url: `${site}/commande-confirmee/`, cancel_url: `${site}/panier/`,
      'payment_intent_data[description]': `Commande ${k.num}`, 'payment_intent_data[metadata][commande]': k.num, 'metadata[commande]': k.num,
    });
    // Une métadonnée Stripe par ligne du récapitulatif (500 caractères au plus chacune) : le webhook les réassemble pour les mails.
    k.recap.split('\n').filter(Boolean).forEach((l, i) => f.set(`metadata[l_${String(i).padStart(2, '0')}]`, l.slice(0, 500)));
    const articles = [...k.lignes.map((l) => ({ nom: l.nom, cts: l.cts, qty: l.qty })), { nom: `Livraison (${k.palettes} palette${k.palettes > 1 ? 's' : ''})`, cts: k.portCts, qty: 1 }];
    articles.forEach((a, i) => {
      f.set(`line_items[${i}][quantity]`, String(a.qty));
      f.set(`line_items[${i}][price_data][currency]`, 'eur');
      f.set(`line_items[${i}][price_data][unit_amount]`, String(a.cts));
      f.set(`line_items[${i}][price_data][product_data][name]`, a.nom);
    });
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Idempotency-Key': k.num }, body: f, signal: AbortSignal.timeout(8000) });
    const s: any = await r.json();
    if (!r.ok || !s.url) { console.error('stripe', r.status, s?.error?.message); throw new Refus(502, 'paiement indisponible'); }
    return json(200, { redirect: s.url });
  } catch (e) {
    if (e instanceof Refus) return json(e.code, { error: e.message });
    console.error('commande', e);
    return json(500, { error: 'erreur technique' });
  }
};
export const config = { path: '/api/commande', method: 'POST', rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
