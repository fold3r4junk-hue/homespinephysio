import '@fontsource-variable/manrope';
import Lenis from 'lenis';
import { PRACTICE } from '../data/practice.js';
import { initStarfield } from './starfield.js';

const SPINE_REGIONS = [
  {
    id: 'lumbar',
    label: 'Lower Back',
    code: 'LUMBAR SPINE · L1 – L5',
    title: 'Lower Back Pain & Sciatica',
    summary:
      'The most common source of spinal pain and nerve irritation. Assessed thoroughly at home without the strain of travelling or sitting in a clinic waiting room.',
    items: [
      'Sciatica and leg pain travelling from the lower back or buttock',
      'Lumbar disc prolapse (slipped disc) and acute flare-ups',
      'Mechanical low back pain, stiffness, and sudden spasms',
      'Spinal stenosis (narrowing of the spinal canal) affecting walking',
    ],
  },
  {
    id: 'cervical',
    label: 'Neck',
    code: 'CERVICAL SPINE · C1 – C7',
    title: 'Neck Pain & Trapped Nerves',
    summary:
      'Gentle, thorough neurological assessment and hands-on care for persistent neck stiffness, trapped nerves, and headaches arising from the upper spine.',
    items: [
      'Neck pain, stiffness, and restricted turning',
      'Arm pain, tingling, or numbness from a trapped nerve in the neck',
      'Whiplash-associated discomfort and postural strain',
      'Neck-related headaches',
    ],
  },
  {
    id: 'thoracic',
    label: 'Upper & Mid Back',
    code: 'THORACIC SPINE · T1 – T12',
    title: 'Upper Back, Rib & Fracture Care',
    summary:
      'Careful diagnostic assessment for mid-back pain, desk-related stiffness, and safe, reassuring rehabilitation following osteoporotic vertebral fractures.',
    items: [
      'Upper and mid-back aching or shoulder-blade tension',
      'Postural and desk-related spinal discomfort',
      'Osteoporotic vertebral compression fractures',
      'Rib and chest-wall musculoskeletal pain',
    ],
  },
  {
    id: 'pelvis',
    label: 'Pelvis & Tailbone',
    code: 'SACRUM & COCCYX',
    title: 'Pelvic, Buttock & Tailbone Pain',
    summary:
      'Targeted assessment distinguishing true spinal referral from sacroiliac, hip, and tailbone discomfort—with practical seating and daily-movement adjustments at home.',
    items: [
      'Sacroiliac joint pain and lower buttock aching',
      'Tailbone (coccyx) pain aggravated by sitting',
      'Buttock and referred hip pain',
      'Pregnancy-related pelvic girdle pain',
    ],
  },
];

/** Safe DOM helper & URL scheme validator */
function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else if (k === 'style') node.setAttribute('style', v);
    else if (k === 'href') node.setAttribute('href', safeHref(v));
    else node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (typeof child === 'string') node.appendChild(document.createTextNode(child));
    else if (child) node.appendChild(child);
  }
  return node;
}

