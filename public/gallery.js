// Gallery page: nav menu, drop-in film frame, and the brand film that plays while on screen
(function () {
  "use strict";
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Nav ----------
  var nav = $(".nav");
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    });
  }, { passive: true });

  var toggle = $(".nav__toggle");
  var menu = $("#nav-menu");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  toggle.addEventListener("click", function () { setMenu(!menu.classList.contains("is-open")); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });

  // ---------- Tiles drop in once ----------
  var jellies = $$("[data-jelly]");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.15 });
    jellies.forEach(function (el) { io.observe(el); });
  } else {
    jellies.forEach(function (el) { el.classList.add("is-in"); });
  }

  // ---------- Brand film: plays muted only while on screen; with reduced motion it waits for a tap on play ----------
  var film = $("[data-film]");
  if (film && "IntersectionObserver" in window && !reduceMotion.matches) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) film.play().catch(function () {}); else film.pause();
      });
    }, { threshold: 0.4 }).observe(film);
  }
})();
