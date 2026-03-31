// ========== STATE ==========
let currentView = 'home'; // 'home' or category id
let cart = JSON.parse(localStorage.getItem('vicon_cart') || '[]'); // Step 10: Cart persistence

// ========== DOM REFS ==========
const lineupGrid = document.getElementById('lineup-grid');
const categoryDetail = document.getElementById('category-detail');
const productGrid = document.getElementById('product-grid');
const categoryHeader = document.getElementById('category-header');
const resultsCount = document.getElementById('results-count');
const sortSelect = document.getElementById('sort-select');
const cartCountEl = document.getElementById('cart-count');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');
const searchInput = document.getElementById('search-input');

// ========== PLACEHOLDER SVG (Step 1) ==========
const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;

function makePlaceholderHTML(label, model) {
  return `<div class="w-full h-full flex flex-col items-center justify-center img-placeholder"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span class="placeholder-brand">VICON</span><span class="placeholder-model">${model || label}</span></div>`;
}

// ========== LINEUP CARD CONFIG ==========
// Step 5: Category-specific tint backgrounds
const LINEUP_TINTS = {
  'next': 'bg-white',
  'roughneck-ai': 'bg-white',
  'roughneck': 'bg-white',
  'unified-reader': 'bg-white',
  'accessories': 'bg-white',
  'valerus': 'bg-white',
};

const LINEUP_CARDS = [
  {
    id: 'next',
    name: 'NEXT Cameras',
    category: 'MODULAR PLATFORM',
    image: IMG_BASE + 'NEXT-SENSOR.png',
  },
  {
    id: 'roughneck-ai',
    name: 'Roughneck AI',
    category: 'AI CAMERAS',
    image: IMG_BASE + 'V200XD.png',
  },
  {
    id: 'roughneck',
    name: 'Roughneck',
    category: 'STANDARD CAMERAS',
    image: IMG_BASE + 'V210XD.png',
  },
  {
    id: 'unified-reader',
    name: 'Unified Reader',
    category: 'ACCESS CONTROL',
    image: IMG_BASE + 'VAX-300R.png',
  },
  {
    id: 'accessories',
    name: 'Accessories',
    category: 'MOUNTS & ACCESSORIES',
    image: IMG_BASE + 'FMC-RK2.png',
  },
  {
    id: 'valerus',
    name: 'Valerus Hardware',
    category: 'RECORDING SERVERS',
    image: IMG_BASE + 'FMC-RK2.png',
  },
  {
    id: 'roughneck-ai',
    name: 'AI PTZ Camera',
    category: 'AUTO TRACKING',
    image: IMG_BASE + 'V2002D-PTZ.png',
  },
  {
    id: 'valerus',
    name: 'Valerus VMS',
    category: 'SOFTWARE',
    image: IMG_BASE + 'FMC-RK2.png',
  },
];

// ========== INIT ==========
function init() {
  renderLineupGrid();
  bindEvents();
  initTabs();
  initScrollReveal();
  handleVideoFallbacks();
  updateCartBadge(); // Step 10: Restore cart badge on load
}

// ========== TAB NAVIGATION ==========
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });
}

function setActiveTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.dataset.tab === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// ========== SKELETON CARDS (Step 7) ==========
function renderSkeletonCards(count) {
  let html = '';
  for (let i = 0; i < count; i++) {
    html += `
      <div class="skeleton-card">
        <div class="p-6"><div class="skeleton-pulse w-full aspect-square rounded-xl"></div></div>
        <div class="p-5 space-y-3">
          <div class="skeleton-pulse h-4 w-3/4 rounded"></div>
          <div class="skeleton-pulse h-3 w-1/2 rounded"></div>
          <div class="skeleton-pulse h-4 w-1/3 rounded mt-2"></div>
          <div class="skeleton-pulse h-10 w-full rounded-full mt-4"></div>
        </div>
      </div>`;
  }
  return html;
}

// ========== LINEUP GRID (Explore Our Lineup) ==========
function renderLineupGrid() {
  lineupGrid.innerHTML = LINEUP_CARDS.map(card => {
    const tintClass = LINEUP_TINTS[card.id] || 'bg-gray-50';
    return `
    <div class="lineup-card group bg-white rounded-3xl overflow-hidden shadow-sm cursor-pointer" onclick="scrollToCategory('${card.id}')">
      <div class="aspect-[4/3] overflow-hidden ${tintClass} flex items-center justify-center p-6 md:p-8">
        <img
          src="${card.image}"
          alt="${card.name}"
          class="lineup-img max-h-full max-w-full object-contain drop-shadow-2xl"
          loading="lazy"
          onerror="this.onerror=null;this.parentElement.innerHTML=makePlaceholderHTML('${card.name}', '${card.category}')"
        >
      </div>
      <div class="p-5">
        <h4 class="font-bold text-base text-gray-900 group-hover:text-[#00b4d8] transition-colors">${card.name}</h4>
        <p class="text-xs text-gray-400 uppercase tracking-wider mt-1 font-medium">${card.category}</p>
      </div>
    </div>
  `}).join('');
}

