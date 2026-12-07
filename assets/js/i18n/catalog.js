/* Home page and game catalog strings: hero, catalog counters, game grid, game page and product cards.
   Placeholders: {brand} {mark} {market} are always available; {game} and {count} are filled by the page.
   Admin overrides are stored in settings.texts and win over these defaults. */
(window.STORE_I18N = window.STORE_I18N || {}).catalog = {
  title: "Главная и каталог",
  keys: {
    // Home hero tile (the second title line is drawn in grey)
    "home.hero.eyebrow": { ru: "{brand} — информация перед покупкой", en: "{brand} — know before you buy" },
    "home.hero.title": { ru: "Всё о читах", en: "Everything about cheats" },
    "home.hero.accent": { ru: "до покупки", en: "before you buy" },
    "home.hero.text": {
      ru: "Функции, системные требования, скриншоты и видео каждого чита — собраны в одном каталоге.",
      en: "Features, system requirements, screenshots and videos of every cheat — in one catalog.",
    },
    "home.hero.cta": { ru: "Открыть каталог", en: "Open the catalog" },
    "home.hero.check": { ru: "Проверить ПК", en: "Check my PC" },

    // Counter tiles next to the hero
    "home.stats.title": { ru: "Каталог", en: "Catalog" },
    "home.stats.live": { ru: "Обновлено", en: "Updated" },

    // Game grid
    "home.catalog.title": { ru: "Во что играешь?", en: "What do you play?" },
    "home.catalog.text": {
      ru: "Открой игру, чтобы увидеть доступные читы.",
      en: "Open a game to see the available cheats.",
    },
    "home.catalog.search": { ru: "Найти игру", en: "Find a game" },
    "home.catalog.empty": { ru: "Игра не найдена", en: "Game not found" },
    "home.catalog.none": { ru: "Игры скоро появятся", en: "Games are coming soon" },

    // Game page
    "game.back": { ru: "Все игры", en: "All games" },
    "game.eyebrow": { ru: "Игра", en: "Game" },
    "game.defaultDescription": {
      ru: "Открой каталог {game}, сравни доступные продукты, их функции, требования и материалы перед выбором.",
      en: "Open the {game} catalog and compare available products, features, requirements and media before choosing.",
    },
    "game.productsTitle": { ru: "Читы для {game}", en: "Cheats for {game}" }, // {game}
    "game.search": { ru: "Поиск по названию", en: "Search by name" },
    "game.empty": { ru: "Читы не найдены", en: "No cheats found" },
    "game.shown": { ru: "Показано: {count}", en: "Shown: {count}" },

    // Product cards (a card is "soon" when the product is marked soon or has no valid offer link)
    // Card footer: what the product page holds, joined with " · "; card.more when it has none of them
    "card.part.features": { ru: "Функции", en: "Features" },
    "card.part.requirements": { ru: "Требования", en: "Requirements" },
    "card.part.media": { ru: "Медиа", en: "Media" },
    "card.more": { ru: "Подробнее", en: "Details" },
    "card.soonBadge": { ru: "Скоро", en: "Soon" },
    "card.soonText": {
      ru: "Ведём переговоры с разработчиками и издателем",
      en: "Negotiating with the developer and publisher",
    },
    "card.soonFooter": { ru: "Продажа после согласования", en: "Sale after approval" },
  },
};
