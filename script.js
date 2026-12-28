/* ============================================================
   AKASH RAWAT — INTERACTIVE ANIMATED PORTFOLIO SCRIPT
   Smooth parallax background, ambient ember canvas, scroll spy,
   staggered reveals, email copy, and interactive contact form.
   ============================================================ */

(() => {
  'use strict';

  /* ---------- 1. Fast Smooth Preloader ---------- */
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderPercent = document.getElementById('loader-percent');
  const bgImage = document.getElementById('bg-image');

  let progress = 0;
  let imageReady = false;
  let loaderHidden = false;

  const hideLoader = () => {
    if (loaderHidden || !loader) return;
    loaderHidden = true;
    loaderBar.style.width = '100%';
    loaderPercent.textContent = '100';
    setTimeout(() => {
      loader.classList.add('is-hidden');
    }, 220);
  };

  if (bgImage) {
    if (bgImage.complete && bgImage.naturalWidth > 0) {
      imageReady = true;
    } else {
      bgImage.addEventListener('load', () => { imageReady = true; }, { once: true });
      bgImage.addEventListener('error', () => { imageReady = true; }, { once: true });
    }
  } else {
    imageReady = true;
  }

  const tickLoader = setInterval(() => {
    const step = imageReady ? 22 : 9;
    progress = Math.min(progress + step, imageReady ? 100 : 88);
    if (loaderBar) loaderBar.style.width = `${progress}%`;
    if (loaderPercent) loaderPercent.textContent = String(progress);
    if (progress >= 100) {
      clearInterval(tickLoader);
      hideLoader();
    }
  }, 45);

  // Failsafe so loader never blocks
  setTimeout(() => {
    clearInterval(tickLoader);
    hideLoader();
  }, 2200);

  /* ---------- 2. Header Scroll State, Parallax BG & Scroll % ---------- */
  const header = document.getElementById('site-header');
  const scrollPctEl = document.getElementById('scroll-pct');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  let currentY = window.scrollY || 0;
  let targetY = currentY;
  const LERP = 0.085;

  const updateScrollTargets = () => {
    targetY = window.scrollY || document.documentElement.scrollTop || 0;
  };

  window.addEventListener('scroll', updateScrollTargets, { passive: true });
  window.addEventListener('resize', updateScrollTargets, { passive: true });

  const updateActiveNav = (scrollTop) => {
    const checkPos = scrollTop + 220;
    let activeId = sections[0]?.id || 'hero';

    for (const sec of sections) {
      if (checkPos >= sec.offsetTop) {
        activeId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('active', href === `#${activeId}`);
    });
  };

  const animateScrollEffects = () => {
    currentY += (targetY - currentY) * LERP;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, currentY / maxScroll));

    if (header) {
      header.classList.toggle('scrolled', targetY > 40);
    }

    if (bgImage) {
      const scale = 1.02 + ratio * 0.12;
      const translateY = -ratio * 38;
      bgImage.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      bgImage.style.opacity = String((0.92 - ratio * 0.34).toFixed(3));
    }

    if (scrollPctEl) {
      const pct = Math.round(ratio * 100);
      scrollPctEl.textContent = String(pct).padStart(3, '0');
    }

    updateActiveNav(targetY);
    requestAnimationFrame(animateScrollEffects);
  };

  requestAnimationFrame(animateScrollEffects);

  /* ---------- 3. Subtle Ambient Ember & Grid Canvas ---------- */
  const canvas = document.getElementById('ambient-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let particles = [];

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedParticles = () => {
      const count = Math.min(36, Math.max(18, Math.floor(w / 44)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(Math.random() * 0.32 + 0.08),
        alpha: Math.random() * 0.42 + 0.12,
        hue: Math.random() > 0.2 ? '249, 115, 22' : '245, 158, 11',
      }));
    };

    resizeCanvas();
    seedParticles();
    window.addEventListener('resize', () => {
      resizeCanvas();
      seedParticles();
    });

    const renderParticles = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
        ctx.fill();
      }

      if (!prefersReduced) {
        requestAnimationFrame(renderParticles);
      }
    };

    renderParticles();
  }

  /* ---------- 4. Intersection Observer Scroll Reveals ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 5. Mobile Navigation Drawer ---------- */
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const closeDrawer = () => {
    if (!mobileBtn || !mobileDrawer) return;
    mobileBtn.classList.remove('is-open');
    mobileDrawer.classList.remove('is-open');
    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileDrawer.setAttribute('aria-hidden', 'true');
  };

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      mobileBtn.classList.toggle('is-open', open);
      mobileBtn.setAttribute('aria-expanded', String(open));
      mobileDrawer.setAttribute('aria-hidden', String(!open));
    });

    mobileLinks.forEach((link) => link.addEventListener('click', closeDrawer));
  }

  /* ---------- 6. One-Click Email Copy ---------- */
  const copyBtn = document.getElementById('copy-email-btn');
  const emailText = document.getElementById('email-text');

  if (copyBtn && emailText) {
    copyBtn.addEventListener('click', async () => {
      const email = emailText.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }

      const original = copyBtn.textContent;
      copyBtn.textContent = 'Copied ✓';
      setTimeout(() => {
        copyBtn.textContent = original;
      }, 2000);
    });
  }

  /* ---------- 7. Interactive Contact Form ---------- */
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('submit-btn');

  if (form && feedback && submitBtn) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      feedback.className = 'form-feedback';
      feedback.textContent = '';

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const topic = form.topic.value;
      const message = form.message.value.trim();

      if (!name || !email || !topic || !message) {
        feedback.classList.add('error');
        feedback.textContent = 'Please fill out all fields before sending your message.';
        return;
      }

      submitBtn.disabled = true;
      const spanText = submitBtn.querySelector('span');
      const prevLabel = spanText ? spanText.textContent : 'Send Message';
      if (spanText) spanText.textContent = 'Sending...';

      setTimeout(() => {
        submitBtn.disabled = false;
        if (spanText) spanText.textContent = prevLabel;
        feedback.classList.add('success');
        feedback.textContent = `Thanks, ${name}! Your message regarding "${topic}" has been prepared. You can also reach Akash directly at akashrawatr697@gmail.com or WhatsApp +91 9651894084.`;
        form.reset();
      }, 650);
    });
  }
})();
