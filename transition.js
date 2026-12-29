/*
 * Kumbharam Village
 * Damped Motion-Frame Story Reveal & Animated Video Modal Controller
 */

(() => {
  "use strict";

  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  // ==========================================
  // 1. STORY TEXT REVEAL (DAMPED MOTION FRAME)
  // ==========================================

  function initStoryText() {
    const storyText = document.getElementById("storyText");
    if (!storyText) return;

    const originalText = storyText.textContent.replace(/\s+/g, " ").trim();
    if (!originalText) return;

    storyText.setAttribute("aria-label", originalText);

    const words = originalText.split(/\s+/);
    const fragment = document.createDocumentFragment();

    words.forEach((word, index) => {
      const span = document.createElement("span");
      span.textContent = word + (index < words.length - 1 ? " " : "");
      fragment.appendChild(span);
    });

    storyText.replaceChildren(fragment);

    const spans = [...storyText.querySelectorAll("span")];
    if (reducedMotion) {
      spans.forEach((span) => span.classList.add("active"));
      return;
    }

    let currentProgress = 0;
    let targetProgress = 0;
    let rafId = null;

    function computeTarget() {
      const rect = storyText.getBoundingClientRect();
      const height = window.innerHeight || 1;
      const start = height * 0.9;
      const end = height * 0.25;
      targetProgress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
    }

    function apply(progress) {
      const activeCount = Math.round(progress * spans.length);
      spans.forEach((span, index) => {
        span.classList.toggle("active", index < activeCount);
      });
    }

    function tick() {
      computeTarget();
      const diff = targetProgress - currentProgress;

      if (Math.abs(diff) > 0.002) {
        currentProgress += diff * 0.16;
        apply(currentProgress);
        rafId = requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
        apply(currentProgress);
        rafId = null;
      }
    }

    function requestUpdate() {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    requestUpdate();
  }

  // ==========================================
  // 2. ANIMATED VIDEO MODALS
  // ==========================================

  function openVideoModal(modalId, videoId) {
    const modal = document.getElementById(modalId);
    const video = document.getElementById(videoId);
    if (!modal || !video) return;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    const loadingPromise =
      typeof window.loadDeferredVideo === "function"
        ? window.loadDeferredVideo(video)
        : Promise.resolve();

    loadingPromise.then(() => {
      const playPromise = video.play();
      if (playPromise?.catch) {
        playPromise.catch(() => {
          // User can start playback via controls.
        });
      }
    });
  }

  function closeVideoModal(modalId, videoId) {
    const modal = document.getElementById(modalId);
    const video = document.getElementById(videoId);
    if (!modal) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    if (video) {
      video.pause();
      try {
        video.currentTime = 0;
      } catch (_) {
        // Metadata may not be loaded yet.
      }
    }
  }

  window.openVideoModal1 = () => openVideoModal("videoModal1", "modalVideo1");
  window.closeVideoModal1 = () => closeVideoModal("videoModal1", "modalVideo1");
  window.openVideoModal2 = () => openVideoModal("videoModal2", "modalVideo2");
  window.closeVideoModal2 = () => closeVideoModal("videoModal2", "modalVideo2");

  function initModalDismissal() {
    document.addEventListener("click", (event) => {
      if (!event.target.classList?.contains("modal-overlay")) return;
      window.closeVideoModal1();
      window.closeVideoModal2();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      window.closeVideoModal1();
      window.closeVideoModal2();
    });
  }

  function init() {
    initStoryText();
    initModalDismissal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
