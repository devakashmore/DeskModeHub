# DeskModeHub — 10-Page Static Amazon Affiliate Website

A complete, responsive 10-page static affiliate website built with **HTML5**, **Tailwind CSS v4**, **Vanilla JavaScript**, **Local JSON**, and **Vite**.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Install & Run Locally

```bash
npm install
npm run dev
```

Vite prints a local URL (typically `http://localhost:5173`). Open it in your browser.

## Production Build & Preview

```bash
npm run build
npm run preview
```

The production multi-page bundle is generated in the `dist/` folder.

## Website Pages (10 Pages)
1. `index.html` — Home (Hero, categories, featured products, latest buying guides)
2. `products.html` — All Products (Search, category filters, sort by price/popularity/name)
3. `computer-mouse.html` — Computer Mouse (Wireless, ergonomic, gaming)
4. `keyboards.html` — Keyboards (Mechanical, wireless, gaming)
5. `headphones.html` — Headphones (Wireless, gaming, office)
6. `computer-accessories.html` — Computer Accessories (USB hubs, laptop stands, webcams, cable management)
7. `product-reviews.html` — Product Reviews (Individual product specs, pros/cons, review notes)
8. `comparisons.html` — Comparisons (Side-by-side comparison table & difference highlighter)
9. `buying-guides.html` — Buying Guides (Category filters, search, actionable workspace guides)
10. `about-contact.html` — About & Contact (Editorial standards, affiliate disclosure, privacy notice, contact form)

## Project Structure
- `src/data/products.json` — Reusable JSON product catalogue (sample entries clearly marked)
- `src/data/guides.json` — Reusable JSON buying guides content
- `src/config/affiliate.js` — Configurable Amazon Associates & link resolution helpers
- `src/components/` — Reusable header/footer layout (`layout.js`), product cards (`productCard.js`), catalogue view (`catalogView.js`)
- `src/pages/` — Page-specific entry scripts
- `public/images/` — Optimized local SVG product and workspace illustrations

For a complete architecture breakdown, bug-fixing table, and GitHub version control workflow, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## Before Publishing
1. Replace sample product details, specifications, and `price` fields in `src/data/products.json` with verified product data.
2. Update `src/config/affiliate.js` (`isProgramActive`, `associateTag`) and add approved Amazon Associates Special Links to `affiliateUrl` in `src/data/products.json`.
3. Replace the placeholder email address (`hello@deskmodehub.example`) in `about-contact.html` and `src/pages/about.js` with your real contact email.
4. Review the current Amazon Associates Program Operating Agreement for your marketplace before publishing.