// ========== CATEGORY DETAIL VIEW ==========
function scrollToCategory(catId) {
  currentView = catId;
  setActiveTab(catId);
  // Hide homepage sections
  document.querySelectorAll('.homepage-section').forEach(el => el.classList.add('hidden'));
  // Show category detail
  categoryDetail.classList.remove('hidden');

  // Step 7: Show skeleton cards briefly
  productGrid.innerHTML = renderSkeletonCards(8);

  renderCategoryDetail(catId);
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHomepage() {
  currentView = 'home';
  setActiveTab('home');
  document.querySelectorAll('.homepage-section').forEach(el => el.classList.remove('hidden'));
  categoryDetail.classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Make these available globally
window.scrollToCategory = scrollToCategory;
window.showHomepage = showHomepage;
window.makePlaceholderHTML = makePlaceholderHTML;

function scrollToCTA() {
  const cta = document.getElementById('cta-section');
  if (cta) {
    // If we're on a category page, go back to homepage first
    if (currentView !== 'home') {
      showHomepage();
    }
    setTimeout(() => {
      cta.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }
}
window.scrollToCTA = scrollToCTA;

function renderCategoryDetail(catId) {
  const cat = CATEGORIES.find(c => c.id === catId);
  const hero = HERO_CONFIG[catId];
  if (!cat || !hero) return;

  // Build video/image background
  let mediaBg = '';
  if (hero.video) {
    mediaBg = `
      <video autoplay muted loop playsinline class="absolute inset-0 w-full h-full object-cover opacity-40"
        ${hero.poster ? 'poster="' + hero.poster + '"' : ''}>
        <source src="${hero.video}" type="video/mp4">
        ${hero.videoAlt ? '<source src="' + hero.videoAlt + '" type="video/quicktime">' : ''}
      </video>`;
  } else if (hero.bgImage) {
    mediaBg = `<div class="absolute inset-0 bg-cover bg-center opacity-30" style="background-image: url('${hero.bgImage}')"></div>`;
  }

  // Build highlights bar
  const highlightsHtml = hero.highlights ? `
    <div class="category-hero__highlights">
      ${hero.highlights.map(h => `<div class="category-hero__highlight"><span>${h}</span></div>`).join('')}
    </div>` : '';

  // Build product image
  const productImgHtml = hero.productImage ? `
    <div class="category-hero__product">
      <img src="${hero.productImage}" alt="${cat.name}" loading="eager"
        onerror="this.style.display='none'">
    </div>` : '';

  categoryHeader.innerHTML = `
    <div class="category-hero relative rounded-3xl overflow-hidden mb-8">
      <!-- Gradient base -->
      <div class="absolute inset-0" style="background: ${hero.gradient}"></div>
      <!-- Video or Image layer -->
      ${mediaBg}
      <!-- Dark overlays -->
      <div class="absolute inset-0 bg-gradient-to-r from-navy-900/90 via-navy-900/60 to-transparent"></div>
      <div class="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-transparent to-navy-900/30"></div>

      <!-- Content -->
      <div class="category-hero__inner">
        <div class="category-hero__content">
          <span class="inline-block bg-vicon-cyan/20 text-vicon-cyan border border-vicon-cyan/30 text-[11px] font-bold uppercase tracking-[0.15em] px-4 py-1.5 rounded-full backdrop-blur mb-5">${hero.eyebrow || cat.name}</span>
          <h2 class="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-[1.08] mb-4">${hero.headline}</h2>
          <p class="text-gray-300 text-base md:text-lg max-w-xl leading-relaxed mb-8">${hero.description}</p>
          <button onclick="document.getElementById('product-grid').scrollIntoView({behavior:'smooth'})"
            class="inline-flex items-center gap-2 bg-white text-navy-900 font-bold text-sm px-8 py-3.5 rounded-full hover:bg-gray-100 transition-all hover:shadow-xl hover:scale-105">
            ${hero.cta || 'Browse Products'}
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
          </button>
        </div>
        ${productImgHtml}
      </div>

      <!-- Highlights Bar -->
      ${highlightsHtml}
    </div>
  `;

  // Wire up video fallback
  const heroVideo = categoryHeader.querySelector('video');
  if (heroVideo) {
    heroVideo.addEventListener('error', () => { heroVideo.style.display = 'none'; });
    heroVideo.querySelectorAll('source').forEach(s => {
      s.addEventListener('error', () => { heroVideo.style.display = 'none'; });
    });
  }

  // Render products after a brief delay to show skeleton flash (Step 7)
  setTimeout(() => {
    renderProducts(catId);
  }, 200);
}

function renderProducts(catId) {
  let products = PRODUCTS[catId] || [];
  const query = searchInput.value.trim().toLowerCase();

  if (query) {
    products = products.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.model.toLowerCase().includes(query) ||
      (p.description && p.description.toLowerCase().includes(query))
    );
  }

  products = sortProducts(products);

  const catName = CATEGORIES.find(c => c.id === catId)?.name || '';
  resultsCount.textContent = `${products.length} result${products.length !== 1 ? 's' : ''} in "${catName}"`;

  if (products.length === 0) {
    productGrid.innerHTML = `
      <div class="col-span-full text-center py-20">
        <svg class="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <p class="text-gray-500 text-lg">No products found.</p>
      </div>
    `;
    return;
  }

  productGrid.innerHTML = products.map(p => createProductCard(p)).join('');
}

function sortProducts(products) {
  const sort = sortSelect.value;
  const sorted = [...products];
  switch (sort) {
    case 'price-low':
      sorted.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
      break;
    case 'price-high':
      sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating);
      break;
    case 'name-az':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }
  return sorted;
}

function createProductCard(p) {
  const stars = renderStars(p.rating);
  const escapedModel = p.model.replace(/'/g, "\\'");
  const escapedName = p.name.replace(/'/g, "\\'");

  // Amazon-style price formatting
  let priceHtml;
  if (p.price) {
    const whole = Math.floor(p.price);
    const cents = String(Math.round((p.price - whole) * 100)).padStart(2, '0');
    priceHtml = `
      <div class="flex items-baseline mt-1">
        <span class="text-[13px] text-[#0F1111] relative -top-[7px]">$</span>
        <span class="text-[28px] text-[#0F1111] font-normal leading-none" style="font-family: 'Amazon Ember', Arial, sans-serif;">${whole.toLocaleString()}</span>
        <span class="text-[13px] text-[#0F1111] relative -top-[7px]">${cents}</span>
      </div>`;
  } else {
    priceHtml = `<div class="text-sm font-medium text-[#007185] cursor-pointer hover:text-[#C7511F] hover:underline mt-1" onclick="scrollToCTA()">Request Quote &rarr;</div>`;
  }

  // Amazon-style badge
  let badgeHtml = '';
  if (p.badge === 'Best Seller') {
    badgeHtml = `<span class="absolute top-0 left-0 bg-[#E47911] text-white text-xs font-bold px-2.5 py-1 z-10" style="font-family: 'Amazon Ember', Arial, sans-serif;">Best Seller</span>`;
  } else if (p.badge === 'New') {
    badgeHtml = `<span class="absolute top-0 left-0 bg-[#232F3E] text-white text-xs font-bold px-2.5 py-1 z-10">New</span>`;
  } else if (p.badge) {
    badgeHtml = `<span class="absolute top-0 left-0 bg-[#CC0C39] text-white text-xs font-bold px-2.5 py-1 z-10">${p.badge}</span>`;
  }

  // Amazon-style delivery date (generate a realistic future date)
  const deliveryDate = getDeliveryDate(p.shipping !== false);
  let deliveryHtml;
  if (p.shipping !== false) {
    deliveryHtml = `
      <div class="text-xs mt-1.5">
        <span class="text-[#0F1111]">FREE delivery </span>
        <span class="text-[#0F1111] font-bold">${deliveryDate}</span>
      </div>
      <div class="text-xs text-[#565959] mt-0.5">Or fastest delivery <span class="font-bold text-[#0F1111]">${getFastDeliveryDate()}</span></div>`;
  } else {
    deliveryHtml = `<div class="text-xs text-[#565959] mt-1.5">Instant digital delivery</div>`;
  }

  // Amazon-style "ships from" line
  const shipsFrom = p.price
    ? `<div class="text-xs text-[#565959] mt-1">Ships from and sold by <span class="text-[#007185]">Vicon Security</span></div>`
    : '';

  // Features as compact text list
  let featuresHtml = '';
  if (p.features && p.features.length > 0) {
    featuresHtml = `<ul class="mt-2 space-y-0.5">${p.features.slice(0, 4).map(f => `<li class="text-[12px] text-[#0F1111] leading-snug flex items-start gap-1"><span class="text-[#565959] mt-px">&#8226;</span>${f}</li>`).join('')}</ul>`;
  }

  // Stock urgency (random for realism on some items)
  const stockNum = (p.reviews < 40) ? Math.floor(Math.random() * 8) + 3 : 0;
  const stockHtml = stockNum > 0 && stockNum <= 10
    ? `<div class="text-xs text-[#CC0C39] font-medium mt-1.5">Only ${stockNum} left in stock - order soon</div>`
    : '';

  return `
    <div class="product-card bg-white rounded-sm border border-[#D5D9D9] overflow-hidden flex flex-col group hover:shadow-[0_0_3px_2px_rgb(228,232,235)]">
      <div class="relative bg-white p-4">
        ${badgeHtml}
        <div class="aspect-square flex items-center justify-center overflow-hidden">
          <img
            src="${p.image}"
            alt="${p.name}"
            class="max-w-full max-h-full object-contain group-hover:scale-[1.02] transition-transform duration-300"
            loading="lazy"
            onerror="this.onerror=null;this.parentElement.innerHTML=makePlaceholderHTML('${escapedName}','${escapedModel}')"
          >
        </div>
      </div>
      <div class="flex-1 flex flex-col px-3.5 pb-3.5 pt-0">
        <h3 class="text-[13px] text-[#0F1111] line-clamp-2 leading-[1.35] mb-0.5 group-hover:text-[#C7511F] cursor-pointer" style="font-family: 'Amazon Ember', Arial, sans-serif;">${p.name}</h3>
        <div class="text-[11px] text-[#565959] mb-1">${p.model}</div>
        <div class="flex items-center gap-1">
          <span class="text-[13px] text-[#007185] font-medium">${p.rating}</span>
          <div class="flex items-center">${stars}</div>
          <a href="#" class="text-[12px] text-[#007185] hover:text-[#C7511F] hover:underline" onclick="event.preventDefault()">${p.reviews.toLocaleString()}</a>
        </div>
        ${priceHtml}
        ${p.price ? `<div class="text-[11px] text-[#565959] mt-0.5">List: <span class="line-through">$${(p.price * 1.15).toFixed(2)}</span></div>` : ''}
        ${deliveryHtml}
        ${shipsFrom}
        ${stockHtml}
        ${featuresHtml}
        <div class="mt-auto pt-3 space-y-1.5">
          <button
            class="add-to-cart w-full text-[13px] py-[7px] px-4 rounded-full shadow-sm border border-[#FCD200]"
            style="background: linear-gradient(to bottom, #f7dfa5, #f0c14b); font-family: 'Amazon Ember', Arial, sans-serif;"
            data-id="${p.id}"
            data-name="${p.name}"
          >
            Add to Cart
          </button>
          <button
            class="w-full text-[13px] py-[7px] px-4 rounded-full shadow-sm border border-[#FF8F00]"
            style="background: linear-gradient(to bottom, #FFB84D, #FF8F00); font-family: 'Amazon Ember', Arial, sans-serif;"
            onclick="addToCart('${p.id}','${escapedName}')"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  `;
}

// Amazon-style delivery date helpers
function getDeliveryDate(physical) {
  if (!physical) return '';
  const d = new Date();
  d.setDate(d.getDate() + Math.floor(Math.random() * 3) + 3);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

function getFastDeliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + Math.floor(Math.random() * 2) + 1);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

function renderStars(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) {
      html += '<svg class="w-4 h-4 text-[#ffa41c]" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';
    } else if (rating >= i - 0.5) {
      html += `<svg class="w-4 h-4" viewBox="0 0 20 20"><defs><linearGradient id="half${i}"><stop offset="50%" stop-color="#ffa41c"/><stop offset="50%" stop-color="#D1D5DB"/></linearGradient></defs><path fill="url(#half${i})" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`;
    } else {
      html += '<svg class="w-4 h-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';
    }
  }
  return html;
}

function formatPrice(price) {
  const parts = price.toFixed(2).split('.');
  return `${parseInt(parts[0]).toLocaleString()}<span class="text-sm">.${parts[1]}</span>`;
}

// ========== CART (Step 10: localStorage persistence) ==========
function addToCart(id, name) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, name, qty: 1 });
  }
  localStorage.setItem('vicon_cart', JSON.stringify(cart));
  updateCartBadge();
  showToast(`Added: ${name.length > 35 ? name.slice(0, 35) + '...' : name}`);
}

