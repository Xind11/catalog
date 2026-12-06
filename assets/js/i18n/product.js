/* Product page strings: heading, quick navigation, media / features / requirements sections
   and the purchase panel. Placeholders: {brand} {mark} {market} plus the variables noted below.
   Admin overrides are stored in settings.texts and win over these defaults. */
(window.STORE_I18N = window.STORE_I18N || {}).product = {
  title: "Карточка товара",
  keys: {
    // Heading
    "product.backToCatalog": { ru: "Каталог", en: "Catalog" },
    "product.kicker": { ru: "{game} — карточка чита", en: "{game} — cheat details" }, // {game}
    "product.soonBadge": { ru: "Скоро", en: "Soon" },

    // Quick navigation (sticky dock above the sections)
    "product.anchorNav": { ru: "Быстрая навигация по продукту", en: "Product quick navigation" },
    "product.anchor.media": { ru: "Медиа", en: "Media" },
    "product.anchor.features": { ru: "Функции", en: "Features" },
    "product.anchor.requirements": { ru: "Требования", en: "Requirements" },

    // 01 — media
    "product.media.title": { ru: "Скриншоты и видео", en: "Screenshots & video" },
    "product.media.caption": {
      ru: "Как выглядит интерфейс и как чит работает в игре.",
      en: "What the interface looks like and how the cheat works in game.",
    },
    "product.media.emptyTitle": { ru: "Материалы пока не добавлены", en: "No media yet" },
    "product.media.emptyText": {
      ru: "Фото и видео появятся здесь после публикации материалов.",
      en: "Screenshots and videos will appear here once they are published.",
    },
    "product.media.zoom": { ru: "Увеличить {name}", en: "Enlarge {name}" }, // {name}
    "product.media.imageWord": { ru: "изображение", en: "image" },
    "product.media.imageAlt": { ru: "Изображение продукта", en: "Product image" },
    "product.media.videoTitle": { ru: "Видео продукта", en: "Product video" },
    "product.media.errorNote": { ru: "Медиа недоступно — показана заглушка", en: "Media unavailable — showing a placeholder" },

    // 02 — features
    "product.features.title": { ru: "Что умеет", en: "What it does" },
    "product.features.caption": {
      ru: "Полный список функций — на одной странице.",
      en: "The full feature list — on one page.",
    },
    "product.features.groupsCaption": {
      ru: "Раскрой раздел, чтобы увидеть все функции внутри него.",
      en: "Expand a section to see every feature inside it.",
    },
    "product.features.empty": { ru: "Описание функций пока не добавлено.", en: "Feature descriptions have not been added yet." },
    "product.features.collapse": { ru: "Свернуть", en: "Collapse" },

    // 03 — system requirements
    "product.requirements.title": { ru: "Системные требования", en: "System requirements" },
    "product.requirements.caption": {
      ru: "Проверь, что твой ПК подходит, ещё до покупки.",
      en: "Make sure your PC fits before you buy.",
    },
    "product.requirements.empty": { ru: "Требования пока не указаны.", en: "Requirements have not been specified yet." },
    "product.requirements.hint": {
      ru: "Не знаешь, где посмотреть характеристики?",
      en: "Not sure where to find your PC specifications?",
    },
    "product.requirements.hintLink": { ru: "Открыть инструкцию по проверке ПК", en: "Open the PC check guide" },

    // Purchase panel
    "purchase.title": { ru: "Срок доступа", en: "Access period" },
    "purchase.periods": { ru: "Срок доступа", en: "Access period" },
    "purchase.selected": { ru: "Выбран срок: {period}.", en: "Selected duration: {period}." }, // {period}
    "purchase.noOffer": { ru: "Для этого срока лот ещё не добавлен.", en: "No offer has been added for this duration yet." },
    "purchase.buy": { ru: "Купить на {market}", en: "Buy on {market}" },
    "purchase.buyNote": { ru: "Нужный лот откроется в новой вкладке.", en: "The selected listing will open in a new tab." },
    "purchase.buyLater": {
      ru: "Кнопка станет доступна после добавления лота к реальному продукту.",
      en: "The button will become available after a listing is added.",
    },
    "purchase.agreement": { ru: "Пользовательское соглашение", en: "Terms of Use" },
    "purchase.note": {
      ru: "Оплата и получение заказа — на {market}. Цена указана в лоте.",
      en: "Payment and delivery are handled on {market}. The price is shown in the listing.",
    },

    // Purchase panel of a "soon" product
    "purchase.soon.title": { ru: "Скоро в продаже", en: "Coming soon" },
    "purchase.soon.heading": { ru: "Скоро появится", en: "Coming soon" },
    "purchase.soon.text": {
      ru: "Этот продукт уже есть в каталоге, но покупка пока отключена. Продажи откроются сразу после релиза.",
      en: "This product is already listed in the catalog, but purchasing is disabled. Sales will open right after release.",
    },
    "purchase.soon.button": { ru: "Пока недоступно", en: "Not available yet" },
    "purchase.soon.note": {
      ru: "Продажи откроются после публикации продукта.",
      en: "Sales will open after the product is released.",
    },
  },
};
