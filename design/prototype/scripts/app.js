// ==========================================================================
// AKIRA COZER : ANTIGRAVITY APPLICATION ENGINE
// Implements:
// 1. Dynamic Hero Slideshow with 40% Transition Theme Recolor
// 2. Parallelogram Featured Posts Tiles recoloring in sync (Blue on S1, Red on S2)
// 3. Scale & Material Calibrator with verified physics formulas
// 4. Cart Drawer with live badge, line items, and local persistence
// 5. Search Overlay, Platforms Modal, and Mobile Nav Drawer
// 6. Real-time Admin CMS controls (Zero deploy updates)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // --- Data Store ---
  const products = [
    {
      id: 'prod-kabuto',
      category: 'helmets',
      title: 'Ronin Cyber-Kabuto Armor Set',
      typeLabel: 'Digital Blueprint (PDF + STL)',
      price: 28,
      image: 'assets/armet.jpg',
      alt: 'Artisan forged steel helmet prototype',
      scale: '1:1 True Scale (Test square included)',
      format: 'Vector PDF, DXF, 3D STL',
      density: '75 kg/m³ High-Density Foam',
      summary: 'Modular samurai-inspired helm with locking faceplate and articulating neck lames.'
    },
    {
      id: 'prod-gauntlets',
      category: 'gauntlets',
      title: 'Aegis Articulated Mitten Gauntlets',
      typeLabel: 'Digital Blueprint (PDF + SVG)',
      price: 19,
      image: 'assets/mitten-gauntlet.jpg',
      alt: 'Articulated armorer mitten gauntlet steel prototype',
      scale: 'Scaled for Hand Width 75-95mm',
      format: 'Printable Multi-Page PDF & SVG',
      density: '3mm & 5mm Foam Layering',
      summary: 'Fully articulated finger shields with internal strap guides and wrist cuff.'
    },
    {
      id: 'prod-sallet',
      category: 'helmets',
      title: 'Sallet Visor and Gorget Pattern',
      typeLabel: 'Digital Blueprint (PDF)',
      price: 16,
      image: 'assets/small-sallet-celatina.jpg',
      alt: 'Classical small sallet armorer helmet',
      scale: 'Head Circumference 56-62cm',
      format: 'A4 & US Letter Vector PDF',
      density: '5mm EVA Foam Beveled Cuts',
      summary: 'Streamlined helmet pattern with pivotal bellows visor and throat gorget.'
    },
    {
      id: 'prod-samurai-suit',
      category: 'armor',
      title: 'Dō-maru Cyber-Shogun Master Suit',
      typeLabel: 'Complete Armor Blueprint',
      price: 45,
      image: 'assets/actor-in-samurai-armor.jpg',
      alt: 'Japanese traditional armor mastercraft suit',
      scale: 'Modular Multi-Size (S/M/L/XL)',
      format: 'Vector PDF, STL Hardware, Guide',
      density: '75 & 100 kg/m³ Foam Tolerances',
      summary: 'Full chest cuirass, kusazuri tassets, sode shoulder pauldrons, and suneate greaves.'
    },
    {
      id: 'prod-paraphernalia',
      category: 'gauntlets',
      title: 'Ronin Katana Sheath and Scabbard Set',
      typeLabel: 'Artisan Weapon Template',
      price: 22,
      image: 'assets/old-japanese-military-paraphernalia.jpg',
      alt: 'Historic military ceremonial scabbard and props',
      scale: '104cm Overall Length Template',
      format: 'Full-Scale 1:1 Vector Blueprint',
      density: 'EVA Foam & Core Support Rod',
      summary: 'Precision template for crafting convention-safe scabbards, habaki, and sageo cords.'
    },
    {
      id: 'prod-workshop-kit',
      category: 'kits',
      title: 'Physical Armorer Hardware & Rivet Kit',
      typeLabel: 'Physical Handcrafted Kit',
      price: 68,
      image: 'assets/horseshoe-forge-blacksmith-workshop-enniskerry-wicklow-count.jpg',
      alt: 'Atelier forge workshop interior',
      scale: 'Universal Hardware Pack (200 pcs)',
      format: 'Brass Chicago Screws, Rivets, Straps',
      density: 'Solid Brass & Veg-Tan Leather',
      summary: 'Complete mechanical hardware pack for assembling articulated joints on any suit.'
    }
  ];

  // --- Slideshow Configuration ---
  const heroSlides = [
    {
      id: 'hero-slide-1',
      index: 0,
      bgFrom: '#0a1a4a',
      bgTo: '#120a35',
      accent: '#0a1b8c',
      dotId: 'dot-slide-1'
    },
    {
      id: 'hero-slide-2',
      index: 1,
      bgFrom: '#2b0505',
      bgTo: '#0d0202',
      accent: '#8f0f0f',
      dotId: 'dot-slide-2'
    }
  ];

  let currentSlideIndex = 0;
  let heroIntervalMs = 10000;
  const heroDurationMs = 900;
  const themeSwitchPercent = 0.40; // Hook at 40% into transition (360ms)
  let isUserPaused = false;
  let isTransitioning = false;
  let progressStartTime = 0;
  let progressElapsed = 0;
  let animationFrameId = null;

  const heroSection = document.getElementById('hero-section');
  const progressBar = document.getElementById('hero-progress-bar');
  const playPauseBtn = document.getElementById('hero-play-pause-btn');
  const playPauseIcon = document.getElementById('play-pause-icon');
  const prevBtn = document.getElementById('hero-prev-btn');
  const nextBtn = document.getElementById('hero-next-btn');

  // --- Theme Recoloring Engine ---
  function applyThemeColors(slide) {
    document.documentElement.style.setProperty('--slide-bg-from', slide.bgFrom);
    document.documentElement.style.setProperty('--slide-bg-to', slide.bgTo);
    document.documentElement.style.setProperty('--slide-accent', slide.accent);

    // Recoloring Parallelogram Tiles dynamically
    const tiles = document.querySelectorAll('.featured-tile');
    tiles.forEach(tile => {
      tile.style.backgroundColor = slide.accent;
    });

    const tileButtons = document.querySelectorAll('.featured-tile-btn');
    tileButtons.forEach(btn => {
      btn.style.color = slide.accent;
    });

    // Recolor Featured Posts section heading
    const featHeading = document.getElementById('featured-posts-heading');
    if (featHeading) {
      featHeading.style.color = slide.accent;
    }

    // Recolor Active Navigation link
    const activeNav = document.querySelector('.primary-nav .nav-link.is-active');
    if (activeNav) {
      activeNav.style.color = slide.accent;
    }

    // Recolor Section Eyebrow tags
    document.querySelectorAll('.section-topic').forEach(eyebrow => {
      eyebrow.style.color = slide.accent;
    });

    // Recolor Readout Metrics in Calibrator
    const estSheets = document.getElementById('est-sheets');
    if (estSheets) estSheets.style.color = slide.accent;

    // Recolor Solid Accent Buttons
    document.querySelectorAll('.btn-solid-accent').forEach(btn => {
      btn.style.backgroundColor = slide.accent;
    });
  }

  // --- Slide Transition Engine ---
  function goToSlide(targetIndex) {
    if (isTransitioning || targetIndex === currentSlideIndex) return;
    isTransitioning = true;

    const currentSlide = heroSlides[currentSlideIndex];
    const incomingSlide = heroSlides[targetIndex];

    const currentEl = document.getElementById(currentSlide.id);
    const incomingEl = document.getElementById(incomingSlide.id);

    const currentDot = document.getElementById(currentSlide.dotId);
    const incomingDot = document.getElementById(incomingSlide.dotId);

    // Setup incoming slide starting position
    incomingEl.style.transform = 'translateX(100%)';
    incomingEl.style.opacity = '1';
    incomingEl.style.visibility = 'visible';
    incomingEl.classList.add('is-active');
    incomingEl.setAttribute('aria-hidden', 'false');

    // Trigger animation next tick
    requestAnimationFrame(() => {
      currentEl.classList.add('is-leaving');
      incomingEl.style.transform = 'translateX(0)';

      // CRUCIAL REQUIREMENT: Theme variables change at ~40% of the transition
      const themeSwitchDelay = Math.round(heroDurationMs * themeSwitchPercent);
      setTimeout(() => {
        applyThemeColors(incomingSlide);
      }, themeSwitchDelay);

      // Finish transition after full 900ms
      setTimeout(() => {
        currentEl.classList.remove('is-active', 'is-leaving');
        currentEl.setAttribute('aria-hidden', 'true');
        currentEl.style.visibility = 'hidden';
        currentEl.style.transform = 'translateX(100%)';

        if (currentDot) {
          currentDot.classList.remove('is-active');
          currentDot.setAttribute('aria-selected', 'false');
        }
        if (incomingDot) {
          incomingDot.classList.add('is-active');
          incomingDot.setAttribute('aria-selected', 'true');
        }

        currentSlideIndex = targetIndex;
        isTransitioning = false;
        resetProgressTimer();
      }, heroDurationMs);
    });
  }

  function nextSlide() {
    const nextIdx = (currentSlideIndex + 1) % heroSlides.length;
    goToSlide(nextIdx);
  }

  function prevSlide() {
    const prevIdx = (currentSlideIndex - 1 + heroSlides.length) % heroSlides.length;
    goToSlide(prevIdx);
  }

  // --- Slideshow Timer & Progress Bar ---
  function progressStep(timestamp) {
    if (!progressStartTime) progressStartTime = timestamp;
    if (!isPaused && !isTransitioning) {
      progressElapsed = timestamp - progressStartTime;
      const progressPercent = Math.min((progressElapsed / heroIntervalMs) * 100, 100);
      if (progressBar) {
        progressBar.style.width = `${progressPercent}%`;
      }

      if (progressElapsed >= heroIntervalMs) {
        nextSlide();
        return;
      }
    } else if (isPaused) {
      progressStartTime = timestamp - progressElapsed;
    }

    animationFrameId = requestAnimationFrame(progressStep);
  }

  function startProgressTimer() {
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    progressStartTime = performance.now() - progressElapsed;
    animationFrameId = requestAnimationFrame(progressStep);
  }

  function resetProgressTimer() {
    progressElapsed = 0;
    progressStartTime = performance.now();
    if (progressBar) progressBar.style.width = '0%';
    startProgressTimer();
  }

  const playSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
  const pauseSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';

  function pauseAutoplay() {
    isPaused = true;
    isUserPaused = true;
    if (playPauseIcon) playPauseIcon.innerHTML = playSvg;
    if (playPauseBtn) {
      playPauseBtn.setAttribute('aria-label', 'Resume Slideshow Autoplay');
      playPauseBtn.setAttribute('title', 'Resume Autoplay');
    }
  }

  function resumeAutoplay() {
    isPaused = false;
    isUserPaused = false;
    if (playPauseIcon) playPauseIcon.innerHTML = pauseSvg;
    if (playPauseBtn) {
      playPauseBtn.setAttribute('aria-label', 'Pause Slideshow Autoplay');
      playPauseBtn.setAttribute('title', 'Pause Autoplay');
    }
  }

  // Check Reduced Motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    startProgressTimer();
  } else {
    pauseAutoplay();
  }

  // --- Event Listeners for Slideshow ---
  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      if (isPaused) {
        resumeAutoplay();
      } else {
        pauseAutoplay();
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
    });
  }

  // Dot button navigation
  heroSlides.forEach(slide => {
    const dotEl = document.getElementById(slide.dotId);
    if (dotEl) {
      dotEl.addEventListener('click', () => {
        goToSlide(slide.index);
      });
    }
  });

  // Pause on hover & focus within hero section
  if (heroSection) {
    heroSection.addEventListener('mouseenter', () => {
      isPaused = true;
    });

    heroSection.addEventListener('mouseleave', () => {
      if (!isUserPaused) {
        isPaused = false;
      }
    });

    heroSection.addEventListener('focusin', () => {
      isPaused = true;
    });

    heroSection.addEventListener('focusout', () => {
      if (!isUserPaused) {
        isPaused = false;
      }
    });

    // Keyboard navigation (Left / Right arrow keys)
    heroSection.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      }
    });

    // Touch Swipe Navigation
    let touchStartX = 0;
    heroSection.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    heroSection.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 50) {
        if (diff < 0) nextSlide();
        else prevSlide();
      }
    }, { passive: true });
  }

  // --- Cart Management ---
  let cart = [];
  try {
    const saved = localStorage.getItem('akira_cart');
    if (saved) cart = JSON.parse(saved);
  } catch (e) {
    cart = [];
  }

  const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
  const cartBadgeCount = document.getElementById('cart-badge-count');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartSubtotalVal = document.getElementById('cart-subtotal-val');
  const navCartBtn = document.getElementById('nav-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const checkoutBtn = document.getElementById('checkout-action-btn');

  function saveCart() {
    try {
      localStorage.setItem('akira_cart', JSON.stringify(cart));
    } catch (e) {}
  }

  function updateCartUI() {
    if (cartBadgeCount) {
      cartBadgeCount.textContent = cart.length;
    }

    if (!cartItemsContainer) return;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p style="color: var(--ink-secondary); font-size: 0.95rem;">Your pattern cutting cart is empty.</p>';
      if (cartSubtotalVal) cartSubtotalVal.textContent = '$0.00';
      return;
    }

    let subtotal = 0;
    cartItemsContainer.innerHTML = '';

    cart.forEach((item, index) => {
      subtotal += item.price;
      const row = document.createElement('div');
      row.style.borderBottom = '2px solid var(--border-subtle)';
      row.style.paddingBottom = '1rem';
      row.style.marginBottom = '1rem';
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'flex-start';

      row.innerHTML = `
        <div>
          <strong style="display: block; font-family: var(--font-display); font-size: 1.05rem;">${item.title}</strong>
          <span style="font-size: 0.95rem; color: var(--ink-secondary); text-transform: uppercase; letter-spacing: 0.04em;">${item.typeLabel}</span>
          <div style="font-weight: 800; margin-top: 0.25rem;">$${item.price.toFixed(2)}</div>
        </div>
        <button type="button" class="cart-remove-item" data-index="${index}" style="font-size: 0.95rem; font-weight: 700; color: var(--brand-red); text-transform: uppercase; cursor: pointer;">
          Remove
        </button>
      `;
      cartItemsContainer.appendChild(row);
    });

    if (cartSubtotalVal) {
      cartSubtotalVal.textContent = `$${subtotal.toFixed(2)}`;
    }

    // Attach remove handlers
    document.querySelectorAll('.cart-remove-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.getAttribute('data-index'), 10);
        cart.splice(idx, 1);
        saveCart();
        updateCartUI();
      });
    });
  }

  function addToCart(product) {
    cart.push(product);
    saveCart();
    updateCartUI();
    if (cartDrawerOverlay) {
      cartDrawerOverlay.classList.add('is-open');
      cartDrawerOverlay.setAttribute('aria-hidden', 'false');
    }
  }

  if (navCartBtn) {
    navCartBtn.addEventListener('click', () => {
      if (cartDrawerOverlay) {
        cartDrawerOverlay.classList.add('is-open');
        cartDrawerOverlay.setAttribute('aria-hidden', 'false');
      }
    });
  }

  if (closeCartBtn) {
    closeCartBtn.addEventListener('click', () => {
      if (cartDrawerOverlay) {
        cartDrawerOverlay.classList.remove('is-open');
        cartDrawerOverlay.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (cartDrawerOverlay) {
    cartDrawerOverlay.addEventListener('click', (e) => {
      if (e.target === cartDrawerOverlay) {
        cartDrawerOverlay.classList.remove('is-open');
        cartDrawerOverlay.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert('Your cart is empty. Add a blueprint or kit before checkout.');
        return;
      }
      alert('Secure Checkout Initialized: Simulating Stripe / Merchant-of-Record payment processing. Order granted!');
      cart = [];
      saveCart();
      updateCartUI();
      if (cartDrawerOverlay) cartDrawerOverlay.classList.remove('is-open');
    });
  }

  // --- Populate Catalog Products ---
  const catalogGrid = document.getElementById('catalog-products-grid');
  function renderCatalog(filter = 'all') {
    if (!catalogGrid) return;
    catalogGrid.innerHTML = '';

    const filtered = filter === 'all' 
      ? products 
      : products.filter(p => p.category === filter);

    filtered.forEach(p => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-img-wrap">
          <img src="${p.image}" alt="${p.alt}" loading="lazy">
          <div class="product-badge-strip">
            <span class="badge-pill">${p.scale}</span>
          </div>
        </div>
        <div class="product-body">
          <h3 class="product-card-title">${p.title}</h3>
          <p class="product-summary">${p.summary}</p>
          <div style="font-size: 0.95rem; color: var(--ink-secondary); margin-bottom: 1rem;">
            <strong>Formats:</strong> ${p.format}<br>
            <strong>Density:</strong> ${p.density}
          </div>
          <div class="product-footer">
            <span class="product-price">$${p.price.toFixed(2)}</span>
            <button type="button" class="btn-card-action" data-id="${p.id}">
              Add to Cart
            </button>
          </div>
        </div>
      `;
      catalogGrid.appendChild(card);
    });

    // Bind Add to Cart buttons
    catalogGrid.querySelectorAll('.btn-card-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const prodId = e.currentTarget.getAttribute('data-id');
        const item = products.find(p => p.id === prodId);
        if (item) addToCart(item);
      });
    });
  }

  // Filter Buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('is-active'));
      e.currentTarget.classList.add('is-active');
      const filter = e.currentTarget.getAttribute('data-filter');
      renderCatalog(filter);
    });
  });

  // --- Scale & Material Calibrator ---
  const calibBlueprint = document.getElementById('calib-blueprint');
  const calibHeight = document.getElementById('calib-height');
  const heightValDisplay = document.getElementById('height-val-display');
  const calibMaterial = document.getElementById('calib-material');
  const calibPreset = document.getElementById('calib-scale-preset');
  const estSheetsEl = document.getElementById('est-sheets');
  const estWeightEl = document.getElementById('est-weight');
  const estHoursEl = document.getElementById('est-hours');
  const addCalibratedBtn = document.getElementById('add-calibrated-to-cart-btn');

  function calculateEstimates() {
    if (!calibHeight) return;
    const height = parseFloat(calibHeight.value);
    if (heightValDisplay) heightValDisplay.textContent = `${height} cm`;

    // Base sheets by blueprint
    let baseSheets = 3.0;
    const bp = calibBlueprint ? calibBlueprint.value : 'kabuto';
    if (bp === 'kabuto') baseSheets = 2.4;
    else if (bp === 'gauntlets') baseSheets = 1.2;
    else if (bp === 'sallet') baseSheets = 1.8;
    else if (bp === 'shogun') baseSheets = 6.8;

    // Scale factor relative to 175cm base
    let scaleRatio = height / 175;
    if (calibPreset && calibPreset.value !== 'custom') {
      const presetVal = parseFloat(calibPreset.value);
      if (!isNaN(presetVal)) scaleRatio *= presetVal;
    }

    // Material multiplier
    let matMultiplier = 1.0;
    let densityKg = 75;
    const mat = calibMaterial ? calibMaterial.value : 'eva70';
    if (mat === 'eva45') { matMultiplier = 0.85; densityKg = 45; }
    else if (mat === 'worbla') { matMultiplier = 1.35; densityKg = 120; }
    else if (mat === 'pla') { matMultiplier = 1.5; densityKg = 125; }

    // Formula: Area scales with (scaleRatio)^2
    const totalSheets = Math.max(0.5, (baseSheets * Math.pow(scaleRatio, 2) * matMultiplier));
    const totalWeightKg = (totalSheets * 0.38 * (densityKg / 75));
    const benchHours = Math.round(totalSheets * 7.5);

    if (estSheetsEl) estSheetsEl.textContent = `${totalSheets.toFixed(1)} Sheets`;
    if (estWeightEl) estWeightEl.textContent = `${totalWeightKg.toFixed(2)} kg`;
    if (estHoursEl) estHoursEl.textContent = `${benchHours} Hours`;
  }

  if (calibHeight) calibHeight.addEventListener('input', calculateEstimates);
  if (calibBlueprint) calibBlueprint.addEventListener('change', calculateEstimates);
  if (calibMaterial) calibMaterial.addEventListener('change', calculateEstimates);
  if (calibPreset) calibPreset.addEventListener('change', calculateEstimates);

  if (addCalibratedBtn) {
    addCalibratedBtn.addEventListener('click', () => {
      const bpSelect = calibBlueprint ? calibBlueprint.options[calibBlueprint.selectedIndex].text : 'Custom Calibrated Blueprint';
      const height = calibHeight ? calibHeight.value : '180';
      const customItem = {
        id: `calib-${Date.now()}`,
        title: `Calibrated: ${bpSelect} (${height}cm)`,
        typeLabel: 'Custom Scaled Digital Vector PDF',
        price: 34,
        scale: `${height}cm Height True Scale`,
        density: 'Custom Foam Tolerance',
        summary: 'Precision scaled patterns tailored to individual measurements.'
      };
      addToCart(customItem);
    });
  }

  // --- Platforms Modal ---
  const platformsModal = document.getElementById('platforms-modal');
  const closePlatformsBtn = document.getElementById('close-platforms-modal-btn');
  const heroPlatformsBtn1 = document.getElementById('hero-platforms-btn-1');
  const heroPlatformsBtn2 = document.getElementById('hero-platforms-btn-2');

  function openPlatformsModal() {
    if (platformsModal) {
      platformsModal.classList.add('is-open');
      platformsModal.setAttribute('aria-hidden', 'false');
    }
  }

  function closePlatformsModal() {
    if (platformsModal) {
      platformsModal.classList.remove('is-open');
      platformsModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (heroPlatformsBtn1) heroPlatformsBtn1.addEventListener('click', openPlatformsModal);
  if (heroPlatformsBtn2) heroPlatformsBtn2.addEventListener('click', openPlatformsModal);
  if (closePlatformsBtn) closePlatformsBtn.addEventListener('click', closePlatformsModal);
  if (platformsModal) {
    platformsModal.addEventListener('click', (e) => {
      if (e.target === platformsModal) closePlatformsModal();
    });
  }

  // --- Search Overlay ---
  const searchModal = document.getElementById('search-modal');
  const searchTriggerBtn = document.getElementById('search-trigger-btn');
  const closeSearchBtn = document.getElementById('close-search-modal-btn');
  const searchInput = document.getElementById('site-search-input');
  const searchResultsBox = document.getElementById('search-results-box');

  function openSearchModal() {
    if (searchModal) {
      searchModal.classList.add('is-open');
      searchModal.setAttribute('aria-hidden', 'false');
      if (searchInput) searchInput.focus();
    }
  }

  function closeSearchModal() {
    if (searchModal) {
      searchModal.classList.remove('is-open');
      searchModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (searchTriggerBtn) searchTriggerBtn.addEventListener('click', openSearchModal);
  if (closeSearchBtn) closeSearchBtn.addEventListener('click', closeSearchModal);
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearchModal();
    });
  }

  if (searchInput && searchResultsBox) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      if (!q) {
        searchResultsBox.innerHTML = '<p style="font-size: 0.9rem; color: var(--ink-secondary);">Type to search verified patterns and guides...</p>';
        return;
      }

      const matches = products.filter(p => p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q));
      if (matches.length === 0) {
        searchResultsBox.innerHTML = `<p style="font-size: 0.9rem; color: var(--ink-secondary);">No blueprints found for "${q}".</p>`;
        return;
      }

      searchResultsBox.innerHTML = matches.map(m => `
        <div style="border-bottom: 2px solid var(--border-subtle); padding: 0.75rem 0;">
          <a href="#patterns" style="font-weight: 700; display: block;" onclick="document.getElementById('search-modal').classList.remove('is-open');">${m.title}</a>
          <span style="font-size: 0.95rem; color: var(--ink-secondary);">$${m.price.toFixed(2)} &bull; ${m.typeLabel}</span>
        </div>
      `).join('');
    });
  }

  // --- Mobile Navigation Drawer ---
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const closeMobileNavBtn = document.getElementById('close-mobile-nav-btn');

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
      if (mobileNavDrawer) mobileNavDrawer.classList.add('is-open');
    });
  }

  if (closeMobileNavBtn) {
    closeMobileNavBtn.addEventListener('click', () => {
      if (mobileNavDrawer) mobileNavDrawer.classList.remove('is-open');
    });
  }

  if (mobileNavDrawer) {
    mobileNavDrawer.addEventListener('click', (e) => {
      if (e.target === mobileNavDrawer) mobileNavDrawer.classList.remove('is-open');
    });
    mobileNavDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNavDrawer.classList.remove('is-open');
      });
    });
  }

  // --- Admin CMS Live Updates ---
  const adminInterval = document.getElementById('admin-slide-interval');
  const adminIntervalVal = document.getElementById('admin-interval-val');
  const adminSlide1Accent = document.getElementById('admin-slide1-accent');
  const adminSlide2Accent = document.getElementById('admin-slide2-accent');
  const adminSaveSlideshowBtn = document.getElementById('admin-save-slideshow-btn');

  const adminTile1Label = document.getElementById('admin-tile1-label');
  const adminTile2Label = document.getElementById('admin-tile2-label');
  const adminTile3Label = document.getElementById('admin-tile3-label');
  const adminTile4Label = document.getElementById('admin-tile4-label');
  const adminSaveTilesBtn = document.getElementById('admin-save-tiles-btn');

  if (adminInterval) {
    adminInterval.addEventListener('input', (e) => {
      heroIntervalMs = parseInt(e.target.value, 10);
      if (adminIntervalVal) adminIntervalVal.textContent = `${heroIntervalMs}ms`;
      resetProgressTimer();
    });
  }

  if (adminSaveSlideshowBtn) {
    adminSaveSlideshowBtn.addEventListener('click', () => {
      if (adminSlide1Accent) heroSlides[0].accent = adminSlide1Accent.value;
      if (adminSlide2Accent) heroSlides[1].accent = adminSlide2Accent.value;
      applyThemeColors(heroSlides[currentSlideIndex]);
      alert('Slideshow settings updated live!');
    });
  }

  if (adminSaveTilesBtn) {
    adminSaveTilesBtn.addEventListener('click', () => {
      const tile1 = document.querySelector('#tile-1 .featured-tile-label');
      const tile2 = document.querySelector('#tile-2 .featured-tile-label');
      const tile3 = document.querySelector('#tile-3 .featured-tile-label');
      const tile4 = document.querySelector('#tile-4 .featured-tile-label');

      if (tile1 && adminTile1Label) tile1.textContent = adminTile1Label.value.toUpperCase();
      if (tile2 && adminTile2Label) tile2.textContent = adminTile2Label.value.toUpperCase();
      if (tile3 && adminTile3Label) tile3.textContent = adminTile3Label.value.toUpperCase();
      if (tile4 && adminTile4Label) tile4.textContent = adminTile4Label.value.toUpperCase();

      alert('Parallelogram Featured Posts tiles updated live!');
    });
  }

  // --- Commissions Form Submission ---
  const commissionForm = document.getElementById('commission-form');
  if (commissionForm) {
    commissionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Commission inquiry submitted! Akira Cozer will review your project parameters within 48 hours.');
      commissionForm.reset();
    });
  }

  // --- Initial Render ---
  renderCatalog('all');
  calculateEstimates();
  updateCartUI();
  applyThemeColors(heroSlides[0]);
});
