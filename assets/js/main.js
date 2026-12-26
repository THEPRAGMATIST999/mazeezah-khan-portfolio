/* ==========================================================================
   Mazeezah Khan · Portfolio Interactive Enhancements
   Vanilla ES Module · Progressive Enhancement · Reduced-Motion Safe
   ========================================================================== */

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isFinePointer = () =>
  window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function init() {
  document.documentElement.classList.add("js-ready");

  initHeaderSurface();
  initMobileMenu();
  initReveals();
  initPhilosophyWords();
  initCountUps();
  initStripMarquee();
  initSelectedScenesParallax();
  initDraggableRails();
  initPointerBadge();
  initFaq();
  initFooterSignature();
  initProjectFilters();
  initDrawingViewer();
  initContactForm();
  initFragmentFocus();
}

/* --------------------------------------------------------------------------
   1. Header Surface Contrast Switching (Dark Photography/Burgundy vs Ivory)
   -------------------------------------------------------------------------- */
function initHeaderSurface() {
  const header = document.querySelector(".site-header");
  const blurBar = document.querySelector(".header-blur");
  if (!header) return;

  const sections = Array.from(document.querySelectorAll("[data-surface]"));
  if (!sections.length) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const probeY = Math.min(52, Math.max(32, header.getBoundingClientRect().height * 0.5));
    let activeSurface = sections[0].getAttribute("data-surface") || "light";

    for (const sec of sections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= probeY && r.bottom > probeY) {
        activeSurface = sec.getAttribute("data-surface") || "light";
        break;
      }
    }

    const useLightText = activeSurface === "dark";
    header.classList.toggle("is-light", useLightText);
    header.classList.toggle("is-dark", !useLightText);
    if (blurBar) blurBar.classList.toggle("is-dark", useLightText);
  };

  const schedule = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("hashchange", schedule);
  window.addEventListener("pageshow", update);
}

/* --------------------------------------------------------------------------
   2. Accessible Mobile Navigation Overlay
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  const closeBtn = menu.querySelector(".mobile-menu__close");
  const links = Array.from(menu.querySelectorAll("a"));
  let lastFocused = null;

  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);

    if (open) {
      lastFocused = document.activeElement;
      if (closeBtn) closeBtn.focus();
    } else if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.contains("is-open");
    setOpen(!isOpen);
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => setOpen(false));
  }

  links.forEach((a) => {
    a.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      e.preventDefault();
      setOpen(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1080 && menu.classList.contains("is-open")) {
      setOpen(false);
    }
  });
}

/* --------------------------------------------------------------------------
   3. Hero & Scroll Entrance Reveals (Single Reveal, Never Blocks Content)
   -------------------------------------------------------------------------- */
function initReveals() {
  const heroItems = Array.from(document.querySelectorAll("[data-hero-reveal]"));
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));

  if (prefersReducedMotion()) {
    heroItems.forEach((el) => el.classList.add("is-visible"));
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  // Hero elements rise cleanly right after initial paint (image visible first)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      heroItems.forEach((el, idx) => {
        el.style.setProperty("--reveal-delay", `${idx * 90}ms`);
        el.classList.add("is-visible");
      });
    });
  });

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
  );

  revealItems.forEach((el) => io.observe(el));

  // Failsafe: ensure above-fold items never stay hidden
  setTimeout(() => {
    revealItems.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.1) {
        el.classList.add("is-visible");
      }
    });
  }, 600);
}

/* --------------------------------------------------------------------------
   4. Philosophy Word-by-Word Scroll Opacity Reveal (0.27 -> 1.0)
   -------------------------------------------------------------------------- */
