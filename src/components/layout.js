/**
 * Shared Site Layout & Global Overlays (`src/components/layout.js`)
 *
 * Mounts into `<div id="site-header"></div>` and `<div id="site-footer"></div>` on all 10 pages.
 * Also injects and manages:
 * - Desktop "Categories" dropdown & mobile drawer (`#mobileMenu`)
 * - Global Product Quick-View modal (`[data-quick-view]`)
 * - Global Comparison selection state (`[data-compare-toggle]`) & floating Compare bar (`#compareBar`)
 * - Non-blocking status toast (`#siteToast`)
 */
import { affiliateConfig, resolveAmazonLink } from '../config/affiliate.js';
import {
  clearCompareIds,
  escapeHtml,
  formatProductPrice,
  getCompareIds,
  getProductById,
  toggleCompareId,
} from '../utils/catalog.js';

const NAV_PAGES = [
  { id: 'home', label: 'Home', href: '/index.html' },
  { id: 'products', label: 'All Products', href: '/products.html' },
  {
    id: 'categories',
    label: 'Categories',
    children: [
      { id: 'mouse', label: 'Computer Mouse', href: '/computer-mouse.html', desc: 'Wireless, ergonomic & gaming' },
      { id: 'keyboard', label: 'Keyboards', href: '/keyboards.html', desc: 'Mechanical, wireless & gaming' },
      { id: 'headphones', label: 'Headphones', href: '/headphones.html', desc: 'Wireless, gaming & office' },
      { id: 'accessories', label: 'Computer Accessories', href: '/computer-accessories.html', desc: 'Hubs, stands, webcams & cables' },
    ],
  },
  { id: 'reviews', label: 'Product Reviews', href: '/product-reviews.html' },
  { id: 'comparisons', label: 'Comparisons', href: '/comparisons.html' },
  { id: 'guides', label: 'Buying Guides', href: '/buying-guides.html' },
  { id: 'about', label: 'About & Contact', href: '/about-contact.html' },
];

const CATEGORY_IDS = new Set(['mouse', 'keyboard', 'headphones', 'accessories']);

