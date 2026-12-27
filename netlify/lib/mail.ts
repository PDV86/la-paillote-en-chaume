// Envoi des mails depuis la boîte du domaine (OVH). Réglages dans les variables d'environnement Netlify, jamais dans le dépôt.
import nodemailer from 'nodemailer';
const env = (k: string) => process.env[k] || '';
export const SEREPI = () => env('MAIL_TO') || 'serepi@outlook.fr';
export async function envoyer(m: { to: string; subject: string; text: string; replyTo: string }) {
  if (!env('SMTP_PASS')) throw new Error('SMTP non configuré');
  const user = env('SMTP_USER') || 'info@la-paillote-en-chaume.com';
  const t = nodemailer.createTransport({ host: env('SMTP_HOST') || 'ssl0.ovh.net', port: 465, secure: true, auth: { user, pass: env('SMTP_PASS') }, connectionTimeout: 7000, socketTimeout: 7000 });
  await t.sendMail({ from: { name: 'SEREPI - La paillote en chaume', address: user }, ...m });
}
