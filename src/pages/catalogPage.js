/**
 * Shared entry script for `products.html` and all 4 category pages:
 * - `computer-mouse.html` (data-category="mouse")
 * - `keyboards.html` (data-category="keyboard")
 * - `headphones.html` (data-category="headphones")
 * - `computer-accessories.html` (data-category="accessories")
 *
 * Configuration is read from `data-*` attributes on `<main id="main-content">`
 * so one controller powers all 5 catalogue pages without code duplication.
 */
import { initLayout } from '../components/layout.js';
import { initCatalogView } from '../components/catalogView.js';

const mainEl = document.querySelector('#main-content');
const currentPage = mainEl?.dataset.page || 'products';
const fixedCategory = mainEl?.dataset.category || 'all';
const filterMode = mainEl?.dataset.filterMode || 'category';

initLayout({ currentPage });
initCatalogView({ fixedCategory, filterMode });
