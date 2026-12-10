import { INITIAL_DISHES } from '../data/menu';

const KEYS = {
  DISHES: 'homemenu_dishes_v1',
  FAVOURITES: 'homemenu_favourites_v1',
  HISTORY: 'homemenu_history_v1',
  SETTINGS: 'homemenu_settings_v1',
  CART: 'homemenu_cart_v1',
};

export const DEFAULT_SETTINGS = {
  countryCode: '+91',
  cookPhone: '',
  cookName: 'Cook',
  defaultHeadcount: 2,
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDishes() {
  const saved = readJSON(KEYS.DISHES, null);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  return INITIAL_DISHES;
}

export function saveDishes(dishes) {
  writeJSON(KEYS.DISHES, dishes);
}

export function loadFavourites() {
  return readJSON(KEYS.FAVOURITES, []);
}

export function saveFavourites(favs) {
  writeJSON(KEYS.FAVOURITES, favs);
}

export function loadHistory() {
  return readJSON(KEYS.HISTORY, []);
}

export function saveHistory(history) {
  writeJSON(KEYS.HISTORY, history);
}

export function loadSettings() {
  const saved = readJSON(KEYS.SETTINGS, {});
  return { ...DEFAULT_SETTINGS, ...saved };
}

export function saveSettings(settings) {
  writeJSON(KEYS.SETTINGS, settings);
}

export function loadCart() {
  return readJSON(KEYS.CART, []);
}

export function saveCart(cart) {
  writeJSON(KEYS.CART, cart);
}
