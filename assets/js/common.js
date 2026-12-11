/* Acadia Weather — shared UI: mobile nav, footer year, °F/°C toggle. */
(function () {
  /* YOwen sites bar: same cross-links as Books / 3D / Photography.
     Inserted here (not in each HTML file) so all 8 Acadia pages get it. */
  (function () {
    if (document.querySelector(".yowen-sites-bar")) return;
    var bar = document.createElement("nav");
    bar.className = "yowen-sites-bar";
    bar.setAttribute("aria-label", "More YOwen sites");
    bar.innerHTML = '<span>MORE FROM YOWEN:</span>' +
      '<a href="https://americana319avgeekyt.github.io/">YOwen Books</a>' +
      '<a href="https://americana319avgeekyt.github.io/yowen-3d/">YOwen 3D</a>' +
      '<a href="https://americana319avgeekyt.github.io/acadia-weather/" class="current" aria-current="page">Acadia Weather</a>' +
      '<a href="https://americana319avgeekyt.github.io/yowen-photographie/">YOwen Photography</a>';
    var header = document.querySelector(".site-header");
    if (header && header.parentNode) header.parentNode.insertBefore(bar, header);
  })();

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") nav.classList.remove("open");
    });
  }

  /* Unit toggle: temps rendered with data-temp-f (degrees F) convert in place.
     Dynamic widgets re-render from their own stored data on this event. */
  function convertAll(unit) {
    document.querySelectorAll("[data-temp-f]").forEach(function (el) {
      var f = parseFloat(el.getAttribute("data-temp-f"));
      if (isNaN(f)) return;
      el.textContent = unit === "C"
        ? Math.round((f - 32) * 5 / 9) + "°C"
        : Math.round(f) + "°F";
    });
    document.querySelectorAll("[data-wind-mph]").forEach(function (el) {
      var mph = parseFloat(el.getAttribute("data-wind-mph"));
      if (isNaN(mph)) return;
      el.textContent = unit === "C"
        ? Math.round(mph * 1.60934) + " km/h"
        : Math.round(mph) + " mph";
    });
  }
  var unit = localStorage.getItem("aw-unit") || "F";
  function applyUnit(u) {
    unit = u;
    localStorage.setItem("aw-unit", u);
    document.querySelectorAll(".unit-btn").forEach(function (b) {
      var on = b.getAttribute("data-unit") === u;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    convertAll(u);
    document.dispatchEvent(new CustomEvent("aw-unit-change", { detail: { unit: u } }));
  }
  document.querySelectorAll(".unit-btn").forEach(function (b) {
    b.addEventListener("click", function () { applyUnit(b.getAttribute("data-unit")); });
  });
  window.AWUnit = { get: function () { return unit; }, apply: applyUnit };
  applyUnit(unit);
})();
