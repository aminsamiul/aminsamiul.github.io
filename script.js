/**
 * SAMIUL AMIN - ADVANCED INTERACTION ENGINE
 * GIS & Spatial Data Analyst | Urban & Regional Planner
 */

const ASSET_BASE = document.documentElement.getAttribute('data-base') || '';
const resolveAsset = (path) => (path && !/^(https?:|data:|\/)/i.test(path) ? `${ASSET_BASE}${path}` : path);

document.addEventListener('DOMContentLoaded', () => {
  initThemeSystem();
  initHeroGeospatialCanvas();
  initScrollEngine();
  initRevealAnimations();
  initStatsCounters();
  initGisLayerSimulator();
  initThesisGallery();
  initProjectSystem();
  initSkillSearch();
  initCopyButtons();
  initFloatingActionDock();
  initContactForm();
});

/* ==========================================================================
   Theme Management (Light / Dark + System Sync)
   ========================================================================== */

function initThemeSystem() {
  const themeToggle = document.getElementById('theme-toggle');
  const body = document.body;
  const savedTheme = localStorage.getItem('portfolio-theme');

  // Dark mode is default unless explicitly set to 'light' by the user
  const isDark = savedTheme ? savedTheme === 'dark' : true;

  function applyTheme(dark) {
    if (dark) {
      body.classList.add('theme-dark');
      if (themeToggle) themeToggle.textContent = '☀️';
    } else {
      body.classList.remove('theme-dark');
      if (themeToggle) themeToggle.textContent = '🌙';
    }
  }

  applyTheme(isDark);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nowDark = !body.classList.contains('theme-dark');
      applyTheme(nowDark);
      localStorage.setItem('portfolio-theme', nowDark ? 'dark' : 'light');
    });
  }
}

/* ==========================================================================
   Hero Interactive Geospatial Canvas (Network & Coordinate Laser)
   ========================================================================== */

function initHeroGeospatialCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let animationFrameId;
  let isCanvasActive = true;

  let mouse = { x: -1000, y: -1000, isHovering: false };

  function resize() {
    if (!canvas.parentElement) return;
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.isHovering = true;
    } else {
      mouse.isHovering = false;
    }
  });

  const NODE_COUNT = Math.min(48, Math.floor((window.innerWidth || 800) / 24));
  const MAX_DISTANCE = 140;
  const nodes = [];

  class GeoPoint {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.radius = Math.random() * 2 + 1.2;
      this.pulse = Math.random() * Math.PI * 2;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.pulse += 0.03;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    }

    draw() {
      const isDark = document.body.classList.contains('theme-dark');
      const pulseSize = this.radius + Math.sin(this.pulse) * 0.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(0.5, pulseSize), 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.75)' : 'rgba(2, 132, 199, 0.65)';
      ctx.fill();
    }
  }

  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push(new GeoPoint());
  }

  function render() {
    if (!isCanvasActive) return;

    ctx.clearRect(0, 0, width, height);
    const isDark = document.body.classList.contains('theme-dark');

    // Draw coordinate lines between nodes
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].update();
      nodes[i].draw();

      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.hypot(dx, dy);

        if (dist < MAX_DISTANCE) {
          const alpha = (1 - dist / MAX_DISTANCE) * (isDark ? 0.28 : 0.2);
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = isDark ? `rgba(56, 189, 248, ${alpha})` : `rgba(2, 132, 199, ${alpha})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      // Mouse proximity interaction
      if (mouse.isHovering) {
        const mdx = nodes[i].x - mouse.x;
        const mdy = nodes[i].y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 160) {
          const malpha = (1 - mdist / 160) * 0.45;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = isDark ? `rgba(52, 211, 153, ${malpha})` : `rgba(16, 185, 129, ${malpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    animationFrameId = requestAnimationFrame(render);
  }

  render();

  const heroSection = document.getElementById('home');
  if (heroSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isCanvasActive = entry.isIntersecting;
        if (isCanvasActive) render();
      });
    }, { threshold: 0.05 });
    observer.observe(heroSection);
  }
}

/* ==========================================================================
   Scroll Engine: Progress Bar, Navigation, Dock & Back-to-Top
   ========================================================================== */

function initScrollEngine() {
  const progressBar = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');
  const scrollRing = document.getElementById('scroll-ring-circle');
  const navLinks = document.getElementById('nav-links');
  const menuToggle = document.getElementById('menu-toggle');
    const currentYear = new Date().getFullYear();
  document.querySelectorAll('#year, .dynamic-year').forEach((el) => {
    el.textContent = currentYear;
  });

  // Mobile menu toggle & backdrop handling
  if (menuToggle && navLinks) {
    function toggleMobileMenu(open) {
      const shouldOpen = typeof open === 'boolean' ? open : !navLinks.classList.contains('is-open');
      navLinks.classList.toggle('is-open', shouldOpen);
      menuToggle.classList.toggle('is-active', shouldOpen);
      menuToggle.setAttribute('aria-expanded', String(shouldOpen));
    }

    menuToggle.addEventListener('click', () => toggleMobileMenu());

    // Close when clicking any nav link
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleMobileMenu(false));
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        toggleMobileMenu(false);
      }
    });

    // Close on click outside header
    document.addEventListener('click', (e) => {
      const header = document.querySelector('.site-header');
      if (header && !header.contains(e.target) && navLinks.classList.contains('is-open')) {
        toggleMobileMenu(false);
      }
    });
  }

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;

    // Header shadow on scroll
    const siteHeader = document.querySelector('.site-header');
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollTop > 20);
    }
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollRatio = docHeight > 0 ? scrollTop / docHeight : 0;

    // Top progress bar
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollRatio))})`;
    }

    // Circular back-to-top button
    if (backToTopBtn) {
      if (scrollTop > 380) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }

    if (scrollRing) {
      const totalDash = 140;
      scrollRing.style.strokeDashoffset = totalDash - scrollRatio * totalDash;
    }

    // ScrollSpy active link highlighting
    const sections = [...document.querySelectorAll('main section[id]')];
    const currentSection = sections.findLast((sec) => scrollTop >= sec.offsetTop - 140);
    
    if (currentSection) {
      const currentId = currentSection.id;

      if (navLinks) {
        navLinks.querySelectorAll('a').forEach((a) => {
          const href = a.getAttribute('href');
          if (href && href.startsWith('#')) {
            a.classList.toggle('active', href === `#${currentId}`);
          }
        });
      }

      
    }
  }, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ==========================================================================
   Scroll Reveal Animations
   ========================================================================== */

