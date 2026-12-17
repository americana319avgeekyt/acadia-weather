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
  /* Regional network (Dec 16, 2026, Owen): Saint John River primary,
     tributaries secondary. Every station below was verified publishing
     current readings on Dec 16, 2026 before being listed as live:
     USGS 01011000 Allagash (height live, discharge Ice-flagged),
     USGS 01017000 Aroostook at Washburn regional (same ice pattern),
     WSC via ECCC GeoMet hydrometric-realtime: 01AD004 Edmundston
     (level only), 01AF002 Grand Falls, 01AF007 Grande Riviere,
     01AF009 Iroquois. Stations checked and NOT live (listed in HTML as
     records/potential, never fetched as live): 01AD002, 01AE001
     (active, not real-time), 01AD014/01AF003/01AF006/01AF010/01AF011
     (discontinued), 01AD016 (not found in GeoMet station index). */
  var WSC = [
    { id: "01AD004", name: "Saint John River at Edmundston, NB", group: "saintjohn", lat: 47.3608, lon: -68.3249 },
    { id: "01AF002", name: "Saint John River at Grand Falls, NB", group: "saintjohn", lat: 47.0389, lon: -67.7397 },
    { id: "01AF007", name: "Grande Rivière at Violette Bridge, NB", group: "trib", lat: 47.2470, lon: -67.9213 },
    { id: "01AF009", name: "Iroquois River at Moulin Morneault, NB", group: "trib", lat: 47.4578, lon: -68.3568 }
  ];
  var USGS_TRIB = [
    { id: "01011000", name: "Allagash River near Allagash, Maine", lat: 47.0697, lon: -69.0794 },
    { id: "01017000", name: "Aroostook River at Washburn, Maine (regional — not a covered town)", lat: 46.7772, lon: -68.1572 }
  ];
  function fmtAST(iso) {
    try { return new Date(iso).toLocaleString("en-US", { timeZone: "America/Moncton", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
    catch (e) { return iso; }
  }
  function staleBadge(iso) {
    var m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    return m > 90 ? ' <span class="stale-badge">STALE — last updated ' + ageText(iso) + "</span>" : "";
  }
  function stationCard(title, big, note) {
    return '<article class="gauge-card"><span class="lbl">' + title + '</span><div class="big" style="font-size:22px">' + big + '</div><p class="data-note">' + note + "</p></article>";
  }
  function loadWSC() {
    var sj = document.getElementById("wsc-saintjohn"), trib = document.getElementById("tributary-gauges");
    if (!sj && !trib) return;
    WSC.forEach(function (st) {
      var url = "https://api.weather.gc.ca/collections/hydrometric-realtime/items?STATION_NUMBER=" + st.id + "&limit=1&sortby=-DATETIME";
      fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (d) {
          var f = (d.features || [])[0];
          if (!f) throw new Error("no records");
          var p = f.properties, iso = p.DATETIME;
          var big = (p.LEVEL != null ? Number(p.LEVEL).toFixed(3) + " m" : "level unavailable") +
            (p.DISCHARGE != null ? " · " + Number(p.DISCHARGE).toLocaleString("en-US") + " m³/s" : " · discharge not published");
          var sym = [p.LEVEL_SYMBOL_EN, p.DISCHARGE_SYMBOL_EN].filter(Boolean).join(", ");
          var html = stationCard(st.name + " — WSC " + st.id, big,
            "Observed " + fmt(iso) + " ET / " + fmtAST(iso) + " AST (" + ageText(iso) + ")" + staleBadge(iso) +
            (sym ? "<br>Qualifier: " + sym : "") +
            '<br>Source: Water Survey of Canada via ECCC GeoMet · <a href="https://wateroffice.ec.gc.ca/report/real_time_e.html?stn=' + st.id + '" target="_blank" rel="noopener">Station page ↗</a>');
          appendCard(st.group === "saintjohn" ? sj : trib, html);
        })
        .catch(function () {
          appendCard(st.group === "saintjohn" ? sj : trib,
            stationCard(st.name + " — WSC " + st.id, "Unavailable",
              "Live reading unavailable — the Water Survey of Canada feed did not return a current record. No level is shown rather than an estimated one."));
        });
    });
  }
  function appendCard(el, html) {
    if (!el) return;
    if (el.querySelector(".loading")) el.innerHTML = "";
    el.innerHTML += html;
  }
  function loadUSGSTrib() {
    var trib = document.getElementById("tributary-gauges");
    if (!trib) return;
    var url = "https://waterservices.usgs.gov/nwis/iv/?format=json&sites=" +
      USGS_TRIB.map(function (s) { return s.id; }).join(",") + "&parameterCd=00065,00060&period=P1D";
    fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        var bySite = {};
        (d.value.timeSeries || []).forEach(function (t) {
          var site = t.sourceInfo.siteCode[0].value;
          var vals = t.values[0].value || [], v = vals[vals.length - 1];
          if (!v) return;
          bySite[site] = bySite[site] || {};
          if ((t.variable.variableName || "").indexOf("Gage height") !== -1) bySite[site].h = v;
          if ((t.variable.variableName || "").indexOf("Streamflow") !== -1) bySite[site].f = v;
        });
        USGS_TRIB.forEach(function (st) {
          var o = bySite[st.id] || {}, h = o.h, f = o.f;
          var ice = f && (f.qualifiers || []).indexOf("Ice") !== -1;
          var big = (h && Number(h.value) > -999999 ? h.value + " ft" : "height unavailable") + " · " +
            (f && Number(f.value) > -999999 ? Number(f.value).toLocaleString("en-US") + " ft³/s" : (ice ? "discharge ice-affected" : "discharge unavailable"));
          var iso = (h || f || {}).dateTime;
          appendCard(trib, stationCard(st.name + " — USGS " + st.id, big,
            (iso ? "Observed " + fmt(iso) + " ET (" + ageText(iso) + ")" + staleBadge(iso) : "No current reading") +
            (ice ? "<br><strong>Ice-affected:</strong> ice is affecting this gauge; discharge is not published as a number." : "") +
            '<br>Source: USGS · <a href="https://waterdata.usgs.gov/monitoring-location/' + st.id + '/" target="_blank" rel="noopener">Gauge page ↗</a>'));
        });
      })
      .catch(function () {
        USGS_TRIB.forEach(function (st) {
          appendCard(trib, stationCard(st.name + " — USGS " + st.id, "Unavailable",
            "Live reading unavailable — the USGS feed did not respond. No level is shown rather than an estimated one."));
        });
      });
  }
  function riverMap() {
    var el = document.getElementById("river-map");
    if (!el || typeof L === "undefined") return;
    var map = L.map(el).setView([47.25, -68.4], 8);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 12 }).addTo(map);
    var pts = [[47.2833, -68.5853, "Saint John River — USGS 01014000, near Fort Kent (primary)"]];
    WSC.forEach(function (s) { pts.push([s.lat, s.lon, s.name + " — WSC " + s.id]); });
    USGS_TRIB.forEach(function (s) { pts.push([s.lat, s.lon, s.name + " — USGS " + s.id]); });
    var bounds = [];
    pts.forEach(function (p) { L.marker([p[0], p[1]]).addTo(map).bindPopup(p[2]); bounds.push([p[0], p[1]]); });
    map.fitBounds(bounds, { padding: [30, 30] });
  }
  loadWSC(); loadUSGSTrib(); riverMap();
  setInterval(function () {
    if (document.hidden) return;
    ["wsc-saintjohn", "tributary-gauges"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = '<p class="loading">Refreshing gauges&hellip;</p>';
    });
    loadWSC(); loadUSGSTrib();
  }, 10 * 60 * 1000);
})();
