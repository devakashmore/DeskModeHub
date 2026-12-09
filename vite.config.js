import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/**
 * Vite Multi-Page Application (MPA) configuration.
 * Every standalone HTML page in the root directory must be listed under
 * `build.rollupOptions.input` so `npm run build` bundles all 10 pages into `dist/`.
 */
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        products: resolve(__dirname, 'products.html'),
        computerMouse: resolve(__dirname, 'computer-mouse.html'),
        keyboards: resolve(__dirname, 'keyboards.html'),
        headphones: resolve(__dirname, 'headphones.html'),
        computerAccessories: resolve(__dirname, 'computer-accessories.html'),
        productReviews: resolve(__dirname, 'product-reviews.html'),
        comparisons: resolve(__dirname, 'comparisons.html'),
        buyingGuides: resolve(__dirname, 'buying-guides.html'),
        aboutContact: resolve(__dirname, 'about-contact.html'),
      },
    },
  },
});
