/* P.I.N.K! shared interactions */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "pink-theme";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- theme ---------- */

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    });
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    }
  }

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light", false);

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "light" ? "dark" : "light", true);
    });
  });

  /* ---------- header + scroll progress ---------- */

  var header = document.getElementById("siteHeader");
  var bar = document.getElementById("scrollBar");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    }
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ---------- mobile drawer ---------- */

  var menuBtn = document.getElementById("menuBtn");
  var drawer = document.getElementById("drawer");

  function setMenu(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-open", open);
    if (open) drawer.removeAttribute("inert");
    else drawer.setAttribute("inert", "");
  }

  if (menuBtn && drawer) {
    drawer.setAttribute("inert", "");
    setMenu(false);
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
  }

  /* ---------- events dropdown ---------- */

  var dropBtn = document.getElementById("eventsBtn");
  var dropMenu = document.getElementById("eventsMenu");

  function setDropdown(open) {
    if (!dropBtn || !dropMenu) return;
    dropBtn.setAttribute("aria-expanded", open ? "true" : "false");
    dropMenu.classList.toggle("is-open", open);
  }

  if (dropBtn && dropMenu) {
    dropBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setDropdown(dropBtn.getAttribute("aria-expanded") !== "true");
    });
    dropMenu.addEventListener("click", function (e) {
      if (e.target.closest(".dropdown-item")) setDropdown(false);
    });
    document.addEventListener("click", function (e) {
      if (!dropMenu.contains(e.target) && !dropBtn.contains(e.target)) setDropdown(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setDropdown(false); setMenu(false); }
    });
  }

  /* ---------- scroll reveals ---------- */

  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (reveals.length && !reduceMotion) {
    var updateReveals = function () {
      if (!reveals.length) return;
      var limit = window.innerHeight;
      reveals = reveals.filter(function (el) {
        if (el.getBoundingClientRect().top < limit) {
          var step = parseFloat(el.style.getPropertyValue("--d")) || 0;
          el.style.setProperty("--rd", step * 105 + "ms");
          el.classList.add("reveal-in");
          window.setTimeout(function () {
            el.classList.remove("reveal-in");
            el.style.removeProperty("--rd");
          }, 2200);
          return false;
        }
        return true;
      });
    };

    window.addEventListener("scroll", updateReveals, { passive: true });
    window.addEventListener("resize", updateReveals);
    updateReveals();
  }

  /* ---------- cursor spotlight on cards ---------- */

  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".spot").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - rect.left) + "px");
        el.style.setProperty("--my", (e.clientY - rect.top) + "px");
      });
    });
  }

  /* ---------- hero stack parallax ---------- */

  var stack = document.querySelector("[data-parallax]");
  if (stack && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    stack.addEventListener("pointermove", function (e) {
      var rect = stack.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      stack.style.setProperty("--px", (x * 1.6).toFixed(3));
      stack.style.setProperty("--py", (y * 1.6).toFixed(3));
    });
    stack.addEventListener("pointerleave", function () {
      stack.style.setProperty("--px", "0");
      stack.style.setProperty("--py", "0");
    });
  }

  /* ---------- in-page smooth scroll ---------- */

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---------- page enter ---------- */

  window.requestAnimationFrame(function () {
    document.body.classList.add("is-ready");
  });

  window.setTimeout(function () {
    root.classList.add("motion-done");
  }, 2400);
})();
