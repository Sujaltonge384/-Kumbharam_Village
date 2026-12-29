/* =========================================================
   KUMBHARAM VILLAGE — CRAFT TIMELINE SVG CONTROLLER
   Draws a single smooth continuous bezier path connecting
   the intro anchor through every step node, animated via
   damped requestAnimationFrame motion frames.
========================================================= */

(() => {
  "use strict";

  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  function initCraftTimeline() {
    const container = document.querySelector(".craft-timeline-inner");
    const svg = document.getElementById("craftSvgLayer");
    const bgPath = document.getElementById("craftCurveBg");
    const progressPath = document.getElementById("craftCurveProgress");
    const bead = document.getElementById("craftCurveBead");
    const introAnchor = document.querySelector(".timeline-intro-anchor");
    const rows = [...document.querySelectorAll(".timeline-row")];
    const nodes = rows
      .map((row) => row.querySelector(".timeline-node"))
      .filter(Boolean);

    if (!container || !svg || !bgPath || !progressPath || !introAnchor || !nodes.length) {
      return;
    }

    let pathLength = 1;
    let nodeThresholds = [];
    let currentProgress = reducedMotion ? 1 : 0;
    let targetProgress = reducedMotion ? 1 : 0;
    let rafId = null;

    function centerOf(el, refRect) {
      const r = el.getBoundingClientRect();
      return {
        x: r.left - refRect.left + r.width / 2,
        y: r.top - refRect.top + r.height / 2
      };
    }

    function buildPath() {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      svg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
      svg.setAttribute("width", String(rect.width));
      svg.setAttribute("height", String(rect.height));

      const isMobile = window.innerWidth <= 992;
      const startPt = centerOf(introAnchor, rect);
      const nodePts = nodes.map((node) => centerOf(node, rect));

      let d = `M ${startPt.x.toFixed(1)} ${startPt.y.toFixed(1)}`;

      if (isMobile) {
        // Clean vertical gold thread connecting mobile left-aligned step nodes
        const railX = nodePts[0].x;
        d = `M ${railX.toFixed(1)} ${startPt.y.toFixed(1)}`;
        nodePts.forEach((pt) => {
          d += ` L ${railX.toFixed(1)} ${pt.y.toFixed(1)}`;
        });
        // Subtle tail below last step
        d += ` L ${railX.toFixed(1)} ${(nodePts[nodePts.length - 1].y + 42).toFixed(1)}`;
      } else {
        // Flowing sinusoidal S-curve weaving organically between left/right steps
        const pts = [startPt, ...nodePts];
        const amp = Math.min(110, rect.width * 0.085);

        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          const midY = (p0.y + p1.y) / 2;
          const dir = i % 2 === 0 ? -1 : 1;
          const c1x = p0.x + dir * amp;
          const c2x = p1.x + dir * amp;
          d += ` C ${c1x.toFixed(1)} ${midY.toFixed(1)}, ${c2x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
        }

        // Elegant tapered tail beneath final node
        const last = nodePts[nodePts.length - 1];
        d += ` C ${(last.x - 16).toFixed(1)} ${(last.y + 40).toFixed(1)}, ${(last.x + 16).toFixed(1)} ${(last.y + 62).toFixed(1)}, ${last.x.toFixed(1)} ${(last.y + 84).toFixed(1)}`;
      }

      bgPath.setAttribute("d", d);
      progressPath.setAttribute("d", d);

      pathLength = progressPath.getTotalLength() || 1;
      progressPath.style.strokeDasharray = `${pathLength}`;

      // Map each node's Y position to a normalized threshold along the path
      const totalY = Math.max(1, nodePts[nodePts.length - 1].y - startPt.y);
      nodeThresholds = nodePts.map((pt) =>
        Math.max(0.02, Math.min(0.98, (pt.y - startPt.y) / totalY * 0.94))
      );

      applyDraw(currentProgress);
    }

    function applyDraw(progress) {
      const clamped = Math.max(0, Math.min(1, progress));
      progressPath.style.strokeDashoffset = `${pathLength * (1 - clamped)}`;

      if (bead) {
        if (clamped > 0.005 && clamped < 0.999) {
          const pt = progressPath.getPointAtLength(pathLength * clamped);
          bead.setAttribute("cx", pt.x.toFixed(1));
          bead.setAttribute("cy", pt.y.toFixed(1));
          bead.classList.add("visible");
        } else if (clamped >= 0.999) {
          const pt = progressPath.getPointAtLength(pathLength);
          bead.setAttribute("cx", pt.x.toFixed(1));
          bead.setAttribute("cy", pt.y.toFixed(1));
          bead.classList.add("visible");
        } else {
          bead.classList.remove("visible");
        }
      }

      rows.forEach((row, i) => {
        row.classList.toggle("is-reached", clamped >= (nodeThresholds[i] ?? 1));
      });
    }

    function computeTarget() {
      if (reducedMotion) {
        targetProgress = 1;
        return;
      }

      const startRect = introAnchor.getBoundingClientRect();
      const endRect = nodes[nodes.length - 1].getBoundingClientRect();
      const focusLine = window.innerHeight * 0.62;
      const totalSpan = Math.max(1, endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2));
      const traveled = focusLine - (startRect.top + startRect.height / 2);

      targetProgress = Math.max(0, Math.min(1, traveled / (totalSpan * 1.04)));
    }

    function tick() {
      computeTarget();
      const diff = targetProgress - currentProgress;

      if (Math.abs(diff) > 0.0008) {
        currentProgress += diff * 0.14; // Smooth damped motion frame
        applyDraw(currentProgress);
        rafId = requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
        applyDraw(currentProgress);
        rafId = null;
      }
    }

    function scheduleFrame() {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    }

    let resizeTimer = null;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildPath();
        scheduleFrame();
      }, 90);
    }

    buildPath();
    scheduleFrame();

    window.addEventListener("scroll", scheduleFrame, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", () => {
      buildPath();
      scheduleFrame();
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        buildPath();
        scheduleFrame();
      });
    }

    // Rebuild if lazy images alter layout height
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => {
        buildPath();
        scheduleFrame();
      });
      ro.observe(container);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCraftTimeline, { once: true });
  } else {
    initCraftTimeline();
  }
})();
