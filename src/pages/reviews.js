/**
 * Entry script for Product Reviews (`product-reviews.html`).
 * Reads `?product=<id>` from the URL (falling back to the first product in `products.json`),
 * renders the sidebar selector, full specifications table, pros/cons, and related items.
 */
import { initLayout } from '../components/layout.js';
import { affiliateConfig, resolveAmazonLink } from '../config/affiliate.js';
import {
  categories,
  escapeHtml,
  formatProductPrice,
  getCompareIds,
  getProductById,
  products,
} from '../utils/catalog.js';

initLayout({ currentPage: 'reviews' });

const selectorNav = document.querySelector('#reviewSelectorNav');
const detailContainer = document.querySelector('#reviewDetailContainer');
const relatedContainer = document.querySelector('#relatedProductsGrid');
const categoryFilter = document.querySelector('#reviewCategoryFilter');

const params = new URLSearchParams(window.location.search);
let selectedId = params.get('product');
if (!selectedId || !getProductById(selectedId)) {
  selectedId = products[0]?.id || '';
}

let activeCategory = 'all';

function renderSelector() {
  if (!selectorNav) return;
  const visibleProducts =
    activeCategory === 'all' ? products : products.filter((p) => p.category === activeCategory);

  selectorNav.innerHTML = visibleProducts
    .map((p) => {
      const isSelected = p.id === selectedId;
      return `
        <button
          type="button"
          data-select-product="${escapeHtml(p.id)}"
          class="w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
            isSelected
              ? 'border-brand bg-teal-50/70 text-ink shadow-xs'
              : 'border-slate-200 bg-white text-slate-600 hover:border-brand hover:text-ink'
          }"
        >
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-brand">${escapeHtml(p.categoryLabel)} · ${escapeHtml(p.subcategory)}</div>
          <div class="mt-0.5 text-sm font-bold text-ink">${escapeHtml(p.name)}</div>
        </button>
      `;
    })
    .join('');
}

