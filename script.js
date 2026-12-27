/* =============================================================================
   PERSONAL PORTFOLIO SCRIPT
   Pure Vanilla JavaScript — No external dependencies.

   Features:
   1. Light / Dark theme toggle with localStorage + OS preference + smooth fade
   2. Sticky navigation scroll state, reading progress bar, & active link spy
   3. Accessible mobile navigation menu (Escape + backdrop close)
   4. Scroll-triggered reveal animations
   5. Interactive project category filtering
   6. Graceful image fallback if a placeholder file hasn't been added yet
   7. One-click email copy & validated contact form with confirmation feedback
   ============================================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'portfolio-theme';
  const root = document.documentElement;

  /* ---------------------------------------------------------------------------
     1. THEME MANAGER (Light / Dark Mode)
     --------------------------------------------------------------------------- */
  const themeToggleBtn = document.getElementById('theme-toggle');

  function getCurrentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function updateThemeButton(theme) {
    if (!themeToggleBtn) return;
    const isDark = theme === 'dark';
    themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    themeToggleBtn.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }

  function applyTheme(theme, animate) {
    if (animate) {
      root.classList.add('theme-transition');
      window.setTimeout(() => {
        root.classList.remove('theme-transition');
      }, 400);
    }

    root.setAttribute('data-theme', theme);
    updateThemeButton(theme);

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Ignore storage errors in private/restricted environments
    }
  }

  // Sync button state with the theme already applied by <head> inline script
  updateThemeButton(getCurrentTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });
  }

  // Follow OS theme changes if the user has not explicitly saved a preference
  const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  if (typeof darkMediaQuery.addEventListener === 'function') {
    darkMediaQuery.addEventListener('change', (event) => {
      try {
        if (!localStorage.getItem(STORAGE_KEY)) {
          applyTheme(event.matches ? 'dark' : 'light', true);
        }
      } catch (e) {
        // No-op
      }
    });
  }

  /* ---------------------------------------------------------------------------
     2. STICKY NAVBAR, SCROLL PROGRESS BAR & BACK-TO-TOP BUTTON
     --------------------------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');

  function handleScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (navbar) {
      navbar.classList.toggle('navbar--scrolled', scrollY > 24);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 420);
    }
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          handleScrollUI();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  handleScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------------------------------------
     3. MOBILE NAVIGATION DRAWER
     --------------------------------------------------------------------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navBackdrop = document.getElementById('nav-backdrop');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  function setMenuOpen(isOpen) {
    if (!menuToggle || !navMenu || !navBackdrop) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    navMenu.classList.toggle('is-open', isOpen);
    navBackdrop.classList.toggle('is-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });
  }

  if (navBackdrop) {
    navBackdrop.addEventListener('click', () => setMenuOpen(false));
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu && navMenu.classList.contains('is-open')) {
      setMenuOpen(false);
      if (menuToggle) menuToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navMenu && navMenu.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });

  /* ---------------------------------------------------------------------------
     4. ACTIVE NAVIGATION LINK HIGHLIGHT (SCROLL SPY)
     --------------------------------------------------------------------------- */
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  function setActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('is-active', isMatch);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNavLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* ---------------------------------------------------------------------------
     5. SCROLL REVEAL ANIMATIONS
     --------------------------------------------------------------------------- */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const delay = Number(entry.target.getAttribute('data-reveal-delay')) || 0;
          if (delay > 0) {
            entry.target.style.transitionDelay = `${delay}ms`;
            window.setTimeout(() => {
              entry.target.style.transitionDelay = '';
            }, delay + 720);
          }

          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------------------------------------------------------------------
     6. INTERACTIVE PROJECT FILTERING
     --------------------------------------------------------------------------- */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedFilter = button.getAttribute('data-filter') || 'all';

      filterButtons.forEach((btn) => {
        const isCurrent = btn === button;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', String(isCurrent));
      });

      projectCards.forEach((card) => {
        const cardCategory = card.getAttribute('data-category');
        const shouldShow = selectedFilter === 'all' || cardCategory === selectedFilter;
        card.classList.toggle('is-hidden', !shouldShow);

        if (shouldShow) {
          card.style.transitionDelay = '';
          card.classList.add('is-visible');
        }
      });
    });
  });

  /* ---------------------------------------------------------------------------
     7. GRACEFUL IMAGE PLACEHOLDER FALLBACK
     If an image (e.g., images/profile.jpg) is missing or renamed, show a clean
     placeholder card with the expected path instead of a broken image icon.
     --------------------------------------------------------------------------- */
  function attachImageFallback(img) {
    const wrapper = img.closest('[data-placeholder-label]');
    if (!wrapper) return;

    const showFallback = () => {
      if (wrapper.classList.contains('img-fallback')) return;
      wrapper.classList.add('img-fallback');

      const badge = document.createElement('div');
      badge.className = 'img-fallback__badge';
      badge.innerHTML =
        `<span>Add your image at</span><strong>${wrapper.getAttribute('data-placeholder-label')}</strong>`;
      wrapper.appendChild(badge);
    };

    img.addEventListener('error', showFallback);

    // Handle images that already failed before script execution
    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  }

  document.querySelectorAll('[data-placeholder-label] img').forEach(attachImageFallback);

  /* ---------------------------------------------------------------------------
     8. ONE-CLICK COPY EMAIL BUTTON
     --------------------------------------------------------------------------- */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyFeedback = document.getElementById('copy-feedback');

  if (copyEmailBtn && copyFeedback) {
    let copyTimeoutId = null;

    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || '';
      if (!email) return;

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch (e) {
        copied = false;
      }

      // Fallback for file:// or older browsers
      if (!copied) {
        const tempInput = document.createElement('textarea');
        tempInput.value = email;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          copied = document.execCommand('copy');
        } catch (e) {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      if (copied) {
        copyEmailBtn.classList.add('is-copied');
        copyFeedback.textContent = 'Copied!';
        window.clearTimeout(copyTimeoutId);
        copyTimeoutId = window.setTimeout(() => {
          copyEmailBtn.classList.remove('is-copied');
          copyFeedback.textContent = 'Copy';
        }, 2000);
      }
    });
  }

  /* ---------------------------------------------------------------------------
     9. CONTACT FORM VALIDATION & SUBMISSION FEEDBACK
     NOTE: This form works right out of the box with client-side validation and
     confirmation feedback. To receive real emails, point fetch() to a service
     like Formspree (https://formspree.io) or Web3Forms, or use a backend API.
     --------------------------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus) {
    const fields = {
      name: {
        input: document.getElementById('name'),
        error: document.getElementById('name-error'),
        validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter your name.'),
      },
      email: {
        input: document.getElementById('email'),
        error: document.getElementById('email-error'),
        validate: (val) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
            ? ''
            : 'Please enter a valid email address.',
      },
      message: {
        input: document.getElementById('message'),
        error: document.getElementById('message-error'),
        validate: (val) =>
          val.trim().length >= 10
            ? ''
            : 'Please share at least a short message (10+ characters).',
      },
    };

    function validateField(fieldObj) {
      const errorMsg = fieldObj.validate(fieldObj.input.value);
      fieldObj.error.textContent = errorMsg;
      fieldObj.input.classList.toggle('is-invalid', Boolean(errorMsg));
      return !errorMsg;
    }

    // Clear errors live as the user corrects them
    Object.values(fields).forEach((fieldObj) => {
      fieldObj.input.addEventListener('input', () => {
        if (fieldObj.input.classList.contains('is-invalid')) {
          validateField(fieldObj);
        }
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      let firstInvalidInput = null;
      let isFormValid = true;

      Object.values(fields).forEach((fieldObj) => {
        const valid = validateField(fieldObj);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalidInput) firstInvalidInput = fieldObj.input;
        }
      });

      if (!isFormValid) {
        if (firstInvalidInput) firstInvalidInput.focus();
        return;
      }

      const senderName = fields.name.input.value.trim();

      // Show confirmation state
      formStatus.textContent =
        `Thanks, ${senderName}! Your message has been prepared. Connect this form to Formspree or your backend endpoint to deliver messages directly to your inbox.`;
      formStatus.classList.add('is-success');

      contactForm.reset();
    });
  }

  /* ---------------------------------------------------------------------------
     10. DYNAMIC FOOTER YEAR
     --------------------------------------------------------------------------- */
  const yearSpan = document.getElementById('current-year');
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }
})();