function initRevealAnimations() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   Animated Numeric Stats Counters
   ========================================================================== */

function initStatsCounters() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const target = entry.target;
        const endVal = parseFloat(target.getAttribute('data-target'));
        const prefix = target.getAttribute('data-prefix') || '';
        const suffix = target.getAttribute('data-suffix') || '';
        const decimals = parseInt(target.getAttribute('data-decimals') || '0', 10);
        const duration = 1500;
        const startTime = performance.now();

        function updateNumber(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          const currentVal = easeProgress * endVal;

          target.textContent = `${prefix}${currentVal.toFixed(decimals)}${suffix}`;

          if (progress < 1) {
            requestAnimationFrame(updateNumber);
          } else {
            target.textContent = `${prefix}${endVal.toFixed(decimals)}${suffix}`;
          }
        }

        requestAnimationFrame(updateNumber);
        observer.unobserve(target);
      }
    });
  }, { threshold: 0.35 });

  counters.forEach((c) => observer.observe(c));
}

/* ==========================================================================
   Interactive GIS Layer Simulator Component
   ========================================================================== */

const gisLayerData = {
  zoning: {
    title: "Pourashava Land Use & Urban Growth Zoning",
    metric: "15 Municipalities Modeled",
    tools: "ArcGIS Pro • QGIS • Geodatabase Topology",
    description: "Multi-class land use zoning, residential density gradients, commercial corridors, and projected 10-year urban expansion boundaries.",
    svg: `<svg viewBox="0 0 800 280" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="280" fill="transparent"/>
      <path d="M 40,80 Q 200,40 380,90 T 740,110 L 760,240 Q 520,270 300,230 Z" fill="rgba(16, 185, 129, 0.22)" stroke="#10b981" stroke-width="2"/>
      <path d="M 160,110 Q 320,80 480,120 T 680,180 L 640,230 Q 420,250 200,210 Z" fill="rgba(2, 132, 199, 0.25)" stroke="#0284c7" stroke-width="2"/>
      <circle cx="280" cy="150" r="30" fill="rgba(99, 102, 241, 0.35)" stroke="#6366f1" stroke-width="2.5"/>
      <text x="280" y="155" fill="currentColor" font-size="11" font-weight="700" text-anchor="middle">Central Core</text>
      <circle cx="520" cy="160" r="42" fill="rgba(245, 158, 11, 0.3)" stroke="#f59e0b" stroke-width="2"/>
      <text x="520" y="165" fill="currentColor" font-size="11" font-weight="700" text-anchor="middle">Growth Sector</text>
    </svg>`
  },
  drainage: {
    title: "Hydrology, Catchment & Drainage Network",
    metric: "100% Flow Connectivity QA",
    tools: "DEM • Flow Accumulation • QGIS",
    description: "Topographic slope analysis, natural storm runoff channels, drainage bottlenecks, and waterlogging vulnerability zones.",
    svg: `<svg viewBox="0 0 800 280" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="280" fill="transparent"/>
      <path d="M 60,40 Q 250,160 450,130 T 750,220" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
      <path d="M 180,60 Q 260,110 320,135" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="4,4"/>
      <path d="M 400,60 Q 440,100 450,130" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="4,4"/>
      <path d="M 580,90 Q 610,140 640,180" fill="none" stroke="#38bdf8" stroke-width="3.5"/>
      <circle cx="450" cy="130" r="8" fill="#ef4444"/>
      <text x="450" y="112" fill="#ef4444" font-size="11" font-weight="700" text-anchor="middle">Critical Sluice Point</text>
    </svg>`
  },
  thermal: {
    title: "Thermal Inequity & Land Surface Temp (LST)",
    metric: "Landsat 4–9 Thermal Bands",
    tools: "Google Earth Engine • Moran\'s I • Springer Book Chapter",
    description: "Microclimate surface temperature anomaly mapping, NDVI/NDBI indices correlation, and marginalized community heat risk modeling in Rajshahi.",
    svg: `<svg viewBox="0 0 800 280" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="heatGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ef4444" stop-opacity="0.6"/>
          <stop offset="60%" stop-color="#f59e0b" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.1"/>
        </radialGradient>
      </defs>
      <rect width="800" height="280" fill="transparent"/>
      <circle cx="340" cy="140" r="110" fill="url(#heatGrad)"/>
      <circle cx="560" cy="130" r="85" fill="url(#heatGrad)"/>
      <circle cx="340" cy="140" r="28" fill="rgba(239, 68, 68, 0.45)" stroke="#ef4444" stroke-width="2"/>
      <text x="340" y="145" fill="#ef4444" font-size="11" font-weight="700" text-anchor="middle">High LST (+4.2°C)</text>
      <text x="560" y="135" fill="#f59e0b" font-size="11" font-weight="700" text-anchor="middle">Moderate (+2.1°C)</text>
    </svg>`
  },
  accessibility: {
    title: "Infrastructure Gap & Spatial Accessibility Modeling",
    metric: "3 Upazilas • 270 FGDs",
    tools: "Network Analyst • KoboToolbox • Spatial Sampling",
    description: "Distance-decay travel time buffers to healthcare, schools, water supply points, and administrative nodes to identify underserved settlements.",
    svg: `<svg viewBox="0 0 800 280" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="280" fill="transparent"/>
      <circle cx="400" cy="140" r="120" fill="none" stroke="#10b981" stroke-width="1.5" stroke-dasharray="6,6"/>
      <circle cx="400" cy="140" r="75" fill="none" stroke="#0284c7" stroke-width="2"/>
      <circle cx="400" cy="140" r="35" fill="rgba(2, 132, 199, 0.25)" stroke="#0284c7" stroke-width="2.5"/>
      <circle cx="400" cy="140" r="6" fill="#0284c7"/>
      <text x="400" y="130" fill="currentColor" font-size="11" font-weight="700" text-anchor="middle">Civic Service Node</text>
      <text x="400" y="195" fill="currentColor" font-size="10" text-anchor="middle">10-min Walking Buffer</text>
      <text x="400" y="245" fill="currentColor" font-size="10" text-anchor="middle">20-min Service Radius</text>
    </svg>`
  }
};

