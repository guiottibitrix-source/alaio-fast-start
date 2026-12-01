/*
 * Alaio Brandbook — структура меню и соответствие страниц изображениям.
 *
 * Чтобы добавить раздел, достаточно дописать объект сюда — компонент меню не трогать.
 *
 * Поля пункта:
 *   title    — подпись в меню (обязательно)
 *   slug     — адрес страницы после #, например "/product/crm" → index.html#/product/crm.
 *              Без slug пункт — только группа (раскрывается, но не открывает страницу)
 *   image    — картинка страницы, путь относительно index.html, например "pages/crm.jpg"
 *   page     — у якоря: slug страницы, на картинке которой якорь (если это не родитель), например "/product/combinations"
 *   anchor   — якорь внутри картинки родителя: доля высоты картинки (0…1), где начинается раздел.
 *              Пункт с anchor без image показывает картинку родителя и прокручивает к этому месту.
 *              Доля, а не px — якорь не сбивается при замене картинки на версию другого разрешения
 *   links    — кликабельные области на картинке: { to: slug, area: [x, y, ширина, высота] } в долях картинки (0…1)
 *   children — вложенные пункты (до трёх уровней)
 *   page     — для группы без своей страницы: slug пункта, который открывается вместе с раскрытием группы
 *   open     — раскрыт при первой загрузке (необязательно)
 *   manualOpen — true: подпункты раскрываются только по клику на пункт (повторный клик — сворачивает) или chevron;
 *              сами при прокрутке страницы не раскрываются (но открыты, если открыт один из подпунктов)
 *   badge    — метка рядом с названием, например "в работе"; пункт остаётся рабочим
 *   soon     — true: пункт виден с меткой «скоро», но не кликается и пропускается в «Далее»
 *   widgets  — интерактивные блоки поверх картинки: { type, area: [x, y, ширина, высота] в долях, design: [ширина, высота] в px макета }
 *   offMenu  — true: страница есть и открывается по адресу/ссылке (links), но в меню и в «Далее» не показывается
 *   noNext   — true у группы или страницы: её страницы не входят в «Далее» и перелистывание прокруткой
 *   hidden   — true: пункт скрыт из меню, из «Далее» и из адресов (вернуть — удалить строку)
 */
