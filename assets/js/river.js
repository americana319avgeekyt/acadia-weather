/* Acadia Weather — river monitoring.
   Live: USGS Instantaneous Values for gauge 01014000, "St. John River
   below Fish River, near Fort Kent, Maine" (gage height + discharge).
   Verified live Dec 9, 2026 (7.99 ft, 15,500 ft³/s) and Dec 10, 2026
   (7.23 ft, 12,300 ft³/s at 3:30 PM ET — falling). No levels are invented;
   if the feed fails, the page says so and links to the gauge page.
   ALWAYS-ACCURATE RULE (Dec 10, 2026): the reading shows its observation
   time and age; USGS values normally update every 15 min, so a reading
   older than 1 hour is labelled STALE. The gauge re-fetches every
   10 minutes; a failed re-check keeps the last good reading with a
   "could not refresh" note instead of silently showing old numbers as
   fresh. Flood status comes from the live NWS alerts feed (flood-related
   events in territory only). No flood stage is stated on this page — none
   was verified from an official source. */
(function () {
  var g = AW.USGS_GAUGE;
  var cards = document.getElementById("gauge-cards");
  var floodEl = document.getElementById("flood-status");
  function fmt(iso) {
    try { return new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
    catch (e) { return iso; }
  }
  function ageText(iso) {
    var m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (isNaN(m)) return "";
    if (m < 1) return "just now";
    if (m < 60) return m + " min ago";
    return Math.floor(m / 60) + "h " + (m % 60) + "m ago";
  }
  var lastGoodHtml = null, lastGoodAt = null;
  function renderGauge(d) {
    var series = d.value.timeSeries || [];
    var out = {};
    series.forEach(function (t) {
      var name = t.variable.variableName || "";
      var vals = t.values[0].value || [];
      var v = vals[vals.length - 1];
      if (!v) return;
      v._first = vals[0];
      if (name.indexOf("Gage height") !== -1) out.height = v;
      if (name.indexOf("Streamflow") !== -1) out.flow = v;
    });
    if (!out.height && !out.flow) throw new Error("no values");
    var h = out.height, f = out.flow;
    /* STALE badge per card, from that card's own observation time —
       flow and gage height can carry different timestamps, and a stale
       discharge must not look fresh just because the height card is
       labelled (Dec 11, 2026). */
    function staleFor(v) {
      if (!v) return "";
      var m = Math.max(0, Math.round((Date.now() - new Date(v.dateTime).getTime()) / 60000));
      return m > 60 ? ' <span class="stale-badge">STALE — last updated ' + ageText(v.dateTime) + "</span>" : "";
    }
    function trend(v, unit, digits) {
      if (!v || !v._first || v._first === v) return "";
      var diff = Number(v.value) - Number(v._first.value);
      if (isNaN(diff)) return "";
      var arrow = diff > 0 ? "rising" : (diff < 0 ? "falling" : "steady");
      return "<br>24-hour trend: " + arrow + " (" + (diff > 0 ? "+" : "") + diff.toFixed(digits) + " " + unit + " since " + fmt(v._first.dateTime) + " ET)";
    }
    var html =
      '<article class="gauge-card"><span class="lbl">Gage height</span><div class="big">' + (h ? h.value + " ft" : "—") + '</div><p class="data-note">' + (h ? "Observed " + fmt(h.dateTime) + " ET (" + ageText(h.dateTime) + ")" + staleFor(h) + trend(h, "ft", 2) : "No current reading") + '</p></article>' +
      '<article class="gauge-card"><span class="lbl">Discharge (streamflow)</span><div class="big">' + (f ? Number(f.value).toLocaleString("en-US") + " ft&sup3;/s" : "—") + '</div><p class="data-note">' + (f ? "Observed " + fmt(f.dateTime) + " ET (" + ageText(f.dateTime) + ")" + staleFor(f) + trend(f, "ft&sup3;/s", 0) : "No current reading") + '</p></article>' +
      '<article class="gauge-card"><span class="lbl">Gauge</span><div class="big" style="font-size:18px;line-height:1.4">' + g.name + '</div><p class="data-note">USGS site ' + g.site + ' &middot; <a href="' + g.pageUrl + '" target="_blank" rel="noopener">Gauge page &nearr;</a><br>Values are provisional USGS data, subject to revision. Re-checked every 10 minutes while this page is open.</p></article>';
    cards.innerHTML = html;
    lastGoodHtml = html; lastGoodAt = new Date().toISOString();
  }
  function loadGauge() {
    if (!cards) return;
    fetch(g.ivUrl).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(renderGauge)
      .catch(function () {
        if (lastGoodHtml) {
          cards.innerHTML = lastGoodHtml + '<p class="data-note"><strong>Could not refresh just now</strong> — showing the last good reading, fetched ' + ageText(lastGoodAt) + '. It is not a new reading.</p>';
        } else {
          cards.innerHTML = '<div class="error-box"><strong>Live gauge reading unavailable.</strong> The USGS feed did not respond. No level is shown rather than an estimated one. See the gauge directly: <a href="' + g.pageUrl + '" target="_blank" rel="noopener">USGS ' + g.site + " &nearr;</a>.</div>";
        }
      });
  }
  if (cards) {
    cards.innerHTML = '<p class="loading">Loading the latest USGS gauge reading&hellip;</p>';
    loadGauge();
    setInterval(function () { if (!document.hidden) loadGauge(); }, 10 * 60 * 1000);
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
