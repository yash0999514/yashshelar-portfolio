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
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  /* ─── PRELOADER ─── */
  const root = document.documentElement;
  const replayIntro = $('#replay-intro');
  const endIntro = () => root.classList.remove('first-visit');
  preloader.addEventListener('animationend', event => {
    if (event.animationName === 'curtain-finish') endIntro();
  });
  // Visitors can use the page immediately, including during the first frame.
  for (const type of ['keydown', 'pointerdown', 'wheel', 'touchstart']) {
    window.addEventListener(type, endIntro, {passive: true, capture: true});
  }
  window.addEventListener('pageshow', event => { if (event.persisted) endIntro(); });
  window.addEventListener('hashchange', endIntro);
  function syncMotion() {
    replayIntro.hidden = motion.matches;
    if (motion.matches) endIntro();
  }
  motion.addEventListener('change', syncMotion);
  syncMotion();
  replayIntro.addEventListener('click', () => {
    if (motion.matches) return;
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    window.scrollTo({top: 0, behavior: 'instant'});
    $('.brand').focus({preventScroll: true});
    root.classList.add('first-visit');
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
    let transition;
    let requestedTheme;
    themeToggle.addEventListener('click', () => {
      const current = transition ? requestedTheme : root.dataset.theme;
      requestedTheme = current === 'dark' ? 'light' : 'dark';
      if (transition) {
        transition.skipTransition();
        applyTheme(requestedTheme, true);
        return;
      }
      if (motion.matches || typeof document.startViewTransition !== 'function') {
        applyTheme(requestedTheme, true);
        return;
      }
      const bounds = themeToggle.getBoundingClientRect();
      const x = bounds.left + bounds.width / 2;
      const y = bounds.top + bounds.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.style.setProperty('--eclipse-origin', x + 'px ' + y + 'px');
      root.style.setProperty('--eclipse-radius', Math.ceil(radius) + 'px');
      root.classList.add('theme-eclipse');
      transition = document.startViewTransition(() => applyTheme(requestedTheme, true));
      transition.finished.then(() => {
        root.classList.remove('theme-eclipse');
        root.style.removeProperty('--eclipse-origin');
        root.style.removeProperty('--eclipse-radius');
        transition = null;
      });
    });
    motion.addEventListener('change', () => {
      if (motion.matches) transition?.skipTransition();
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
    const travel = root.scrollHeight - innerHeight;
    header.style.setProperty('--read-progress', travel > 0 ? Math.min(1, Math.max(0, scrollY / travel)) : 0);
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
        if (motion.matches || !finePointer.matches) return;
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
  }

  const gallery = $('.views');
  gallery.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const img = $('#vaultx .project-card__img');
    img.src = link.dataset.preview || link.href;
    $('#vaultx .screen-link').href = link.href;
    img.alt = link.dataset.previewAlt || link.dataset.alt;
    for (const item of $$('a', gallery)) {
      if (item === link) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
  });

  const stackMap = $('.stack-map');
  const technology = $('#stack-technology');
  const mapResults = $('.stack-map__results');
  const projectStacks = cards.map(card => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const title = $('.project-card__title', card).textContent;
    link.href = '#' + card.id;
    link.dataset.project = card.id;
    link.textContent = title;
    const thumbnail = $('.project-card__img', card).cloneNode(false);
    thumbnail.removeAttribute('class');
    thumbnail.alt = '';
    link.prepend(thumbnail);
    item.append(link);
    mapResults.append(item);
    return {item, tools: $$('.pill', card).map(pill => pill.textContent.trim())};
  });
  const technologies = [...new Set(projectStacks.flatMap(project => project.tools))];
  technologies.sort((a, b) => a.localeCompare(b));
  for (const name of technologies) technology.add(new Option(name, name));
  if (technologies.includes('SQLite')) technology.value = 'SQLite';

  function updateStackMap() {
    let matches = 0;
    for (const {item, tools} of projectStacks) {
      item.hidden = !tools.includes(technology.value);
      if (!item.hidden) matches++;
    }
    $('.stack-map__count').textContent = matches + (matches === 1 ? ' project' : ' projects') + ' using ' + technology.value;
  }
  if (technologies.length) {
    updateStackMap();
    technology.addEventListener('change', updateStackMap);
    stackMap.hidden = false;
  }
  stackMap.addEventListener('toggle', scheduleNavigation);

  const dialog = $('#walkthrough');
  if (typeof dialog.showModal === 'function') {
    const tours = {
      drivepdf: [
        ['Chat command', 'Ask DrivePDF to replace “Field Notes” with “Lab Notes” on page 1.', [21.7, 23.4, 30.8, 8.4]],
        ['Compare pages', 'The original is on the left. The new heading appears in the same position on the right.', [54.6, 21.5, 43, 15]],
        ['Save changes', 'Save the edit, download a copy or discard the change.', [22, 49, 28.8, 9.6]]
      ],
      'ai-doc': [
        ['Source file', 'The document panel identifies the file and lets the reader download the original alongside the analysis.', [2, 12, 22, 69]],
        ['Summary', 'The overview brings the main purpose and summary together. The adjacent tabs separate key points, dates and obligations.', [27, 30, 41, 52]],
        ['Questions', 'The assistant accepts questions about this document and keeps the conversation beside the source material.', [70, 12, 28, 85]]
      ],
      requisitions: [
        ['Request form', 'A student enters their department, application date and identification details before choosing the request type.', [6, 62, 87, 36]],
        ['Track status', 'Students can look up a submitted request and download its PDF from the tracking view.', [21, 42, 15, 7]],
        ['Staff review', 'The administrative portal lets staff record a decision and update the request status.', [36, 42, 17, 7]]
      ],
      vaultx: [
        ['Dashboard', 'The dashboard shows recent documents and approaching expiry dates together.', [19, 18, 78, 44]],
        ['Library', 'The library lists saved documents with their categories and expiry dates.', [19, 15, 78, 49]],
        ['Expiry alerts', 'The expiry view brings time-sensitive documents together so the user can review what needs renewing.', [19, 14, 78, 48]]
      ],
      'speech-to-text': [
        ['Calibrate', 'The noise setting changes how long the recognizer samples background sound before transcription.', [2, 13, 24, 7]],
        ['Audio input', 'Start live subtitles with the microphone, or choose Transcribe Audio File to open a recording.', [2, 93, 68, 6]],
        ['Transcript', 'Recognized speech appears in an editable text area. A user can correct a word directly in the transcript.', [14, 21, 70, 26]]
      ]
    };
    const controls = $('.walk-steps', dialog);
    const preview = $('.walk-canvas img', dialog);
    const region = $('.walk-region', dialog);
    const fullSize = $('.walk-full', dialog);
    let opener;
    let selectedCard;

    function selectStep(index) {
      const [label, note, bounds] = tours[selectedCard.id][index];
      const tabs = $$('.views a', selectedCard);
      const source = tabs[index] || $('.screen-link', selectedCard);
      preview.src = source.href;
      preview.alt = source.dataset.alt;
      fullSize.href = preview.src;
      ['left', 'top', 'width', 'height'].forEach((prop, i) => {
        region.style[prop] = bounds[i] + '%';
      });
      for (const button of controls.children) {
        button.setAttribute('aria-pressed', String(button.textContent === label));
      }
      $('.walk-detail', dialog).textContent = note;
    }

    for (const link of $$('.screen-link, .stack-map__results a')) {
      const card = link.dataset.project ? document.getElementById(link.dataset.project) : link.closest('.project-card');
      if (!tours[card.id]) continue;
      const title = $('.project-card__title', card).textContent;
      const action = $('.screen-action', link);
      if (action) {
        action.textContent = 'Explore walkthrough';
      } else {
        const hint = document.createElement('span');
        hint.className = 'stack-map__hint';
        hint.textContent = 'Walkthrough';
        link.append(hint);
      }
      link.setAttribute('aria-label', 'Explore ' + title + ' walkthrough');
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        selectedCard = card;
        opener = link;
        $('#walk-title').textContent = title;
        controls.replaceChildren();
        tours[card.id].forEach(([label], index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.addEventListener('click', () => selectStep(index));
          controls.append(button);
        });
        const views = $$('.views a', card);
        selectStep(Math.max(0, views.findIndex(item => item.hasAttribute('aria-current'))));
        dialog.showModal();
        dialog.scrollTop = 0;
      });
    }
    dialog.addEventListener('close', () => {
      if (!dialog.open && document.activeElement === document.body) opener?.focus({preventScroll: true});
    });
  }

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