function updateCartBadge() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = total;
  cartCountEl.classList.add('pop');
  setTimeout(() => cartCountEl.classList.remove('pop'), 300);
}

// ========== TOAST ==========
let toastTimeout;
function showToast(message) {
  clearTimeout(toastTimeout);
  toastMessage.textContent = message;
  toast.classList.remove('translate-y-24', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');
  toastTimeout = setTimeout(() => {
    toast.classList.add('translate-y-24', 'opacity-0');
    toast.classList.remove('translate-y-0', 'opacity-100');
  }, 2500);
}

// ========== SCROLL REVEAL ==========
function initScrollReveal() {
  const sections = document.querySelectorAll('.homepage-section, #spotlight, section:not(:first-of-type)');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.reveal').forEach((el, i) => {
          // Apply staggered delay classes
          const delayClass = 'reveal-delay-' + Math.min(i + 1, 4);
          el.classList.add(delayClass);
          setTimeout(() => el.classList.add('visible'), i * 80);
        });
        // Also animate direct children like trust-bar items and enterprise cards
        entry.target.querySelectorAll('.trust-bar-item, .enterprise-card-dark, .lineup-card, .bento-card, .scale-card').forEach((el, i) => {
          if (!el.classList.contains('reveal')) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
            setTimeout(() => {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0)';
            }, i * 100 + 50);
          }
        });
      }
    });
  }, { threshold: 0.05 });

  sections.forEach(section => observer.observe(section));
}

