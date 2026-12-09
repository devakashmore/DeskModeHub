/**
 * Catalogue Data, Filtering, Sorting & Comparison State Utilities
 *
 * - Product data source: `src/data/products.json`
 * - Buying guides source: `src/data/guides.json`
 * - Comparison persistence: `localStorage` key `deskmodehub_compare_ids` (max 3 items)
 *   Dispatches `deskmodehub:compare-change` on `window` whenever selection changes.
 */
import catalogData from '../data/products.json';
import guidesData from '../data/guides.json';

const COMPARE_STORAGE_KEY = 'deskmodehub_compare_ids';
const MAX_COMPARE_ITEMS = 3;

export const catalogMeta = catalogData.catalogMeta;
export const categories = catalogData.categories;
export const products = catalogData.products;
export const guides = guidesData.guides;

/**
 * Safely escapes HTML special characters in dynamic strings.
 * @param {string} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Finds a single product by its unique id slug.
 * @param {string} id
 * @returns {object | undefined}
 */
export function getProductById(id) {
  return products.find((item) => item.id === id);
}

/**
 * Returns formatted price text only when verified; otherwise clearly states unverified status.
 * @param {object} product
 * @returns {{ text: string, verified: boolean }}
 */
export function formatProductPrice(product) {
  if (product?.priceVerified && typeof product?.price === 'number') {
    const currency = product.priceCurrency === 'USD' ? '$' : '₹';
    return {
      text: `${currency}${product.price.toLocaleString('en-IN')}`,
      verified: true,
    };
  }
  return {
    text: 'Price unverified — check Amazon',
    verified: false,
  };
}

/**
 * Filters products by category, subcategory/tag, and search query.
 * @param {object} options
 * @returns {object[]}
 */
export function filterProducts({ category = 'all', subcategory = 'all', query = '', featuredOnly = false } = {}) {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedSub = subcategory.trim().toLowerCase();

  return products.filter((product) => {
    if (featuredOnly && !product.featured) return false;
    if (category !== 'all' && product.category !== category) return false;

    if (normalizedSub !== 'all') {
      const subMatch = product.subcategory.toLowerCase() === normalizedSub;
      const tagMatch = (product.tags || []).some((tag) => tag.toLowerCase() === normalizedSub);
      if (!subMatch && !tagMatch) return false;
    }

    if (!normalizedQuery) return true;

    const specsText = Object.entries(product.specifications || {})
      .map(([k, v]) => `${k} ${v}`)
      .join(' ');
    const searchable = [
      product.name,
      product.brand,
      product.categoryLabel,
      product.subcategory,
      product.description,
      ...(product.tags || []),
      specsText,
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}

/**
 * Sorts products cleanly, respecting verified prices and popularity only when available.
 * @param {object[]} items
 * @param {string} sortBy
 * @returns {{ items: object[], notice: string }}
 */
export function sortProducts(items, sortBy = 'featured') {
  const copy = [...items];

  if (sortBy === 'name-asc') {
    copy.sort((a, b) => a.name.localeCompare(b.name));
    return { items: copy, notice: '' };
  }

  if (sortBy === 'price-asc' || sortBy === 'price-desc') {
    const hasVerifiedPrices = copy.some((p) => p.priceVerified && typeof p.price === 'number');
    copy.sort((a, b) => {
      const aHas = a.priceVerified && typeof a.price === 'number';
      const bHas = b.priceVerified && typeof b.price === 'number';
      if (aHas && bHas) {
        return sortBy === 'price-asc' ? a.price - b.price : b.price - a.price;
      }
      if (aHas) return -1;
      if (bHas) return 1;
      return 0;
    });
    return {
      items: copy,
      notice: hasVerifiedPrices
        ? ''
        : 'Prices are currently unverified sample placeholders, so items stay in default catalogue order until prices are verified.',
    };
  }

  if (sortBy === 'popularity') {
    const hasPopularity = copy.some((p) => typeof p.popularity === 'number');
    copy.sort((a, b) => {
      const aHas = typeof a.popularity === 'number';
      const bHas = typeof b.popularity === 'number';
      if (aHas && bHas) return b.popularity - a.popularity;
      if (aHas) return -1;
      if (bHas) return 1;
      return Number(b.featured) - Number(a.featured);
    });
    return {
      items: copy,
      notice: hasPopularity
        ? ''
        : 'Popularity data is not yet verified for sample entries; featured placeholder entries are shown first.',
    };
  }

  // Default: featured first
  copy.sort((a, b) => Number(b.featured) - Number(a.featured));
  return { items: copy, notice: '' };
}

/**
 * Reads selected comparison product IDs from localStorage.
 * @returns {string[]}
 */
export function getCompareIds() {
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === 'string' && getProductById(id)).slice(0, MAX_COMPARE_ITEMS);
  } catch {
    return [];
  }
}

function saveCompareIds(ids) {
  try {
    window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
  window.dispatchEvent(new CustomEvent('deskmodehub:compare-change', { detail: { ids } }));
}

/**
 * Toggles a product ID in the comparison list (up to 3 items).
 * @param {string} id
 * @returns {{ ids: string[], added: boolean, limitReached: boolean }}
 */
export function toggleCompareId(id) {
  const current = getCompareIds();
  if (current.includes(id)) {
    const next = current.filter((item) => item !== id);
    saveCompareIds(next);
    return { ids: next, added: false, limitReached: false };
  }
  if (current.length >= MAX_COMPARE_ITEMS) {
    return { ids: current, added: false, limitReached: true };
  }
  const next = [...current, id];
  saveCompareIds(next);
  return { ids: next, added: true, limitReached: false };
}

export function setCompareIds(ids) {
  const valid = ids.filter((id) => getProductById(id)).slice(0, MAX_COMPARE_ITEMS);
  saveCompareIds(valid);
  return valid;
}

export function clearCompareIds() {
  saveCompareIds([]);
}
