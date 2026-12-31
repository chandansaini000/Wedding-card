/* ============================================================================
 * Sonali Weds Suraj — Royal Rajasthani Wedding Invitation
 * Streamlined 7-section architecture with GSAP, ScrollTrigger & Lenis
 * ============================================================================ */
(() => {
  'use strict';

  const CONFIG = window.WEDDING_CONFIG || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(message, duration = 3000) {
    const el = qs('#royalToast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, duration);
  }

  /* --------------------------------------------------------------------------
   * 1. HYDRATE CONFIG (Optional real photos, Haldi/Mehndi, Venue, Calendar)
   * -------------------------------------------------------------------------- */
  function hydrateConfig() {
    // Optional real couple photos (preserves cutout styling & per-person framing)
    const coupleCfg = CONFIG.couple || {};
    [['bride', '#brideMedia', 'cutout-bride'], ['groom', '#groomMedia', 'cutout-groom']].forEach(([key, sel, cls]) => {
      const person = coupleCfg[key];
      const container = qs(sel);
      if (person?.photo && container) {
        const isCutout = person.photo.includes('-cutout') || person.photo.includes('background-removed');
        const imgClass = isCutout ? `arch-img cutout-portrait ${cls}` : `arch-img real-photo ${cls}`;
        container.classList.toggle('cutout-backdrop', isCutout);
        container.innerHTML = `<img class="${imgClass}" src="${person.photo}" alt="${person.fullName}" decoding="async">`;
      }
    });

    // Haldi & Mehndi metadata inside unified timeline
    (CONFIG.preWeddingEvents || []).forEach(ev => {
      const metaEl = qs(`#${ev.id}Meta`);
      if (!metaEl) return;
      const parts = [];
      if (ev.time) parts.push(ev.time);
      if (ev.dressCode) parts.push(`Dress code: ${ev.dressCode}`);
      if (ev.venue) parts.push(ev.venue);
      metaEl.textContent = parts.length ? parts.join(' · ') : 'Timing & venue to be shared soon';
    });

    // Venue links
    if (CONFIG.venue) {
      const mapsBtn = qs('#openMapsBtn');
      const dirBtn = qs('#getDirectionsBtn');
      if (mapsBtn && CONFIG.venue.mapsSearchUrl) mapsBtn.href = CONFIG.venue.mapsSearchUrl;
      if (dirBtn && CONFIG.venue.mapsDirectionsUrl) dirBtn.href = CONFIG.venue.mapsDirectionsUrl;
    }

    // Google Calendar link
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
  }

  /* --------------------------------------------------------------------------
   * 2. BACKGROUND MUSIC (USER-INITIATED, FADE-IN/OUT, SESSION PERSISTENCE)
   * -------------------------------------------------------------------------- */
  const audio = qs('#weddingMusic');
  const musicBtn = qs('#musicToggle');
  const musicLabel = qs('#musicLabel');
  const SESSION_KEY = 'sws_music_pref';
  const TARGET_VOL = 0.72;
  let fadeTimer = null;
  let musicEnabled = sessionStorage.getItem(SESSION_KEY) !== 'off';
  let musicStarted = false;
  let pausedByVisibility = false;
  let isPlaying = false;

  function fadeVolumeTo(target, durationMs, onDone) {
    if (!audio) return;
    clearInterval(fadeTimer);
    fadeTimer = null;
    const startVol = audio.volume;
    const steps = 20;
    const stepMs = Math.max(16, durationMs / steps);
    let step = 0;
    fadeTimer = setInterval(() => {
      step++;
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * (step / steps)));
      if (step >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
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

  function stopMusicImmediately() {
    clearInterval(fadeTimer);
    fadeTimer = null;
    if (!audio) return;
    audio.volume = 0;
    if (!audio.paused) audio.pause();
    isPlaying = false;
    updateMusicUI();
  }

  function startMusic() {
    if (!audio || !musicEnabled) return;
    musicStarted = true;
    if (document.hidden) {
      pausedByVisibility = true;
      stopMusicImmediately();
      return;
    }
    pausedByVisibility = false;
    audio.volume = 0;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (document.hidden || !musicEnabled) {
          if (document.hidden && musicEnabled) pausedByVisibility = true;
          stopMusicImmediately();
          return;
        }
        isPlaying = true;
        fadeVolumeTo(TARGET_VOL, 1800);
        updateMusicUI();
      }).catch(() => {
        isPlaying = false;
        updateMusicUI();
      });
    }
  }

  function pauseMusic() {
    pausedByVisibility = false;
    if (!audio) return;
    if (audio.paused) {
      stopMusicImmediately();
      return;
    }
    fadeVolumeTo(0, 500, () => {
      audio.pause();
      isPlaying = false;
      updateMusicUI();
    });
  }

  function handlePageHidden() {
    if (!audio) return;
    if (!audio.paused && musicEnabled && musicStarted) {
      pausedByVisibility = true;
    }
    stopMusicImmediately();
  }

  function handlePageVisible() {
    if (!document.hidden && pausedByVisibility && musicEnabled && musicStarted) {
      pausedByVisibility = false;
      startMusic();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) handlePageHidden();
    else handlePageVisible();
  });
  window.addEventListener('pagehide', handlePageHidden);
  window.addEventListener('beforeunload', stopMusicImmediately);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) handlePageVisible();
  });

  musicBtn?.addEventListener('click', () => {
    musicEnabled = !musicEnabled;
    sessionStorage.setItem(SESSION_KEY, musicEnabled ? 'on' : 'off');
    if (musicEnabled) startMusic();
    else pauseMusic();
    updateMusicUI();
  });

  if (audio) {
    audio.addEventListener('playing', () => {
      if (document.hidden || !musicEnabled) {
        stopMusicImmediately();
        return;
      }
      isPlaying = true;
      updateMusicUI();
    });
    audio.addEventListener('pause', () => { isPlaying = false; updateMusicUI(); });
  }
  updateMusicUI();

  /* --------------------------------------------------------------------------
   * 3. 3D ROYAL PALACE DOORS ENTRANCE
   * -------------------------------------------------------------------------- */
  const gate = qs('#opening');
  const enterBtn = qs('#openInvitation');
  const skipBtn = qs('#skipIntro');
  const main = qs('#invitation');
  let gateFinished = false;
  let heroRevealed = false;
  let lenis = null;
  let autoScrollStop = null;

  function splitHeroChars() {
    qsa('[data-split="true"]').forEach(el => {
      if (el.dataset.didSplit) return;
      el.innerHTML = el.textContent.trim().split('').map(ch =>
        `<span class="char">${ch === ' ' ? '&nbsp;' : ch}</span>`
      ).join('');
      el.dataset.didSplit = 'true';
    });
  }

  function burstGateParticles() {
    const canvas = qs('#gateParticles');
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const count = isMobile ? 38 : 80;
    const particles = Array.from({ length: count }, (_, i) => {
      const isPetal = i % 2 === 0;
      return {
        x: w * 0.5 + (Math.random() - 0.5) * 140,
        y: h * 0.45 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * (isPetal ? 5 : 7.5),
        vy: -2 - Math.random() * 5,
        size: isPetal ? 5 + Math.random() * 6 : 1.6 + Math.random() * 2.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        g: isPetal ? 0.08 : 0.04,
        isPetal,
        color: isPetal ? ['#F8E1E7', '#e592ae', '#fbd6e2'][i % 3] : ['#fff2be', '#C5A059', '#f5d37e'][i % 3]
      };
    });
    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);
      const alpha = Math.max(0, 1 - elapsed / 2400);
      if (alpha <= 0.01) { ctx.clearRect(0, 0, w, h); return; }
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy; p.vy += p.g; p.rot += p.vrot;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (p.isPetal) ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        else ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function revealHeroOnce() {
    if (heroRevealed) return;
    heroRevealed = true;
    splitHeroChars();
    if (!window.gsap || reducedMotion) {
      document.documentElement.classList.remove('hero-awaiting-reveal');
      return;
    }
    const gsap = window.gsap;
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => document.documentElement.classList.remove('hero-awaiting-reveal')
    });
    // Use explicit fromTo so text NEVER flashes visible -> hidden -> visible
    document.documentElement.classList.remove('hero-awaiting-reveal');
    tl.fromTo('.hero-ornament', { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.6 })
      .fromTo('.hero-eyebrow', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.55 }, '-=0.38')
      .fromTo('.hero-names .char', { opacity: 0, y: 22 }, { opacity: 1, y: 0, stagger: 0.045, duration: 0.72 }, '-=0.28')
      .fromTo('.hero-crown', { opacity: 0, y: -10, scale: 0.75 }, { opacity: 1, y: 0, scale: 1, duration: 0.55 }, '-=0.58')
      .fromTo('.hero-amp', { opacity: 0, scale: 0.82 }, { opacity: 1, scale: 1, duration: 0.5 }, '-=0.45')
      .fromTo('.hero-divider', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.6 }, '-=0.42')
      .fromTo('.hero-date, .hero-subtitle', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.09, duration: 0.55 }, '-=0.36')
      .fromTo('.hero-countdown .cd-pill', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.07, duration: 0.5 }, '-=0.32')
      .fromTo('.hero-actions', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.28')
      .fromTo('.hero-couple-stage', { opacity: 0, y: 28, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: 'power3.out' }, 0.15);
  }

  function unlockInvitation() {
    if (gateFinished) return;
    gateFinished = true;
    document.documentElement.classList.remove('invitation-boot');
    document.body.classList.remove('invitation-locked');
    main?.removeAttribute('inert');
    main?.removeAttribute('aria-hidden');
    if (gate) gate.hidden = true;
    initLenisAndScroll();
    revealHeroOnce();
    initGlobalPetals();
    initHeroDust();
    initScrollAnimations();
    initAutoScroll();
  }

  function openRoyalDoors() {
    if (gateFinished) return;
    if (enterBtn) enterBtn.disabled = true;
    if (skipBtn) skipBtn.disabled = true;
    if (musicEnabled) startMusic();
    if (reducedMotion || !gate) { unlockInvitation(); return; }
    // Keep hero cleanly hidden until the exact frame we reveal it
    document.documentElement.classList.add('hero-awaiting-reveal');
    gate.classList.add('doors-opening');
    setTimeout(burstGateParticles, 260);
    setTimeout(() => {
      gate.classList.add('is-fading');
      document.documentElement.classList.remove('invitation-boot');
      // Fire the single hero entrance animation synchronously as doors clear
      requestAnimationFrame(() => revealHeroOnce());
      setTimeout(unlockInvitation, 620);
    }, 1850);
  }

  enterBtn?.addEventListener('click', openRoyalDoors);
  skipBtn?.addEventListener('click', () => { if (musicEnabled) startMusic(); unlockInvitation(); });
  if (gate && main) {
    main.setAttribute('inert', '');
    main.setAttribute('aria-hidden', 'true');
  }

  /* --------------------------------------------------------------------------
   * 4. LENIS SMOOTH SCROLL, PROGRESS BAR & ANCHORS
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
        const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }

    qsa('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = qs(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        if (autoScrollStop) autoScrollStop();
        if (lenis) lenis.scrollTo(target, { duration: 1.1 });
        else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      });
    });

    backToTop?.addEventListener('click', () => {
      if (autoScrollStop) autoScrollStop();
      if (lenis) lenis.scrollTo(0, { duration: 1.2 });
      else window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });

    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    function updateMaxScrollCache() {
      cachedMaxScroll = Math.max(1, Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) - window.innerHeight);
    }
    window.addEventListener('resize', updateMaxScrollCache, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(updateMaxScrollCache).observe(document.body);
    }

    function onScroll() {
      const top = window.scrollY || document.documentElement.scrollTop;
      if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, top / cachedMaxScroll))})`;
      if (backToTop) backToTop.hidden = top < 360;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* --------------------------------------------------------------------------
   * 5. SCROLL ANIMATIONS & OFFSCREEN PAUSE (GSAP + INTERSECTION OBSERVER)
   * -------------------------------------------------------------------------- */
  function initScrollAnimations() {
    // Pause continuous CSS animations on offscreen sections to save mobile battery/CPU
    if ('IntersectionObserver' in window && !reducedMotion) {
      const offObs = new IntersectionObserver(entries => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        }
      }, { rootMargin: '120px 0px', threshold: 0 });
      qsa('#invitation > section, #invitation > footer').forEach(sec => offObs.observe(sec));

      const scrollEl = qs('[data-royal-scroll]');
      if (scrollEl) {
        // Keep scroll rolled shut until it clearly enters the visible screen area
        scrollEl.classList.add('is-rolled');
        const obs = new IntersectionObserver(entries => {
          if (entries[0].isIntersecting) {
            obs.unobserve(scrollEl);
            scrollEl.classList.remove('is-rolled');
            scrollEl.classList.add('is-unrolling');
            setTimeout(() => scrollEl.classList.remove('is-unrolling'), 2100);
          }
        }, { rootMargin: '0px 0px -36% 0px', threshold: 0.08 });
        obs.observe(scrollEl);
      }
    }

    if (!window.gsap || !window.ScrollTrigger || reducedMotion) return;
    window.gsap.registerPlugin(window.ScrollTrigger);
    const gsap = window.gsap;

    // Hero subtle palace parallax (desktop only)
    if (!isMobile) {
      const bg = qs('#home [data-parallax]');
      if (bg) {
        gsap.to(bg, {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true }
        });
      }
    }

    // Generic soft fade-ups
    qsa('.reveal-up').forEach(el => {
      gsap.from(el, {
        opacity: 0, y: 20, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });

    // Meet the Couple slide animations
    if (qs('#coupleArches')) {
      gsap.from('#groomCard', {
        opacity: 0, x: isMobile ? -18 : -40, duration: 0.95, ease: 'power3.out',
        scrollTrigger: { trigger: '#coupleArches', start: 'top 82%', once: true }
      });
      gsap.from('#brideCard', {
        opacity: 0, x: isMobile ? 18 : 40, duration: 0.95, ease: 'power3.out',
        scrollTrigger: { trigger: '#coupleArches', start: 'top 82%', once: true }
      });
    }

    // Unified Celebration Journey timeline drawing + alternating reveals
    const tlLine = qs('#timelineProgress');
    if (tlLine && qs('#royalTimeline')) {
      gsap.to(tlLine, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: '#royalTimeline', start: 'top 76%', end: 'bottom 70%', scrub: 0.5 }
      });
    }

    qsa('.timeline-row').forEach(row => {
      const card = qs('.tl-card-slot', row);
      const art = qs('.timeline-art', row);
      const marker = qs('.timeline-marker', row);
      const cardIsLeft = card?.classList.contains('left');

      const tl = gsap.timeline({
        scrollTrigger: { trigger: row, start: 'top 84%', once: true }
      });
      if (marker) tl.from(marker, { opacity: 0, scale: 0.6, duration: 0.5, ease: 'back.out(1.6)' }, 0);
      if (card) {
        tl.from(card, {
          opacity: 0, x: isMobile ? 18 : (cardIsLeft ? -36 : 36), duration: 0.8, ease: 'power3.out'
        }, 0.08);
      }
      if (art) {
        tl.from(art, {
          opacity: 0,
          x: isMobile ? 0 : (cardIsLeft ? 40 : -40),
          y: isMobile ? 16 : 0,
          scale: 0.94,
          duration: 0.9,
          ease: 'power3.out'
        }, 0.12);
      }

      if (!isMobile) {
        const frame = qs('[data-tl-parallax]', row);
        if (frame) {
          const shift = parseFloat(frame.dataset.tlParallax) || 14;
          gsap.fromTo(frame, { y: -shift }, {
            y: shift, ease: 'none',
            scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
          });
        }
      }
    });

    // Venue slide reveals
    const vl = qs('.reveal-left');
    const vr = qs('.reveal-right');
    if (vl) {
      gsap.from(vl, {
        opacity: 0, x: isMobile ? 0 : -34, y: isMobile ? 20 : 0, duration: 0.9, ease: 'power2.out',
        scrollTrigger: { trigger: vl, start: 'top 84%', once: true }
      });
    }
    if (vr) {
      gsap.from(vr, {
        opacity: 0, x: isMobile ? 0 : 34, y: isMobile ? 20 : 0, duration: 0.9, ease: 'power2.out',
        scrollTrigger: { trigger: vr, start: 'top 84%', once: true }
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 6. SUBTLE PARTICLES (PETALS & HERO GOLDEN DUST)
   * -------------------------------------------------------------------------- */
  function initGlobalPetals() {
    const layer = qs('#petals');
    if (!layer || reducedMotion || layer.children.length > 0) return;
    const count = isMobile ? 8 : 20;
    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.append(document.createElement('i'));
      petal.style.setProperty('--left', `${(i * 37.73) % 100}%`);
      petal.style.setProperty('--size', `${9 + (i * 5 % 12)}px`);
      petal.style.setProperty('--duration', `${10 + (i * 3.1 % 6)}s`);
      petal.style.setProperty('--delay', `${-i * 0.95}s`);
      petal.style.setProperty('--drift', `${(i % 2 ? 1 : -1) * (20 + (i * 15 % 75))}px`);
      petal.style.setProperty('--spin', `${4 + (i * 1.1 % 4)}s`);
      petal.style.setProperty('--opacity', String(0.32 + (i * 11 % 22) / 100));
      layer.append(petal);
    }
  }

  function initHeroDust() {
    const canvas = qs('#heroDustCanvas');
    const hero = qs('#home');
    if (!canvas || !hero || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, active = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const specks = Array.from({ length: isMobile ? 12 : 26 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 0.9 + Math.random() * 1.7,
      vy: -0.15 - Math.random() * 0.28,
      vx: (Math.random() - 0.5) * 0.18,
      a: 0.24 + Math.random() * 0.42
    }));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(e => { active = e[0].isIntersecting; }).observe(hero);
    }
    let raf = 0;
    function loop() {
      if (active && !document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (const s of specks) {
          s.x += s.vx; s.y += s.vy;
          if (s.y < -10) { s.y = h + 10; s.x = Math.random() * w; }
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(197, 160, 89, ${s.a})`; ctx.fill();
        }
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
  }

  /* --------------------------------------------------------------------------
   * 7. LIVE HERO COUNTDOWN (NEVER NEGATIVE, FLIP TRANSITION)
   * -------------------------------------------------------------------------- */
  function initCountdown() {
    const targetMs = Date.parse(CONFIG.weddingDateISO || '2027-01-28T19:00:00+05:30');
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
              [{ transform: 'translateY(-4px)', opacity: 0.5 }, { transform: 'translateY(0)', opacity: 1 }],
              { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
          }
        }
      }
      if (diffSec === 0 && celebEl) celebEl.hidden = false;
    }
    tick();
    setInterval(tick, 1000);
  }

  /* --------------------------------------------------------------------------
   * 8. ACTIONS (Copy Address, .ICS Download, Share, Copy Link)
   * -------------------------------------------------------------------------- */
  function initActions() {
    qs('#copyAddressBtn')?.addEventListener('click', () => {
      const addr = CONFIG.venue?.fullAddress || 'Bajwa Farm House, Shahpur Tigri, Buddhi Vihar, Sector 12, Moradabad, Uttar Pradesh 244103';
      navigator.clipboard?.writeText(addr)
        .then(() => showToast('Venue address copied!'))
        .catch(() => showToast('Please copy the address manually.'));
    });

    qs('#downloadIcsBtn')?.addEventListener('click', () => {
      const c = CONFIG.calendarEvent || {};
      const ics = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sonali Weds Suraj//EN', 'BEGIN:VEVENT',
        `DTSTART:${c.startUTC || '20270128T133000Z'}`,
        `DTEND:${c.endUTC || '20270128T203000Z'}`,
        `SUMMARY:${c.title || 'Sonali Weds Suraj Wedding'}`,
        `LOCATION:${c.location || 'Bajwa Farm House, Moradabad'}`,
        `DESCRIPTION:${(c.description || '').replace(/\n/g, '\\n')}`,
        'END:VEVENT', 'END:VCALENDAR'
      ].join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'Sonali-Weds-Suraj-Wedding.ics';
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      showToast('Calendar invite downloaded (.ics)');
    });

    function shareInvite() {
      const data = {
        title: CONFIG.share?.title || 'Sonali Weds Suraj – Royal Wedding Invitation',
        text: CONFIG.share?.text || 'Join us in celebrating the wedding of Sonali & Suraj on 28 January 2027.',
        url: window.location.href
      };
      if (navigator.share) navigator.share(data).catch(() => {});
      else {
        navigator.clipboard?.writeText(window.location.href)
          .then(() => showToast('Invitation link copied!'))
          .catch(() => showToast('Copy the URL from the address bar.'));
      }
    }
    qs('#shareInviteBtn')?.addEventListener('click', shareInvite);
    qs('#floatShareBtn')?.addEventListener('click', shareInvite);
    qs('#copyLinkBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(window.location.href)
        .then(() => showToast('Invitation link copied!'))
        .catch(() => showToast('Copy the URL from the address bar.'));
    });
  }

  /* --------------------------------------------------------------------------
   * 9. 50-SECOND SMOOTH AUTO SCROLL
   * -------------------------------------------------------------------------- */
  function initAutoScroll() {
    const toggleBtn = qs('#autoScrollToggle');
    const glyph = qs('#autoScrollGlyph');
    const controls = qs('#floatingControls');
    if (!toggleBtn || !glyph) return;

    const TOTAL_MS = Number(CONFIG.autoScrollDurationMs) || 50000;
    const START_DELAY_MS = 1000;
    let running = false, rafId = 0, delayTimer = 0, startTime = 0, startY = 0, runDuration = TOTAL_MS, hiddenAt = 0;
    let maxScroll = 0;
    let imagesWarmed = false;

    const getScrollY = () => window.scrollY || document.documentElement.scrollTop || 0;
    function refreshMaxScroll() {
      maxScroll = Math.max(0, Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) - window.innerHeight);
    }
    // Keep cached maxScroll fresh without forcing layout reflow inside requestAnimationFrame!
    window.addEventListener('resize', () => { if (running) refreshMaxScroll(); }, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        if (running) refreshMaxScroll();
      }).observe(document.body);
    }

    // Eagerly decode all below-the-fold images before scrolling reaches them (zero mid-scroll brake/freeze!)
    function warmAllImages() {
      if (imagesWarmed) return;
      imagesWarmed = true;
      qsa('#invitation img').forEach(img => {
        if (img.loading === 'lazy') img.loading = 'eager';
        if (typeof img.decode === 'function' && img.complete) {
          img.decode().catch(() => {});
        }
      });
    }

    const isAtBottom = () => {
      refreshMaxScroll();
      return maxScroll > 0 && getScrollY() >= maxScroll - 4;
    };

    function setScroll(y) {
      window.scrollTo({ top: y, behavior: 'instant' });
    }

    // Exact C¹-continuous trapezoidal velocity profile:
    // gentle 4% ease-in -> perfectly steady linear cruise -> gentle 4% ease-out (zero speed kink/brake!)
    function easeProgress(t) {
      const r = 0.04;
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      const v = 1 / (1 - r);
      if (t < r) return (v / (2 * r)) * t * t;
      if (t > 1 - r) {
        const d = 1 - t;
        return 1 - (v / (2 * r)) * d * d;
      }
      return v * (t - r * 0.5);
    }

    function paint() {
      toggleBtn.classList.toggle('is-active', running);
      toggleBtn.setAttribute('aria-pressed', String(running));
      if (running) {
        glyph.textContent = '';
        toggleBtn.title = 'Pause Auto Scroll';
      } else if (isAtBottom()) {
        glyph.textContent = '↻';
        toggleBtn.title = 'Replay Auto Scroll (50s)';
      } else {
        glyph.textContent = '↓';
        toggleBtn.title = 'Start Auto Scroll (50s)';
      }
    }

    function stop() {
      if (delayTimer) { clearTimeout(delayTimer); delayTimer = 0; }
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      hiddenAt = 0;
      if (running) {
        running = false;
        document.documentElement.classList.remove('is-auto-scrolling');
        if (lenis && typeof lenis.start === 'function') {
          lenis.start();
          lenis.scrollTo(getScrollY(), { immediate: true });
        }
        if (window.ScrollTrigger?.update) window.ScrollTrigger.update();
      }
      paint();
    }
    autoScrollStop = stop;

    function step(now) {
      if (!running) return;
      if (maxScroll <= 0) { stop(); return; }
      const t = Math.min(1, Math.max(0, now - startTime) / runDuration);
      setScroll(startY + (maxScroll - startY) * easeProgress(t));
      if (t >= 1) { setScroll(maxScroll); stop(); return; }
      rafId = requestAnimationFrame(step);
    }

    function start(fromTop) {
      stop();
      warmAllImages();
      refreshMaxScroll();
      if (maxScroll <= 0) return;
      if (lenis && typeof lenis.stop === 'function') lenis.stop();
      document.documentElement.classList.add('is-auto-scrolling');
      if (fromTop || getScrollY() >= maxScroll - 4) {
        setScroll(0);
        startY = 0;
        runDuration = TOTAL_MS;
      } else {
        startY = getScrollY();
        runDuration = Math.max(1000, Math.round(TOTAL_MS * Math.max(0.05, (maxScroll - startY) / maxScroll)));
      }
      startTime = performance.now();
      running = true;
      paint();
      rafId = requestAnimationFrame(step);
    }

    const isControl = t => Boolean(t && controls && controls.contains(t));
    const onInterrupt = e => { if ((running || delayTimer) && !isControl(e?.target)) stop(); };

    toggleBtn.addEventListener('click', () => { if (running) stop(); else start(isAtBottom()); });
    window.addEventListener('wheel', onInterrupt, { passive: true });
    window.addEventListener('touchstart', onInterrupt, { passive: true });
    window.addEventListener('pointerdown', e => {
      if ((running || delayTimer) && e.clientX >= document.documentElement.clientWidth) stop();
    }, { passive: true });
    document.addEventListener('keydown', e => {
      if ((running || delayTimer) && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key) && !isControl(e.target)) stop();
    });
    document.addEventListener('click', e => {
      if ((running || delayTimer) && !isControl(e.target) && e.target?.closest?.('a[href], button')) stop();
    });
    document.addEventListener('visibilitychange', () => {
      if (!running) return;
      if (document.visibilityState === 'hidden') hiddenAt = performance.now();
      else if (hiddenAt) { startTime += performance.now() - hiddenAt; hiddenAt = 0; }
    });
    window.addEventListener('scroll', () => { if (!running) paint(); }, { passive: true });

    paint();
    if (!reducedMotion) {
      delayTimer = setTimeout(() => { delayTimer = 0; start(true); }, START_DELAY_MS);
    }
  }

  /* INIT */
  splitHeroChars();
  hydrateConfig();
  initCountdown();
  initActions();
})();
