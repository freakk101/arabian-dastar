import './style.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';

gsap.registerPlugin(ScrollTrigger);

/* ==================================================
   STEP 1: MOTION ENGINE — Lenis + GSAP
   ================================================== */
const lenis = new Lenis({
  lerp: 0.075,
  smoothWheel: true,
  autoRaf: false,
  infinite: false
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

/* ==================================================
   PRELOADER — GSAP Timeline
   ================================================== */
function initPreloader() {
  const loader = document.getElementById('loader');
  const brand = document.querySelector('.loader-brand');
  const tagline = document.querySelector('.loader-tagline');
  const counter = document.querySelector('.loader-counter');
  const bar = document.querySelector('.loader-bar');
  const progress = document.querySelector('.loader-progress');
  const nav = document.querySelector('.global-nav');
  const scrollIndicator = document.querySelector('.scroll-indicator');

  if (!loader) return;

  // Freeze scroll during preloader
  lenis.stop();

  const tl = gsap.timeline({
    onComplete: () => {
      // Exit: fade out loader, reveal nav
      gsap.to(loader, {
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power2.inOut',
        onComplete: () => {
          loader.style.display = 'none';
          lenis.start();
        }
      });
      gsap.to(nav, { autoAlpha: 1, duration: 0.6, delay: 0.3, ease: 'power2.out' });
      gsap.to(scrollIndicator, { autoAlpha: 1, duration: 0.8, delay: 0.6, ease: 'power2.out' });
    }
  });

  // Brand text reveal
  tl.to(brand, {
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: 'power3.out'
  });

  // Tagline reveal
  tl.to(tagline, {
    opacity: 1,
    y: 0,
    duration: 0.6,
    ease: 'power2.out'
  }, '-=0.3');

  // Counter + bar reveal
  tl.to([counter, bar], {
    opacity: 1,
    duration: 0.4,
    ease: 'power2.out'
  }, '-=0.2');

  // Animate counter 0 → 100 and progress bar fill
  const counterObj = { val: 0 };
  tl.to(counterObj, {
    val: 100,
    duration: 2,
    ease: 'power1.inOut',
    onUpdate: () => {
      const v = Math.round(counterObj.val);
      counter.textContent = v;
      progress.style.width = v + '%';
    }
  });
}

/* ==================================================
   STEP 2: PROGRESS BAR — ScrollTrigger driven
   ================================================== */
function initProgressBar() {
  const fillBar = document.querySelector('.progress-bar-fill');
  if (!fillBar) return;

  gsap.to(fillBar, {
    height: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true
    }
  });
}

/* ==================================================
   STEP 2: HERO VIDEO SCRUB ENGINE
   Berry Crunch CLAUDE.md compliant
   ================================================== */
function initHeroScrub() {
  const track = document.querySelector('.hero-scroll-track');
  const video = document.getElementById('source-video');
  if (!track || !video) return;

  let ticking = false, duration = 0, initialized = false;
  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

  function update() {
    if (!initialized || !duration || !Number.isFinite(duration)) return;
    const total = track.offsetHeight - window.innerHeight;
    const rect = track.getBoundingClientRect();
    const passed = clamp(-rect.top, 0, total);
    const progress = total > 0 ? passed / total : 0;

    if (video.readyState >= 2) {
      video.currentTime = clamp(progress * duration, 0, duration);
    }

    updateOverlays(progress);
    updateScrollIndicator(progress);
  }

  function requestTick() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }

  function initScrub() {
    duration = video.duration;
    if (!duration || !Number.isFinite(duration)) return;
    video.pause();
    video.currentTime = 0;
    initialized = true;

    // DUAL SCROLL LISTENERS (Required Rule — Berry Crunch CLAUDE.md)
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick);
    lenis.on('scroll', requestTick);
    requestTick();
  }

  if (video.readyState >= 2) {
    initScrub();
  } else {
    video.addEventListener('loadedmetadata', initScrub, { once: true });
    video.addEventListener('loadeddata', initScrub, { once: true });
    video.load();
  }
}

/* ==================================================
   STEP 2: HERO OVERLAY TRANSITIONS
   ================================================== */