function initGisLayerSimulator() {
  const container = document.getElementById('gis-canvas-view');
  const infoBox = document.getElementById('gis-layer-info-content');
  const buttons = document.querySelectorAll('.gis-layer-btn');
  if (!container || !infoBox || !buttons.length) return;

  window.setGisLayer = function(layerKey) {
    const data = gisLayerData[layerKey];
    if (!data) return;

    buttons.forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-layer') === layerKey);
    });

    container.innerHTML = data.svg;
    infoBox.innerHTML = `
      <div>
        <strong>${data.title}</strong> &bull; <span style="color: var(--primary);">${data.metric}</span>
        <p style="font-size: 0.82rem; color: var(--text-muted); margin-top: 2px;">${data.description}</p>
      </div>
      <div style="font-size: 0.78rem; background: var(--primary-bg-light); color: var(--primary); padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: 700; white-space: normal;">
        ${data.tools}
      </div>
    `;
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const layer = btn.getAttribute('data-layer');
      window.setGisLayer(layer);
    });
  });

  // Default initialize with zoning layer
  window.setGisLayer('zoning');
}

/* ==========================================================================
   Academic Thesis Maps Gallery & Lightbox (27 Maps & Figures)
   ========================================================================== */

const thesisGalleryImages = [
  { src: 'images/thesis/FinalThesis_image15.png', caption: 'Rajshahi Land Surface Temperature Map (2024) with Slum Hotspots' },
  { src: 'images/thesis/FinalThesis_image12.jpeg', caption: 'Land Use & Land Cover Change Map (2005–2024)' },
  { src: 'images/thesis/FinalThesis_image3.png', caption: 'Rajshahi Land Surface Temperature Map (2005)' },
  { src: 'images/thesis/FinalThesis_image4.png', caption: 'Academic Thesis Spatial Analysis Figure 4' },
  { src: 'images/thesis/FinalThesis_image5.png', caption: 'Academic Thesis Spatial Analysis Figure 5' },
  { src: 'images/thesis/FinalThesis_image7.png', caption: 'Academic Thesis Spatial Analysis Figure 7' },
  { src: 'images/thesis/FinalThesis_image8.png', caption: 'Academic Thesis Spatial Analysis Figure 8' },
  { src: 'images/thesis/FinalThesis_image9.png', caption: 'Academic Thesis Spatial Analysis Figure 9' },
  { src: 'images/thesis/FinalThesis_image10.png', caption: 'Academic Thesis Spatial Analysis Figure 10' },
  { src: 'images/thesis/FinalThesis_image11.png', caption: 'Academic Thesis Spatial Analysis Figure 11' },
  { src: 'images/thesis/FinalThesis_image13.png', caption: 'Academic Thesis Spatial Analysis Figure 13' },
  { src: 'images/thesis/FinalThesis_image14.png', caption: 'Academic Thesis Spatial Analysis Figure 14' },
  { src: 'images/thesis/FinalThesis_image17.png', caption: 'Academic Thesis Spatial Analysis Figure 17' },
  { src: 'images/thesis/FinalThesis_image19.png', caption: 'Academic Thesis Spatial Analysis Figure 19' },
  { src: 'images/thesis/FinalThesis_image20.png', caption: 'Academic Thesis Spatial Analysis Figure 20' },
  { src: 'images/thesis/FinalThesis_image21.png', caption: 'Academic Thesis Spatial Analysis Figure 21' },
  { src: 'images/thesis/FinalThesis_image22.png', caption: 'Academic Thesis Spatial Analysis Figure 22' },
  { src: 'images/thesis/FinalThesis_image23.png', caption: 'Academic Thesis Spatial Analysis Figure 23' },
  { src: 'images/thesis/FinalThesis_image28.png', caption: 'Academic Thesis Spatial Analysis Figure 28' },
  { src: 'images/thesis/FinalThesis_image29.jpeg', caption: 'Academic Thesis Spatial Analysis Figure 29' },
  { src: 'images/thesis/FinalThesis_image30.jpeg', caption: 'Academic Thesis Spatial Analysis Figure 30' },
  { src: 'images/thesis/FinalThesis_image31.jpeg', caption: 'Academic Thesis Spatial Analysis Figure 31' },
  { src: 'images/thesis/FinalThesis_image32.jpeg', caption: 'Academic Thesis Spatial Analysis Figure 32' },
  { src: 'images/thesis/FinalThesis_image33.jpeg', caption: 'Academic Thesis Spatial Analysis Figure 33' },
  { src: 'images/thesis/FinalThesis_image35.jpeg', caption: 'Academic Thesis Spatial Analysis Figure 35' },
  { src: 'images/thesis/FinalThesis_image36.jpeg', caption: 'Academic Thesis Spatial Analysis Figure 36' },
  { src: 'images/thesis/FinalThesis_image37.jpeg', caption: 'Academic Thesis Spatial Analysis Figure 37' }
];