window.BRANDBOOK = {
  // Страница, которая открывается без # в адресе или по неизвестному адресу
  defaultSlug: "/brand/logo",

  /*
   * Калькулятор баннеров (страница «Сочетания цветов»): фича + тема → баннер.
   * Цвета кнопок: active — цвет фичи, light / bright / dark — ступени 50 / 500 / 950 её шкалы.
   * AI Assistants, CRM, Tasks — из Figma (node 3662:11358); Collaboration, HR & Automation, E-commerce —
   * сняты с палитры на странице «Концепция» (в Figma этих состояний нет).
   * ink: true — тёмный текст и иконки на кнопке (белый на жёлтом нечитаем).
   * Баннеры — pages/calculator/<фича>-<тема>.jpg, по названиям присланных файлов.
   */
  calculator: {
    initial: { feature: "tasks", theme: "light" },
    features: [
      { id: "ai-assistants", title: "AI Assistants",   active: "#9C65ED", light: "#F4EEFF", bright: "#8C63EF", dark: "#2E1461" },
      { id: "crm",           title: "CRM",             active: "#5868EE", light: "#EDF3FF", bright: "#5868EE", dark: "#191A4D" },
      { id: "tasks",         title: "Tasks",           active: "#EE5EA0", light: "#FCF3F8", bright: "#EE5EA0", dark: "#4C0B23" },
      { id: "collaboration", title: "Collaboration",   active: "#FF7073", light: "#FFF1F1", bright: "#F65153", dark: "#470809" },
      { id: "hr-automation", title: "HR & Automation", active: "#FF9900", light: "#FDFAE9", bright: "#FF9900", dark: "#471700" },
      { id: "e-commerce",    title: "E-commerce",      active: "#FFC800", light: "#FEFEE6", bright: "#FFC800", dark: "#432304", ink: true },
    ],
    themes: [
      { id: "light",  title: "Light" },
      { id: "bright", title: "Bright" },
      { id: "dark",   title: "Dark" },
    ],
    // Путь к баннеру: {feature} и {theme} подставляются из id
    banner: "pages/calculator/{feature}-{theme}.jpg",
  },

  menu: [
    { title: "Общие моменты", soon: true, slug: "/general" },   // «скоро»: страницы ещё нет
    { title: "Копирайтинг",   soon: true, slug: "/copywriting" },
    {
      title: "Графический дизайн",
      open: true,
      children: [
        {
          title: "Айдентика бренда",
          children: [
            { title: "Логотип",               slug: "/brand/logo",            image: "pages/logo.jpg" },
            { title: "Цвета",                 slug: "/brand/colors",          image: "pages/colors.jpg" },
            { title: "Градиент",              slug: "/brand/gradient",        image: "pages/gradient.jpg" },
            { title: "Логотип и фон",         slug: "/brand/logo-background", image: "pages/logo-background.jpg" },
            { title: "Монохромные версии",    slug: "/brand/logo-monochrome", image: "pages/logo-monochrome.jpg" },
            { title: "Недопустимые вариации", slug: "/brand/logo-dos-donts",  image: "pages/logo-dos-donts.jpg" },
            { title: "Типографика",           slug: "/brand/typography",      image: "pages/typography.jpg" },
          ],
        },
        {
          title: "Брендовые материалы",
          children: [
            { title: "Баннеры",     slug: "/materials/banners",       image: "pages/banners.jpg" },
            { title: "Паттерны",    slug: "/materials/pattern",       image: "pages/pattern.jpg" },
            { title: "Иллюстрации", slug: "/materials/illustrations", image: "pages/illustrations.jpg" },
          ],
        },
        {
          title: "Айдентика инструментов",
          page: "/product/concept",   // раскрытие группы сразу открывает страницу «Инструменты»
          children: [
            {
              title: "Инструменты",
              slug: "/product/concept",
              image: "pages/concept.jpg",
              manualOpen: true,   // список тулзов раскрывается по клику на пункт или chevron, сам при прокрутке — нет
              // Кликабельные области на картинке (x, y, ширина, высота — доли картинки 1862×7677):
              // кнопки направлений → страницы тулзов, ссылка внизу → «Сочетания цветов»
              links: [
                { to: "/product/ai",             area: [0.03974, 0.18301, 0.13426, 0.00912] },
                { to: "/product/crm",            area: [0.19817, 0.18301, 0.11708, 0.00912] },
                { to: "/product/tasks",          area: [0.33888, 0.18301, 0.11708, 0.00912] },
                { to: "/product/collaboration",  area: [0.48013, 0.18301, 0.13480, 0.00912] },
                { to: "/product/hr-automation",  area: [0.63856, 0.18301, 0.15091, 0.00912] },
                { to: "/product/e-commerce",     area: [0.81364, 0.18301, 0.13480, 0.00912] },
                { to: "/product/combinations",   area: [0.52900, 0.91546, 0.43502, 0.00612] },   // «Смотреть все сочетания…»
              ],
              children: [
                // Страницы тулзов — из меню и по кнопкам на «Инструментах», в «Далее» не попадают (noNext)
                { title: "CRM",             slug: "/product/crm",           image: "pages/crm.jpg",           noNext: true },
                { title: "AI Assistants",   slug: "/product/ai",            image: "pages/ai-assistants.jpg", noNext: true },
                { title: "Task",            slug: "/product/tasks",         image: "pages/tasks.jpg",         noNext: true },
                { title: "Collaboration",   slug: "/product/collaboration", image: "pages/collaboration.jpg", noNext: true },
                { title: "E-commerce",      slug: "/product/e-commerce",    image: "pages/e-commerce.jpg",    noNext: true },
                { title: "HR & Automation", slug: "/product/hr-automation", image: "pages/hr-automation.jpg", noNext: true },
              ],
            },
            {
              title: "Сочетания цветов",
              slug: "/product/combinations",
              image: "pages/combinations.jpg",
              manualOpen: true,
              // Интерактивный блок поверх картинки: «Калькулятор» (Figma BrandBook, node 3662:11358).
              // area — место блока на картинке в долях [x, y, ширина, высота] (картинка 1862×14973, блок y 729–1518); свёрстан в 1241×526
              // (как фрейм Figma и ширина картинки) и масштабируется вместе с ней.
              widgets: [{ type: "banner-calculator", area: [0, 0.04869, 1, 0.05270], design: [1241, 526] }],
              children: [
                // Якоря: «Генератор баннеров» (540 из 14973 px), «Допустимые сочетания» — с секции «Тональность» (1652)
                { title: "Генератор баннеров",   slug: "/product/combinations/generator", anchor: 0.0361 },
                { title: "Допустимые сочетания", slug: "/product/combinations/allowed",   anchor: 0.1103 },
              ],
            },
            { title: "Визуальные решения", slug: "/product/visual-solutions", image: "pages/visual-solutions.jpg" },
            { title: "Продуктовые скрины", slug: "/materials/interface",      image: "pages/interface.jpg" },
          ],
        },
      ],
    },
    {
      title: "Alaio Partners",
      children: [
        {
          title: "Partners Program",
          children: [
            { title: "Айдентика программы", slug: "/partners/program/identity", image: "pages/partners-identity.jpg" },
            { title: "Визуальные решения",  slug: "/partners/program/visual",   image: "pages/partners-visual.jpg" },
          ],
        },
        {
          title: "Co-Branding",
          children: [
            { title: "Айдентика ко-брендинга", slug: "/partners/cobranding/identity", image: "pages/cobranding-identity.jpg" },
            { title: "Визуальные решения",     slug: "/partners/cobranding/visual",   image: "pages/cobranding-visual.jpg" },
          ],
        },
      ],
    },
    { title: "Motion design",  soon: true, slug: "/motion" },
  ],
};
