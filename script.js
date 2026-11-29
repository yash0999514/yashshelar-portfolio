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
  const backToTop     = $('#back-to-top');
  const footerTop     = $('#footer-top');
  const copyEmailBtn  = $('#copy-email');
  const emailDisplay  = $('#email-display');
  const navLinks      = $$('.nav-pill__link');
  const mobileLinks   = $$('.mobile-menu__link');
  const reveals       = $$('.reveal');
  const tiltCards     = $$('[data-tilt]');
  const statNumbers   = $$('.bento__stat-number');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── PRELOADER ─── */
  let preloaderDismissed = false;
  function dismissPreloader() {
    if (!preloader || preloaderDismissed) return;
    preloaderDismissed = true;
    if (prefersReducedMotion) {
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

  /* ─── DARK MODE ─── */
  function getPreferredTheme() {
    const stored = localStorage.getItem('theme');
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist = false) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }
    if (persist) {
      localStorage.setItem('theme', theme);
    }
  }

  applyTheme(getPreferredTheme(), false);

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      applyTheme(e.matches ? 'dark' : 'light', false);
    }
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
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');
      isOpen ? closeMobileMenu() : openMobileMenu();
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('open')) {
      closeMobileMenu();
    }
  });

  /* ─── ACTIVE NAV LINK ON SCROLL ─── */
  const sections = $$('section[id]');
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', isActive);
            if (isActive) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }
      });
    },
    { threshold: 0.25, rootMargin: '-100px 0px -55% 0px' }
  );

  sections.forEach((sec) => navObserver.observe(sec));

  /* ─── SCROLL REVEAL ─── */
  if (!prefersReducedMotion) {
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

  /* ─── STAT COUNTER ANIMATION ─── */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix ?? '+';

    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 1200;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(update);
  }

  if (statNumbers.length > 0) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    statNumbers.forEach((el) => statObserver.observe(el));
  }

  /* ─── 3D TILT EFFECT ON PROJECT CARDS ─── */
  if (!prefersReducedMotion) {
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

  /* ─── COPY EMAIL ─── */
  function setCopiedState() {
    if (!copyEmailBtn) return;
    copyEmailBtn.textContent = 'Copied!';
    copyEmailBtn.classList.add('copied');
    setTimeout(() => {
      copyEmailBtn.textContent = 'Copy Email';
      copyEmailBtn.classList.remove('copied');
    }, 2000);
  }

  if (copyEmailBtn && emailDisplay) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = emailDisplay.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        setCopiedState();
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopiedState();
      }
    });
  }

  /* ─── BACK TO TOP ─── */
  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  }

  if (backToTop) {
    window.addEventListener(
      'scroll',
      () => {
        backToTop.classList.toggle('visible', window.scrollY > 600);
      },
      { passive: true }
    );

    backToTop.addEventListener('click', scrollToTop);
  }

  if (footerTop) {
    footerTop.addEventListener('click', scrollToTop);
  }

  /* ─── SMOOTH NAV CLICK SCROLL ─── */
  [...navLinks, ...mobileLinks, $('.brand')].filter(Boolean).forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      }
    });
  });

  /* ─── PROJECT OVERLAY CLICK → GITHUB LINK ─── */
  $$('.project-card__overlay').forEach((overlay) => {
    overlay.addEventListener('click', () => {
      const card = overlay.closest('.project-card');
      const ghLink = $('a.project-link', card);
      if (ghLink) {
        window.open(ghLink.href, '_blank', 'noopener,noreferrer');
      }
    });
  });
})();
