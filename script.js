/* ============================================================
   PulseLead Media — Interactive Behavior
   ============================================================ */

(function () {
  'use strict';

  const AGENCY_EMAIL = 'contact.raihanhasan@gmail.com';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     1. Sticky Navbar Scroll State & Active Scroll-Spy
     ---------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function updateNavbarScroll() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  }

  function updateActiveNavLink() {
    if (!sections.length) return;
    const scrollPos = window.scrollY + 140;
    let currentId = '';

    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }

    for (const link of navLinks) {
      const targetId = (link.getAttribute('href') || '').slice(1);
      link.classList.toggle('active', targetId === currentId);
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      updateNavbarScroll();
      updateActiveNavLink();
    },
    { passive: true }
  );
  updateNavbarScroll();
  updateActiveNavLink();

  /* ----------------------------------------------------------
     2. Mobile Navigation Drawer
     ---------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  function setMobileMenu(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900) {
        setMobileMenu(false);
      }
    });
  }

  /* ----------------------------------------------------------
     3. Scroll Reveal Animations (IntersectionObserver)
     ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          const delay = parseInt(el.getAttribute('data-delay') || '0', 10);
          if (delay > 0) {
            el.style.transitionDelay = `${delay}ms`;
          }
          el.classList.add('revealed');
          observer.unobserve(el);
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ----------------------------------------------------------
     4. Toast Notification & One-Click Copy Helpers
     ---------------------------------------------------------- */
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_err) {
        // Fallback below
      }
    }

    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.left = '-9999px';
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_err) {
      ok = false;
    }
    document.body.removeChild(helper);
    return ok;
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      const label = btn.getAttribute('data-copy-label') || 'Copied to clipboard';
      if (!value) return;
      const ok = await copyToClipboard(value);
      showToast(ok ? label : `Copy failed — please copy manually: ${value}`);
    });
  });

  /* ----------------------------------------------------------
     5. Partnership Inquiry Form Validation & Ready Handoff
     ---------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const mailtoFallback = document.getElementById('mailtoFallback');
  const copyInquiryBtn = document.getElementById('copyInquiryBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');
  let latestInquiryText = '';

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('nameError'),
      validate(val) {
        if (!val.trim()) return 'Please enter your name.';
        if (val.trim().length < 2) return 'Name should be at least 2 characters.';
        return '';
      },
    },
    company: {
      input: document.getElementById('company'),
      error: document.getElementById('companyError'),
      validate(val) {
        if (!val.trim()) return 'Please enter your network or company name.';
        return '';
      },
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('emailError'),
      validate(val) {
        if (!val.trim()) return 'Please enter your email address.';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(val.trim())) return 'Please enter a valid email address.';
        return '';
      },
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('messageError'),
      validate(val) {
        if (!val.trim()) return 'Please include a short message about your offers or partnership goals.';
        if (val.trim().length < 15) return 'Please provide at least a brief description (15+ characters).';
        return '';
      },
    },
  };

  function validateField(key) {
    const field = fields[key];
    if (!field || !field.input || !field.error) return true;
    const msg = field.validate(field.input.value);
    field.error.textContent = msg;
    const parent = field.input.closest('.field');
    if (parent) parent.classList.toggle('has-error', Boolean(msg));
    return !msg;
  }

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (!field.input) return;
    field.input.addEventListener('blur', () => validateField(key));
    field.input.addEventListener('input', () => {
      if (field.input.closest('.field')?.classList.contains('has-error')) {
        validateField(key);
      }
    });
  });

  if (contactForm && formFeedback) {
    const submitBtn = document.getElementById('submitBtn');
    const submitBtnText = document.getElementById('submitBtnText');
    const feedbackTitle = document.getElementById('feedbackTitle');
    const feedbackSummary = document.getElementById('feedbackSummary');
    const telegramCta = document.getElementById('telegramCta');

    const isLocalPreview =
      window.location.protocol === 'file:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      let allValid = true;
      let firstInvalid = null;

      Object.keys(fields).forEach((key) => {
        const valid = validateField(key);
        if (!valid && allValid) {
          allValid = false;
          firstInvalid = fields[key].input;
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nameVal = fields.name.input.value.trim();
      const companyVal = fields.company.input.value.trim();
      const emailVal = fields.email.input.value.trim();
      const messageVal = fields.message.input.value.trim();

      const subject = `Partnership Inquiry — ${companyVal} (${nameVal})`;
      latestInquiryText = [
        `Name: ${nameVal}`,
        `Network / Company: ${companyVal}`,
        `Email: ${emailVal}`,
        '',
        'Message:',
        messageVal,
        '',
        '---',
        'Sent via PulseLead Media website',
      ].join('\n');

      const mailtoHref = `mailto:${AGENCY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(latestInquiryText)}`;
      if (mailtoFallback) {
        mailtoFallback.setAttribute('href', mailtoHref);
      }

      const formData = new FormData(contactForm);
      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnText) submitBtnText.textContent = 'Sending...';

      let delivered = false;
      if (!isLocalPreview) {
        try {
          const response = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(formData).toString(),
          });
          delivered = response.ok;
        } catch (_err) {
          delivered = false;
        }
      }

      if (submitBtn) submitBtn.disabled = false;
      if (submitBtnText) submitBtnText.textContent = 'Send Partnership Inquiry';

      if (delivered) {
        contactForm.reset();
        if (feedbackTitle) feedbackTitle.textContent = 'Inquiry Sent Successfully!';
        if (feedbackSummary) {
          feedbackSummary.innerHTML =
            'Thank you! Your partnership inquiry has been delivered to <strong>PulseLead Media</strong>. We typically reply within 12&ndash;24 hours — or ping us directly on Telegram for a faster response.';
        }
        if (mailtoFallback) mailtoFallback.hidden = true;
        if (telegramCta) {
          telegramCta.classList.remove('btn-ghost');
          telegramCta.classList.add('btn-primary');
        }
        showToast('Inquiry sent successfully!');
      } else {
        if (feedbackTitle) feedbackTitle.textContent = isLocalPreview ? 'Ready on Live Site (Local Preview)' : 'Send via Email or Telegram';
        if (feedbackSummary) {
          feedbackSummary.innerHTML = isLocalPreview
            ? `Direct form submission runs automatically once hosted on Netlify. In local preview, you can send directly to <strong>${AGENCY_EMAIL}</strong>, copy the message, or ping Telegram.`
            : `We couldn&rsquo;t submit the form automatically right now. Please send directly to <strong>${AGENCY_EMAIL}</strong>, copy your message, or ping us on Telegram.`;
        }
        if (mailtoFallback) mailtoFallback.hidden = false;
        if (telegramCta) {
          telegramCta.classList.remove('btn-primary');
          telegramCta.classList.add('btn-ghost');
        }
        showToast(isLocalPreview ? 'Message prepared (local preview)' : 'Please use Email or Telegram');
      }

      contactForm.hidden = true;
      formFeedback.hidden = false;
    });
  }

  if (copyInquiryBtn) {
    copyInquiryBtn.addEventListener('click', async () => {
      if (!latestInquiryText) return;
      const ok = await copyToClipboard(latestInquiryText);
      showToast(ok ? 'Inquiry message copied' : 'Unable to copy automatically');
    });
  }

  if (resetFormBtn && contactForm && formFeedback) {
    resetFormBtn.addEventListener('click', () => {
      formFeedback.hidden = true;
      contactForm.hidden = false;
      fields.name.input?.focus();
    });
  }

  /* ----------------------------------------------------------
     6. Accessible Legal Modals (Privacy Policy & Terms)
     ---------------------------------------------------------- */
  let activeModal = null;
  let lastFocusedEl = null;

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    if (activeModal) closeModal();

    lastFocusedEl = document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    document.body.classList.add('modal-open');

    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!activeModal) return;
    activeModal.hidden = true;
    document.body.classList.remove('modal-open');
    activeModal = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  document.querySelectorAll('[data-modal-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('data-modal-open');
      if (targetId) openModal(targetId);
    });
  });

  document.querySelectorAll('[data-modal-close]').forEach((closer) => {
    closer.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeModal) {
        closeModal();
      } else if (navToggle && navToggle.getAttribute('aria-expanded') === 'true') {
        setMobileMenu(false);
        navToggle.focus();
      }
    }
  });
})();
