/**
 * Entry script for Comparisons (`comparisons.html`).
 * Reads initial comparison IDs in priority order:
 * 1) URL `?ids=id1,id2,id3` (used by category page "Compare all ..." links)
 * 2) Browser `localStorage` (`deskmodehub_compare_ids`)
 * 3) Default pair from `src/data/products.json`
 */
import { initLayout } from '../components/layout.js';
import { affiliateConfig, resolveAmazonLink } from '../config/affiliate.js';
import {
  escapeHtml,
  formatProductPrice,
  getCompareIds,
  getProductById,
  products,
  setCompareIds,
} from '../utils/catalog.js';

initLayout({ currentPage: 'comparisons' });

const slotSelects = [
  document.querySelector('#compareSlot0'),
  document.querySelector('#compareSlot1'),
  document.querySelector('#compareSlot2'),
];
const diffOnlyToggle = document.querySelector('#diffOnlyToggle');
const tableContainer = document.querySelector('#comparisonTableWrap');
const presetButtons = [...document.querySelectorAll('[data-compare-preset]')];
const clearAllBtn = document.querySelector('#clearComparePageBtn');
const disclosureSlot = document.querySelector('#compareDisclosure');

if (disclosureSlot) {
  disclosureSlot.innerHTML = `
    <p class="text-xs leading-5 text-slate-600">
      <strong class="font-bold text-ink">Comparison Transparency:</strong>
      ${escapeHtml(affiliateConfig.disclosureFull)}
    </p>
  `;
}

// Determine initial selected items: URL ?ids=a,b -> localStorage -> default pair
const urlParams = new URLSearchParams(window.location.search);
const urlIds = (urlParams.get('ids') || '')
  .split(',')
  .map((s) => s.trim())
  .filter((id) => getProductById(id));

let selectedIds = urlIds.length > 0 ? urlIds.slice(0, 3) : getCompareIds();
if (selectedIds.length === 0) {
  selectedIds = [products[0]?.id, products[1]?.id].filter(Boolean);
}

function populateSelects() {
  const optionsHtml = products
    .map(
      (p) =>
        `<option value="${escapeHtml(p.id)}">${escapeHtml(p.categoryLabel)} — ${escapeHtml(p.name)}</option>`
    )
    .join('');

  slotSelects.forEach((select, idx) => {
    if (!select) return;
    const emptyOption = idx === 2 ? '<option value="">None (2-product comparison)</option>' : '<option value="">Select product...</option>';
    select.innerHTML = emptyOption + optionsHtml;
    select.value = selectedIds[idx] || '';
  });
}

function renderComparisonTable() {
  if (!tableContainer) return;
  const activeProducts = selectedIds.map((id) => getProductById(id)).filter(Boolean);

  if (activeProducts.length < 2) {
    tableContainer.innerHTML = `
      <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-muted">
        Select at least <strong>two products</strong> above (or choose a category preset) to compare specifications and features side by side.
      </div>
    `;
    return;
  }

  const diffOnly = Boolean(diffOnlyToggle?.checked);

  // Collect union of all specification keys
  const allSpecKeys = [];
  activeProducts.forEach((prod) => {
    Object.keys(prod.specifications || {}).forEach((key) => {
      if (!allSpecKeys.includes(key)) allSpecKeys.push(key);
    });
  });

  const rows = [
    {
      label: 'Category',
      values: activeProducts.map((p) => p.categoryLabel),
    },
    {
      label: 'Subcategory',
      values: activeProducts.map((p) => p.subcategory),
    },
    {
      label: 'Brand',
      values: activeProducts.map((p) => p.brand),
    },
    {
      label: 'Data Status',
      values: activeProducts.map((p) => (p.isSampleData ? 'Sample Placeholder' : 'Verified Entry')),
    },
    {
      label: 'Price',
      values: activeProducts.map((p) => formatProductPrice(p).text),
    },
    ...allSpecKeys.map((specKey) => ({
      label: specKey,
      values: activeProducts.map((p) => p.specifications?.[specKey] || 'Not specified'),
    })),
    {
      label: 'Key Strengths (Pros)',
      isList: true,
      values: activeProducts.map((p) => p.pros || []),
    },
    {
      label: 'Considerations (Cons)',
      isList: true,
      values: activeProducts.map((p) => p.cons || []),
    },
  ];

  const filteredRows = diffOnly
    ? rows.filter((row) => {
        if (row.isList) return true;
        return new Set(row.values.map((v) => String(v).toLowerCase())).size > 1;
      })
    : rows;

  tableContainer.innerHTML = `
    <div class="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
      <table class="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr class="border-b border-slate-200 bg-soft/70">
            <th scope="col" class="w-48 px-5 py-5 align-top text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Feature / Spec
            </th>
            ${activeProducts
              .map((product) => {
                const amazon = resolveAmazonLink(product);
                return `
                  <th scope="col" class="px-5 py-5 align-top">
                    <div class="flex flex-col gap-3">
                      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.alt)}" width="300" height="200" class="h-36 w-full rounded-xl border border-slate-200 bg-soft object-cover">
                      <div class="text-base font-extrabold text-ink">${escapeHtml(product.name)}</div>
                      <div class="flex flex-wrap gap-2">
                        <a href="${escapeHtml(amazon.url)}" target="_blank" rel="${escapeHtml(amazon.rel)}" class="inline-flex items-center rounded-full bg-brand px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-brand-dark">
                          ${escapeHtml(amazon.buttonLabel)} ↗
                        </a>
                        <a href="/product-reviews.html?product=${encodeURIComponent(product.id)}" class="inline-flex items-center rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-bold text-ink transition hover:border-brand hover:text-brand">
                          Review
                        </a>
                      </div>
                      <span class="text-[11px] font-normal text-slate-500">${escapeHtml(amazon.linkNote)}</span>
                    </div>
                  </th>
                `;
              })
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${filteredRows
            .map(
              (row, index) => `
            <tr class="${index % 2 === 0 ? 'bg-white' : 'bg-soft/45'} border-b border-slate-100 last:border-b-0">
              <th scope="row" class="px-5 py-4 align-top font-bold text-ink">${escapeHtml(row.label)}</th>
              ${row.values
                .map((val) => {
                  if (row.isList) {
                    return `
                      <td class="px-5 py-4 align-top text-xs leading-5 text-slate-700">
                        <ul class="space-y-1.5">
                          ${val.map((item) => `<li>• ${escapeHtml(item)}</li>`).join('')}
                        </ul>
                      </td>`;
                  }
                  return `<td class="px-5 py-4 align-top text-slate-700">${escapeHtml(val)}</td>`;
                })
                .join('')}
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

slotSelects.forEach((select) => {
  select?.addEventListener('change', () => {
    selectedIds = slotSelects
      .map((s) => s?.value || '')
      .filter((val, idx, arr) => val && arr.indexOf(val) === idx);
    setCompareIds(selectedIds);
    populateSelects();
    renderComparisonTable();
  });
});

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.comparePreset;
    const matches = products.filter((p) => p.category === cat).slice(0, 3).map((p) => p.id);
    selectedIds = matches;
    setCompareIds(selectedIds);
    populateSelects();
    renderComparisonTable();
  });
});

diffOnlyToggle?.addEventListener('change', renderComparisonTable);

clearAllBtn?.addEventListener('click', () => {
  selectedIds = [];
  setCompareIds([]);
  populateSelects();
  renderComparisonTable();
});

populateSelects();
renderComparisonTable();