function initThesisGallery() {
  const stageImg = document.getElementById('thesis-stage-img');
  const stageCounter = document.getElementById('thesis-stage-counter');
  const thumbStrip = document.getElementById('thesis-thumb-strip');
  const lightbox = document.getElementById('image-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close-btn');
  const lightboxPrev = document.getElementById('lightbox-prev-btn');
  const lightboxNext = document.getElementById('lightbox-next-btn');

  window.currentThesisSlide = 0;

  if (thumbStrip) {
    thumbStrip.innerHTML = thesisGalleryImages.map((img, idx) => `
      <button
        type="button"
        class="project-thumb-btn${idx === 0 ? ' active' : ''}"
        data-slide="${idx}"
        onclick="setThesisSlide(${idx})"
        title="${img.caption}"
        aria-label="Preview thesis map ${idx + 1} of ${thesisGalleryImages.length}"
      >
        <img src="${resolveAsset(img.src)}" alt="${img.caption}" loading="lazy" />
      </button>
    `).join('');
  }

  window.setThesisSlide = function(index) {
    const total = thesisGalleryImages.length;
    const nextIdx = ((index % total) + total) % total;
    window.currentThesisSlide = nextIdx;
    const item = thesisGalleryImages[nextIdx];
    const resolvedSrc = resolveAsset(item.src);

    if (stageImg) {
      stageImg.src = resolvedSrc;
      stageImg.alt = item.caption;
    }
    if (stageCounter) {
      stageCounter.textContent = `🗺️ ${nextIdx + 1} / ${total} Maps`;
    }
    if (thumbStrip) {
      thumbStrip.querySelectorAll('.project-thumb-btn').forEach((btn, i) => {
        const isActive = i === nextIdx;
        btn.classList.toggle('active', isActive);
        if (isActive) {
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
    }
    if (lightbox && lightbox.classList.contains('is-open')) {
      if (lightboxImg) {
        lightboxImg.src = resolvedSrc;
        lightboxImg.alt = item.caption;
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = `${nextIdx + 1} / ${total} — ${item.caption}`;
      }
    }
  };

  window.stepThesisSlide = function(delta) {
    window.setThesisSlide((window.currentThesisSlide || 0) + delta);
  };

  window.openThesisLightbox = function(index) {
    if (!lightbox) return;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setThesisSlide(typeof index === 'number' ? index : (window.currentThesisSlide || 0));
  };

  window.closeThesisLightbox = function() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    const projectModal = document.getElementById('project-modal');
    if (!projectModal || !projectModal.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  };

  if (lightboxClose) lightboxClose.addEventListener('click', window.closeThesisLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => window.stepThesisSlide(-1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => window.stepThesisSlide(1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) window.closeThesisLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') window.closeThesisLightbox();
    else if (e.key === 'ArrowLeft') window.stepThesisSlide(-1);
    else if (e.key === 'ArrowRight') window.stepThesisSlide(1);
  });
}

/* ==========================================================================
   Project System: Filter & Case Study Modal
   ========================================================================== */

const projectDetailsDatabase = {
  'lged-iugip': {
    badge: 'LGED IUGIP Master Planning',
    title: 'Preparation of Urban Master Plan for 15 Pourashavas',
    client: 'Local Government Engineering Department (LGED) & PDRC',
    overview: 'Formulated GIS-supported spatial planning and infrastructure development analytical frameworks across fifteen (15) Pourashava municipalities under the Improving Urban Governance and Infrastructure Program (IUGIP).',
    sections: [
      {
        heading: 'Spatial Methodology & Analysis',
        content: 'Integrated multi-source high-resolution satellite imagery and topographic survey data to perform comprehensive spatial modeling of land use dynamics, existing road networks, and natural drainage channels. Modeled 10-year urban expansion trajectories using ArcGIS Pro and QGIS.'
      },
      {
        heading: 'Geodatabase Architecture & QA/QC',
        content: 'Designed and standardized enterprise-grade geodatabases with strict topological rules, attribute integrity constraints, and complete metadata documentation across all 15 municipal project deliverables.'
      },
      {
        heading: 'Key Deliverables & Decision Support',
        content: 'Generated comprehensive cartographic atlases including Land Use Zoning Plans, Ward Action Plans, Infrastructure Development Proposals, and Drainage Master Plans used directly by municipal authorities and LGED executive engineers.'
      }
    ],
    download: {
      name: 'IUGIP_Chudanga_Alamdanga.gdb',
      meta: 'Alamdanga Pourashava Sample Esri File Geodatabase • 24.8 MB (.zip)',
      href: 'data/IUGIP_Chudanga_Alamdanga.gdb.zip',
      filename: 'IUGIP_Chudanga_Alamdanga.gdb.zip'
    },
    tools: ['ArcGIS Pro', 'ArcMap', 'QGIS', 'Spatial Analyst', 'Geodatabase Design', 'Topological Modeling']
  },
  'lged-utmidp': {
    badge: 'LGED UTMIDP Spatial Sampling',
    title: 'Upazila Town Master Plan & Infrastructure Framework',
    client: 'Local Government Engineering Department (LGED) & PDRC',
    overview: 'Engineered GIS-based spatial sampling frameworks and socio-economic infrastructure gap assessments across three non-municipal Upazila growth centers.',
    sections: [
      {
        heading: 'Spatial Sampling Design',
        content: 'Developed a statistically robust spatial sampling model factoring in settlement clustering, distance decay to civic amenities, and transport network accessibility to optimize socio-economic survey enumerator coverage.'
      },
      {
        heading: 'Infrastructure Gap Analysis',
        content: 'Mapped spatial disparities in access to potable water, healthcare facilities, solid waste disposal points, and educational institutions, providing evidence-based priority zones for basic infrastructure investment.'
      }
    ],
    tools: ['QGIS', 'Spatial Sampling', 'Network Analysis', 'KoboToolbox', 'Accessibility Modeling']
  },
  'mod-cantonment': {
    badge: 'Ministry of Defense Feasibility Study',
    title: 'Physical Infrastructure Feasibility for Barisal & Ramu Cantonment Boards',
    client: 'Ministry of Defense, Govt of Bangladesh & PDRC',
    overview: 'Conducted rigorous GIS base mapping, site suitability evaluations, and spatial feasibility assessments for physical facilities development in newly established Cantonment Board zones.',
    sections: [
      {
        heading: 'Site Context & Multicriteria Suitability',
        content: 'Performed multi-criteria spatial suitability evaluations (MCE) incorporating elevation gradients, proximity to transportation corridors, soil stability, and flood inundation risk layers.'
      },
      {
        heading: 'Technical Narrative & Feasibility Reporting',
        content: 'Authored technical report sections harmonizing GIS-derived locational insights with strategic infrastructure and environmental governance narratives.'
      }
    ],
    tools: ['ArcGIS', 'Digital Elevation Modeling (DEM)', 'Multi-Criteria Evaluation (MCE)', 'Cartography']
  },
  'thesis-heat': {
    badge: 'Academic Thesis',
    title: 'Urban Change and Thermal Inequity: LST & Heat Vulnerability in Rajshahi',
    client: 'RUET Academic Thesis (Supervisor: Sakib Zubayer)',
    overview: 'Comprehensive empirical investigation integrating Landsat thermal remote sensing, spatial statistics, and socio-demographic microdata to map urban thermal disparities and vulnerability among marginalized populations.',
    sections: [
      {
        heading: 'Remote Sensing & Land Surface Temperature',
        content: 'Processed multi-temporal Landsat 4–9 thermal infrared (TIR) and multispectral bands via Google Earth Engine to compute Land Surface Temperature (LST), Normalized Difference Vegetation Index (NDVI), and Normalized Difference Built-Up Index (NDBI).'
      },
      {
        heading: 'Socio-Spatial Vulnerability Index',
        content: 'Constructed an integrated Urban Thermal Vulnerability Index (UTVI) using spatial autocorrelation (Moran\'s I) and Hot Spot Analysis (Getis-Ord Gi*) to pinpoint clusters of marginalized communities facing acute heat stress.'
      }
    ],
    gallery: true,
    tools: ['Google Earth Engine', 'Landsat 4-9', 'Spatial Statistics', 'LST Extraction', 'Policy Analysis']
  },
  'rural-lulc-study': {
    badge: 'Peer-Reviewed Journal Publication',
    title: 'Land Use Change, Driving Mechanisms & Future Rural Land Use Planning (Manda, Naogaon)',
    client: 'Journal of Experimental Sciences (Vol. 17, pp. 1–9, Oct 2026) • Corresponding Author',
    overview: 'Empirical study combining multi-temporal LULC classification (2017–2022) and structured household surveys in Manda Upazila, Naogaon District to quantify rural agricultural land conversion, identify socioeconomic driving forces, and formulate policy-aligned land use planning strategies.',
    sections: [
      {
        heading: 'LULC Change Detection (2017–2022)',
        content: 'Mapped multi-temporal land cover changes across Manda Upazila, revealing that built-up areas doubled from 12% to 24% while vegetation cover dropped from 10% to 4%, water bodies fell from 6% to 3%, and agricultural land declined from 71% to 69%.'
      },
      {
        heading: 'Statistical Analysis & Driving Mechanisms',
        content: 'Applied descriptive statistics, Pearson correlation, ANOVA, and regression modeling to rural household survey data (N = 60). Identified low agricultural profitability (36.23%), market forces (18.84%), population growth (14.49%), and land fragmentation (10.14%) as primary drivers, with 67% reporting reduced agricultural productivity.'
      },
      {
        heading: 'Policy Recommendations & Publication Info',
        content: 'Proposed rural land use zoning, wetland protection, compact institutional placement, and agro-industrial incentives aligned with the National Land Use Policy (79.71% rated planning very important; 84.06% favored agriculture-based industries). Published in Journal of Experimental Sciences, 2026, 17: 1–9. DOI: 10.25081/jes.2026.v17.10104.'
      }
    ],
    tools: ['LULC Classification', 'GIS Mapping', 'SPSS', 'ANOVA & Regression', 'Policy Analysis', 'DOI: 10.25081/jes.2026.v17.10104']
  },
  'jute-study': {
    badge: 'Peer-Reviewed Journal Publication',
    title: 'Constraints of Jute Cultivation & Market Value Analysis (Paba, Rajshahi)',
    client: 'International Journal of Scientific Agriculture (IJSA, 2024)',
    overview: 'Empirical research analyzing socio-economic bottlenecks, production costs, and market chain dynamics for sustainable agriculture in Northern Bangladesh.',
    sections: [
      {
        heading: 'Research Methodology & Field Investigation',
        content: 'Conducted household surveys, in-depth grower interviews, and participatory rural appraisals (PRA) in Bhugroil, Paba Upazila to quantify market margins and middleman distortions.'
      },
      {
        heading: 'Publication & Citation Information',
        content: 'Published in IJSA, Vol. 09, No. 4, March 2024. DOI: 10.25081/jsa.2025.v9.9504.'
      }
    ],
    tools: ['SPSS', 'Quantitative Survey', 'Market Chain Analysis', 'Academic Writing', 'DOI: 10.25081/jsa.2025.v9.9504']
  },
  'betar-study': {
    badge: 'Research Study & Qualitative Evaluation',
    title: 'Role of Bangladesh Betar in Socio-Economic & Cultural Development',
    client: 'Bangladesh Betar & PDRC (Apr 2026 – Jun 2026)',
    overview: 'Led field data collection and qualitative thematic synthesis evaluating public broadcasting impact on agricultural dissemination and rural cultural heritage in Northern Bangladesh.',
    sections: [
      {
        heading: 'Participatory Facilitation',
        content: 'Facilitated 3 Focus Group Discussions (FGDs) and conducted 15 Key Informant Interviews (KIIs) with community leaders, farmers, and media practitioners.'
      },
      {
        heading: 'Thematic Analysis & Documentation',
        content: 'Conducted qualitative coding and thematic synthesis to inform national media policy and strategic broadcast scheduling.'
      }
    ],
    tools: ['FGD & KII Facilitation', 'Qualitative Synthesis', 'Thematic Analysis', 'Technical Reporting']
  }
};

function initProjectSystem() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue || category.includes(filterValue)) {
          card.style.display = 'flex';
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'translateY(0)'; }, 30);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          setTimeout(() => { card.style.display = 'none'; }, 200);
        }
      });
    });
  });

  const modalOverlay = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBadge = document.getElementById('modal-project-badge');
  const modalTitle = document.getElementById('modal-project-title');
  const modalClient = document.getElementById('modal-project-client');
  const modalOverview = document.getElementById('modal-project-overview');
  const modalBody = document.getElementById('modal-project-body');
  const modalTechStack = document.getElementById('modal-project-tech');

  window.openProjectModal = function(projectId) {
    const data = projectDetailsDatabase[projectId];
    if (!data || !modalOverlay) return;

    if (modalBadge) modalBadge.textContent = data.badge;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalClient) modalClient.textContent = `Client / Institution: ${data.client}`;
    if (modalOverview) modalOverview.textContent = data.overview;

    if (modalBody) {
      let bodyHtml = data.sections.map((s) => `
        <div>
          <div class="modal-section-h">${s.heading}</div>
          <p>${s.content}</p>
        </div>
      `).join('');

      if (data.download) {
        bodyHtml += `
          <div>
            <div class="modal-section-h">Sample Geodatabase Deliverable</div>
            <div class="project-file-card">
              <div class="project-file-info">
                <span class="project-file-icon" aria-hidden="true">🗄️</span>
                <div class="project-file-meta">
                  <div class="project-file-name">${data.download.name}</div>
                  <div class="project-file-sub">${data.download.meta}</div>
                </div>
              </div>
              <a class="btn btn-primary btn-sm project-file-btn" href="${resolveAsset(data.download.href)}" download="${data.download.filename}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                <span>Download .gdb</span>
              </a>
            </div>
          </div>
        `;
      }

      if (data.gallery && Array.isArray(thesisGalleryImages) && thesisGalleryImages.length) {
        bodyHtml += `
          <div>
            <div class="modal-section-h">Thesis Maps &amp; Analytical Figures (${thesisGalleryImages.length})</div>
            <div class="modal-gallery-grid">
              ${thesisGalleryImages.map((img, idx) => `
                <button type="button" class="modal-gallery-item" onclick="openThesisLightbox(${idx})" title="Click to enlarge: ${img.caption}">
                  <img src="${resolveAsset(img.src)}" alt="${img.caption}" loading="lazy" />
                  <span class="modal-gallery-num">#${idx + 1}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      modalBody.innerHTML = bodyHtml;
    }

    if (modalTechStack) {
      modalTechStack.innerHTML = data.tools.map((t) => {
        if (t.startsWith('DOI:')) {
          const doiId = t.replace(/^DOI:\s*/i, '').trim();
          const doiUrl = `https://doi.org/${doiId}`;
          return `
            <button
              type="button"
              class="tech-tag copy-doi-btn"
              data-copy-text="${doiUrl}"
              data-copy-toast="DOI link copied to clipboard!"
              title="Click to copy DOI link"
              aria-label="Copy DOI link ${doiUrl}"
            >
              <svg class="copy-doi-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              <span class="copy-doi-label">${t}</span>
            </button>
          `;
        }
        return `<span class="tech-tag">${t}</span>`;
      }).join('');
    }

    modalOverlay.classList.add('is-open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  window.closeProjectModal = function() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('is-open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', window.closeProjectModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) window.closeProjectModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('is-open')) {
      window.closeProjectModal();
    }
  });
}

