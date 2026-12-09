const products = [
  {
    name: "Wireless Ergonomic Mouse",
    category: "mouse",
    type: "COMPUTER MOUSE",
    description: "A comfortable wireless mouse is a useful everyday upgrade for work, study and browsing.",
    features: ["Wireless connectivity", "Comfort-focused shape", "Useful for everyday work"],
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=85",
    alt: "Computer mouse on a desk",
    amazonUrl: "https://www.amazon.in/s?k=wireless+ergonomic+mouse"
  },
  {
    name: "Mechanical Keyboard",
    category: "keyboard",
    type: "KEYBOARD",
    description: "Mechanical keyboards offer a distinct typing feel, with switch options for different preferences.",
    features: ["Different switch types", "Tactile typing options", "Available in multiple layouts"],
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=85",
    alt: "Mechanical computer keyboard",
    amazonUrl: "https://www.amazon.in/s?k=mechanical+keyboard"
  },
  {
    name: "Over-Ear Headphones",
    category: "audio",
    type: "AUDIO ACCESSORY",
    description: "Over-ear headphones can be useful for focused work, calls, entertainment and listening.",
    features: ["Over-ear design", "Wired and wireless options", "Check microphone needs"],
    image: "https://images.unsplash.com/photo-1509918967342-6f1f9a8a7f4f?auto=format&fit=crop&w=900&q=85",
    alt: "Over-ear headphones",
    amazonUrl: "https://www.amazon.in/s?k=over+ear+headphones"
  }
];

const productGrid = document.querySelector("#productGrid");
const searchInput = document.querySelector("#productSearch");
const emptyState = document.querySelector("#emptyState");
const filterButtons = [...document.querySelectorAll(".filter-button")];
let activeFilter = "all";

function productCard(product) {
  return `
    <article class="product-card overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div class="relative bg-slate-100">
        <img class="h-56 w-full object-cover" src="${product.image}" alt="${product.alt}" loading="lazy">
        <span class="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-extrabold tracking-widest text-brand">${product.type}</span>
      </div>
      <div class="p-5">
        <h3 class="text-lg font-extrabold text-ink">${product.name}</h3>
        <p class="mt-2 min-h-[72px] text-sm leading-6 text-muted">${product.description}</p>
        <ul class="mt-4 space-y-2">
          ${product.features.map(feature => `<li class="flex gap-2 text-xs font-medium text-slate-600"><span class="text-brand">✓</span>${feature}</li>`).join("")}
        </ul>
        <a class="mt-6 inline-flex w-full items-center justify-center rounded-full bg-brand px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
           href="${product.amazonUrl}" target="_blank" rel="nofollow sponsored noopener noreferrer">
          Search on Amazon <span class="ml-2">↗</span>
        </a>
        <p class="mt-2 text-center text-[10px] text-slate-400">Example search link — affiliate link not added yet</p>
      </div>
    </article>`;
}

function renderProducts() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const filtered = products.filter(product => {
    const matchesCategory = activeFilter === "all" || product.category === activeFilter;
    const searchable = `${product.name} ${product.description} ${product.type} ${product.features.join(" ")}`.toLowerCase();
    return matchesCategory && searchable.includes(query);
  });
  productGrid.innerHTML = filtered.map(productCard).join("");
  emptyState.classList.toggle("hidden", filtered.length > 0);
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle("bg-ink", selected);
      item.classList.toggle("text-white", selected);
      item.classList.toggle("border", !selected);
      item.classList.toggle("border-slate-200", !selected);
      item.classList.toggle("bg-white", !selected);
      item.classList.toggle("text-slate-600", !selected);
    });
    renderProducts();
  });
});

document.querySelectorAll("[data-category-link]").forEach(link => {
  link.addEventListener("click", () => {
    activeFilter = link.dataset.categoryLink;
    const matchingButton = filterButtons.find(button => button.dataset.filter === activeFilter);
    matchingButton?.click();
  });
});

searchInput?.addEventListener("input", renderProducts);

const menuButton = document.querySelector("#menuButton");
const mobileMenu = document.querySelector("#mobileMenu");
menuButton?.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  mobileMenu.hidden = isExpanded;
});
mobileMenu?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mobileMenu.hidden = true;
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

renderProducts();