// ========== VIDEO FALLBACKS ==========
function handleVideoFallbacks() {
  document.querySelectorAll('video').forEach(video => {
    // When video plays, hide the animated gradient behind it
    const showVideo = () => {
      const fallbackBg = video.parentElement && video.parentElement.querySelector('[class*="animated-bg"]');
      if (fallbackBg) fallbackBg.classList.add('video-playing');
    };
    if (video.readyState >= 3) {
      showVideo();
    }
    video.addEventListener('playing', showVideo);
    video.addEventListener('canplay', showVideo);

    // If video fails, keep animated gradient visible
    video.addEventListener('error', () => {
      video.style.display = 'none';
    });
    video.querySelectorAll('source').forEach(source => {
      source.addEventListener('error', () => {
        video.style.display = 'none';
      });
    });
  });
}

// ========== EVENTS ==========
function bindEvents() {
  productGrid.addEventListener('click', e => {
    const btn = e.target.closest('.add-to-cart');
    if (btn) {
      addToCart(btn.dataset.id, btn.dataset.name);
      const origText = btn.textContent;
      const origBg = btn.style.background;
      btn.textContent = '\u2713 Added to Cart';
      btn.style.background = '#067D62';
      btn.style.color = '#fff';
      btn.style.borderColor = '#067D62';
      setTimeout(() => {
        btn.textContent = origText;
        btn.style.background = origBg;
        btn.style.color = '#0F1111';
        btn.style.borderColor = '#FCD200';
      }, 1200);
    }
  });

  sortSelect.addEventListener('change', () => {
    if (currentView !== 'home') renderProducts(currentView);
  });

  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && currentView !== 'home') {
      renderProducts(currentView);
    }
  });
}

