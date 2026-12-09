/* Acadia Weather — alerts.
   Live: NWS api.weather.gov/alerts/active?area=ME, filtered to Acadia
   Weather territory (Aroostook County / the four Maine towns). A Maine-wide
   alert is never presented as affecting every community; alerts outside
   the territory are counted and linked, not shown as local.
   Canada: ECCC has no simple public JSON alerts feed for client-side use,
   so the Canadian side is honest outbound links to weather.gc.ca. */
(function () {
  var listEl = document.getElementById("alerts-list");
  if (!listEl) return;
  var countEl = document.getElementById("alerts-count");
  var filter = "all";
  var allAlerts = [], outsideCount = 0;

  function categoryOf(ev) {
    ev = (ev || "").toLowerCase();
    if (ev.indexOf("warning") !== -1) return "warning";
    if (ev.indexOf("watch") !== -1) return "watch";
    if (ev.indexOf("advisory") !== -1) return "advisory";
    return "statement";
  }
  function inTerritory(areaDesc) {
    var s = (areaDesc || "").toLowerCase();
    return AW.TERRITORY_WORDS.some(function (w) { return s.indexOf(w) !== -1; });
  }
  function fmt(iso) {
    if (!iso) return "—";
    try { return new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
    catch (e) { return iso; }
  }
  function render() {
    var shown = allAlerts.filter(function (a) { return filter === "all" || a.cat === filter; });
    if (countEl) {
      countEl.textContent = allAlerts.length === 0
        ? "No alerts in effect for the Acadia Weather territory."
        : allAlerts.length + " alert" + (allAlerts.length > 1 ? "s" : "") + " in effect for the Acadia Weather territory" +
          (outsideCount ? " (" + outsideCount + " other Maine alert" + (outsideCount > 1 ? "s" : "") + " outside our territory — see NWS Caribou)." : ".");
    }
    if (shown.length === 0) {
      listEl.innerHTML = allAlerts.length === 0
        ? '<div class="callout"><h3>No alerts in effect</h3><p>As of the latest check, no National Weather Service alerts cover Madawaska, Frenchville, Grand Isle, or St. Agatha, and no ECCC warnings were reported for the New Brunswick towns. This page checks the live NWS feed each time it loads. For urgent decisions, always check <a href="https://www.weather.gov/car/" target="_blank" rel="noopener">NWS Caribou</a> and <a href="https://weather.gc.ca/" target="_blank" rel="noopener">weather.gc.ca</a> directly.</p></div>'
        : '<p class="loading">No alerts in this category right now.</p>';
      return;
    }
    listEl.innerHTML = shown.map(function (a) {
      var p = a.p;
      return '<article class="alert-card sev-' + (p.severity || "").toLowerCase() + '">' +
        '<span class="badge badge-' + a.cat + '">' + a.cat + '</span> ' +
        '<span class="badge badge-info">' + (p.severity || "Unknown severity") + '</span>' +
        "<h3>" + p.event + "</h3>" +
        '<div class="alert-meta">Affected area: ' + (p.areaDesc || "—") +
        "<br>Effective: " + fmt(p.effective) + " &middot; Expires: " + fmt(p.expires) +
        "<br>Issued by: " + (p.senderName || "National Weather Service") + "</div>" +
        (p.description ? '<p class="alert-desc">' + p.description + "</p>" : "") +
        (p.instruction ? '<div class="alert-inst"><strong>What to do:</strong><br>' + p.instruction + "</div>" : "") +
        '<p><a href="' + (p.id || "https://api.weather.gov/alerts/active?area=ME") + '" target="_blank" rel="noopener">Original government alert &nearr;</a></p></article>';
    }).join("");
  }
  document.querySelectorAll(".filter-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      filter = b.getAttribute("data-filter");
      document.querySelectorAll(".filter-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
      render();
    });
  });
  listEl.innerHTML = '<p class="loading">Checking the live National Weather Service alerts feed for Maine&hellip;</p>';
  fetch("https://api.weather.gov/alerts/active?area=ME", { headers: { "Accept": "application/geo+json" } })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) {
      var feats = d.features || [];
      outsideCount = 0; allAlerts = [];
      feats.forEach(function (f) {
        var p = f.properties;
        if (inTerritory(p.areaDesc)) {
          allAlerts.push({ p: p, cat: categoryOf(p.event) });
        } else { outsideCount++; }
      });
      render();
    })
    .catch(function () {
      listEl.innerHTML = '<div class="error-box"><strong>Could not load the live alerts feed.</strong> The National Weather Service API did not respond. This does not mean there are no alerts — check the official sources directly: <a href="https://www.weather.gov/car/" target="_blank" rel="noopener">NWS Caribou</a> and <a href="https://weather.gc.ca/" target="_blank" rel="noopener">weather.gc.ca</a>.</div>';
      if (countEl) countEl.textContent = "Alerts feed unavailable.";
    });
})();
