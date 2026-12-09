/**
 * Entry script for Home (`index.html`).
 * Responsibilities:
 * - Mounts shared header/footer (`currentPage: 'home'`)
 * - Renders featured product cards with category filter & live search
 * - Renders the 4 latest buying guide cards from `src/data/guides.json`
 */
import { initLayout } from '../components/layout.js';
import { renderProductCard } from '../components/productCard.js';
import { affiliateConfig } from '../config/affiliate.js';
import { escapeHtml, filterProducts, guides } from '../utils/catalog.js';

initLayout({ currentPage: 'home' });

const productGrid = document.querySelector('#productGrid');
const searchInput = document.querySelector('#productSearch');
const emptyState = document.querySelector('#emptyState');
const filterButtons = [...document.querySelectorAll('.filter-button')];
const guidesGrid = document.querySelector('#homeGuidesGrid');
const homeDisclosure = document.querySelector('#homeDisclosure');

let activeFilter = 'all';

if (homeDisclosure) {
  homeDisclosure.innerHTML = `
    <p class="text-xs leading-5 text-slate-600">
      <strong class="font-bold text-ink">Note on sample entries &amp; affiliate links:</strong>
      ${escapeHtml(affiliateConfig.disclosureFull)}
    </p>
  `;
}

function renderFeatured() {
  if (!productGrid) return;
  const query = (searchInput?.value || '').trim();
  const useFeaturedOnly = activeFilter === 'all' && !query;
  const items = filterProducts({
    category: activeFilter,
    query,
    featuredOnly: useFeaturedOnly,
  });

  productGrid.innerHTML = items.map(renderProductCard).join('');
  emptyState?.classList.toggle('hidden', items.length > 0);
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter || 'all';
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.setAttribute('aria-pressed', String(selected));
      item.classList.toggle('bg-ink', selected);
      item.classList.toggle('text-white', selected);
      item.classList.toggle('border-ink', selected);
      item.classList.toggle('bg-white', !selected);
      item.classList.toggle('text-slate-600', !selected);
      item.classList.toggle('border-slate-200', !selected);
    });
    renderFeatured();
  });
});

searchInput?.addEventListener('input', renderFeatured);

if (guidesGrid) {
  guidesGrid.innerHTML = guides
    .slice(0, 4)
    .map(
      (guide) => `
      <article class="flex flex-col justify-between rounded-2xl border border-slate-200 bg-soft p-6 transition hover:border-brand">
        <div>
          <div class="flex items-center justify-between gap-2 text-xs font-bold text-brand">
            <span class="uppercase tracking-wider">${escapeHtml(guide.category)}</span>
            <span class="text-slate-500">${escapeHtml(guide.readTime)}</span>
          </div>
          <h3 class="mt-3 text-base font-extrabold leading-snug text-ink">
            <a href="/buying-guides.html#${escapeHtml(guide.id)}" class="hover:text-brand transition">
              ${escapeHtml(guide.title)}
            </a>
          </h3>
          <p class="mt-2 text-sm leading-6 text-muted">${escapeHtml(guide.summary)}</p>
        </div>
        <a href="/buying-guides.html#${escapeHtml(guide.id)}" class="mt-4 inline-flex items-center text-xs font-extrabold text-brand hover:text-brand-dark">
          Read guide <span class="ml-1" aria-hidden="true">→</span>
        </a>
      </article>
    `
    )
    .join('');
}

renderFeatured();