function safeHref(url) {
  const str = String(url || '').trim();
  if (/^(https?:|mailto:|tel:|\.\/|#)/i.test(str)) return str;
  return '#';
}

/**
 * Shared UI Controller for HomeSpinePhysio (index.html, contact.html, privacy.html)
 */
export function initApp() {
  const html = document.documentElement;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  html.classList.add('js-tabs');

  let reducedMotion = localStorage.getItem('spine_reduced_motion') === '1' || prefersReduced;
  let largeText = localStorage.getItem('spine_large_text') === '1';

  if (!reducedMotion) html.classList.add('js-anim');
  if (reducedMotion) html.classList.add('reduced-motion');
  if (largeText) html.classList.add('large-text');

  // 1. Hydrate bound attributes safely via DOM APIs (static HTML already pre-rendered for SEO/GEO)
  hydratePracticeData();

  // 2. Option C: "From Hospital to Home" Opening Sequence (deliberate 1.5s 000% -> 100% counter)
  let spineCtrl = { setPaused() {}, playPortalOpening() {} };
  const preloader = document.querySelector('.preloader');
  let preloaderFinished = false;

  if (preloader) {
    if (reducedMotion) {
      preloader.classList.add('is-done');
      preloaderFinished = true;
    } else {
      const numEl = preloader.querySelector('.preloader__num');
      const axisEl = preloader.querySelector('.preloader__axis-fill');
      const start = performance.now();
      const duration = 1500;
      function stepPreloader(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 2.4);
        const pct = Math.round(eased * 100);
        if (numEl) numEl.textContent = `${String(pct).padStart(3, '0')}%`;
        if (axisEl) axisEl.style.setProperty('--intro-pct', `${pct}%`);
        if (progress < 1) {
          requestAnimationFrame(stepPreloader);
        } else {
          setTimeout(() => {
            preloader.classList.add('is-done');
            preloaderFinished = true;
            spineCtrl.playPortalOpening();
          }, 180);
        }
      }
      requestAnimationFrame(stepPreloader);
    }
  }

  // 3. Lenis Smooth Scroll
  let lenis = null;
  let lenisRaf = null;

  function startLenis() {
    if (reducedMotion || lenis) return;
    lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    function raf(time) {
      if (!lenis) return;
      lenis.raf(time);
      lenisRaf = requestAnimationFrame(raf);
    }
    lenisRaf = requestAnimationFrame(raf);
  }

  function stopLenis() {
    if (lenisRaf) {
      cancelAnimationFrame(lenisRaf);
      lenisRaf = null;
    }
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
  }

  startLenis();

  // 4. Load Three.js 3D Spine + Sculptural Hands immediately during preloader so it glides in at 100%
  const spineCanvas = document.getElementById('spine-canvas');
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  if (spineCanvas && !saveData) {
    import('./spineScene.js')
      .then(({ initSpineScene }) => {
        spineCtrl = initSpineScene(spineCanvas);
        spineCtrl.setPaused(reducedMotion);
        if (preloaderFinished && !reducedMotion) {
          spineCtrl.playPortalOpening();
        }
      })
      .catch(() => {});
  }

  const starCtrl = initStarfield(document.getElementById('starfield-canvas'));
  starCtrl.setPaused(reducedMotion);

  // 5. Accessibility Toggles (II Pause Animations & A+ Larger Text)
  const motionBtns = document.querySelectorAll('[data-toggle-motion]');
  const textBtns = document.querySelectorAll('[data-toggle-text]');

  function syncA11yButtons() {
    motionBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(reducedMotion));
      btn.setAttribute('title', reducedMotion ? 'Resume animations' : 'Stop animations');
      btn.textContent = reducedMotion ? '▶' : 'II';
    });
    textBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(largeText));
      btn.setAttribute('title', largeText ? 'Standard text size' : 'Larger text');
    });
  }

  syncA11yButtons();

  motionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      reducedMotion = !reducedMotion;
      html.classList.toggle('reduced-motion', reducedMotion);
      localStorage.setItem('spine_reduced_motion', reducedMotion ? '1' : '0');
      spineCtrl.setPaused(reducedMotion);
      starCtrl.setPaused(reducedMotion);
      if (reducedMotion) stopLenis();
      else startLenis();
      syncA11yButtons();
    });
  });

  textBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      largeText = !largeText;
      html.classList.toggle('large-text', largeText);
      localStorage.setItem('spine_large_text', largeText ? '1' : '0');
      syncA11yButtons();
    });
  });

  // 6. Full-screen Menu Drawer
  const drawer = document.getElementById('site-drawer');
  const openDrawerBtns = document.querySelectorAll('[data-open-drawer]');
  const closeDrawerBtns = document.querySelectorAll('[data-close-drawer]');

  function setDrawerOpen(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) {
      if (open) lenis.stop();
      else lenis.start();
    }
  }

  openDrawerBtns.forEach((b) => b.addEventListener('click', () => setDrawerOpen(true)));
  closeDrawerBtns.forEach((b) => b.addEventListener('click', () => setDrawerOpen(false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      setDrawerOpen(false);
      if (lenis) {
        lenis.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // 7. Header Scroll, Golden Rails, Stage Transitions & Day-to-Night Inversion
  const header = document.querySelector('.testata');
  const notteSection = document.getElementById('notte');
  const manifestoLines = document.querySelectorAll('.manifesto__line');
  const scrollPill = document.getElementById('golden-scroll-pill');
  const sections = Array.from(document.querySelectorAll('main > section'));

  const stagedSections = sections.slice(1);
  if ('IntersectionObserver' in window && stagedSections.length) {
    stagedSections.forEach((sec) => sec.classList.add('section-stage', 'is-pending'));
    const stageObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            entry.target.classList.add('is-active');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -60px 0px' }
    );
    stagedSections.forEach((sec) => stageObserver.observe(sec));
  }

  if (scrollPill && sections.length) {
    scrollPill.addEventListener('click', () => {
      const currentY = window.scrollY + 90;
      const next = sections.find((sec) => sec.offsetTop > currentY);
      if (!next) return;
      if (lenis) {
        lenis.scrollTo(next, { offset: -56 });
      } else {
        next.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  }

  function onScroll() {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const progress = Math.max(0, Math.min(1, scrollY / maxScroll));

    html.style.setProperty('--scroll-pct', `${(progress * 100).toFixed(2)}%`);

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 36);
    }
    if (notteSection) {
      const rect = notteSection.getBoundingClientRect();
      html.classList.toggle('is-night', rect.top <= 72);
    }
    if (scrollPill) {
      scrollPill.classList.toggle('is-hidden', progress > 0.93);
    }

    if (!reducedMotion && manifestoLines.length) {
      const vh = window.innerHeight;
      manifestoLines.forEach((line, idx) => {
        const rect = line.getBoundingClientRect();
        const start = vh * (0.92 - idx * 0.05);
        const end = vh * (0.34 - idx * 0.05);
        const ratio = Math.max(0, Math.min(1, (start - rect.top) / Math.max(start - end, 1)));
        const fill = line.querySelector('.manifesto__fill');
        if (fill) fill.style.setProperty('--fill', `${(ratio * 100).toFixed(1)}%`);
      });
    }
  }

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 8. Scroll Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((elNode) => io.observe(elNode));
  } else {
    revealEls.forEach((elNode) => elNode.classList.add('is-in'));
  }

  // 9. Meraia-style 3D Tilt & Cursor Sheen on Condition Cards
  const tiltCards = document.querySelectorAll('.condition-card');
  tiltCards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (reducedMotion || window.innerWidth < 820) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      const rx = ((y / rect.height) - 0.5) * -4.5;
      const ry = ((x / rect.width) - 0.5) * 4.5;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  // 10. Interactive Spine Region Explorer
  initRegionExplorer();

  // 11. Interactive Coverage Selector + Instant Postcode Checker
  const selectTownByName = initCoverageSelector();
  initPostcodeChecker(selectTownByName);

  // 12. Live Contact Form Handler (build-time target: VITE_FORM_TARGET)
  initContactForm();
}

function hydratePracticeData() {
  document.querySelectorAll('[data-bind]').forEach((node) => {
    const key = node.getAttribute('data-bind');
    if (key in PRACTICE && typeof PRACTICE[key] === 'string') {
      node.textContent = PRACTICE[key];
    }
  });

  document.querySelectorAll('[data-bind-href]').forEach((node) => {
    const key = node.getAttribute('data-bind-href');
    if (key === 'email') node.setAttribute('href', safeHref(`mailto:${PRACTICE.email}`));
    else if (key in PRACTICE) node.setAttribute('href', safeHref(PRACTICE[key]));
  });
}

function initRegionExplorer() {
  const tabsWrap = document.getElementById('region-tabs');
  const panelsWrap = document.getElementById('region-panels');
  const diagram = document.getElementById('spine-diagram');
  if (!tabsWrap || !panelsWrap) return;

  function selectRegion(regionId) {
    tabsWrap.querySelectorAll('[data-region-tab]').forEach((btn) => {
      const active = btn.getAttribute('data-region-tab') === regionId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    panelsWrap.querySelectorAll('[data-region-panel]').forEach((panel) => {
      panel.classList.toggle('is-active', panel.getAttribute('data-region-panel') === regionId);
    });
    if (diagram) {
      diagram.querySelectorAll('[data-region-zone]').forEach((zone) => {
        zone.classList.toggle('is-active', zone.getAttribute('data-region-zone') === regionId);
      });
    }
  }

  tabsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-region-tab]');
    if (btn) selectRegion(btn.getAttribute('data-region-tab'));
  });

  if (diagram) {
    diagram.addEventListener('click', (e) => {
      const zone = e.target.closest('[data-region-zone]');
      if (zone) selectRegion(zone.getAttribute('data-region-zone'));
    });
  }
}

function initCoverageSelector() {
  const tabsWrap = document.getElementById('town-tabs');
  const panelsWrap = document.getElementById('town-panels');
  if (!tabsWrap || !panelsWrap) return () => {};

  function selectTown(townName) {
    tabsWrap.querySelectorAll('[data-town-tab]').forEach((btn) => {
      const active = btn.getAttribute('data-town-tab') === townName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    panelsWrap.querySelectorAll('[data-town-panel]').forEach((panel) => {
      panel.classList.toggle('is-active', panel.getAttribute('data-town-panel') === townName);
    });
    document.querySelectorAll('.map-node').forEach((node) => {
      node.classList.toggle('is-active', node.getAttribute('data-town') === townName);
    });
  }

  tabsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-town-tab]');
    if (btn) selectTown(btn.getAttribute('data-town-tab'));
  });

  document.querySelectorAll('.map-node').forEach((node) => {
    node.addEventListener('click', () => {
      const name = node.getAttribute('data-town');
      if (name) selectTown(name);
    });
  });

  return selectTown;
}

