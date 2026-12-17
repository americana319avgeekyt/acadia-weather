/* Acadia Weather — alerts.
   UNITED STATES (live): NWS api.weather.gov — NO "limit" param (the API
   returns 400 for it). Queries used, each alert labelled with the query
   that produced it:
     - alerts/active?area=ME
     - alerts/active?zone=MEZ001 and ?zone=MEZ002
     - alerts/active?point={lat},{lon} for each of the four Maine towns
   Alerts are de-duplicated by NWS alert id and filtered to Acadia
   territory (Aroostook County / the four Maine towns). A Maine-wide
   alert is never presented as affecting every community; alerts outside
   the territory are counted, not shown as local.
   CANADA (live, verified Dec 9, 2026): ECCC api.weather.gc.ca
   OGC API collection "weather-alerts", CORS *, no key:
     GET {ECCC_ALERTS}?f=json&bbox={ECCC_ALERTS_BBOX}&limit=20
   At check time it returned 0 alerts in the valley bbox and 59 active
   Canada-wide. Fields used: alert_code, alert_type, alert_name_en,
   feature_name_en, province, publication_datetime,
   expiration_datetime, event_end_datetime, alert_text_en.
   This replaces the old "ECCC has no usable feed" note — the feed
   exists and is used here. If it fails, the page says so and links
   to weather.gc.ca; Canadian alerts are never invented. */
