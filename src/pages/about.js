/**
 * Entry script for About & Contact (`about-contact.html`).
 * Populates the affiliate disclosure status from `src/config/affiliate.js`
 * and validates the static contact form with a pre-filled `mailto:` fallback.
 */
import { initLayout } from '../components/layout.js';
import { affiliateConfig } from '../config/affiliate.js';
import { escapeHtml } from '../utils/catalog.js';

initLayout({ currentPage: 'about' });

const disclosureBox = document.querySelector('#aboutAffiliateBox');
if (disclosureBox) {
  disclosureBox.innerHTML = `
    <p class="text-sm leading-7 text-slate-700">${escapeHtml(affiliateConfig.disclosureFull)}</p>
    <p class="mt-3 text-sm leading-7 text-slate-700">
      <strong>Amazon Associates Status:</strong>
      ${
        affiliateConfig.isProgramActive
          ? `Active (${escapeHtml(affiliateConfig.marketplaceName)}).`
          : 'Not active yet — product links currently act as placeholder Amazon search links until approved Associates Special Links are configured.'
      }
    </p>
  `;
}

const contactForm = document.querySelector('#contactForm');
const contactStatus = document.querySelector('#contactFormStatus');

contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(contactForm);
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const topic = String(formData.get('topic') || '').trim();
  const message = String(formData.get('message') || '').trim();

  if (!name || !email || !message) {
    if (contactStatus) {
      contactStatus.className =
        'mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800';
      contactStatus.textContent = 'Please complete your name, email address, and message before submitting.';
      contactStatus.classList.remove('hidden');
    }
    return;
  }

  const mailtoSubject = encodeURIComponent(`[DeskModeHub] ${topic || 'General Inquiry'} from ${name}`);
  const mailtoBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  const mailtoHref = `mailto:hello@deskmodehub.example?subject=${mailtoSubject}&body=${mailtoBody}`;

  if (contactStatus) {
    contactStatus.className =
      'mt-4 rounded-xl border border-teal-200 bg-teal-50 px-4 py-4 text-xs leading-5 text-slate-800';
    contactStatus.innerHTML = `
      <strong class="font-extrabold text-brand">Message validated!</strong>
      Because DeskModeHub is a static website with no backend mail server, form messages are not sent automatically.
      <a href="${mailtoHref}" class="ml-1 font-extrabold text-brand underline">Open in your email app →</a>
    `;
    contactStatus.classList.remove('hidden');
  }
  contactForm.reset();
});
