/**
 * Reusable Catalogue View Controller
 * Connects `#productSearch`, `#productSort`, `.filter-button`, `#productGrid`, and `#emptyState`
 * to `filterProducts()` and `sortProducts()` in `src/utils/catalog.js`.
 *
 * Debugging tips:
 * - If cards fail to render, verify `#productGrid` exists in the page HTML.
 * - If category/subcategory filters return 0 items, check `data-filter` values against
 *   `category` / `subcategory` / `tags` in `src/data/products.json`.
 */
import { affiliateConfig } from '../config/affiliate.js';
import { renderProductCard } from './productCard.js';
import { escapeHtml, filterProducts, sortProducts } from '../utils/catalog.js';

/**
 * Shared interactive catalogue controller used by All Products and Category pages.
 * @param {{ fixedCategory?: string, filterMode?: 'category' | 'subcategory' }} options
 */
export function initCatalogView({ fixedCategory = 'all', filterMode = 'category' } = {}) {
  const grid = document.querySelector('#productGrid');
  const searchInput = document.querySelector('#productSearch');
  const sortSelect = document.querySelector('#productSort');
  const emptyState = document.querySelector('#emptyState');
  const resultCount = document.querySelector('#resultCount');
  const sortNotice = document.querySelector('#sortNotice');
  const resetBtn = document.querySelector('#resetFiltersBtn');
  const disclosureSlot = document.querySelector('#catalogDisclosure');
  const filterButtons = [...document.querySelectorAll('.filter-button')];

  if (disclosureSlot) {
    disclosureSlot.innerHTML = `
      <div class="rounded-2xl border border-teal-100 bg-teal-50/60 px-5 py-4 text-xs leading-5 text-slate-700">
        <strong class="font-bold text-ink">Affiliate &amp; Data Transparency:</strong>
        ${escapeHtml(affiliateConfig.disclosureFull)}
      </div>
    `;
  }

  const params = new URLSearchParams(window.location.search);
  let activeFilter = params.get(filterMode === 'category' ? 'category' : 'sub') || 'all';
  if (searchInput && params.get('q')) {
    searchInput.value = params.get('q');
  }

  function updateFilterButtonStyles() {
    filterButtons.forEach((btn) => {
      const selected = (btn.dataset.filter || 'all').toLowerCase() === activeFilter.toLowerCase();
      btn.setAttribute('aria-pressed', String(selected));
      btn.classList.toggle('bg-ink', selected);
      btn.classList.toggle('text-white', selected);
      btn.classList.toggle('border-ink', selected);
      btn.classList.toggle('bg-white', !selected);
      btn.classList.toggle('text-slate-600', !selected);
      btn.classList.toggle('border-slate-200', !selected);
    });
  }

  function render() {
    if (!grid) return;
    const query = searchInput?.value || '';
    const sortBy = sortSelect?.value || 'featured';

    const category = filterMode === 'category' ? activeFilter : fixedCategory;
    const subcategory = filterMode === 'subcategory' ? activeFilter : 'all';

    const filtered = filterProducts({ category, subcategory, query });
    const { items: sorted, notice } = sortProducts(filtered, sortBy);

    grid.innerHTML = sorted.map(renderProductCard).join('');
    emptyState?.classList.toggle('hidden', sorted.length > 0);

    if (resultCount) {
      resultCount.textContent = `Showing ${sorted.length} ${sorted.length === 1 ? 'product' : 'products'}`;
    }

    if (sortNotice) {
      sortNotice.textContent = notice;
      sortNotice.classList.toggle('hidden', !notice);
    }

    updateFilterButtonStyles();
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter || 'all';
      render();
    });
  });

  searchInput?.addEventListener('input', render);
  sortSelect?.addEventListener('change', render);

  resetBtn?.addEventListener('click', () => {
    activeFilter = 'all';
    if (searchInput) searchInput.value = '';
    if (sortSelect) sortSelect.value = 'featured';
    render();
  });

  render();
}
