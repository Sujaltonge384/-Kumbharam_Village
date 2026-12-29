/* =========================================================
   KUMBHARAM VILLAGE — SHOP INTERACTIONS
   Single source of truth for Hero Slider, Trending Carousel,
   and Interactive Reviews Slider.
========================================================= */

(() => {
  "use strict";

  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  // 1. VERTICAL HERO SPLIT SLIDER
  function initHeroSplitSlider() {
    const heroTrack = document.querySelector(".hero-left-track");
    const heroSlides = document.querySelectorAll(".hero-left-slide");
    if (!heroTrack || heroSlides.length < 2) return;

    let currentIndex = 0;
    const slideHeight = 100 / heroSlides.length;

    if (reducedMotion) return;

    let timer = null;
    const start = () => {
      if (timer !== null) return;
      timer = window.setInterval(() => {
        if (document.hidden) return;
        currentIndex = (currentIndex + 1) % heroSlides.length;
        heroTrack.style.transform = `translate3d(0, -${currentIndex * slideHeight}%, 0)`;
      }, 4500);
    };

    const stop = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };

    heroTrack.closest(".hero-left")?.addEventListener("pointerenter", stop);
    heroTrack.closest(".hero-left")?.addEventListener("pointerleave", start);
    start();
  }

  // 2. RESPONSIVE TRENDING CAROUSEL
  function initTrendingCarousel() {
    const track = document.getElementById("trendingTrack");
    const windowEl = track?.closest(".trending-window");
    const prevBtn = document.getElementById("trendPrev");
    const nextBtn = document.getElementById("trendNext");
    if (!track || !windowEl || !prevBtn || !nextBtn) return;

    const cards = [...track.children];
    if (!cards.length) return;

    let index = 0;

    function getStep() {
      const gap = parseFloat(getComputedStyle(track).gap) || 40;
      return cards[0].getBoundingClientRect().width + gap;
    }

    function getMaxIndex() {
      const step = getStep();
      if (step <= 0) return 0;
      const visibleCount = Math.max(1, Math.floor((windowEl.clientWidth + 4) / step));
      return Math.max(0, cards.length - visibleCount);
    }

    function apply() {
      const maxIndex = getMaxIndex();
      if (index > maxIndex) index = maxIndex;
      if (index < 0) index = 0;
      track.style.transform = `translate3d(-${index * getStep()}px, 0, 0)`;
    }

    nextBtn.addEventListener("click", () => {
      const maxIndex = getMaxIndex();
      if (maxIndex === 0) return;
      index = index >= maxIndex ? 0 : index + 1;
      apply();
    });

    prevBtn.addEventListener("click", () => {
      const maxIndex = getMaxIndex();
      if (maxIndex === 0) return;
      index = index <= 0 ? maxIndex : index - 1;
      apply();
    });

    window.addEventListener("resize", apply, { passive: true });
    apply();
  }

  // 3. INTERACTIVE REVIEWS SLIDER
  function initReviewsSlider() {
    const container = document.querySelector(".reviews-content");
    if (!container) return;

    const slides = [...container.querySelectorAll(".review-slide")];
    if (slides.length < 2) return;

    let index = Math.max(0, slides.findIndex((s) => s.classList.contains("active")));

    // Create subtle controls if absent
    let controls = container.querySelector(".reviews-controls");
    if (!controls) {
      controls = document.createElement("div");
      controls.className = "reviews-controls";

      const prev = document.createElement("button");
      prev.type = "button";
      prev.className = "review-nav-btn";
      prev.setAttribute("aria-label", "Previous review");
      prev.textContent = "←";

      const dotsWrap = document.createElement("div");
      dotsWrap.style.display = "flex";
      dotsWrap.style.gap = "8px";

      const dots = slides.map((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "review-dot" + (i === index ? " active" : "");
        dot.setAttribute("aria-label", `Show review ${i + 1}`);
        dot.addEventListener("click", () => show(i));
        dotsWrap.appendChild(dot);
        return dot;
      });

      const next = document.createElement("button");
      next.type = "button";
      next.className = "review-nav-btn";
      next.setAttribute("aria-label", "Next review");
      next.textContent = "→";

      prev.addEventListener("click", () => show(index - 1));
      next.addEventListener("click", () => show(index + 1));

      controls.append(prev, dotsWrap, next);
      container.appendChild(controls);

      var dotRefs = dots;
    }

    function show(nextIdx) {
      index = (nextIdx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === index));
      if (dotRefs) {
        dotRefs.forEach((d, i) => d.classList.toggle("active", i === index));
      }
    }

    if (reducedMotion) return;

    let timer = null;
    const start = () => {
      if (timer !== null) return;
      timer = window.setInterval(() => {
        if (!document.hidden) show(index + 1);
      }, 5500);
    };
    const stop = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };

    container.addEventListener("pointerenter", stop);
    container.addEventListener("pointerleave", start);
    start();
  }

  function init() {
    initHeroSplitSlider();
    initTrendingCarousel();
    initReviewsSlider();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
