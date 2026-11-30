/* ══════════════════════════════════════════════════════════
   YASH SHELAR — PORTFOLIO SCRIPTS
   yashshelar.me · 2026
   ══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── DOM REFERENCES ─── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const preloader     = $('#preloader');
  const header        = $('#site-header');
  const themeToggle   = $('#theme-toggle');
  const hamburger     = $('#hamburger');
  const mobileMenu    = $('#mobile-menu');
  const footerTop     = $('#footer-top');
  const copyEmailBtn  = $('#copy-email');
  const emailDisplay  = $('#email-display');
  const navLinks      = $$('.nav-pill__link');
  const mobileLinks   = $$('.mobile-menu__link');
  const reveals       = $$('.reveal');
  const tiltCards     = $$('[data-tilt]');

  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  /* ─── PRELOADER ─── */
  let preloaderDismissed = false;
  function dismissPreloader() {
    if (!preloader || preloaderDismissed) return;
    preloaderDismissed = true;
    if (motion.matches || !document.documentElement.classList.contains('first-visit')) {
      preloader.style.display = 'none';
      return;
    }
    setTimeout(() => {
      preloader.classList.add('done');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 1100);
    }, 350);
  }

  if (document.readyState !== 'loading') {
    dismissPreloader();
  } else {
    document.addEventListener('DOMContentLoaded', dismissPreloader);
  }
  setTimeout(dismissPreloader, 1200);
  window.addEventListener('pageshow', event => {
    if (event.persisted) document.documentElement.classList.remove('first-visit');
  });

  /* ─── DARK MODE ─── */
  function getPreferredTheme() {
    let stored;
    try { stored = localStorage.getItem('theme'); } catch { /* Storage is optional. */ }
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist = false) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }
    if (persist) {
      try { localStorage.setItem('theme', theme); } catch { /* Keep the choice for this page. */ }
    }
  }

  applyTheme(getPreferredTheme(), false);

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    applyTheme(getPreferredTheme());
  });

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ─── HEADER SCROLL STATE ─── */
  const heroSection = $('#home');
  if (heroSection && header) {
    const headerObserver = new IntersectionObserver(
      ([entry]) => {
        header.classList.toggle('scrolled', !entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' }
    );
    headerObserver.observe(heroSection);
  }

  /* ─── MOBILE MENU ─── */
  function openMobileMenu() {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Close menu');
  }

  function closeMobileMenu() {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');
      isOpen ? closeMobileMenu() : openMobileMenu();
    });
  }

  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeMobileMenu();
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) closeMobileMenu();
  });
  matchMedia('(max-width: 767px)').addEventListener('change', closeMobileMenu);
  mobileLinks.forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('open')) {
      closeMobileMenu();
      hamburger.focus();
    }
  });

  /* ─── ACTIVE NAV LINK ON SCROLL ─── */
  const indexLinks = $$('.project-index a');
  const projectMenu = $('.mobile-index');
  const sections = navLinks.map(link => $(link.hash));
  const cards = $$('.project-card[id]');
  let scrollFrame = 0;
  function current(items, threshold) {
    let id = '';
    for (const item of items) {
      if (item.getBoundingClientRect().top > threshold) break;
      id = item.id;
    }
    return id;
  }
  function mark(links, id) {
    for (const link of links) {
      const active = link.hash === '#' + id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function updateNavigation() {
    scrollFrame = 0;
    const threshold = Math.max(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop), header.offsetHeight) + 12;
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2;
    mark([...navLinks, ...mobileLinks], atBottom ? 'contact' : current(sections, threshold));
    const menuHeight = projectMenu.querySelector('summary').offsetHeight;
    mark(indexLinks, current(cards, threshold + menuHeight + 12) || cards[0].id);
  }
  function scheduleNavigation() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavigation);
  }
  document.addEventListener('click', event => {
    if (!projectMenu.contains(event.target) || event.target.closest('a')) projectMenu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && projectMenu.open) {
      projectMenu.open = false;
      projectMenu.querySelector('summary').focus();
    }
  });
  addEventListener('scroll', scheduleNavigation, {passive: true});
  addEventListener('resize', scheduleNavigation);
  addEventListener('pageshow', scheduleNavigation);
  updateNavigation();

  /* ─── SCROLL REVEAL ─── */
  if (!motion.matches) {
    document.documentElement.classList.add('reveal-enabled');
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  /* ─── 3D TILT EFFECT ON PROJECT CARDS ─── */
  if (!motion.matches) {
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
      });
    });

    const scrollTiltObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entry.target.matches(':hover')) {
            const ratio = entry.intersectionRatio;
            const tiltAngle = (1 - ratio) * 2.5;
            entry.target.style.transform = `perspective(1000px) rotateX(${tiltAngle}deg)`;
          }
        });
      },
      { threshold: Array.from({ length: 16 }, (_, i) => i / 15) }
    );

    tiltCards.forEach((card) => scrollTiltObserver.observe(card));
  }

  const gallery = $('.views');
  gallery.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const img = $('#vaultx .project-card__img');
    img.src = link.href;
    img.alt = link.dataset.alt;
    for (const item of $$('a', gallery)) {
      if (item === link) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
  });

  const status = $('.copy-status');
  let clearStatus;
  copyEmailBtn.addEventListener('click', async () => {
    clearTimeout(clearStatus);
    try {
      await navigator.clipboard.writeText(emailDisplay.textContent.trim());
      status.textContent = 'Email copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(emailDisplay);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Email selected. Use Copy to copy it.';
    }
    clearStatus = setTimeout(() => { status.textContent = ''; }, 4000);
  });

  footerTop.addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: motion.matches ? 'instant' : 'smooth'});
    $('.brand').focus({preventScroll: true});
  });
})();