function renderHeader(currentPage) {
  const isCategoryActive = CATEGORY_IDS.has(currentPage);
  const compareCount = getCompareIds().length;

  return `
    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white">
      Skip to main content
    </a>

    <div class="bg-ink px-4 py-2 text-center text-xs font-medium tracking-wide text-white sm:text-sm">
      Practical workspace gear, honest comparisons, and clear affiliate transparency.
      <a href="/about-contact.html#affiliate-disclosure" class="ml-2 underline decoration-teal-400 underline-offset-2 hover:text-teal-300">Disclosure</a>
    </div>

    <header class="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="/index.html" class="flex shrink-0 items-center gap-2.5" aria-label="DeskModeHub home">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand text-sm font-extrabold text-white shadow-xs">D</span>
          <span class="text-lg font-extrabold tracking-tight text-ink">DeskMode<span class="text-brand">Hub</span></span>
        </a>

        <nav class="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          ${NAV_PAGES.map((item) => {
            if (item.children) {
              return `
                <div class="relative" id="categoriesDropdownWrap">
                  <button
                    type="button"
                    id="categoriesMenuBtn"
                    aria-expanded="false"
                    aria-controls="categoriesDropdown"
                    class="nav-link inline-flex items-center gap-1 text-sm font-semibold transition ${
                      isCategoryActive ? 'text-brand' : 'text-slate-600 hover:text-brand'
                    }"
                  >
                    Categories
                    <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd"/>
                    </svg>
                  </button>
                  <div
                    id="categoriesDropdown"
                    class="dropdown-panel absolute left-0 top-full mt-3 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10"
                    hidden
                  >
                    ${item.children
                      .map(
                        (child) => `
                      <a
                        href="${child.href}"
                        ${currentPage === child.id ? 'aria-current="page"' : ''}
                        class="block rounded-xl px-3.5 py-2.5 transition hover:bg-soft ${
                          currentPage === child.id ? 'bg-soft text-brand' : 'text-ink'
                        }"
                      >
                        <div class="text-sm font-bold">${escapeHtml(child.label)}</div>
                        <div class="text-xs text-muted">${escapeHtml(child.desc)}</div>
                      </a>`
                      )
                      .join('')}
                  </div>
                </div>`;
            }

            const isCurrent = currentPage === item.id;
            const compareBadge =
              item.id === 'comparisons'
                ? `<span id="headerCompareBadge" class="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-teal-50 px-1.5 py-0.5 text-[11px] font-extrabold text-brand ${
                    compareCount === 0 ? 'hidden' : ''
                  }">${compareCount}</span>`
                : '';

            return `
              <a
                href="${item.href}"
                ${isCurrent ? 'aria-current="page"' : ''}
                class="nav-link inline-flex items-center text-sm font-semibold transition ${
                  isCurrent ? 'text-brand' : 'text-slate-600 hover:text-brand'
                }"
              >
                ${escapeHtml(item.label)}${compareBadge}
              </a>`;
          }).join('')}
        </nav>

        <div class="flex items-center gap-2">
          <a
            href="/products.html"
            class="hidden rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark sm:inline-flex"
          >
            Browse Catalogue
          </a>
          <button
            id="menuButton"
            type="button"
            class="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-ink lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded="false"
            aria-controls="mobileMenu"
          >
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16"/>
            </svg>
          </button>
        </div>
      </div>

      <nav id="mobileMenu" class="mobile-menu border-t border-slate-100 bg-white px-4 py-4 lg:hidden" aria-label="Mobile navigation" hidden>
        <div class="mx-auto flex max-w-7xl flex-col gap-1">
          <a class="rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'home' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/index.html">Home</a>
          <a class="rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'products' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/products.html">All Products</a>
          <div class="my-1 border-t border-slate-100 pt-2">
            <p class="px-3 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Categories</p>
            <a class="block rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'mouse' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/computer-mouse.html">Computer Mouse</a>
            <a class="block rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'keyboard' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/keyboards.html">Keyboards</a>
            <a class="block rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'headphones' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/headphones.html">Headphones</a>
            <a class="block rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'accessories' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/computer-accessories.html">Computer Accessories</a>
          </div>
          <div class="my-1 border-t border-slate-100 pt-2">
            <a class="block rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'reviews' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/product-reviews.html">Product Reviews</a>
            <a class="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'comparisons' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/comparisons.html">
              <span>Comparisons</span>
              <span id="mobileCompareBadge" class="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-extrabold text-brand ${compareCount === 0 ? 'hidden' : ''}">${compareCount}</span>
            </a>
            <a class="block rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'guides' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/buying-guides.html">Buying Guides</a>
            <a class="block rounded-lg px-3 py-2 text-sm font-semibold ${currentPage === 'about' ? 'bg-soft text-brand' : 'text-ink hover:bg-soft'}" href="/about-contact.html">About &amp; Contact</a>
          </div>
        </div>
      </nav>
    </header>
  `;
}

function renderFooter() {
  const year = new Date().getFullYear();
  return `
    <footer class="bg-ink text-white">
      <div class="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <a href="/index.html" class="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <span class="grid h-8 w-8 place-items-center rounded-lg bg-brand text-xs font-extrabold text-white">D</span>
            <span>DeskMode<span class="text-teal-400">Hub</span></span>
          </a>
          <p class="mt-3 max-w-xs text-sm leading-6 text-slate-300">
            Thoughtful computer accessories, structured side-by-side comparisons, and practical workspace buying guides.
          </p>
        </div>

        <div>
          <h3 class="text-sm font-bold uppercase tracking-wider text-slate-200">Categories</h3>
          <ul class="mt-4 space-y-2.5 text-sm text-slate-300">
            <li><a class="hover:text-white transition" href="/products.html">All Products</a></li>
            <li><a class="hover:text-white transition" href="/computer-mouse.html">Computer Mouse</a></li>
            <li><a class="hover:text-white transition" href="/keyboards.html">Keyboards</a></li>
            <li><a class="hover:text-white transition" href="/headphones.html">Headphones</a></li>
            <li><a class="hover:text-white transition" href="/computer-accessories.html">Computer Accessories</a></li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-bold uppercase tracking-wider text-slate-200">Research &amp; Tools</h3>
          <ul class="mt-4 space-y-2.5 text-sm text-slate-300">
            <li><a class="hover:text-white transition" href="/product-reviews.html">Product Reviews</a></li>
            <li><a class="hover:text-white transition" href="/comparisons.html">Product Comparisons</a></li>
            <li><a class="hover:text-white transition" href="/buying-guides.html">Buying Guides</a></li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-bold uppercase tracking-wider text-slate-200">Information</h3>
          <ul class="mt-4 space-y-2.5 text-sm text-slate-300">
            <li><a class="hover:text-white transition" href="/about-contact.html">About &amp; Contact</a></li>
            <li><a class="hover:text-white transition" href="/about-contact.html#affiliate-disclosure">Affiliate Disclosure</a></li>
            <li><a class="hover:text-white transition" href="/about-contact.html#privacy-policy">Privacy Notice</a></li>
          </ul>
        </div>
      </div>

      <div class="border-t border-white/10 px-4 py-5 text-center text-xs leading-5 text-slate-400">
        <p class="mx-auto max-w-4xl">${escapeHtml(affiliateConfig.disclosureShort)}</p>
        <p class="mt-2">© ${year} DeskModeHub. All rights reserved.</p>
      </div>
    </footer>
  `;
}

function renderSharedOverlays() {
  return `
    <!-- Quick View Modal -->
    <div id="productQuickViewModal" class="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="qvTitle" hidden>
      <div class="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          id="qvCloseBtn"
          aria-label="Close product quick view"
          class="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-ink hover:text-ink"
        >
          ✕
        </button>
        <div id="qvBody"></div>
      </div>
    </div>

    <!-- Floating Compare Bar -->
    <div id="compareBar" class="compare-bar fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-2xl shadow-slate-900/15 backdrop-blur" hidden>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap items-center gap-2" id="compareBarItems"></div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" id="compareBarClear" class="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-ink hover:text-ink">Clear</button>
          <a href="/comparisons.html" class="rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white hover:bg-brand-dark">Compare Selected →</a>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div id="siteToast" class="pointer-events-none fixed right-4 top-20 z-50 rounded-xl bg-ink px-4 py-2.5 text-xs font-bold text-white shadow-lg opacity-0 transition-opacity duration-200" role="status" aria-live="polite"></div>
  `;
}

let toastTimer = null;
export function showToast(message) {
  const toast = document.querySelector('#siteToast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('opacity-0');
  toast.classList.add('opacity-100');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('opacity-100');
    toast.classList.add('opacity-0');
  }, 2400);
}

function openQuickView(productId) {
  const product = getProductById(productId);
  const modal = document.querySelector('#productQuickViewModal');
  const body = document.querySelector('#qvBody');
  if (!product || !modal || !body) return;

  const amazon = resolveAmazonLink(product);
  const priceInfo = formatProductPrice(product);
  const specRows = Object.entries(product.specifications || {});

  body.innerHTML = `
    <div class="grid gap-6 sm:grid-cols-2 sm:items-start">
      <div class="overflow-hidden rounded-2xl bg-soft">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.alt)}" class="h-56 w-full object-cover" width="600" height="400">
      </div>
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand">${escapeHtml(product.categoryLabel)}</span>
          <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">${escapeHtml(product.subcategory)}</span>
          ${product.isSampleData ? '<span class="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase text-white">Sample Entry</span>' : ''}
        </div>
        <h2 id="qvTitle" class="mt-3 text-xl font-extrabold text-ink">${escapeHtml(product.name)}</h2>
        <p class="mt-1 text-xs font-semibold text-slate-500">${escapeHtml(product.brand)}</p>
        <p class="mt-3 text-sm leading-6 text-muted">${escapeHtml(product.description)}</p>
        <div class="mt-4 rounded-xl bg-soft px-3.5 py-2.5 text-xs">
          <span class="font-semibold text-slate-500">Price status: </span>
          <span class="font-bold text-ink">${escapeHtml(priceInfo.text)}</span>
        </div>
      </div>
    </div>

    <div class="mt-6 border-t border-slate-100 pt-5">
      <h3 class="text-sm font-extrabold uppercase tracking-wider text-ink">Specifications</h3>
      <dl class="mt-3 grid gap-2 sm:grid-cols-2">
        ${specRows
          .map(
            ([key, value]) => `
          <div class="rounded-xl bg-soft px-3.5 py-2.5">
            <dt class="text-[11px] font-bold uppercase tracking-wider text-slate-500">${escapeHtml(key)}</dt>
            <dd class="mt-0.5 text-xs font-semibold text-ink">${escapeHtml(value)}</dd>
          </div>`
          )
          .join('')}
      </dl>
    </div>

    <div class="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
      <a href="${escapeHtml(amazon.url)}" target="_blank" rel="${escapeHtml(amazon.rel)}" class="inline-flex flex-1 items-center justify-center rounded-full bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark">
        ${escapeHtml(amazon.buttonLabel)} <span class="ml-1.5" aria-hidden="true">↗</span>
      </a>
      <a href="/product-reviews.html?product=${encodeURIComponent(product.id)}" class="inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-ink transition hover:border-brand hover:text-brand">
        Full Review &amp; Pros/Cons →
      </a>
    </div>
    <p class="mt-2 text-center text-[11px] text-slate-500">${escapeHtml(amazon.linkNote)}</p>
  `;

  modal.hidden = false;
  document.querySelector('#qvCloseBtn')?.focus();
}

function closeQuickView() {
  const modal = document.querySelector('#productQuickViewModal');
  if (modal) modal.hidden = true;
}

function syncCompareUI() {
  const ids = getCompareIds();
  const headerBadge = document.querySelector('#headerCompareBadge');
  const mobileBadge = document.querySelector('#mobileCompareBadge');

  [headerBadge, mobileBadge].forEach((badge) => {
    if (!badge) return;
    badge.textContent = String(ids.length);
    badge.classList.toggle('hidden', ids.length === 0);
  });

  document.querySelectorAll('[data-compare-toggle]').forEach((btn) => {
    const id = btn.dataset.compareToggle;
    const active = ids.includes(id);
    btn.setAttribute('aria-pressed', String(active));
    btn.textContent = active ? '✓ Added' : '+ Compare';
    btn.classList.toggle('border-brand', active);
    btn.classList.toggle('bg-teal-50', active);
    btn.classList.toggle('text-brand', active);
    btn.classList.toggle('border-slate-200', !active);
    btn.classList.toggle('text-slate-600', !active);
  });

  const bar = document.querySelector('#compareBar');
  const barItems = document.querySelector('#compareBarItems');
  if (!bar || !barItems) return;

  if (ids.length === 0 || window.location.pathname.includes('comparisons')) {
    bar.hidden = true;
    return;
  }

  barItems.innerHTML = ids
    .map((id) => {
      const product = getProductById(id);
      if (!product) return '';
      return `
        <span class="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-bold text-ink">
          <span class="max-w-[150px] truncate">${escapeHtml(product.name)}</span>
          <button type="button" data-compare-remove="${escapeHtml(id)}" aria-label="Remove ${escapeHtml(product.name)} from comparison" class="text-slate-400 hover:text-ink">✕</button>
        </span>`;
    })
    .join('');

  bar.hidden = false;
}

/**
 * Mounts shared header, footer, navigation dropdowns, quick-view modal, and compare bar.
 * @param {{ currentPage: string }} options
 */
export function initLayout({ currentPage }) {
  const headerSlot = document.querySelector('#site-header');
  const footerSlot = document.querySelector('#site-footer');

  if (headerSlot) headerSlot.innerHTML = renderHeader(currentPage);
  if (footerSlot) footerSlot.innerHTML = renderFooter();

  if (!document.querySelector('#productQuickViewModal')) {
    document.body.insertAdjacentHTML('beforeend', renderSharedOverlays());
  }

  // Mobile nav toggle
  const menuButton = document.querySelector('#menuButton');
  const mobileMenu = document.querySelector('#mobileMenu');
  menuButton?.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    if (mobileMenu) mobileMenu.hidden = expanded;
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.hidden = true;
      menuButton?.setAttribute('aria-expanded', 'false');
    });
  });

  // Desktop Categories dropdown
  const catBtn = document.querySelector('#categoriesMenuBtn');
  const catDropdown = document.querySelector('#categoriesDropdown');
  const catWrap = document.querySelector('#categoriesDropdownWrap');

  catBtn?.addEventListener('click', () => {
    const expanded = catBtn.getAttribute('aria-expanded') === 'true';
    catBtn.setAttribute('aria-expanded', String(!expanded));
    if (catDropdown) catDropdown.hidden = expanded;
  });

  document.addEventListener('click', (event) => {
    if (catWrap && catDropdown && !catWrap.contains(event.target)) {
      catDropdown.hidden = true;
      catBtn?.setAttribute('aria-expanded', 'false');
    }

    const quickViewBtn = event.target.closest('[data-quick-view]');
    if (quickViewBtn) {
      openQuickView(quickViewBtn.dataset.quickView);
      return;
    }

    const compareBtn = event.target.closest('[data-compare-toggle]');
    if (compareBtn) {
      const result = toggleCompareId(compareBtn.dataset.compareToggle);
      if (result.limitReached) {
        showToast('You can compare up to 3 products at once.');
      } else if (result.added) {
        showToast('Added to comparison.');
      } else {
        showToast('Removed from comparison.');
      }
      return;
    }

    const removeCompareBtn = event.target.closest('[data-compare-remove]');
    if (removeCompareBtn) {
      toggleCompareId(removeCompareBtn.dataset.compareRemove);
    }
  });

  document.querySelector('#qvCloseBtn')?.addEventListener('click', closeQuickView);
  document.querySelector('#productQuickViewModal')?.addEventListener('click', (event) => {
    if (event.target.id === 'productQuickViewModal') closeQuickView();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeQuickView();
      if (catDropdown) catDropdown.hidden = true;
      catBtn?.setAttribute('aria-expanded', 'false');
    }
  });

  document.querySelector('#compareBarClear')?.addEventListener('click', () => {
    clearCompareIds();
    showToast('Comparison list cleared.');
  });

  window.addEventListener('deskmodehub:compare-change', syncCompareUI);
  syncCompareUI();
}
