// POST /api/retractation : rétractation en ligne (art. L221-21 du Code de la consommation), avec accusé de réception daté par e-mail.
import { envoyer, SEREPI } from '../lib/mail';
const json = (code: number, o: object) => new Response(JSON.stringify(o), { status: code, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
export default async (req: Request) => {
  let d: any; try { d = JSON.parse((await req.text()).slice(0, 5000)); } catch { return json(400, { error: 'demande illisible' }); }
  const g = (k: string, max = 200) => String(d?.[k] ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (g('site_web')) return json(400, { error: 'demande refusée' });
  if (!g('nom') || !g('commande') || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(g('email'))) return json(422, { error: 'nom, commande ou e-mail manquant' });
  const quand = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'medium', timeZone: 'Europe/Paris' }).format(new Date());
  const corps = `Nom : ${g('nom')}\nCommande : ${g('commande')}\nE-mail : ${g('email')}\nArticles concernés : ${g('articles', 500) || 'toute la commande'}\nReçue le ${quand} (heure de Paris)`;
  try {
    await envoyer({ to: SEREPI(), subject: `Rétractation - commande ${g('commande', 40)}`, text: corps, replyTo: g('email') });
    await envoyer({ to: g('email'), subject: 'Accusé de réception de votre rétractation - SEREPI', replyTo: SEREPI(), text: `Bonjour,\n\nNous avons bien reçu votre déclaration de rétractation.\n\n${corps}\n\nRenvoyez les articles sous 14 jours. Nous vous répondons avec l'adresse de retour.\n\nSEREPI - La paillote en chaume` });
    return json(200, { ok: true, quand });
  } catch (e) { console.error('retractation', e); return json(500, { error: 'envoi impossible, écrivez à serepi@outlook.fr' }); }
};
export const config = { path: '/api/retractation', method: 'POST', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