/* ==========================================================================
   Realtime Skill Search & Highlights
   ========================================================================== */

function initSkillSearch() {
  const searchInput = document.getElementById('skill-search-input');
  if (!searchInput) return;

  const skillCategories = document.querySelectorAll('.skill-category-card');

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();

    skillCategories.forEach((cat) => {
      let hasVisible = false;
      const badges = cat.querySelectorAll('.skill-badge');

      badges.forEach((badge) => {
        const text = badge.textContent.toLowerCase();
        if (text.includes(query)) {
          badge.style.display = 'inline-flex';
          hasVisible = true;
        } else {
          badge.style.display = 'none';
        }
      });

      cat.style.display = hasVisible ? 'block' : 'none';
    });
  });
}

/* ==========================================================================
   Clipboard & Animated Toast Notifications
   ========================================================================== */

function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
  }
  return fallbackCopyText(text);
}

function fallbackCopyText(text) {
  return new Promise((resolve, reject) => {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'fixed';
    tempInput.style.top = '-9999px';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.focus();
    tempInput.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(tempInput);
      if (ok) resolve();
      else reject(new Error('execCommand copy failed'));
    } catch (err) {
      document.body.removeChild(tempInput);
      reject(err);
    }
  });
}

window.copyContact = function(text, successMsg) {
  copyToClipboard(text)
    .then(() => showToast(successMsg || 'Copied to clipboard!'))
    .catch(() => showToast('Failed to copy to clipboard'));
};

