// Frais de livraison : source unique pour le panier, la commande (serveur) et la page Livraison.
// Grille DHL Freight 2027 au départ de Besançon, transmise par Geoffrey le 21/12/2026 (AO 1434803), en euros HT hors taxe gasoil.
// Une ligne par département : prix de l'envoi pour 1, 2, 3, 4, 5 et 6 palettes 80 × 120 cm.
import gasoil from './taxe-gasoil.json';

export const GRILLE: Record<string, readonly number[]> = {
  '01': [72, 104, 134, 161, 203, 227], '02': [92, 138, 184, 237, 301, 341], '03': [106, 161, 222, 285, 305, 407],
  '04': [114, 173, 237, 300, 368, 410], '05': [97, 129, 167, 211, 252, 280], '06': [108, 173, 237, 307, 389, 442],
  '07': [81, 120, 158, 203, 259, 293], '08': [103, 153, 208, 262, 321, 360], '09': [105, 169, 231, 289, 362, 410],
  '10': [83, 128, 172, 224, 286, 326], '11': [105, 169, 231, 289, 362, 410], '12': [118, 182, 251, 320, 394, 440],
  '13': [82, 132, 180, 235, 300, 342], '14': [88, 142, 194, 254, 323, 369], '15': [120, 175, 236, 306, 325, 436],
  '16': [124, 205, 284, 357, 424, 507], '17': [124, 198, 277, 355, 437, 497], '18': [86, 137, 188, 245, 312, 356],
  '19': [114, 189, 261, 329, 412, 467], '20': [176, 274, 397, 546, 670, 766], '21': [48, 65, 81, 105, 136, 154],
  '22': [104, 168, 230, 288, 361, 409], '23': [114, 189, 261, 329, 412, 467], '24': [124, 205, 284, 357, 424, 507],
  '25': [41, 47, 53, 68, 91, 102], '26': [84, 116, 154, 192, 234, 257], '27': [86, 131, 175, 226, 287, 326],
  '28': [89, 141, 190, 235, 295, 333], '29': [130, 194, 263, 337, 411, 463], '30': [99, 162, 223, 290, 367, 418],
  '31': [89, 145, 200, 262, 333, 380], '32': [98, 156, 213, 277, 350, 398], '33': [104, 175, 244, 320, 406, 464],
  '34': [103, 171, 237, 309, 390, 445], '35': [89, 146, 202, 264, 335, 384], '36': [113, 171, 234, 297, 364, 406],
  '37': [84, 133, 181, 236, 302, 344], '38': [68, 98, 128, 153, 193, 216], '39': [47, 54, 60, 74, 97, 108],
  '40': [124, 198, 277, 355, 437, 497], '41': [83, 128, 173, 223, 283, 322], '42': [72, 104, 134, 161, 203, 227],
  '43': [120, 175, 236, 306, 325, 436], '44': [95, 151, 206, 267, 338, 385], '45': [77, 122, 167, 217, 277, 316],
  '46': [118, 182, 251, 320, 394, 440], '47': [124, 198, 277, 355, 437, 497], '48': [150, 220, 289, 358, 420, 494],
  '49': [95, 151, 206, 267, 338, 385], '50': [127, 187, 252, 323, 373, 441], '51': [89, 134, 178, 229, 291, 331],
  '52': [72, 94, 122, 151, 183, 199], '53': [101, 161, 219, 284, 360, 410], '54': [66, 100, 132, 172, 221, 251],
  '55': [73, 106, 139, 178, 227, 257], '56': [104, 168, 230, 288, 361, 409], '57': [66, 100, 132, 172, 221, 251],
  '58': [113, 171, 234, 297, 364, 406], '59': [76, 121, 164, 213, 273, 315], '60': [79, 116, 152, 184, 231, 259],
  '61': [127, 187, 252, 323, 373, 441], '62': [81, 128, 174, 227, 290, 330], '63': [85, 139, 190, 220, 251, 366],
  '64': [151, 232, 318, 410, 474, 564], '65': [117, 177, 240, 308, 375, 428], '66': [130, 195, 264, 339, 412, 464],
  '67': [70, 106, 141, 183, 247, 268], '68': [80, 118, 155, 200, 241, 288], '69': [59, 85, 110, 143, 184, 209],
  '70': [47, 54, 60, 74, 97, 108], '71': [54, 71, 87, 110, 142, 160], '72': [100, 158, 214, 264, 332, 374],
  '73': [84, 116, 154, 192, 234, 257], '74': [84, 116, 154, 192, 234, 257], '75': [79, 116, 152, 184, 231, 259],
  '76': [84, 127, 170, 219, 278, 316], '77': [70, 100, 129, 165, 211, 239], '78': [79, 116, 152, 184, 231, 259],
  '79': [102, 164, 224, 280, 351, 397], '80': [83, 127, 170, 219, 279, 320], '81': [105, 169, 231, 289, 362, 410],
  '82': [98, 156, 213, 277, 350, 398], '83': [101, 159, 216, 267, 335, 379], '84': [101, 159, 216, 267, 335, 379],
  '85': [95, 151, 206, 267, 338, 385], '86': [97, 153, 207, 256, 321, 363], '87': [101, 170, 238, 311, 394, 450],
  '88': [101, 146, 196, 247, 275, 333], '89': [90, 135, 179, 231, 293, 333], '90': [54, 67, 79, 88, 111, 121],
  '91': [72, 103, 133, 170, 218, 246], '92': [76, 113, 147, 178, 224, 251], '93': [72, 103, 133, 170, 218, 246],
  '94': [65, 96, 126, 164, 211, 240], '95': [76, 113, 147, 178, 224, 251],
};