function initPhilosophyWords() {
  const el = document.querySelector("[data-word-reveal]");
  if (!el) return;

  const rawText = el.textContent.trim();
  const words = rawText.split(/\s+/);
  el.setAttribute("aria-label", rawText);
  el.innerHTML = words
    .map((w) => `<span class="philosophy-word" aria-hidden="true">${w}</span>`)
    .join(" ");

  const spans = Array.from(el.querySelectorAll(".philosophy-word"));
  if (prefersReducedMotion()) {
    spans.forEach((s) => (s.style.opacity = "1"));
    return;
  }

  const lastOpacities = new Array(spans.length).fill(-1);
  let ticking = false;

  const update = () => {
    ticking = false;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const startY = vh * 0.82;
    const endY = vh * 0.14;
    const progress = clamp((startY - rect.top) / Math.max(1, startY - endY), 0, 1);
    const n = spans.length;

    for (let i = 0; i < n; i++) {
      const val = Number((0.27 + 0.73 * clamp(progress * n - i, 0, 1)).toFixed(3));
      if (val !== lastOpacities[i]) {
        lastOpacities[i] = val;
        spans[i].style.opacity = String(val);
      }
    }
  };

  const schedule = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

/* --------------------------------------------------------------------------
   5. Genuine Metric Count-Ups (Years Remain Static!)
   -------------------------------------------------------------------------- */
function initCountUps() {
  const els = Array.from(document.querySelectorAll("[data-count-target]"));
  if (!els.length || prefersReducedMotion()) return;

  const animate = (el) => {
    const target = parseInt(el.getAttribute("data-count-target"), 10);
    const pad = parseInt(el.getAttribute("data-count-pad") || "0", 10);
    if (!Number.isFinite(target)) return;

    const start = performance.now();
    const duration = 900;

    const step = (now) => {
      const p = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(eased * target);
      el.textContent = pad > 0 ? String(val).padStart(pad, "0") : String(val);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  els.forEach((el) => io.observe(el));
}

/* --------------------------------------------------------------------------
   6. Burgundy Moving Strip Marquee (Seamless rAF, Pauses Offscreen)
   -------------------------------------------------------------------------- */
function initStripMarquee() {
  const band = document.querySelector("[data-strip]");
  if (!band || prefersReducedMotion()) return;

  const track = band.querySelector(".strip-track");
  const firstRun = band.querySelector(".strip-run");
  if (!track || !firstRun) return;

  let offset = 0;
  let cycleWidth = 0;
  let visible = false;
  let lastTs = 0;
  const speed = 38; // px per second

  const measure = () => {
    cycleWidth = firstRun.getBoundingClientRect().width;
  };

  const tick = (ts) => {
    if (visible && !document.hidden && cycleWidth > 0) {
      if (lastTs) {
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        offset = (offset + speed * dt) % cycleWidth;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      lastTs = ts;
    } else {
      lastTs = 0;
    }
    requestAnimationFrame(tick);
  };

  measure();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measure);
  }
  window.addEventListener("resize", measure, { passive: true });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(band);
  } else {
    visible = true;
  }

  requestAnimationFrame(tick);
}

/* --------------------------------------------------------------------------
   7. Home Selected Project Scenes Parallax (Clamped Background + Inset)
   -------------------------------------------------------------------------- */
function initSelectedScenesParallax() {
  const scenes = Array.from(document.querySelectorAll(".scene-card"));
  if (!scenes.length || prefersReducedMotion()) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 900;

    for (const scene of scenes) {
      const r = scene.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue;

      const progress = clamp((vh - r.top) / (vh + r.height), 0, 1);
      const centered = (progress - 0.5) * 2; // -1 .. +1

      const bg = scene.querySelector(".scene-card__bg");
      if (bg) {
        // Max travel clamped to +/- 14% of scene height (well inside 25% top/bottom bleed)
        const maxTravel = Math.min(130, r.height * 0.14);
        const y = centered * maxTravel;
        bg.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }

      const insetImg = scene.querySelector(".scene-panel__inset:not(.scene-panel__inset--contain) img");
      if (insetImg) {
        const insetY = centered * 44; // well inside 52px overscan top/bottom
        insetImg.style.transform = `translate3d(0, ${insetY.toFixed(1)}px, 0)`;
      }
    }
  };

  const schedule = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

/* --------------------------------------------------------------------------
   8. Draggable Looping Highlights Rail (Pointer Capture + 6px Threshold)
   -------------------------------------------------------------------------- */
function initDraggableRails() {
  const rails = Array.from(document.querySelectorAll("[data-rail]"));
  if (!rails.length) return;

  rails.forEach((section) => {
    const viewport = section.querySelector(".rail-viewport");
    const track = section.querySelector(".rail-track");
    const pauseBtn = section.querySelector("[data-rail-pause]");
    const prevBtn = section.querySelector("[data-rail-prev]");
    const nextBtn = section.querySelector("[data-rail-next]");
    if (!viewport || !track) return;

    if (prefersReducedMotion()) {
      if (pauseBtn) pauseBtn.style.display = "none";
      if (prevBtn) prevBtn.addEventListener("click", () => viewport.scrollBy({ left: -340, behavior: "auto" }));
      if (nextBtn) nextBtn.addEventListener("click", () => viewport.scrollBy({ left: 340, behavior: "auto" }));
      return;
    }

    const originals = Array.from(track.children);
    const gap = 15;
    let cycleWidth = 0;
    let offset = 0;
    let visible = false;
    let userPaused = false;
    let hovered = false;
    let focused = false;
    let dragging = false;
    let pointerDown = false;
    let draggedBeyondThreshold = false;
    let startX = 0;
    let startOffset = 0;
    let lastTs = 0;
    const speed = 26;

    const measure = () => {
      if (!originals.length) return;
      let total = 0;
      originals.forEach((card) => {
        total += card.getBoundingClientRect().width + gap;
      });
      cycleWidth = total;
    };

    const normalize = (val) => {
      if (cycleWidth <= 0) return 0;
      let m = val % cycleWidth;
      if (m < 0) m += cycleWidth;
      return m;
    };

    const apply = () => {
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    };

    const stepBy = (delta) => {
      measure();
      offset = normalize(offset + delta);
      apply();
    };

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        userPaused = !userPaused;
        pauseBtn.setAttribute("aria-pressed", String(userPaused));
        pauseBtn.setAttribute("aria-label", userPaused ? "Resume highlights carousel" : "Pause highlights carousel");
        pauseBtn.textContent = userPaused ? "Play" : "Pause";
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", () => stepBy(-364));
    if (nextBtn) nextBtn.addEventListener("click", () => stepBy(364));

    viewport.addEventListener("mouseenter", () => { hovered = true; });
    viewport.addEventListener("mouseleave", () => { hovered = false; });
    viewport.addEventListener("focusin", () => { focused = true; });
    viewport.addEventListener("focusout", () => { focused = false; });

    viewport.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(364);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-364);
      }
    });

    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      measure();
      pointerDown = true;
      dragging = false;
      draggedBeyondThreshold = false;
      startX = e.clientX;
      startOffset = offset;
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!pointerDown) return;
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) > 6) {
        dragging = true;
        draggedBeyondThreshold = true;
        viewport.classList.add("is-dragging");
        try { viewport.setPointerCapture(e.pointerId); } catch {}
      }
      if (dragging) {
        offset = normalize(startOffset - dx);
        apply();
      }
    });

    const endDrag = (e) => {
      if (!pointerDown) return;
      pointerDown = false;
      if (dragging) {
        dragging = false;
        viewport.classList.remove("is-dragging");
        try {
          if (viewport.hasPointerCapture(e.pointerId)) {
            viewport.releasePointerCapture(e.pointerId);
          }
        } catch {}
      }
      setTimeout(() => { draggedBeyondThreshold = false; }, 60);
    };

    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);

    // Prevent link navigation ONLY after an actual drag gesture (> 6px)
    viewport.addEventListener(
      "click",
      (e) => {
        if (draggedBeyondThreshold) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    const tick = (ts) => {
      if (visible && !document.hidden && !userPaused && !hovered && !focused && !dragging && cycleWidth > 0) {
        if (lastTs) {
          const dt = Math.min(0.05, (ts - lastTs) / 1000);
          offset = normalize(offset + speed * dt);
          apply();
        }
        lastTs = ts;
      } else {
        lastTs = 0;
      }
      requestAnimationFrame(tick);
    };

    measure();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }
    window.addEventListener("resize", measure, { passive: true });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => { visible = entries[0].isIntersecting; },
        { rootMargin: "100px 0px" }
      );
      io.observe(section);
    } else {
      visible = true;
    }

    requestAnimationFrame(tick);
  });
}