function initCopyButtons() {
  const COPY_ICON_PATHS = '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>';
  const CHECK_ICON_PATHS = '<polyline points="20 6 9 17 4 12"></polyline>';

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy-doi-btn[data-copy-text]');
    if (!btn) return;

    const textToCopy = btn.getAttribute('data-copy-text');
    const toastMsg = btn.getAttribute('data-copy-toast') || 'Link copied to clipboard!';
    if (!textToCopy) return;

    const labelEl = btn.querySelector('.copy-doi-label');
    const iconEl = btn.querySelector('.copy-doi-icon');

    if (labelEl && !btn.dataset.originalLabel) {
      btn.dataset.originalLabel = labelEl.textContent;
    }

    copyToClipboard(textToCopy)
      .then(() => {
        showToast(toastMsg);

        if (btn._copyResetTimer) {
          clearTimeout(btn._copyResetTimer);
        }

        btn.classList.add('is-copied');
        if (labelEl) labelEl.textContent = 'Copied Link!';
        if (iconEl) iconEl.innerHTML = CHECK_ICON_PATHS;

        btn._copyResetTimer = setTimeout(() => {
          btn.classList.remove('is-copied');
          if (labelEl && btn.dataset.originalLabel) {
            labelEl.textContent = btn.dataset.originalLabel;
          }
          if (iconEl) iconEl.innerHTML = COPY_ICON_PATHS;
          btn._copyResetTimer = null;
        }, 2000);
      })
      .catch(() => {
        showToast('Could not copy link. Please copy manually.');
      });
  });
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>✓</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2800);
}

