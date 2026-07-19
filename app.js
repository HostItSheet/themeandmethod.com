const header = document.querySelector('[data-header]');
const productGrid = document.querySelector('[data-products]');
const filters = document.querySelectorAll('[data-filter]');
const productCount = document.querySelector('[data-product-count]');

document.querySelector('[data-year]').textContent = new Date().getFullYear();

const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -25px' })
  : null;

function observeReveals(scope = document) {
  scope.querySelectorAll('.reveal:not([data-observed])').forEach((element, index) => {
    element.dataset.observed = 'true';
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add('is-visible');
  });
}

function appendText(parent, tag, text, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

function createProductCard(product, index) {
  const article = document.createElement('article');
  article.className = 'product-card reveal';
  article.dataset.category = product.categories.join(' ');

  const imageLink = document.createElement('a');
  imageLink.className = 'product-image';
  imageLink.href = product.url;
  imageLink.target = '_blank';
  imageLink.rel = 'noreferrer';
  imageLink.setAttribute('aria-label', `View ${product.name} on Etsy`);

  const image = document.createElement('img');
  image.src = product.image;
  image.alt = `${product.name} product preview`;
  image.loading = index < 3 ? 'eager' : 'lazy';
  image.decoding = 'async';
  imageLink.append(image);
  appendText(imageLink, 'span', '↗', 'product-arrow').setAttribute('aria-hidden', 'true');
  article.append(imageLink);

  const meta = document.createElement('div');
  meta.className = 'product-meta';
  appendText(meta, 'span', `Theme: ${product.theme} · ${product.label}`);
  appendText(meta, 'span', product.format);
  article.append(meta);

  const heading = document.createElement('h3');
  const titleLink = document.createElement('a');
  titleLink.href = product.url;
  titleLink.target = '_blank';
  titleLink.rel = 'noreferrer';
  titleLink.textContent = product.name;
  heading.append(titleLink);
  article.append(heading);
  appendText(article, 'p', product.description);

  return article;
}

function wireFilters() {
  filters.forEach((filter) => {
    filter.addEventListener('click', () => {
      filters.forEach((item) => item.classList.remove('is-active'));
      filter.classList.add('is-active');
      const value = filter.dataset.filter;
      productGrid.querySelectorAll('[data-category]').forEach((product) => {
        const categories = product.dataset.category.split(' ');
        product.classList.toggle('is-hidden', value !== 'all' && !categories.includes(value));
      });
    });
  });
}

async function loadProducts() {
  try {
    const response = await fetch('products.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Product catalogue returned ${response.status}`);
    const catalogue = await response.json();
    if (!Array.isArray(catalogue.products) || !catalogue.products.length) throw new Error('Product catalogue is empty');

    const fragment = document.createDocumentFragment();
    catalogue.products.forEach((product, index) => fragment.append(createProductCard(product, index)));
    productGrid.replaceChildren(fragment);
    productCount.textContent = catalogue.products.length;
    observeReveals(productGrid);
  } catch (error) {
    console.warn('Using the embedded product catalogue.', error);
  }
}

observeReveals();
wireFilters();
loadProducts();
