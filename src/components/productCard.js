/**
 * Reusable Product Card Component
 * Used on Home (index.html), All Products (products.html), and all 4 category pages.
 * Global click delegation for `[data-quick-view]` and `[data-compare-toggle]` lives in `layout.js`.
 */
import { resolveAmazonLink } from '../config/affiliate.js';
import { escapeHtml, formatProductPrice, getCompareIds } from '../utils/catalog.js';

/**
 * Renders a consistent, accessible product card HTML string.
 * @param {object} product - Product entry from `src/data/products.json`
 * @returns {string}
 */
export function renderProductCard(product) {
  const amazon = resolveAmazonLink(product);
  const priceInfo = formatProductPrice(product);
  const compareIds = getCompareIds();
  const isCompared = compareIds.includes(product.id);
  const specEntries = Object.entries(product.specifications || {}).slice(0, 3);

  return `
    <article class="product-card flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white" data-product-id="${escapeHtml(product.id)}">
      <div class="relative bg-soft">
        <a href="/product-reviews.html?product=${encodeURIComponent(product.id)}" class="block overflow-hidden" aria-label="View review and specs for ${escapeHtml(product.name)}">
          <img
            class="h-52 w-full object-cover transition duration-300 hover:scale-[1.03]"
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.alt)}"
            width="600"
            height="400"
            loading="lazy"
          >
        </a>
        <span class="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand shadow-xs">
          ${escapeHtml(product.subcategory)}
        </span>
        ${
          product.isSampleData
            ? '<span class="absolute right-3.5 top-3.5 rounded-full bg-ink/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Sample Data</span>'
            : ''
        }
      </div>

      <div class="flex flex-1 flex-col p-5">
        <div class="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500">
          <span>${escapeHtml(product.categoryLabel)}</span>
          <span class="truncate">${escapeHtml(product.brand)}</span>
        </div>

        <h3 class="mt-2 text-lg font-extrabold leading-snug text-ink">
          <a href="/product-reviews.html?product=${encodeURIComponent(product.id)}" class="hover:text-brand transition">
            ${escapeHtml(product.name)}
          </a>
        </h3>

        <p class="mt-2 text-sm leading-6 text-muted">${escapeHtml(product.description)}</p>

        <ul class="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5">
          ${specEntries
            .map(
              ([key, val]) => `
            <li class="flex items-start gap-2 text-xs text-slate-600">
              <span class="mt-0.5 font-bold text-brand" aria-hidden="true">✓</span>
              <span><strong class="font-semibold text-ink">${escapeHtml(key)}:</strong> ${escapeHtml(val)}</span>
            </li>`
            )
            .join('')}
        </ul>

        <div class="mt-auto pt-4">
          <div class="mb-3 flex items-center justify-between rounded-xl bg-soft px-3.5 py-2 text-xs">
            <span class="font-semibold text-slate-500">Price</span>
            <span class="font-bold ${priceInfo.verified ? 'text-ink' : 'text-slate-600'}">${escapeHtml(priceInfo.text)}</span>
          </div>

          <a
            class="inline-flex w-full items-center justify-center rounded-full bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark"
            href="${escapeHtml(amazon.url)}"
            target="_blank"
            rel="${escapeHtml(amazon.rel)}"
          >
            ${escapeHtml(amazon.buttonLabel)} <span class="ml-1.5" aria-hidden="true">↗</span>
          </a>
          <p class="mt-1.5 text-center text-[11px] leading-4 text-slate-500">${escapeHtml(amazon.linkNote)}</p>

          <div class="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
            <a
              href="/product-reviews.html?product=${encodeURIComponent(product.id)}"
              class="inline-flex items-center justify-center rounded-lg border border-slate-200 px-2 py-2 text-xs font-bold text-ink transition hover:border-brand hover:text-brand"
            >
              Review
            </a>
            <button
              type="button"
              data-quick-view="${escapeHtml(product.id)}"
              class="inline-flex items-center justify-center rounded-lg border border-slate-200 px-2 py-2 text-xs font-bold text-ink transition hover:border-brand hover:text-brand"
            >
              Quick View
            </button>
            <button
              type="button"
              data-compare-toggle="${escapeHtml(product.id)}"
              aria-pressed="${isCompared ? 'true' : 'false'}"
              class="inline-flex items-center justify-center rounded-lg border px-2 py-2 text-xs font-bold transition ${
                isCompared
                  ? 'border-brand bg-teal-50 text-brand'
                  : 'border-slate-200 text-slate-600 hover:border-brand hover:text-brand'
              }"
            >
              ${isCompared ? '✓ Added' : '+ Compare'}
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}
