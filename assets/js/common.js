/* Acadia Weather — shared UI: mobile nav, footer year, °F/°C toggle. */
(function () {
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