// ========== WISHLIST (localStorage persistence) ==========
let wishlist = JSON.parse(localStorage.getItem('vicon_wishlist') || '[]');

function toggleWishlist(productId, event) {
  if (event) { event.stopPropagation(); event.preventDefault(); }
  const idx = wishlist.indexOf(productId);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast('Removed from wishlist');
  } else {
    wishlist.push(productId);
    showToast('Added to wishlist');
  }
  localStorage.setItem('vicon_wishlist', JSON.stringify(wishlist));
  updateWishlistUI();
}

function updateWishlistUI() {
  const countEl = document.getElementById('wishlist-count');
  if (countEl) {
    countEl.textContent = wishlist.length;
    countEl.classList.toggle('hidden', wishlist.length === 0);
  }
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.classList.toggle('active', wishlist.includes(btn.dataset.id));
  });
}
window.toggleWishlist = toggleWishlist;

// ========== PRODUCT MODAL ==========
function openModal(productId) {
  const p = PRODUCT_INDEX[productId];
  if (!p) return;
  const modal = document.getElementById('product-modal');
  const content = document.getElementById('modal-content');

  // Find category for this product
  let productCat = '';
  let catProducts = [];
  Object.entries(PRODUCTS).forEach(([catId, list]) => {
    if (list.find(item => item.id === productId)) {
      productCat = catId;
      catProducts = list;
    }
  });
  const catName = CATEGORIES.find(c => c.id === productCat)?.name || '';

  // Stars
  const stars = renderStars(p.rating);

  // Price
  let priceHtml;
  if (p.price) {
    const whole = Math.floor(p.price);
    const cents = String(Math.round((p.price - whole) * 100)).padStart(2, '0');
    priceHtml = `<div class="flex items-baseline gap-0.5 mt-2">
      <span class="text-sm text-[#0F1111] relative -top-[8px]">$</span>
      <span class="text-[32px] text-[#0F1111] font-normal leading-none">${whole.toLocaleString()}</span>
      <span class="text-sm text-[#0F1111] relative -top-[8px]">${cents}</span>
    </div>
    <div class="text-xs text-[#565959]">List: <span class="line-through">$${(p.price * 1.15).toFixed(2)}</span></div>`;
  } else {
    priceHtml = `<div class="text-lg font-medium text-[#007185] mt-2 cursor-pointer hover:text-[#C7511F]" onclick="scrollToCTA();closeModal()">Request Quote &rarr;</div>`;
  }

  // Specs table
  let specsHtml = '';
  if (p.specs) {
    specsHtml = `<table class="modal-specs-table">${Object.entries(p.specs).map(([k,v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>`;
  }

  // Compliance
  let complianceHtml = '';
  if (p.compliance && p.compliance.length) {
    complianceHtml = `<div class="flex flex-wrap gap-2 mt-3">${p.compliance.map(c => `<span class="compliance-pill bg-emerald-50 text-emerald-700 border border-emerald-200">${c}</span>`).join('')}</div>`;
  }

  // Features
  let featuresHtml = '';
  if (p.features && p.features.length) {
    featuresHtml = `<ul class="space-y-1.5 mt-3">${p.features.map(f => `<li class="text-sm text-[#0F1111] flex items-start gap-2"><svg class="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>${f}</li>`).join('')}</ul>`;
  }

  // Frequently bought together — pick 2 from same category
  const fbtProducts = catProducts.filter(item => item.id !== productId).slice(0, 2);
  let fbtHtml = '';
  if (fbtProducts.length) {
    fbtHtml = `
    <div class="border-t border-gray-200 p-6">
      <h4 class="text-base font-bold text-[#0F1111] mb-4">Frequently Bought Together</h4>
      <div class="flex items-center gap-3 overflow-x-auto">
        <div class="fbt-card flex-shrink-0 w-32" onclick="openModal('${p.id}')">
          <img src="${p.image}" alt="${p.name}" class="w-20 h-20 object-contain mx-auto mb-2" onerror="this.style.display='none'">
          <div class="text-xs text-[#0F1111] line-clamp-2">${p.name.substring(0, 40)}</div>
        </div>
        ${fbtProducts.map(f => `
          <div class="fbt-plus flex-shrink-0">+</div>
          <div class="fbt-card flex-shrink-0 w-32" onclick="openModal('${f.id}')">
            <img src="${f.image}" alt="${f.name}" class="w-20 h-20 object-contain mx-auto mb-2" onerror="this.style.display='none'">
            <div class="text-xs text-[#0F1111] line-clamp-2">${f.name.substring(0, 40)}</div>
            ${f.price ? `<div class="text-xs font-medium text-[#0F1111] mt-1">$${f.price.toFixed(2)}</div>` : ''}
          </div>
        `).join('')}
      </div>
    </div>`;
  }

  // Rating histogram
  let histogramHtml = '';
  if (p.reviewData && p.reviewData.histogram) {
    const h = p.reviewData.histogram;
    const total = h.reduce((a,b) => a+b, 0);
    histogramHtml = `<div class="rating-histogram">${h.map((count, i) => {
      const starNum = 5 - i;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return `<div class="rating-histogram-row">
        <span style="width:50px">${starNum} star</span>
        <div class="rating-histogram-bar"><div class="rating-histogram-fill" style="width:${pct}%"></div></div>
        <span class="rating-histogram-pct">${pct}%</span>
      </div>`;
    }).join('')}</div>`;
  }

  // Reviews
  let reviewsHtml = '';
  if (p.reviewData && p.reviewData.reviews && p.reviewData.reviews.length) {
    reviewsHtml = p.reviewData.reviews.map(r => {
      const rStars = renderStars(r.rating);
      return `<div class="review-card">
        <div class="flex items-center gap-2 mb-1">
          <div class="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">${r.name.charAt(0)}</div>
          <span class="text-sm text-[#0F1111]">${r.name}</span>
        </div>
        <div class="flex items-center gap-2 mb-1">
          <div class="review-stars-sm">${rStars}</div>
          <span class="text-sm font-bold text-[#0F1111]">${r.title}</span>
        </div>
        <div class="text-xs text-[#565959] mb-2">Reviewed on ${r.date}${r.verified ? ' <span class="verified-badge"><svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Verified Purchase</span>' : ''}</div>
        <p class="text-sm text-[#0F1111] leading-relaxed mb-2">${r.body}</p>
        <button class="helpful-btn" onclick="this.textContent='Thank you for your feedback'">${r.helpful} people found this helpful</button>
      </div>`;
    }).join('');
  }

  // Amazon's Choice badge for top-rated products
  let choiceBadge = '';
  if (p.rating >= 4.7 && p.reviews >= 50) {
    choiceBadge = `<div class="amazons-choice-badge mb-2"><span>Amazon's</span>&nbsp;Choice</div>`;
  }

  // Trust badges
  const trustBadges = `<div class="flex flex-wrap gap-2 mt-4">
    <div class="trust-badge"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>30-Day Returns</div>
    <div class="trust-badge"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>Free Tech Support</div>
    <div class="trust-badge"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>3-Year Warranty</div>
  </div>`;

  // GSA callout for government products
  let gsaHtml = '';
  if (p.compliance && p.compliance.includes('NDAA §889')) {
    gsaHtml = `<div class="gsa-callout mt-4">
      <h4>GSA Schedule Available</h4>
      <p>This product is available through GSA Schedule for federal, state, and local government procurement. Contact sales for GSA pricing.</p>
    </div>`;
  }

  const escapedName = p.name.replace(/'/g, "\\'");

  content.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2">
      <!-- Left: Image -->
      <div class="modal-image-wrap p-8 flex items-center justify-center bg-white min-h-[300px] md:min-h-[450px]">
        <img src="${p.image}" alt="${p.name}" class="max-w-full max-h-[400px] object-contain" onerror="this.onerror=null;this.parentElement.innerHTML=makePlaceholderHTML('${escapedName}','${p.model}')">
      </div>
      <!-- Right: Details -->
      <div class="p-6 overflow-y-auto max-h-[80vh]">
        ${choiceBadge}
        <h2 class="text-lg font-normal text-[#0F1111] leading-snug mb-1" style="font-family:'Amazon Ember',Arial,sans-serif;">${p.name}</h2>
        <div class="text-sm text-[#565959] mb-2">${p.model}</div>
        <div class="flex items-center gap-1.5 mb-1">
          <span class="text-sm text-[#007185]">${p.rating}</span>
          <div class="flex">${stars}</div>
          <span class="text-sm text-[#007185]">${p.reviews.toLocaleString()} ratings</span>
        </div>
        ${priceHtml}
        <p class="text-sm text-[#0F1111] mt-3 leading-relaxed">${p.description || ''}</p>
        ${featuresHtml}
        ${complianceHtml}
        ${trustBadges}
        ${gsaHtml}

        <!-- Action Buttons -->
        <div class="mt-5 space-y-2">
          <button class="add-to-cart w-full text-sm py-2.5 px-4 rounded-full shadow-sm border border-[#FCD200]"
            style="background:linear-gradient(to bottom,#f7dfa5,#f0c14b);font-family:'Amazon Ember',Arial,sans-serif;"
            onclick="addToCart('${p.id}','${escapedName}');this.textContent='\\u2713 Added';this.style.background='#067D62';this.style.color='#fff';this.style.borderColor='#067D62';">
            Add to Cart
          </button>
          <button class="w-full text-sm py-2.5 px-4 rounded-full shadow-sm border border-[#FF8F00]"
            style="background:linear-gradient(to bottom,#FFB84D,#FF8F00);font-family:'Amazon Ember',Arial,sans-serif;"
            onclick="addToCart('${p.id}','${escapedName}')">
            Buy Now
          </button>
        </div>

        <!-- Specs -->
        ${specsHtml ? `<div class="mt-6"><h4 class="text-sm font-bold text-[#0F1111] mb-3">Technical Specifications</h4>${specsHtml}</div>` : ''}

        <!-- Reviews Section -->
        <div class="mt-6 border-t border-gray-200 pt-4">
          <h4 class="text-sm font-bold text-[#0F1111] mb-3">Customer Reviews</h4>
          <div class="flex items-start gap-6 mb-4">
            <div class="text-center">
              <div class="text-3xl font-normal text-[#0F1111]">${p.rating}</div>
              <div class="flex justify-center">${stars}</div>
              <div class="text-xs text-[#565959] mt-1">${p.reviews.toLocaleString()} ratings</div>
            </div>
            <div class="flex-1">${histogramHtml}</div>
          </div>
          ${reviewsHtml}
        </div>
      </div>
    </div>
    ${fbtHtml}
  `;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal = document.getElementById('product-modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}
window.openModal = openModal;
window.closeModal = closeModal;

// Escape key closes modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    closeMobileMenu();
  }
});

// ========== MOBILE MENU ==========
function openMobileMenu() {
  document.getElementById('mobile-menu-overlay').classList.add('active');
  document.getElementById('mobile-menu-drawer').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  document.getElementById('mobile-menu-overlay').classList.remove('active');
  document.getElementById('mobile-menu-drawer').classList.remove('active');
  document.body.style.overflow = '';
}
window.openMobileMenu = openMobileMenu;
window.closeMobileMenu = closeMobileMenu;

// ========== FAQ TOGGLE ==========
function toggleFaq(btn) {
  const item = btn.parentElement;
  const wasOpen = item.classList.contains('open');
  // Close all
  document.querySelectorAll('.faq-item.open').forEach(el => el.classList.remove('open'));
  // Toggle clicked
  if (!wasOpen) item.classList.add('open');
}
window.toggleFaq = toggleFaq;

// ========== FILTER SIDEBAR ==========
let activeFilters = {};

function getFilterFacets(catId) {
  const products = PRODUCTS[catId] || [];
  const facets = { 'Resolution': {}, 'Form Factor': {}, 'Features': {} };
  products.forEach(p => {
    (p.tags || []).forEach(tag => {
      if (['4K', '8MP', '4MP', '12MP', '16MP'].includes(tag)) {
        facets['Resolution'][tag] = (facets['Resolution'][tag] || 0) + 1;
      } else if (['Dome', 'Bullet', 'PTZ', 'Fisheye', 'Box Camera', 'Multi-Sensor', 'Micro Dome', 'Corner Mount', 'Cell Camera', 'Rackmount', 'Desktop', 'Server', 'Mount', 'Switch', 'Injector'].includes(tag)) {
        facets['Form Factor'][tag] = (facets['Form Factor'][tag] || 0) + 1;
      } else if (['AI', 'PoE', 'PoE+', 'WDR', 'Vandal Proof', 'IP67', 'Auto Tracking', 'OSDP', 'NFC', 'Bluetooth', 'RAID-5', 'RAID-6', 'Outdoor', 'Modular'].includes(tag)) {
        facets['Features'][tag] = (facets['Features'][tag] || 0) + 1;
      }
    });
  });
  // Remove empty facets
  Object.keys(facets).forEach(k => {
    if (Object.keys(facets[k]).length === 0) delete facets[k];
  });
  return facets;
}

function renderFilterSidebar(catId) {
  const sidebar = document.getElementById('filter-sidebar');
  if (!sidebar) return;
  const facets = getFilterFacets(catId);
  activeFilters = {};
  let html = '<div class="text-sm font-bold text-[#0F1111] mb-3">Filter Results</div>';
  html += '<div id="active-filter-pills" class="flex flex-wrap gap-1.5 mb-3"></div>';
  Object.entries(facets).forEach(([facetName, values]) => {
    html += `<div class="filter-section"><div class="filter-section-title">${facetName}</div>`;
    Object.entries(values).sort((a,b) => b[1] - a[1]).forEach(([val, count]) => {
      html += `<label class="filter-option"><input type="checkbox" value="${val}" data-facet="${facetName}" onchange="handleFilterChange('${catId}')"> ${val} <span class="text-gray-400 text-xs">(${count})</span></label>`;
    });
    html += '</div>';
  });
  sidebar.innerHTML = html;
  sidebar.classList.add('active');
}

function handleFilterChange(catId) {
  activeFilters = {};
  document.querySelectorAll('#filter-sidebar input[type="checkbox"]:checked').forEach(cb => {
    const facet = cb.dataset.facet;
    if (!activeFilters[facet]) activeFilters[facet] = [];
    activeFilters[facet].push(cb.value);
  });
  renderFilterPills();
  renderFilteredProducts(catId);
}
window.handleFilterChange = handleFilterChange;

function renderFilterPills() {
  const container = document.getElementById('active-filter-pills');
  if (!container) return;
  const entries = Object.entries(activeFilters).flatMap(([facet, values]) => values.map(v => ({facet, value: v})));
  if (entries.length === 0) { container.innerHTML = ''; return; }
  let html = entries.map(e => `<span class="filter-pill" onclick="removeFilter('${e.facet}','${e.value}')">${e.value} <span class="remove">&times;</span></span>`).join('');
  html += `<button class="filter-clear-all" onclick="clearAllFilters()">Clear All</button>`;
  container.innerHTML = html;
}

function removeFilter(facet, value) {
  const cb = document.querySelector(`#filter-sidebar input[value="${value}"][data-facet="${facet}"]`);
  if (cb) { cb.checked = false; }
  handleFilterChange(currentView);
}
window.removeFilter = removeFilter;

function clearAllFilters() {
  document.querySelectorAll('#filter-sidebar input[type="checkbox"]:checked').forEach(cb => { cb.checked = false; });
  handleFilterChange(currentView);
}
window.clearAllFilters = clearAllFilters;

function renderFilteredProducts(catId) {
  let products = PRODUCTS[catId] || [];
  const query = searchInput.value.trim().toLowerCase();
  if (query) {
    products = products.filter(p => p.name.toLowerCase().includes(query) || p.model.toLowerCase().includes(query) || (p.description && p.description.toLowerCase().includes(query)));
  }
  // Apply active filters
  Object.entries(activeFilters).forEach(([facet, values]) => {
    if (values.length > 0) {
      products = products.filter(p => (p.tags || []).some(t => values.includes(t)));
    }
  });
  products = sortProducts(products);
  const catName = CATEGORIES.find(c => c.id === catId)?.name || '';
  resultsCount.textContent = `${products.length} result${products.length !== 1 ? 's' : ''} in "${catName}"`;
  if (products.length === 0) {
    productGrid.innerHTML = `<div class="col-span-full text-center py-20"><svg class="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg><p class="text-gray-500 text-lg">No products match your filters.</p></div>`;
    return;
  }
  productGrid.innerHTML = products.map(p => createProductCard(p)).join('');
  updateWishlistUI();
}

// ========== BREADCRUMBS ==========
function updateBreadcrumbs(catName) {
  const el = document.getElementById('breadcrumb-category');
  if (el) el.textContent = catName;
}

// ========== STATS COUNTER ANIMATION ==========
function initStatsCounter() {
  const statsSection = document.querySelector('.stats-bar');
  if (!statsSection) return;
  const statEls = statsSection.querySelectorAll('.text-5xl, .text-6xl');
  let animated = false;
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !animated) {
      animated = true;
      statEls.forEach(el => {
        const text = el.textContent.trim();
        const num = parseInt(text);
        if (!isNaN(num) && num > 0) {
          animateCounter(el, num);
        }
      });
    }
  }, { threshold: 0.3 });
  observer.observe(statsSection);
}

