/* ============================================================
   BIOVECTOR INNOVATIONS — SHARED JAVASCRIPT
   ============================================================ */

(function () {
  'use strict';

  /* ── Scroll-hide nav ─────────────────────────────────── */
  const navWrapper = document.querySelector('.nav-wrapper');
  let lastScroll = 0, ticking = false;
  if (navWrapper) {
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const cur = window.scrollY;
          navWrapper.classList.toggle('hidden', cur > lastScroll && cur > 80);
          lastScroll = cur;
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  /* ── Mobile hamburger ────────────────────────────────── */
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', e => {
      e.stopPropagation();
      const open = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    document.addEventListener('click', e => {
      if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ── Partner modal ───────────────────────────────────── */
  const overlay = document.getElementById('partnerModal');
  const modalFormEl = document.getElementById('partnerForm');
  const modalSuccess = document.getElementById('formSuccess');

  function openModal() {
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    // Reset
    if (modalFormEl) modalFormEl.style.display = '';
    if (modalSuccess) modalSuccess.classList.remove('show');
    updateProgress(0);
  }
  function closeModal() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Triggers
  document.querySelectorAll('[data-modal="partner"]').forEach(el => {
    el.addEventListener('click', e => { e.preventDefault(); openModal(); });
  });
  if (overlay) {
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
    document.querySelector('.modal-close')?.addEventListener('click', closeModal);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }

  /* ── Progress bar ────────────────────────────────────── */
  function updateProgress(pct) {
    const bar = document.querySelector('.progress-bar-fill');
    const label = document.querySelector('.progress-label');
    if (bar) bar.style.width = pct + '%';
    if (label) label.textContent = 'Completion: ' + Math.round(pct) + '%';
  }

  if (modalFormEl) {
    const inputs = modalFormEl.querySelectorAll('input[required], select[required], textarea[required]');
    function calcProgress() {
      let filled = 0;
      inputs.forEach(i => {
        if (i.value.trim()) filled++;
      });
      updateProgress(Math.round((filled / inputs.length) * 100));
    }
    inputs.forEach(i => i.addEventListener('input', calcProgress));
    inputs.forEach(i => i.addEventListener('change', calcProgress));

    modalFormEl.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      inputs.forEach(i => {
        i.style.borderColor = '';
        if (!i.value.trim()) {
          i.style.borderColor = '#c0392b';
          valid = false;
        }
      });
      if (!valid) return;
      updateProgress(100);
      setTimeout(() => {
        modalFormEl.style.display = 'none';
        if (modalSuccess) {
          modalSuccess.classList.add('show');
          // Generate ref
          const ref = 'BV-' + Date.now().toString(36).toUpperCase();
          const refEl = document.getElementById('refCode');
          if (refEl) refEl.textContent = ref;
        }
      }, 400);
    });
  }

  /* ── Download receipt ────────────────────────────────── */
  document.getElementById('downloadReceipt')?.addEventListener('click', () => {
    alert('Receipt download would generate a PDF in a live implementation.');
  });

  /* ── Scroll reveal ───────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => obs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ── Contact form (inline) ───────────────────────────── */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      btn.textContent = 'Sent ✓';
      btn.disabled = true;
      setTimeout(() => { contactForm.reset(); btn.textContent = 'Submit'; btn.disabled = false; }, 3000);
    });
  }

  /* ── Image slider (homepage hero photos) ─────────────── */
  const slides = document.querySelectorAll('.slide');
  if (slides.length > 1) {
    let cur = 0;
    function nextSlide() {
      slides[cur].classList.remove('active');
      cur = (cur + 1) % slides.length;
      slides[cur].classList.add('active');
    }
    slides[0].classList.add('active');
    setInterval(nextSlide, 4500);
  }

  /* ── Insight smooth scroll (insights page) ───────────── */
  document.querySelectorAll('a[href^="#insights-"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = target.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }
    });
  });

})();
