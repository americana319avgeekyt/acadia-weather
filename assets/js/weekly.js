/* Acadia Weather — Weekly Outlook helpers.
   The weekly pages are archived snapshots with fixed dates; this script
   only fills the "next broadcast" line from the shared config so the
   schedule stays in one place (config.js), not hardcoded per page. */
(function () {
  document.querySelectorAll("[data-next-broadcast]").forEach(function (el) {
    el.textContent = AW.BROADCAST.nextBroadcast + " — coverage " + AW.BROADCAST.nextCoverage + ".";
  });
  document.querySelectorAll("[data-broadcast-note]").forEach(function (el) {
    el.textContent = AW.BROADCAST.note;
  });
})();
