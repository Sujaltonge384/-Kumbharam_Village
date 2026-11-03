
/* Kumbharam Village - Shared Animations and Interactions */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;


  // ==========================================
  // 1. SCROLL REVEAL
  // ==========================================

  function initRevealAnimations() {
    const revealItems = $$(".reveal");
    const scrollTextItems = $$(".scroll-text");

    if (!("IntersectionObserver" in window)) {
      [...revealItems, ...scrollTextItems].forEach((item) =>
        item.classList.add("active")
      );
      return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("active");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px"
    });

    revealItems.forEach((item) => revealObserver.observe(item));

    const textObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) =>
        entry.target.classList.toggle("active", entry.isIntersecting)
      );
    }, { threshold: 0.6 });

    scrollTextItems.forEach((item) => textObserver.observe(item));
  }


  // ==========================================
  // 2. PAGE TRANSITIONS — FIXED
  // ==========================================

  function initPageTransition() {
    const overlay = $("#pageTransition");
    const heading = overlay ? $("h1", overlay) : null;

    // Transition overlay is decorative and must never block clicks.
    if (overlay) {
      overlay.style.setProperty("pointer-events", "none", "important");
    }

    // Entry animation.
    if (overlay && !reducedMotion) {
      if (heading) {
        heading.textContent =
          document.body.dataset.pageTitle || document.title;
      }

      overlay.classList.add("active");

      window.setTimeout(() => {
        overlay.classList.remove("active");
      }, 450);
    } else if (overlay) {
      overlay.classList.remove("active");
    }

    let navigationTimer = null;

    // One delegated click handler for all navigation links.
    document.addEventListener("click", (event) => {
      const clickedElement = event.target instanceof Element
        ? event.target
        : event.target?.parentElement;

      const link = clickedElement?.closest(".nav-link[href]");

      if (!link || event.defaultPrevented) return;

      const href = link.getAttribute("href");
      const target = link.getAttribute("target");

      if (
        !href ||
        href.startsWith("#") ||
        target === "_blank" ||
        link.hasAttribute("download") ||
        reducedMotion
      ) return;

      // Preserve browser shortcuts and modified clicks.
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) return;

      let destination;

      try {
        destination = new URL(href, window.location.href);
      } catch (_) {
        return;
      }

      // External links should work normally.
      if (
        destination.origin !== window.location.origin ||
        !["http:", "https:"].includes(destination.protocol)
      ) return;

      const current = new URL(window.location.href);

      const normalisePath = (pathname) => {
        const clean = pathname.replace(/\/+$/, "") || "/";
        return clean === "/index.html" ? "/" : clean;
      };

      const sameDocument =
        normalisePath(destination.pathname) ===
        normalisePath(current.pathname) &&
        destination.search === current.search;

      // Same-page links use smooth scrolling.
      if (sameDocument) return;

      // No transition element: use normal navigation.
      if (!overlay) return;

      event.preventDefault();

      if (heading) {
        heading.textContent =
          link.dataset.title ||
          link.textContent.trim() ||
          document.title;
      }

      overlay.style.setProperty("pointer-events", "none", "important");
      overlay.classList.add("active");

      // Cancel any previously pending navigation.
      if (navigationTimer !== null) {
        window.clearTimeout(navigationTimer);
      }

      navigationTimer = window.setTimeout(() => {
        window.location.assign(destination.href);
      }, 350);
    });
  }


  // ==========================================
  // 3. NAVIGATION SCROLL EFFECT
  // ==========================================

  function initNavigation() {
    const nav = $(".nav");

    if (!nav) return;

    const logo = $("#logoImg, .logo img", nav);
    const originalLogo = logo?.getAttribute("src");

    const goldText = $(".text-gold");
    const blackText = $(".text-black");

    let wasScrolled = null;
    let queued = false;

    const update = () => {
      const scrolled = window.scrollY > 80;

      if (scrolled !== wasScrolled) {
        nav.classList.toggle("scrolled", scrolled);

        if (logo) {
          logo.src = scrolled
            ? "assets/images/logo-black.png"
            : originalLogo;
        }

        goldText?.classList.toggle("active", !scrolled);
        goldText?.classList.toggle("exit", scrolled);

        blackText?.classList.toggle("active", scrolled);
        blackText?.classList.toggle("exit", !scrolled);

        wasScrolled = scrolled;
      }

      queued = false;
    };

    window.addEventListener("scroll", () => {
      if (queued) return;

      queued = true;
      requestAnimationFrame(update);
    }, { passive: true });

    update();
  }


  // ==========================================
  // 4. HERO SLIDER
  // ==========================================

  function initHeroSlider() {
    const slides = $$(".slide");
    const headings = $$(".hero-heading");

    if (slides.length < 2 || reducedMotion) return;

    let index = Math.max(
      0,
      slides.findIndex((slide) => slide.classList.contains("active"))
    );

    window.setInterval(() => {
      if (document.hidden) return;

      slides.forEach((slide) =>
        slide.classList.remove("active", "prev")
      );

      headings.forEach((heading) =>
        heading.classList.remove("active")
      );

      slides[index].classList.add("prev");

      index = (index + 1) % slides.length;

      slides[index].classList.add("active");
      headings[index]?.classList.add("active");

    }, 5000);
  }


  // ==========================================
  // 5. ULAMAN SLIDER
  // ==========================================

  function initUlamanSlider() {
    const slides = $$(".ulaman-slide");
    const dots = $$(".ulaman-dot");

    if (!slides.length) return;

    let index = Math.max(
      0,
      slides.findIndex((slide) => slide.classList.contains("active"))
    );

    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;

      slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === index);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
      });
    }

    $(".ulaman-arrow.left")?.addEventListener(
      "click",
      () => show(index - 1)
    );

    $(".ulaman-arrow.right")?.addEventListener(
      "click",
      () => show(index + 1)
    );

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => show(i));
    });
  }


  // ==========================================
  // 6. LETTER REVEAL ANIMATION
  // ==========================================

  function initLetterReveal() {
    $$(".letter-reveal").forEach((element) => {
      if (element.dataset.splitText === "true") return;

      const text = element.textContent;

      if (!text.trim()) return;

      element.setAttribute("aria-label", text);

      const fragment = document.createDocumentFragment();

      [...text].forEach((character, index) => {
        const span = document.createElement("span");

        span.textContent =
          character === " " ? "\u00a0" : character;

        span.style.transitionDelay = `${index * 0.02}s`;

        fragment.appendChild(span);
      });

      element.replaceChildren(fragment);
      element.dataset.splitText = "true";
    });
  }


  // ==========================================
  // 7. ROOM SLIDER
  // ==========================================

  function initRoomSlider() {
    const wrapper = $(".room-slider-wrapper");
    const track = $(".room-slider");
    const previous = $("#roomPrev");
    const next = $("#roomNext");

    if (!wrapper || !track || !previous || !next) return;

    let offset = 0;

    const step = () => {
      const card = $(".room-card", track);

      return card
        ? card.getBoundingClientRect().width +
          (parseFloat(getComputedStyle(track).gap) || 0)
        : 0;
    };

    const maxOffset = () =>
      Math.max(0, track.scrollWidth - wrapper.clientWidth);

    const update = () => {
      offset = Math.min(maxOffset(), Math.max(0, offset));

      track.style.transform =
        `translate3d(${-offset}px, 0, 0)`;

      previous.disabled = offset === 0;
      next.disabled = offset >= maxOffset();
    };

    next.addEventListener("click", () => {
      offset += step();
      update();
    });

    previous.addEventListener("click", () => {
      offset -= step();
      update();
    });

    window.addEventListener("resize", update, { passive: true });

    update();
  }


  // ==========================================
  // 8. INNER ROOM SLIDERS
  // ==========================================

  function initInnerSliders() {
    $$(".inner-slider").forEach((slider) => {
      const slides = $$(".inner-slide", slider);
      const dots = $$(".inner-dots span", slider);

      if (!slides.length) return;

      let index = Math.max(
        0,
        slides.findIndex((slide) => slide.classList.contains("active"))
      );

      let timer = null;
      let visible = false;

      const show = (nextIndex) => {
        index = (nextIndex + slides.length) % slides.length;

        slides.forEach((slide, i) => {
          slide.classList.toggle("active", i === index);
        });

        dots.forEach((dot, i) => {
          dot.classList.toggle("active", i === index);
        });
      };

      const stop = () => {
        if (timer !== null) {
          window.clearInterval(timer);
        }

        timer = null;
      };

      const start = () => {
        if (
          reducedMotion ||
          timer !== null ||
          !visible ||
          slides.length < 2
        ) return;

        timer = window.setInterval(() => {
          if (!document.hidden) show(index + 1);
        }, 5000);
      };

      $(".inner-arrow.prev", slider)?.addEventListener(
        "click",
        () => show(index - 1)
      );

      $(".inner-arrow.next", slider)?.addEventListener(
        "click",
        () => show(index + 1)
      );

      dots.forEach((dot, i) => {
        dot.addEventListener("click", () => show(i));
      });

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          visible ? start() : stop();
        }, { threshold: 0.1 });

        observer.observe(slider);
      } else {
        visible = true;
        start();
      }

      document.addEventListener("visibilitychange", () => {
        document.hidden ? stop() : start();
      });
    });
  }


  // ==========================================
  // 9. CIRCLE, SPLIT AND FRAME SCROLL EFFECTS
  // ==========================================

  function initScrollEffects() {
    const circleSection = $(".circle-scroll-section");
    const circleMask = $(".circle-mask");

    const splitSection = $(".split-reveal-section");
    const leftImage = $(".split-image.left");
    const rightImage = $(".split-image.right");
    const splitText = $(".split-text");

    const frameSection = $(".multi-frame-section");
    const frameGroup = $(".frame-group");

    if (!circleSection && !splitSection && !frameSection) return;

    let queued = false;

    const update = () => {
      const height = window.innerHeight || 1;

      if (circleSection && circleMask) {
        const progress = Math.min(1, Math.max(
          0,
          (height - circleSection.getBoundingClientRect().top) /
          (height * 1.4)
        ));

        circleMask.style.clipPath =
          `circle(${progress * 80}% at 50% 100%)`;
      }

      if (splitSection && leftImage && rightImage && splitText) {
        const progress = Math.min(1, Math.max(
          0,
          (height - splitSection.getBoundingClientRect().top) / height
        ));

        const movement = progress * 110;

        leftImage.style.transform =
          `translateX(calc(-50% - ${movement}%)) rotate(-3deg)`;

        rightImage.style.transform =
          `translateX(calc(50% + ${movement}%)) rotate(3deg)`;

        splitText.classList.toggle("show", progress >= 0.7);
      }

      if (frameSection && frameGroup) {
        const progress = Math.min(1, Math.max(
          0,
          (height - frameSection.getBoundingClientRect().top) / height
        ));

        frameGroup.style.transform =
          `translate3d(0, ${-(progress * 180)}px, 0)`;
      }

      queued = false;
    };

    window.addEventListener("scroll", () => {
      if (queued) return;

      queued = true;
      requestAnimationFrame(update);
    }, { passive: true });

    window.addEventListener("resize", update, { passive: true });

    update();
  }


  // ==========================================
  // 10. CLICK-TO-PLAY WINDOW VIDEO
  // ==========================================

  function initWindowVideo() {
    const container = $("#videoWindow");
    const video = $("#windowVideo");
    const button = $("#videoBtn");

    if (!container || !video || !button) return;

    let playing = false;

    container.addEventListener("pointermove", (event) => {
      const rect = container.getBoundingClientRect();

      button.style.left =
        `${event.clientX - rect.left}px`;

      button.style.top =
        `${event.clientY - rect.top}px`;
    });

    button.addEventListener("click", async () => {
      if (playing) {
        video.pause();

        try {
          video.currentTime = 0;
        } catch (_) {}

        container.classList.remove("active");
        playing = false;
        button.textContent = "Play Video";

        return;
      }

      container.classList.add("active");

      if (typeof window.loadDeferredVideo === "function") {
        await window.loadDeferredVideo(video);
      }

      try {
        await video.play();

        playing = true;
        button.textContent = "Stop Video";

      } catch (_) {
        container.classList.remove("active");
        button.textContent = "Play Video";
      }
    });
  }


  // ==========================================
  // 11. ANIMATED BACKGROUND TEXT
  // ==========================================

  function initBackgroundText() {
    const element = $("#bgText");

    if (!element || reducedMotion) return;

    let frame = null;
    let visible = false;
    let offset = 0;

    const stop = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }

      frame = null;
    };

    const animate = () => {
      if (!visible || document.hidden) {
        return stop();
      }

      offset -= 0.25;

      if (Math.abs(offset) > element.offsetWidth / 2) {
        offset = 0;
      }

      element.style.setProperty("--move-x", `${offset}px`);

      frame = requestAnimationFrame(animate);
    };

    const start = () => {
      if (frame === null && visible && !document.hidden) {
        frame = requestAnimationFrame(animate);
      }
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        visible ? start() : stop();
      });

      observer.observe(element);
    } else {
      visible = true;
      start();
    }

    document.addEventListener("visibilitychange", () => {
      document.hidden ? stop() : start();
    });
  }


  // ==========================================
  // 12. EXPERIENCE IMAGE SLIDERS
  // ==========================================

  function initExperienceSliders() {
    $$(".exp-slider").forEach((slider) => {
      const images = $$("img", slider);

      if (images.length < 2) return;

      let index = images.findIndex((image) =>
        image.classList.contains("active")
      );

      if (index < 0) {
        index = 0;
        images[0].classList.add("active");
      }

      let timer = null;
      let visible = false;

      const stop = () => {
        if (timer !== null) {
          window.clearInterval(timer);
        }

        timer = null;
      };

      const start = () => {
        if (reducedMotion || timer !== null || !visible) return;

        timer = window.setInterval(() => {
          if (document.hidden) return;

          images[index].classList.remove("active");

          index = (index + 1) % images.length;

          images[index].classList.add("active");
        }, 6000);
      };

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          visible ? start() : stop();
        }, { threshold: 0.05 });

        observer.observe(slider);
      } else {
        visible = true;
        start();
      }

      document.addEventListener("visibilitychange", () => {
        document.hidden ? stop() : start();
      });
    });
  }


  // ==========================================
  // INITIALIZE ALL PAGE FEATURES
  // ==========================================

  function init() {
    initRevealAnimations();
    initPageTransition();
    initNavigation();
    initHeroSlider();
    initUlamanSlider();
    initLetterReveal();
    initRoomSlider();
    initInnerSliders();
    initScrollEffects();
    initWindowVideo();
    initBackgroundText();
    initExperienceSliders();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {
      once: true
    });
  } else {
    init();
  }

})();
