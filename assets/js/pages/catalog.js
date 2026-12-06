/* Catalog pages.
   Store.pages.home(): hero tiles (title tile + counter tiles), game tiles with live search,
   contact tile.
   Store.pages.game(game): game header tile (cover, title, description, tags) and a searchable
   grid of product tiles.
   core.js routes here, binds the chrome and applies reveal motion after every render. */
(function () {
  "use strict";

  const S = window.Store;
  if (!S) return;

  const esc = S.esc;
  const ui = S.ui;
  const EXCERPT_LENGTH = 125; // card description length, as in the reference

  /* ------------------------------------------------------------ page state */

  // Search queries survive a re-render of the same route (language switch) and reset on navigation.
  const query = { games: "", products: "" };
  let previousHash = null;

  S.beforeRender((prev) => {
    previousHash = prev ? prev.hash : null;
  });

  const sameRoute = () => previousHash === S.current.hash;
  const norm = (value) => String(value || "").trim().toLowerCase();

  /* --------------------------------------------------------------- helpers */

  // "K1" → "K/1": the brand mark shown on cards without an image.
  function splitMark() {
    const chars = Array.from(S.data.settings.brand.mark);
    return chars.length > 1 ? `${chars[0]}/${chars.slice(1).join("")}` : chars.join("");
  }

  // Plain-text card excerpt: link/bold markers dropped, whitespace collapsed, cut like the reference.
  function excerpt(value) {
    const text = S.tr(value)
      .replace(/\[([^\]\n]+)\]\(https?:\/\/[^\s)]+\)/g, "$1")
      .replace(/\*\*/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return Array.from(text).slice(0, EXCERPT_LENGTH).join("");
  }

  // Decorative card image (the name is in the heading); a broken file swaps to the
  // fallback image via core's [data-fallback] handler.
  function image(src, className) {
    const cls = className ? ` class="${className}"` : "";
    return `<img${cls} src="${esc(src)}" alt="" data-fallback>`;
  }

  function tagList(game) {
    const tags = S.trList(game.tags);
    if (!tags.length) return "";
    return `<div class="game-card-meta">${tags.map((tag) => `<span class="game-tag">${esc(tag)}</span>`).join("")}</div>`;
  }

  function searchField(id, label, value) {
    return (
      `${S.icons.search}<input id="${id}" type="search" placeholder="${esc(label)}" aria-label="${esc(label)}"` +
      ` autocomplete="off" spellcheck="false" value="${esc(value)}">`
    );
  }

  /* ------------------------------------------------------------------ home */

  // Catalog revision as a local date, e.g. "8 ноября 2026" (empty when the data has no valid timestamp).
  function revisionDate() {
    const time = Date.parse(S.data.revision || "");
    if (!Number.isFinite(time)) return "";
    try {
      return new Date(time)
        .toLocaleDateString(S.lang === "en" ? "en-GB" : "ru-RU", { day: "numeric", month: "long", year: "numeric" })
        .replace(/\s*г\.$/, "");
    } catch (e) {
      return "";
    }
  }

  function statsHtml(gameCount) {
    const updated = revisionDate();
    const productCount = S.products().length;
    const stat = (n, nounKey) =>
      `<div class="stat"><strong>${n}</strong><span>${esc(S.plural(n, nounKey))}</span></div>`;
    return (
      `<aside class="hero-stats" aria-label="${esc(ui("home.stats.title"))}">` +
      stat(gameCount, "noun.game") +
      stat(productCount, "noun.product") +
      (updated
        ? `<div class="stat stat-date"><span>${esc(ui("home.stats.live"))}</span><strong>${esc(updated)}</strong></div>`
        : "") +
      `</aside>`
    );
  }

  // Big title tile on the left, counter tiles on the right.
  function heroHtml(gameCount) {
    return (
      `<section class="hero-bento">` +
      `<div class="hero-tile"><div>` +
      `<span class="eyebrow">${esc(ui("home.hero.eyebrow"))}</span>` +
      `<h1 class="hero-title"><span class="hero-line">${esc(ui("home.hero.title"))}</span> ` +
      `<span class="hero-accent">${esc(ui("home.hero.accent"))}</span></h1>` +
      `<p class="hero-copy">${esc(ui("home.hero.text"))}</p></div>` +
      `<div class="hero-actions">` +
      `<a class="btn light" href="#catalog">${esc(ui("home.hero.cta"))} <span class="arrow" aria-hidden="true">↓</span></a>` +
      `<a class="btn" href="#guide" data-requires="guide">${esc(ui("home.hero.check"))}</a>` +
      `</div></div>` +
      statsHtml(gameCount) +
      `</section>`
    );
  }

  // Tile with the cover full-bleed, the product count on top and the name over a dark fade.
  function gameCard(game) {
    const cover = S.gameCover(game);
    const count = S.productsOf(game.id).length;
    return (
      `<article class="game-card" data-game-name="${esc(norm(game.name))}"><a href="${esc(S.href.game(game.id))}">` +
      `<div class="game-card-art" data-fallback-host>${cover ? image(cover.url) : ""}</div>` +
      `<span class="game-card-count">${esc(S.count(count, "noun.product"))}</span>` +
      `<div class="game-card-info"><h3>${esc(game.name)}</h3>${tagList(game)}</div>` +
      `</a></article>`
    );
  }

  function catalogHtml(games) {
    const emptyKey = games.length ? "home.catalog.empty" : "home.catalog.none";
    return (
      `<section class="catalog-section" id="catalog">` +
      `<div class="catalog-head"><div class="catalog-head-copy">` +
      `<h2>${esc(ui("home.catalog.title"))}</h2><p>${esc(ui("home.catalog.text"))}</p></div>` +
      `<label class="search catalog-search">${searchField("game-search", ui("home.catalog.search"), query.games)}</label></div>` +
      `<div class="game-catalog" id="game-catalog">${games.map(gameCard).join("")}</div>` +
      `<div class="empty" id="game-search-empty"${games.length ? " hidden" : ""}><h3>${esc(ui(emptyKey))}</h3></div>` +
      `</section>`
    );
  }

  // Live filter by game name; the grid keeps its markup, cards are only hidden.
  function filterGames() {
    const main = S.main;
    const q = norm(query.games);
    let shown = 0;
    S.$$("#game-catalog .game-card", main).forEach((card) => {
      const match = (card.dataset.gameName || "").includes(q);
      card.hidden = !match;
      if (match) shown++;
    });
    const empty = S.$("#game-search-empty", main);
    if (empty) empty.hidden = shown > 0;
  }

  S.pages.home = function () {
    if (!sameRoute()) query.games = "";
    const games = S.games();
    S.main.innerHTML =
      heroHtml(games.length) + catalogHtml(games) + `<section class="help help-single">${S.contactBand()}</section>`;
    const input = S.$("#game-search", S.main);
    if (!input) return;
    input.addEventListener("input", () => {
      query.games = input.value;
      filterGames();
    });
    if (query.games) filterGames();
  };

  /* ------------------------------------------------------------- game page */

  function cardCover(product) {
    const { card } = product;
    if (card.image) return image(S.mediaUrl(card.image, true), card.mode === "logo" ? "product-brand-logo" : "");
    const first = product.media.find((m) => m.type === "image");
    if (first) return image(S.mediaUrl(first.url, true));
    return `<div class="cover-grid"></div><span class="cover-type" aria-hidden="true">${esc(splitMark())}</span>`;
  }

  function productCard(product) {
    const soon = S.cardSoon(product);
    const status = soon
      ? `<div class="product-cover-status"><strong>${esc(ui("card.soonBadge"))}</strong><span>${esc(ui("card.soonText"))}</span></div>`
      : "";
    return (
      `<article class="product-card${soon ? " is-soon" : ""}"><a href="${esc(S.href.product(product.id))}">` +
      `<div class="product-cover" data-fallback-host>${cardCover(product)}${status}</div>` +
      `<div class="product-content">${soon ? `<span class="product-card-index">${esc(ui("card.soonBadge"))}</span>` : ""}` +
      `<h3>${esc(product.name)}</h3><p>${esc(excerpt(product.description))}</p>` +
      `<div class="card-footer"><span>${esc(ui(soon ? "card.soonFooter" : "card.details"))}</span>` +
      `<span class="card-go" aria-hidden="true">↗</span></div>` +
      `</div></a></article>`
    );
  }

  // Filters by name and lists available cards first (stable order otherwise).
  function renderCards(products, animate) {
    const main = S.main;
    const grid = S.$("#product-grid", main);
    if (!grid) return;
    const q = norm(query.products);
    const list = products
      .filter((p) => norm(p.name).includes(q))
      .sort((a, b) => Number(S.cardSoon(a)) - Number(S.cardSoon(b)));
    grid.innerHTML = list.length
      ? list.map(productCard).join("")
      : `<div class="empty"><h3>${esc(ui("game.empty"))}</h3></div>`;
    const counter = S.$("#catalog-count", main);
    if (counter) counter.textContent = ui("game.shown", { count: list.length });
    if (animate) {
      requestAnimationFrame(() => {
        if (grid.isConnected) S.enhanceMotion(grid);
      });
    }
  }

  S.pages.game = function (game) {
    if (!sameRoute()) query.products = "";
    const products = S.productsOf(game.id);
    const description = S.tr(game.description).trim() || ui("game.defaultDescription", { game: game.name });
    const cover = S.gameCover(game);
    S.main.innerHTML =
      `<section class="game-page">` +
      `<a class="btn game-back" href="#catalog">← ${esc(ui("game.back"))}</a>` +
      `<div class="game-hero${cover ? "" : " no-art"}">` +
      (cover ? `<div class="game-hero-art" data-fallback-host>${image(cover.url)}</div>` : "") +
      `<div class="game-hero-info"><span class="eyebrow">${esc(ui("game.eyebrow"))}</span>` +
      `<h1>${esc(game.name)}</h1>` +
      `<p class="game-page-description">${esc(description)}</p>${tagList(game)}` +
      `<span class="game-page-count">${esc(S.count(products.length, "noun.product"))}</span></div>` +
      `</div>` +
      `<div class="game-toolbar"><h2>${esc(ui("game.productsTitle", { game: game.name }))}</h2>` +
      `<div class="game-toolbar-side"><span class="catalog-bottom" id="catalog-count" aria-live="polite"></span>` +
      `<label class="search game-page-search">${searchField("catalog-search", ui("game.search"), query.products)}</label></div></div>` +
      `<div class="product-grid" id="product-grid"></div>` +
      `</section>` +
      `<div class="detail-footer">${S.contactBand()}</div>`;
    renderCards(products, false);
    const input = S.$("#catalog-search", S.main);
    if (!input) return;
    input.addEventListener("input", () => {
      query.products = input.value;
      renderCards(products, true);
    });
  };
})();