/* --------------------------------------------------------------------------
   9. Fine-Pointer Translucent "View" / "Drag" Cursor Label
   -------------------------------------------------------------------------- */
function initPointerBadge() {
  if (!isFinePointer() || prefersReducedMotion()) return;
  const targets = document.querySelectorAll("[data-cursor]");
  if (!targets.length) return;

  const badge = document.createElement("div");
  badge.className = "pointer-badge";
  badge.setAttribute("aria-hidden", "true");
  document.body.appendChild(badge);

  let visible = false;
  let mx = -100;
  let my = -100;
  let rafPending = false;

  const render = () => {
    rafPending = false;
    badge.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%) scale(${visible ? 1 : 0.92})`;
  };

  const hide = () => {
    if (!visible) return;
    visible = false;
    badge.classList.remove("is-visible");
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(render);
    }
  };

  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") {
        hide();
        return;
      }
      mx = e.clientX;
      my = e.clientY;
      const target = e.target && e.target.closest ? e.target.closest("[data-cursor]") : null;
      if (target) {
        const label = target.getAttribute("data-cursor");
        if (badge.textContent !== label) badge.textContent = label;
        if (!visible) {
          visible = true;
          badge.classList.add("is-visible");
        }
      } else {
        hide();
      }
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(render);
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  window.addEventListener("scroll", hide, { passive: true });
  window.addEventListener("touchstart", hide, { passive: true });
}

/* --------------------------------------------------------------------------
   10. Shared FAQ Multi-Open Accessible Disclosures
   -------------------------------------------------------------------------- */
function initFaq() {
  const triggers = Array.from(document.querySelectorAll(".faq-trigger"));
  if (!triggers.length) return;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.classList.toggle("is-open", !expanded);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   11. Footer Signature Exact Fit (ResizeObserver + Font Load, No Stretching)
   -------------------------------------------------------------------------- */
function initFooterSignature() {
  const wrap = document.querySelector(".site-footer__signature-wrap");
  const sig = document.querySelector(".site-footer__signature");
  if (!wrap || !sig) return;

  const fit = () => {
    const avail = wrap.clientWidth;
    if (avail <= 0) return;
    // Measure unstretched inline-block text run at 100px reference size
    sig.style.fontSize = "100px";
    const measured = sig.getBoundingClientRect().width;
    if (measured > 0) {
      const target = clamp((avail / measured) * 100 * 0.992, 34, 280);
      sig.style.fontSize = `${target.toFixed(1)}px`;
    }
  };

  fit();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fit);
  }
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
  } else {
    window.addEventListener("resize", fit, { passive: true });
  }
}

/* --------------------------------------------------------------------------
   12. Projects Index Category Filtering (Query Param + Back Restoration)
   -------------------------------------------------------------------------- */
function initProjectFilters() {
  const bar = document.querySelector("[data-filter-bar]");
  if (!bar) return;

  const buttons = Array.from(bar.querySelectorAll("[data-filter]"));
  const tiles = Array.from(document.querySelectorAll(".project-tile[data-category]"));
  const emptyBox = document.querySelector("[data-filter-empty]");
  const resetBtn = document.querySelector("[data-filter-reset]");

  const applyFilter = (category, updateUrl = true) => {
    const norm = (category || "All").toLowerCase();
    let visibleCount = 0;

    buttons.forEach((btn) => {
      const val = (btn.getAttribute("data-filter") || "All").toLowerCase();
      btn.setAttribute("aria-pressed", String(val === norm));
    });

    tiles.forEach((tile) => {
      const cat = (tile.getAttribute("data-category") || "").toLowerCase();
      const match = norm === "all" || cat === norm;
      tile.classList.toggle("is-hidden", !match);
      if (match) visibleCount++;
    });

    if (emptyBox) {
      emptyBox.classList.toggle("is-visible", visibleCount === 0);
    }

    if (updateUrl && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (norm === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", norm);
      }
      window.history.replaceState(null, "", url.toString());
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.getAttribute("data-filter"), true);
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => applyFilter("All", true));
  }

  const readFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    if (cat && ["internship", "academic"].includes(cat.toLowerCase())) {
      applyFilter(cat, false);
    } else {
      applyFilter("All", false);
    }
  };

  readFromUrl();
  window.addEventListener("popstate", readFromUrl);
  window.addEventListener("pageshow", readFromUrl);
}

/* --------------------------------------------------------------------------
   13. Accessible High-Resolution Technical Drawing Viewer
   -------------------------------------------------------------------------- */
function initDrawingViewer() {
  const triggers = Array.from(document.querySelectorAll("[data-viewer-open]"));
  if (!triggers.length) return;

  const dialog = document.createElement("div");
  dialog.className = "viewer-dialog";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-hidden", "true");
  dialog.setAttribute("aria-labelledby", "viewer-title");
  dialog.innerHTML = `
    <div class="viewer-dialog__bar">
      <div class="viewer-dialog__title" id="viewer-title">Drawing inspection</div>
      <div class="viewer-dialog__controls">
        <button type="button" class="viewer-btn" data-v-out aria-label="Zoom out">− Zoom out</button>
        <span class="viewer-zoom-readout" data-v-readout aria-live="polite">100%</span>
        <button type="button" class="viewer-btn" data-v-in aria-label="Zoom in">+ Zoom in</button>
        <button type="button" class="viewer-btn" data-v-fit>Fit</button>
        <button type="button" class="viewer-btn" data-v-reset>Reset</button>
        <button type="button" class="viewer-btn viewer-btn--close" data-v-close>Close</button>
      </div>
    </div>
    <div class="viewer-dialog__stage" data-v-stage>
      <div class="viewer-dialog__status" data-v-status>Loading full resolution…</div>
    </div>
    <div class="viewer-dialog__caption">
      <div data-v-caption></div>
      <div class="viewer-dialog__hint">Scroll or use + / − to zoom · Drag to pan · Esc to close</div>
    </div>
  `;
  document.body.appendChild(dialog);

  const titleEl = dialog.querySelector("#viewer-title");
  const stage = dialog.querySelector("[data-v-stage]");
  let img = null;
  const statusEl = dialog.querySelector("[data-v-status]");
  const captionEl = dialog.querySelector("[data-v-caption]");
  const readoutEl = dialog.querySelector("[data-v-readout]");
  const btnIn = dialog.querySelector("[data-v-in]");
  const btnOut = dialog.querySelector("[data-v-out]");
  const btnFit = dialog.querySelector("[data-v-fit]");
  const btnReset = dialog.querySelector("[data-v-reset]");
  const btnClose = dialog.querySelector("[data-v-close]");

  let scale = 1;
  let tx = 0;
  let ty = 0;
  let lastTrigger = null;
  let savedScrollY = 0;
  let panning = false;
  let panStartX = 0;
  let panStartY = 0;
  let panOriginX = 0;
  let panOriginY = 0;
  let pinchStartDist = 0;
  let pinchStartScale = 1;

  const applyTransform = () => {
    if (img) img.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    readoutEl.textContent = `${Math.round(scale * 100)}%`;
  };

  const resetView = () => {
    scale = 1;
    tx = 0;
    ty = 0;
    applyTransform();
  };

  const zoomBy = (factor) => {
    const next = clamp(scale * factor, 0.5, 6);
    if (next <= 1) {
      tx = 0;
      ty = 0;
    }
    scale = next;
    applyTransform();
  };

  const openViewer = (trigger) => {
    lastTrigger = trigger;
    savedScrollY = window.scrollY;

    const fullSrc = trigger.getAttribute("data-full") || trigger.getAttribute("href");
    const previewSrc = trigger.getAttribute("data-preview") || fullSrc;
    const title = trigger.getAttribute("data-title") || "Architectural drawing";
    const caption = trigger.getAttribute("data-caption") || "";
    const alt = trigger.getAttribute("data-alt") || title;
    const isPhoto = trigger.getAttribute("data-kind") === "render";

    titleEl.textContent = title;
    captionEl.innerHTML = caption;
    if (!img) {
      img = document.createElement("img");
      img.className = "viewer-dialog__img";
      stage.appendChild(img);
    }
    img.alt = alt;
    img.classList.toggle("viewer-dialog__img--photo", isPhoto);
    resetView();

    // Show preview instantly while loading full-res file on demand
    img.src = previewSrc;
    if (fullSrc && fullSrc !== previewSrc) {
      statusEl.classList.add("is-visible");
      const loader = new Image();
      loader.onload = () => {
        if (dialog.classList.contains("is-open")) {
          img.src = fullSrc;
          statusEl.classList.remove("is-visible");
        }
      };
      loader.onerror = () => statusEl.classList.remove("is-visible");
      loader.src = fullSrc;
    } else {
      statusEl.classList.remove("is-visible");
    }

    dialog.classList.add("is-open");
    dialog.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    btnClose.focus();
  };

  const closeViewer = () => {
    if (!dialog.classList.contains("is-open")) return;
    dialog.classList.remove("is-open");
    dialog.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    window.scrollTo({ top: savedScrollY, behavior: "instant" });
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus({ preventScroll: true });
    }
  };

  triggers.forEach((tr) => {
    tr.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openViewer(tr);
    });
  });

  btnIn.addEventListener("click", () => zoomBy(1.35));
  btnOut.addEventListener("click", () => zoomBy(1 / 1.35));
  btnFit.addEventListener("click", resetView);
  btnReset.addEventListener("click", resetView);
  btnClose.addEventListener("click", closeViewer);

  stage.addEventListener("wheel", (e) => {
    if (!dialog.classList.contains("is-open")) return;
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1.18 : 1 / 1.18);
  }, { passive: false });

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    panning = true;
    panStartX = e.clientX;
    panStartY = e.clientY;
    panOriginX = tx;
    panOriginY = ty;
    stage.classList.add("is-panning");
    try { stage.setPointerCapture(e.pointerId); } catch {}
  });

  stage.addEventListener("pointermove", (e) => {
    if (!panning) return;
    tx = panOriginX + (e.clientX - panStartX);
    ty = panOriginY + (e.clientY - panStartY);
    applyTransform();
  });

  const endPan = (e) => {
    if (!panning) return;
    panning = false;
    stage.classList.remove("is-panning");
    try {
      if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    } catch {}
  };
  stage.addEventListener("pointerup", endPan);
  stage.addEventListener("pointercancel", endPan);

  // Two-finger touch pinch zoom
  stage.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      panning = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist = Math.hypot(dx, dy);
      pinchStartScale = scale;
    }
  }, { passive: true });

  stage.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2 && pinchStartDist > 0) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      scale = clamp(pinchStartScale * (dist / pinchStartDist), 0.5, 6);
      applyTransform();
    }
  }, { passive: false });

  document.addEventListener("keydown", (e) => {
    if (!dialog.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeViewer();
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomBy(1.25);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      zoomBy(1 / 1.25);
    } else if (e.key === "0") {
      e.preventDefault();
      resetView();
    } else if (e.key === "ArrowLeft") {
      tx += 60; applyTransform();
    } else if (e.key === "ArrowRight") {
      tx -= 60; applyTransform();
    } else if (e.key === "ArrowUp") {
      ty += 60; applyTransform();
    } else if (e.key === "ArrowDown") {
      ty -= 60; applyTransform();
    }
  });
}

/* --------------------------------------------------------------------------
   14. Contact Form Validation, Encoded Email Draft & Copy Email
   -------------------------------------------------------------------------- */
function initContactForm() {
  const copyBtn = document.querySelector("[data-copy-email]");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-copy-email") || "";
      const feedback = document.querySelector("[data-copy-feedback]");
      try {
        await navigator.clipboard.writeText(email);
        if (feedback) feedback.textContent = "Email address copied.";
      } catch {
        const tmp = document.createElement("textarea");
        tmp.value = email;
        tmp.style.position = "fixed";
        tmp.style.opacity = "0";
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
        if (feedback) feedback.textContent = "Email address copied.";
      }
      setTimeout(() => {
        if (feedback) feedback.textContent = "";
      }, 3500);
    });
  }

  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const statusBox = form.querySelector("[data-form-status]");
  const recipient = form.getAttribute("data-recipient") || "";
  const reqMsg = form.getAttribute("data-msg-required") || "Please complete this field.";
  const emailMsg = form.getAttribute("data-msg-email") || "Please enter a valid email address.";
  const draftHint = form.getAttribute("data-msg-draft-hint") || "";
  const draftFallback = form.getAttribute("data-msg-draft-fallback") || "";

  const clearFieldError = (input) => {
    const wrap = input.closest(".field");
    if (!wrap) return;
    wrap.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    const err = wrap.querySelector(".field__error");
    if (err) err.textContent = "";
  };

  form.querySelectorAll("input, select, textarea").forEach((el) => {
    el.addEventListener("input", () => clearFieldError(el));
    el.addEventListener("change", () => clearFieldError(el));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameEl = form.querySelector("#contact-name");
    const emailEl = form.querySelector("#contact-email");
    const enquiryEl = form.querySelector("#contact-enquiry");
    const projectEl = form.querySelector("#contact-project");
    const msgEl = form.querySelector("#contact-message");

    const fields = [nameEl, emailEl, enquiryEl, msgEl];
    let firstInvalid = null;

    const setErr = (input, msg) => {
      const wrap = input.closest(".field");
      if (wrap) {
        wrap.classList.add("has-error");
        const err = wrap.querySelector(".field__error");
        if (err) err.textContent = msg;
      }
      input.setAttribute("aria-invalid", "true");
      if (!firstInvalid) firstInvalid = input;
    };

    fields.forEach((f) => f && clearFieldError(f));

    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const enquiry = enquiryEl.value.trim();
    const project = projectEl ? projectEl.value.trim() : "";
    const message = msgEl.value.trim();

    if (!name) setErr(nameEl, reqMsg);
    if (!email) {
      setErr(emailEl, reqMsg);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setErr(emailEl, emailMsg);
    }
    if (!enquiry) setErr(enquiryEl, reqMsg);
    if (!message) setErr(msgEl, reqMsg);

    if (firstInvalid) {
      firstInvalid.focus();
      if (statusBox) {
        statusBox.classList.remove("is-visible");
        statusBox.textContent = "";
      }
      return;
    }

    const subjectParts = [enquiry];
    if (project) subjectParts.push(project);
    const subject = `${subjectParts.join(" — ")} · Portfolio Enquiry`;
    const bodyLines = [
      `Name: ${name}`,
      `Reply email: ${email}`,
      `Enquiry type: ${enquiry}`,
      project ? `Project of interest: ${project}` : null,
      "",
      message
    ].filter((line) => line !== null);

    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

    if (statusBox) {
      statusBox.textContent = `${draftHint} ${draftFallback}`;
      statusBox.classList.add("is-visible");
    }

    window.location.href = mailto;
  });
}

/* --------------------------------------------------------------------------
   15. Accessible Fragment Jump & Focus Restoration (e.g. #wo-furniture)
   -------------------------------------------------------------------------- */
function initFragmentFocus() {
  const focusTarget = (hash) => {
    if (!hash || hash.length < 2) return;
    const id = decodeURIComponent(hash.slice(1));
    const el = document.getElementById(id);
    if (!el) return;
    if (!el.hasAttribute("tabindex")) {
      el.setAttribute("tabindex", "-1");
    }
    el.focus({ preventScroll: true });
  };

  window.addEventListener("hashchange", () => focusTarget(window.location.hash));
  if (window.location.hash) {
    setTimeout(() => focusTarget(window.location.hash), 250);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
