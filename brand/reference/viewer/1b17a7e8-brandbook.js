/* Alaio Brandbook — меню-accordion, роутинг без перезагрузки и просмотр страницы-изображения.
   Структура и картинки — в brandbook.config.js; этот файл при добавлении разделов не меняется. */
(function () {
  "use strict";

  var cfg = window.BRANDBOOK;

  // Прокрутку при открытии страницы задаёт брендбук (к якорю или наверх), а не браузер
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  var nav = document.getElementById("bb-nav");
  var viewer = document.getElementById("bb-viewer");
  var img = document.getElementById("bb-img");
  
  var CHEVRON =
    '<svg class="bb-icon bb-chevron" viewBox="0 0 14 14" fill="none" aria-hidden="true">' +
    '<path d="M2.5 5l4.5 4.5L11.5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var PLUS = '<span class="bb-icon bb-plus" aria-hidden="true"></span>';

  /* ---------- Данные ---------- */

  var items = [];      // все пункты по id
  var bySlug = {};     // slug → пункт
  var open = {};       // id → раскрыт
  var activeId = null;

  // Скрытые пункты (hidden: true) убираются из дерева целиком
  (function prune(list) {
    for (var i = list.length - 1; i >= 0; i--) {
      if (list[i].hidden) list.splice(i, 1);
      else if (list[i].children) prune(list[i].children);
    }
  })(cfg.menu);

  (function index(list, parent, level) {
    list.forEach(function (item) {
      item.id = items.length;
      item.parent = parent;
      item.level = level;
      if (item.soon) { item.slug = null; item.image = null; }   // «скоро» — без страницы
      items.push(item);
      if (item.slug) bySlug[normalize(item.slug)] = item;
      if (item.open) open[item.id] = true;
      if (item.children) index(item.children, item, level + 1);
    });
  })(cfg.menu, null, 1);

  function normalize(slug) {
    slug = (slug || "").replace(/\/+$/, "");
    return slug.charAt(0) === "/" ? slug : "/" + slug;
  }

  // Адрес страницы — только после #: работает при открытии файла двойным кликом, без сервера
  function href(slug) { return "#" + slug; }

  // Путь к картинке — относительно index.html. В сборке одним файлом (build-share.mjs) картинки
  // встроены: либо прямо в конфиге (data:), либо в таблице window.BRANDBOOK_ASSETS[путь]
  function imageUrl(path) { return (window.BRANDBOOK_ASSETS || {})[path] || path; }

  // Смена адреса — через location.hash, а не History API: так работает и с file://
  function pushUrl(slug) { location.hash = slug; }
  function replaceUrl(slug) { location.replace("#" + slug); }

  function currentSlug() {
    return normalize(decodeURI(location.hash.slice(1)));
  }

  /* ---------- Разметка ---------- */

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function label(text) {
    var s = el("span", "bb-row__label");
    s.textContent = text;
    return s;
  }

  function badge(text) {
    var b = el("span", "bb-soon");
    b.textContent = text;
    return b;
  }

  function renderList(list) {
    var ul = el("ul", "bb-list");
    list.forEach(function (item) { if (!item.offMenu) ul.appendChild(renderItem(item)); });   // offMenu — страница без пункта меню
    return ul;
  }

  function renderItem(item) {
    var li = el("li", "bb-l" + item.level);
    li.dataset.id = item.id;
    var hasChildren = !!(item.children && item.children.some(function (c) { return !c.offMenu; }));
    var icon = item.level === 1 ? PLUS : CHEVRON;
    var subId = "bb-sub-" + item.id;

    if (item.soon) {
      // «Скоро»: неактивная строка с меткой
      var soon = el("div", "bb-row is-soon");
      soon.setAttribute("aria-disabled", "true");
      soon.appendChild(label(item.title));
      soon.appendChild(badge(item.badge || "скоро"));
      li.appendChild(soon);
      return li;
    }

    if (item.slug) {
      // Пункт со страницей: ссылка; если есть вложенные — рядом отдельная кнопка раскрытия
      var a = el("a", "bb-row");
      a.href = href(item.slug);
      a.dataset.slug = normalize(item.slug);
      a.appendChild(label(item.title));
      if (item.badge) { a.classList.add("has-badge"); a.appendChild(badge(item.badge)); }
      li.appendChild(a);

      if (hasChildren) {
        if (item.level === 1) {
          a.insertAdjacentHTML("beforeend", PLUS);
        } else {
          a.classList.add("has-toggle");
          var t = el("button", "bb-toggle", icon);
          t.type = "button";
          t.dataset.toggle = item.id;
          t.setAttribute("aria-controls", subId);
          t.setAttribute("aria-label", "Показать подразделы: " + item.title);
          li.appendChild(t);
        }
      }
    } else {
      // Группа без своей страницы: вся строка раскрывает список
      var b = el("button", "bb-row");
      b.type = "button";
      b.dataset.toggle = item.id;
      b.setAttribute("aria-controls", subId);
      b.appendChild(label(item.title));
      b.insertAdjacentHTML("beforeend", icon);
      li.appendChild(b);
    }

    if (hasChildren) {
      var c = el("div", "bb-collapse");
      c.id = subId;
      c.appendChild(renderList(item.children));
      li.appendChild(c);
    }
    return li;
  }

  nav.appendChild(renderList(cfg.menu));
  document.querySelector("[data-home]").href = href(normalize(cfg.defaultSlug));

  /* ---------- Состояние меню ---------- */

  function liOf(id) { return nav.querySelector('li[data-id="' + id + '"]'); }

  // Строка меню пункта; у страницы без пункта (offMenu) — строка ближайшего видимого родителя
  function rowOf(item) {
    for (var p = item; p; p = p.parent) {
      var li = liOf(p.id);
      if (li) return li.querySelector(":scope > .bb-row");
    }
    return null;
  }

  function syncOpen() {
    items.forEach(function (item) {
      var li = liOf(item.id);
      if (!item.children || !li || !li.querySelector(":scope > .bb-collapse")) return;
      var isOpen = !!open[item.id];
      li.classList.toggle("is-open", isOpen);
      li.querySelectorAll(':scope > [data-toggle], :scope > a.bb-row').forEach(function (n) {
        if (n.dataset.toggle != null || item.level === 1) n.setAttribute("aria-expanded", isOpen);
      });
    });
  }

  function syncActive() {
    nav.querySelectorAll(".bb-row.is-active").forEach(function (n) {
      n.classList.remove("is-active");
      n.removeAttribute("aria-current");
    });
    var li = activeId == null ? null : liOf(activeId);
    if (!li) return;   // offMenu-страница: в меню ничего не подсвечивается
    var row = li.querySelector(":scope > .bb-row");
    row.classList.add("is-active");
    row.setAttribute("aria-current", "page");
  }

  /* ---------- Страница ---------- */

  var pageId = null;        // пункт, чья картинка сейчас показана
  var autoScroll = false;   // идёт прокрутка к якорю — scroll-spy не вмешивается
  var autoTimer;

  // Картинка пункта: своя или (для якоря) ближайшего родителя
  function pageOf(item) {
    if (item.page && bySlug[normalize(item.page)]) return bySlug[normalize(item.page)];   // якорь на чужой странице
    for (var p = item; p; p = p.parent) if (p.image) return p;
    return item;
  }

  // Якоря страницы: её подпункты с anchor и якоря из других мест меню, указавшие её в page
  function anchorsOf(page) {
    return items.filter(function (i) { return i.anchor && pageOf(i) === page; })
      .sort(function (a, b) { return a.anchor - b.anchor; });
  }

  function anchorTop(item) {
    return item.anchor ? Math.round(item.anchor * img.offsetHeight) : 0;
  }

  function scrollToItem(item, smooth) {
    if (document.hidden) smooth = false;   // в скрытой вкладке плавная прокрутка не выполняется — сразу к якорю
    autoScroll = true;
    viewer.scrollTo({ top: anchorTop(item), behavior: smooth ? "smooth" : "auto" });
    clearTimeout(autoTimer);
    autoTimer = setTimeout(function () { autoScroll = false; }, smooth ? 1200 : 50);
  }
  viewer.addEventListener("scrollend", function () {
    if (!autoScroll) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(function () { autoScroll = false; }, 50);
  });

  // Прокрутить меню к пункту. Не scrollIntoView: он обрывает плавную прокрутку картинки
  var sidebar = document.querySelector(".bb-sidebar");
  function revealInSidebar(row) {
    var r = row.getBoundingClientRect(), box = sidebar.getBoundingClientRect();
    if (r.top < box.top) sidebar.scrollTop -= box.top - r.top + 8;
    else if (r.bottom > box.bottom) sidebar.scrollTop += r.bottom - box.bottom + 8;
  }

  // keepOpen — не сворачивать остальное (для scroll-spy внутри одной страницы)
  function setActive(item, keepOpen) {
    activeId = item.id;
    // Открыт только путь к текущему пункту (и сам пункт, если у него есть подразделы) — остальное сворачивается
    if (!keepOpen) open = {};
    for (var p = item.children && !item.manualOpen ? item : item.parent; p; p = p.parent) open[p.id] = true;
    syncOpen();
    syncActive();
    document.title = item.title + " — Alaio Brandbook";
  }

  function show(slug, push) {
    var item = bySlug[slug];
    if (!item) {
      item = bySlug[normalize(cfg.defaultSlug)];
      push = false;
      replaceUrl(normalize(item.slug));
    }

    setActive(item);
    if (push && currentSlug() !== normalize(item.slug)) pushUrl(normalize(item.slug));

    var page = pageOf(item);
    if (page.id === pageId && img.classList.contains("is-loaded")) {
      // Та же картинка — только прокрутка к якорю
      scrollToItem(item, true);
    } else {
      // Меняется только путь к изображению; к якорю — после загрузки, когда известна высота
      pageId = page.id;
      img.classList.remove("is-loaded");
      renderHotspots();
      renderNext();
      img.alt = page.title;
      viewer.scrollTop = 0;
      if (page.image) img.src = imageUrl(page.image); else img.removeAttribute("src");
    }

    var row = rowOf(item);
    if (row) setTimeout(function () { revealInSidebar(row); }, 240);
  }

  /* Кликабельные области: позиция считается от реального размера картинки на экране */
  var hotspots = [];

  function renderHotspots() {
    hotspots.forEach(function (a) { a.remove(); });
    hotspots = [];
    renderWidgets();
    var page = items[pageId];
    if (!page || !page.links || !img.classList.contains("is-loaded")) return;
    page.links.forEach(function (link) {
      var target = bySlug[normalize(link.to)];
      var a = el("a", "bb-hotspot");
      a.href = href(normalize(link.to));
      a.dataset.slug = normalize(link.to);
      a.setAttribute("aria-label", target ? target.title : link.to);
      hotspots.push(a);
      viewer.appendChild(a);
    });
    placeHotspots();
  }

  function placeHotspots() {
    var page = items[pageId];
    hotspots.forEach(function (a, i) {
      var r = page.links[i].area;
      a.style.left = img.offsetLeft + r[0] * img.offsetWidth + "px";
      a.style.top = img.offsetTop + r[1] * img.offsetHeight + "px";
      a.style.width = r[2] * img.offsetWidth + "px";
      a.style.height = r[3] * img.offsetHeight + "px";
    });
  }

  /* Интерактивные блоки поверх картинки (widgets в конфиге): код блока — в отдельном файле,
     регистрируется в window.BRANDBOOK_WIDGETS[type]; макет блока масштабируется вместе с картинкой */
  var widgets = [];

  function renderWidgets() {
    widgets.forEach(function (w) { w.remove(); });
    widgets = [];
    var page = items[pageId];
    if (!page || !page.widgets || !img.classList.contains("is-loaded")) return;
    page.widgets.forEach(function (spec) {
      var mount = (window.BRANDBOOK_WIDGETS || {})[spec.type];
      if (!mount) return;
      var box = el("div", "bb-widget");
      var stage = el("div", "bb-widget__stage");
      stage.style.width = spec.design[0] + "px";
      stage.style.height = spec.design[1] + "px";
      box.appendChild(stage);
      viewer.appendChild(box);
      widgets.push(box);
      mount(stage, cfg, imageUrl);
    });
    placeWidgets();
  }

  function placeWidgets() {
    var page = items[pageId];
    widgets.forEach(function (box, i) {
      var spec = page.widgets[i], r = spec.area;
      box.style.left = img.offsetLeft + r[0] * img.offsetWidth + "px";
      box.style.top = img.offsetTop + r[1] * img.offsetHeight + "px";
      box.style.width = r[2] * img.offsetWidth + "px";
      box.style.height = r[3] * img.offsetHeight + "px";
      box.firstChild.style.transform = "scale(" + (r[2] * img.offsetWidth) / spec.design[0] + ")";
    });
  }

  if (window.ResizeObserver) new ResizeObserver(function () { placeHotspots(); placeWidgets(); }).observe(img);

  viewer.addEventListener("click", function (e) {
    var a = e.target.closest(".bb-hotspot");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    show(a.dataset.slug, true);
  });

  /* ---------- Следующая страница ---------- */

  // Страницы в порядке меню для «Далее»: без offMenu и без noNext (у самой страницы или у её группы)
  function inChain(item) {
    if (!item.image || item.offMenu) return false;
    for (var p = item; p; p = p.parent) if (p.noNext) return false;
    return true;
  }
  var pages = items.filter(inChain);
  var nextEl = document.getElementById("bb-next");
  var nextTitle = document.getElementById("bb-next-title");
  var nextFill = document.getElementById("bb-next-fill");
  var PULL = 1200;         // сколько «докрутить» после конца страницы, px прокрутки колеса
  var DWELL = 800;         // пауза в конце страницы, прежде чем докрутка начнёт засчитываться, мс
  var pull = 0, pullTimer, lockUntil = 0, endSince = 0;

  function nextPage() {
    var i = pages.indexOf(items[pageId]);
    return i >= 0 ? pages[i + 1] : null;
  }

  function renderNext() {
    endSince = 0;
    var next = img.classList.contains("is-loaded") ? nextPage() : null;
    nextEl.hidden = !next;
    setPull(0);
    if (!next) return;
    nextTitle.textContent = next.title;
    nextEl.href = href(normalize(next.slug));
    nextEl.dataset.slug = normalize(next.slug);
  }

  function setPull(v) {
    pull = Math.max(0, v);
    nextFill.style.transform = "scaleX(" + Math.min(1, pull / PULL) + ")";
  }

  function atEnd() { return viewer.scrollTop + viewer.clientHeight >= viewer.scrollHeight - 2; }

  // Когда дошли до конца страницы — отсчёт паузы DWELL; ушли выше — сброс
  viewer.addEventListener("scroll", function () {
    if (atEnd()) { if (!endSince) endSince = Date.now(); }
    else { endSince = 0; setPull(0); }
  }, { passive: true });

  function pullBy(delta) {
    if (nextEl.hidden || Date.now() < lockUntil) return;
    if (delta <= 0 || !atEnd()) { if (delta < 0) setPull(0); return; }
    if (!endSince) endSince = Date.now();
    if (Date.now() - endSince < DWELL) return;   // сначала — задержаться в конце страницы
    setPull(pull + delta);
    clearTimeout(pullTimer);
    pullTimer = setTimeout(function () { setPull(0); }, 700);   // отпустили — шкала сбрасывается
    if (pull >= PULL) {
      clearTimeout(pullTimer);
      lockUntil = Date.now() + 1200;  // инерция колеса не перелистывает дальше
      show(nextEl.dataset.slug, true);
    }
  }

  viewer.addEventListener("wheel", function (e) { pullBy(e.deltaY); }, { passive: true });

  var touchY = null;
  viewer.addEventListener("touchstart", function (e) { touchY = e.touches[0].clientY; }, { passive: true });
  viewer.addEventListener("touchmove", function (e) {
    if (touchY == null) return;
    var y = e.touches[0].clientY;
    pullBy((touchY - y) * 1.5);
    touchY = y;
  }, { passive: true });
  viewer.addEventListener("touchend", function () { touchY = null; });

  nextEl.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(nextEl.dataset.slug, true);
  });

  img.addEventListener("load", function () {
    img.classList.add("is-loaded");
    lockUntil = Date.now() + 900;
    renderNext();
    renderHotspots();
    var item = items[activeId];
    if (item && item.anchor && pageOf(item).id === pageId) scrollToItem(item, false);
  });

  // Scroll-spy: при ручной прокрутке картинки подсвечивается якорь, до которого дошли
  viewer.addEventListener("scroll", function () {
    if (autoScroll || pageId == null || !img.classList.contains("is-loaded")) return;
    var page = items[pageId];
    var anchors = anchorsOf(page);
    if (!anchors.length) return;

    var y = viewer.scrollTop + 80;
    var atBottom = viewer.scrollTop + viewer.clientHeight >= viewer.scrollHeight - 2;
    var current = page;
    anchors.forEach(function (a) { if (atBottom || anchorTop(a) <= y) current = a; });
    if (atBottom) current = anchors[anchors.length - 1];

    if (current.id !== activeId) {
      setActive(current, true);
      replaceUrl(normalize(current.slug));
    }
  }, { passive: true });

  /* ---------- События ---------- */

  nav.addEventListener("click", function (e) {
    var toggle = e.target.closest("[data-toggle]");
    if (toggle) {
      var id = toggle.dataset.toggle;
      open[id] = !open[id];
      syncOpen();
      // Группа с page: при раскрытии сразу показывает свою страницу
      var group = items[id];
      if (open[id] && group.page) show(normalize(group.page), true);
      return;
    }
    var link = e.target.closest("a[data-slug]");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    var item = bySlug[link.dataset.slug];
    // Повторный клик по активному разделу 1-го уровня с подразделами — сворачивает его
    if (item.id === activeId && item.children && item.level === 1) {
      open[item.id] = !open[item.id];
      syncOpen();
      return;
    }
    // Пункт с manualOpen (например, «Все инструменты»): клик по названию раскрывает список,
    // повторный клик по уже открытому — сворачивает; сам при прокрутке он не раскрывается
    if (item.manualOpen && item.children) {
      var wasOpen = !!open[item.id] && item.id === activeId;
      show(link.dataset.slug, true);
      open[item.id] = !wasOpen;
      syncOpen();
      return;
    }
    show(link.dataset.slug, true);
  });

  document.querySelector("[data-home]").addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(normalize(cfg.defaultSlug), true);
  });

  // Назад/вперёд и ручная правка адреса; свою же смену адреса (pushUrl) пропускаем
  function onUrlChange() {
    var item = items[activeId];
    if (!item || normalize(item.slug) !== currentSlug()) show(currentSlug(), false);
  }
  window.addEventListener("hashchange", onUrlChange);

  show(currentSlug(), false);
})();
