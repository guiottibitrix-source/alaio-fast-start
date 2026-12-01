/* Alaio Brandbook — «Калькулятор» баннеров на странице «Сочетания цветов».
   Фича + тема → готовый баннер (pages/calculator/*.jpg). Вёрстка по Figma BrandBook, node 3662:11358:
   три колонки в макете 1241×526, кнопки 46 px, радиус 10, Inter Bold 16 / −0.64; баннер 326×402 в поле 698×484.
   Данные (фичи, цвета, путь к баннерам) — в brandbook.config.js → calculator. */
(function () {
  "use strict";

  // Иконки кнопок — Solid Icon «Chevron to the Right» и «Sended» из Figma (30×30, подложка rx 5),
  // встроены SVG, чтобы подложку можно было красить в цвет выбранной фичи
  var PATH = {
    chevron: "M11.6162 6.61621C12.1044 6.12806 12.8956 6.12806 13.3838 6.61621L20.8838 14.1162C21.1182 14.3506 21.25 14.6685 21.25 15C21.25 15.3315 21.1182 15.6494 20.8838 15.8838L13.3838 23.3838C12.8956 23.8719 12.1044 23.8719 11.6162 23.3838C11.1281 22.8956 11.1281 22.1044 11.6162 21.6162L18.2324 15L11.6162 8.38379C11.1281 7.89563 11.1281 7.10437 11.6162 6.61621Z",
    check: "M22.45 8.17871C22.9381 7.69076 23.7294 7.69062 24.2175 8.17871C24.7054 8.66681 24.7054 9.45819 24.2175 9.94629L13.3313 20.8313C12.8431 21.3195 12.0519 21.3195 11.5637 20.8313L6.61621 15.8838C6.12806 15.3956 6.12806 14.6044 6.61621 14.1162C7.10437 13.6281 7.89563 13.6281 8.38379 14.1162L12.4475 18.1799L22.45 8.17871Z",
  };
  var GLASS = { fill: "#FFFFFF", opacity: 0.3 };   // полупрозрачная белая подложка

  function icon(shape, color, plate) {
    return '<svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">' +
      '<rect width="30" height="30" rx="5" fill="' + plate.fill + '" fill-opacity="' + plate.opacity + '"/>' +
      '<path d="' + PATH[shape] + '" fill="' + color + '"/></svg>';
  }

  var INK = "#251E49", CLOUD = "#F4F4F4", WHITE = "#FFFFFF";

  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function column(cls, num, title) {
    var col = el("div", "bc-col " + cls);
    var ol = el("ol", "bc-title");
    ol.start = num;
    var li = el("li");
    li.textContent = title;
    ol.appendChild(li);
    col.appendChild(ol);
    return col;
  }

  function button(label) {
    var b = el("button", "bc-btn");
    b.type = "button";
    b.setAttribute("role", "radio");
    var t = el("span", "bc-btn__label");
    t.textContent = label;
    var i = el("span", "bc-btn__icon");
    b.appendChild(t);
    b.appendChild(i);
    return b;
  }

  var resolvePath = function (p) { return p; };

  // bg — фон кнопки; text — цвет текста; ico — [форма, цвет значка, подложка]
  function paint(btn, bg, text, ico, selected) {
    btn.style.background = bg;
    btn.style.color = text;
    btn.setAttribute("aria-checked", selected ? "true" : "false");
    btn.tabIndex = selected ? 0 : -1;
    btn.querySelector(".bc-btn__icon").innerHTML = icon(ico[0], ico[1], ico[2]);
  }

  function mount(root, data, resolve) {
    resolve = resolve || function (p) { return p; };
    resolvePath = resolve;   // пути баннеров — через общий imageUrl (в сборке одним файлом — встроенные data:)
    var state = { feature: data.initial.feature, theme: data.initial.theme };
    var byId = {};
    data.features.forEach(function (f) { byId[f.id] = f; });

    var wrap = el("div", "bc");

    var colF = column("bc-col--feature", 1, "Выберите инструмент");
    var listF = el("div", "bc-list");
    listF.setAttribute("role", "radiogroup");
    listF.setAttribute("aria-label", "Инструмент");
    var btnF = data.features.map(function (f) {
      var b = button(f.title);
      b.dataset.value = f.id;
      listF.appendChild(b);
      return b;
    });
    colF.appendChild(listF);

    var colT = column("bc-col--theme", 2, "Выберите тему");
    var listT = el("div", "bc-list");
    listT.setAttribute("role", "radiogroup");
    listT.setAttribute("aria-label", "Тема");
    var btnT = data.themes.map(function (t) {
      var b = button(t.title);
      b.dataset.value = t.id;
      listT.appendChild(b);
      return b;
    });
    colT.appendChild(listT);

    var colR = column("bc-col--result", 3, "Получите готовый баннер");
    var field = el("div", "bc-field");
    var frame = el("div", "bc-banner");
    frame.setAttribute("aria-live", "polite");
    var imgs = [el("img", "bc-banner__img is-shown"), el("img", "bc-banner__img")];
    imgs.forEach(function (i) { i.width = 326; i.height = 402; i.alt = ""; frame.appendChild(i); });
    field.appendChild(frame);
    colR.appendChild(field);

    wrap.appendChild(colF);
    wrap.appendChild(colT);
    wrap.appendChild(colR);
    root.appendChild(wrap);

    function src(featureId, themeId) {
      return resolve(data.banner.replace("{feature}", featureId).replace("{theme}", themeId));
    }

    // Все 18 баннеров заранее — переключение без задержки
    data.features.forEach(function (f) {
      data.themes.forEach(function (t) { new Image().src = src(f.id, t.id); });
    });

    function renderButtons() {
      var f = byId[state.feature];
      // Фича: не выбрана — Soft Cloud и шеврон; выбрана — цвет фичи и галочка
      btnF.forEach(function (b) {
        var ff = byId[b.dataset.value];
        var on = b.dataset.value === state.feature;
        var fg = on && !ff.ink ? WHITE : INK;
        paint(b, on ? ff.active : CLOUD, fg, [on ? "check" : "chevron", fg, GLASS], on);
      });
      // Тема (Figma node 3666:11944): defolt — Soft Cloud, шеврон на подложке цвета темы;
      // done — фон цвета темы и галочка на полупрозрачной подложке
      btnT.forEach(function (b) {
        var id = b.dataset.value;
        var on = id === state.theme;
        var tone = f[id];                                        // light / bright / dark выбранной фичи
        var onTone = id === "light" || (id === "bright" && f.ink) ? INK : WHITE;   // цвет поверх tone
        if (on) paint(b, tone, onTone, ["check", onTone, GLASS], true);
        else paint(b, CLOUD, INK, ["chevron", onTone, { fill: tone, opacity: 1 }], false);
      });
    }

    // Плавная смена баннера: новый слой проявляется поверх старого
    var front = 0, token = 0;
    function renderBanner(instant) {
      var next = src(state.feature, state.theme);
      var f = byId[state.feature], t = state.theme;
      var label = "Баннер: " + f.title + ", " + t.charAt(0).toUpperCase() + t.slice(1);
      if (instant) {
        imgs[front].src = next;
        imgs[front].alt = label;
        return;
      }
      var my = ++token;
      var back = 1 - front;
      var img = imgs[back];
      img.alt = label;
      var swap = function () {
        if (my !== token) return;   // уже выбрали другое — этот кадр не показываем
        imgs[front].classList.remove("is-shown");
        img.classList.add("is-shown");
        front = back;
      };
      img.onload = swap;
      img.onerror = swap;
      img.src = next;
      if (img.complete && img.naturalWidth) swap();
    }

    function select(kind, value) {
      if (state[kind] === value) return;
      state[kind] = value;
      renderButtons();
      renderBanner(false);
    }

    function wire(list, kind, buttons) {
      list.addEventListener("click", function (e) {
        var b = e.target.closest(".bc-btn");
        if (b) select(kind, b.dataset.value);
      });
      // Стрелки вверх/вниз — как у обычной группы радиокнопок
      list.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var i = buttons.findIndex(function (b) { return b.dataset.value === state[kind]; });
        var n = buttons[(i + d + buttons.length) % buttons.length];
        select(kind, n.dataset.value);
        n.focus();
      });
    }
    wire(listF, "feature", btnF);
    wire(listT, "theme", btnT);

    renderButtons();
    renderBanner(true);
  }

  window.BRANDBOOK_WIDGETS = window.BRANDBOOK_WIDGETS || {};
  window.BRANDBOOK_WIDGETS["banner-calculator"] = function (root, cfg, resolve) {
    mount(root, cfg.calculator, resolve);
  };
})();