function animateCounter(el, target) {
  const duration = 1500;
  const start = performance.now();
  const suffix = el.textContent.replace(/[0-9]/g, '');
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ========== HERO PARALLAX ==========
function initParallax() {
  const hero = document.querySelector('.hero-video-bg');
  if (!hero) return;
  hero.classList.add('hero-parallax');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      hero.style.transform = `translateY(${scrollY * 0.3}px)`;
    }
  }, { passive: true });
}

// ========== PATCH: Make product cards clickable for modal ==========
const origCreateProductCard = createProductCard;
createProductCard = function(p) {
  let html = origCreateProductCard(p);
  // Add wishlist button and click-to-open-modal
  const wishlistActive = wishlist.includes(p.id) ? ' active' : '';
  const wishlistBtn = `<button class="wishlist-btn${wishlistActive}" data-id="${p.id}" onclick="toggleWishlist('${p.id}',event)" title="Add to wishlist"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg></button>`;
  // Add Amazon's Choice badge for top products
  let choiceHtml = '';
  if (p.rating >= 4.7 && p.reviews >= 50) {
    choiceHtml = `<div class="amazons-choice-badge mb-1"><span>Amazon's</span>&nbsp;Choice</div>`;
  }
  // Insert wishlist btn after the badge area
  html = html.replace('<div class="relative bg-white p-4">', `<div class="relative bg-white p-4 cursor-pointer" onclick="openModal('${p.id}')">${wishlistBtn}`);
  // Insert Amazon's Choice badge before the price
  html = html.replace('<div class="flex items-baseline mt-1">', choiceHtml + '<div class="flex items-baseline mt-1">');
  return html;
};

