/* ==========================================================================
   Gangashree & Sathish — Scroll-Driven Storytelling Engine
   Works smoothly across Mobile & Desktop + Respects Reduced Motion
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const rootStyle = document.documentElement.style;
  const scrollProgressEl = document.getElementById('scrollProgress');
  const openingSection = document.getElementById('opening');
  const coupleSection = document.getElementById('couple');
  const muhurthamSection = document.getElementById('muhurtham');
  const drawPaths = Array.from(document.querySelectorAll('[data-draw-path]'));
  const railDots = Array.from(document.querySelectorAll('.rail-dot'));
  const sections = Array.from(document.querySelectorAll('section[data-scroll-scene]'));

  // Initialize SVG stroke-dash lengths for scroll-drawn arch paths
  const pathLengths = drawPaths.map((path) => {
    const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 1200;
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = prefersReduced ? '0' : `${len}`;
    return len;
  });

  // =========================================================================
  // 1. IntersectionObserver for Staggered Element Reveals & Chapter Rail
  // =========================================================================
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -8px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  if ('IntersectionObserver' in window && railDots.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            railDots.forEach((dot) => {
              dot.classList.toggle('is-active', dot.dataset.section === id);
            });
          }
        });
      },
      { threshold: 0.35 }
    );
    sections.forEach((sec) => navObs.observe(sec));
  }

  // =========================================================================
  // 2. Smooth Scroll-Scrubbed Animation Loop
  // =========================================================================
  let currentY = window.scrollY || 0;
  let targetY = currentY;
  let rafId = null;

  function computeScrollTargets() {
    targetY = window.scrollY || window.pageYOffset || 0;
    if (!rafId && !prefersReduced) {
      rafId = requestAnimationFrame(tickScroll);
    }
  }

  function applyScrollTransforms(scrollY) {
    const vh = window.innerHeight || 800;
    const docMax = Math.max(1, document.documentElement.scrollHeight - vh);
    const globalProgress = clamp01(scrollY / docMax);

    if (scrollProgressEl) {
      scrollProgressEl.style.transform = `scaleX(${globalProgress.toFixed(4)})`;
    }

    if (prefersReduced) return;

    // --- Chapter 1: Pinned Sacred Opening & Gopuram Rise ---
    if (openingSection) {
      const rect = openingSection.getBoundingClientRect();
      const totalScrollable = Math.max(1, openingSection.offsetHeight - vh);
      const p = clamp01(-rect.top / totalScrollable);
      const eased = easeOutCubic(p);

      rootStyle.setProperty('--gopuram-y', `${lerp(46, 0, eased).toFixed(1)}px`);
      rootStyle.setProperty('--gopuram-scale', `${lerp(0.94, 1.06, eased).toFixed(4)}`);
      rootStyle.setProperty('--gopuram-opacity', `${lerp(0.45, 0.92, eased).toFixed(3)}`);

      rootStyle.setProperty('--halo-scale', `${lerp(0.88, 1.24, eased).toFixed(4)}`);
      rootStyle.setProperty('--thoranam-y', `${(-p * 26).toFixed(1)}px`);

      rootStyle.setProperty('--hero-y', `${lerp(0, -18, eased).toFixed(1)}px`);
      rootStyle.setProperty('--hero-scale', `${lerp(0.95, 1.04, eased).toFixed(4)}`);
      rootStyle.setProperty('--hero-opacity', `${clamp01(1 - Math.max(0, (p - 0.84) / 0.16)).toFixed(3)}`);

      rootStyle.setProperty('--cue-opacity', `${clamp01(1 - p * 3.5).toFixed(3)}`);
      rootStyle.setProperty('--cue-y', `${(p * 24).toFixed(1)}px`);
    }

    // --- Chapter 2: Couple Kolam Rotation & Arch SVG Drawing ---
    if (coupleSection) {
      const rect = coupleSection.getBoundingClientRect();
      const enterProgress = clamp01((vh - rect.top) / (vh + rect.height));
      rootStyle.setProperty('--kolam-rot', `${(enterProgress * 55).toFixed(2)}deg`);

      const drawProg = clamp01((vh * 0.88 - rect.top) / (vh * 0.72));
      drawPaths.forEach((path, i) => {
        const len = pathLengths[i];
        path.style.strokeDashoffset = `${(len * (1 - easeOutCubic(drawProg))).toFixed(1)}`;
      });
    }

    // --- Chapter 3: Muhurtham Date Monument Parallax ---
    if (muhurthamSection) {
      const rect = muhurthamSection.getBoundingClientRect();
      const prog = clamp01((vh - rect.top) / (vh + rect.height));
      const centered = 1 - Math.abs(prog - 0.5) * 2;
      rootStyle.setProperty('--date-scale', `${lerp(0.92, 1.06, clamp01(centered)).toFixed(4)}`);
      rootStyle.setProperty('--par-left-y', `${lerp(36, -42, prog).toFixed(1)}px`);
      rootStyle.setProperty('--par-right-y', `${lerp(-36, 42, prog).toFixed(1)}px`);
    }
  }

  function tickScroll() {
    currentY = lerp(currentY, targetY, 0.16);
    if (Math.abs(targetY - currentY) < 0.35) {
      currentY = targetY;
    }

    applyScrollTransforms(currentY);

    if (currentY !== targetY) {
      rafId = requestAnimationFrame(tickScroll);
    } else {
      rafId = null;
    }
  }

  window.addEventListener('scroll', computeScrollTargets, { passive: true });
  window.addEventListener('resize', () => applyScrollTransforms(window.scrollY || 0), { passive: true });
  applyScrollTransforms(window.scrollY || 0);

  // =========================================================================
  // 3. Live Muhurtham Countdown (Feb 12, 2027 · 8:30 AM IST)
  // =========================================================================
  const weddingTarget = new Date('2027-02-12T08:30:00+05:30').getTime();
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, weddingTarget - now);

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    if (cdDays) cdDays.textContent = String(days).padStart(2, '0');
    if (cdHours) cdHours.textContent = String(hours).padStart(2, '0');
    if (cdMins) cdMins.textContent = String(mins).padStart(2, '0');
    if (cdSecs) cdSecs.textContent = String(secs).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // =========================================================================
  // 4. Falling Jasmine & Marigold Petals Canvas + Blessing Shower
  // =========================================================================
  const canvas = document.getElementById('petalCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const petals = [];
  const PETAL_COLORS = [
    'rgba(255, 249, 232, 0.85)', // Mallipoo Jasmine
    'rgba(247, 210, 92, 0.82)',  // Marigold Gold
    'rgba(232, 128, 48, 0.72)',  // Saffron Marigold
    'rgba(235, 118, 149, 0.78)'  // Rose Petal
  ];

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnPetal(burst = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return {
      x: Math.random() * w,
      y: burst ? -10 - Math.random() * 80 : Math.random() * h,
      size: 4.5 + Math.random() * 5.5,
      speedY: burst ? 1.8 + Math.random() * 2.4 : 0.65 + Math.random() * 0.9,
      speedX: (Math.random() - 0.5) * (burst ? 2.2 : 0.7),
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.05,
      wobble: Math.random() * Math.PI * 2,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      burst
    };
  }

  if (canvas && ctx && !prefersReduced) {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    const baseCount = window.innerWidth < 640 ? 16 : 26;
    for (let i = 0; i < baseCount; i++) {
      petals.push(spawnPetal(false));
    }

    function animatePetals() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.wobble += 0.03;
        p.x += p.speedX + Math.sin(p.wobble) * 0.45;
        p.y += p.speedY;
        p.rot += p.rotSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.y > h + 24) {
          if (p.burst && petals.length > baseCount) {
            petals.splice(i, 1);
          } else {
            p.y = -18;
            p.x = Math.random() * w;
          }
        }
      }
      requestAnimationFrame(animatePetals);
    }

    requestAnimationFrame(animatePetals);
  }

  // =========================================================================
  // 5. Interactive Actions: Music, .ICS Download, Copy, Share, Petal Shower
  // =========================================================================
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2600);
  }

  // Music auto-play at low default volume + toggle
  const musicBtn = document.getElementById('musicToggle');
  const musicText = musicBtn ? musicBtn.querySelector('.music-btn__text') : null;
  const bgMusic = document.getElementById('bgMusic');
  if (musicBtn && bgMusic) {
    bgMusic.volume = 0.22;
    let userPaused = false;

    const setMusicUi = (playing) => {
      musicBtn.classList.toggle('is-playing', playing);
      musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      if (musicText) musicText.textContent = playing ? 'Playing' : 'Music';
    };

    const gestureEvents = ['pointerdown', 'touchstart', 'keydown', 'wheel'];
    const cleanupUnlock = () => {
      gestureEvents.forEach((ev) => window.removeEventListener(ev, unlockOnGesture));
    };

    const startPlayback = async (fromToggle = false) => {
      try {
        bgMusic.volume = 0.22;
        await bgMusic.play();
        setMusicUi(true);
        cleanupUnlock();
        if (fromToggle) showToast('Wedding music playing');
        return true;
      } catch {
        if (fromToggle) showToast('Tap again to enable audio');
        return false;
      }
    };

    function unlockOnGesture(e) {
      if (userPaused) {
        cleanupUnlock();
        return;
      }
      if (e.target && musicBtn.contains(e.target)) return;
      startPlayback(false);
    }

    // Attempt immediate autoplay on load; if browser policy blocks unmuted autoplay,
    // start smoothly on the user's first interaction anywhere on the page.
    startPlayback(false).then((started) => {
      if (!started) {
        gestureEvents.forEach((ev) => window.addEventListener(ev, unlockOnGesture, { passive: true }));
      }
    });

    musicBtn.addEventListener('click', async () => {
      if (bgMusic.paused) {
        userPaused = false;
        await startPlayback(true);
      } else {
        userPaused = true;
        bgMusic.pause();
        setMusicUi(false);
        cleanupUnlock();
        showToast('Music paused');
      }
    });
  }

  // Copy Venue Address
  const copyBtn = document.getElementById('copyAddressBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text =
        'Subam Mahal AC, No. 5, Periyar Nagar Road, Kulithalai, Karur — Feb 12, 2027 at 8:30 AM (https://share.google/bw0OuWI27ttednIVV)';
      try {
        await navigator.clipboard.writeText(text);
        showToast('Venue address copied!');
      } catch {
        showToast('Subam Mahal AC, Kulithalai, Karur');
      }
    });
  }

  // Shower Blessings Petals Burst
  const showerBtn = document.getElementById('showerBtn');
  const blessingCountEl = document.getElementById('blessingCount');
  const supabaseUrl = 'https://cygsbpazntbickizqfyg.supabase.co';
  const supabasePublishableKey = 'sb_publishable_f4D6o1hMO9TBq8QScLPcOw_9gUkiKSx';
  let blessingCount = null;

  function setBlessingCount(count) {
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new Error('Supabase returned an invalid blessing count');
    }

    blessingCount = Math.max(blessingCount || 0, count);
    if (blessingCountEl) {
      blessingCountEl.textContent = `Blessings showered: ${blessingCount}`;
    }
  }

  async function loadBlessingCount() {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/blessing_counter?id=eq.1&select=count`,
      {
        headers: {
          apikey: supabasePublishableKey,
          Authorization: `Bearer ${supabasePublishableKey}`
        }
      }
    );
    if (!response.ok) {
      throw new Error(`Supabase count request failed (${response.status})`);
    }

    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length !== 1) {
      throw new Error('Supabase blessing counter row was not found');
    }
    setBlessingCount(rows[0].count);
  }

  async function recordBlessing() {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/increment_blessing_count`, {
      method: 'POST',
      headers: {
        apikey: supabasePublishableKey,
        Authorization: `Bearer ${supabasePublishableKey}`,
        'Content-Type': 'application/json'
      },
      body: '{}'
    });
    if (!response.ok) {
      throw new Error(`Supabase increment request failed (${response.status})`);
    }

    setBlessingCount(await response.json());
  }

  if (blessingCountEl) {
    loadBlessingCount().catch((error) => {
      console.error('Unable to load the shared blessing count.', error);
      blessingCountEl.textContent = 'Blessing count unavailable';
    });
  }

  if (showerBtn) {
    showerBtn.addEventListener('click', async () => {
      showerBtn.disabled = true;
      showerBtn.setAttribute('aria-busy', 'true');
      if (!prefersReduced) {
        for (let i = 0; i < 42; i++) {
          petals.push(spawnPetal(true));
        }
      }

      try {
        await recordBlessing();
        showToast('Thank you for your warm blessings! ❀');
      } catch (error) {
        console.error('Unable to record the blessing.', error);
        showToast('Could not record your blessing. Please try again.');
      } finally {
        showerBtn.disabled = false;
        showerBtn.removeAttribute('aria-busy');
      }
    });
  }

  // Share Invitation
  const shareBtn = document.getElementById('shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: 'Gangashree & Sathish — Wedding Invitation',
        text: 'You are warmly invited to the wedding of Gangashree & Sathish on Friday, February 12th, 2027 at 8:30 AM at Subam Mahal AC, No. 5, Periyar Nagar Road, Kulithalai, Karur.',
        url: window.location.href
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch {
          // Fallback to clipboard if cancelled or unsupported
        }
      }
      try {
        await navigator.clipboard.writeText(`${shareData.text}\nMaps: https://share.google/bw0OuWI27ttednIVV`);
        showToast('Invitation details copied to share!');
      } catch {
        showToast('Share link ready!');
      }
    });
  }
})();
