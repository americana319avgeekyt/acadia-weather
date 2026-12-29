/* Acadia Weather — radar.
   PRIMARY: RainViewer (https://api.rainviewer.com/public/weather-maps.json,
   free, no key, CORS *). Verified live Dec 9, 2026: 13 past frames, 10 min
   apart (~2 h). Tiles: {host}{path}/256/{z}/{x}/{y}/2/1_1.png .
   Attribution "Weather data by RainViewer" is required and shown.
   SECONDARY: ECCC GeoMet WMS RADAR_1KM_RRAI — single latest frame only
   (GetCapabilities GET returned 200 on Dec 9, 2026; a HEAD request
   returned 500, so HEAD is not used as a health check here).
   If RainViewer fails, the page falls back to GeoMet with an honest
   "animation unavailable" note — frames are never faked.
   NWS RIDGE2 / NEXRAD KCBW: link-only (radar.weather.gov); no embedded
   NWS tile layer is claimed, because no working KCBW tile URL was
   verified for this static page. */
(function () {
  function townIcon() {
    return L.divIcon({ className: "", html: '<span class="town-marker"></span>', iconSize: [12, 12], iconAnchor: [6, 6] });
  }
  var radarMap = document.getElementById("radar-map");
  var homeMap = document.getElementById("coverage-map");
  function baseMap(el, opts) {
    var map = L.map(el, { zoomControl: true, scrollWheelZoom: !!opts.scrollWheel }).fitBounds(AW.VALLEY_BOUNDS);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    AW.TOWNS.forEach(function (t) {
      L.marker([t.lat, t.lon], { icon: townIcon() }).addTo(map)
        .bindPopup("<strong>" + t.name + ", " + t.state + "</strong><br>" + t.country + (t.office ? "<br>" + t.office + " office — " + t.territory : ""));
    });
    L.marker([AW.LONG_LAKE.lat, AW.LONG_LAKE.lon], { icon: townIcon() }).addTo(map)
      .bindPopup("<strong>Long Lake, Saint Agatha</strong><br>Maine, USA");
    var river = L.polyline(AW.RIVER_POINTS, { color: "#269ab5", weight: 4, opacity: 0.75, dashArray: "7 5" }).addTo(map);
    river.bindPopup("Saint John River (Fleuve Saint-Jean) — the Maine / New Brunswick border");
    return map;
  }
  if (homeMap) baseMap(homeMap, { scrollWheel: false });
  if (!radarMap) return;

  var map = baseMap(radarMap, { scrollWheel: true });
  var statusEl = document.getElementById("radar-status");
  var frameTimeEl = document.getElementById("frame-time");
  var slider = document.getElementById("frame-slider");
  var playBtn = document.getElementById("play-pause");
  var speedSel = document.getElementById("anim-speed");
  var sourceLabel = document.getElementById("radar-source-label");
  function setStatus(msg) { if (statusEl) statusEl.textContent = msg; }
  function fmtFrame(ts) {
    try {
      var et = new Date(ts * 1000).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
      var ast = new Date(ts * 1000).toLocaleString("en-US", { timeZone: "America/Moncton", hour: "numeric", minute: "2-digit" });
      var ageMin = Math.max(0, Math.round((Date.now() - ts * 1000) / 60000));
      return et + " ET (" + ast + " AST) — " + ageMin + " min old" + (ageMin > 30 ? " — STALE, older than 30 min" : "");
    } catch (e) { return new Date(ts * 1000).toUTCString(); }
  }

  var geomet = L.tileLayer.wms(AW.GEOMET_URL, {
    layers: AW.GEOMET_LAYER, format: "image/png", transparent: true,
    version: "1.3.0", opacity: 0.72,
    attribution: 'Radar: <a href="https://www.canada.ca/en/environment-climate-change.html" target="_blank" rel="noopener">Environment and Climate Change Canada</a>'
  });
  geomet.on("tileerror", function () { setStatus("Radar tiles failed to load from ECCC GeoMet. The layer may be temporarily unavailable — use the official NWS radar viewer linked below."); });

  var rvLayers = [], rvFrames = [], rvHost = "", rvIndex = -1, rvTimer = null, rvPlaying = false;
  var source = "rainviewer"; /* or "geomet" */
  var radarVisible = true;

  function showFrame(i) {
    if (!rvFrames.length) return;
    rvIndex = ((i % rvFrames.length) + rvFrames.length) % rvFrames.length;
    rvLayers.forEach(function (l, j) { if (j === rvIndex && radarVisible && source === "rainviewer") l.addTo(map); else map.removeLayer(l); });
    if (frameTimeEl) frameTimeEl.textContent = "Frame " + (rvIndex + 1) + " of " + rvFrames.length + " — " + fmtFrame(rvFrames[rvIndex].time);
    if (slider) slider.value = String(rvIndex);
  }
  function animDelay() {
    var s = speedSel ? speedSel.value : "1";
    return s === "2" ? 250 : s === "0.5" ? 1000 : 500;
  }
  function startAnim() {
    stopAnim();
    rvPlaying = true;
    if (playBtn) { playBtn.textContent = "Pause"; playBtn.setAttribute("aria-pressed", "true"); }
    rvTimer = setInterval(function () { showFrame(rvIndex + 1); }, animDelay());
  }
  function stopAnim() {
    if (rvTimer) clearInterval(rvTimer);
    rvTimer = null; rvPlaying = false;
    if (playBtn) { playBtn.textContent = "Play"; playBtn.setAttribute("aria-pressed", "false"); }
  }
  function setSource(src) {
    source = src;
    document.querySelectorAll("[data-radar-source]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-radar-source") === src));
    });
    var animControls = document.getElementById("radar-anim");
    if (src === "geomet") {
      stopAnim();
      rvLayers.forEach(function (l) { map.removeLayer(l); });
      if (radarVisible) geomet.addTo(map);
      if (animControls) animControls.style.display = "none";
      if (sourceLabel) sourceLabel.textContent = "Radar precipitation composite — ECCC GeoMet (single latest frame)";
      setStatus("Radar: latest ECCC GeoMet composite frame (RADAR_1KM_RRAI). Single latest frame — this public layer does not provide animation. Imagery timing is controlled by the provider.");
      if (frameTimeEl) frameTimeEl.textContent = "ECCC GeoMet: latest frame only — no animation for this source.";
    } else {
      map.removeLayer(geomet);
      if (animControls) animControls.style.display = "";
      if (sourceLabel) sourceLabel.textContent = "Radar precipitation composite — RainViewer (animated)";
      if (rvFrames.length) { showFrame(rvIndex < 0 ? rvFrames.length - 1 : rvIndex); setStatus("Radar: RainViewer animated composite — " + rvFrames.length + " frames, 10 minutes apart. " + AW.RAINVIEWER_ATTRIBUTION.replace(/<[^>]+>/g, "") + "."); }
      else setStatus("RainViewer frames are not loaded yet — fetching the live manifest…");
    }
  }

  /* Load RainViewer manifest — re-fetched every 10 min (auto-refresh).
     Frames are timestamped with their age; a latest frame older than
     30 min is labelled STALE instead of being shown as live. */
  function loadManifest() {
    rvLayers.forEach(function (l) { map.removeLayer(l); });
    fetch(AW.RAINVIEWER_MANIFEST)
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) {
      rvHost = d.host; rvFrames = (d.radar && d.radar.past) || [];
      if (!rvFrames.length) throw new Error("no past frames");
      rvLayers = rvFrames.map(function (f) {
        return L.tileLayer(rvHost + f.path + "/256/{z}/{x}/{y}/2/1_1.png", {
          maxNativeZoom: 7, opacity: 0.75,
          attribution: AW.RAINVIEWER_ATTRIBUTION
        });
      });
      if (slider) { slider.max = String(rvFrames.length - 1); slider.value = String(rvFrames.length - 1); }
      setSource("rainviewer");
      showFrame(rvFrames.length - 1);
      startAnim();
    })
    .catch(function () {
      /* Honest fallback: GeoMet single frame, no faked animation */
      setSource("geomet");
      if (radarVisible) geomet.addTo(map);
      setStatus("RainViewer animation is unavailable right now (its manifest did not respond), so this page is showing the latest ECCC GeoMet composite frame instead. No animation is faked. Try Refresh, or use the official NWS radar viewer linked below.");
    });
  }
  setStatus("Loading the live RainViewer radar manifest…");
  loadManifest();
  setInterval(function () { if (!document.hidden && source === "rainviewer") loadManifest(); }, 10 * 60 * 1000);

  if (playBtn) playBtn.addEventListener("click", function () {
    if (source !== "rainviewer" || !rvFrames.length) return;
    if (rvPlaying) stopAnim(); else startAnim();
  });
  if (slider) slider.addEventListener("input", function () {
    stopAnim();
    showFrame(parseInt(slider.value, 10));
  });
  if (speedSel) speedSel.addEventListener("change", function () { if (rvPlaying) startAnim(); });
  document.querySelectorAll("[data-radar-source]").forEach(function (b) {
    b.addEventListener("click", function () { setSource(b.getAttribute("data-radar-source")); });
  });
  var toggleBtn = document.getElementById("toggle-radar");
  if (toggleBtn) toggleBtn.addEventListener("click", function () {
    radarVisible = !radarVisible;
    if (source === "rainviewer") { if (radarVisible) showFrame(rvIndex); else rvLayers.forEach(function (l) { map.removeLayer(l); }); }
    else { if (radarVisible) geomet.addTo(map); else map.removeLayer(geomet); }
    toggleBtn.textContent = radarVisible ? "Hide radar" : "Show radar";
    toggleBtn.setAttribute("aria-pressed", String(radarVisible));
  });
  var resetBtn = document.getElementById("reset-map");
  if (resetBtn) resetBtn.addEventListener("click", function () { map.fitBounds(AW.VALLEY_BOUNDS); });
  var fsBtn = document.getElementById("fullscreen-map");
  if (fsBtn) fsBtn.addEventListener("click", function () {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (radarMap.requestFullscreen) radarMap.requestFullscreen().then(function () { setTimeout(function () { map.invalidateSize(); }, 300); });
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(function () { map.invalidateSize(); }, 200); });
  var refreshBtn = document.getElementById("refresh-radar");
  if (refreshBtn) refreshBtn.addEventListener("click", function () {
    stopAnim();
    rvLayers.forEach(function (l) { map.removeLayer(l); });
    rvLayers = []; rvFrames = []; rvIndex = -1;
    setStatus("Re-requesting the RainViewer manifest…");
    fetch(AW.RAINVIEWER_MANIFEST)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        rvHost = d.host; rvFrames = (d.radar && d.radar.past) || [];
        rvLayers = rvFrames.map(function (f) {
          return L.tileLayer(rvHost + f.path + "/256/{z}/{x}/{y}/2/1_1.png", { maxNativeZoom: 7, opacity: 0.75, attribution: AW.RAINVIEWER_ATTRIBUTION });
        });
        if (slider) { slider.max = String(rvFrames.length - 1); slider.value = String(rvFrames.length - 1); }
        setSource("rainviewer"); showFrame(rvFrames.length - 1); startAnim();
      })
      .catch(function () { setSource("geomet"); if (radarVisible) geomet.addTo(map); });
  });
})();
