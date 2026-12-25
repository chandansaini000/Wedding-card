/* ============================================================================
 * Sonali Weds Suraj — Royal Cinematic Wedding Experience
 * Uses GSAP + ScrollTrigger, Lenis, Swiper, Canvas Confetti (with safe fallbacks)
 * ============================================================================ */
(() => {
  'use strict';

  const CONFIG = window.WEDDING_CONFIG || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(message, duration = 3200) {
    const el = qs('#royalToast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, duration);
  }

  /* --------------------------------------------------------------------------
   * 1. HYDRATE CONFIGURABLE CONTENT (Photos, Haldi/Mehndi, Calendar, Venue)
   * -------------------------------------------------------------------------- */
  function hydrateConfig() {
    // Bride & Groom optional real photos
    const coupleCfg = CONFIG.couple || {};
    [['bride', '#brideMedia', 'arch-img-bride'], ['groom', '#groomMedia', 'arch-img-groom']].forEach(([key, sel, cls]) => {
      const person = coupleCfg[key];
      const container = qs(sel);
      if (!person || !container) return;
      if (person.photo) {
        container.innerHTML = `<img class="arch-img real-photo" src="${person.photo}" alt="${person.fullName}" loading="lazy" decoding="async">`;
      }
    });

    // Haldi & Mehndi (ONLY display date/time/dress/venue when confirmed === true)
    const preEvents = CONFIG.preWeddingEvents || [];
    preEvents.forEach(ev => {
      const target = qs(`#${ev.id}Details`);
      if (!target) return;
      if (ev.confirmed) {
        const parts = [];
        if (ev.date) parts.push(`<p class="festive-date">${ev.date}</p>`);
        if (ev.time) parts.push(`<p class="festive-time">${ev.time}</p>`);
        if (ev.dressCode) {
          const swatch = ev.dressSwatch ? `<span class="dress-swatch ${ev.dressSwatch}" aria-hidden="true"></span>` : '';
          parts.push(`<p class="festive-dress">${swatch}Dress code: <strong>${ev.dressCode}</strong></p>`);
        }
        if (ev.venue) parts.push(`<p class="frc-venue">${ev.venue}</p>`);
        if (!ev.time && !ev.dressCode && !ev.venue) {
          parts.push(`<p class="tba-badge">Timing &amp; venue to be shared soon</p>`);
        }
        target.innerHTML = parts.join('');
      } else {
        target.innerHTML = `<p class="tba-badge">Schedule to be shared soon</p>`;
      }
    });

    // Venue links
    if (CONFIG.venue) {
      const mapsBtn = qs('#openMapsBtn');
      const dirBtn = qs('#getDirectionsBtn');
      if (mapsBtn && CONFIG.venue.mapsSearchUrl) mapsBtn.href = CONFIG.venue.mapsSearchUrl;
      if (dirBtn && CONFIG.venue.mapsDirectionsUrl) dirBtn.href = CONFIG.venue.mapsDirectionsUrl;
    }

    // Google Calendar Link
    const gcalBtn = qs('#googleCalendarBtn');
    if (gcalBtn && CONFIG.calendarEvent) {
      const c = CONFIG.calendarEvent;
      const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: c.title,
        dates: `${c.startUTC}/${c.endUTC}`,
        details: c.description,
        location: c.location
      });
      gcalBtn.href = `https://calendar.google.com/calendar/render?${params.toString()}`;
    }

    // Configurable Photo Gallery (hidden until enabled with actual photos)
    initGallery();
  }

  /* --------------------------------------------------------------------------
   * 2. PHOTO GALLERY (SWIPER.JS + LIGHTBOX)
   * -------------------------------------------------------------------------- */
  function initGallery() {
    const gallerySection = qs('#gallery');
    const wrapper = qs('#galleryWrapper');
    const cfg = CONFIG.gallery;
    if (!gallerySection || !wrapper || !cfg || !cfg.enabled || !Array.isArray(cfg.photos) || cfg.photos.length === 0) {
      if (gallerySection) gallerySection.hidden = true;
      return;
    }

    gallerySection.hidden = false;
    wrapper.innerHTML = cfg.photos.map((photo, idx) => `
      <div class="swiper-slide">
        <div class="gallery-slide-card" data-idx="${idx}" tabindex="0" role="button" aria-label="View photo: ${photo.caption || 'Wedding memory'}">
          <img src="${photo.src}" alt="${photo.alt || photo.caption || 'Sonali and Suraj'}" loading="lazy" decoding="async">
          ${photo.caption ? `<div class="gallery-slide-caption">${photo.caption}</div>` : ''}
        </div>
      </div>
    `).join('');

    if (window.Swiper) {
      new window.Swiper('#gallerySwiper', {
        slidesPerView: 1.15,
        spaceBetween: 16,
        centeredSlides: false,
        grabCursor: true,
        pagination: { el: '.royal-swiper-dots', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        breakpoints: {
          640: { slidesPerView: 2, spaceBetween: 20 },
          980: { slidesPerView: 3, spaceBetween: 24 }
        }
      });
    }

    // Lightbox wiring
    const lightbox = qs('#galleryLightbox');
    const lbImg = qs('#lightboxImg');
    const lbCap = qs('#lightboxCaption');
    let currentIdx = 0;

    function openLightbox(idx) {
      currentIdx = (idx + cfg.photos.length) % cfg.photos.length;
      const item = cfg.photos[currentIdx];
      lbImg.src = item.src;
      lbImg.alt = item.alt || item.caption || '';
      lbCap.textContent = item.caption || '';
      lightbox.hidden = false;
    }

    wrapper.addEventListener('click', e => {
      const card = e.target.closest('.gallery-slide-card');
      if (card) openLightbox(Number(card.dataset.idx));
    });
    qs('#lightboxClose')?.addEventListener('click', () => { lightbox.hidden = true; });
    qs('#lightboxPrev')?.addEventListener('click', () => openLightbox(currentIdx - 1));
    qs('#lightboxNext')?.addEventListener('click', () => openLightbox(currentIdx + 1));
    lightbox?.addEventListener('click', e => { if (e.target === lightbox) lightbox.hidden = true; });
    document.addEventListener('keydown', e => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') lightbox.hidden = true;
      if (e.key === 'ArrowLeft') openLightbox(currentIdx - 1);
      if (e.key === 'ArrowRight') openLightbox(currentIdx + 1);
    });
  }

  /* --------------------------------------------------------------------------
   * 3. BACKGROUND MUSIC (USER-INITIATED, SMOOTH FADE, SESSION STORAGE)
   * -------------------------------------------------------------------------- */
  const audio = qs('#weddingMusic');
  const musicBtn = qs('#musicToggle');
  const musicLabel = qs('#musicLabel');
  const musicStatus = qs('#musicStatus');
  const SESSION_KEY = 'sws_music_pref';
  const TARGET_VOLUME = 0.72;
  let fadeTimer = null;
  let musicEnabled = sessionStorage.getItem(SESSION_KEY) !== 'off';
  let isPlaying = false;

  function fadeVolumeTo(target, durationMs, onDone) {
    if (!audio) return;
    clearInterval(fadeTimer);
    const startVol = audio.volume;
    const steps = 20;
    const stepMs = Math.max(16, durationMs / steps);
    let step = 0;
    fadeTimer = setInterval(() => {
      step++;
      const ratio = Math.min(1, step / steps);
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * ratio));
      if (step >= steps) {
        clearInterval(fadeTimer);
        if (onDone) onDone();
      }
    }, stepMs);
  }

  function updateMusicUI() {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-playing', isPlaying && musicEnabled);
    musicBtn.setAttribute('aria-pressed', String(musicEnabled));
    musicBtn.setAttribute('aria-label', musicEnabled ? 'Turn wedding music off' : 'Turn wedding music on');
    if (musicLabel) musicLabel.textContent = musicEnabled ? 'Music on' : 'Music off';
  }

  function startMusic() {
    if (!audio || !musicEnabled) return;
    audio.volume = 0;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        isPlaying = true;
        if (musicStatus) musicStatus.hidden = true;
        fadeVolumeTo(TARGET_VOLUME, 1800);
        updateMusicUI();
      }).catch(() => {
        isPlaying = false;
        updateMusicUI();
      });
    }
  }

  function pauseMusic() {
    if (!audio) return;
    fadeVolumeTo(0, 550, () => {
      audio.pause();
      isPlaying = false;
      updateMusicUI();
    });
  }

  musicBtn?.addEventListener('click', () => {
    musicEnabled = !musicEnabled;
    sessionStorage.setItem(SESSION_KEY, musicEnabled ? 'on' : 'off');
    if (musicEnabled) {
      startMusic();
    } else {
      pauseMusic();
    }
    updateMusicUI();
  });

  if (audio) {
    audio.addEventListener('playing', () => { isPlaying = true; updateMusicUI(); });
    audio.addEventListener('pause', () => { isPlaying = false; updateMusicUI(); });
  }
  updateMusicUI();

  /* --------------------------------------------------------------------------
   * 4. ROYAL 3D PALACE DOORS ENTRANCE
   * -------------------------------------------------------------------------- */
  const gate = qs('#opening');
  const enterBtn = qs('#openInvitation');
  const skipBtn = qs('#skipIntro');
  const main = qs('#invitation');
  const heroSection = qs('#home');
  let gateFinished = false;
  let lenis = null;

  function burstGateParticles() {
    const canvas = qs('#gateParticles');
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const count = isMobile ? 42 : 90;
    const particles = Array.from({ length: count }, (_, i) => {
      const isPetal = i % 2 === 0;
      return {
        x: w * 0.5 + (Math.random() - 0.5) * 140,
        y: h * 0.45 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * (isPetal ? 5.5 : 8),
        vy: -2.2 - Math.random() * 5.2,
        size: isPetal ? 5 + Math.random() * 7 : 1.5 + Math.random() * 2.8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        gravity: isPetal ? 0.08 : 0.04,
        alpha: 1,
        isPetal,
        color: isPetal
          ? ['#f4b6cb', '#e78aa8', '#fbd6e2', '#d97697'][i % 4]
          : ['#fff2be', '#e5c67e', '#f5d37e'][i % 3]
      };
    });

    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rot += p.vrot;
        p.alpha = Math.max(0, 1 - elapsed / 2600);
        if (p.alpha <= 0.01) continue;
        alive = true;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.isPetal) {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (alive && elapsed < 2700) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  }

  function unlockInvitation() {
    if (gateFinished) return;
    gateFinished = true;
    document.documentElement.classList.remove('invitation-boot');
    document.body.classList.remove('invitation-locked');
    main?.removeAttribute('inert');
    main?.removeAttribute('aria-hidden');
    if (gate) gate.hidden = true;
    heroSection?.classList.add('is-revealed');
    initLenisAndScroll();
    playHeroTimeline();
    initGlobalParticles();
    initHeroDust();
    initScrollAnimations();
    initAutoScroll();
  }

  function openRoyalDoors() {
    if (gateFinished) return;
    if (enterBtn) enterBtn.disabled = true;
    if (skipBtn) skipBtn.disabled = true;

    // Must be synchronous inside user gesture for mobile audio unlock
    if (musicEnabled) startMusic();

    if (reducedMotion || !gate) {
      unlockInvitation();
      return;
    }

    gate.classList.add('doors-opening');
    setTimeout(burstGateParticles, 260);
    setTimeout(() => {
      gate.classList.add('is-fading');
      document.documentElement.classList.remove('invitation-boot');
      setTimeout(unlockInvitation, 620);
    }, 2050);
  }

  enterBtn?.addEventListener('click', openRoyalDoors);
  skipBtn?.addEventListener('click', () => {
    if (musicEnabled) startMusic();
    unlockInvitation();
  });

  if (gate && main) {
    main.setAttribute('inert', '');
    main.setAttribute('aria-hidden', 'true');
  }

  /* --------------------------------------------------------------------------
   * 5. LENIS SMOOTH SCROLL + PROGRESS BAR + BACK TO TOP
   * -------------------------------------------------------------------------- */
  function initLenisAndScroll() {
    const progressBar = qs('#scrollProgressBar');
    const backToTop = qs('#backToTopBtn');

    if (window.Lenis && !reducedMotion) {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4
      });
      if (window.gsap && window.ScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add(time => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
        requestAnimationFrame(raf);
      }
    }

    // Smooth anchor navigation
    qsa('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const id = link.getAttribute('href');
        if (!id || id === '#') return;
        const target = qs(id);
        if (!target) return;
        e.preventDefault();
        if (autoScrollStop) autoScrollStop();
        if (lenis) lenis.scrollTo(target, { offset: -8, duration: 1.25 });
        else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      });
    });

    backToTop?.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.3 });
      else window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      if (progressBar) progressBar.style.width = `${pct}%`;
      if (backToTop) backToTop.hidden = scrollTop < 380;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* --------------------------------------------------------------------------
   * 6. HERO LETTER-BY-LETTER SPLIT & GSAP CINEMATIC TIMELINE
   * -------------------------------------------------------------------------- */
  function splitHeroNames() {
    qsa('[data-split="true"]').forEach(el => {
      if (el.dataset.didSplit) return;
      const text = el.textContent.trim();
      el.innerHTML = text.split('').map(ch =>
        `<span class="char">${ch === ' ' ? '&nbsp;' : ch}</span>`
      ).join('');
      el.dataset.didSplit = 'true';
    });
  }

  function playHeroTimeline() {
    splitHeroNames();
    if (!window.gsap || reducedMotion) return;

    const tl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero-ornament', { opacity: 0, y: -14, duration: 0.7 })
      .from('.hero-eyebrow', { opacity: 0, y: 12, duration: 0.65 }, '-=0.45')
      .from('.hero-names-split .char', {
        opacity: 0,
        y: 28,
        rotateX: -35,
        stagger: 0.055,
        duration: 0.85,
        ease: 'power3.out'
      }, '-=0.35')
      .from('.hero-names-split .amp', { opacity: 0, scale: 0.75, duration: 0.7 }, '-=0.65')
      .from('.hero-divider', { scaleX: 0, opacity: 0, duration: 0.8, ease: 'power2.out' }, '-=0.5')
      .from('.hero-date', { opacity: 0, y: 16, duration: 0.75 }, '-=0.45')
      .from('.hero-invite', { opacity: 0, y: 14, duration: 0.7 }, '-=0.45')
      .from('.hero-cta-btn', { opacity: 0, y: 16, duration: 0.7 }, '-=0.35');
  }

  /* --------------------------------------------------------------------------
   * 7. SCROLL-TRIGGERED ANIMATIONS (GSAP + SCROLLTRIGGER + FALLBACKS)
   * -------------------------------------------------------------------------- */
  function initScrollAnimations() {
    // Also mark legacy [data-animate] elements cleanly
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('entered');
            obs.unobserve(entry.target);
          }
        }
      }, { threshold: 0.12 });
      qsa('[data-animate]').forEach(el => obs.observe(el));

      // Royal scroll unroll animation
      const royalScroll = qs('[data-royal-scroll]');
      if (royalScroll && !reducedMotion) {
        const scrollObs = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            scrollObs.unobserve(entry.target);
            entry.target.classList.add('is-unrolling');
            setTimeout(() => entry.target.classList.remove('is-unrolling'), 2100);
          }
        }, { threshold: 0.1 });
        scrollObs.observe(royalScroll);
      }

      // Closing night palace fireworks (triggered ONCE on viewport entry)
      const nightSection = qs('#finale');
      if (nightSection) {
        let fireworksFired = false;
        const fwObs = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (entry.isIntersecting && !fireworksFired) {
              fireworksFired = true;
              fwObs.unobserve(nightSection);
              if (!reducedMotion) triggerRoyalFireworks();
            }
          }
        }, { threshold: 0.25 });
        fwObs.observe(nightSection);
      }
    }

    if (!window.gsap || !window.ScrollTrigger || reducedMotion) return;
    window.gsap.registerPlugin(window.ScrollTrigger);
    const gsap = window.gsap;

    // Hero subtle multi-layer parallax (desktop only for silky mobile perf)
    if (!isMobile) {
      qsa('#home [data-parallax]').forEach(el => {
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        gsap.to(el, {
          yPercent: speed * 100,
          ease: 'none',
          scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      });
    }

    // Ganesh Vandana line-by-line reveal
    gsap.from('#ganesh-vandana .ganesh-visual', {
      opacity: 0,
      scale: 0.9,
      duration: 1.15,
      ease: 'power2.out',
      scrollTrigger: { trigger: '#ganesh-vandana', start: 'top 78%', once: true }
    });
    gsap.from('#ganesh-vandana .reveal-line', {
      opacity: 0,
      y: 22,
      stagger: 0.22,
      duration: 0.95,
      ease: 'power2.out',
      scrollTrigger: { trigger: '#ganesh-vandana', start: 'top 72%', once: true }
    });

    // Royal scroll cards opposite slide-in + schedule row stagger
    gsap.from('.scroll-card-left', {
      opacity: 0, x: -34, duration: 0.95, ease: 'power2.out',
      scrollTrigger: { trigger: '#family .family-names', start: 'top 80%', once: true }
    });
    gsap.from('.scroll-card-right', {
      opacity: 0, x: 34, duration: 0.95, ease: 'power2.out',
      scrollTrigger: { trigger: '#family .family-names', start: 'top 80%', once: true }
    });
    gsap.from('.sched-row', {
      opacity: 0, y: 14, stagger: 0.18, duration: 0.7, ease: 'power2.out',
      scrollTrigger: { trigger: '.wedding-schedule', start: 'top 82%', once: true }
    });

    // Bride & Groom Intro symmetrical arches (Groom left facing right, Bride right facing left)
    gsap.from('#groomCard', {
      opacity: 0, x: -45, duration: 1.05, ease: 'power3.out',
      scrollTrigger: { trigger: '#coupleArches', start: 'top 80%', once: true }
    });
    gsap.from('#brideCard', {
      opacity: 0, x: 45, duration: 1.05, ease: 'power3.out',
      scrollTrigger: { trigger: '#coupleArches', start: 'top 80%', once: true }
    });

    // Confirmed wedding festivities staggered reveal
    gsap.from('.festivity-royal-card', {
      opacity: 0, y: 30, stagger: 0.18, duration: 0.9, ease: 'power2.out',
      scrollTrigger: { trigger: '#confirmedEventsGrid', start: 'top 82%', once: true }
    });

    // Animated timeline golden connecting line
    const tlLine = qs('#timelineProgress');
    if (tlLine) {
      gsap.to(tlLine, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#royalTimeline',
          start: 'top 75%',
          end: 'bottom 68%',
          scrub: 0.5
        }
      });
    }
    qsa('.timeline-row').forEach(row => {
      const card = qs('.timeline-item', row);
      const art = qs('.timeline-art', row);
      const marker = qs('.timeline-marker', row);
      const cardIsLeft = card?.classList.contains('left');

      const tlRow = gsap.timeline({
        scrollTrigger: { trigger: row, start: 'top 82%', once: true }
      });

      if (marker) {
        tlRow.from(marker, {
          opacity: 0, scale: 0.55, duration: 0.6, ease: 'back.out(1.6)'
        }, 0);
      }
      if (card) {
        tlRow.from(card, {
          opacity: 0,
          x: isMobile ? 22 : (cardIsLeft ? -42 : 42),
          duration: 0.9,
          ease: 'power3.out'
        }, 0.08);
        tlRow.from(qsa('.timeline-card > *', card), {
          opacity: 0, y: 12, stagger: 0.09, duration: 0.55, ease: 'power2.out'
        }, 0.25);
      }
      if (art) {
        tlRow.from(art, {
          opacity: 0,
          x: isMobile ? 0 : (cardIsLeft ? 48 : -48),
          y: isMobile ? 20 : 0,
          scale: 0.92,
          duration: 1.05,
          ease: 'power3.out'
        }, 0.14);
      }

      // Lightweight parallax movement on desktop only
      if (!isMobile) {
        const frame = qs('[data-tl-parallax]', row);
        if (frame) {
          const shift = parseFloat(frame.dataset.tlParallax) || 16;
          gsap.fromTo(frame,
            { y: -shift },
            {
              y: shift,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6
              }
            }
          );
        }
      }
    });

    // RSVP card reveal (only if section exists in DOM)
    if (qs('#rsvp') && qs('.rsvp-card')) {
      gsap.from('.rsvp-card', {
        opacity: 0, y: 28, duration: 0.95, ease: 'power2.out',
        scrollTrigger: { trigger: '#rsvp', start: 'top 80%', once: true }
      });
    }

    // Family Blessings Hindi lines (only if section exists in DOM)
    const blessingTargets = qsa('#blessings .blessings-line, #blessings .elder-pill');
    if (qs('#blessings') && blessingTargets.length) {
      gsap.from(blessingTargets, {
        opacity: 0, y: 20, stagger: 0.16, duration: 0.85, ease: 'power2.out',
        scrollTrigger: { trigger: '#blessings', start: 'top 80%', once: true }
      });
    }

    // Host contact cards (only if present)
    if (qs('.host-contacts-grid') && qsa('.contact-card').length) {
      gsap.from('.contact-card', {
        opacity: 0, y: 22, stagger: 0.15, duration: 0.85, ease: 'power2.out',
        scrollTrigger: { trigger: '.host-contacts-grid', start: 'top 85%', once: true }
      });
    }

    // Night finale cinematic reveal (only if section exists in DOM)
    const finaleTargets = qsa('#finale .night-content > *');
    if (qs('#finale') && finaleTargets.length) {
      gsap.from(finaleTargets, {
        opacity: 0, y: 24, stagger: 0.16, duration: 1.0, ease: 'power2.out',
        scrollTrigger: { trigger: '#finale', start: 'top 74%', once: true }
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 8. GLOBAL FALLING PETALS & HERO GOLDEN DUST PARTICLES
   * -------------------------------------------------------------------------- */
  function initGlobalParticles() {
    const layer = qs('#petals');
    if (!layer || reducedMotion || layer.children.length > 0) return;
    const count = isMobile ? 10 : 24;
    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.append(document.createElement('i'));
      const size = 9 + (i * 7 % 14);
      petal.style.setProperty('--left', `${(i * 37.73) % 100}%`);
      petal.style.setProperty('--size', `${size}px`);
      petal.style.setProperty('--duration', `${9 + (i * 3.7 % 6)}s`);
      petal.style.setProperty('--delay', `${-i * 0.9}s`);
      petal.style.setProperty('--drift', `${(i % 2 ? 1 : -1) * (24 + (i * 17 % 90))}px`);
      petal.style.setProperty('--spin', `${3.5 + (i * 1.1 % 4.5)}s`);
      petal.style.setProperty('--opacity', String(0.38 + (i * 13 % 26) / 100));
      layer.append(petal);
    }
  }

  function initHeroDust() {
    const canvas = qs('#heroDustCanvas');
    const hero = qs('#home');
    if (!canvas || !hero || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, active = true;

    function resize() {
      w = canvas.width = hero.clientWidth;
      h = canvas.height = hero.clientHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = isMobile ? 18 : 38;
    const specks = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 2.1,
      vy: -0.18 - Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.25,
      a: 0.25 + Math.random() * 0.55
    }));

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => { active = entries[0].isIntersecting; }).observe(hero);
    }

    function loop() {
      if (active) {
        ctx.clearRect(0, 0, w, h);
        for (const s of specks) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.y < -10) { s.y = h + 10; s.x = Math.random() * w; }
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(232, 198, 118, ${s.a})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* --------------------------------------------------------------------------
   * 9. CONTROLLED GOLDEN FIREWORKS (ONCE ON CLOSING SECTION ENTRY)
   * -------------------------------------------------------------------------- */
  function triggerRoyalFireworks() {
    if (typeof window.confetti === 'function') {
      const colors = ['#f5dc97', '#c99c4e', '#fff6dc', '#e8a2b9'];
      const bursts = isMobile ? 2 : 3;
      for (let i = 0; i < bursts; i++) {
        setTimeout(() => {
          window.confetti({
            particleCount: isMobile ? 28 : 48,
            spread: 72,
            startVelocity: 30,
            gravity: 0.65,
            ticks: 190,
            origin: { x: 0.25 + i * 0.25, y: 0.28 + (i % 2) * 0.08 },
            colors,
            disableForReducedMotion: true
          });
        }, i * 520);
      }
      return;
    }

    // Lightweight canvas fallback
    const canvas = qs('#fireworksCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = canvas.clientWidth);
    const h = (canvas.height = canvas.clientHeight);
    const sparks = Array.from({ length: 60 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 60;
      const speed = 1.6 + Math.random() * 2.8;
      return { x: w / 2, y: h * 0.28, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1 };
    });
    function draw() {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const s of sparks) {
        s.x += s.vx; s.y += s.vy; s.vy += 0.04; s.life -= 0.015;
        if (s.life > 0) {
          alive = true;
          ctx.fillStyle = `rgba(245, 214, 130, ${s.life})`;
          ctx.beginPath(); ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (alive) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(draw);
  }

  /* --------------------------------------------------------------------------
   * 10. LIVE COUNTDOWN (NEVER NEGATIVE, FLIP ANIMATION, ZERO CELEBRATION)
   * -------------------------------------------------------------------------- */
  function initCountdown() {
    const targetMs = Date.parse(CONFIG.weddingDateISO || '2027-01-28T19:00:00+05:30');
    const titleEl = qs('#count-title');
    const celebEl = qs('#countdownCelebration');

    function tick() {
      const diffSec = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      const parts = {
        days: Math.floor(diffSec / 86400),
        hours: Math.floor(diffSec / 3600) % 24,
        minutes: Math.floor(diffSec / 60) % 60,
        seconds: diffSec % 60
      };
      for (const [id, val] of Object.entries(parts)) {
        const el = qs(`#${id}`);
        if (!el) continue;
        const next = String(val).padStart(2, '0');
        if (el.textContent !== next) {
          el.textContent = next;
          if (!reducedMotion && typeof el.animate === 'function') {
            el.animate(
              [{ transform: 'perspective(300px) rotateX(-55deg)', opacity: 0.45 }, { transform: 'perspective(300px) rotateX(0deg)', opacity: 1 }],
              { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
          }
        }
      }
      if (diffSec === 0) {
        if (titleEl) titleEl.textContent = 'The Auspicious Moment Has Arrived';
        if (celebEl) celebEl.hidden = false;
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* --------------------------------------------------------------------------
   * 11. INTERACTIVE ACTIONS (RSVP WhatsApp, Copy Address, .ICS, Share)
   * -------------------------------------------------------------------------- */
  function initActions() {
    // Copy Address
    qs('#copyAddressBtn')?.addEventListener('click', () => {
      const addr = CONFIG.venue?.fullAddress || 'Bajwa Farm House, Shahpur Tigri, Buddhi Vihar, Sector 12, Moradabad, Uttar Pradesh 244103';
      navigator.clipboard?.writeText(addr)
        .then(() => showToast('Venue address copied to clipboard'))
        .catch(() => showToast('Please copy the address manually'));
    });

    // Download .ics Calendar Event
    qs('#downloadIcsBtn')?.addEventListener('click', () => {
      const c = CONFIG.calendarEvent || {};
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Sonali Weds Suraj//Royal Wedding//EN',
        'BEGIN:VEVENT',
        `DTSTART:${c.startUTC || '20270128T133000Z'}`,
        `DTEND:${c.endUTC || '20270128T203000Z'}`,
        `SUMMARY:${c.title || 'Sonali Weds Suraj Wedding'}`,
        `LOCATION:${c.location || 'Bajwa Farm House, Moradabad'}`,
        `DESCRIPTION:${(c.description || '').replace(/\n/g, '\\n')}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Sonali-Weds-Suraj-Wedding.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Calendar invite downloaded (.ics)');
    });

    // RSVP WhatsApp Form (honest hand-off — no false success state)
    const rsvpForm = qs('#rsvpForm');
    rsvpForm?.addEventListener('submit', e => {
      e.preventDefault();
      const nameInput = qs('#guestName');
      const nameErr = qs('#guestNameError');
      const name = nameInput?.value.trim() || '';
      if (!name) {
        if (nameErr) nameErr.textContent = 'Please enter your name before continuing.';
        nameInput?.focus();
        return;
      }
      if (nameErr) nameErr.textContent = '';

      const attendance = qs('#attendance')?.value || 'Joyfully Attending';
      const guests = qs('#guestCount')?.value || '1';
      const wishes = qs('#weddingWishes')?.value.trim();

      const lines = [
        'Namaste! Wedding RSVP — Sonali Weds Suraj',
        '',
        `Name: ${name}`,
        `Response: ${attendance}`,
        attendance.includes('Unable') ? '' : `Number of Guests: ${guests}`,
        wishes ? `Wishes: ${wishes}` : ''
      ].filter(Boolean);

      const waNum = CONFIG.rsvp?.whatsappNumber || '919359716648';
      const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(lines.join('\n'))}`;
      showToast('Opening WhatsApp with your prepared RSVP message…', 3800);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    // Share Invitation & Copy Link
    function shareInvitation() {
      const shareData = {
        title: CONFIG.share?.title || 'Sonali Weds Suraj – Royal Wedding Invitation',
        text: CONFIG.share?.text || 'You are warmly invited to the wedding of Sonali & Suraj on 28 January 2027.',
        url: window.location.href
      };
      if (navigator.share) {
        navigator.share(shareData).catch(() => {});
      } else {
        navigator.clipboard?.writeText(window.location.href)
          .then(() => showToast('Invitation link copied! Share it with loved ones.'))
          .catch(() => showToast('Copy the URL from your browser address bar to share.'));
      }
    }

    qs('#shareInviteBtn')?.addEventListener('click', shareInvitation);
    qs('#floatShareBtn')?.addEventListener('click', shareInvitation);
    qs('#copyLinkBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(window.location.href)
        .then(() => showToast('Invitation link copied to clipboard'))
        .catch(() => showToast('Please copy the URL from your browser bar.'));
    });
  }

  /* --------------------------------------------------------------------------
   * 12. 50-SECOND SMOOTH AUTO SCROLL (AUTO-START, PAUSE ON USER INPUT)
   * -------------------------------------------------------------------------- */
  let autoScrollStop = null;
  function initAutoScroll() {
    const toggleBtn = qs('#autoScrollToggle');
    const glyph = qs('#autoScrollGlyph');
    const controls = qs('#floatingControls');
    if (!toggleBtn || !glyph) return;

    const TOTAL_MS = Number(CONFIG.autoScrollDurationMs) || 50000;
    const START_DELAY_MS = 1000;

    let running = false;
    let rafId = 0;
    let delayTimer = 0;
    let startTime = 0;
    let startY = 0;
    let runDuration = TOTAL_MS;
    let hiddenAt = 0;

    function getScrollY() {
      return window.scrollY || document.documentElement.scrollTop || 0;
    }
    function getMaxScroll() {
      const docH = Math.max(
        document.body ? document.body.scrollHeight : 0,
        document.documentElement ? document.documentElement.scrollHeight : 0
      );
      return Math.max(0, docH - window.innerHeight);
    }
    function isAtBottom() {
      const max = getMaxScroll();
      return max > 0 && getScrollY() >= max - 4;
    }
    function jumpTo(y) {
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(y, { immediate: true, force: true });
      }
      try { window.scrollTo({ top: y, behavior: 'instant' }); }
      catch { window.scrollTo(0, y); }
      if (window.ScrollTrigger && typeof window.ScrollTrigger.update === 'function') {
        window.ScrollTrigger.update();
      }
    }
    function easeProgress(t) {
      const ramp = 0.04;
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      const area = 1 - ramp;
      if (t < ramp) return (t * t / (2 * ramp)) / area;
      if (t > 1 - ramp) {
        const d = 1 - t;
        return 1 - (d * d / (2 * ramp)) / area;
      }
      return (t - ramp / 2) / area;
    }
    function paint() {
      toggleBtn.classList.toggle('is-active', running);
      toggleBtn.setAttribute('aria-pressed', String(running));
      if (running) {
        glyph.textContent = '';
        toggleBtn.setAttribute('aria-label', 'Pause auto scroll');
        toggleBtn.setAttribute('title', 'Pause Auto Scroll');
      } else if (isAtBottom()) {
        glyph.textContent = '↻';
        toggleBtn.setAttribute('aria-label', 'Restart 50-second auto scroll from top');
        toggleBtn.setAttribute('title', 'Replay Auto Scroll (50s)');
      } else {
        glyph.textContent = '↓';
        toggleBtn.setAttribute('aria-label', 'Start 50-second auto scroll');
        toggleBtn.setAttribute('title', 'Start Auto Scroll (50s)');
      }
    }
    function stop() {
      if (delayTimer) { clearTimeout(delayTimer); delayTimer = 0; }
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      hiddenAt = 0;
      running = false;
      document.documentElement.classList.remove('is-auto-scrolling');
      paint();
    }
    autoScrollStop = stop;

    function step(now) {
      if (!running) return;
      const max = getMaxScroll();
      if (max <= 0) { stop(); return; }
      const elapsed = Math.max(0, now - startTime);
      const t = Math.min(1, elapsed / runDuration);
      const nextY = startY + (max - startY) * easeProgress(t);
      jumpTo(nextY);
      if (t >= 1) {
        jumpTo(max); // Ensure we land cleanly at the very bottom of the closing section
        stop();
        return;
      }
      rafId = requestAnimationFrame(step);
    }

    function start(fromTop) {
      stop();
      const max = getMaxScroll();
      if (max <= 0) return;
      document.documentElement.classList.add('is-auto-scrolling');
      if (fromTop || isAtBottom()) {
        jumpTo(0);
        startY = 0;
        runDuration = TOTAL_MS;
      } else {
        startY = getScrollY();
        const ratio = Math.max(0.05, (max - startY) / max);
        runDuration = Math.max(1000, Math.round(TOTAL_MS * ratio));
      }
      startTime = performance.now();
      running = true;
      paint();
      rafId = requestAnimationFrame(step);
    }

    function isControl(target) {
      return Boolean(target && controls && controls.contains(target));
    }
    function onInterrupt(e) {
      if (!running && !delayTimer) return;
      if (isControl(e?.target)) return;
      stop();
    }

    toggleBtn.addEventListener('click', () => {
      if (running) stop();
      else start(isAtBottom());
    });
    qs('#backToTopBtn')?.addEventListener('click', () => {
      if (running || delayTimer) stop();
    });
    window.addEventListener('wheel', onInterrupt, { passive: true });
    window.addEventListener('touchstart', onInterrupt, { passive: true });
    // Pause if the guest grabs the browser scrollbar directly
    window.addEventListener('pointerdown', e => {
      if (!running && !delayTimer) return;
      if (e.clientX >= document.documentElement.clientWidth) stop();
    }, { passive: true });
    document.addEventListener('keydown', e => {
      if (!running && !delayTimer) return;
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key) && !isControl(e.target)) {
        stop();
      }
    });
    document.addEventListener('click', e => {
      if (!running && !delayTimer) return;
      if (isControl(e.target)) return;
      if (e.target?.closest?.('a[href], input, select, textarea, button')) stop();
    });
    document.addEventListener('visibilitychange', () => {
      if (!running) return;
      if (document.visibilityState === 'hidden') hiddenAt = performance.now();
      else if (hiddenAt) { startTime += performance.now() - hiddenAt; hiddenAt = 0; }
    });
    window.addEventListener('scroll', () => {
      if (!running) paint();
    }, { passive: true });

    paint();
    if (!reducedMotion) {
      delayTimer = setTimeout(() => {
        delayTimer = 0;
        start(true);
      }, START_DELAY_MS);
    }
  }

  /* --------------------------------------------------------------------------
   * INIT
   * -------------------------------------------------------------------------- */
  hydrateConfig();
  initCountdown();
  initActions();
})();
