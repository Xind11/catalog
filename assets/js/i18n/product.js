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
    // Links to the same cheat in other games, right of the name
    "product.siblings.title": { ru: "Также для других игр", en: "Also for other games" },
    "product.siblings.more": { ru: "Ещё {n}", en: "{n} more" }, // {n}

    // Switch under the media carousel: each button expands its block
    "product.anchorNav": { ru: "Функции и системные требования", en: "Features and system requirements" },
    "product.anchor.features": { ru: "Функции", en: "Features" },
    "product.anchor.requirements": { ru: "Системные требования", en: "System requirements" },

    // Media carousel
    "product.media.title": { ru: "Скриншоты и видео", en: "Screenshots & video" },
    "product.carousel.name": { ru: "карусель", en: "carousel" },
    "product.carousel.slide": { ru: "слайд", en: "slide" },
    "product.carousel.prev": { ru: "Предыдущий слайд", en: "Previous slide" },
    "product.carousel.next": { ru: "Следующий слайд", en: "Next slide" },
    "product.carousel.show": { ru: "Показать слайд {n}", en: "Show slide {n}" }, // {n}
    "product.media.zoom": { ru: "Увеличить {name}", en: "Enlarge {name}" }, // {name}
    "product.media.imageWord": { ru: "изображение", en: "image" },
    "product.media.imageAlt": { ru: "Изображение продукта", en: "Product image" },
    "product.media.videoTitle": { ru: "Видео продукта", en: "Product video" },
    "product.media.errorNote": { ru: "Медиа недоступно — показана заглушка", en: "Media unavailable — showing a placeholder" },

    // Features block: "36 функций в 7 разделах", search, section buttons
    "product.features.inSections": { ru: "в {n} {noun}", en: "in {n} {noun}" }, // {n} {noun}
    "product.features.search": { ru: "Найти функцию", en: "Find a feature" },
    "product.features.sections": { ru: "Разделы функций", en: "Feature sections" },
    "product.features.all": { ru: "Все функции", en: "All features" },
    "product.features.empty": {
      ru: "Ничего не нашлось — попробуй другое слово.",
      en: "Nothing found — try another word.",
    },

    // Requirements block
    "product.requirements.caption": {
      ru: "Проверь, что твоё устройство подходит, ещё до покупки.",
      en: "Make sure your device fits before you buy.",
    },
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
