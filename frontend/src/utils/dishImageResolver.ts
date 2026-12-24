import type { Plat } from '../types/api';

export const DISH_IMAGE_FALLBACK = '/images/dishes/couscous.jpg';

export const DISH_IMAGES = {
  couscous: '/images/dishes/couscous.jpg',
  kafteji: '/images/dishes/kafteji.jpg',
  kamounia: '/images/dishes/kamounia.jpg',
  ojja: '/images/dishes/ojja.jpg',
  brik: '/images/dishes/brik.jpg',
  mechouia: '/images/dishes/mechouia.jpg',
  saladeTunisienne: '/images/dishes/salade-tunisienne.jpg',
  fricasse: '/images/dishes/fricasse.jpg',
  chorba: '/images/dishes/chorba.jpg',
  assida: '/images/dishes/assida.jpg',
  rizDjerbien: '/images/dishes/riz-djerbien.jpg',
  mlawi: '/images/dishes/mlawi.jpg',
  makloub: '/images/dishes/makloub.jpg',
  chapati: '/images/dishes/chapati.jpg',
  makrouna: '/images/dishes/makrouna.jpg',
  fruitsDeMer: '/images/dishes/fruits-de-mer.jpg',
  pizza: '/images/dishes/pizza.jpg',
  grillades: '/images/dishes/grillades.jpg',
  escalope: '/images/dishes/escalope.jpg',
  tiramisu: '/images/dishes/tiramisu.jpg',
  cheesecake: '/images/dishes/cheesecake.jpg',
  fondant: '/images/dishes/fondant.jpg',
  theMenthe: '/images/dishes/the-menthe.jpg',
  citronnade: '/images/dishes/citronnade.jpg',
  cafe: '/images/dishes/cafe.jpg',
} as const;

function normalize(value: string | null | undefined): string {
  return (value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Résout le chemin local de la photo authentique d'un plat dans /images/dishes/.
 * L'ordre des règles privilégie d'abord le nom exact du plat, puis sa catégorie.
 */
export function resolveDishImage(
  plat: Pick<Plat, 'nom' | 'categorie' | 'description'>
): string {
  const name = normalize(plat.nom);
  const category = normalize(plat.categorie?.nom);

  // Spécialités tunisiennes & plats traditionnels
  if (name.includes('couscous')) return DISH_IMAGES.couscous;
  if (name.includes('kafteji') || name.includes('kaftaji')) return DISH_IMAGES.kafteji;
  if (name.includes('kamounia')) return DISH_IMAGES.kamounia;
  if (name.includes('ojja') || name.includes('chakchouka')) return DISH_IMAGES.ojja;
  if (name.includes('riz djerbien') || name.includes('rouz')) return DISH_IMAGES.rizDjerbien;

  // Entrées & briks
  if (name.includes('brik') || name.includes('brick') || name.includes('doigts de fatma')) {
    return DISH_IMAGES.brik;
  }
  if (name.includes('mechouia')) return DISH_IMAGES.mechouia;
  if (name.includes('salade')) return DISH_IMAGES.saladeTunisienne;
  if (name.includes('fricasse')) return DISH_IMAGES.fricasse;
  if (name.includes('chorba') || name.includes('soupe')) return DISH_IMAGES.chorba;

  // Street food & sandwiches tunisiens
  if (name.includes('mlawi') || name.includes('msemen')) return DISH_IMAGES.mlawi;
  if (name.includes('makloub')) return DISH_IMAGES.makloub;
  if (name.includes('chapati')) return DISH_IMAGES.chapati;

  // Pizzas & pâtes
  if (name.includes('pizza') || name.includes('calzone')) return DISH_IMAGES.pizza;
  if (name.includes('fruits de mer') || name.includes('merou')) {
    return DISH_IMAGES.fruitsDeMer;
  }
  if (name.includes('pates') || name.includes('spaghetti') || name.includes('makrouna')) {
    return DISH_IMAGES.makrouna;
  }

  // Grillades & viandes
  if (name.includes('escalope') || name.includes('panee')) return DISH_IMAGES.escalope;
  if (
    name.includes('grill') ||
    name.includes('cotelette') ||
    name.includes('brochette') ||
    name.includes('mechoui') ||
    name.includes('agneau') ||
    name.includes('viande')
  ) {
    return DISH_IMAGES.grillades;
  }

  // Desserts & douceurs
  if (name.includes('assida') || name.includes('zgougou')) return DISH_IMAGES.assida;
  if (name.includes('tiramisu')) return DISH_IMAGES.tiramisu;
  if (name.includes('cheesecake')) return DISH_IMAGES.cheesecake;
  if (name.includes('fondant') || name.includes('chocolat')) return DISH_IMAGES.fondant;

  // Boissons & cafés
  if (name.includes('the')) return DISH_IMAGES.theMenthe;
  if (name.includes('citronnade') || name.includes('limonade') || name.includes('eau') || name.includes('boga')) {
    return DISH_IMAGES.citronnade;
  }
  if (name.includes('expresso') || name.includes('cafe')) return DISH_IMAGES.cafe;

  // Fallback par catégorie
  if (category.includes('entree')) return DISH_IMAGES.saladeTunisienne;
  if (category.includes('grillade')) return DISH_IMAGES.grillades;
  if (category.includes('pizza') || category.includes('pate')) return DISH_IMAGES.pizza;
  if (category.includes('street') || category.includes('sandwich')) return DISH_IMAGES.makloub;
  if (category.includes('dessert')) return DISH_IMAGES.tiramisu;
  if (category.includes('boisson') || category.includes('cafe')) return DISH_IMAGES.theMenthe;

  return DISH_IMAGE_FALLBACK;
}

export interface CulinaryTag {
  label: string;
  variant: 'spicy' | 'veggie' | 'chef';
}

// Exclut strictement tout plat contenant viande, volaille, poisson ou fruits de mer du badge Végétarien
const NON_VEGETARIAN_PATTERN =
  /(viande|agneau|boeuf|veau|poulet|escalope|merguez|steak|burger|canard|dinde|brochette|cotelette|grill|bolognaise|thon|poisson|merou|saumon|crevette|calamar|moule|fruits de mer|chorba)/;

const SPICY_PATTERN = /(epice|piquant|harissa|piment|fel fell|ojja|diavola|chili)/;

const VEGETARIAN_PATTERN =
  /(salade tunisienne|vegetarien|vege|4 fromages|margherita|legumes)/;

/**
 * Détermine les pastilles culinaires (Épicé / Végétarien / Signature) sans faux positifs
 * sur les plats contenant de la viande, du poisson, de l'escalope ou des fruits de mer.
 */
export function getCulinaryTags(
  plat: Pick<Plat, 'nom' | 'description' | 'categorie'>
): CulinaryTag[] {
  const text = `${normalize(plat.nom)} ${normalize(plat.description)}`;
  const tags: CulinaryTag[] = [];

  if (SPICY_PATTERN.test(text)) {
    tags.push({ label: 'Épicé', variant: 'spicy' });
  }

  if (!NON_VEGETARIAN_PATTERN.test(text) && VEGETARIAN_PATTERN.test(text)) {
    tags.push({ label: 'Végétarien', variant: 'veggie' });
  }

  if (tags.length === 0 && /(royal|maison|signature|djerbien|zgougou)/.test(text)) {
    tags.push({ label: 'Signature', variant: 'chef' });
  }

  return tags;
}
