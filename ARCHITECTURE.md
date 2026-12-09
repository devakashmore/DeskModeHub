# DeskModeHub — Architecture, Developer & Version Control Guide

This document explains how **DeskModeHub** is structured, how data and UI components connect, how to debug common issues, and how to collaborate using Git and GitHub.

---

## 1. Tech Stack

- **HTML5**: 10 static multi-page entry points in the repository root.
- **Tailwind CSS v4**: Configured in `src/input.css` and compiled to `assets/css/output.css` via `@tailwindcss/cli`.
- **Vanilla JavaScript (ES Modules)**: Modular components and page controllers under `src/`.
- **Local JSON**: Product and guide data stored in `src/data/products.json` and `src/data/guides.json`.
- **Vite 6**: Multi-page bundler configured in `vite.config.js`, outputting the production site to `dist/`.

---

## 2. Project Structure

```text
DeskModeHub/
├── index.html                  # Page 1: Home (Hero, categories, featured gear, guides)
├── products.html               # Page 2: All Products (Full catalogue + search/filter/sort)
├── computer-mouse.html         # Page 3: Computer Mouse category
├── keyboards.html              # Page 4: Keyboards category
├── headphones.html             # Page 5: Headphones category
├── computer-accessories.html   # Page 6: Computer Accessories category
├── product-reviews.html        # Page 7: Individual Product Reviews & Specifications
├── comparisons.html            # Page 8: Interactive Side-by-Side Product Comparisons
├── buying-guides.html          # Page 9: Buying Guides & Checklists
├── about-contact.html          # Page 10: About, Affiliate Disclosure, Privacy & Contact
│
├── vite.config.js              # Registers all 10 HTML files for Vite production build
├── package.json                # npm scripts (dev, build, preview)
├── .gitignore                  # Ignores node_modules/, dist/, .DS_Store
│
├── public/
│   ├── favicon.svg             # Site favicon
│   └── images/                 # Local SVG illustrations (hero + 13 product images)
│
├── assets/
│   └── css/output.css          # Generated Tailwind CSS bundle (compiled from src/input.css)
│
└── src/
    ├── input.css               # Tailwind v4 theme tokens & custom utility rules
    ├── config/
    │   └── affiliate.js        # Amazon Associates settings & link resolution helper
    ├── data/
    │   ├── products.json       # Single source of truth for all product entries
    │   └── guides.json         # Single source of truth for buying guide articles
    ├── utils/
    │   └── catalog.js          # Filtering, sorting, HTML escaping & compare localStorage state
    ├── components/
    │   ├── layout.js           # Shared header, footer, mobile menu, quick-view modal, compare bar
    │   ├── productCard.js      # Reusable product card HTML renderer
    │   └── catalogView.js      # Shared search/filter/sort controller for catalogue pages
    └── pages/
        ├── home.js             # Entry script for index.html
        ├── catalogPage.js      # Shared entry script for products.html & all 4 category pages
        ├── reviews.js          # Entry script for product-reviews.html
        ├── comparisons.js      # Entry script for comparisons.html
        ├── guides.js           # Entry script for buying-guides.html
        └── about.js            # Entry script for about-contact.html
```

---

## 3. How the Pieces Connect

1. **Consistent Header & Footer (`src/components/layout.js`)**:
   - Every HTML page includes `<div id="site-header"></div>` and `<div id="site-footer"></div>`.
   - Each page's JS entry calls `initLayout({ currentPage: '...' })`, which injects the navbar, highlights the active page, mounts the mobile drawer, injects the Quick-View modal, and renders the floating Compare bar.
2. **Catalogue & Category Pages (`src/pages/catalogPage.js` + `src/components/catalogView.js`)**:
   - `products.html` and the 4 category pages share one controller (`catalogPage.js`).
   - Behavior is driven by `data-*` attributes on `<main id="main-content">`:
     - `data-page`: Highlights the active nav item (`products`, `mouse`, `keyboard`, `headphones`, `accessories`).
     - `data-category`: Locks the page to `'all'` or a specific category.
     - `data-filter-mode`: `'category'` (on `products.html`) or `'subcategory'` (on category pages).
3. **Comparison State (`src/utils/catalog.js`)**:
   - Selected product IDs (max 3) are persisted in `localStorage` under `deskmodehub_compare_ids`.
   - Toggling a product dispatches the `deskmodehub:compare-change` custom window event so the header badge, product card buttons, and floating compare bar stay in sync.

---

## 4. Data & Affiliate Rules

- **Product Schema (`src/data/products.json`)**:
  - Keep `isSampleData: true` and `priceVerified: false` (`price: null`) on unverified placeholder items.
  - Only set `priceVerified: true` and a numeric `price` after verifying the live listing.
  - Set `affiliateUrl` to your approved Amazon Associates Special Link once enrolled.
- **Affiliate Config (`src/config/affiliate.js`)**:
  - `isProgramActive` defaults to `false`.
  - `resolveAmazonLink(product)` ensures ordinary Amazon search URLs are never disguised as affiliate links and always attaches `rel="nofollow sponsored noopener noreferrer"` for affiliate links.

---

## 5. GitHub & Version Control Workflow

### What Is Tracked vs. Ignored
- **Tracked**: All `*.html`, `src/**`, `public/**`, `vite.config.js`, `package.json`, `package-lock.json`, and documentation (`README.md`, `ARCHITECTURE.md`).
- **Ignored (`.gitignore`)**: `node_modules/`, `dist/`, `.DS_Store`. Never commit `dist/` or `node_modules/`.
- **Note on `assets/css/output.css`**: Generated during `npm run dev` / `npm run build`. Keep it in sync by running `npm run build` before committing CSS or template changes.

### Recommended Branching & Commit Convention
- Create feature/fix branches from `main`:
  - `feat/add-verified-mice`
  - `fix/comparison-table-mobile-scroll`
  - `docs/update-affiliate-config`
- Use clear imperative commit messages:
  - `feat: add verified Logitech mouse specs to products.json`
  - `fix: close categories dropdown on Escape key`
  - `docs: document catalogView data attributes`

### Pre-Push Checklist for Developers
1. Run `npm run build` and confirm **0 errors** and that all 10 HTML pages appear in `dist/`.
2. Run `npm run preview` and spot-check:
   - Desktop dropdown + mobile navigation menu
   - Search, category/subcategory filters, and sort dropdown
   - Quick View modal + Product Reviews (`?product=...`)
   - Comparisons page (`comparisons.html`) and floating compare bar
   - Browser DevTools Console (ensure 0 errors and 0 404s)
3. Verify no unverified prices, fake ratings, or unapproved affiliate tags were committed.

---

## 6. Quick Bug-Fixing Guide

| Symptom | Where to Look |
| :--- | :--- |
| A new HTML page is missing from `dist/` after build | Add the HTML file to `build.rollupOptions.input` in `vite.config.js`. |
| Header/footer missing or wrong active link highlighted | Check `#site-header` / `#site-footer` in the HTML file and `currentPage` passed to `initLayout()`. |
| Category page shows wrong products | Check `data-category` and `data-filter-mode` on `<main id="main-content">`, and verify `category` / `subcategory` values in `src/data/products.json`. |
| New Tailwind classes are not applying | Ensure `npm run dev` (which runs `watch:css`) or `npm run build` (`build:css`) ran after editing HTML/JS. |
| Product image fails to load | Confirm the image exists in `public/images/...` and the `image` path in `products.json` starts with `/images/...`. |
| Affiliate button still says "Search on Amazon" | Check `affiliateUrl` on the product in `products.json` or `isProgramActive` / `associateTag` in `src/config/affiliate.js`. |