// ========== PATCH: Render products with filters ==========
const origRenderProducts = renderProducts;
renderProducts = function(catId) {
  // If filters are active, use filtered rendering
  if (Object.keys(activeFilters).length > 0) {
    renderFilteredProducts(catId);
  } else {
    origRenderProducts(catId);
    updateWishlistUI();
  }
};

// ========== PATCH: scrollToCategory to add breadcrumbs + filters ==========
const origScrollToCategory = scrollToCategory;
scrollToCategory = function(catId) {
  origScrollToCategory(catId);
  const catName = CATEGORIES.find(c => c.id === catId)?.name || '';
  updateBreadcrumbs(catName);
  // Add filter sidebar if not present
  if (!document.getElementById('filter-sidebar')) {
    const gridParent = productGrid.parentElement;
    const wrapper = document.createElement('div');
    wrapper.className = 'flex gap-6';
    wrapper.innerHTML = `<aside id="filter-sidebar" class="filter-sidebar"></aside>`;
    gridParent.insertBefore(wrapper, productGrid);
    wrapper.appendChild(productGrid);
  }
  renderFilterSidebar(catId);
};
window.scrollToCategory = scrollToCategory;

// ========== INIT: Wire up mobile menu button ==========
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  if (btn) {
    btn.addEventListener('click', e => {
      e.preventDefault();
      openMobileMenu();
    });
  }
}

// ========== ENHANCED INIT ==========
function initEnhanced() {
  initMobileMenu();
  initStatsCounter();
  initParallax();
  updateWishlistUI();
}

// Run enhanced init after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEnhanced);
} else {
  initEnhanced();
}

// ========== GO ==========
init();