/** Taxe gasoil en sus de la grille, révisée chaque mois : taux du mois dans taxe-gasoil.json (npm run gasoil). Le dernier taux connu reste en place. */
export const TAXE_GASOIL: number = gasoil.taux;
/** Supplément fixe par envoi, en euros HT (préparation, rendez-vous, hayon, livraison chez un particulier). 0 tant que Geoffrey n'a pas confirmé de montant. */
export const SUPPLEMENT_HT = 0;

/** Palettisation (Thomas, 27/12/2026) : une palette reçoit 18 cartons (108 tuiles) et, posés au-dessus, 5 cônes.
 *  Tuile standard : cartons de 6 (26 kg). Tuile d'angle : cartons de 4 (facture 3648, stocks de fin 2026). La vente se fait à l'unité :
 *  un carton entamé compte pour un carton. Faîtière : conditionnement à confirmer, comptée par 4 par prudence. */
export const PAR_CARTON: Record<string, number> = { tuile: 6, angle: 4, faitiere: 4 };
export const CARTONS_PAR_PALETTE = 18;
export const TUILES_PAR_PALETTE = 108;
export const CONES_PAR_PALETTE = 5;
export const PALETTES_MAX = 6;

export type Ligne = { id: string; qty: number };
export type Port = { ht: number; palettes: number; dept: string };

export const palettes = (lignes: readonly Ligne[]) => {
  const cartons = lignes.reduce((n, l) => n + (l.id === 'cone' ? 0 : Math.ceil(l.qty / (PAR_CARTON[l.id] ?? 1))), 0);
  const cones = lignes.reduce((n, l) => n + (l.id === 'cone' ? l.qty : 0), 0);
  return Math.max(Math.ceil(cartons / CARTONS_PAR_PALETTE), Math.ceil(cones / CONES_PAR_PALETTE));
};

/** Prix de la livraison HT, arrondi à l'euro supérieur. null : code postal hors grille (outre-mer, Monaco) ou plus de 6 palettes, donc sur devis. */
export function fraisDePort(cp: string, lignes: readonly Ligne[]): Port | null {
  if (!/^\d{5}$/.test(cp)) return null;
  const dept = cp.slice(0, 2);
  const n = palettes(lignes);
  const base = GRILLE[dept]?.[n - 1];
  if (n < 1 || base == null) return null;
  // Arrondi au centime avant l'euro supérieur, pour neutraliser les écarts de virgule flottante.
  return { ht: Math.ceil(Math.round(base * (1 + TAXE_GASOIL) * 100) / 100) + SUPPLEMENT_HT, palettes: n, dept };
}

export const DEPARTEMENTS: Record<string, string> = Object.fromEntries((
  'Ain,Aisne,Allier,Alpes-de-Haute-Provence,Hautes-Alpes,Alpes-Maritimes,Ardèche,Ardennes,Ariège,Aube,Aude,Aveyron,Bouches-du-Rhône,Calvados,Cantal,Charente,Charente-Maritime,Cher,Corrèze,Corse,Côte-d’Or,Côtes-d’Armor,Creuse,Dordogne,Doubs,Drôme,Eure,Eure-et-Loir,Finistère,Gard,Haute-Garonne,Gers,Gironde,Hérault,Ille-et-Vilaine,Indre,Indre-et-Loire,Isère,Jura,Landes,Loir-et-Cher,Loire,Haute-Loire,Loire-Atlantique,Loiret,Lot,Lot-et-Garonne,Lozère,Maine-et-Loire,Manche,Marne,Haute-Marne,Mayenne,Meurthe-et-Moselle,Meuse,Morbihan,Moselle,Nièvre,Nord,Oise,Orne,Pas-de-Calais,Puy-de-Dôme,Pyrénées-Atlantiques,Hautes-Pyrénées,Pyrénées-Orientales,Bas-Rhin,Haut-Rhin,Rhône,Haute-Saône,Saône-et-Loire,Sarthe,Savoie,Haute-Savoie,Paris,Seine-Maritime,Seine-et-Marne,Yvelines,Deux-Sèvres,Somme,Tarn,Tarn-et-Garonne,Var,Vaucluse,Vendée,Vienne,Haute-Vienne,Vosges,Yonne,Territoire de Belfort,Essonne,Hauts-de-Seine,Seine-Saint-Denis,Val-de-Marne,Val-d’Oise'
).split(',').map((nom, i) => [String(i + 1).padStart(2, '0'), nom]));
