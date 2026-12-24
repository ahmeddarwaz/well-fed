import type { Plat } from '../types/api';

export const FOOD_IMAGE_URLS = {
  pizza:
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
  burger:
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
  salad:
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
  dessert:
    'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
  drink:
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
  fallback:
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
} as const;

function normalize(value: string | null | undefined): string {
  return (value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Returns a curated Unsplash food photo URL matched to a dish's name or category,
 * falling back to a warm gourmet plated meal image when no specific match applies.
 */
export function getFoodImageUrl(plat: Pick<Plat, 'nom' | 'categorie' | 'description'>): string {
  const haystack = `${normalize(plat.nom)} ${normalize(plat.categorie?.nom)} ${normalize(plat.description)}`;

  if (/(pizza|margherita|calzone|quatre saisons|pepperoni|regina|napoli)/.test(haystack)) {
    return FOOD_IMAGE_URLS.pizza;
  }
  if (/(burger|cheeseburger|sandwich|wrap|panini|steak|grill)/.test(haystack)) {
    return FOOD_IMAGE_URLS.burger;
  }
  if (/(salade|entree|cesar|caesar|crudite|bruschetta|carpaccio|soupe|veloute|mechouia)/.test(haystack)) {
    return FOOD_IMAGE_URLS.salad;
  }
  if (/(dessert|tiramisu|gateau|tarte|fondant|mousse|glace|creme|panna|brownie|cookie|cheesecake|chocolat|sucre)/.test(haystack)) {
    return FOOD_IMAGE_URLS.dessert;
  }
  if (/(boisson|drink|jus|cocktail|cafe|the|soda|eau|limonade|mojito|smoothie|vin)/.test(haystack)) {
    return FOOD_IMAGE_URLS.drink;
  }

  return FOOD_IMAGE_URLS.fallback;
}

export interface CulinaryTag {
  label: string;
  variant: 'spicy' | 'veggie' | 'chef';
}

/**
 * Infers subtle culinary badges (Épicé / Végétarien / Fait maison) from dish text.
 */
export function getCulinaryTags(plat: Pick<Plat, 'nom' | 'description' | 'categorie'>): CulinaryTag[] {
  const text = `${normalize(plat.nom)} ${normalize(plat.description)}`;
  const tags: CulinaryTag[] = [];

  if (/(epice|piquant|harissa|diavola|chili|piment|poivre|mexicain)/.test(text)) {
    tags.push({ label: 'Épicé', variant: 'spicy' });
  }
  if (/(salade|vegetarien|vege|margherita|legume|tomate|basilic|fromage|burrata)/.test(text)) {
    tags.push({ label: 'Végétarien', variant: 'veggie' });
  }
  if (tags.length === 0 && /(maison|chef|truffe|signature|royal|authentique)/.test(text)) {
    tags.push({ label: 'Signature', variant: 'chef' });
  }

  return tags;
}
