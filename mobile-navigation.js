
/* =========================================================
   KUMBHARAM VILLAGE — MOBILE NAVIGATION
   Fixed repeated-click and blocked-link issues
========================================================= */

(() => {
  "use strict";

  function initMobileNavigation() {
    const header = document.querySelector("header.nav, .nav");

    if (!header) return;

    const navigation = header.querySelector("nav");

    if (!navigation) return;

    // Prevent duplicate initialization.
    if (header.dataset.mobileNavigationReady === "true") return;

    header.dataset.mobileNavigationReady = "true";

    const mobileQuery = window.matchMedia("(max-width: 768px)");

    navigation.id = navigation.id || "primary-navigation";
    navigation.setAttribute("aria-label", "Main navigation");

    // Create hamburger button.
    let toggle = header.querySelector(".nav-toggle");

    if (!toggle) {
      toggle = document.createElement("button");

      toggle.type = "button";
      toggle.className = "nav-toggle";

      toggle.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
      `;

      header.insertBefore(toggle, navigation);
    }

    toggle.setAttribute("aria-controls", navigation.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");

    // Create backdrop.
    let backdrop = document.querySelector(".nav-backdrop");

    if (!backdrop) {
      backdrop = document.createElement("button");

      backdrop.type = "button";
      backdrop.className = "nav-backdrop";
      backdrop.setAttribute("aria-label", "Close navigation menu");

      document.body.appendChild(backdrop);
    }

    header.classList.add("mobile-nav-ready");

    let inertTimer = null;
    let backdropTimer = null;

    const isOpen = () =>
      toggle.getAttribute("aria-expanded") === "true";


    // ==========================================
    // OPEN MENU
    // ==========================================

    function openMenu() {
      if (!mobileQuery.matches) return;

      clearTimeout(inertTimer);
      clearTimeout(backdropTimer);

      backdrop.hidden = false;
      backdrop.style.pointerEvents = "auto";

      navigation.removeAttribute("inert");
      navigation.setAttribute("aria-hidden", "false");

      header.classList.add("is-menu-open");
      document.body.classList.add("menu-open");

      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close navigation menu");

      requestAnimationFrame(() => {
        backdrop.classList.add("is-visible");
      });
    }


    // ==========================================
    // CLOSE MENU
    // ==========================================

    function closeMenu(restoreFocus = false) {
      clearTimeout(inertTimer);
      clearTimeout(backdropTimer);

      header.classList.remove("is-menu-open");
      document.body.classList.remove("menu-open");

      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");

      // Disable backdrop immediately.
      backdrop.classList.remove("is-visible");
      backdrop.style.pointerEvents = "none";

      // Do not block the link's click event.
      inertTimer = window.setTimeout(() => {
        if (!isOpen() && mobileQuery.matches) {
          navigation.setAttribute("aria-hidden", "true");
          navigation.setAttribute("inert", "");
        }
      }, 0);

      // Remove backdrop after its closing animation.
      backdropTimer = window.setTimeout(() => {
        if (!isOpen()) {
          backdrop.hidden = true;
        }
      }, 220);

      if (restoreFocus && mobileQuery.matches) {
        toggle.focus({ preventScroll: true });
      }
    }


    // ==========================================
    // INITIAL STATE
    // ==========================================

    backdrop.classList.remove("is-visible");
    backdrop.style.pointerEvents = "none";
    backdrop.hidden = true;

    if (mobileQuery.matches) {
      navigation.setAttribute("aria-hidden", "true");
      navigation.setAttribute("inert", "");
    } else {
      navigation.removeAttribute("aria-hidden");
      navigation.removeAttribute("inert");
    }


    // ==========================================
    // HAMBURGER BUTTON
    // ==========================================

    toggle.addEventListener("click", (event) => {
      event.preventDefault();

      if (isOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    });


    // ==========================================
    // BACKDROP CLICK
    // ==========================================

    backdrop.addEventListener("click", () => {
      closeMenu(true);
    });


    // ==========================================
    // NAVIGATION LINK CLICK — FIXED
    // ==========================================

    navigation.addEventListener("click", (event) => {
      const target = event.target instanceof Element
        ? event.target
        : event.target?.parentElement;

      const link = target?.closest("a[href]");

      if (!link || !mobileQuery.matches) return;

      // Do not preventDefault.
      // Browser scrolling and page navigation must continue normally.
      closeMenu(false);
    });


    // ==========================================
    // ESCAPE KEY
    // ==========================================

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) {
        closeMenu(true);
      }
    });


    // ==========================================
    // SCREEN RESIZE
    // ==========================================

    function handleBreakpointChange() {
      if (mobileQuery.matches) {
        if (!isOpen()) {
          navigation.setAttribute("aria-hidden", "true");
          navigation.setAttribute("inert", "");
        }
      } else {
        closeMenu(false);

        clearTimeout(inertTimer);

        navigation.removeAttribute("aria-hidden");
        navigation.removeAttribute("inert");

        backdrop.hidden = true;
        backdrop.style.pointerEvents = "none";
      }
    }

    if (typeof mobileQuery.addEventListener === "function") {
      mobileQuery.addEventListener("change", handleBreakpointChange);
    } else {
      mobileQuery.addListener(handleBreakpointChange);
    }


    // ==========================================
    // BROWSER BACK / FORWARD
    // ==========================================

    window.addEventListener("pageshow", () => {
      closeMenu(false);
      handleBreakpointChange();
    });

    handleBreakpointChange();
  }


  // ==========================================
  // INITIALIZE
  // ==========================================

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initMobileNavigation,
      { once: true }
    );
  } else {
    initMobileNavigation();
  }

})();
