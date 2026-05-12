/* ════════════════════════════════════════════════════════════════
   PRASHANT STUDIO — interactions
   pure vanilla, no deps
   ════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isPinViewport = () => window.innerWidth >= 1024;

  /* ────────────────────────────────────────────────
     0 · Splash dismiss
     ──────────────────────────────────────────────── */
  document.body.classList.add('is-loading');
  const splash = document.querySelector('.splash');

  const dismissSplash = () => {
    if (!splash) { document.body.classList.remove('is-loading'); return; }
    splash.classList.add('is-lifting');
    document.body.classList.remove('is-loading');
    setTimeout(() => splash.parentNode && splash.parentNode.removeChild(splash), 1100);
  };

  if (reduceMotion) {
    if (splash) splash.parentNode.removeChild(splash);
    document.body.classList.remove('is-loading');
  } else {
    setTimeout(dismissSplash, 2100);
  }

  /* ────────────────────────────────────────────────
     1 · Reveal on scroll
     ──────────────────────────────────────────────── */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ────────────────────────────────────────────────
     2 · Scroll progress bar
     ──────────────────────────────────────────────── */
  const progressBar = document.querySelector('.scroll-progress span');
  let scrollRaf = null;
  const updateProgress = () => {
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      progressBar.style.width = pct + '%';
    }
    scrollRaf = null;
  };

  /* ────────────────────────────────────────────────
     3 · Sticky nav style on scroll
     ──────────────────────────────────────────────── */
  const nav = document.querySelector('.nav');
  const updateNav = () => {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 80);
  };

  /* ────────────────────────────────────────────────
     4 · Hero parallax (desktop, motion-OK only)
     ──────────────────────────────────────────────── */
  const heroImg = document.querySelector('.hero__img');
  const updateHero = () => {
    if (!heroImg || reduceMotion || !isFinePointer) return;
    const y = window.scrollY;
    if (y < window.innerHeight * 1.2) {
      heroImg.style.transform = `translate3d(0, ${y * 0.28}px, 0) scale(1.02)`;
    }
  };

  /* ────────────────────────────────────────────────
     5 · Featured horizontal pinned scroll (≥1024px)
     ──────────────────────────────────────────────── */
  const featured = document.querySelector('.featured');
  const strip = document.querySelector('.featured__strip');
  const featuredIndexEl = document.querySelector('.featured__index');
  const featuredBarEl = document.querySelector('.featured__progress-bar > span');
  const frames = document.querySelectorAll('.featured__frame');

  let featuredMetrics = { top: 0, height: 0, max: 0, total: frames.length };

  const measureFeatured = () => {
    if (!featured || !strip) return;

    if (!isPinViewport() || reduceMotion) {
      featured.style.height = '';
      strip.style.transform = '';
      return;
    }

    // Compute pan distance: total strip width minus what already fits in viewport.
    // Set section height = pan distance + viewport height for a smooth 1:1 scroll-to-pan ratio.
    strip.style.transform = '';
    const stripWidth = strip.scrollWidth;
    const panDistance = Math.max(0, stripWidth - window.innerWidth);
    featured.style.height = (panDistance + window.innerHeight) + 'px';

    const rect = featured.getBoundingClientRect();
    featuredMetrics.top = rect.top + window.scrollY;
    featuredMetrics.height = featured.offsetHeight - window.innerHeight;
    featuredMetrics.max = panDistance;
  };

  const updateFeatured = () => {
    if (!strip || !isPinViewport() || reduceMotion) {
      if (strip) strip.style.transform = '';
      return;
    }
    const y = window.scrollY;
    const start = featuredMetrics.top;
    const end = start + featuredMetrics.height;
    if (y < start || y > end) return;
    const progress = Math.max(0, Math.min(1, (y - start) / (end - start)));
    strip.style.transform = `translate3d(${-progress * featuredMetrics.max}px, 0, 0)`;

    const idx = Math.min(featuredMetrics.total, Math.max(1, Math.round(progress * (featuredMetrics.total - 1)) + 1));
    if (featuredIndexEl) featuredIndexEl.textContent = String(idx).padStart(2, '0');
    if (featuredBarEl) featuredBarEl.style.width = (progress * 100) + '%';
  };

  /* ────────────────────────────────────────────────
     6 · Master scroll handler (all rAF-throttled)
     ──────────────────────────────────────────────── */
  const onScroll = () => {
    if (scrollRaf == null) {
      scrollRaf = requestAnimationFrame(() => {
        updateProgress();
        updateNav();
        updateHero();
        updateFeatured();
        scrollRaf = null;
      });
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  const onResize = () => {
    measureFeatured();
    updateFeatured();
  };
  window.addEventListener('resize', onResize, { passive: true });

  // measure once images may shift layout
  window.addEventListener('load', () => {
    measureFeatured();
    updateProgress();
    updateNav();
  });

  // initial pass after splash dismiss timing
  setTimeout(() => { measureFeatured(); updateFeatured(); }, 2300);

  /* ────────────────────────────────────────────────
     7 · Magnetic CTAs
     ──────────────────────────────────────────────── */
  if (isFinePointer && !reduceMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      let rect = null;
      let raf = null;
      const strength = 0.22;

      const setTransition = (ms) => {
        el.style.transition = `transform ${ms}ms cubic-bezier(.22,1,.36,1), color 400ms cubic-bezier(.2,.7,.2,1), border-color 400ms cubic-bezier(.2,.7,.2,1), background-color 400ms cubic-bezier(.2,.7,.2,1)`;
      };
      el.addEventListener('mouseenter', () => {
        rect = el.getBoundingClientRect();
        setTransition(200);
      });
      el.addEventListener('mousemove', (e) => {
        if (!rect) return;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = (e.clientX - cx) * strength;
          const dy = (e.clientY - cy) * strength;
          el.style.transform = `translate(${dx}px, ${dy}px)`;
        });
      });
      el.addEventListener('mouseleave', () => {
        rect = null;
        if (raf) cancelAnimationFrame(raf);
        setTransition(600);
        el.style.transform = '';
      });
    });
  }

  /* ────────────────────────────────────────────────
     8 · Custom cursor (desktop)
     ──────────────────────────────────────────────── */
  if (isFinePointer && !reduceMotion) {
    const cursor = document.querySelector('.cursor');
    const dot = document.querySelector('.cursor__dot');
    const ring = document.querySelector('.cursor__ring');

    if (cursor && dot && ring) {
      let mx = window.innerWidth / 2, my = window.innerHeight / 2;
      let rx = mx, ry = my;

      window.addEventListener('mousemove', (e) => {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      });

      const animateRing = () => {
        rx += (mx - rx) * 0.18;
        ry += (my - ry) * 0.18;
        ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
        requestAnimationFrame(animateRing);
      };
      animateRing();

      const hoverables = document.querySelectorAll('a, button, [data-lightbox], .album__cell, .profile__cell, .profile__portrait, .featured__frame');
      hoverables.forEach((el) => {
        el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
      });

      window.addEventListener('mousedown', () => cursor.classList.add('is-down'));
      window.addEventListener('mouseup',   () => cursor.classList.remove('is-down'));

      window.addEventListener('mouseleave', () => { dot.style.opacity = ring.style.opacity = '0'; });
      window.addEventListener('mouseenter', () => { dot.style.opacity = ring.style.opacity = '1'; });
    }
  }

  /* ────────────────────────────────────────────────
     9 · Smooth scroll
     ──────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      if (history.pushState) history.pushState(null, '', id);
    });
  });

  /* ════════════════════════════════════════════════════════════════
     10 · Lightbox
     ════════════════════════════════════════════════════════════════ */
  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const lbImg     = lightbox.querySelector('.lightbox__img');
    const lbCount   = lightbox.querySelector('.lightbox__count');
    const btnClose  = lightbox.querySelector('.lightbox__close');
    const btnPrev   = lightbox.querySelector('.lightbox__nav--prev');
    const btnNext   = lightbox.querySelector('.lightbox__nav--next');

    const allImgs = Array.from(document.querySelectorAll('[data-lightbox]'));
    let activeIndex = -1;
    let prevFocus = null;

    const preload = (src) => { if (src) { const i = new Image(); i.src = src; } };

    const renderImage = (index) => {
      const el = allImgs[index];
      if (!el) return;
      lightbox.classList.remove('is-loaded');
      lbImg.src = el.currentSrc || el.src;
      lbImg.alt = el.alt || '';
      lbCount.textContent = `Frame ${String(index + 1).padStart(2, '0')} / ${String(allImgs.length).padStart(2, '0')}`;
      lbImg.onload = () => lightbox.classList.add('is-loaded');
      preload(allImgs[index + 1]?.src);
      preload(allImgs[index - 1]?.src);
    };

    const openLightbox = (index, fromEl) => {
      activeIndex = index;
      prevFocus = document.activeElement;
      lightbox.hidden = false;
      requestAnimationFrame(() => lightbox.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
      renderImage(index);
      btnClose.focus({ preventScroll: true });
    };

    const closeLightbox = () => {
      lightbox.classList.remove('is-open', 'is-loaded');
      document.body.style.overflow = '';
      setTimeout(() => {
        lightbox.hidden = true;
        lbImg.src = '';
      }, 300);
      if (prevFocus && prevFocus.focus) {
        prevFocus.focus({ preventScroll: true });
      }
    };

    const next = () => {
      activeIndex = (activeIndex + 1) % allImgs.length;
      renderImage(activeIndex);
    };
    const prev = () => {
      activeIndex = (activeIndex - 1 + allImgs.length) % allImgs.length;
      renderImage(activeIndex);
    };

    allImgs.forEach((img, i) => {
      img.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(i, img);
      });
      img.tabIndex = 0;
      img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(i, img);
        }
      });
    });

    btnClose.addEventListener('click', closeLightbox);
    btnNext.addEventListener('click', next);
    btnPrev.addEventListener('click', prev);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox__stage')) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape')          closeLightbox();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft')  prev();
      else if (e.key === 'Tab') {
        const focusables = [btnClose, btnPrev, btnNext];
        const idx = focusables.indexOf(document.activeElement);
        e.preventDefault();
        const dir = e.shiftKey ? -1 : 1;
        const nextIdx = (idx + dir + focusables.length) % focusables.length;
        focusables[nextIdx].focus();
      }
    });

    let touchStartX = 0, touchStartY = 0, touchActive = false;
    lightbox.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchActive = true;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
      if (!touchActive) return;
      touchActive = false;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) next(); else prev();
      } else if (Math.abs(dy) > 80 && Math.abs(dy) > Math.abs(dx)) {
        closeLightbox();
      }
    }, { passive: true });
  }

})();