function updateOverlays(progress) {
  const overlays = [
    { id: 'overlay-1', start: 0.08, end: 0.20 },
    { id: 'overlay-2', start: 0.28, end: 0.42 },
    { id: 'overlay-3', start: 0.50, end: 0.65 },
    { id: 'overlay-4', start: 0.76, end: 0.92 }
  ];

  overlays.forEach(item => {
    const el = document.getElementById(item.id);
    if (el) {
      if (progress >= item.start && progress <= item.end) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    }
  });
}

/* ==================================================
   STEP 2: SCROLL INDICATOR FADE
   ================================================== */
function updateScrollIndicator(progress) {
  const indicator = document.querySelector('.scroll-indicator');
  if (!indicator) return;
  // Fade out scroll indicator after user starts scrolling
  if (progress > 0.05) {
    indicator.style.opacity = '0';
    indicator.style.transition = 'opacity 0.5s ease';
  }
}

/* ==================================================
   STEP 3: ANATOMY SECTION — Intro + Panels
   ================================================== */
function initAnatomySection() {
  // Intro animations
  const introTag = document.querySelector('.anatomy-intro-tag');
  const introRule = document.querySelector('.anatomy-intro-rule');

  if (introTag) {
    gsap.from(introTag, {
      opacity: 0,
      y: 20,
      scrollTrigger: {
        trigger: '.anatomy-intro',
        start: 'top 85%',
        end: 'top 65%',
        scrub: 1
      }
    });
  }

  // Split anatomy intro heading
  const introHeading = document.querySelector('.anatomy-intro-heading');
  if (introHeading) {
    const introSplit = new SplitType(introHeading, { types: 'words' });
    gsap.from(introSplit.words, {
      y: '110%',
      opacity: 0,
      filter: 'blur(6px)',
      stagger: 0.06,
      scrollTrigger: {
        trigger: '.anatomy-intro',
        start: 'top 80%',
        end: 'top 50%',
        scrub: 1
      }
    });
  }

  if (introRule) {
    gsap.from(introRule, {
      opacity: 0,
      scaleX: 0,
      scrollTrigger: {
        trigger: '.anatomy-intro',
        start: 'top 75%',
        end: 'top 55%',
        scrub: 1
      }
    });
  }

  // Panel animations
  const panels = document.querySelectorAll('.anatomy-panel');
  const anatomyVideos = document.querySelectorAll('.anatomy-video');

  // Split panel headings
  new SplitType('.panel-heading', { types: 'words' });

  panels.forEach((panel, index) => {
    // 1. Video Switching (Toggle)
    ScrollTrigger.create({
      trigger: panel,
      start: 'top 75%',
      end: 'bottom 25%',
      onToggle: self => {
        if (self.isActive) activatePanel(panel, index, panels, anatomyVideos);
      }
    });

    // 2. Scrubbed Content Animation
    const number = panel.querySelector('.panel-number');
    const words = panel.querySelectorAll('.word');
    const rule = panel.querySelector('.panel-rule');
    const paragraph = panel.querySelector('.panel-paragraph');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: panel,
        start: 'top 85%',
        end: 'top 40%',
        scrub: 1
      }
    });

    if (number) tl.fromTo(number, { y: 15, opacity: 0 }, { y: 0, opacity: 1, immediateRender: true });
    tl.fromTo(words, { y: '110%', opacity: 0, filter: 'blur(6px)' }, { y: '0%', opacity: 1, filter: 'blur(0px)', stagger: 0.04, immediateRender: true }, '<');
    if (rule) tl.fromTo(rule, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, immediateRender: true }, '<0.1');
    if (paragraph) tl.fromTo(paragraph, { y: 15, opacity: 0 }, { y: 0, opacity: 1, immediateRender: true }, '<0.1');
  });
}

function activatePanel(panel, index, panels, anatomyVideos) {
  if (panel.classList.contains('is-visible')) return;
  
  // Remove active from all panels
  panels.forEach(p => p.classList.remove('is-visible'));
  panel.classList.add('is-visible');

  // Swap video
  anatomyVideos.forEach((v, i) => {
    if (i === index) {
      v.classList.add('active');
      v.play().catch(() => {});
    } else {
      v.classList.remove('active');
    }
  });
}