/* ==========================================================================
   Bottom-Right Floating WhatsApp & Quick-Action Dock
   ========================================================================== */

function initFloatingActionDock() {
  if (document.getElementById('floating-action-dock')) return;

  const WHATSAPP_URL = 'https://wa.me/qr/RU3WSMBYZIPUK1';
  const cvPdfHref = resolveAsset('Samiul_Amin_GIS_Urban_Planning_CV.pdf');

  const dock = document.createElement('div');
  dock.id = 'floating-action-dock';
  dock.className = 'floating-action-dock no-print';
  dock.setAttribute('aria-label', 'Quick contact and actions');

  dock.innerHTML = `
    <div class="quick-dock-menu" id="quick-dock-menu" aria-hidden="true">
      <a class="dock-mini-btn" href="mailto:aminsamiul968@gmail.com" title="Send Email">
        <span>✉️</span> <span>Email Me</span>
      </a>
      <a class="dock-mini-btn" href="tel:+8801817057387" title="Call +880 1817-057387">
        <span>📞</span> <span>Call Now</span>
      </a>
      <a class="dock-mini-btn" href="https://linkedin.com/in/aminsamiul" target="_blank" rel="noopener noreferrer" title="LinkedIn Profile">
        <span>🔗</span> <span>LinkedIn</span>
      </a>
      <a class="dock-mini-btn" href="${cvPdfHref}" download="Samiul_Amin_CV.pdf" title="Download CV PDF">
        <span>📄</span> <span>Download CV</span>
      </a>
      <button type="button" class="dock-mini-btn" id="dock-share-btn" title="Copy current page link">
        <span>📋</span> <span>Copy Page Link</span>
      </button>
    </div>

    <div class="dock-fab-row">
      <button
        type="button"
        class="dock-toggle-btn"
        id="dock-toggle-btn"
        aria-expanded="false"
        aria-controls="quick-dock-menu"
        aria-label="Toggle quick actions menu"
        title="Quick actions"
      >+</button>

      <a
        class="whatsapp-fab"
        href="${WHATSAPP_URL}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Samiul Amin on WhatsApp"
        title="Chat on WhatsApp"
      >
        <span class="whatsapp-fab-tooltip">Chat on WhatsApp</span>
        <svg width="24" height="24" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.2 28.8l6.58-1.72a12.74 12.74 0 0 0 6.22 1.61h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.004 3.2zm0 23.33h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.9 1.02 1.04-3.8-.25-.4a10.58 10.58 0 0 1-1.63-5.64c0-5.86 4.77-10.63 10.64-10.63 2.84 0 5.51 1.11 7.51 3.12a10.56 10.56 0 0 1 3.11 7.52c0 5.86-4.77 10.62-10.71 10.62zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.51-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z"/>
        </svg>
      </a>
    </div>
  `;

  document.body.appendChild(dock);

  const toggleBtn = document.getElementById('dock-toggle-btn');
  const menu = document.getElementById('quick-dock-menu');
  const shareBtn = document.getElementById('dock-share-btn');

  function setDockOpen(open) {
    dock.classList.toggle('is-expanded', open);
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(open));
    if (menu) menu.setAttribute('aria-hidden', String(!open));
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDockOpen(!dock.classList.contains('is-expanded'));
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      window.copyContact(window.location.href, 'Page link copied to clipboard!');
      setDockOpen(false);
    });
  }

  document.addEventListener('click', (e) => {
    if (dock.classList.contains('is-expanded') && !dock.contains(e.target)) {
      setDockOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dock.classList.contains('is-expanded')) {
      setDockOpen(false);
    }
  });
}

