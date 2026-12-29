/* =========================================================
   KUMBHARAM VILLAGE — MOTION-FRAME ANIMATIONS & INTERACTIONS
   Smooth GPU-composited reveals, damped scroll choreography,
   parallax depth, marquee velocity, page transitions & forms.
========================================================= */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  // ==========================================
  // 1. SCROLL PROGRESS HAIRLINE
  // ==========================================

  function initScrollProgress() {
    if (reducedMotion || $(".scroll-progress-bar")) return;

    const bar = document.createElement("div");
    bar.className = "scroll-progress-bar";
    bar.setAttribute("aria-hidden", "true");

    const fill = document.createElement("div");
    fill.className = "scroll-progress-fill";
    bar.appendChild(fill);
    document.body.appendChild(bar);

    let current = 0;
    let target = 0;
    let rafId = null;

    const compute = () => {
      const scrollable = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      target = Math.max(0, Math.min(1, window.scrollY / scrollable));
    };

    const tick = () => {
      compute();
      const diff = target - current;
      if (Math.abs(diff) > 0.0005) {
        current += diff * 0.16;
        fill.style.transform = `scaleX(${current.toFixed(4)})`;
        rafId = requestAnimationFrame(tick);
      } else {
        current = target;
        fill.style.transform = `scaleX(${current.toFixed(4)})`;
        rafId = null;
      }
    };

    const schedule = () => {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
  }

  // ==========================================
  // 2. UNIVERSAL STAGGERED SCROLL REVEALS
  // ==========================================

  function autoTagMotionElements() {
    const groups = [
      // Home
      { selector: ".ulaman-slider-wrapper", motion: "clip-left" },
      { selector: ".ulaman-content > *", motion: "fade-up", stagger: 90 },
      { selector: ".room-heading-container", motion: "fade-up" },
      { selector: ".room-card", motion: "scale-in", stagger: 75 },
      { selector: ".circle-text h2", motion: "fade-up" },
      { selector: ".experience-section > h1, .experience-section > h2", motion: "fade-up" },
      { selector: ".exp-card", motion: "scale-in", stagger: 70 },
      { selector: ".places-header", motion: "fade-up" },
      { selector: ".place-card", motion: "clip-up", stagger: 85 },
      { selector: ".workshop-intro__content > *", motion: "fade-up", stagger: 80 },
      // About
      { selector: ".about-text-row > *", motion: "fade-up", stagger: 90 },
      { selector: ".about-img", motion: "clip-up", stagger: 100 },
      { selector: ".video-trigger-section h2, .video-trigger-container", motion: "scale-in", stagger: 90 },
      { selector: ".values-title", motion: "fade-up" },
      { selector: ".value-card", motion: "fade-up", stagger: 110 },
      { selector: ".about-narrative__content > *", motion: "fade-up", stagger: 80 },
      { selector: ".history-image", motion: "clip-left" },
      { selector: ".history-content > *", motion: "fade-left", stagger: 90 },
      // Shop
      { selector: ".hero-left", motion: "clip-left" },
      { selector: ".hero-right-card", motion: "clip-right", stagger: 110 },
      { selector: ".shop-category-title", motion: "fade-up" },
      { selector: ".category-item", motion: "scale-in", stagger: 60 },
      { selector: ".trending-header", motion: "fade-up" },
      { selector: ".trend-card", motion: "fade-up", stagger: 70 },
      { selector: ".shop-col", motion: "fade-up", stagger: 110 },
      { selector: ".reviews-title, .reviews-subtitle", motion: "fade-up", stagger: 70 },
      { selector: ".reviews-image", motion: "clip-left" },
      { selector: ".reviews-content", motion: "fade-left" },
      { selector: ".artisan-hero .hero-content", motion: "scale-in" },
      { selector: ".new-arrivals-header", motion: "fade-up" },
      { selector: ".arrival-card", motion: "fade-up", stagger: 85 },
      { selector: ".image-pair-section .image-box", motion: "clip-up", stagger: 120 },
      // Destination pages
      { selector: ".destination-header", motion: "fade-up" },
      { selector: ".destination-hero", motion: "clip-up" },
      { selector: ".destination-main > h2, .destination-main > p, .reach-title", motion: "fade-up", stagger: 75 },
      { selector: ".reach-row", motion: "fade-right", stagger: 85 },
      { selector: ".sidebar-box", motion: "fade-left", stagger: 95 },
      // Shared Contact
      { selector: ".contact", motion: "fade-up" },
      { selector: ".contact-info", motion: "fade-right" },
      { selector: ".contact-map", motion: "fade-left" },
      { selector: ".contact-form-wrapper", motion: "fade-up" },
      { selector: ".promo-video-link", motion: "fade-up" },
      { selector: ".learn-craft-btn", motion: "fade-up" }
    ];

    groups.forEach(({ selector, motion, stagger = 0 }) => {
      $$(selector).forEach((el, idx) => {
        if (el.hasAttribute("data-motion")) return;
        el.setAttribute("data-motion", motion);
        if (stagger > 0 && !el.style.getPropertyValue("--motion-delay")) {
          const capped = Math.min(idx, 7) * stagger;
          el.style.setProperty("--motion-delay", `${capped}ms`);
        }
      });
    });
  }

  function initRevealAnimations() {
    autoTagMotionElements();

    const motionItems = $$("[data-motion]");
    const revealItems = $$(".reveal");
    const scrollTextItems = $$(".scroll-text");

    if (reducedMotion || !("IntersectionObserver" in window)) {
      motionItems.forEach((el) => el.classList.add("is-in-view"));
      [...revealItems, ...scrollTextItems].forEach((el) =>
        el.classList.add("active")
      );
      return;
    }

    const motionObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in-view");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -36px 0px"
      }
    );

    motionItems.forEach((item) => motionObserver.observe(item));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px"
      }
    );

    revealItems.forEach((item) => revealObserver.observe(item));

    const textObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) =>
          entry.target.classList.toggle("active", entry.isIntersecting)
        );
      },
      { threshold: 0.6 }
    );

    scrollTextItems.forEach((item) => textObserver.observe(item));
  }

  // ==========================================
  // 3. PAGE TRANSITIONS — ALL INTERNAL LINKS
  // ==========================================

  function initPageTransition() {
    const overlay = $("#pageTransition");
    const heading = overlay
      ? $(".transition-heading, h1", overlay)
      : null;

    if (overlay) {
      overlay.style.setProperty("pointer-events", "none", "important");
    }

    function playEntry() {
      if (!overlay) return;
      if (reducedMotion) {
        overlay.classList.remove("active", "leaving");
        return;
      }

      if (heading) {
        heading.textContent =
          document.body.dataset.pageTitle || document.title;
      }

      overlay.classList.remove("leaving");
      overlay.classList.add("active");

      window.setTimeout(() => {
        overlay.classList.add("leaving");
        overlay.classList.remove("active");
        window.setTimeout(() => {
          overlay.classList.remove("leaving");
        }, 580);
      }, 420);
    }

    playEntry();

    // Ensure browser back/forward cache doesn't freeze transition overlay
    window.addEventListener("pageshow", (event) => {
      if (event.persisted && overlay) {
        overlay.classList.remove("active", "leaving");
      }
    });

    let navigationTimer = null;

    document.addEventListener("click", (event) => {
      const clickedElement =
        event.target instanceof Element
          ? event.target
          : event.target?.parentElement;

      const link = clickedElement?.closest("a[href]");
      if (!link || event.defaultPrevented) return;

      const href = link.getAttribute("href");
      const target = link.getAttribute("target");

      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:") ||
        target === "_blank" ||
        link.hasAttribute("download") ||
        reducedMotion
      ) {
        return;
      }

      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      let destination;
      try {
        destination = new URL(href, window.location.href);
      } catch (_) {
        return;
      }

      if (
        destination.origin !== window.location.origin ||
        !["http:", "https:"].includes(destination.protocol)
      ) {
        return;
      }

      const current = new URL(window.location.href);
      const normalise = (p) => {
        const clean = p.replace(/\/+$/, "") || "/";
        return clean === "/index.html" ? "/" : clean;
      };

      const sameDocument =
        normalise(destination.pathname) === normalise(current.pathname) &&
        destination.search === current.search;

      if (sameDocument || !overlay) return;

      event.preventDefault();

      if (heading) {
        heading.textContent =
          link.dataset.title ||
          link.textContent.trim() ||
          document.title;
      }

      overlay.classList.remove("leaving");
      overlay.classList.add("active");

      if (navigationTimer !== null) window.clearTimeout(navigationTimer);
      navigationTimer = window.setTimeout(() => {
        window.location.assign(destination.href);
      }, 420);
    });
  }

  // ==========================================
  // 4. NAVIGATION SCROLL EFFECT
  // ==========================================

  function initNavigation() {
    const nav = $(".nav");
    if (!nav) return;

    const logo = $("#logoImg, .logo img", nav);
    const originalLogo = logo?.getAttribute("src");
    const goldText = $(".text-gold");
    const blackText = $(".text-black");

    let wasDark = null;
    let queued = false;

    const update = () => {
      const scrolled = window.scrollY > 80;
      const isMobile = window.innerWidth <= 768;
      const useDarkLogo = scrolled || isMobile;

      nav.classList.toggle("scrolled", scrolled);

      if (useDarkLogo !== wasDark) {
        if (logo && originalLogo) {
          logo.src = useDarkLogo ? "assets/images/logo-black.png" : originalLogo;
        }

        goldText?.classList.toggle("active", !scrolled);
        goldText?.classList.toggle("exit", scrolled);
        blackText?.classList.toggle("active", scrolled);
        blackText?.classList.toggle("exit", !scrolled);

        wasDark = useDarkLogo;
      }
      queued = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );

    window.addEventListener("resize", () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  // ==========================================
  // 5. HERO SLIDER & ULAMAN SLIDER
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
      slides.forEach((slide) => slide.classList.remove("active", "prev"));
      headings.forEach((heading) => heading.classList.remove("active"));

      slides[index].classList.add("prev");
      index = (index + 1) % slides.length;
      slides[index].classList.add("active");
      headings[index]?.classList.add("active");
    }, 5000);
  }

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
      slides.forEach((slide, i) => slide.classList.toggle("active", i === index));
      dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
    }

    $(".ulaman-arrow.left")?.addEventListener("click", () => show(index - 1));
    $(".ulaman-arrow.right")?.addEventListener("click", () => show(index + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));

    if (!reducedMotion && slides.length > 1) {
      const wrap = $(".ulaman-slider-wrapper");
      let timer = window.setInterval(() => {
        if (!document.hidden) show(index + 1);
      }, 6500);
      wrap?.addEventListener("pointerenter", () => clearInterval(timer));
      wrap?.addEventListener("pointerleave", () => {
        timer = window.setInterval(() => {
          if (!document.hidden) show(index + 1);
        }, 6500);
      });
    }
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
        span.textContent = character === " " ? "\u00a0" : character;
        span.style.transitionDelay = `${index * 0.02}s`;
        fragment.appendChild(span);
      });

      element.replaceChildren(fragment);
      element.dataset.splitText = "true";
    });
  }

  // ==========================================
  // 7. ROOM SLIDER & INNER SLIDERS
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

    const maxOffset = () => Math.max(0, track.scrollWidth - wrapper.clientWidth);

    const update = () => {
      offset = Math.min(maxOffset(), Math.max(0, offset));
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      previous.disabled = offset <= 1;
      next.disabled = offset >= maxOffset() - 1;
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
        slides.forEach((slide, i) => slide.classList.toggle("active", i === index));
        dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
      };

      const stop = () => {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
      };

      const start = () => {
        if (reducedMotion || timer !== null || !visible || slides.length < 2) return;
        timer = window.setInterval(() => {
          if (!document.hidden) show(index + 1);
        }, 5000);
      };

      $(".inner-arrow.prev", slider)?.addEventListener("click", () => show(index - 1));
      $(".inner-arrow.next", slider)?.addEventListener("click", () => show(index + 1));
      dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
            visible ? start() : stop();
          },
          { threshold: 0.1 }
        );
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
  // 8. DAMPED MOTION-FRAME SCROLL CHOREOGRAPHY
  //    (Hero parallax, circle reveal, split reveal,
  //     frame group, subtle depth parallax)
  // ==========================================

  function initScrollEffects() {
    if (reducedMotion) {
      const splitText = $(".split-text");
      splitText?.classList.add("show");
      return;
    }

    const heroVideos = $$(".hero-video");
    const circleSection = $(".circle-scroll-section");
    const circleMask = $(".circle-mask");
    const splitSection = $(".split-reveal-section");
    const leftImage = $(".split-image.left");
    const rightImage = $(".split-image.right");
    const splitText = $(".split-text");
    const frameSection = $(".multi-frame-section");
    const frameGroup = $(".frame-group");
    const artisanHero = $(".artisan-hero");
    const valuesSection = $(".values-section");

    let curCircle = 0;
    let curSplit = 0;
    let curFrame = 0;
    let curScrollY = window.scrollY;
    let rafId = null;

    const tick = () => {
      const height = window.innerHeight || 1;
      const scrollY = window.scrollY;
      let needsMore = false;

      // Damped scrollY for hero parallax
      const dy = scrollY - curScrollY;
      if (Math.abs(dy) > 0.3) {
        curScrollY += dy * 0.14;
        needsMore = true;
      } else {
        curScrollY = scrollY;
      }

      // Hero subtle parallax + gentle zoom settle
      heroVideos.forEach((video) => {
        if (curScrollY < height * 1.4) {
          const p = Math.min(1, curScrollY / height);
          const translate = p * 72;
          const scale = 1 + p * 0.06;
          video.style.transform = `translate3d(0, ${translate.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        }
      });

      // Circle reveal (damped motion frame)
      if (circleSection && circleMask) {
        const target = Math.min(
          1,
          Math.max(
            0,
            (height - circleSection.getBoundingClientRect().top) / (height * 1.35)
          )
        );
        const diff = target - curCircle;
        if (Math.abs(diff) > 0.001) {
          curCircle += diff * 0.12;
          needsMore = true;
        } else {
          curCircle = target;
        }
        const radius = curCircle * 85;
        circleMask.style.clipPath = `circle(${radius.toFixed(2)}% at 50% 100%)`;
        circleMask.style.transform = `scale(${(1.08 - curCircle * 0.08).toFixed(3)})`;
      }

      // Split reveal (damped motion frame)
      if (splitSection && leftImage && rightImage && splitText && window.innerWidth > 768) {
        const rect = splitSection.getBoundingClientRect();
        const total = Math.max(1, splitSection.offsetHeight - height * 0.25);
        const target = Math.min(1, Math.max(0, (height * 0.72 - rect.top) / total));
        const diff = target - curSplit;
        if (Math.abs(diff) > 0.001) {
          curSplit += diff * 0.12;
          needsMore = true;
        } else {
          curSplit = target;
        }

        const movement = curSplit * 112;
        const rot = 3 + curSplit * 3;
        leftImage.style.transform = `translate3d(calc(-50% - ${movement.toFixed(1)}%), 0, 0) rotate(-${rot.toFixed(2)}deg)`;
        rightImage.style.transform = `translate3d(calc(50% + ${movement.toFixed(1)}%), 0, 0) rotate(${rot.toFixed(2)}deg)`;
        splitText.classList.toggle("show", curSplit >= 0.42);
      }

      // Multi-frame parallax
      if (frameSection && frameGroup) {
        const target = Math.min(
          1,
          Math.max(0, (height - frameSection.getBoundingClientRect().top) / height)
        );
        const diff = target - curFrame;
        if (Math.abs(diff) > 0.001) {
          curFrame += diff * 0.12;
          needsMore = true;
        } else {
          curFrame = target;
        }
        frameGroup.style.transform = `translate3d(0, ${-(curFrame * 160).toFixed(1)}px, 0)`;
      }

      // Subtle background position parallax on hero banner sections
      [artisanHero, valuesSection].forEach((section) => {
        if (!section) return;
        const rect = section.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < height) {
          const p = (rect.top + rect.height / 2 - height / 2) / height;
          section.style.backgroundPosition = `50% ${(50 + p * 14).toFixed(1)}%`;
        }
      });

      rafId = needsMore ? requestAnimationFrame(tick) : null;
    };

    const schedule = () => {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
  }

  // ==========================================
  // 9. CLICK-TO-PLAY WINDOW VIDEO
  // ==========================================

  function initWindowVideo() {
    const container = $("#videoWindow");
    const video = $("#windowVideo");
    const button = $("#videoBtn");
    if (!container || !video || !button) return;

    let playing = false;

    button.addEventListener("click", async () => {
      if (playing) {
        video.pause();
        try {
          video.currentTime = 0;
        } catch (_) {}
        container.classList.remove("active");
        playing = false;
        button.textContent = "▶ Play Video";
        return;
      }

      container.classList.add("active");
      if (typeof window.loadDeferredVideo === "function") {
        await window.loadDeferredVideo(video);
      }

      try {
        await video.play();
        playing = true;
        button.textContent = "■ Stop Video";
      } catch (_) {
        container.classList.remove("active");
        button.textContent = "▶ Play Video";
      }
    });
  }

  // ==========================================
  // 10. ANIMATED BACKGROUND MARQUEE TEXT
  //     (Continuous rAF + subtle scroll velocity)
  // ==========================================

  function initBackgroundText() {
    const element = $("#bgText") || $(".bg-text");
    if (!element || reducedMotion) return;

    let frame = null;
    let visible = false;
    let offset = 0;
    let lastScrollY = window.scrollY;
    let velocity = 0;

    window.addEventListener(
      "scroll",
      () => {
        const delta = window.scrollY - lastScrollY;
        lastScrollY = window.scrollY;
        velocity = Math.max(-8, Math.min(8, delta * 0.25));
      },
      { passive: true }
    );

    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };

    const animate = () => {
      if (!visible || document.hidden) return stop();

      velocity *= 0.92;
      offset -= 0.45 + Math.abs(velocity) * 0.35;

      const wrap = Math.max(300, element.offsetWidth / 3);
      if (Math.abs(offset) > wrap) {
        offset = 0;
      }

      element.style.setProperty("--move-x", `${offset.toFixed(1)}px`);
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
  // 11. EXPERIENCE IMAGE SLIDERS
  // ==========================================

  function initExperienceSliders() {
    $$(".exp-slider").forEach((slider, sliderIdx) => {
      const images = $$("img", slider);
      if (images.length < 2) return;

      let index = images.findIndex((image) => image.classList.contains("active"));
      if (index < 0) {
        index = 0;
        images[0].classList.add("active");
      }

      let timer = null;
      let visible = false;

      const stop = () => {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
      };

      const start = () => {
        if (reducedMotion || timer !== null || !visible) return;
        const intervalMs = 5200 + (sliderIdx % 3) * 900;
        timer = window.setInterval(() => {
          if (document.hidden) return;
          images[index].classList.remove("active");
          index = (index + 1) % images.length;
          images[index].classList.add("active");
        }, intervalMs);
      };

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
            visible ? start() : stop();
          },
          { threshold: 0.05 }
        );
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
  // 12. WORKING CONTACT FORM FEEDBACK
  // ==========================================

  function initContactForms() {
    $$(".contact-form").forEach((form) => {
      let status = form.querySelector(".form-status");
      if (!status) {
        status = document.createElement("p");
        status.className = "form-status";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        form.appendChild(status);
      }

      form.addEventListener("submit", (event) => {
        event.preventDefault();

        const nameInput = form.querySelector('input[type="text"], input[name="name"]');
        const emailInput = form.querySelector('input[type="email"]');
        const msgInput = form.querySelector("textarea");

        const name = nameInput?.value.trim() || "";
        const email = emailInput?.value.trim() || "";
        const msg = msgInput?.value.trim() || "";

        if (!name || !email || !msg) {
          status.textContent = "Please complete all fields before sending.";
          status.classList.add("visible", "error");
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          status.textContent = "Please enter a valid email address.";
          status.classList.add("visible", "error");
          return;
        }

        status.classList.remove("error");
        status.textContent = `Thank you, ${name}. Your message has been prepared for our studio team.`;
        status.classList.add("visible");
        form.reset();
      });
    });
  }

  // ==========================================
  // INITIALIZE ALL FEATURES
  // ==========================================

  function init() {
    initScrollProgress();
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
    initContactForms();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