function initPostcodeChecker(selectTownByName) {
  const form = document.getElementById('postcode-form');
  const input = document.getElementById('postcode-input');
  const result = document.getElementById('postcode-result');
  if (!form || !input || !result) return;

  const districtMap = {
    PR1: 'Preston',
    PR2: 'Preston',
    PR3: 'Preston',
    PR4: 'Kirkham',
    PR5: 'Preston',
    PR6: 'Chorley',
    PR7: 'Chorley',
    LA1: 'Lancaster',
    LA2: 'Lancaster',
    LA3: 'Morecambe',
    LA4: 'Morecambe',
    LA8: 'Kendal',
    LA9: 'Kendal',
    FY1: 'Blackpool',
    FY2: 'Blackpool',
    FY3: 'Blackpool',
    FY4: 'Blackpool',
    FY5: 'Blackpool',
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = input.value.trim().toUpperCase().replace(/\s+/g, ' ').slice(0, 16);
    const match = raw.match(/^([A-Z]{1,2}\d{1,2})/);

    result.className = 'postcode-result is-visible';

    if (!match) {
      result.classList.add('postcode-result--check');
      result.replaceChildren(
        'Please enter a valid UK postcode (for example ',
        el('strong', { textContent: 'PR1 8UY' }),
        ' or ',
        el('strong', { textContent: 'LA1 4AA' }),
        ').'
      );
      return;
    }

    const district = match[1];
    const hub = districtMap[district];

    if (hub) {
      selectTownByName(hub);
      result.classList.add('postcode-result--ok');
      result.replaceChildren(
        el('strong', { textContent: `Yes — ${raw} is covered (${hub} hub)` }),
        ' with home-visit travel included. ',
        el('a', {
          href: `./contact.html?postcode=${encodeURIComponent(raw)}&town=${encodeURIComponent(hub)}`,
          className: 'inline-link',
          style: 'margin-left:6px;',
          textContent: `Arrange consultation for ${raw} →`,
        })
      );
    } else if (/^(PR|LA|FY|BB|BL|WN)/.test(district)) {
      result.classList.add('postcode-result--check');
      result.replaceChildren(
        el('strong', { textContent: `${raw} is just outside our core hubs` }),
        ' — home visits can often still be arranged across Lancashire & South Cumbria. ',
        el('a', {
          href: `./contact.html?postcode=${encodeURIComponent(raw)}`,
          className: 'inline-link',
          style: 'margin-left:6px;',
          textContent: 'Check availability →',
        })
      );
    } else {
      result.classList.add('postcode-result--check');
      result.replaceChildren(
        el('strong', { textContent: `${raw} appears to be outside Lancashire & South Cumbria.` }),
        ' For medico-legal instructions or special enquiries, please ',
        el('a', {
          href: `./contact.html?postcode=${encodeURIComponent(raw)}`,
          className: 'inline-link',
          textContent: 'get in touch directly →',
        })
      );
    }
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form || !status) return;

  const params = new URLSearchParams(window.location.search);
  const preService = params.get('service');
  const prePostcode = params.get('postcode');
  const preTown = params.get('town');

  const serviceSelect = form.querySelector('#c-service');
  if (preService && serviceSelect) {
    const match = Array.from(serviceSelect.options).find((o) =>
      o.value.toLowerCase().includes(preService.toLowerCase())
    );
    if (match) serviceSelect.value = match.value;
  }

  const postcodeInput = form.querySelector('#c-postcode');
  if (prePostcode && postcodeInput) {
    postcodeInput.value = prePostcode.slice(0, 16);
  }

  const townSelect = form.querySelector('#c-town');
  if (preTown && townSelect) {
    const match = Array.from(townSelect.options).find((o) =>
      o.value.toLowerCase().includes(preTown.toLowerCase())
    );
    if (match) townSelect.value = match.value;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const formTarget = import.meta.env.VITE_FORM_TARGET || (import.meta.env.DEV ? 'local' : 'hostinger');

  function renderStatus(nodes) {
    status.replaceChildren(...nodes);
    status.classList.add('is-visible');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim().slice(0, 120);
    const phone = String(data.get('phone') || '').trim().slice(0, 40);
    const email = String(data.get('email') || '').trim().slice(0, 160);
    const town = String(data.get('town') || '').trim();
    const service = String(data.get('service') || '').trim();

    if (!name || !phone || !emailPattern.test(email)) {
      renderStatus([
        'Please complete your ',
        el('strong', { textContent: 'name' }),
        ', ',
        el('strong', { textContent: 'telephone number' }),
        ', and a ',
        el('strong', { textContent: 'valid email address' }),
        '.',
      ]);
      return;
    }

    if (formTarget === 'local') {
      renderStatus([
        el('strong', { textContent: 'Local preview mode:' }),
        ' Validation passed, but form delivery is disabled on localhost. Deploy to Netlify or Hostinger to send live enquiries, or email ',
        el('a', { href: `mailto:${PRACTICE.email}`, className: 'inline-link', textContent: PRACTICE.email }),
        '.',
      ]);
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      if (formTarget === 'netlify') {
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(data).toString(),
        });
        if (!res.ok) throw new Error('Netlify form error');
      } else {
        const res = await fetch('./send-enquiry.php', {
          method: 'POST',
          body: data,
        });
        const json = await res.json().catch(() => ({ ok: res.ok }));
        if (!res.ok || !json.ok) throw new Error(json.message || 'Mailer error');
      }

      renderStatus([
        el('strong', { textContent: `Thank you, ${name}.` }),
        el('br'),
        `Your enquiry regarding ${service} in ${town} has been received. Mr Poorna P Veerappa will respond promptly. For urgent enquiries, please telephone `,
        el('a', { href: PRACTICE.phoneHref, className: 'inline-link', textContent: PRACTICE.phoneDisplay }),
        ' or message via ',
        el('a', {
          href: PRACTICE.whatsappHref,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'inline-link',
          textContent: 'WhatsApp',
        }),
        '.',
      ]);
      form.reset();
    } catch {
      renderStatus([
        el('strong', { textContent: `Thank you, ${name}.` }),
        el('br'),
        'We could not deliver the form automatically just now — please telephone ',
        el('a', { href: PRACTICE.phoneHref, className: 'inline-link', textContent: PRACTICE.phoneDisplay }),
        ', message via ',
        el('a', {
          href: PRACTICE.whatsappHref,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'inline-link',
          textContent: 'WhatsApp',
        }),
        ', or email ',
        el('a', { href: `mailto:${PRACTICE.email}`, className: 'inline-link', textContent: PRACTICE.email }),
        ' directly.',
      ]);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

initApp();
