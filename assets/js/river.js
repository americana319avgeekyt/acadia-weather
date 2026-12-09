/* Acadia Weather — river monitoring.
   Live: USGS Instantaneous Values for gauge 01014000, "St. John River
   below Fish River, near Fort Kent, Maine" (gage height + discharge).
   Verified live Dec 9, 2026. No levels are invented; if the feed fails,
   the page says so and links to the gauge page. Flood status comes from
   the live NWS alerts feed (flood-related events in territory only). */
(function () {
  var g = AW.USGS_GAUGE;
  var cards = document.getElementById("gauge-cards");
  var floodEl = document.getElementById("flood-status");
  function fmt(iso) {
    try { return new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
    catch (e) { return iso; }
  }
  if (cards) {
    cards.innerHTML = '<p class="loading">Loading the latest USGS gauge reading&hellip;</p>';
    fetch(g.ivUrl).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        var series = d.value.timeSeries || [];
        var out = {};
        series.forEach(function (t) {
          var name = t.variable.variableName || "";
          var v = (t.values[0].value || [])[0];
          if (!v) return;
          if (name.indexOf("Gage height") !== -1) out.height = v;
          if (name.indexOf("Streamflow") !== -1) out.flow = v;
        });
        if (!out.height && !out.flow) throw new Error("no values");
        var h = out.height, f = out.flow;
        cards.innerHTML =
          '<article class="gauge-card"><span class="lbl">Gage height</span><div class="big">' + (h ? h.value + " ft" : "—") + '</div><p class="data-note">' + (h ? "Observed " + fmt(h.dateTime) + " ET" : "No current reading") + '</p></article>' +
          '<article class="gauge-card"><span class="lbl">Discharge (streamflow)</span><div class="big">' + (f ? Number(f.value).toLocaleString("en-US") + " ft&sup3;/s" : "—") + '</div><p class="data-note">' + (f ? "Observed " + fmt(f.dateTime) + " ET" : "No current reading") + '</p></article>' +
          '<article class="gauge-card"><span class="lbl">Gauge</span><div class="big" style="font-size:18px;line-height:1.4">' + g.name + '</div><p class="data-note">USGS site ' + g.site + ' &middot; <a href="' + g.pageUrl + '" target="_blank" rel="noopener">Gauge page &nearr;</a><br>Values are provisional USGS data, subject to revision.</p></article>';
      })
      .catch(function () {
        cards.innerHTML = '<div class="error-box"><strong>Live gauge reading unavailable.</strong> The USGS feed did not respond. No level is shown rather than an estimated one. See the gauge directly: <a href="' + g.pageUrl + '" target="_blank" rel="noopener">USGS ' + g.site + " &nearr;</a>.</div>";
      });
  }
  if (floodEl) {
    fetch("https://api.weather.gov/alerts/active?area=ME", { headers: { "Accept": "application/geo+json" } })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        var flood = (d.features || []).filter(function (f) {
          var p = f.properties;
          var ev = (p.event || "").toLowerCase();
          var area = (p.areaDesc || "").toLowerCase();
          return ev.indexOf("flood") !== -1 && AW.TERRITORY_WORDS.some(function (w) { return area.indexOf(w) !== -1; });
        });
        floodEl.innerHTML = flood.length === 0
          ? '<div class="callout"><h3>No flood-related alerts in effect</h3><p>No flood watch, warning, or advisory from the National Weather Service currently covers the Acadia Weather territory, as of this page load. River conditions can still change quickly — check the USGS gauge above and <a href="https://www.weather.gov/car/" target="_blank" rel="noopener">NWS Caribou</a>.</p></div>'
          : '<div class="callout alert"><h3>Flood-related alert in effect</h3><p>' + flood.map(function (f) { return f.properties.event + " — " + f.properties.areaDesc; }).join("<br>") + '</p><p><a href="alerts.html">See the alerts page &nearr;</a></p></div>';
      })
      .catch(function () {
        floodEl.innerHTML = '<div class="error-box"><strong>Flood-alert status could not be checked.</strong> The NWS alerts feed did not respond — check <a href="https://www.weather.gov/car/" target="_blank" rel="noopener">NWS Caribou</a> directly.</div>';
      });
  }
})();
