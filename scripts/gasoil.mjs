// Taxe gasoil du mois, ajoutée aux frais de port (src/data/taxe-gasoil.json).
// npm run gasoil -- calcul 260.22                      -> taux selon la formule écrite sur la grille DHL
// npm run gasoil -- fixer 16.5 2027-02 "Mail de ..."   -> enregistre le taux du mois
import { readFileSync, writeFileSync } from 'node:fs';
const FICHIER = new URL('../src/data/taxe-gasoil.json', import.meta.url);
const [action, a, mois, source] = process.argv.slice(2);
const n = Number(String(a ?? '').replace(',', '.').replace('%', ''));
const stop = (m) => { console.error(m); process.exit(1); };
const actuel = JSON.parse(readFileSync(FICHIER, 'utf8'));
if (action === 'calcul') {
  if (!(n > 80 && n < 600)) stop('Indice CNR gazole professionnel invraisemblable.');
  // Grille AO 1434803 : 23 % x (dernier indice connu - 123,53) / 123,53
  console.log(`Formule DHL : ${(23 * (n - 123.53) / 123.53).toFixed(2)} % · taux en place : ${(actuel.taux * 100).toFixed(2)} % (${actuel.mois})`);
} else if (action === 'fixer') {
  if (!String(a ?? '').trim() || !(n >= 0 && n <= 40)) stop('Taux attendu en pour cent, entre 0 et 40.');
  if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(mois ?? '')) stop('Mois attendu au format AAAA-MM.');
  if (mois < actuel.mois) stop(`Un taux plus récent est déjà en place (${actuel.mois}).`);
  if (!source?.trim()) stop('Source obligatoire.');
  writeFileSync(FICHIER, JSON.stringify({ taux: Math.round(n * 100) / 10000, mois, source: source.trim() }, null, 2) + '\n');
  console.log(`Taxe gasoil ${mois} : ${n} % (avant : ${(actuel.taux * 100).toFixed(2)} %).`);
} else stop('Usage : calcul <indice> | fixer <taux en %> <AAAA-MM> "<source>"');