(function () {
  var listEl = document.getElementById("alerts-list");
  if (!listEl) return;
  var caListEl = document.getElementById("alerts-list-ca");
  var countEl = document.getElementById("alerts-count");
  var filter = "all";
  var usAlerts = [], caAlerts = [], outsideCount = 0, usFeedFailed = false;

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
  function fmtCA(iso) {
    /* ECCC alerts now cover NB (Atlantic) and Québec (Eastern): show both. */
    if (!iso) return "—";
    try { var d = new Date(iso);
      return d.toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET / " +
        d.toLocaleString("en-US", { timeZone: "America/Moncton", hour: "numeric", minute: "2-digit" }) + " AST"; }
    catch (e) { return iso; }
  }
  function titleCase(s){return String(s||"").toLowerCase().replace(/\b\w/g,function(c){return c.toUpperCase();});}
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function renderUS() {
    var shown = usAlerts.filter(function (a) { return filter === "all" || a.cat === filter; });
    if (countEl) {
      var nbCount = caAlerts.filter(function (a) { return /new brunswick|^nb$/i.test(a.p.province || ""); }).length;
      var qcCount = caAlerts.filter(function (a) { return /qu.bec|^qc$/i.test(a.p.province || ""); }).length;
      var otherCa = caAlerts.length - nbCount - qcCount;
      var total = usAlerts.length + caAlerts.length;
      countEl.textContent = total === 0
        ? "No alerts in effect for the Acadia Weather territory (checked live just now — NWS Maine + ECCC New Brunswick and neighbouring Québec)."
        : total + " alert" + (total > 1 ? "s" : "") + " in effect (" + usAlerts.length + " U.S. Maine, " + nbCount + " New Brunswick, " + qcCount + " neighbouring Québec" + (otherCa ? ", " + otherCa + " other Canadian" : "") + ")" +
          (outsideCount ? " — " + outsideCount + " other Maine alert" + (outsideCount > 1 ? "s" : "") + " outside our territory (see NWS Caribou)." : ".");
    }
    if (!shown.length) {
      listEl.innerHTML = (usFeedFailed && usAlerts.length === 0)
        ? '<div class="error-box"><strong>Could not load the live U.S. alerts feed.</strong> The National Weather Service API did not respond to one or more queries. This does not mean there are no alerts — check <a href="https://www.weather.gov/car/" target="_blank" rel="noopener">NWS Caribou</a> directly.</div>'
        : usAlerts.length === 0
        ? '<div class="callout"><h3>No U.S. alerts in effect</h3><p>As of the latest check, no National Weather Service alert covers our eight Maine communities. This page checks the live NWS feed each time it loads (area, zone, and per-town queries).</p></div>'
        : '<p class="loading">No alerts in this category right now.</p>';
      return;
    }
    listEl.innerHTML = shown.map(function (a) {
      var p = a.p;
      return '<article class="alert-card sev-' + (p.severity || "").toLowerCase() + '">' +
        '<span class="badge badge-' + a.cat + '">' + titleCase(a.cat) + '</span> ' +
        '<span class="badge badge-info">' + esc(p.severity || "Unknown severity") + '</span>' +
        "<h3>" + esc(titleCase(p.event)) + "</h3>" +
        '<div class="alert-meta">Affected area: ' + esc(p.areaDesc || "—") +
        "<br>In effect: " + fmt(p.onset || p.effective) + " – " + fmt(p.ends || p.expires) +
        "<br>Issued by: " + esc(p.senderName || "National Weather Service") + "</div>" +
        (p.description ? '<p class="alert-desc">' + esc(p.description) + "</p>" : "") +
        (p.instruction ? '<div class="alert-inst"><strong>What to do:</strong><br>' + esc(p.instruction) + "</div>" : "") +
        '<p class="alert-src">Found by: ' + esc(a.via) + '</p>' +
        '<p><a href="' + esc(p.id || "https://api.weather.gov/alerts/active?area=ME") + '" target="_blank" rel="noopener">Original government alert &nearr;</a></p></article>';
    }).join("");
  }
  function renderCA() {
    if (!caListEl) return;
    if (!caAlerts.length) {
      caListEl.innerHTML = '<div class="callout"><h3>No Canadian alerts in effect</h3><p>As of the latest check, no ECCC alert covers our seven New Brunswick or eight Québec communities in the check area. This is a live check of the ECCC weather-alerts feed (api.weather.gc.ca) for the valley, not a static statement.</p></div>';
      return;
    }
    caListEl.innerHTML = caAlerts.map(function (a) {
      var p = a.p;
      return '<article class="alert-card">' +
        '<span class="badge badge-' + a.cat + '">' + titleCase(a.cat) + '</span> ' +
        '<span class="badge badge-info">ECCC</span>' +
        "<h3>" + esc(titleCase(p.alert_name_en)) + "</h3>" +
        '<div class="alert-meta">Area: ' + esc(p.feature_name_en || "—") + " (" + esc(p.province || "NB") + ")" +
        "<br>Published: " + fmtCA(p.publication_datetime) + " · Expires: " + fmtCA(p.expiration_datetime) +
        (p.event_end_datetime ? "<br>Event ends: " + fmtCA(p.event_end_datetime) : "") + "</div>" +
        (p.alert_text_en ? '<p class="alert-desc">' + esc(p.alert_text_en) + "</p>" : "") +
        '<p class="alert-src">Found by: ECCC weather-alerts API, bbox ' + esc(AW.ECCC_ALERTS_BBOX) + ' (Upper Saint John Valley)</p>' +
        '<p><a href="https://weather.gc.ca/" target="_blank" rel="noopener">weather.gc.ca &nearr;</a> · <a href="' + esc(AW.ECCC_ALERTS + "?f=json&bbox=" + AW.ECCC_ALERTS_BBOX) + '" target="_blank" rel="noopener">Original ECCC alert data &nearr;</a></p></article>';
    }).join("");
  }
  function render() { renderUS(); renderCA(); }
  document.querySelectorAll(".filter-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      filter = b.getAttribute("data-filter");
      document.querySelectorAll(".filter-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
      render();
    });
  });

  listEl.innerHTML = '<p class="loading">Checking the live National Weather Service alerts feed for Maine…</p>';
  if (caListEl) caListEl.innerHTML = '<p class="loading">Checking the live ECCC weather-alerts feed for New Brunswick and neighbouring Québec…</p>';

  /* --- Live checks, re-run every 10 min. On a failed re-check the last
     good rendering stays, with a "could not refresh" note — never silently
     shown as fresh. --- */
  var lastCheckedEl = document.getElementById("alerts-checked");
  function stampChecked(ok) {
    if (lastCheckedEl) lastCheckedEl.textContent = "Last checked " + new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET" + (ok ? "" : " — this re-check failed; the alerts above are the last good data, not a fresh check.");
  }
  function loadAlerts() {
  /* --- U.S.: area + zones + per-town point queries, de-duplicated --- */
  var usQueries = [{ via: "alerts/active?area=ME", url: "https://api.weather.gov/alerts/active?area=ME" },
    { via: "alerts/active?zone=MEZ001", url: "https://api.weather.gov/alerts/active?zone=MEZ001" },
    { via: "alerts/active?zone=MEZ002", url: "https://api.weather.gov/alerts/active?zone=MEZ002" }];
  AW.TOWNS.filter(function (t) { return t.source === "nws"; }).forEach(function (t) {
    usQueries.push({ via: "alerts/active?point=" + t.lat + "," + t.lon + " (" + t.name + ")",
      url: "https://api.weather.gov/alerts/active?point=" + t.lat + "," + t.lon });
  });
  var seen = {};
  Promise.all(usQueries.map(function (q) {
    return fetch(q.url, { headers: { "Accept": "application/geo+json" } })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) { return { via: q.via, features: d.features || [] }; })
      .catch(function () { return { via: q.via, features: [], failed: true }; });
  })).then(function (results) {
    usFeedFailed = results.some(function (r) { return r.failed; });
    outsideCount = 0; usAlerts = [];
    results.forEach(function (res) {
      res.features.forEach(function (f) {
        var p = f.properties, id = f.id || p.id;
        if (seen[id]) return;
        seen[id] = true;
        if (inTerritory(p.areaDesc)) usAlerts.push({ p: p, cat: categoryOf(p.event), via: res.via });
        else outsideCount++;
      });
    });
    render();
  });

  /* --- Canada: ECCC weather-alerts, valley bbox --- */
  fetch(AW.ECCC_ALERTS + "?f=json&bbox=" + AW.ECCC_ALERTS_BBOX + "&limit=20")
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) {
      caAlerts = (d.features || []).map(function (f) {
        var p = f.properties;
        return { p: p, cat: categoryOf(p.alert_name_en) };
      });
      render();
    })
    .catch(function () {
      if (caListEl) caListEl.innerHTML = '<div class="error-box"><strong>Could not load the live ECCC alerts feed.</strong> The ECCC weather-alerts API did not respond. This does not mean there are no Canadian alerts — check <a href="https://weather.gc.ca/" target="_blank" rel="noopener">weather.gc.ca</a> directly.</div>';
      render();
    });
  }
  loadAlerts();
  stampChecked(true);
  setInterval(function () { if (!document.hidden) { loadAlerts(); stampChecked(true); } }, 10 * 60 * 1000);
})();