/* ==========================================================================
   Contact Form Validation & Live Email Delivery (FormSubmit + Mailto Fallback)
   ========================================================================== */

function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('contact-submit-btn') || form?.querySelector('button[type="submit"]');
  if (!form || !statusEl) return;

  const RECIPIENT_EMAIL = 'aminsamiul968@gmail.com';
  const ENDPOINT = `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const honey = form.querySelector('input[name="_honey"]')?.value.trim();
    if (honey) return; // Silently drop bot submissions

    const name = form.querySelector('input[name="name"]')?.value.trim();
    const email = form.querySelector('input[name="email"]')?.value.trim();
    const subject = form.querySelector('input[name="subject"]')?.value.trim();
    const message = form.querySelector('textarea[name="message"]')?.value.trim();

    if (!name || !email || !subject || !message) {
      statusEl.textContent = 'Please complete all required fields (Name, Email, Subject, and Message).';
      statusEl.className = 'form-status-msg error';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      statusEl.textContent = 'Please enter a valid email address.';
      statusEl.className = 'form-status-msg error';
      return;
    }

    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${RECIPIENT_EMAIL}&su=${encodedSubject}&body=${encodedBody}`;
    const mailtoHref = `mailto:${RECIPIENT_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`;
    const isLocalPreview =
      window.location.protocol === 'file:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    // FormSubmit AJAX requires a live public domain; on localhost open pre-filled Gmail compose immediately
    if (isLocalPreview) {
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
      statusEl.innerHTML = `Opening Gmail with your pre-filled message to <strong>${RECIPIENT_EMAIL}</strong>. <br><a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline; font-weight: 700;">Open in Gmail ↗</a> &bull; <a href="${mailtoHref}" style="color: inherit; text-decoration: underline; font-weight: 700;">Use Default Email App →</a>`;
      statusEl.className = 'form-status-msg success';
      showToast('Opening Gmail compose with your message!');
      form.reset();
      return;
    }

    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending...</span> <span>⏳</span>';
    }
    statusEl.textContent = 'Sending your message...';
    statusEl.className = 'form-status-msg';
    statusEl.style.display = 'block';

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('_replyto', email);
      formData.append('subject', subject);
      formData.append('_subject', `[Portfolio] ${subject}`);
      formData.append('message', message);
      formData.append('_template', 'table');
      formData.append('_captcha', 'false');

      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      });

      const result = await response.json().catch(() => ({}));
      const isOk = response.ok && (result.success === true || result.success === 'true');

      if (isOk) {
        statusEl.textContent = `Thank you, ${name}! Your message has been sent directly to ${RECIPIENT_EMAIL}.`;
        statusEl.className = 'form-status-msg success';
        showToast('Email sent successfully!');
        form.reset();
      } else {
        throw new Error(result.message || 'Email delivery requires activation');
      }
    } catch (err) {
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
      statusEl.innerHTML = `Opened Gmail with your pre-filled message! You can also click: <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline; font-weight: 700;">Send via Gmail ↗</a> &bull; <a href="${mailtoHref}" style="color: inherit; text-decoration: underline; font-weight: 700;">Send via Email App →</a>`;
      statusEl.className = 'form-status-msg success';
      showToast('Opened Gmail compose with your message!');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });
}
