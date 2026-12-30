/* Product page: Store.pages.product(product, section).
   Heading with breadcrumb and status badge; a media carousel (big slide with arrows, counter,
   caption and a thumbnail strip; swipe, ← →; a click on a picture opens the viewer, which flips
   through the same pictures and keeps the carousel in step); the purchase panel (right
   column, first on phones) with period selection; under both, full width, a "Features |
   Requirements" switch that expands one block at a time (a link with #product=…&section=… opens
   and scrolls to that block once; the switch itself leaves the address alone). Features: the
   total and a search field, the sections on the left (all or one), rows "name | description" on
   the right; an item written "Name — description" is split there.
   Empty parts are left out: no carousel without media, a tab only for a block with content;
   without media the heading moves into the left column next to the purchase panel. */
(function () {
  "use strict";

  const Store = window.Store;
  if (!Store) return;

  const { esc, ui, tr, trList } = Store;

  const PANELS = ["features", "requirements"];
  const PANEL_IDS = { features: "product-features", requirements: "product-requirements" };
  const DEFAULT_PANEL = "features"; // open when the page loads; null = both start closed
  // The search field shows from this many features on.
  const SEARCH_FROM = 8;
  // "Name — description": a dash with spaces round it (em, en or hyphen) splits a feature item.
  const FEATURE_SPLIT = /\s+[—–-]\s+/;
  // One slow-in / slow-out curve for page scrolls and the block switch.
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const EASE = "cubic-bezier(.65,0,.35,1)";

  /* ---------------------------------------------------------------- state */

  let product = null; // product on screen
  let selected = -1; // index of the chosen offer in product.offers
  let preferredPeriod = "1"; // last chosen period, reused on the next product that offers it
  let panels = []; // blocks this product has content for, in PANELS order
  let openPanel = null; // "features" | "requirements" | null
  let slide = 0; // carousel position
  let featureFilter = "all"; // "all" or the index of the one feature section shown

  let scrollFrame = 0; // running page scroll (rAF id)
  let scrollLocked = false;
  let panelAnimation = null;

  /* -------------------------------------------------------------- helpers */

  const html = document.documentElement;
  const main = () => Store.main;
  const sections = () => Store.data.settings.sections;
  const reduced = () => Store.reducedMotion();

  // Programmatic scrolling must not pick up html { scroll-behavior: smooth }.
  function lockScroll() {
    if (scrollLocked) return;
    scrollLocked = true;
    html.style.scrollBehavior = "auto";
  }

  function unlockScroll() {
    if (!scrollLocked || scrollFrame) return;
    scrollLocked = false;
    html.style.scrollBehavior = "";
  }

  function setScrollTop(y) {
    (document.scrollingElement || html).scrollTop = y;
  }

  // Layout position (ignores the reveal transform).
  function documentTop(el) {
    let top = 0;
    for (let node = el; node; node = node.offsetParent) top += node.offsetTop || 0;
    return top;
  }

  // Distance from the viewport top at which a scrolled-to block should land: below the header.
  function anchorOffset() {
    const topbar = document.querySelector(".topbar");
    return Math.round((topbar ? topbar.getBoundingClientRect().height : 90) + 12);
  }

  // Drops "&section=…" from the address once the link has been followed (see afterRender).
  function clearSectionHash() {
    if (!product) return;
    const next = Store.href.product(product.id);
    if (window.location.hash === next) return;
    try {
      history.replaceState(null, "", next); // no hashchange, so no re-render
    } catch (e) {
      /* history unavailable (sandboxed frame) — the address bar simply isn't updated */
    }
  }

  // Eased page scroll towards targetTop(); re-read every frame (lazy images may move it).
  function animateScroll(targetTop) {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    lockScroll();
    const start = window.scrollY;
    const distance = targetTop() - start;
    if (reduced() || Math.abs(distance) < 2) {
      setScrollTop(start + distance);
      unlockScroll();
      return;
    }
    const duration = Math.min(860, Math.max(520, 420 + Math.abs(distance) * 0.18));
    const began = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - began) / duration);
      setScrollTop(Math.round(start + (targetTop() - start) * easeInOut(progress)));
      if (progress < 1) {
        scrollFrame = requestAnimationFrame(step);
        return;
      }
      scrollFrame = 0;
      unlockScroll();
    };
    scrollFrame = requestAnimationFrame(step);
  }

  const scrollToElement = (el) => {
    if (el && el.isConnected) animateScroll(() => Math.max(0, Math.round(documentTop(el) - anchorOffset())));
  };

  /* -------------------------------------------------------------- carousel */

  const carouselEl = () => (main() ? main().querySelector("[data-carousel]") : null);

  // Stops a video or YouTube player on a slide that leaves the screen.
  function stopSlideMedia(el) {
    if (!el) return;
    el.querySelectorAll("video").forEach((v) => v.pause());
    el.querySelectorAll("iframe").forEach((f) => {
      const src = f.getAttribute("src");
      if (src) f.setAttribute("src", src);
    });
  }

  function goToSlide(index, instant) {
    const root = carouselEl();
    if (!root) return;
    const slides = root.querySelectorAll(".carousel-slide");
    const count = slides.length;
    if (!count) return;
    const next = ((index % count) + count) % count;
    if (next !== slide) stopSlideMedia(slides[slide]);
    slide = next;
    const track = root.querySelector(".carousel-track");
    if (instant || reduced()) {
      track.style.transition = "none";
      track.style.transform = `translateX(${-100 * slide}%)`;
      void track.offsetWidth;
      track.style.transition = "";
    } else {
      track.style.transform = `translateX(${-100 * slide}%)`;
    }
    slides.forEach((el, n) => {
      const current = n === slide;
      el.setAttribute("aria-hidden", String(!current));
      el.inert = !current;
    });
    const counter = root.querySelector("[data-carousel-count]");
    if (counter) counter.textContent = `${slide + 1} / ${count}`;
    const caption = root.querySelector("[data-carousel-caption]");
    if (caption) {
      const text = slides[slide].dataset.caption || "";
      caption.textContent = text;
      caption.hidden = !text;
    }
    const strip = root.querySelector(".carousel-thumbs");
    root.querySelectorAll("[data-slide-to]").forEach((thumb) => {
      const current = Number(thumb.dataset.slideTo) === slide;
      thumb.classList.toggle("is-active", current);
      if (current) thumb.setAttribute("aria-current", "true");
      else thumb.removeAttribute("aria-current");
      // Keep the current thumbnail in view inside the strip (without scrolling the page).
      if (current && strip && strip.scrollWidth > strip.clientWidth) {
        const left = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
        strip.scrollTo({ left: Math.max(0, left), behavior: instant || reduced() ? "auto" : "smooth" });
      }
    });
  }

  // Swipe / mouse drag on the big slide flips it; a drag must not also count as a click.
  function wireCarousel() {
    const root = carouselEl();
    if (!root) return;
    const viewport = root.querySelector(".carousel-viewport");
    let start = null;
    let dragged = false;
    viewport.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest("video, iframe, .carousel-nav")) return;
      start = { x: e.clientX, y: e.clientY };
      dragged = false;
    });
    viewport.addEventListener("pointerup", (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        dragged = true;
        goToSlide(slide + (dx < 0 ? 1 : -1));
      }
    });
    viewport.addEventListener("pointercancel", () => {
      start = null;
    });
    viewport.addEventListener(
      "click",
      (e) => {
        if (!dragged) return;
        dragged = false;
        e.stopPropagation();
        e.preventDefault();
      },
      true,
    );
    viewport.querySelectorAll("img").forEach((img) => img.addEventListener("dragstart", (e) => e.preventDefault()));
    root.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.target.closest("video, iframe")) return;
      e.preventDefault();
      goToSlide(slide + (e.key === "ArrowRight" ? 1 : -1));
    });
  }

  /* ------------------------------------------------- features / requirements */

  // Opens one block (closes the other); the open one closes when its button is pressed again.
  // The panels' wrapper animates between the old and the new height.
  function setPanel(name, animate) {
    const root = main();
    const wrap = root && root.querySelector("[data-panels]");
    if (!wrap) return;
    const next = panels.includes(name) ? name : null;
    const panelEl = (key) => document.getElementById(PANEL_IDS[key]);
    const show = (key) =>
      PANELS.forEach((k) => {
        const panel = panelEl(k);
        if (panel) panel.hidden = k !== key;
      });
    if (panelAnimation) panelAnimation.cancel();
    const from = wrap.getBoundingClientRect().height;
    openPanel = next;
    root.querySelectorAll("[data-product-tab]").forEach((tab) => {
      const on = tab.dataset.productTab === next;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-expanded", String(on));
    });
    if (!animate || reduced() || typeof wrap.animate !== "function") {
      show(next);
      return;
    }
    const duration = (to) => Math.min(560, Math.max(260, Math.abs(to - from) * 0.45));
    wrap.classList.add("is-animating");
    const settle = () => {
      wrap.classList.remove("is-animating");
      panelAnimation = null;
    };
    if (!next) {
      // Collapse: the open block slides shut, then it is hidden.
      panelAnimation = wrap.animate([{ height: `${from}px` }, { height: "0px" }], {
        duration: duration(0),
        easing: EASE,
        fill: "forwards",
      });
      const anim = panelAnimation;
      anim.onfinish = () => {
        if (openPanel === null) show(null);
        anim.cancel();
      };
      anim.oncancel = settle;
      return;
    }
    // Open or switch: the new block is put in place, the height glides from the old one.
    show(next);
    const to = wrap.getBoundingClientRect().height;
    panelAnimation = wrap.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: duration(to), easing: EASE });
    panelAnimation.onfinish = settle;
    panelAnimation.oncancel = settle;
    const panel = panelEl(next);
    if (panel && typeof panel.animate === "function") {
      panel.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease" });
    }
  }

  /* ---------------------------------------------------------------- markup */

  const soonBadge = () => `<span class="product-status-badge is-soon">${esc(ui("product.soonBadge"))}</span>`;

  const CHEVRON = (dir) =>
    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ` +
    `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dir < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"}"/></svg>`;

  const PLAY_ICON =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5L8 5.5Z"/></svg>';

  // One slide per media item that can be shown; null for an unusable one.
  function slideOf(m, mediaIndex) {
    const caption = tr(m.caption).trim();
    if (m.type === "youtube") {
      const src = Store.youtube(m.url);
      if (!src) return null;
      return {
        caption,
        thumb: "",
        html:
          `<iframe src="${esc(src)}" title="${esc(caption || ui("product.media.videoTitle"))}" loading="lazy" ` +
          `allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`,
      };
    }
    if (m.type === "video") {
      const src = Store.mediaUrl(m.url, false);
      if (!src) return null;
      return {
        caption,
        thumb: "",
        html: `<video src="${esc(src)}" controls preload="metadata" playsinline aria-label="${esc(caption || ui("product.media.videoTitle"))}"></video>`,
      };
    }
    const src = Store.mediaUrl(m.url, true);
    const label = ui("product.media.zoom", { name: caption || ui("product.media.imageWord") });
    return {
      caption,
      thumb: src,
      image: true,
      html:
        `<button type="button" class="carousel-zoom" data-image="${mediaIndex}" aria-label="${esc(label)}">` +
        `<img src="${esc(src)}" alt="${esc(caption || ui("product.media.imageAlt"))}" decoding="async" data-fallback></button>`,
    };
  }

  function mediaHtml(p) {
    const slides = [];
    p.media.forEach((m, i) => {
      const s = slideOf(m, i);
      if (s) slides.push(s);
    });
    if (!slides.length) return "";
    const many = slides.length > 1;
    const slidesHtml = slides
      .map(
        (s, n) =>
          `<div class="carousel-slide" role="group" aria-roledescription="${esc(ui("product.carousel.slide"))}" ` +
          `aria-label="${n + 1} / ${slides.length}" data-caption="${esc(s.caption)}"${s.image ? " data-fallback-host" : ""}` +
          `${n ? ' aria-hidden="true" inert' : ""}>${s.html}</div>`,
      )
      .join("");
    const thumbs = many
      ? `<div class="carousel-thumbs">${slides
          .map(
            (s, n) =>
              `<button type="button" class="carousel-thumb${n ? "" : " is-active"}" data-slide-to="${n}"${n ? "" : ' aria-current="true"'} ` +
              `aria-label="${esc(ui("product.carousel.show", { n: n + 1 }))}${s.caption ? `: ${esc(s.caption)}` : ""}">` +
              (s.thumb ? `<img src="${esc(s.thumb)}" alt="" loading="lazy" data-fallback>` : `<span class="carousel-thumb-play">${PLAY_ICON}</span>`) +
              `</button>`,
          )
          .join("")}</div>`
      : "";
    const first = slides[0].caption;
    return (
      `<section class="product-section product-media" id="product-media" aria-label="${esc(ui("product.media.title"))}">` +
      `<div class="carousel" data-carousel aria-roledescription="${esc(ui("product.carousel.name"))}">` +
      `<div class="carousel-viewport"><div class="carousel-track">${slidesHtml}</div>` +
      (many
        ? `<button type="button" class="carousel-nav carousel-prev" data-carousel-step="-1" aria-label="${esc(ui("product.carousel.prev"))}">${CHEVRON(-1)}</button>` +
          `<button type="button" class="carousel-nav carousel-next" data-carousel-step="1" aria-label="${esc(ui("product.carousel.next"))}">${CHEVRON(1)}</button>` +
          `<span class="carousel-count" data-carousel-count aria-live="polite">1 / ${slides.length}</span>`
        : "") +
      `</div><p class="carousel-caption" data-carousel-caption${first ? "" : " hidden"}>${esc(first)}</p>${thumbs}</div></section>`
    );
  }

  /* --------------------------------------------------------------- features */

  // Section icons, picked by words in the section title (RU or EN); the first match wins.
  const SECTION_ICONS = [
    // Ragebot (Melonity, Nixware «Рейдж-аимбот»): a flame. Before "аим", or the rage aimbot takes the crosshair.
    [
      ["рейдж", "ragebot"],
      '<path d="M12 21c-3.8 0-6.5-2.6-6.5-6.3 0-3.2 2-5.3 3.5-7.5.3 1.8 1.2 3 2.4 3.5.2-3.4 1.6-6.1 4.1-7.7-.3 2.7.7 4.5 2 6.3 1.1 1.5 1.9 3.2 1.9 5.4 0 3.7-3.1 6.3-7.4 6.3Z"/><path d="M12 21c-1.6 0-2.8-1.1-2.8-2.7 0-1.5 1-2.5 1.9-3.6.4 1 1 1.6 1.7 1.9.4-1.1 1-2 1.8-2.6.3 1.2.9 2.1.9 3.4 0 2.1-1.4 3.6-3.5 3.6Z"/>',
    ],
    [["aim", "аим", "наведен", "легит", "legit"], '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>'],
    [["trigger", "триггер", "flick", "флик", "стрельб", "shoot"], '<path d="m13 2-7 11h5l-1 9 8-12h-5V2Z"/>'],
    [
      ["esp", "есп", "визуал", "visual", "игрок", "player", "wallhack"],
      '<circle cx="12" cy="9.5" r="3"/><path d="M7 18.5c.6-2.7 2.4-4 5-4s4.4 1.3 5 4"/><path d="M3 7.5v-3A1.5 1.5 0 0 1 4.5 3h3m9 0h3A1.5 1.5 0 0 1 21 4.5v3m0 9v3a1.5 1.5 0 0 1-1.5 1.5h-3m-9 0h-3A1.5 1.5 0 0 1 3 19.5v-3"/>',
    ],
    [
      ["чамс", "chams", "подсвет", "glow", "highlight", "тепловиз", "thermal"],
      '<path d="M12 3.5 13.7 8.3 18.5 10 13.7 11.7 12 16.5 10.3 11.7 5.5 10 10.3 8.3 12 3.5Z"/><path d="M18 15.5 18.7 17.3 20.5 18l-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>',
    ],
    [
      ["лут", "loot", "предмет", "item", "контейнер", "container", "ящик"],
      '<path d="M4 10h16v8.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5V10Z"/><path d="M4 10V8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/><path d="M10 10v3h4v-3"/>',
    ],
    [["радар", "radar", "карт", "map"], '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="m12 12 5.5-5.5"/>'],
    [["оруж", "weapon", "gun"], '<path d="M2.5 9.5h14l2-2h3V11l-3 1.5h-7.5l-1.5 4H6l1-4H2.5v-3Z"/>'],
    [
      ["гранат", "grenade", "раскид", "lineup"],
      '<circle cx="11" cy="14.5" r="6"/><path d="M9 8.8V6.5h4v2.3"/><path d="M13 6.5h3.5l2 3"/><circle cx="17.5" cy="4.5" r="1.8"/>',
    ],
    [
      ["скин", "skin", "инвентар", "inventory"],
      '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.1-1.6-1.1-2.8 0-1 .8-1.6 1.9-1.6h2.2a3.7 3.7 0 0 0 3.7-3.7c0-4-3.8-7.2-8.5-7.2Z"/>' +
        '<circle cx="8" cy="11" r="1.2" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.5" r="1.2" fill="currentColor" stroke="none"/>' +
        '<circle cx="15" cy="7.8" r="1.2" fill="currentColor" stroke="none"/>',
    ],
    [
      ["бой", "combat", "геро", "hero"],
      '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.9 7.5 9.5 4.4-1.6 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    ],
    [
      ["меню", "menu", "конфиг", "config", "настрой", "setting", "интерфейс", "interface"],
      '<path d="M4 6h10M18 6h2M4 12h2m4 0h10M4 18h8m4 0h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
    ],
    [
      ["проч", "misc", "друг", "other", "дополн", "extra", "утилит", "util"],
      '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="8" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    ],
    // Fishing (Lovec, Русская Рыбалка) and a few general ones; after the rest so they never steal a section.
    // The hook comes before the fish: "Auto fishing" is about catching, not about showing fish.
    [["автолов", "ловл", "auto fish", "catch"], '<circle cx="14" cy="3.8" r="1.8"/><path d="M14 5.6V15a4.5 4.5 0 0 1-9 0v-3"/><path d="m5 12 2.6 2.4"/>'],
    [
      ["рыб", "fish"],
      '<path d="M21.5 12c-2 3.6-5.2 5.7-9 5.7-2.9 0-5.4-1.2-7.4-3.4L2.5 17V7l2.6 2.7c2-2.2 4.5-3.4 7.4-3.4 3.8 0 7 2.1 9 5.7Z"/><circle cx="17" cy="10.8" r="1.1" fill="currentColor" stroke="none"/>',
    ],
    [["снаст", "tackle"], '<path d="M3.5 20.5 18.5 3.5"/><path d="M18.5 3.5v11.3a1.7 1.7 0 0 1-3.4 0"/><circle cx="8.6" cy="17.6" r="2"/>'],
    [["перемещ", "движен", "movement"], '<path d="M12 3v18M3 12h18"/><path d="m9 6 3-3 3 3m-6 12 3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3"/>'],
    [
      ["мир", "world"],
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3Z"/>',
    ],
    [["уведомл", "notif", "telegram"], '<path d="M6 10a6 6 0 0 1 12 0v4.5l1.8 2.8H4.2L6 14.5V10Z"/><path d="M10 20.3a2 2 0 0 0 4 0"/>'],
    // Umbrella (Dota 2) sections. "скрипт" must come before "крип": "скрипты" contains "крип".
    [["скрипт", "script"], '<path d="m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16"/>'],
    [["общ", "general"], '<path d="M12 3 20.5 7 12 11 3.5 7Z"/><path d="m3.5 11.5 8.5 4 8.5-4"/><path d="m3.5 16 8.5 4 8.5-4"/>'],
    [
      ["информ", "inform"],
      '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor" stroke="none"/>',
    ],
    [
      ["крип", "creep"],
      '<circle cx="12" cy="8" r="2.6"/><path d="M7.5 19.5a4.5 4.5 0 0 1 9 0"/><circle cx="5.5" cy="10.5" r="2"/><path d="M2.5 19a3.2 3.2 0 0 1 4.6-2.9"/><circle cx="18.5" cy="10.5" r="2"/><path d="M21.5 19a3.2 3.2 0 0 0-4.6-2.9"/>',
    ],
    [
      ["чейндж", "changer"],
      '<path d="M12 3a9 9 0 1 0 0 18c1.3 0 2-.8 2-1.8 0-1.4-1.3-1.7-1.3-3 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3Z"/><circle cx="7.5" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="9.5" cy="7.8" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="7.8" r="1.1" fill="currentColor" stroke="none"/>',
    ],
    // Melonity (GTA 5 RP) «Защита»: hiding from capture, full removal. A padlock.
    [
      ["защит", "protect"],
      '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none"/>',
    ],
  ];
  const SECTION_ICON_DEFAULT =
    '<path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/><circle cx="12" cy="12" r="4"/>';
  const ALL_ICON =
    '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/>' +
    '<rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>';
  const svg = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;

  function sectionIcon(title) {
    const t = title && typeof title === "object" ? `${title.ru || ""} ${title.en || ""}` : String(title || "");
    const words = t.toLowerCase();
    const hit = SECTION_ICONS.find(([keys]) => keys.some((k) => words.includes(k)));
    return svg(hit ? hit[1] : SECTION_ICON_DEFAULT);
  }

  const searchNorm = (s) => String(s).toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();

  function splitFeature(text) {
    const s = String(text).trim();
    const m = FEATURE_SPLIT.exec(s);
    return m && m.index > 0 ? { name: s.slice(0, m.index), desc: s.slice(m.index + m[0].length) } : { name: s, desc: "" };
  }

  // Sections with at least one item in this language; a plain list is one untitled section.
  function featureSections(p) {
    const groups = p.featureGroups
      .map((g) => ({ title: tr(g.title).trim() || ui("common.untitled"), icon: sectionIcon(g.title), rows: trList(g.items).map(splitFeature) }))
      .filter((g) => g.rows.length);
    if (groups.length) return groups;
    const rows = trList(p.features).map(splitFeature);
    return rows.length ? [{ title: "", icon: "", rows }] : [];
  }

  const featureCount = (n) => Store.count(n, "noun.feature");

  function featureRowHtml(row) {
    const text = esc(searchNorm(`${row.name} ${row.desc}`));
    return (
      `<li class="feature-row${row.desc ? "" : " is-name-only"}" data-feature-text="${text}">` +
      `<span class="feature-name">${esc(row.name)}</span>${row.desc ? `<span class="feature-desc">${esc(row.desc)}</span>` : ""}</li>`
    );
  }

  function featureSectionHtml(g, i) {
    const head = g.title
      ? `<div class="feature-section-head"><span class="feature-section-icon">${g.icon}</span><div><h3>${esc(g.title)}</h3>` +
        `<p>${esc(featureCount(g.rows.length))}</p></div><span class="feature-section-mark">${g.icon}</span></div>`
      : "";
    return (
      `<section class="feature-section" data-feature-section="${i}">${head}` +
      `<ul class="feature-rows">${g.rows.map(featureRowHtml).join("")}</ul></section>`
    );
  }

  function featureNavHtml(groups, total) {
    const item = (key, icon, label, n) =>
      `<button type="button" class="feature-nav-item${key === "all" ? " is-active" : ""}" data-feature-filter="${key}" ` +
      `aria-pressed="${key === "all"}"><span class="feature-nav-icon">${icon}</span>` +
      `<span class="feature-nav-label">${esc(label)}</span><span class="feature-nav-count" data-feature-count>${n}</span></button>`;
    return (
      `<div class="feature-nav" role="group" aria-label="${esc(ui("product.features.sections"))}">` +
      item("all", svg(ALL_ICON), ui("product.features.all"), total) +
      groups.map((g, i) => item(String(i), g.icon, g.title, g.rows.length)).join("") +
      `</div>`
    );
  }

  function featuresHtml(p) {
    const groups = featureSections(p);
    const total = groups.reduce((n, g) => n + g.rows.length, 0);
    const many = groups.length > 1;
    const where = many
      ? ` ${ui("product.features.inSections", { n: groups.length, noun: Store.plural(groups.length, "noun.sectionIn") })}`
      : "";
    const label = esc(ui("product.features.search"));
    const search =
      total >= SEARCH_FROM
        ? `<label class="search feature-search">${Store.icons.search}<input type="search" data-feature-search ` +
          `placeholder="${label}" aria-label="${label}" autocomplete="off" spellcheck="false"></label>`
        : "";
    const head =
      `<div class="feature-head"><p class="feature-total"><b>${total}</b> ` +
      `<span>${esc(Store.plural(total, "noun.feature") + where)}</span></p>${search}</div>`;
    const body =
      `<div class="feature-body${many ? " has-nav" : ""}">${many ? featureNavHtml(groups, total) : ""}` +
      `<div class="feature-sections">${groups.map(featureSectionHtml).join("")}` +
      `<p class="feature-empty" data-feature-empty hidden>${esc(ui("product.features.empty"))}</p></div></div>`;
    return panelHtml("features", "", head + body);
  }

  // Shows the rows that match every word of the query, in the chosen section (or all of them);
  // the section buttons count the matches.
  function applyFeatureFilter() {
    const root = main();
    const block = root && root.querySelector(`#${PANEL_IDS.features}`);
    if (!block) return;
    const input = block.querySelector("[data-feature-search]");
    const words = input ? searchNorm(input.value).split(" ").filter(Boolean) : [];
    const counts = [];
    let shown = 0;
    block.querySelectorAll("[data-feature-section]").forEach((section) => {
      const i = Number(section.dataset.featureSection);
      let n = 0;
      section.querySelectorAll("[data-feature-text]").forEach((row) => {
        const hit = words.every((w) => row.dataset.featureText.includes(w));
        row.hidden = !hit;
        if (hit) n += 1;
      });
      counts[i] = n;
      const on = n > 0 && (featureFilter === "all" || featureFilter === String(i));
      section.hidden = !on;
      if (on) shown += n;
    });
    block.querySelectorAll("[data-feature-filter]").forEach((button) => {
      const key = button.dataset.featureFilter;
      const n = key === "all" ? counts.reduce((a, b) => a + b, 0) : counts[Number(key)] || 0;
      const on = key === featureFilter;
      button.querySelector("[data-feature-count]").textContent = String(n);
      button.classList.toggle("is-active", on);
      button.classList.toggle("is-empty", n === 0);
      button.setAttribute("aria-pressed", String(on));
    });
    const empty = block.querySelector("[data-feature-empty]");
    if (empty) empty.hidden = shown > 0;
  }

  // A section button: show that section (or all); if the list top is above the screen, go to it.
  function chooseFeatureSection(key) {
    featureFilter = key;
    applyFeatureFilter();
    const block = main() && main().querySelector(`#${PANEL_IDS.features}`);
    if (block && block.getBoundingClientRect().top < anchorOffset()) scrollToElement(block);
  }

  function panelHtml(key, caption, body) {
    return (
      `<section class="product-section product-panel" id="${PANEL_IDS[key]}" aria-labelledby="product-tab-${key}" hidden>` +
      `${caption ? `<p class="caption">${esc(caption)}</p>` : ""}${body}</section>`
    );
  }

  // Which of the blocks have something to show.
  const HAS = {
    features: (p) => featureSections(p).length > 0,
    requirements: (p) => trList(p.requirements).length > 0,
  };

  function requirementsHtml(p) {
    const rows = trList(p.requirements);
    const list = `<dl class="req-list">${rows.map(([k, v]) => `<div class="req-row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
    const hint = sections().guide
      ? `<div class="detail-hint">${esc(ui("product.requirements.hint"))}<br><a href="#guide">` +
        `${esc(ui("product.requirements.hintLink"))} <span aria-hidden="true">↗</span></a></div>`
      : "";
    return panelHtml("requirements", ui("product.requirements.caption"), list + hint);
  }

  // The switch under the carousel: each button expands its block (pressed again: collapses it).
  function tabsHtml(keys) {
    const tab = (key) =>
      `<button type="button" class="product-tab" id="product-tab-${key}" data-product-tab="${key}" ` +
      `aria-controls="${PANEL_IDS[key]}" aria-expanded="false"><span>${esc(ui(`product.anchor.${key}`))}</span>` +
      `<svg class="product-tab-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
      `stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`;
    const single = keys.length === 1 ? " is-single" : "";
    return `<div class="product-tabs${single}" role="group" aria-label="${esc(ui("product.anchorNav"))}">${keys.map(tab).join("")}</div>`;
  }

  function trustHtml() {
    const items = Store.data.settings.trust;
    if (!items.length) return "";
    const rows = items.map((t) => {
      const title = tr(t.title).trim();
      const text = tr(t.text).trim();
      return (
        `<div><span>${Store.trustIcon(t.icon)}</span><p>${title ? `<b>${esc(title)}</b>` : ""}` +
        `${text ? `<small>${esc(text)}</small>` : ""}</p></div>`
      );
    });
    return `<div class="trust-list">${rows.join("")}</div>`;
  }

  function periodsHtml(p) {
    if (!p.offers.length) return "";
    const buttons = p.offers.map((offer, i) => {
      const on = i === selected;
      return (
        `<button type="button" class="period${on ? " active" : ""}" data-period="${i}" aria-pressed="${on}">` +
        `<b>${esc(Store.formatPeriod(offer))}</b></button>`
      );
    });
    return `<div class="periods" role="group" aria-label="${esc(ui("purchase.periods"))}">${buttons.join("")}</div>`;
  }

  // Status line, buy button and notes below the period buttons (re-rendered on period change).
  function purchaseActionHtml(p) {
    const agreement = sections().agreement
      ? `<p class="purchase-note"><a href="#agreement" class="agreement-buy">${esc(ui("purchase.agreement"))} ↗</a></p>`
      : "";
    if (Store.isSoon(p)) {
      return (
        `<div class="purchase-soon">${soonBadge()}<strong>${esc(ui("purchase.soon.heading"))}</strong>` +
        `<p>${esc(ui("purchase.soon.text"))}</p></div>` +
        `<button type="button" class="btn light" disabled>${esc(ui("purchase.soon.button"))} <span aria-hidden="true">↗</span></button>` +
        agreement
      );
    }
    const offer = p.offers[selected] || null;
    const url = offer ? Store.safeUrl(offer.url) : "";
    const status = url ? ui("purchase.selected", { period: Store.formatPeriod(offer) }) : ui("purchase.noOffer");
    const button = url
      ? `<a class="btn light has-note" href="${esc(url)}" target="_blank" rel="noopener noreferrer">` +
        `<span class="btn-main">${esc(ui("purchase.buy"))} <span aria-hidden="true">↗</span></span>` +
        `<small class="btn-note">${esc(ui("purchase.buyNote"))}</small></a>`
      : `<button type="button" class="btn light" disabled>${esc(ui("purchase.buy"))} <span aria-hidden="true">↗</span></button>`;
    return (
      `<p class="purchase-status ${url ? "is-ready" : "is-empty"}"><span class="purchase-status-dot" aria-hidden="true"></span>` +
      `<span>${esc(status)}</span></p>${button}${agreement}` +
      (url ? "" : `<p class="purchase-note">${esc(ui("purchase.buyLater"))}</p>`)
    );
  }

  function purchaseHtml(p) {
    const soon = Store.isSoon(p);
    return (
      `<aside class="purchase"><h2>${esc(ui(soon ? "purchase.soon.title" : "purchase.title"))}</h2>` +
      `${soon ? "" : trustHtml() + periodsHtml(p)}<div data-purchase-action></div><hr>` +
      `<p class="purchase-note">${esc(ui(soon ? "purchase.soon.note" : "purchase.note"))}</p></aside>`
    );
  }

  const PANEL_HTML = { features: featuresHtml, requirements: requirementsHtml };

  /* ------------------------------------------------- same cheat, other games */

  const SIBLINGS_SHOWN = 6; // the rest wait behind a "N more" button

  // The project is the first word of the name: "Ghost ESP" and "Ghost" belong to Ghost.
  const projectKey = (name) => String(name || "").trim().split(/\s+/)[0].toLowerCase();

  // One product of the same project per other visible game, in catalog order; within a game the
  // product with exactly the same name wins, else the first one.
  function siblings(p) {
    const key = projectKey(p.name);
    const sameName = p.name.trim().toLowerCase();
    const found = [];
    if (!key) return found;
    for (const g of Store.games()) {
      if (g.id === p.gameId) continue;
      const list = Store.productsOf(g.id).filter((x) => projectKey(x.name) === key);
      if (!list.length) continue;
      const pick = list.find((x) => x.name.trim().toLowerCase() === sameName) || list[0];
      found.push({ game: g, product: pick });
    }
    return found;
  }

  function siblingsHtml(p) {
    const items = siblings(p);
    if (!items.length) return "";
    const title = ui("product.siblings.title");
    const chips = items
      .map(({ game, product: s }, i) => {
        const cover = Store.gameCover(game);
        return (
          `<a class="sibling-chip"${i >= SIBLINGS_SHOWN ? " hidden" : ""} href="${esc(Store.href.product(s.id))}">` +
          (cover ? `<img src="${esc(cover.url)}" alt="" loading="lazy" decoding="async" data-fallback>` : "") +
          `<span>${esc(game.name)}</span></a>`
        );
      })
      .join("");
    const rest = items.length - SIBLINGS_SHOWN;
    const more =
      rest > 0
        ? `<button type="button" class="sibling-chip sibling-more" data-siblings-more>${esc(ui("product.siblings.more", { n: rest }))}</button>`
        : "";
    return (
      `<nav class="detail-siblings" aria-label="${esc(title)}"><span class="detail-siblings-title">${esc(title)}</span>` +
      `<div class="detail-siblings-list">${chips}${more}</div></nav>`
    );
  }

  function pageHtml(p) {
    const game = Store.game(p.gameId);
    const gameName = game ? game.name : "";
    const icon = Store.brandIcon(p);
    const title = icon
      ? `<h1 class="has-brand-icon">${icon}<span>${esc(p.name)}</span></h1>`
      : `<h1>${esc(p.name)}</h1>`;
    const crumbGame = game
      ? `<a class="breadcrumb-game" href="${esc(Store.href.game(game.id))}">${esc(gameName)}</a>`
      : "";
    // Kicker and name; on the right, the same cheat for other games (no description line).
    const others = siblingsHtml(p);
    const heading =
      `<div class="detail-heading${others ? " has-siblings" : ""}"><div class="detail-kicker"><span class="eyebrow">` +
      `${esc(ui("product.kicker", { game: gameName }))}</span>${Store.isSoon(p) ? soonBadge() : ""}</div>` +
      `${title}${others}</div>`;
    const media = mediaHtml(p);
    // The switch and its blocks span both columns under the carousel and the purchase tile.
    const blocks = panels.length
      ? `<div class="detail-blocks product-stack">${tabsHtml(panels)}` +
        `<div class="product-panels" data-panels>${panels.map((k) => PANEL_HTML[k](p)).join("")}</div></div>`
      : "";
    const layout = media
      ? `${heading}<div class="detail-layout">${purchaseHtml(p)}<div class="detail-content product-stack">${media}</div>${blocks}</div>`
      : `<div class="detail-layout is-bare">${heading}${purchaseHtml(p)}${blocks}</div>`;
    return (
      `<section class="detail-page">` +
      `<div class="breadcrumb"><a href="#catalog" class="link">← ${esc(ui("product.backToCatalog"))}</a>` +
      `${crumbGame ? `<span>/</span>${crumbGame}` : ""}</div>` +
      `${layout}<div class="detail-footer">${Store.contactBand()}</div></section>`
    );
  }

  /* ---------------------------------------------------------------- render */

  function renderPurchase() {
    const root = main();
    const box = root && root.querySelector("[data-purchase-action]");
    if (!box || !product) return;
    box.innerHTML = purchaseActionHtml(product);
    root.querySelectorAll(".periods [data-period]").forEach((button) => {
      const on = Number(button.dataset.period) === selected;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", String(on));
    });
  }

  function choosePeriod(index) {
    if (!product || !product.offers[index]) return;
    selected = index;
    if (product.offers[index].period) preferredPeriod = product.offers[index].period;
    renderPurchase();
  }

  // Opens the viewer on this picture with every image of the product to flip through. Each picture
  // brings its slide image as the origin; flipping in the viewer moves the carousel along, so the
  // viewer closes back into the slide that is on screen.
  function openImage(button) {
    const img = button.querySelector("img");
    const root = main();
    const items = [];
    const slideOfItem = [];
    let start = 0;
    const slides = root ? Array.from(root.querySelectorAll(".carousel-slide")) : [];
    (product ? product.media : []).forEach((m, i) => {
      if (m.type !== "image") return;
      const zoom = root && root.querySelector(`.carousel-zoom[data-image="${i}"]`);
      if (!zoom) return;
      if (String(i) === button.dataset.image) start = items.length;
      const caption = tr(m.caption).trim();
      items.push({ src: m.url, alt: caption || ui("product.media.imageAlt"), caption, origin: zoom.querySelector("img") || zoom });
      slideOfItem.push(slides.indexOf(zoom.closest(".carousel-slide")));
    });
    if (!items.length) {
      if (img) Store.openLightbox(img.getAttribute("src"), img.alt, img);
      return;
    }
    Store.openLightbox(items[start].src, items[start].alt, items[start].origin, {
      items,
      index: start,
      onChange: (k) => {
        if (slideOfItem[k] >= 0) goToSlide(slideOfItem[k], true);
      },
    });
  }

  function onPageClick(e) {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    const tab = t.closest("[data-product-tab]");
    if (tab) {
      const key = tab.dataset.productTab;
      const next = openPanel === key ? null : key;
      setPanel(next, true); // the address is left alone: a reload must not scroll down to the block
      return;
    }
    const more = t.closest("[data-siblings-more]");
    if (more) {
      const hidden = Array.from(more.parentElement.querySelectorAll(".sibling-chip[hidden]"));
      hidden.forEach((chip) => (chip.hidden = false));
      more.remove();
      if (hidden[0]) hidden[0].focus();
      return;
    }
    const step = t.closest("[data-carousel-step]");
    if (step) {
      goToSlide(slide + Number(step.dataset.carouselStep));
      return;
    }
    const thumb = t.closest("[data-slide-to]");
    if (thumb) {
      goToSlide(Number(thumb.dataset.slideTo));
      return;
    }
    const filter = t.closest("[data-feature-filter]");
    if (filter) {
      chooseFeatureSection(filter.dataset.featureFilter);
      return;
    }
    const period = t.closest("[data-period]");
    if (period) {
      choosePeriod(Number(period.dataset.period));
      return;
    }
    const image = t.closest("[data-image]");
    if (image) openImage(image);
  }

  Store.pages.product = function renderProduct(p, section) {
    const root = main();
    if (!root || !p) return;
    product = p;
    const keep = preferredPeriod ? p.offers.findIndex((o) => o.period === preferredPeriod) : -1;
    selected = p.offers.length ? Math.max(0, keep) : -1;
    slide = 0;
    panels = PANELS.filter((k) => HAS[k](p));
    root.innerHTML = pageHtml(p);
    const page = root.querySelector(".detail-page");
    if (page) {
      page.addEventListener("click", onPageClick);
      // Typing searches every section: the choice of one section is dropped.
      page.addEventListener("input", (e) => {
        if (!(e.target instanceof Element) || !e.target.matches("[data-feature-search]")) return;
        featureFilter = "all";
        applyFeatureFilter();
      });
    }
    featureFilter = "all";
    wireCarousel();
    const first = panels.includes(DEFAULT_PANEL) ? DEFAULT_PANEL : panels[0];
    setPanel(panels.includes(section) ? section : first, false);
    renderPurchase();
  };

  /* ----------------------------------------------------------------- hooks */

  // Stops every running scroll animation (route change, user takes over the scroll).
  function stopScrolling() {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    unlockScroll();
  }

  Store.beforeRender(() => {
    stopScrolling();
    if (panelAnimation) panelAnimation.cancel();
    product = null;
    openPanel = null;
  });

  // #product=…&section=features|requirements|media: scroll to that part of the page once, then
  // drop the parameter, so reloading the page keeps the reader's place instead of scrolling again.
  Store.afterRender((route) => {
    if (route.name !== "product" || !route.params.section) return;
    const root = main();
    if (!root) return;
    const target =
      route.params.section === "media" ? root.querySelector("#product-media") : root.querySelector(".product-tabs");
    scrollToElement(target); // a block the product has no content for is not on the page: no scroll
    clearSectionHash();
  });

  // Wheel, touch or keyboard scrolling hands control back to the user.
  function userTakesOver() {
    if (scrollFrame) stopScrolling();
  }

  const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
  window.addEventListener("wheel", userTakesOver, { passive: true });
  window.addEventListener("touchstart", userTakesOver, { passive: true });
  window.addEventListener("keydown", (e) => {
    if (SCROLL_KEYS.has(e.key)) userTakesOver();
  });
})();