function renderDetail() {
  const product = getProductById(selectedId);
  if (!product || !detailContainer) return;

  const amazon = resolveAmazonLink(product);
  const priceInfo = formatProductPrice(product);
  const compareActive = getCompareIds().includes(product.id);
  const specRows = Object.entries(product.specifications || {});

  document.title = `${product.name} — Review & Specs | DeskModeHub`;

  detailContainer.innerHTML = `
    <article class="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      ${
        product.isSampleData
          ? `
        <div class="mb-6 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-5 text-amber-950">
          <strong class="font-extrabold">Sample Review Entry:</strong> Specifications, pros, cons, and pricing below are placeholder template fields until a specific product model is verified.
        </div>`
          : ''
      }

      <div class="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div class="overflow-hidden rounded-2xl border border-slate-100 bg-soft">
          <img
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.alt)}"
            width="600"
            height="400"
            class="h-72 w-full object-cover sm:h-80"
          >
        </div>

        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-teal-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand">${escapeHtml(product.categoryLabel)}</span>
            <span class="rounded-full bg-soft px-3 py-1 text-xs font-bold text-slate-600">${escapeHtml(product.subcategory)}</span>
          </div>

          <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">${escapeHtml(product.name)}</h2>
          <p class="mt-1 text-sm font-semibold text-slate-500">Brand: ${escapeHtml(product.brand)}</p>
          <p class="mt-4 text-sm leading-7 text-muted sm:text-base">${escapeHtml(product.description)}</p>

          <div class="mt-5 rounded-2xl bg-soft p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span class="font-semibold text-slate-600">Current Price Status</span>
              <span class="font-extrabold text-ink">${escapeHtml(priceInfo.text)}</span>
            </div>
          </div>

          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href="${escapeHtml(amazon.url)}"
              target="_blank"
              rel="${escapeHtml(amazon.rel)}"
              class="inline-flex flex-1 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              ${escapeHtml(amazon.buttonLabel)} <span class="ml-2" aria-hidden="true">↗</span>
            </a>
            <button
              type="button"
              id="detailCompareBtn"
              data-compare-toggle="${escapeHtml(product.id)}"
              aria-pressed="${compareActive ? 'true' : 'false'}"
              class="inline-flex items-center justify-center rounded-full border px-5 py-3.5 text-sm font-bold transition ${
                compareActive
                  ? 'border-brand bg-teal-50 text-brand'
                  : 'border-slate-300 bg-white text-ink hover:border-brand hover:text-brand'
              }"
            >
              ${compareActive ? '✓ Added to Compare' : '+ Add to Compare'}
            </button>
          </div>

          <p class="mt-2.5 text-xs leading-5 text-slate-500">
            ${escapeHtml(amazon.linkNote)} ${escapeHtml(affiliateConfig.disclosureShort)}
          </p>
        </div>
      </div>

      <!-- Review Summary -->
      <div class="mt-8 border-t border-slate-100 pt-7">
        <h3 class="text-lg font-extrabold text-ink">Editorial Overview &amp; Verification Notes</h3>
        <p class="mt-2.5 text-sm leading-7 text-muted">${escapeHtml(product.reviewSummary)}</p>
      </div>

      <!-- Specifications Table -->
      <div class="mt-8 border-t border-slate-100 pt-7">
        <h3 class="text-lg font-extrabold text-ink">Specifications</h3>
        <div class="mt-4 overflow-hidden rounded-2xl border border-slate-200">
          <table class="w-full border-collapse text-left text-sm">
            <tbody>
              ${specRows
                .map(
                  ([key, value], idx) => `
                <tr class="${idx % 2 === 0 ? 'bg-soft/70' : 'bg-white'} border-b border-slate-100 last:border-b-0">
                  <th scope="row" class="w-1/3 px-4 py-3 font-bold text-ink">${escapeHtml(key)}</th>
                  <td class="px-4 py-3 text-slate-700">${escapeHtml(value)}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Pros & Cons -->
      <div class="mt-8 grid gap-5 border-t border-slate-100 pt-7 md:grid-cols-2">
        <div class="rounded-2xl border border-teal-100 bg-teal-50/40 p-5">
          <h3 class="text-base font-extrabold text-ink">Potential Strengths (Pros)</h3>
          <ul class="mt-3 space-y-2.5">
            ${(product.pros || [])
              .map(
                (item) => `
              <li class="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
                <span class="mt-1 font-extrabold text-brand" aria-hidden="true">✓</span>
                <span>${escapeHtml(item)}</span>
              </li>`
              )
              .join('')}
          </ul>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-soft p-5">
          <h3 class="text-base font-extrabold text-ink">Considerations (Cons)</h3>
          <ul class="mt-3 space-y-2.5">
            ${(product.cons || [])
              .map(
                (item) => `
              <li class="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
                <span class="mt-1 font-extrabold text-slate-500" aria-hidden="true">−</span>
                <span>${escapeHtml(item)}</span>
              </li>`
              )
              .join('')}
          </ul>
        </div>
      </div>
    </article>
  `;

  // Render related products in the same category
  if (relatedContainer) {
    const related = products.filter((p) => p.category === product.category && p.id !== product.id);
    relatedContainer.innerHTML = related
      .map(
        (rel) => `
        <a href="/product-reviews.html?product=${encodeURIComponent(rel.id)}" class="category-card flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
          <img src="${escapeHtml(rel.image)}" alt="${escapeHtml(rel.alt)}" width="120" height="80" class="h-16 w-24 shrink-0 rounded-xl bg-soft object-cover">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-brand">${escapeHtml(rel.subcategory)}</div>
            <div class="mt-0.5 text-sm font-extrabold text-ink">${escapeHtml(rel.name)}</div>
          </div>
        </a>
      `
      )
      .join('');
  }
}

if (categoryFilter) {
  categoryFilter.innerHTML = [
    '<option value="all">All Categories</option>',
    ...categories.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`),
  ].join('');

  categoryFilter.addEventListener('change', () => {
    activeCategory = categoryFilter.value;
    const firstMatch =
      activeCategory === 'all' ? products[0] : products.find((p) => p.category === activeCategory);
    if (firstMatch) selectedId = firstMatch.id;
    renderSelector();
    renderDetail();
  });
}

selectorNav?.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-select-product]');
  if (!btn) return;
  selectedId = btn.dataset.selectProduct;
  const url = new URL(window.location.href);
  url.searchParams.set('product', selectedId);
  window.history.replaceState({}, '', url);
  renderSelector();
  renderDetail();
  detailContainer?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

window.addEventListener('deskmodehub:compare-change', () => {
  const btn = document.querySelector('#detailCompareBtn');
  if (!btn) return;
  const active = getCompareIds().includes(selectedId);
  btn.textContent = active ? '✓ Added to Compare' : '+ Add to Compare';
});

renderSelector();
renderDetail();
