/* Ardisce — the founder page's own script (24 Dec 2026; the theme circle added
   1 Jan 2027).

   Two controls, the same two the rest of the site carries: the language button
   and the day/night button. Both read and write the keys the other pages
   already use (fc-lang, fc-theme), so a visitor who reads the site in Arabic
   finds this page in Arabic too, and the choice made here carries back.

   The words on the page are written in both languages in the HTML itself; this
   file only moves the document between them, plus the tab title and the two
   button labels, which cannot be written twice in the same element.

   The day/night switch is the one from js/app.js: the new palette is revealed
   through a circle that opens out of the button that was pressed, so every card
   turns exactly as the edge passes over it instead of the whole page flipping
   at once. The stylesheet for it (html.theme-wipe-vt and .fx-theme-wipe) is
   already in css/app.css, which this page loads. */
(function () {
  var html = document.documentElement;
  var body = document.body;
  var langBtn = document.getElementById("langBtn");
  var themeBtn = document.getElementById("themeBtn");
  var meta = document.querySelector('meta[name="theme-color"]');

  var COPY = {
    en: {
      title: "Ahmed Gamal El-Kassar — Founder of Ardisce · أحمد جمال القصار",
      langBtn: "ع",
      langTitle: "التبديل إلى العربية",
      theme: "Toggle theme"
    },
    ar: {
      title: "أحمد جمال القصار — مؤسس آرديس | Ahmed Gamal El-Kassar",
      langBtn: "EN",
      langTitle: "Switch to English",
      theme: "تبديل الوضع"
    }
  };

  var lang = "en";

  /* the language the reader picked on the site, or the one asked for in the
     address (?lang=ar), which is how the previews are taken */
  try {
    var stored = localStorage.getItem("fc-lang");
    if (stored === "ar" || stored === "en") lang = stored;
  } catch (e) { /* private mode: English */ }
  try {
    var asked = new URLSearchParams(location.search).get("lang");
    if (asked === "ar" || asked === "en") lang = asked;
  } catch (e) { }

  function applyChrome() {
    var c = COPY[lang];
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    body.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = c.title;
    langBtn.textContent = c.langBtn;
    langBtn.setAttribute("aria-label", c.langTitle);
    langBtn.setAttribute("title", c.langTitle);
    themeBtn.setAttribute("aria-label", c.theme);
    themeBtn.setAttribute("title", c.theme);
  }

  /* ---------- the day/night switch ----------
     The strip the browser paints above the page - the status bar on a phone -
     takes its colour from theme-color. It is read from the page's own
     background, so the top always matches the page, exactly as on the rest of
     the site. */
  function pageGround() {
    var bg = getComputedStyle(body).getPropertyValue("--bg").trim();
    return bg || (body.classList.contains("light") ? "#F3EDE6" : "#0B0B0B");
  }

  /* how long the theme circle takes. Change this one number and the stylesheet
     follows: it is handed to the page as --theme-wipe-dur before the wipe
     starts. */
  var WIPE_MS = 1000;

  function applyTheme(light) {
    body.classList.toggle("light", light);
    themeBtn.setAttribute("aria-pressed", String(light));
    if (meta) meta.content = pageGround();
    try { localStorage.setItem("fc-theme", light ? "light" : "dark"); } catch (e) { }
  }

  function setTheme(light, btn) {
    html.style.setProperty("--theme-wipe-dur", WIPE_MS + "ms");
    var apply = function () { applyTheme(light); };
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(); return; }
    /* the circle starts on the button, wherever the bar sits, and has to be big
       enough to reach the farthest corner of the page */
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    if (btn) {
      var r = btn.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
    }
    var reach = Math.ceil(Math.max(
      Math.hypot(cx, cy),
      Math.hypot(window.innerWidth - cx, cy),
      Math.hypot(cx, window.innerHeight),
      Math.hypot(window.innerWidth - cx, window.innerHeight)
    )) + 4;
    /* The page itself is what has to stay in the theme being left until the
       circle reaches it. The view transition does exactly that: the browser
       keeps the page as it was painted and paints the new one over it, so the
       new palette is revealed through the growing circle instead of the whole
       page flipping at once. */
    if (document.startViewTransition) {
      html.style.setProperty("--tw-x", cx + "px");
      html.style.setProperty("--tw-y", cy + "px");
      html.style.setProperty("--tw-r", reach + "px");
      html.classList.add("theme-wipe-vt");
      try {
        var vt = document.startViewTransition(apply);
        if (vt && vt.finished && vt.finished.catch) vt.finished.catch(function () { });
        setTimeout(function () { html.classList.remove("theme-wipe-vt"); }, WIPE_MS + 160);
        return;
      } catch (e) { html.classList.remove("theme-wipe-vt"); }
    }
    /* No view transition (an older browser): the flat ground goes over the page
       in the old theme and the new one opens out of the switch the same way. */
    var wipe = document.createElement("div");
    wipe.className = "fx-theme-wipe";
    wipe.setAttribute("aria-hidden", "true");
    var bs = getComputedStyle(body);
    wipe.style.backgroundColor = bs.backgroundColor;
    wipe.style.backgroundImage = bs.backgroundImage;
    wipe.style.zIndex = "-1";
    wipe.style.setProperty("--wx", cx + "px");
    wipe.style.setProperty("--wy", cy + "px");
    wipe.style.setProperty("--wr", "0px");
    body.insertBefore(wipe, body.firstChild);
    body.classList.add("theme-anim");
    apply();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wipe.style.setProperty("--wr", reach + "px");
        setTimeout(function () { wipe.remove(); }, WIPE_MS + 120);
      });
    });
    setTimeout(function () { body.classList.remove("theme-anim"); }, WIPE_MS);
  }

  var light = false;
  try { light = localStorage.getItem("fc-theme") === "light"; } catch (e) { }
  applyTheme(light);
  applyChrome();

  langBtn.addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem("fc-lang", lang); } catch (e) { }
    applyChrome();
  });

  themeBtn.addEventListener("click", function () {
    setTheme(!body.classList.contains("light"), themeBtn);
  });
})();