/* ==================================================
   STEP 4: STACKING SENSORY CARDS
   ================================================== */
function initStackingCards() {
  const cards = gsap.utils.toArray('.stack-card');

  // Entrance animation for each card
  cards.forEach((card) => {
    gsap.from(card, {
      opacity: 0,
      y: 60,
      scale: 0.96,
      scrollTrigger: {
        trigger: card,
        start: 'top 95%',
        end: 'top 75%',
        scrub: 1
      },
      onComplete: () => {
        card.classList.add('is-visible');
      },
      onReverseComplete: () => {
        card.classList.remove('is-visible');
      }
    });
  });

  // Cards intro tag
  const cardsIntroTag = document.querySelector('.cards-intro-tag');
  if (cardsIntroTag) {
    gsap.from(cardsIntroTag, {
      opacity: 0, y: 20,
      scrollTrigger: {
        trigger: '.cards-intro',
        start: 'top 90%',
        end: 'top 70%',
        scrub: 1
      }
    });
  }

  // Cards intro heading split
  const cardsHeading = document.querySelector('.cards-intro-heading');
  if (cardsHeading) {
    const cardsSplit = new SplitType(cardsHeading, { types: 'words' });
    gsap.from(cardsSplit.words, {
      y: '110%', opacity: 0, filter: 'blur(6px)',
      stagger: 0.06,
      scrollTrigger: {
        trigger: '.cards-intro',
        start: 'top 85%',
        end: 'top 55%',
        scrub: 1
      }
    });
  }

  // Stacking parallax: scale down + blur + dim previous cards
  cards.forEach((card, index) => {
    if (index < cards.length - 1) {
      const nextCard = cards[index + 1];
      gsap.to(card, {
        scale: 0.92,
        opacity: 0.4,
        filter: 'blur(3px)',
        scrollTrigger: {
          trigger: nextCard,
          start: 'top 85%',
          end: 'top 30%',
          scrub: true
        }
      });
    }
  });

  // Pause card videos when not visible (performance)
  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const video = entry.target.querySelector('.card-bg-video');
      if (!video) return;
      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(card => cardObserver.observe(card));
}

/* ==================================================
   STEP 5: EDITORIAL CTA — ScrollTrigger reveals
   ================================================== */
function initCTA() {
  const ctaSection = document.querySelector('.cta-section');
  if (!ctaSection) return;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: ctaSection,
      start: 'top 85%',
      end: 'top 35%',
      scrub: 1
    }
  });

  // CTA heading split
  const ctaHeading = document.querySelector('.cta-heading');
  if (ctaHeading) {
    const ctaSplit = new SplitType(ctaHeading, { types: 'words' });
    tl.fromTo(ctaSplit.words, { y: '110%', opacity: 0, filter: 'blur(6px)' }, { y: '0%', opacity: 1, filter: 'blur(0px)', stagger: 0.05, immediateRender: true });
  }

  // Rules
  const rules = gsap.utils.toArray('.cta-rule-top, .cta-rule-bottom');
  if (rules.length) {
    tl.fromTo(rules, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, immediateRender: true }, '<0.1');
  }

  // Subheading
  const sub = document.querySelector('.cta-subheading');
  if (sub) {
    tl.fromTo(sub, { opacity: 0, y: 15 }, { opacity: 1, y: 0, immediateRender: true }, '<0.1');
  }

  // Form
  const form = document.querySelector('.cta-form');
  if (form) {
    tl.fromTo(form, { opacity: 0, y: 20 }, { opacity: 1, y: 0, immediateRender: true }, '<0.1');
  }

  // Footer
  const footer = document.querySelector('.cta-footer');
  if (footer) {
    tl.fromTo(footer, { opacity: 0, y: 15 }, { opacity: 1, y: 0, immediateRender: true }, '<0.1');
  }
}

/* ==================================================
   INIT — Wire everything on DOM ready
   ================================================== */
window.addEventListener('load', () => {
  initPreloader();
  initProgressBar();
  initHeroScrub();
  initAnatomySection();
  initStackingCards();
  initCTA();
  ScrollTrigger.refresh();
});
