
/*
 * Kumbharam Village
 * Central Media Optimization
 *
 * Handles:
 * - Lazy CSS background images
 * - Lazy background videos
 * - Deferred video loading
 * - Video pause/resume based on visibility
 */

(() => {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  // ==========================================
  // 1. DEFERRED VIDEO LOADER
  // ==========================================

  function loadDeferredVideo(video) {
    if (!(video instanceof HTMLVideoElement)) {
      return Promise.resolve(false);
    }

    if (video.dataset.mediaLoaded !== "true") {
      let sourceChanged = false;

      video.querySelectorAll("source[data-src]").forEach((source) => {
        source.src = source.dataset.src;
        source.removeAttribute("data-src");
        sourceChanged = true;
      });

      if (video.dataset.src) {
        video.src = video.dataset.src;
        delete video.dataset.src;
        sourceChanged = true;
      }

      video.dataset.mediaLoaded = "true";

      if (sourceChanged) {
        video.load();
      }
    }

    return Promise.resolve(true);
  }

  // Accessible to video buttons and modal functions.
  window.loadDeferredVideo = loadDeferredVideo;


  // ==========================================
  // 2. LAZY BACKGROUND IMAGE LOADER
  // ==========================================

  function loadBackground(element) {
    if (!element || element.dataset.backgroundLoaded === "true") {
      return;
    }

    const imageUrl = element.dataset.lazyBg;

    if (!imageUrl) return;

    element.style.backgroundImage =
      `url("${imageUrl.replace(/"/g, "%22")}")`;

    element.dataset.backgroundLoaded = "true";
    delete element.dataset.lazyBg;
  }

  const sliderSelector =
    ".inner-slider, .hero-left-track, .ulaman-slider, .slides";

  const backgroundObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver((entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            loadBackground(entry.target);
            observer.unobserve(entry.target);
          });
        }, {
          rootMargin: "250px 0px",
          threshold: 0.01
        })
      : null;

  document.querySelectorAll("[data-lazy-bg]").forEach((element) => {
    const isSliderSlide = element.closest(sliderSelector);

    if (isSliderSlide) {
      // Load only the active slider image initially.
      if (element.classList.contains("active")) {
        loadBackground(element);
      }

      // Load other slides when they become active.
      const classObserver = new MutationObserver(() => {
        if (element.classList.contains("active")) {
          loadBackground(element);
          classObserver.disconnect();
        }
      });

      classObserver.observe(element, {
        attributes: true,
        attributeFilter: ["class"]
      });

      return;
    }

    if (backgroundObserver) {
      backgroundObserver.observe(element);
    } else {
      loadBackground(element);
    }
  });


  // ==========================================
  // 3. LAZY BACKGROUND VIDEO LOADER
  // ==========================================

  const backgroundVideos =
    document.querySelectorAll("video[data-lazy-video]");

  function playVideo(video) {
    if (prefersReducedMotion || !video.autoplay) return;

    const playPromise = video.play();

    if (playPromise?.catch) {
      playPromise.catch(() => {
        // Browser autoplay restrictions are handled safely.
      });
    }
  }

  if ("IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target;

        if (entry.isIntersecting) {
          video.dataset.inViewport = "true";

          loadDeferredVideo(video).then(() => {
            playVideo(video);
          });
        } else {
          video.dataset.inViewport = "false";

          if (video.autoplay) {
            video.pause();
          }
        }
      });
    }, {
      rootMargin: "300px 0px",
      threshold: 0.01
    });

    backgroundVideos.forEach((video) => {
      videoObserver.observe(video);
    });
  } else {
    backgroundVideos.forEach((video) => {
      loadDeferredVideo(video).then(() => playVideo(video));
    });
  }


  // ==========================================
  // 4. PAUSE VIDEOS WHEN TAB IS HIDDEN
  // ==========================================

  document.addEventListener("visibilitychange", () => {
    backgroundVideos.forEach((video) => {
      if (document.hidden) {
        video.pause();
      } else if (video.dataset.inViewport === "true") {
        playVideo(video);
      }
    });
  });

})();
