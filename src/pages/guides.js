/**
 * Entry script for Buying Guides (`buying-guides.html`).
 * Renders guides from `src/data/guides.json` with category filter pills and keyword search.
 */
import { initLayout } from '../components/layout.js';
import { escapeHtml, guides } from '../utils/catalog.js';

initLayout({ currentPage: 'guides' });

const guidesList = document.querySelector('#guidesList');
const guideSearch = document.querySelector('#guideSearch');
const filterButtons = [...document.querySelectorAll('.guide-filter-btn')];

let activeCategory = 'all';

function renderGuides() {
  if (!guidesList) return;
  const query = (guideSearch?.value || '').trim().toLowerCase();

  const filtered = guides.filter((guide) => {
    const matchesCat = activeCategory === 'all' || guide.category === activeCategory;
    if (!matchesCat) return false;
    if (!query) return true;
    const text = [
      guide.title,
      guide.category,
      guide.summary,
      ...guide.takeaways,
      ...guide.sections.map((s) => `${s.heading} ${s.body}`),
    ]
      .join(' ')
      .toLowerCase();
    return text.includes(query);
  });

  if (filtered.length === 0) {
    guidesList.innerHTML = `
      <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-muted">
        No buying guides match your filter. Try clearing the search box.
      </div>
    `;
    return;
  }

  guidesList.innerHTML = filtered
    .map(
      (guide) => `
      <article id="${escapeHtml(guide.id)}" class="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="rounded-full bg-teal-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand">${escapeHtml(guide.category)}</span>
            <span class="text-xs font-semibold text-slate-500">${escapeHtml(guide.readTime)}</span>
          </div>
          <a href="${escapeHtml(guide.categoryPage)}" class="text-xs font-extrabold text-brand hover:text-brand-dark">
            Browse ${escapeHtml(guide.category)} →
          </a>
        </div>

        <h2 class="mt-4 text-2xl font-extrabold tracking-tight text-ink">${escapeHtml(guide.title)}</h2>
        <p class="mt-2.5 text-sm leading-7 text-muted sm:text-base">${escapeHtml(guide.summary)}</p>

        <div class="mt-6 rounded-2xl bg-soft p-5">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-ink">Key Takeaways</h3>
          <ul class="mt-3 grid gap-2.5 sm:grid-cols-2">
            ${guide.takeaways
              .map(
                (point) => `
              <li class="flex items-start gap-2 text-xs leading-5 text-slate-700 sm:text-sm">
                <span class="mt-0.5 font-extrabold text-brand" aria-hidden="true">✓</span>
                <span>${escapeHtml(point)}</span>
              </li>`
              )
              .join('')}
          </ul>
        </div>

        <div class="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          ${guide.sections
            .map(
              (section) => `
            <div class="rounded-2xl border border-slate-100 bg-[#fbfcfc] p-4">
              <h3 class="text-sm font-extrabold text-ink">${escapeHtml(section.heading)}</h3>
              <p class="mt-2 text-xs leading-6 text-muted sm:text-sm">${escapeHtml(section.body)}</p>
            </div>`
            )
            .join('')}
        </div>
      </article>
    `
    )
    .join('');
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCategory = btn.dataset.guideFilter || 'all';
    filterButtons.forEach((item) => {
      const selected = item === btn;
      item.setAttribute('aria-pressed', String(selected));
      item.classList.toggle('bg-ink', selected);
      item.classList.toggle('text-white', selected);
      item.classList.toggle('bg-white', !selected);
      item.classList.toggle('text-slate-600', !selected);
      item.classList.toggle('border-slate-200', !selected);
    });
    renderGuides();
  });
});

guideSearch?.addEventListener('input', renderGuides);
renderGuides();
