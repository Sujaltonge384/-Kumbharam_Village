
/*
 * Kumbharam Village
 * Text Reveal and Video Modal Controller
 */

(() => {
  "use strict";

  // ==========================================
  // 1. STORY TEXT REVEAL
  // ==========================================

  function initStoryText() {
    const storyText = document.getElementById("storyText");

    if (!storyText) return;

    const originalText = storyText.textContent.trim();

    if (!originalText) return;

    storyText.setAttribute("aria-label", originalText);

    const words = originalText.split(/\s+/);
    const fragment = document.createDocumentFragment();

    words.forEach((word, index) => {
      const span = document.createElement("span");

      span.textContent =
        word + (index < words.length - 1 ? " " : "");

      fragment.appendChild(span);
    });

    storyText.replaceChildren(fragment);

    const spans = [...storyText.querySelectorAll("span")];

    let framePending = false;

    function updateProgress() {
      const rect = storyText.getBoundingClientRect();
      const height = window.innerHeight || 1;

      let progress =
        (height - rect.top) / (height * 0.8);

      progress = Math.max(0, Math.min(1, progress));

      const activeCount = Math.floor(progress * spans.length);

      spans.forEach((span, index) => {
        span.classList.toggle("active", index < activeCount);
      });

      framePending = false;
    }

    function requestUpdate() {
      if (framePending) return;

      framePending = true;
      requestAnimationFrame(updateProgress);
    }

    window.addEventListener("scroll", requestUpdate, {
      passive: true
    });

    window.addEventListener("resize", requestUpdate, {
      passive: true
    });

    requestUpdate();
  }


  // ==========================================
  // 2. OPEN VIDEO MODAL
  // ==========================================

  function openVideoModal(modalId, videoId) {
    const modal = document.getElementById(modalId);
    const video = document.getElementById(videoId);

    if (!modal || !video) return;

    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");

    const loadingPromise =
      typeof window.loadDeferredVideo === "function"
        ? window.loadDeferredVideo(video)
        : Promise.resolve();

    loadingPromise.then(() => {
      const playPromise = video.play();

      if (playPromise?.catch) {
        playPromise.catch(() => {
          // The user can start playback with video controls.
        });
      }
    });
  }


  // ==========================================
  // 3. CLOSE VIDEO MODAL
  // ==========================================

  function closeVideoModal(modalId, videoId) {
    const modal = document.getElementById(modalId);
    const video = document.getElementById(videoId);

    if (!modal) return;

    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");

    if (video) {
      video.pause();

      try {
        video.currentTime = 0;
      } catch (error) {
        // Metadata might not have loaded yet.
      }
    }
  }


  // ==========================================
  // 4. GLOBAL MODAL FUNCTIONS
  // ==========================================

  // These functions are used by existing inline HTML onclick events.

  window.openVideoModal1 = () =>
    openVideoModal("videoModal1", "modalVideo1");

  window.closeVideoModal1 = () =>
    closeVideoModal("videoModal1", "modalVideo1");

  window.openVideoModal2 = () =>
    openVideoModal("videoModal2", "modalVideo2");

  window.closeVideoModal2 = () =>
    closeVideoModal("videoModal2", "modalVideo2");


  // ==========================================
  // 5. MODAL DISMISSAL
  // ==========================================

  function initModalDismissal() {
    document.addEventListener("click", (event) => {
      if (!event.target.classList.contains("modal-overlay")) {
        return;
      }

      window.closeVideoModal1();
      window.closeVideoModal2();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;

      window.closeVideoModal1();
      window.closeVideoModal2();
    });
  }


  // ==========================================
  // INITIALIZATION
  // ==========================================

  function init() {
    initStoryText();
    initModalDismissal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {
      once: true
    });
  } else {
    init();
  }

})();
