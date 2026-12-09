/**
 * Configurable Amazon Associates & link resolution settings.
 *
 * IMPORTANT:
 * - Keep `isProgramActive` as `false` and `associateTag` empty until your
 *   Amazon Associates account is approved.
 * - Never present ordinary Amazon search URLs as affiliate links.
 * - Populate `product.affiliateUrl` in `src/data/products.json` with your
 *   approved Special Links once enrolled.
 */
export const affiliateConfig = {
  isProgramActive: false,
  marketplaceName: 'Amazon.in',
  marketplaceDomain: 'https://www.amazon.in',
  associateTag: '',
  disclosureShort:
    'As an Amazon Associate I earn from qualifying purchases. (Applies once enrolled in Amazon Associates.)',
  disclosureFull:
    'DeskModeHub is an independent workspace gear resource. When Amazon Associates links are active and clearly marked, qualifying purchases made through approved affiliate links may earn a commission at no extra cost to you. Ordinary Amazon search or reference URLs are placeholders and are never presented as affiliate links.',
};

/**
 * Resolves the outbound Amazon link and appropriate disclosure notice for a product.
 * @param {object} product
 * @returns {{ url: string, isAffiliate: boolean, buttonLabel: string, linkNote: string, rel: string }}
 */
export function resolveAmazonLink(product) {
  const affiliateUrl = (product?.affiliateUrl || '').trim();
  const amazonUrl = (product?.amazonUrl || '').trim();

  if (affiliateUrl) {
    return {
      url: affiliateUrl,
      isAffiliate: true,
      buttonLabel: 'Check Price on Amazon',
      linkNote: 'Affiliate link — qualifying purchases may earn a commission at no extra cost to you.',
      rel: 'nofollow sponsored noopener noreferrer',
    };
  }

  if (affiliateConfig.isProgramActive && affiliateConfig.associateTag && amazonUrl && !amazonUrl.includes('/s?')) {
    const separator = amazonUrl.includes('?') ? '&' : '?';
    return {
      url: `${amazonUrl}${separator}tag=${encodeURIComponent(affiliateConfig.associateTag)}`,
      isAffiliate: true,
      buttonLabel: 'Check Price on Amazon',
      linkNote: 'Affiliate link — qualifying purchases may earn a commission at no extra cost to you.',
      rel: 'nofollow sponsored noopener noreferrer',
    };
  }

  return {
    url: amazonUrl || `${affiliateConfig.marketplaceDomain}/s?k=${encodeURIComponent(product?.name || 'desk accessories')}`,
    isAffiliate: false,
    buttonLabel: 'Search on Amazon',
    linkNote: 'Placeholder Amazon search link — approved affiliate link not added yet.',
    rel: 'nofollow noopener noreferrer',
  };
}
