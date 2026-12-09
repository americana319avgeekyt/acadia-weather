/* Acadia Weather — maps.
   Base map: Leaflet 1.9.4 + OpenStreetMap. Radar overlay: ECCC GeoMet WMS
   layer RADAR_1KM_RRAI (verified in GetCapabilities Dec 9, 2026).
   The public WMS serves the single latest composite frame; it does not
   expose an animation/time dimension to this client, so NO play/pause
   animation is offered and none is faked. The page says so plainly. */
(function () {
  function townIcon() {
    return L.divIcon({ className: "", html: '<span class="town-marker"></span>', iconSize: [12, 12], iconAnchor: [6, 6] });
  }
  function buildMap(el, opts) {
    var map = L.map(el, { zoomControl: true, scrollWheelZoom: !!opts.scrollWheel })
      .fitBounds(AW.VALLEY_BOUNDS);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    var radar = L.tileLayer.wms(AW.GEOMET_URL, {
      layers: AW.GEOMET_LAYER, format: "image/png", transparent: true,
      version: "1.3.0", opacity: 0.72,
      attribution: 'Radar: <a href="https://www.canada.ca/en/environment-climate-change.html" target="_blank" rel="noopener">Environment and Climate Change Canada</a>'
    });
    if (opts.radar !== false) radar.addTo(map);
    AW.TOWNS.forEach(function (t) {
      L.marker([t.lat, t.lon], { icon: townIcon() }).addTo(map)
        .bindPopup("<strong>" + t.name + ", " + t.state + "</strong><br>" + t.country);
    });
    L.marker([AW.LONG_LAKE.lat, AW.LONG_LAKE.lon], { icon: townIcon() }).addTo(map)
      .bindPopup("<strong>Long Lake</strong><br>Maine, USA");
    var river = L.polyline(AW.RIVER_POINTS, { color: "#269ab5", weight: 4, opacity: 0.75, dashArray: "7 5" }).addTo(map);
    river.bindPopup("Saint John River (Fleuve Saint-Jean) — the Maine / New Brunswick border");
    return { map: map, radar: radar };
  }
  window.AWMap = { build: buildMap };

  var homeMap = document.getElementById("coverage-map");
  if (homeMap) buildMap(homeMap, { radar: false, scrollWheel: false });

  var radarMap = document.getElementById("radar-map");
  if (radarMap) {
    var built = buildMap(radarMap, { radar: true, scrollWheel: true });
    var map = built.map, radar = built.radar;
    var statusEl = document.getElementById("radar-status");
    function setStatus(msg) { if (statusEl) statusEl.textContent = msg; }
    radar.on("loading", function () { setStatus("Requesting latest radar composite from ECCC GeoMet (RADAR_1KM_RRAI)…"); });
    radar.on("load", function () { setStatus("Radar: latest ECCC GeoMet composite frame (RADAR_1KM_RRAI). Single latest frame — this public layer does not provide animation. Imagery timing is controlled by the provider; if the map is blank, the layer is temporarily unavailable — use the NWS radar link below."); });
    radar.on("tileerror", function () { setStatus("Radar tiles failed to load from ECCC GeoMet. The layer may be temporarily unavailable — use the official NWS radar viewer linked below."); });
    setStatus("Radar layer: ECCC GeoMet WMS (RADAR_1KM_RRAI). If imagery is unavailable, use the official NWS and ECCC radar links.");

    var toggleBtn = document.getElementById("toggle-radar");
    if (toggleBtn) toggleBtn.addEventListener("click", function () {
      var visible = map.hasLayer(radar);
      if (visible) map.removeLayer(radar); else radar.addTo(map);
      toggleBtn.textContent = visible ? "Show radar" : "Hide radar";
      toggleBtn.setAttribute("aria-pressed", String(!visible));
      setStatus(visible ? "Radar overlay hidden." : "Radar overlay shown — latest ECCC GeoMet composite frame.");
    });
    var resetBtn = document.getElementById("reset-map");
    if (resetBtn) resetBtn.addEventListener("click", function () { map.fitBounds(AW.VALLEY_BOUNDS); });
    var fsBtn = document.getElementById("fullscreen-map");
    if (fsBtn) fsBtn.addEventListener("click", function () {
      var el = radarMap;
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (el.requestFullscreen) el.requestFullscreen().then(function () { setTimeout(function () { map.invalidateSize(); }, 300); });
    });
    document.addEventListener("fullscreenchange", function () { setTimeout(function () { map.invalidateSize(); }, 200); });
    var refreshBtn = document.getElementById("refresh-radar");
    if (refreshBtn) refreshBtn.addEventListener("click", function () {
      radar.redraw();
      setStatus("Re-requesting the latest radar frame from ECCC GeoMet…");
    });
  }
})();
